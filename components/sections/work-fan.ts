import {
  AmbientLight, BoxGeometry, CanvasTexture, Color, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, ShapeGeometry, SRGBColorSpace, Texture,
  WebGLRenderer,
} from 'three';

// Every length is a share of the portrait's width, measured from its top left corner. The stage's box in
// globals.css (`.work-fan`) covers the same area, so the fan keeps its place behind the figure at any size.
const STAGE = { left: 0.02, top: -0.32, width: 1.2, height: 1.2 };
const CARD = { width: 0.28, height: 0.392, depth: 0.026, bevel: 0.005, radius: 0.028, inset: 0.012 };
const PIVOT = { x: 0.5, y: 0.52 };
const REACH = 0.43;
const ANGLES = { from: -11, to: 60 };
const FOV = 24;
const OPEN_MS = 1300;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const easeOut = (t: number) => 1 - (1 - t) ** 4;

function roundedRect(width: number, height: number, radius: number) {
  const [x, y] = [width / 2, height / 2];
  const shape = new Shape();
  shape.moveTo(-x + radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false);
  shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
  shape.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
  shape.absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Soft boxes on black: what the glass reflects. Rendered once into a small blurred map, so nothing downloads. */
function studioLight(renderer: WebGLRenderer) {
  const room = new Scene();
  const panel = new BoxGeometry();
  const add = (power: number, position: [number, number, number], size: [number, number, number]) => {
    const mesh = new Mesh(panel, new MeshBasicMaterial({ color: new Color(power, power, power) }));
    mesh.position.set(...position);
    mesh.scale.set(...size);
    room.add(mesh);
  };
  add(9, [-3, 5, 4], [4, 0.2, 3]);
  add(7, [6, 1.5, 2], [0.2, 5, 1.4]);
  add(5, [-6, 0, 3], [0.2, 4, 1]);
  add(2.2, [1.5, 2.6, 7], [5, 0.7, 0.2]);
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.03);
  generator.dispose();
  room.traverse((object) => object instanceof Mesh && (object.material as MeshBasicMaterial).dispose());
  panel.dispose();
  return target;
}

/** One soft shadow, shared by every card, so each lifts off the one behind it. */
function softShadow() {
  const paper = document.createElement('canvas');
  [paper.width, paper.height] = [96, 128];
  const pen = paper.getContext('2d');
  if (pen) {
    // Only the shadow lands on the canvas: the shape that casts it is drawn off to the side.
    pen.shadowColor = 'rgba(0,0,0,0.6)';
    pen.shadowBlur = 14;
    pen.shadowOffsetX = 200;
    pen.fillRect(-184, 16, 64, 96);
  }
  return new CanvasTexture(paper);
}

/**
 * Clear glass: the body is nearly transparent, while its reflections stay at full strength. `bow` curves
 * the surface for reflections only, so a flat card catches the lights as soft bands.
 */
function glass(color: string, opacity: number, envMapIntensity: number, bow = 0) {
  const material = new MeshPhysicalMaterial({
    color, opacity, envMapIntensity, roughness: 0.16, ior: 1.7, transparent: true, depthWrite: false,
  });
  material.customProgramCacheKey = () => String(bow);
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 onCard;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nonCard = position.xy;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 onCard;').replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      normal = normalize(normal + vec3(onCard.x + onCard.y * 0.5, onCard.y, 0.0) * ${bow.toFixed(2)});`,
    ).replace(
      '#include <opaque_fragment>',
      `vec3 body = totalDiffuse * opacity;
      vec3 shine = max(outgoingLight - totalDiffuse, 0.0);
      float cover = clamp(opacity + max(shine.r, max(shine.g, shine.b)), 0.0, 1.0);
      gl_FragColor = vec4((body + shine) / max(cover, 0.001), cover);`,
    );
  };
  return material;
}

async function loadPhoto(src: string) {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`${src}: ${response.status}`);
  const bitmap = await createImageBitmap(await response.blob(), { imageOrientation: 'flipY' });
  const texture = new Texture(bitmap);
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  // Covers the card whatever shape the picture is.
  const fit = (bitmap.width / bitmap.height) * (CARD.height / CARD.width);
  if (fit > 1) texture.repeat.set(1 / fit, 1);
  else texture.repeat.set(1, fit);
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
  texture.needsUpdate = true;
  return texture;
}

