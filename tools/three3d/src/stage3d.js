// 首頁舞台的 3D 版：
//   照片有景深（滑鼠一動，人和布幕前後錯開）、追光燈有體積和光塵、
//   滑到節目單時那件作品變成 3D 道具升到燈下、開場燈會閃一下才亮。
// main.js 負責追光燈位置（寫在舞台的 --x --y --r）和「showing」狀態，這裡只讀。
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Points, Mesh, Group,
  PlaneGeometry, ShaderMaterial, AdditiveBlending, Vector2, Vector3, Vector4, TextureLoader,
  SpotLight, HemisphereLight, Object3D, LinearFilter, NoColorSpace,
} from 'three';
import { MAKERS } from './props3d.js';

const SPOT = /* glsl */`
uniform vec2 uRes; uniform vec3 uSpot; uniform vec2 uLamp; uniform float uPow;
float spotAt(vec2 s){
  float t = length(s - uSpot.xy) / max(uSpot.z, 1.0);
  return t < 0.52 ? 1.0 : t < 0.78 ? mix(1.0, 0.35, (t - 0.52) / 0.26) : t < 1.0 ? mix(0.35, 0.0, (t - 0.78) / 0.22) : 0.0;
}
float beamAt(vec2 s){
  vec2 a = uLamp, ab = uSpot.xy - uLamp;
  float h = clamp(dot(s - a, ab) / max(dot(ab, ab), 1.0), 0.0, 1.0);
  float w = mix(10.0, uSpot.z * 0.92, h);
  return smoothstep(w, w * 0.2, length(s - (a + ab * h))) * (0.35 + 0.65 * h);
}`;

