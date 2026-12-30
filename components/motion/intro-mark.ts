import { Color, DoubleSide, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three';

// A section through the open pages is the same V as the vector spine. The two
// halves curl in opposite directions as the leaves fan out from the fold.
const vertexShader = `
  uniform float progress;
  varying vec2 paper;
  varying float depth;

  void main() {
    float t = position.x;
    float arm = abs(t);
    float page = position.y;
    float remaining = 1.0 - progress;
    float open = 1.0 - remaining * remaining * remaining;
    float turn = 3.5 * t - 0.24 - 2.15 * remaining * remaining + 0.38 * page;
    float bow = sin(3.14159 * arm);
    vec3 spine = vec3(0.64 * t - 0.08, 1.14 * arm - 0.57, 0.0);
    vec3 fold = vec3(
      0.22 * t + 0.19 * bow * cos(turn),
      -0.24 + 0.12 * arm + 0.12 * bow * sin(turn),
      -0.24 + 0.48 * bow * sin(turn)
    );
    vec3 p = spine + fold * page * open;
    paper = uv;
    depth = p.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = `
  uniform float progress;
  uniform float rules;
  uniform float pixelRatio;
  uniform vec3 ink;
  uniform vec3 spark;
  uniform vec3 foil;
  varying vec2 paper;
  varying float depth;

  void main() {
    float row = paper.y * rules - 0.5;
    float id = floor(row + 0.5);
    float spacing = max(length(vec2(dFdx(row), dFdy(row))), 0.0001);
    float red = step(rules - 1.5, id);
    float width = (0.46 + 0.48 * red) * pixelRatio;
    float stroke = 1.0 - smoothstep(width - 0.5, width + 0.5, abs(row - id) / spacing);
    // At the crease the lines are finer than a pixel. Resolve them as a continuous tone.
    stroke = mix(stroke, 0.28, smoothstep(0.44, 1.0, spacing));
    float light = smoothstep(-0.52, 0.34, depth);
    float sweep = progress * 1.54 - 0.28;
    float glint = 1.0 - smoothstep(0.0, 0.16, abs(paper.x + 0.10 * paper.y - sweep));
    vec3 color = mix(mix(ink, foil, glint), spark, red);
    float alpha = mix(0.34, 0.90, light) + 0.38 * glint + red;
    alpha *= smoothstep(0.01, 0.21, progress);
    gl_FragColor = vec4(color, stroke * min(1.0, alpha));
    #include <colorspace_fragment>
  }
`;

export function playIntroMark(canvas: HTMLCanvasElement, lift: Animation, stop: () => void) {
  const liftAt = lift.effect?.getTiming().delay ?? 0;
  const start = Math.max(320, Number(lift.currentTime));
  const size = canvas.clientWidth;
  // If the bundle arrived late, leave the drawn V alone rather than rush the fold.
  if (!size || liftAt - start < 350) return;
  const context = canvas.getContext('webgl2', { alpha: true, depth: false, powerPreference: 'low-power' });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const ratio = Math.min(devicePixelRatio, 2, 900 / size);
  renderer.setSize(size * ratio, size * ratio, false);
  const scene = new Scene();
  // At z = 0 the two-unit plane must register exactly with the SVG's 200-unit square.
  const distance = 3;
  const camera = new PerspectiveCamera(2 * Math.atan(1 / distance) * 180 / Math.PI, 1, 0.1, 10);
  camera.position.z = distance;
  const style = getComputedStyle(canvas);
  const uniforms = {
    progress: { value: 0 },
    rules: { value: size < 400 ? 24 : 40 },
    pixelRatio: { value: ratio },
    ink: { value: new Color(style.getPropertyValue('--color-night-ink').trim()) },
    spark: { value: new Color(style.getPropertyValue('--color-spark').trim()) },
    foil: { value: new Color(style.getPropertyValue('--color-foil').trim()) },
  };
  const geometry = new PlaneGeometry(2, 2, 144, 16);
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, side: DoubleSide, forceSinglePass: true,
    transparent: true, depthTest: false, depthWrite: false,
  });
  scene.add(new Mesh(geometry, material));

  let frame = 0;
  function draw() {
    const elapsed = Number(lift.currentTime) - start;
    if (elapsed > 0) {
      uniforms.progress.value = Math.min(elapsed / (liftAt - start), 1);
      try {
        renderer.render(scene, camera);
      } catch (error) {
        stop();
        console.warn('Splash engraving stopped:', error);
        return;
      }
    }
    if (uniforms.progress.value < 1) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
  };
}