/** Draws the fan into `canvas` and returns its cleanup. */
export async function mountWorkFan(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  sources: string[],
  signal: AbortSignal,
  onLost: () => void,
) {
  const photos = await Promise.all(sources.map(loadPhoto));
  if (signal.aborted) {
    photos.forEach((photo) => photo.dispose());
    return;
  }

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearAlpha(0);
  const scene = new Scene();
  const light = studioLight(renderer);
  scene.environment = light.texture;
  scene.add(new AmbientLight('#ffffff', 2.4));
  const camera = new PerspectiveCamera(FOV, STAGE.width / STAGE.height, 0.1, 10);
  camera.position.z = STAGE.height / 2 / Math.tan(rad(FOV / 2));

  const [w, h] = [CARD.width - CARD.inset * 2, CARD.height - CARD.inset * 2];
  const slab = new ExtrudeGeometry(roundedRect(CARD.width, CARD.height, CARD.radius), {
    depth: CARD.depth, bevelThickness: CARD.bevel, bevelSize: CARD.bevel, bevelOffset: -CARD.bevel, bevelSegments: 4, curveSegments: 10,
  });
  const print = new ShapeGeometry(roundedRect(w, h, CARD.radius - CARD.inset), 10);
  const points = print.getAttribute('position');
  const uv: number[] = [];
  for (let i = 0; i < points.count; i++) uv.push(points.getX(i) / w + 0.5, points.getY(i) / h + 0.5);
  print.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  const face = glass('#ffffff', 0.04, 1.1, 2.4);
  const edge = glass('#8fa9ae', 0.72, 2.8);
  const shadow = softShadow();
  const cast = new PlaneGeometry(CARD.width * 1.5, CARD.height * (128 / 96));
  const dim = new MeshBasicMaterial({ map: shadow, transparent: true, opacity: 0.5, depthWrite: false });

  const fan = new Group();
  fan.position.set(PIVOT.x - STAGE.left - STAGE.width / 2, STAGE.height / 2 - (PIVOT.y - STAGE.top), 0);
  scene.add(fan);
  const cards = photos.map((map, i) => {
    const card = new Group();
    const picture = new Mesh(print, new MeshBasicMaterial({ map, transparent: true, opacity: 0.94, depthWrite: false }));
    picture.position.z = CARD.depth * 0.7;
    const body = new Mesh(slab, [face, edge]);
    const drop = new Mesh(cast, dim);
    drop.position.set(-0.006, -0.01, -0.012);
    [drop, picture, body].forEach((mesh, layer) => (mesh.renderOrder = i * 3 + layer));
    card.add(drop, picture, body);
    fan.add(card);
    return card;
  });

  const tilt = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  let opened = 0;
  let started = 0;
  let last = 0;
  let frame = 0;
  let onScreen = false;

  function pose() {
    cards.forEach((card, i) => {
      const share = cards.length > 1 ? i / (cards.length - 1) : 0.5;
      const lag = share * 0.22;
      const t = easeOut(Math.min(1, Math.max(0, (opened - lag) / (1 - 0.22))));
      const angle = rad(8 + (ANGLES.from + (ANGLES.to - ANGLES.from) * share - 8) * t);
      const reach = REACH * (0.72 + 0.28 * t);
      card.position.set(Math.sin(angle) * reach, Math.cos(angle) * reach, i * 0.045);
      card.rotation.set(0, 0, -angle);
      card.children.forEach((mesh) => (mesh.rotation.y = -0.16 * t));
      card.visible = opened > lag * 0.6;
    });
    fan.rotation.set(-0.16 + tilt.x, -0.26 + tilt.y, 0);
  }

  function draw(now: number) {
    frame = 0;
    if (!started) started = now;
    const step = Math.min(now - (last || now), 50);
    last = now;
    opened = Math.min(1, (now - started) / OPEN_MS);
    const ease = 1 - Math.exp(-step / 140);
    tilt.x += (aim.x - tilt.x) * ease;
    tilt.y += (aim.y - tilt.y) * ease;
    pose();
    renderer.render(scene, camera);
    // Once the fan is open and has caught up with the pointer there is nothing left to draw.
    if (opened < 1 || Math.abs(aim.x - tilt.x) + Math.abs(aim.y - tilt.y) > 0.0004) wake();
    else last = 0;
  }
  function wake() {
    if (!frame && onScreen && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function sleep() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }

  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    wake();
  });
  const view = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) wake();
    else sleep();
  });
  const onVisibility = () => (document.hidden ? sleep() : wake());
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    aim.y = (event.clientX / window.innerWidth - 0.5) * 0.24;
    aim.x = (event.clientY / window.innerHeight - 0.5) * 0.12;
    wake();
  };

  function dispose() {
    sleep();
    resize.disconnect();
    view.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('webglcontextlost', lost);
    fan.traverse((object) => object instanceof Mesh && [object.material].flat().forEach((material) => material.dispose()));
    [slab, print, cast, shadow, light, ...photos].forEach((resource) => resource.dispose());
    renderer.dispose();
  }
  function lost() {
    dispose();
    onLost();
  }

  // Shaders and textures are ready before the first frame, so the opening doesn't stutter.
  photos.forEach((photo) => renderer.initTexture(photo));
  await renderer.compileAsync(scene, camera);
  if (signal.aborted) {
    dispose();
    return;
  }
  canvas.addEventListener('webglcontextlost', lost);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pointermove', onPointer, { passive: true });
  resize.observe(canvas);
  view.observe(canvas);
  return dispose;
}
