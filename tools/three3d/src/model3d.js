// 作品頁的 3D 模型：讀 tools/three3d/stl2bin.py 轉好的 .bin，可以拖曳旋轉、縮放、換零件。
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, MeshStandardMaterial,
  HemisphereLight, DirectionalLight, LineSegments, LineBasicMaterial, Group, Box3, Vector3,
  SRGBColorSpace,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadBin } from './m3dload.js';

const EN = (document.documentElement.lang || '').startsWith('en');
const T = EN
  ? { tap: 'Tap to rotate', drag: 'Drag to rotate · scroll to zoom', touch: 'Drag to rotate · pinch to zoom', load: 'Loading model…', fail: 'The 3D model could not load.' }
  : { tap: '點一下開始轉動', drag: '拖曳旋轉・滾輪縮放', touch: '拖曳旋轉・兩指縮放', load: '模型載入中…', fail: '3D 模型載入失敗。' };


export default function start(box, base) {
  const view = box.querySelector('.m3d-view');
  const hint = box.querySelector('.m3d-hint');
  const tabs = [...box.querySelectorAll('[data-part]')];
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  const cv = renderer.domElement; cv.className = 'm3d-canvas';
  view.appendChild(cv);

  const scene = new Scene();
  const cam = new PerspectiveCamera(35, 1, 1, 5000);
  scene.add(new HemisphereLight(0xffffff, 0x445066, 1.6));
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(1, 1.6, 1.2); scene.add(key);
  const rim = new DirectionalLight(0x9fc2ff, 1.0); rim.position.set(-1.4, 0.4, -1); scene.add(rim);
  const controls = new OrbitControls(cam, cv);
  controls.enableDamping = true; controls.autoRotate = true; controls.autoRotateSpeed = 1.2; controls.enablePan = false;
  const coarse = matchMedia('(pointer: coarse)').matches;
  // 手機上先不接手勢，免得滑頁面時卡在模型上；點一下才開始轉
  if (coarse) { controls.enabled = false; cv.style.touchAction = 'pan-y'; hint.textContent = T.tap; }
  else hint.textContent = T.drag;
  cv.addEventListener('pointerdown', () => {
    controls.autoRotate = false;
    if (coarse && !controls.enabled) { controls.enabled = true; cv.style.touchAction = 'none'; hint.textContent = T.touch; box.classList.add('active'); }
  });

  const css = getComputedStyle(box);
  const mat = new MeshStandardMaterial({ color: css.getPropertyValue('--m3d-body').trim() || '#3f72d8', roughness: 0.62, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const lineMat = new LineBasicMaterial({ color: css.getPropertyValue('--m3d-line').trim() || '#16264a', transparent: true, opacity: 0.55 });
  const cache = {};
  let group = null;

  async function show(part) {
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.part === part)));
    box.classList.add('loading'); hint.dataset.prev = hint.textContent; hint.textContent = T.load;
    try {
      cache[part] = cache[part] || await loadBin(base + 'models/' + part + '.bin');
    } catch (e) { hint.textContent = T.fail; box.classList.remove('loading'); return; }
    hint.textContent = hint.dataset.prev; box.classList.remove('loading');
    if (group) scene.remove(group);
    group = new Group();
    const m = new Mesh(cache[part].mesh, mat);
    group.add(m, new LineSegments(cache[part].edges, lineMat));
    // 列印檔的 Z 是高度，轉成網頁的 Y 朝上，並把中心放到原點
    group.rotation.x = -Math.PI / 2;
    scene.add(group);
    const bb = new Box3().setFromObject(group), c = bb.getCenter(new Vector3()), s = bb.getSize(new Vector3());
    group.position.sub(c);
    const r = s.length() / 2;
    cam.position.set(r * 1.5, r * 1.0, r * 1.9); cam.near = r / 50; cam.far = r * 20; cam.updateProjectionMatrix();
    controls.target.set(0, 0, 0); controls.minDistance = r * 1.1; controls.maxDistance = r * 5; controls.update();
    controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.part)));

  function size() {
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(view); size();
  let visible = true, running = false;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(view);
  document.addEventListener('visibilitychange', kick);
  function kick() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(loop); } }
  function loop() {
    if (!visible || document.hidden) { running = false; return; }
    controls.update(); renderer.render(scene, cam); requestAnimationFrame(loop);
  }
  box.classList.add('ready');
  show(tabs.find(t => t.getAttribute('aria-selected') === 'true')?.dataset.part || tabs[0].dataset.part);
}
