// 首頁「火星車外艙」捲動故事：往下捲，模型依序畫出邊線 → 長出實體 → 剖開看內部 → 零件分開 → 換成真的照片。
// 捲動進度由 main.js 寫在區塊的 --p（0～1），這裡只讀。
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, MeshStandardMaterial, HemisphereLight, DirectionalLight,
  LineSegments, LineBasicMaterial, Group, Plane, Vector3, DoubleSide,
} from 'three';
import { loadBin } from './m3dload.js';

const clamp = x => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);

export default async function start(sec, base) {
  const view = sec.querySelector('.story-view');
  let renderer;
  try { renderer = new WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.localClippingEnabled = true;
  const cv = renderer.domElement; cv.className = 'story-canvas'; cv.setAttribute('aria-hidden', 'true');

  const [shell, lid, guard] = await Promise.all(['mars-shell', 'mars-lid', 'mars-guard'].map(n => loadBin(base + 'models/' + n + '.bin')));
  const scene = new Scene();
  const cam = new PerspectiveCamera(32, 1, 1, 4000);
  scene.add(new HemisphereLight(0xcfe0ff, 0x10141c, 1.1));
  const sun = new DirectionalLight(0xfff1de, 2.4); sun.position.set(300, 500, 400); scene.add(sun);
  const rim = new DirectionalLight(0x7fa6ff, 1.4); rim.position.set(-400, 100, -300); scene.add(rim);

  // 剖面：一片垂直的刀，從右邊往中間切進去
  const cut = new Plane(new Vector3(-1, 0, 0), 9999);
  const part = (m, color) => {
    const mat = new MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, side: DoubleSide, transparent: true, opacity: 0,
      clippingPlanes: [cut], polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const line = new LineBasicMaterial({ color: 0xbcd3ff, transparent: true, opacity: 0.8, clippingPlanes: [cut] });
    const g = new Group();
    const mesh = new Mesh(m.mesh, mat), edges = new LineSegments(m.edges, line);
    const c = m.mesh.boundingBox.getCenter(new Vector3());
    mesh.position.copy(c).negate(); edges.position.copy(c).negate();
    g.add(mesh, edges);
    const box = new Group(); box.add(g); box.rotation.x = -Math.PI / 2;   // 列印的 Z 軸朝上
    return { box, mat, line, edges, n: m.edges.attributes.position.count, size: m.size };
  };
  const S = part(shell, 0x3f72d8), L = part(lid, 0x5b86e0), G1 = part(guard, 0x8aa6d8), G2 = part(guard, 0x8aa6d8);
  const root = new Group(); scene.add(root);
  [S, L, G1, G2].forEach(p => root.add(p.box));
  const [sx, sy, sz] = shell.size;                        // mm：長、寬、高（列印座標）
  const big = Math.max(sx, sy, sz);

  view.appendChild(cv);
  let W = 1, H = 1;
  const size = () => { W = view.clientWidth; H = view.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(view); size();

  let visible = false, running = false, t0 = performance.now();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }, { rootMargin: '100px' }).observe(sec);
  document.addEventListener('visibilitychange', kick);
  function kick() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } }

  let pS = 0;
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const p = parseFloat(sec.style.getPropertyValue('--p')) || 0;
    pS += (p - pS) * 0.12;
    const t = (now - t0) / 1000;

    // 1. 邊線一條條畫出來，再長出實體
    const draw = ease(seg(pS, 0.02, 0.2));
    S.edges.geometry.setDrawRange(0, Math.floor(S.n * draw / 2) * 2);
    S.mat.opacity = ease(seg(pS, 0.14, 0.26));
    S.line.opacity = 0.85 - 0.45 * S.mat.opacity;
    S.mat.transparent = S.mat.opacity < 0.99; S.mat.depthWrite = !S.mat.transparent;

    // 2. 剖開：刀從右側切到中間，停一下再收回
    const cutIn = ease(seg(pS, 0.27, 0.42)) - ease(seg(pS, 0.5, 0.58));
    cut.constant = cutIn > 0.001 ? (sx / 2 + 2) - cutIn * (sx / 2 + 2) : 9999;

    // 3. 零件分開：上蓋浮在上面，兩片護架飛到兩側
    const ex = ease(seg(pS, 0.52, 0.68)) * (1 - ease(seg(pS, 0.86, 0.96)));
    [L, G1, G2].forEach(q => { q.mat.opacity = ex; q.line.opacity = ex * 0.5; q.mat.transparent = ex < 0.99; q.mat.depthWrite = !q.mat.transparent; q.box.visible = ex > 0.01; });
    L.box.position.set(0, sz * 0.5 + 30 + ex * 60, 0);
    G1.box.position.set(-(sx * 0.5 + 40 + ex * 70), 10, 0); G1.box.rotation.z = 0.3 * ex;
    G2.box.position.set(sx * 0.5 + 40 + ex * 70, 10, 0); G2.box.rotation.z = -0.3 * ex; G2.box.rotation.y = Math.PI;

    // 4. 拉遠，淡出換成照片
    const out = ease(seg(pS, 0.82, 0.97));
    cv.style.opacity = 1 - out;
    sec.style.setProperty('--photo', out.toFixed(3));

    // 鏡頭：慢慢繞，剖面時轉到看得到切口的角度
    const yaw = -0.6 + pS * 1.6 + Math.sin(t * 0.3) * 0.06 - cutIn * 0.5;
    const dist = big * (W / H < 1 ? 2.3 : 1.6) * (1 + ex * 0.45 + out * 0.4);
    cam.position.set(Math.sin(yaw) * dist, big * (0.55 + 0.1 * Math.sin(t * 0.2)), Math.cos(yaw) * dist);
    cam.lookAt(0, ex * 25, 0);
    root.rotation.y = 0;

    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  sec.classList.add('has-3d');
  kick();
}
