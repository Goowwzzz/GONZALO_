// Escena 3D: ciudad de bloques isométricos con Three.js
import * as THREE from "three";

const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x06070b, 30, 70);

// Cámara ortográfica = vista isométrica
const VIEW = 14;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
const camTarget = new THREE.Vector3(0, 0, 0);
function placeCamera(angle, height) {
  const r = 40;
  camera.position.set(Math.cos(angle) * r, height, Math.sin(angle) * r);
  camera.lookAt(camTarget);
}

// Luces
scene.add(new THREE.AmbientLight(0x6070a0, 0.6));
const key = new THREE.DirectionalLight(0xffffff, 1.2);
key.position.set(10, 20, 6);
scene.add(key);
const cyanLight = new THREE.PointLight(0x22e3ff, 60, 30);
cyanLight.position.set(-6, 6, 4);
scene.add(cyanLight);
const violetLight = new THREE.PointLight(0x8b5cff, 60, 30);
violetLight.position.set(6, 6, -4);
scene.add(violetLight);

// Rejilla de bloques
const N = 16;
const GAP = 1.08;
const geo = new THREE.BoxGeometry(1, 1, 1);
geo.translate(0, 0.5, 0); // crecen desde el suelo
const mat = new THREE.MeshStandardMaterial({ color: 0x1a1f2e, metalness: 0.3, roughness: 0.5 });
const mesh = new THREE.InstancedMesh(geo, mat, N * N);
scene.add(mesh);

const palette = [new THREE.Color(0x141826), new THREE.Color(0x1b2133), new THREE.Color(0x22e3ff), new THREE.Color(0x8b5cff)];
const cells = [];
const dummy = new THREE.Object3D();
for (let i = 0; i < N; i++) {
  for (let j = 0; j < N; j++) {
    const x = (i - N / 2 + 0.5) * GAP;
    const z = (j - N / 2 + 0.5) * GAP;
    const r = Math.random();
    const accent = r > 0.93 ? 2 : r > 0.86 ? 3 : r > 0.5 ? 1 : 0;
    cells.push({ x, z, base: 0.3 + Math.random() * 1.6, phase: Math.random() * Math.PI * 2, accent, lift: 0 });
    mesh.setColorAt(cells.length - 1, palette[accent]);
  }
}
mesh.instanceColor.needsUpdate = true;

// Cubos flotantes (como en la maqueta original)
const floaters = [];
const floatColors = [0x22e3ff, 0x8b5cff, 0xff4d6d, 0xffc94d];
for (let k = 0; k < 7; k++) {
  const s = 0.4 + Math.random() * 0.5;
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(s, s, s),
    new THREE.MeshStandardMaterial({ color: floatColors[k % 4], emissive: floatColors[k % 4], emissiveIntensity: 0.5 })
  );
  m.position.set((Math.random() - 0.5) * 14, 4 + Math.random() * 4, (Math.random() - 0.5) * 14);
  m.userData = { y: m.position.y, speed: 0.5 + Math.random(), phase: Math.random() * 6 };
  floaters.push(m);
  scene.add(m);
}

// Líneas de "red" entre flotadores (estilo agentes conectados)
const lineGeo = new THREE.BufferGeometry();
const linePos = new Float32Array(floaters.length * 2 * 3);
lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0x22e3ff, transparent: true, opacity: 0.35 }));
scene.add(lines);

// Interacción
const mouse = new THREE.Vector2(9, 9);
const smoothMouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hit = new THREE.Vector3();
const isTouch = window.matchMedia("(pointer: coarse)").matches;
let lastTouch = -10;
function setPointer(cx, cy) {
  mouse.x = (cx / innerWidth) * 2 - 1;
  mouse.y = -(cy / innerHeight) * 2 + 1;
}
window.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") setPointer(e.clientX, e.clientY);
});
// En celular: el dedo también mueve los bloques
["touchstart", "touchmove"].forEach((ev) =>
  window.addEventListener(ev, (e) => {
    const t0 = e.touches[0];
    if (t0) { setPointer(t0.clientX, t0.clientY); lastTouch = clock.getElapsedTime(); }
  }, { passive: true })
);
// Inclinación del teléfono = movimiento de cámara
const tilt = new THREE.Vector2();
window.addEventListener("deviceorientation", (e) => {
  if (e.gamma == null) return;
  tilt.set(THREE.MathUtils.clamp(e.gamma / 30, -1, 1), THREE.MathUtils.clamp((e.beta - 45) / 30, -1, 1));
});
// iOS pide permiso para el giroscopio: se solicita en el primer toque
if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) {
  window.addEventListener("touchend", () => DeviceOrientationEvent.requestPermission().catch(() => {}), { once: true });
}

let scrollP = 0;
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollP = max > 0 ? scrollY / max : 0;
});

function resize() {
  const a = innerWidth / innerHeight;
  const v = a < 1 ? VIEW * 0.75 / a ** 0.35 : VIEW; // en vertical, bloques más grandes
  camera.left = -v * a; camera.right = v * a; camera.top = v; camera.bottom = -v;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
}
window.addEventListener("resize", resize);
resize();

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clock = new THREE.Clock();

function animate() {
  const t = reduced ? 0 : clock.getElapsedTime();

  // Sin mouse: un "cursor virtual" recorre la ciudad solo
  if (isTouch && t - lastTouch > 2.5) {
    mouse.set(Math.sin(t * 0.45) * 0.6, Math.sin(t * 0.7 + 1) * 0.45 - 0.1);
  }
  smoothMouse.lerp(mouse, 0.08);

  // La cámara gira con el scroll y se inclina con el mouse o el giroscopio
  const px = isTouch ? tilt.x : smoothMouse.x;
  const py = isTouch ? tilt.y : smoothMouse.y;
  const angle = Math.PI / 4 + scrollP * Math.PI * 1.2 + px * 0.25 + (isTouch && !reduced ? Math.sin(t * 0.2) * 0.15 : 0);
  placeCamera(angle, 32 + py * 4 - scrollP * 10);

  // Punto del mouse sobre el suelo
  raycaster.setFromCamera(isTouch ? smoothMouse : mouse, camera);
  const hasHit = raycaster.ray.intersectPlane(plane, hit);

  cells.forEach((c, idx) => {
    const wave = Math.sin(t * 1.2 + c.phase + (c.x + c.z) * 0.3) * 0.35;
    let target = 0;
    if (hasHit) {
      const d = Math.hypot(c.x - hit.x, c.z - hit.z);
      target = Math.max(0, 3.2 - d) * 1.3;
    }
    c.lift += (target - c.lift) * 0.12;
    const h = Math.max(0.15, c.base + wave + c.lift);
    dummy.position.set(c.x, 0, c.z);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;

  floaters.forEach((m, k) => {
    const u = m.userData;
    m.position.y = u.y + Math.sin(t * u.speed + u.phase) * 0.6;
    m.rotation.x = t * 0.4 * u.speed;
    m.rotation.y = t * 0.6 * u.speed;
    const next = floaters[(k + 1) % floaters.length].position;
    linePos.set([m.position.x, m.position.y, m.position.z, next.x, next.y, next.z], k * 6);
  });
  lineGeo.attributes.position.needsUpdate = true;

  cyanLight.position.x = Math.sin(t * 0.5) * 8;
  violetLight.position.z = Math.cos(t * 0.4) * 8;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
