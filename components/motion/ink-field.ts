import {
  Color, DoubleSide, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';

// Bend one ruled sheet around the page. The cross section rolls about the spine,
// bringing the near edge forward and folding the far edge back under it.
const vertexShader = `
  uniform float time;
  uniform float stacked;
  uniform float count;
  varying float rule;
  varying float depth;

  void main() {
    float a = position.x * 2.9;
    float v = position.y;
    vec2 radial = vec2(cos(a), sin(a));
    vec2 tangent = vec2(-radial.y, radial.x);
    float roll = 2.8 * a + 0.85 * sin(0.23 * time - 2.0 * a) + 0.4;
    vec2 spine = vec2(
      1.44 * radial.x - 0.32 + 0.16 * sin(2.0 * a + 0.12 * time),
      0.80 * radial.y + 0.18 * sin(3.0 * a - 1.0 + 0.14 * time) + 0.09 * cos(2.0 * a - 0.16 * time)
    );
    spine.y += 0.15 * stacked * abs(radial.y);
    vec2 fold = radial * (0.26 * cos(roll) + 0.10 * v) + tangent * 0.35 * sin(roll);
    depth = 0.48 * v * sin(roll) - 0.14 * radial.y;
    rule = uv.y * count - 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(spine + v * fold, depth, 1.0);
  }
`;

const fragmentShader = `
  uniform vec3 viewport;
  uniform vec2 copyEnd;
  uniform vec3 ink;
  uniform vec3 accent;
  uniform float weight;
  uniform float count;
  uniform float stacked;
  varying float rule;
  varying float depth;

  void main() {
    // Measure in screen pixels so the engraving stays a hairline through each turn.
    float spacing = length(vec2(dFdx(rule), dFdy(rule)));
    float line = floor(rule + 0.5);
    float red = 1.0 - step(0.5, abs(line - floor(count * 0.72)));
    float offset = abs(rule - line) / max(spacing, 0.0001);
    float width = viewport.z * (0.38 + 0.28 * red);
    float stroke = 1.0 - smoothstep(width - 0.5, width + 0.5, offset);
    stroke *= 1.0 - smoothstep(0.35, 0.95, spacing);

    // Leave the type clear, especially when the portrait moves below the headline.
    vec2 p = gl_FragCoord.xy / viewport.xy;
    float right = smoothstep(copyEnd.x, copyEnd.x + 0.16, p.x);
    float top = smoothstep(0.70 + stacked * 0.16, 0.87 + stacked * 0.03, p.y);
    float bottom = smoothstep(copyEnd.y, copyEnd.y + 0.12, 1.0 - p.y);
    float clear = mix(0.12, 1.0, max(right, max(top, bottom))) * (1.0 - 0.92 * smoothstep(0.86, 0.95, p.y));
    float pressure = mix(0.11, 0.38, smoothstep(-0.5, 0.55, depth));
    float opacity = stroke * clear * min(1.0, weight * mix(pressure, 0.74, red));
    gl_FragColor = vec4(mix(ink, accent, red), opacity);
    #include <colorspace_fragment>
  }
`;

export function mountInkField(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, onLost: () => void) {
  const copy = document.getElementById('hero-actions')?.parentElement;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(60, 1, 0.1, 10);
  camera.position.z = Math.sqrt(3);
  const uniforms = {
    time: { value: 0 },
    count: { value: 48 },
    stacked: { value: 0 },
    viewport: { value: new Vector3() },
    copyEnd: { value: new Vector2(0.5, 0.75) },
    ink: { value: new Color() },
    accent: { value: new Color() },
    weight: { value: 1 },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, side: DoubleSide, forceSinglePass: true,
    transparent: true, depthWrite: false, depthTest: false,
  });
  const geometry = new PlaneGeometry(2, 2, 256, 24);
  const sheet = new Mesh(geometry, material);
  scene.add(sheet);

  let frame = 0;
  let previous = 0;
  let paused = false;
  let interval = 1000 / 30;

  function render() {
    try {
      renderer.render(scene, camera);
    } catch (error) {
      onLost();
      console.warn('Animated ink background stopped:', error);
    }
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const elapsed = now - previous;
    if (elapsed < interval - 0.5) return;
    if (previous) uniforms.time.value += Math.min(elapsed, 100) / 1000;
    previous = now;
    render();
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (document.hidden || document.body.style.overflow === 'hidden' || !uniforms.viewport.value.x) return;
    if (paused) render();
    else frame = requestAnimationFrame(draw);
  }

  function recolor() {
    const style = getComputedStyle(canvas);
    // On paper the rules are impressed, not printed: highlights never darken the ground under red type.
    const paper = style.colorScheme === 'light';
    uniforms.ink.value.setStyle(style.getPropertyValue(paper ? '--color-elevated' : '--color-text').trim());
    uniforms.accent.value.setStyle(style.getPropertyValue(paper ? '--color-elevated' : '--color-accent').trim());
    uniforms.weight.value = paper ? 2.4 : 1;
    interval = document.documentElement.dataset.ground === 'night' ? 1000 / 30 : 1000 / 20;
    sync();
  }

  const theme = new MutationObserver(recolor);
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    // Wrapping and text zoom can move the actions all the way to the bottom of a short screen.
    if (copy) {
      const { right, bottom } = copy.getBoundingClientRect();
      uniforms.copyEnd.value.set(right / width, (bottom + window.scrollY) / height);
    }
    const ratio = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(2_000_000 / (width * height)));
    renderer.setSize(width * ratio, height * ratio, false);
    camera.aspect = sheet.scale.x = width / height;
    camera.updateProjectionMatrix();
    uniforms.viewport.value.set(canvas.width, canvas.height, ratio);
    uniforms.count.value = width < 640 ? 30 : 48;
    uniforms.stacked.value = window.innerWidth < 1024 ? 1 : 0;
    sync();
  });
  recolor();
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-ground'] });
  // The full-screen menu locks the body until it closes.
  theme.observe(document.body, { attributes: true, attributeFilter: ['style'] });
  resize.observe(canvas);
  if (copy) resize.observe(copy);
  document.addEventListener('visibilitychange', sync);

  return {
    setPaused(value: boolean) {
      paused = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
      theme.disconnect();
      resize.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (!context.isContextLost()) renderer.forceContextLoss();
    },
  };
}
