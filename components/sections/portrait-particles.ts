import {
  BufferGeometry, Camera, Float32BufferAttribute, Points, Scene, ShaderMaterial, WebGLRenderer,
} from 'three';

export function playPortraitParticles(
  image: HTMLImageElement,
  canvas: HTMLCanvasElement,
  preference: MediaQueryList,
) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height || !preference.matches || document.hidden) return;

  const sample = document.createElement('canvas');
  sample.width = 100;
  sample.height = 106;
  const pixels = sample.getContext('2d', { willReadFrequently: true });
  if (!pixels) return;
  pixels.drawImage(image, 0, 0, sample.width, sample.height);
  const { data } = pixels.getImageData(0, 0, sample.width, sample.height);
  const positions: number[] = [];
  const inks: number[] = [];
  for (let y = 0; y < sample.height; y++) {
    for (let x = 0; x < sample.width; x++) {
      const i = 4 * (y * sample.width + x);
      if (data[i + 3] < 28) continue;
      positions.push((x + 0.5) / sample.width * 2 - 1, 1 - (y + 0.5) / sample.height * 2, 0);
      inks.push(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, data[i + 3] / 255);
    }
  }
  if (!positions.length) return;

  const context = canvas.getContext('webgl2', { alpha: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(width, height, false);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('ink', new Float32BufferAttribute(inks, 4));
  const uniforms = { progress: { value: 0 }, size: { value: renderer.domElement.width / sample.width } };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 ink;
      uniform float progress;
      uniform float size;
      varying vec4 pigment;
      void main() {
        float seed = fract(sin(dot(position.xy, vec2(31.77, 79.13))) * 43758.5453);
        float angle = seed * 6.28318;
        vec2 drift = vec2(cos(angle), sin(angle)) * (0.14 + 0.48 * seed);
        float settle = 1.0 - pow(1.0 - smoothstep(seed * 0.2, 0.86, progress), 3.0);
        gl_Position = vec4(position.xy + drift * (1.0 - settle), 0.0, 1.0);
        gl_PointSize = max(1.0, size * mix(0.62, 1.42, settle));
        pigment = ink;
      }
    `,
    fragmentShader: `
      varying vec4 pigment;
      void main() {
        float edge = 1.0 - smoothstep(0.19, 0.5, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(pigment.rgb, pigment.a * edge);
      }
    `,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  const camera = new Camera();
  let frame = 0;
  let active = true;

  function stop() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(frame);
    preference.removeEventListener('change', stop);
    window.removeEventListener('resize', stop);
    document.removeEventListener('visibilitychange', stop);
    canvas.removeEventListener('webglcontextlost', stop);
    image.style.removeProperty('opacity');
    canvas.style.removeProperty('opacity');
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }

  preference.addEventListener('change', stop);
  window.addEventListener('resize', stop);
  document.addEventListener('visibilitychange', stop);
  canvas.addEventListener('webglcontextlost', stop);
  const start = performance.now();
  function draw(now: number) {
    const progress = Math.min((now - start) / 1000, 1);
    if (progress >= 1) return stop();
    uniforms.progress.value = progress;
    try {
      renderer.render(scene, camera);
    } catch (error) {
      stop();
      console.warn('Portrait particle rendering stopped:', error);
      return;
    }
    const reveal = Math.max(0, (progress - 0.67) / 0.33);
    image.style.opacity = String(reveal);
    // The scattered dots come up out of the page, then gather.
    canvas.style.opacity = String(Math.min(1, progress / 0.18) * (1 - reveal));
    frame = requestAnimationFrame(draw);
  }
  draw(start);
  return stop;
}