export default function start(st, base) {
  const mobile = () => st.clientWidth < 900;
  let renderer;
  try { renderer = new WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x05070b, 1);
  const cv = renderer.domElement;
  cv.className = 'st-3d'; cv.setAttribute('aria-hidden', 'true');
  st.querySelector('.st-beam').after(cv);

  const scene = new Scene();
  const cam = new PerspectiveCamera(50, 1, 0.1, 60);
  const CZ = 5, VIEW_H = 2 * CZ * Math.tan(25 * Math.PI / 180);
  const U = {
    uTime: { value: 0 }, uRes: { value: new Vector2(1, 1) }, uSpot: { value: new Vector3(0, 0, 170) },
    uLamp: { value: new Vector2(0, -40) }, uDpr: { value: dpr }, uPx: { value: 60 * dpr }, uPow: { value: 0 },
    uBurst: { value: new Vector2(-999, -999) }, uBT: { value: 99 },
    uImg: { value: null }, uDepth: { value: null }, uCover: { value: new Vector4(0, 0, 1, 1) },
    uPar: { value: new Vector2() }, uDim: { value: 1 }, uDepthOn: { value: 1 }, uPH: { value: 1e5 }, uFit: { value: 0 },
  };

  // ---- 照片：自己畫，才能依景深錯開，並在燈下調亮 ----
  const tl = new TextureLoader();
  const photoEl = st.querySelector('.st-photo'), photoSrc = photoEl.getAttribute('src');
  let imgAspect = 2200 / 1383, imgPos = null, fit = false;
  const prep = t => { t.colorSpace = NoColorSpace; t.minFilter = LinearFilter; t.generateMipmaps = false; return t; };
  const ready = Promise.all([
    new Promise((ok, no) => tl.load(new URL(photoSrc, location.href).href, t => { U.uImg.value = texCache[photoSrc] = prep(t); imgAspect = t.image.width / t.image.height; ok(); }, undefined, no)),
  ]);
  const photo = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      uniform sampler2D uImg, uDepth; uniform vec4 uCover; uniform vec2 uPar; uniform float uDim, uDpr, uDepthOn, uPH, uFit; ${SPOT}
      void main(){
        vec2 s = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
        vec2 uv = (s - uCover.xy) / uCover.zw;
        vec3 c = texture2D(uImg, vec2(uv.x, 1.0 - uv.y)).rgb;
        float g = dot(c, vec3(0.299, 0.587, 0.114));
        vec3 dark = mix(vec3(g), c, 0.55) * 0.3;
        vec3 lit = (c - 0.5) * 1.05 + 0.5; lit = mix(vec3(dot(lit, vec3(0.299, 0.587, 0.114))), lit, 1.1) * 1.15;
        float m = spotAt(s) * uPow;
        vec3 col = mix(dark, lit, m) * uDim;
        col *= mix(smoothstep(uPH, uPH - 140.0, s.y), step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0), uFit);   // 作品照片只畫在框裡   // 照片只佔第一個畫面高，下面淡成黑色
        col += vec3(1.0, 0.86, 0.66) * beamAt(s) * 0.06 * uPow;
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  // 滑到節目單時，main.js 會把舞台照片換成那件作品的照片：跟著換貼圖
  const texCache = {};
  new MutationObserver(() => {
    const src = photoEl.getAttribute('src'), main = src === photoSrc;
    const use = t => { if (photoEl.getAttribute('src') !== src) return; U.uImg.value = t; imgAspect = t.image.width / t.image.height; imgPos = main ? null : [0.5, 0.45]; fit = !main; U.uDepthOn.value = main ? 1 : 0; size(); };
    if (texCache[src]) use(texCache[src]);
    else tl.load(new URL(src, location.href).href, t => { texCache[src] = prep(t); use(t); });
  }).observe(photoEl, { attributes: true, attributeFilter: ['src'] });
  photo.frustumCulled = false; photo.renderOrder = -10;
  scene.add(photo);

  // ---- 道具：在燈下升起、轉動 ----
  const propRoot = new Group(); scene.add(propRoot);
  const key = new SpotLight(0xfff0dc, 90, 0, 0.5, 0.6, 1.2); scene.add(key); scene.add(key.target);
  scene.add(new HemisphereLight(0x9fb6d8, 0x1a1008, 0.5));
  const props = MAKERS.map(make => { if (!make) return null; const p = make(base); p.a = 0; p.g.visible = false; const h = new Group(); h.add(p.g); propRoot.add(h); p.h = h; return p; });
  let active = -1;
  const pgItems = [...st.querySelectorAll('.pg-item')];
  pgItems.forEach((b, i) => {
    b.addEventListener('mouseenter', () => { active = i; });
    b.addEventListener('focus', () => { active = i; });
    b.addEventListener('blur', () => { if (active === i) active = -1; });
  });
  st.querySelector('.pg-list')?.addEventListener('mouseleave', () => { active = -1; });

  // ---- 體積光：光束和燈下的煙霧 ----
  const haze = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uTime, uDpr; ${SPOT}
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
      void main(){
        vec2 s = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
        vec2 p = s / 240.0;
        float n = fbm(p + vec2(uTime * 0.03, -uTime * 0.05)) * 0.7 + fbm(p * 2.1 - vec2(uTime * 0.04, 0.0)) * 0.5;
        float b = beamAt(s), sp = spotAt(s);
        vec3 col = vec3(1.0, 0.9, 0.76) * (b * (0.10 + n * 0.30) + sp * n * 0.16) * uPow;
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  haze.frustumCulled = false; haze.renderOrder = 5;
  scene.add(haze);

  // ---- 光塵 ----
  const N = mobile() ? 380 : 850;
  const pos = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 9; pos[i * 3 + 1] = (Math.random() - 0.5) * 5.4; pos[i * 3 + 2] = -2.2 + Math.random() * 3.8;
    rnd.set([Math.random(), 0.4 + Math.random() * 0.9, 0.6 + Math.random() * 1.4, 0.45 + Math.random() * 0.55], i * 4);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new BufferAttribute(rnd, 4));
  const dust = new Points(g, new ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime, uPx, uBT; uniform vec2 uBurst; attribute vec4 aRnd; varying float vA; ${SPOT}
      void main(){
        vec3 p = position;
        float t = uTime * aRnd.y;
        float dir = aRnd.x > 0.5 ? 1.0 : -0.6;                         // 有的往上飄、有的慢慢落
        p.y = mod(p.y + t * 0.018 * dir + 2.7, 5.4) - 2.7;
        p.x += sin(t * 0.23 + aRnd.x * 6.283) * 0.30 + sin(t * 0.61 + aRnd.w * 9.0) * 0.08;
        p.z += cos(t * 0.19 + aRnd.x * 12.0) * 0.18;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vec2 s = (gl_Position.xy / gl_Position.w * 0.5 + 0.5) * uRes; s.y = uRes.y - s.y;
        // 爆開：離燈中心近的光塵被往外推
        vec2 dv = s - uBurst; float k = exp(-uBT * 0.9) * smoothstep(360.0, 0.0, length(dv)) * smoothstep(0.0, 0.15, uBT);
        vec2 nd = normalize(dv + 0.001);
        s += (nd * 70.0 + vec2(-nd.y, nd.x) * 55.0 * (aRnd.x - 0.5) * 2.0) * k * (0.5 + aRnd.w);
        gl_Position.xy = vec2(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0) * gl_Position.w;
        float l = max(spotAt(s), beamAt(s) * 0.8) * uPow;
        float tw = 0.8 + 0.2 * sin(uTime * 0.7 * aRnd.y + aRnd.x * 40.0);
        vA = (0.06 + l * 0.75 * aRnd.w + k * l * 0.5) * tw;
        gl_PointSize = aRnd.z * uPx * (0.8 + l * 0.6) / -mv.z;
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a;
        gl_FragColor = vec4(vec3(1.0, 0.9, 0.74) * a * vA, 1.0); }`,
  }));
  dust.frustumCulled = false; dust.renderOrder = 6;
  scene.add(dust);

  // ---- 火花：點到經歷、開場亮燈時 ----
  const S = 90, sd = new Float32Array(S * 4);
  for (let i = 0; i < S; i++) {
    const a = -Math.PI * (0.05 + Math.random() * 0.9);
    sd.set([Math.cos(a), Math.sin(a), 160 + Math.random() * 360, 0.5 + Math.random() * 0.8], i * 4);
  }
  const sg = new BufferGeometry();
  sg.setAttribute('position', new BufferAttribute(new Float32Array(S * 3), 3));
  sg.setAttribute('aDir', new BufferAttribute(sd, 4));
  const sparks = new Points(sg, new ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    vertexShader: /* glsl */`
      uniform vec2 uRes, uBurst; uniform float uBT, uDpr; attribute vec4 aDir; varying float vA;
      void main(){
        float t = uBT;
        vec2 s = uBurst + aDir.xy * aDir.z * t + vec2(0.0, 420.0 * t * t);
        gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0);
        vA = clamp(1.0 - t / aDir.w, 0.0, 1.0);
        gl_PointSize = (3.0 + 5.0 * vA) * uDpr;
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vec3(1.0, 0.78, 0.5) * a * vA, 1.0); }`,
  }));
  sparks.frustumCulled = false; sparks.renderOrder = 7;   // 不加進場景：點擊效果改用旁邊本來就在的灰塵

  let W = 1, H = 1;
  function size() {
    W = st.clientWidth; H = st.clientHeight;
    renderer.setSize(W, H, false);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cam.aspect = W / H; cam.updateProjectionMatrix();
    U.uRes.value.set(W, H);
    U.uPx.value = (mobile() ? 46 : 60) * dpr * Math.min(1.4, H / 720);
    // 照片照 CSS 的 object-fit: cover 和 object-position 擺
    const [px, py] = imgPos || (mobile() ? [0.6, 0.3] : [0.62, 0.4]);
    // 桌機：照片只鋪滿第一個畫面的高度，舞台因為文字變高時照片不跟著放大
    const PHt = mobile() ? H : Math.min(H, Math.max(520, innerHeight - 64));
    U.uPH.value = PHt < H ? PHt : 1e5;
    let iw = W, ih = W / imgAspect; if (ih < PHt) { ih = PHt; iw = PHt * imgAspect; }
    U.uCover.value.set((W - iw) * px, (PHt - ih) * py, iw, ih);
    U.uFit.value = 0;
    if (fit && !mobile()) {                         // 作品照片：完整放在右半邊，不鋪滿整個舞台
      const bx = W * 0.47, bw = W * 0.95 - bx, by = 110, bh = Math.min(PHt, H) - 200;
      let fw = bw, fh = bw / imgAspect; if (fh > bh) { fh = bh; fw = bh * imgAspect; }
      U.uCover.value.set(bx + (bw - fw) / 2, by + (bh - fh) / 2, fw, fh);
      U.uFit.value = 1;
    }
  }
  new ResizeObserver(size).observe(st);

  let px = 0, py = 0, cx = 0, cy = 0;
  st.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = st.getBoundingClientRect();
    px = ((e.clientX - b.left) / b.width - 0.5) * 2; py = ((e.clientY - b.top) / b.height - 0.5) * 2;
  });
  let burstAt = -99;
  const burst = (x, y) => { U.uBurst.value.set(x, y); burstAt = performance.now() / 1000; };
  st.addEventListener('cue', () => burst(U.uSpot.value.x, U.uSpot.value.y));

  let visible = true, running = false, t0 = 0, last = 0, introDone = false;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(st);
  document.addEventListener('visibilitychange', kick);
  function kick() { if (t0 && !running && visible && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  // 3D 接手時，頁面上的燈（CSS）已經閃過、亮著了，所以這裡直接全亮，只留光塵炸開和鏡頭往前推，
  // 不再暗一次。
  const tmp = new Vector3();
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    const cs = st.style;
    const sx = parseFloat(cs.getPropertyValue('--x')), sy = parseFloat(cs.getPropertyValue('--y')), r = parseFloat(cs.getPropertyValue('--r'));
    if (!isNaN(sx)) U.uSpot.value.set(sx, sy, r || 170);
    U.uLamp.value.set(W * (mobile() ? 0.5 : 0.62), -40);
    U.uTime.value = t;
    U.uPow.value = Math.min(1, 0.7 + t * 1.5);
    if (!introDone && t > 0.1) { introDone = true; burst(U.uSpot.value.x, U.uSpot.value.y); }
    U.uBT.value = now / 1000 - burstAt;
    cx += (px - cx) * 0.05; cy += (py - cy) * 0.05;
    U.uPar.value.set(cx, cy);
    const push = 1 - Math.min(1, t / 1.8); const ez = 1 + 0.12 * push * push * push;
    cam.position.set(cx * 0.25, -cy * 0.15, CZ * ez); cam.lookAt(0, 0, 0);

    // 道具：放在追光燈中心那個點的位置
    const showing = active >= 0 && st.classList.contains('showing');
    // 有真實模型的項目才把照片壓暗讓模型出場；其他項目就是看照片
    const hasProp = showing && !!props[active];
    U.uDim.value += ((hasProp ? 0.08 : 1) - U.uDim.value) * 0.1;
    const wx = (U.uSpot.value.x / W - 0.5) * VIEW_H * cam.aspect, wy = -(U.uSpot.value.y / H - 0.5) * VIEW_H;
    const rad = U.uSpot.value.z * 0.5 * VIEW_H / H;
    props.forEach((p, i) => {
      if (!p) return;
      const target = showing && i === active ? 1 : 0;
      p.a += (target - p.a) * (target ? 0.09 : 0.16);
      p.g.visible = p.a > 0.01;
      if (!p.g.visible) return;
      const e = 1 - Math.pow(1 - p.a, 3);
      p.h.position.set(wx, wy - (1 - e) * rad * 1.6, 0);
      p.h.scale.setScalar(rad * (0.55 + 0.45 * e));
      p.tick(t, dt);
    });
    key.position.set((U.uLamp.value.x / W - 0.5) * VIEW_H * cam.aspect, VIEW_H * 0.6, 2.5);
    key.target.position.set(wx, wy, 0);
    key.intensity = 90 * U.uPow.value;

    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  ready.then(() => {
    size();
    renderer.compile(scene, cam);
    st.classList.add('has-3d');
    t0 = performance.now();
    kick();
  }).catch(() => cv.remove());
}
