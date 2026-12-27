// 介面文字：中文版、英文版共用同一支程式
const EN = (document.documentElement.lang || '').startsWith('en');
const T = EN
  ? { menu: 'Menu', close: 'Close', dark: 'Dark', light: 'Light', go: 'See this one ↓', open: 'Open the project page →', swipe: 'Swipe the photo to browse projects', see: 'Tap for details', model: 'Tap the photo to load the 3D model', parts: ['Shell', 'Lid', 'Propeller guard'], all: 'You found them all. If you want to talk, the contact details are at the bottom.', more: 'Keep moving the light, there is more on stage.' }
  : { menu: '選單', close: '關閉', dark: '深色', light: '淺色', go: '看這段經歷 ↓', open: '打開作品頁 →', swipe: '左右滑照片，換作品看', see: '點這裡看介紹', model: '點一下照片載入 3D 模型', parts: ['外艙', '上蓋', '螺旋槳護架'], all: '全部找到了。想聊聊的話，到最下面的聯絡區找我', more: '繼續移動燈光，台上還有別的' };

// 3D：首頁舞台的光塵、作品頁的模型。要用到才載入 three.js，載不到就維持原本的樣子
const BASE = new URL('.', document.currentScript.src).href;
function load3d(file, el, ...args) {
  import(BASE + 'tools/three3d/src/' + file + '?v=8').then(m => m.default(el, ...args)).catch(() => {});
}
const LITE3D = (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900) || !!navigator.connection?.saveData;
document.querySelectorAll('.m3d').forEach(box => {
  // 手機：先放照片，點一下才載入 3D，不在背景一直跑
  if (LITE3D) {
    const hint = box.querySelector('.m3d-hint'), view = box.querySelector('.m3d-view');
    hint.textContent = EN ? 'Tap the photo to load the 3D model' : '點一下照片載入 3D 模型';
    view.style.cursor = 'pointer';
    view.addEventListener('click', () => load3d('model3d.js', box, BASE), { once: true });
    return;
  }
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    io.disconnect(); load3d('model3d.js', box, BASE);
  }, { rootMargin: '300px' });
  io.observe(box);
});
// 手機（觸控、螢幕短邊小於 900px）實測 3D 會卡，改成顯示靜態照片；省流量模式、減少動態也一樣
const LITE = (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900)
  || matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
(() => {
  const st = document.querySelector('.hero.stage');
  if (!st || LITE || innerWidth < 900) return;   // 窄視窗用手機版排法，不疊 3D
  const go = () => setTimeout(() => load3d('stage3d.js', st, BASE), 400);
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
})();

// 首頁捲動故事：算出捲到哪（--p），切換說明文字；能動畫才釘住、載入 3D
(() => {
  const sec = document.querySelector('.story');
  if (!sec) return;
  if (LITE) {
    // 手機：不釘住捲動，照片＋四段文字排開；照片點一下才載入真的 3D 外艙模型，可以換零件、用手指轉
    const view = sec.querySelector('.story-view'), photo = sec.querySelector('.story-photo');
    sec.classList.add('m3d', 'm3d-lite');
    view.classList.add('m3d-view'); photo.classList.add('m3d-fallback');
    view.insertAdjacentHTML('beforebegin', `<div class="m3d-tabs" role="tablist">${['mars-shell', 'mars-lid', 'mars-guard'].map((k, i) => `<button type="button" role="tab" data-part="${k}" aria-selected="${!i}">${T.parts[i]}</button>`).join('')}</div>`);
    view.insertAdjacentHTML('afterend', `<p class="m3d-hint">${T.model}</p>`);
    view.addEventListener('click', () => load3d('model3d.js', sec, BASE), { once: true });
    // 四段文字：捲到哪一段就亮哪一段
    const steps = [...sec.querySelectorAll('.story-steps li')];
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-35% 0px -35% 0px' });
    steps.forEach(li => io.observe(li));
    return;
  }
  sec.classList.add('pinned');
  const steps = [...sec.querySelectorAll('.story-steps li')];
  let ticking = false;
  const update = () => {
    ticking = false;
    const b = sec.getBoundingClientRect(), span = b.height - innerHeight;
    const p = Math.min(1, Math.max(0, -b.top / span));
    sec.style.setProperty('--p', p.toFixed(4));
    const i = Math.min(steps.length - 1, Math.floor(p * steps.length));
    steps.forEach((li, k) => li.classList.toggle('on', k === i));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update); update();
  const io = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    io.disconnect(); load3d('story3d.js', sec, BASE);
  }, { rootMargin: '600px' });
  io.observe(sec);
})();

// 中／英切換：保留現在看到的段落
document.querySelectorAll('.lang-btn').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const sec = [...document.querySelectorAll('main section[id]')].reverse().find(s => s.getBoundingClientRect().top < innerHeight * 0.4);
  try { localStorage.setItem('lang', EN ? 'zh' : 'en'); } catch (err) {}
  location.href = a.getAttribute('href') + (sec ? '#' + sec.id : '');
}));

// 經歷篩選
const btns = document.querySelectorAll('.filters button');
const items = document.querySelectorAll('.tl li[data-c]');
const years = document.querySelectorAll('.tl-year');
btns.forEach(b => b.addEventListener('click', () => {
  btns.forEach(x => x.classList.toggle('on', x === b));
  const f = b.dataset.f;
  items.forEach(li => { li.hidden = f !== 'all' && !li.dataset.c.split(' ').includes(f); });
  // 某年份底下全被篩掉就把年份標題也藏起來
  years.forEach(y => {
    let n = y.nextElementSibling, any = false;
    while (n && !n.classList.contains('tl-year')) { if (!n.hidden) any = true; n = n.nextElementSibling; }
    y.hidden = !any;
  });
}));

// 相簿放大：同一組照片可以左右切換（手機左右滑、往下滑關閉；電腦用方向鍵）
const lb = document.querySelector('.lightbox');
const lbImg = lb.querySelector('img');
const lbN = document.createElement('span'); lbN.className = 'lb-n'; lb.appendChild(lbN);
let lbSet = [], lbI = 0, lbFrom = null;
const lbBtn = lb.querySelector('.lb-close');
lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', EN ? 'Enlarged photo' : '放大照片');
const lbShow = (i, dir = 0) => {
  lbI = (i + lbSet.length) % lbSet.length; const im = lbSet[lbI];
  lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
  lbN.textContent = lbSet.length > 1 ? `${lbI + 1} / ${lbSet.length}` : '';
  lbImg.style.transition = 'none'; lbImg.style.transform = dir ? `translateX(${dir * 40}px)` : ''; lbImg.style.opacity = dir ? '0' : '';
  requestAnimationFrame(() => { lbImg.style.transition = ''; lbImg.style.transform = ''; lbImg.style.opacity = ''; });
};
const openLb = i => { const box = i.closest('.masonry, .more-photos'); lbSet = box ? [...box.querySelectorAll('img')] : [i]; lbFrom = document.activeElement; lb.hidden = false; lbShow(lbSet.indexOf(i)); lbBtn.focus({ preventScroll: true }); };
document.querySelectorAll('.ph').forEach(p => p.addEventListener('click', () => openLb(p.querySelector('img'))));
// 經歷裡的照片也能用鍵盤打開（Tab 移過去，按 Enter 或空白鍵）
document.querySelectorAll('.more-photos img').forEach(i => {
  i.tabIndex = 0; i.setAttribute('role', 'button');
  i.addEventListener('click', () => openLb(i));
  i.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
});
const close = () => { lb.hidden = true; lbFrom?.focus({ preventScroll: true }); lbFrom = null; lbImg.src = ''; lbImg.style.transform = ''; lb.style.background = ''; };
let lbT = null, lbMoved = false;
lb.addEventListener('click', e => { if (lbMoved) { lbMoved = false; return; } if (e.target !== lbImg || lbSet.length < 2) { if (e.target !== lbImg) close(); return; } lbShow(lbI + (e.offsetX > lbImg.clientWidth / 2 ? 1 : -1), e.offsetX > lbImg.clientWidth / 2 ? 1 : -1); });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') close();
  if (e.key === 'Tab') { e.preventDefault(); lbBtn.focus(); }
  if (e.key === 'ArrowRight' && lbSet.length > 1) lbShow(lbI + 1, 1);
  if (e.key === 'ArrowLeft' && lbSet.length > 1) lbShow(lbI - 1, -1);
});
lb.addEventListener('touchstart', e => { const t = e.touches[0]; lbT = { x: t.clientX, y: t.clientY, dx: 0, dy: 0 }; lbImg.style.transition = 'none'; }, { passive: true });
lb.addEventListener('touchmove', e => {
  if (!lbT) return; const t = e.touches[0]; lbT.dx = t.clientX - lbT.x; lbT.dy = t.clientY - lbT.y;
  if (Math.abs(lbT.dx) > Math.abs(lbT.dy)) lbImg.style.transform = `translateX(${lbT.dx}px)`;
  else if (lbT.dy > 0) { lbImg.style.transform = `translateY(${lbT.dy}px) scale(${1 - Math.min(lbT.dy, 300) / 1200})`; lb.style.background = `rgba(16,26,44,${0.94 - Math.min(lbT.dy, 300) / 500})`; }
}, { passive: true });
lb.addEventListener('touchend', () => {
  if (!lbT) return; const { dx, dy } = lbT; lbT = null; lbImg.style.transition = '';
  lbMoved = Math.abs(dx) > 10 || Math.abs(dy) > 10;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) && lbSet.length > 1) { navigator.vibrate?.(8); lbShow(lbI + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
  else if (dy > 110 && dy > Math.abs(dx)) close();
  else { lbImg.style.transform = ''; lb.style.background = ''; }
});

// 捲動時標示目前在哪一段
const links = [...document.querySelectorAll('.bar-nav a')];
const secs = links.map(a => { const h = a.getAttribute('href'); return h.startsWith('#') ? document.querySelector(h) : null; });
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
secs.forEach(s => s && spy.observe(s));

// 手機選單
const bar = document.querySelector('.bar');
const mb = document.querySelector('.menu-btn');
if (mb) mb.addEventListener('click', () => {
  const o = bar.classList.toggle('open');
  mb.setAttribute('aria-expanded', o); mb.textContent = o ? T.close : T.menu;
});
if (mb) links.forEach(a => a.addEventListener('click', () => { bar.classList.remove('open'); mb.setAttribute('aria-expanded', false); mb.textContent = T.menu; }));

// ---------- 深色／淺色 ----------
const theme = { ink: '23,36,58', acc: '81,109,152', dot: '145,174,210' };
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (document.documentElement.getAttribute('data-theme') || (darkMQ.matches ? 'dark' : 'light')) === 'dark';
function applyTheme() {
  const cs = getComputedStyle(document.documentElement);
  theme.ink = cs.getPropertyValue('--radar-ink').trim();
  theme.acc = cs.getPropertyValue('--radar-acc').trim();
  theme.dot = cs.getPropertyValue('--dot').trim();
  const d = isDark();
  document.querySelectorAll('img[data-dark]').forEach(img => {
    if (!img.dataset.light) img.dataset.light = img.getAttribute('src');
    const want = d ? img.dataset.dark : img.dataset.light;
    if (img.getAttribute('src') !== want) img.setAttribute('src', want);
  });
  const lbl = document.querySelector('.theme-btn .lbl');
  if (lbl) lbl.textContent = d ? T.light : T.dark;
}
document.querySelector('.theme-btn')?.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('theme', next); } catch (e) {}
  applyTheme();
});
darkMQ.addEventListener?.('change', applyTheme);
applyTheme();

// ---------- 開場：舞台燈閃兩下後亮起 ----------
(() => {
  const st = document.querySelector('.hero.stage');
  if (!st) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { st.classList.remove('lamp-off'); return; }
  setTimeout(() => { st.classList.remove('lamp-off'); st.classList.add('lamp-on'); }, 120);
})();

const fine = matchMedia('(pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 首頁背景：會跟著滑鼠亮起來的點陣 ----------
(() => {
  const cv = document.querySelector('.hero-bg');
  if (!cv || calm) return;
  const hero = cv.parentElement, ctx = cv.getContext('2d');
  let w, h, dpr, pts = [], mx = -999, my = -999, t = 0, vis = true;
  const GAP = 30;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = [];
    for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) pts.push([x, y]);
  }
  function frame() {
    if (vis) {
      t += 0.012;
      ctx.clearRect(0, 0, w, h);
      for (const [x, y] of pts) {
        const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy), R = 190;
        let px = x, py = y, r = 1.1, a = 0.28;
        const wave = Math.sin(x * 0.012 + y * 0.008 + t) * 0.5 + 0.5;
        a += wave * 0.12;
        if (d < R) {
          const k = 1 - d / R, e = k * k;
          px += (dx / (d || 1)) * e * 20; py += (dy / (d || 1)) * e * 20;
          r += e * 3.2; a = Math.min(1, a + e * 0.9);
          if (d < R * 0.75) {
            ctx.strokeStyle = `rgba(${theme.acc},${k * 0.35})`; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(px, py); ctx.stroke();
          }
          ctx.fillStyle = `rgba(${theme.acc},${a})`;
        } else ctx.fillStyle = `rgba(${theme.dot},${a})`;
        ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(hero);
  addEventListener('resize', size); size(); frame();
})();

// ---------- 封面照片 3D 傾斜 + 反光 ----------
(() => {
  const f = document.querySelector('.frame.tilt');
  if (!f || !fine || calm) return;
  f.addEventListener('pointermove', e => {
    const b = f.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    f.style.transform = `perspective(900px) rotateY(${(x - .5) * 12}deg) rotateX(${(.5 - y) * 10}deg)`;
    f.style.setProperty('--gx', x * 100 + '%'); f.style.setProperty('--gy', y * 100 + '%');
  });
  f.addEventListener('pointerleave', () => { f.style.transform = ''; });
})();

// ---------- 卡片微傾斜、按鈕被滑鼠吸過去 ----------
if (fine && !calm) {
  document.querySelectorAll('.work, .cert-grid figure').forEach(el => {
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      el.style.transform = `perspective(1000px) translateY(-6px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  document.querySelectorAll('.hero .btn').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const b = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .25}px, ${(e.clientY - b.top - b.height / 2) * .35}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

// ---------- 封面舞台：追光燈找經歷 ----------
(() => {
  const st = document.querySelector('.hero.stage');
  if (!st) return;
  const propsBox = st.querySelector('.props');
  const poly = st.querySelector('.st-beam polygon');
  const svg = st.querySelector('.st-beam');
  const line = st.querySelector('.cue-line');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lis = [...document.querySelectorAll('.tl li[data-c]')];
  const n = lis.length;
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem('cueFound') || '[]'); } catch (e) {}
  const idOf = li => li.id || li.querySelector('h3')?.textContent.trim();

  // 手繪小圖形：依經歷內容配，線條故意不太規則
  const D = {
    star:   'M12 2.6 L14.4 9.3 L21.4 9.1 L15.9 13.6 L18.3 20.6 L12.2 16.4 L6.1 20.8 L8.1 13.8 L2.6 9.7 L9.6 9.1 Z',
    note:   'M8.6 18.6 C8.4 20.6 4.6 21.2 4.5 19 C4.4 17.1 7.8 16.2 8.6 17.4 L9 5.2 L18.8 3.4 L18.6 16.1 C18.4 18.1 14.7 18.7 14.5 16.6 C14.4 14.7 17.8 13.8 18.6 15 M9 8.6 L18.7 6.9',
    plane:  'M2.6 11.4 L21.3 3.2 L15.6 20.6 L11.3 13.2 Z M11.3 13.2 L21.3 3.2 M11.3 13.2 L10.6 18.9 L13.4 16.1',
    planet: 'M12.2 6.4 C16 6.3 18.1 9.4 17.8 12.4 C17.4 15.8 14.6 17.9 11.6 17.6 C8.3 17.3 6.1 14.6 6.4 11.5 C6.7 8.6 9.1 6.5 12.2 6.4 Z M6.9 9.6 C2.1 10.6 1.4 13.4 4.6 14.1 C8 14.9 15.4 12.9 19.2 10.8 C22.4 9 21.9 7.3 17.6 7.9',
    atom:   'M12 3.1 C15.1 3.3 16.1 8 15.6 12.4 C15 17.3 13.4 21 11.8 20.9 C9.2 20.8 8.2 15.9 8.6 11.4 C9 6.6 10.4 3 12 3.1 Z M3.6 8.1 C5.1 5.5 10.1 6.9 13.9 9.2 C18.2 11.8 21.4 15 20.5 16.4 C19.2 18.6 14.1 17.4 10 15 C5.7 12.5 2.6 9.6 3.6 8.1 Z M12 11.4 L12.2 12.6',
    gear:   'M12 8.6 C14 8.5 15.5 10.1 15.4 12.1 C15.3 14 13.8 15.4 11.9 15.4 C10 15.3 8.6 13.8 8.6 11.9 C8.7 10 10.1 8.6 12 8.6 Z M11.1 2.9 L12.9 3 L13.3 5.6 L15.7 6.6 L17.8 5 L19.1 6.3 L17.6 8.5 L18.5 10.8 L21.1 11.2 L21 13 L18.4 13.5 L17.4 15.8 L18.9 17.9 L17.6 19.2 L15.5 17.7 L13.2 18.6 L12.8 21.2 L11 21.1 L10.6 18.5 L8.3 17.5 L6.2 19 L4.9 17.6 L6.4 15.6 L5.5 13.3 L2.9 12.8 L3 11 L5.6 10.6 L6.5 8.3 L5.1 6.2 L6.4 4.9 L8.5 6.4 L10.7 5.5 Z',
    book:   'M12 6.2 C9.5 4.6 6.1 4.4 3.2 5 L3.4 18.8 C6.3 18.2 9.6 18.5 12 20 C14.4 18.4 17.8 18.1 20.7 18.7 L20.6 4.9 C17.8 4.3 14.4 4.6 12 6.2 Z M12 6.2 L12 20',
    radar:  'M4.3 19.6 C3.1 12 7.9 5.1 15.2 4 M7.6 19.4 C7 14.2 10.4 9.2 15.4 8.4 M11 19.3 C10.9 16.2 12.9 13.5 15.6 12.9 M3.4 20.1 L20.6 19.8 M15.6 12.9 L18.4 10.1',
    bulb:   'M12 2.8 C15.9 2.9 18.3 5.7 18.1 8.9 C17.9 11.6 16 12.9 15.3 14.9 L8.9 15 C8.1 13 6.1 11.8 5.9 9 C5.7 5.6 8.3 2.7 12 2.8 Z M9.2 17.6 L14.9 17.5 M10 20.4 L14.1 20.3 M12 15 L11.9 10.6 L10.2 8.8 M11.9 10.6 L13.8 8.9',
    flag:   'M5.2 21.4 L5.6 3 M5.6 4.1 C9.1 2 12.2 6.5 15.6 4.6 C17.2 3.8 18.6 3.6 19.6 4.1 L19.3 12.4 C16.4 11.2 13.6 14.6 10.1 13.1 C8.1 12.2 6.8 12.3 5.5 13',
    eye:    'M2.4 12.1 C5.6 6.6 10.4 5.1 14.2 5.7 C17.4 6.2 20 8.4 21.6 11.8 C18.6 17.2 13.6 18.9 9.6 18.2 C6.4 17.6 4 15.4 2.4 12.1 Z M12 9.1 C13.8 9 15 10.4 14.9 12.1 C14.8 13.7 13.5 14.9 11.9 14.8 C10.3 14.7 9.1 13.4 9.2 11.9 C9.3 10.3 10.5 9.1 12 9.1 Z',
    pencil: 'M15.6 3.6 L20.4 8.3 L8.6 20.2 L3.2 21 L3.9 15.5 Z M13.4 5.9 L18.1 10.5 M3.9 15.5 L8.6 20.2',
    play:   'M4.1 5.3 L19.8 5.1 L20 18.8 L4 19 Z M10 8.9 L15.6 12 L10.1 15.3 Z M4.1 8.4 L6.4 8.4 M4 15.6 L6.3 15.6 M17.7 8.3 L19.9 8.3 M17.8 15.5 L20 15.5',
    bubble: 'M4.2 5.1 C9.4 3.6 15.2 3.6 19.8 5.3 C21.2 8.6 21 12.2 19.7 15.1 C16.4 16.3 13.2 16.5 10.1 16.2 L5.6 20.4 L6.3 15.6 C4.8 15.1 3.6 14.6 3.4 13.8 C2.6 11 2.9 7.8 4.2 5.1 Z',
    heart:  'M12 20.2 C5.1 15.1 2.7 11.3 4.5 7.6 C6.2 4.3 10.2 4.9 12 8.4 C13.9 4.7 18.1 4.2 19.7 7.7 C21.3 11.4 18.7 15.3 12 20.2 Z',
    sparkle:'M12 2.2 C12.6 8.1 13.2 10.9 21.2 12 C13.3 12.9 12.7 15.1 12.1 21.8 C11.4 15.3 10.7 12.8 2.8 12.2 C10.8 11.1 11.4 8.4 12 2.2 Z',
  };
  const PICK = [['越南','plane'],['職涯','star'],['火星','planet'],['量子','atom'],['TRC','gear'],['WordMemo','book'],['機會雷達','radar'],['NUVA','bulb'],
    ['學生會','flag'],['捲線器','gear'],['國防','eye'],['創天下','bulb'],['班代','flag'],['ESP32','gear'],['Fusion','gear'],['單字網站','book'],
    ['跨考','pencil'],['青年百億','plane'],['影片','play'],['熱舞社','note'],['丹麥','bubble'],['英文簡報','bubble']];
  const shapeFor = (li, t) => D[li.dataset.shape] || D[(PICK.find(([k]) => t.includes(k)) || [0, 'sparkle'])[1]];
  const items = lis.map((li, i) => {
    const title = li.querySelector('h3')?.textContent.trim() || '';
    const SHORT = { '越南':'TDTU 交流', '職涯探索':'職涯探索佳作', '火星':'火星車競賽', '全國智慧運算':'量子競賽', 'TRC':'TRC 競賽', 'WordMemo':'WordMemo', '中原機會雷達':'機會雷達', 'NUVA':'NUVA 大使', '學生會':'學生會公關部', '捲線器':'捲線器', '國防':'國防 AI 競賽', '桃園之星':'創天下競賽', '班代':'班代', 'ESP32':'ESP32 小車', 'Fusion':'3D 列印', 'AI 英文單字':'單字網站', '社會組跨考':'跨考自然組', '青年百億':'青年百億', '活動影片':'影片剪輯', '熱舞社':'熱舞社幹部', '丹麥':'丹麥交流主持', '班級英文簡報':'英文簡報' };
    const key = Object.keys(SHORT).find(k => title.includes(k));
    const short = li.dataset.short || (key ? SHORT[key] : title.replace(/^2026\s*/, '').split(/[　、（]/)[0]);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'prop';
    b.innerHTML = `<svg class="doodle" viewBox="0 0 24 24" aria-hidden="true"><path d="${shapeFor(li, title)}"/></svg><span></span><b></b>`;
    b.querySelector('span').textContent = li.querySelector('time')?.textContent.trim() || '';
    b.querySelector('b').textContent = short;
    b.setAttribute('aria-label', title);
    propsBox.appendChild(b);
    const it = { li, el: b, title, time: b.querySelector('span').textContent, desc: li.querySelector('h3 + p')?.textContent.trim() || '', st: li.querySelector('.st')?.outerHTML || '', got: saved.includes(idOf(li)) || saved.includes(title), x: 0, y: 0, lit: 0 };
    if (it.got) b.classList.add('got');
    b.addEventListener('click', e => { e.stopPropagation(); if (mobile) { call(it); cueSheet(it); } else if (it.lit > 0.5 || it.got || e.detail === 0) call(it); else aim(it.x, it.y); });
    b.addEventListener('focus', () => { aim(it.x, it.y); lastMove = performance.now() + 60000; });
    b.addEventListener('blur', () => { lastMove = performance.now(); });
    return it;
  });
  st.querySelectorAll('.total').forEach(e => e.textContent = String(n).padStart(2, '0'));
  const count = () => st.querySelectorAll('.got').forEach(e => { if (e.tagName === 'SPAN') e.textContent = String(items.filter(i => i.got).length).padStart(2, '0'); });
  count();

  // 把經歷散在舞台上：桌機放右半邊，手機放在照片那一塊
  let W = 0, H = 0, mobile = false;
  // 散開擺放：位置隨機但固定（同一個種子），放之前先檢查不會碰到別人和節目單
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function layout() {
    W = st.clientWidth; mobile = W < 900;
    const program = st.querySelector('.program');
    program.style.paddingTop = ''; st.style.minHeight = '';
    // 手機：經歷不散在照片上（會疊在一起、把名字擠下去），改成節目單下面的兩欄清單，樣式在 style.css 的 .m-list
    st.classList.toggle('m-list', mobile);
    // 桌機：一開始就把說明區撐到最高（量過每一則經歷展開的高度），點了之後舞台不會變高、照片不會跳
    line.style.minHeight = '';
    if (!mobile) {
      const probe = line.cloneNode(false); probe.removeAttribute('aria-live'); probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:absolute;visibility:hidden;left:0;width:' + line.offsetWidth + 'px';
      line.parentNode.appendChild(probe);
      let hMax = line.offsetHeight;
      for (const it of items) {
        probe.innerHTML = `<p class="k">CUE 00 / 00　${it.time}</p><h3></h3><p class="d"></p><button class="go" type="button">${T.go}</button><p class="again">${T.more.length > T.all.length ? T.more : T.all}</p>`;
        probe.querySelector('h3').textContent = it.title; probe.querySelector('.d').textContent = it.desc;
        hMax = Math.max(hMax, probe.offsetHeight);
      }
      probe.remove(); line.style.minHeight = hMax + 'px';
    }
    if (mobile) {
      items.forEach(it => { it.el.style.left = it.el.style.top = it.el.style.width = it.el.style.opacity = ''; it.x = it.y = -9999; });
      H = st.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      return;
    }
    // 先量每個標籤的大小（用最大的狀態量，日期也算進去）
    items.forEach(it => { it.el.style.width = 'auto'; it.el.classList.add('measure'); });
    const sizes = items.map(it => { const r = it.el.getBoundingClientRect(); return [Math.ceil(r.width) + 14, Math.ceil(r.height) + 12]; });
    items.forEach(it => it.el.classList.remove('measure'));
    const sb = st.getBoundingClientRect();
    const blocks = mobile ? [] : [...program.children].map(e => { const r = e.getBoundingClientRect(); return [r.left - sb.left - 20, r.top - sb.top - 10, r.right - sb.left + 20, r.bottom - sb.top + 10]; });
    let x0, x1, y0, y1;
    if (mobile) { x0 = 8; x1 = W - 8; y0 = 20; y1 = Math.max(innerHeight * 0.62, 460); }
    else { H = st.clientHeight; x0 = W * 0.46; x1 = W - 16; y0 = H * 0.06; y1 = H * 0.95; }
    let placedOk = false;
    for (let attempt = 0; attempt < 24; attempt++) {
      const rand = rng(20261121 + attempt), placed = []; let ok = true;
      for (let i = 0; i < n && ok; i++) {
        const [w, h] = sizes[i]; let done = false;
        for (let k = 0; k < 600 && !done; k++) {
          const x = x0 + w / 2 + rand() * Math.max(1, x1 - x0 - w), y = y0 + h / 2 + rand() * Math.max(1, y1 - y0 - h);
          const box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
          const hit = a => box[0] < a[2] && a[0] < box[2] && box[1] < a[3] && a[1] < box[3];
          if (placed.some(p => hit(p.box)) || blocks.some(hit)) continue;
          placed.push({ i, x, y, box }); done = true;
        }
        if (!done) ok = false;
      }
      if (ok) { placed.forEach(p => { const it = items[p.i]; it.x = p.x; it.y = p.y; }); placedOk = true; break; }
      if (mobile) continue;                       // 手機不拉長，免得名字被推到第二、三個畫面
      y1 += 80;                                   // 放不下就把舞台拉長一點再試
      st.style.minHeight = (y1 + 30) + 'px';
    }
    if (!placedOk) {                               // 保險：真的放不下就排成不重疊的格子
      const cols = mobile ? 3 : 4, cw = (x1 - x0) / cols, rows = Math.ceil(n / cols);
      // 手機：照片那塊高度平均分給每一排（日期平常是收起來的，不用留它的高度）
      const rh = mobile ? (y1 - y0) / rows : Math.max(...sizes.map(s => s[1]));
      items.forEach((it, i) => {
        const r = Math.floor(i / cols), shift = mobile ? (r % 2 ? 0.08 : -0.08) * cw : 0;  // 手機一排左一排右，看起來比較散
        it.x = x0 + cw * (i % cols + 0.5) + shift; it.y = y0 + rh * (r + 0.5);
      });
      y1 = y0 + rh * rows;
      if (!mobile) st.style.minHeight = (y1 + 30) + 'px';
    }
    if (mobile) program.style.paddingTop = (y1 + 28) + 'px';
    H = st.clientHeight;
    items.forEach(it => { it.el.style.left = it.x + 'px'; it.el.style.top = it.y + 'px'; it.el.style.width = ''; });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  }

  // 手機版照片那一塊的高度（和 style.css 的 .m-list 一致），追光燈只在這塊裡移動
  const PH = () => Math.min(innerHeight * 0.62, 560);
  function jump(li) {
    const d = li.querySelector('details'); if (d) d.open = true;
    li.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: mobile ? 'start' : 'center' });   // 手機展開後比螢幕高，對齊頂端才看得到標題
    li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
  }

  // 追光燈：滑鼠帶著走，沒動的時候自己在台上搜尋
  let sx = 0, sy = 0, tx = 0, ty = 0, R = 170, lastMove = -1e9, t0 = performance.now(), hot = null;
  let manualAt = 0;
  function aim(x, y) { tx = x; ty = y; lastMove = manualAt = performance.now(); }
  st.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = st.getBoundingClientRect(); aim(e.clientX - b.left, e.clientY - b.top);
  });
  // 手機：手指點或左右拖曳照片，燈就跟著走
  let touching = false;
  st.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    touching = true; const b = st.getBoundingClientRect(); aim(e.clientX - b.left, e.clientY - b.top);
  });
  st.addEventListener('pointermove', e => {
    if (!touching || e.pointerType === 'mouse') return;
    const b = st.getBoundingClientRect(); aim(e.clientX - b.left, e.clientY - b.top);
  });
  ['pointerup', 'pointercancel'].forEach(t => st.addEventListener(t, () => { touching = false; }));

  function frame(now) {
    if (st.classList.contains('showing')) {           // 正在介紹某件作品：燈打在舞台中央
      tx = mobile ? W * 0.5 : W * 0.7; ty = mobile ? PH() * 0.45 : H * 0.48;
    } else if (now - lastMove > 2600 && !calm) {                 // 閒置：追光燈在台上畫 8 字找人
      const t = (now - t0) / 1000;
      const cx = mobile ? W * 0.5 : W * 0.72, cy = mobile ? PH() * 0.42 : H * 0.5;
      tx = cx + Math.sin(t * 0.55) * W * (mobile ? 0.32 : 0.2);
      ty = cy + Math.sin(t * 1.1) * (mobile ? PH() * 0.2 : H * 0.28);
    }
    const k = calm ? 1 : 0.12;
    sx += (tx - sx) * k; sy += (ty - sy) * k;
    const showing = st.classList.contains('showing');
    R += ((showing ? (mobile ? 170 : 300) : (mobile ? 120 : 170)) - R) * 0.12;
    st.style.setProperty('--x', sx + 'px'); st.style.setProperty('--y', sy + 'px'); st.style.setProperty('--r', R + 'px');
    // 光束：從舞台上方的燈打下來
    const lx = W * (mobile ? 0.5 : 0.62), ly = -40, ang = Math.atan2(sy - ly, sx - lx), px = Math.cos(ang + Math.PI / 2) * R * 0.9, py = Math.sin(ang + Math.PI / 2) * R * 0.9;
    poly.setAttribute('points', `${lx - 6},${ly} ${lx + 6},${ly} ${sx + px},${sy + py} ${sx - px},${sy - py}`);
    hot = null;
    if (!mobile) for (const it of items) {
      const d = Math.hypot(it.x - sx, it.y - sy);
      it.lit = Math.max(0, Math.min(1, (R * 0.95 - d) / (R * 0.35)));
      it.el.style.opacity = it.el === document.activeElement ? 1 : Math.max(it.lit, it.got ? 0.55 : 0);
      if (it.lit > 0.6 && (!hot || d < Math.hypot(hot.x - sx, hot.y - sy))) hot = it;
      it.el.classList.toggle('hot', it === hot);
    }
    requestAnimationFrame(frame);
  }

  function call(it) {
    it.got = true; it.el.classList.add('got');
    st.dispatchEvent(new CustomEvent('cue'));
    try { localStorage.setItem('cueFound', JSON.stringify(items.filter(i => i.got).map(i => idOf(i.li)))); } catch (e) {}
    const got = items.filter(i => i.got).length;
    line.classList.remove('pop'); void line.offsetWidth; line.classList.add('pop');
    line.innerHTML = `<p class="k">CUE ${String(got).padStart(2, '0')} / ${String(n).padStart(2, '0')}　${it.time}</p><h3></h3><p class="d"></p><button class="go" type="button">${T.go}</button>
      <p class="again">${got === n ? T.all : T.more}</p>`;
    line.querySelector('h3').textContent = it.title;
    line.querySelector('.d').textContent = it.desc;
    line.querySelector('.go').addEventListener('click', () => {
      const d = it.li.querySelector('details'); if (d) d.open = true;
      it.li.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      it.li.classList.remove('flash'); void it.li.offsetWidth; it.li.classList.add('flash');
    });
  }

  st.addEventListener('click', e => { if (hot && e.target.closest('.program') == null) call(hot); });

  // 節目單：滑過去，舞台換成那件作品；點了跳到詳細經歷
  const photos = [...st.querySelectorAll('.st-photo')];
  const base = photos[0].getAttribute('src');
  let swapT = null, curSrc = base;
  function showPhoto(src, pos) {
    if (src === curSrc) return;
    curSrc = src; clearTimeout(swapT);
    st.classList.toggle('showing', src !== base);
    st.classList.add('swapping');
    swapT = setTimeout(() => {
      photos.forEach(p => { p.src = src; p.style.objectPosition = pos; });
      st.classList.remove('swapping');
    }, 180);
  }
  const pgItems = [...st.querySelectorAll('.pg-item')];
  pgItems.forEach(btn => {
    const img = new Image(); img.src = btn.dataset.img;           // 先載好，換的時候不會閃
    btn.addEventListener('mouseenter', () => {
      pgItems.forEach(b => b.classList.toggle('on', b === btn));
      showPhoto(btn.dataset.img, '50% 45%');
    });
    btn.addEventListener('focus', () => showPhoto(btn.dataset.img, '50% 45%'));
    btn.addEventListener('click', () => {
      if (mobile) { workSheet(btn); return; }
      if (btn.dataset.page) { location.href = btn.dataset.page; return; }
      const li = document.querySelector(btn.dataset.target);
      if (!li) return;
      const d = li.querySelector('details'); if (d) d.open = true;
      li.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
    });
  });
  st.querySelector('.pg-list').addEventListener('mouseleave', () => {
    pgItems.forEach(b => b.classList.remove('on'));
    showPhoto(base, '');
  });
  // 手機：點經歷或作品，從下方拉出一張卡片（照片打燈、說明、按鈕），不用整頁跳走
  const sheet = document.createElement('div');
  sheet.className = 'm-sheet'; sheet.hidden = true;
  sheet.innerHTML = `<div class="m-sheet-bg"></div><div class="m-sheet-card" role="dialog" aria-modal="true"><div class="m-sheet-grip" aria-hidden="true"></div><div class="m-sheet-body"></div><button type="button" class="m-sheet-close">${T.close}</button></div>`;
  document.body.appendChild(sheet);
  const sBody = sheet.querySelector('.m-sheet-body');
  let sheetT = null;
  function openSheet(build) {
    clearTimeout(sheetT); dropGL();
    sBody.innerHTML = ''; build(sBody); sBody.scrollTop = 0;
    sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('open'));
  }
  function dropGL() { sBody.querySelectorAll('canvas').forEach(c => (c.getContext('webgl2') || c.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext()); }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('open');
    sheetT = setTimeout(() => { dropGL(); sBody.innerHTML = ''; sheet.hidden = true; }, 260);
  }
  sheet.querySelector('.m-sheet-bg').addEventListener('click', closeSheet);
  sheet.querySelector('.m-sheet-close').addEventListener('click', closeSheet);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  // 卡片往下拉就收起來（內容捲到最上面時才接手，不影響卡片裡面的捲動）
  const card = sheet.querySelector('.m-sheet-card');
  let dragY = null, dragD = 0;
  card.addEventListener('touchstart', e => { dragY = (sBody.scrollTop <= 0 || e.target.closest('.m-sheet-grip')) && !e.target.closest('.m3d-view') ? e.touches[0].clientY : null; dragD = 0; }, { passive: true });
  card.addEventListener('touchmove', e => {
    if (dragY == null) return;
    dragD = Math.max(0, e.touches[0].clientY - dragY);
    if (dragD > 0) { card.style.transition = 'none'; card.style.transform = `translateY(${dragD}px)`; }
  }, { passive: true });
  card.addEventListener('touchend', () => {
    if (dragY == null) return;
    card.style.transition = card.style.transform = ''; dragY = null;
    if (dragD > 90) closeSheet();
  });
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function cueSheet(it) {
    const got = items.filter(i => i.got).length;
    openSheet(b => {
      b.append(el('p', 'k', `CUE ${String(got).padStart(2, '0')} / ${String(n).padStart(2, '0')}　${it.time}`), el('h3', '', it.title), el('p', 'd', it.desc));
      const go = el('button', 'm-go', T.go); go.type = 'button';
      go.addEventListener('click', () => { closeSheet(); jump(it.li); });
      b.append(go, el('p', 'again', got === n ? T.all : T.more));
    });
  }
  function workSheet(btn) {
    const t = btn.querySelector('.pg-t'), sub = t.querySelector('small')?.textContent || '';
    const name = [...t.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim();
    const page = btn.getAttribute('data-page'), isMars = /mars/.test(page || '');
    openSheet(b => {
      const fig = el('figure', 'm-work' + (isMars ? ' m3d' : ''));
      if (isMars) fig.insertAdjacentHTML('beforeend', `<div class="m3d-tabs" role="tablist">${['mars-shell', 'mars-lid', 'mars-guard'].map((k, i) => `<button type="button" role="tab" data-part="${k}" aria-selected="${!i}">${T.parts[i]}</button>`).join('')}</div>`);
      const view = el('div', 'm-work-photo' + (isMars ? ' m3d-view' : ''));
      const img = el('img', isMars ? 'm3d-fallback' : ''); img.src = btn.dataset.img; img.alt = '';
      view.append(img); fig.append(view);
      if (isMars) {
        fig.append(el('p', 'm3d-hint', T.model));
        view.addEventListener('click', () => load3d('model3d.js', fig, BASE), { once: true });
      }
      b.append(el('p', 'k', btn.querySelector('em')?.textContent || ''), el('h3', '', name), el('p', 'd', sub), fig);
      if (page) { const a = el('a', 'm-go', T.open); a.href = page; b.append(a); }
      else if (btn.dataset.target) {
        const go = el('button', 'm-go', T.go); go.type = 'button';
        go.addEventListener('click', () => { closeSheet(); const li = document.querySelector(btn.dataset.target); if (li) jump(li); });
        b.append(go);
      }
    });
  }
  // 手機：照片那一塊左右滑，換成節目單裡的作品；上面的小標籤點了就拉出那件作品的卡片
  const swipeTag = document.createElement('button');
  swipeTag.type = 'button'; swipeTag.className = 'm-swipe';
  st.appendChild(swipeTag);
  let wIdx = -1;
  function setWork(i) {
    wIdx = i;
    pgItems.forEach((b, k) => b.classList.toggle('on', k === i));
    const btn = pgItems[i];
    showPhoto(btn ? btn.dataset.img : base, btn ? '50% 45%' : '');
    const dots = pgItems.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    swipeTag.innerHTML = `<span></span><small></small><b>${dots}</b>`;
    swipeTag.querySelector('span').textContent = btn ? [...btn.querySelector('.pg-t').childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join('').trim() : T.swipe;
    swipeTag.querySelector('small').textContent = btn ? T.see : '';
    swipeTag.classList.toggle('is-work', !!btn);
  }
  swipeTag.addEventListener('click', e => { e.stopPropagation(); if (wIdx >= 0) workSheet(pgItems[wIdx]); });
  let sw = null;
  st.addEventListener('touchstart', e => {
    const b = st.getBoundingClientRect(), t = e.touches[0];
    sw = mobile && t.clientY - b.top < PH() && !e.target.closest('.program, .props, .m-swipe') ? { x: t.clientX, y: t.clientY } : null;
  }, { passive: true });
  st.addEventListener('touchend', e => {
    if (!sw) return;
    const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y; sw = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      const m = pgItems.length;
      setWork(dx < 0 ? (wIdx + 1) % m : (wIdx <= 0 ? m - 1 : wIdx - 1));
      navigator.vibrate?.(8);
    }
  });
  // 手機傾斜，追光燈跟著動（iPhone 等要權限的瀏覽器，第一次點畫面時會問一次）
  let tiltOn = false, tiltAsked = false;
  function onTilt(e) {
    if (!mobile || e.gamma == null || touching || performance.now() - manualAt < 1500) return;
    tiltOn = true;
    const g = Math.max(-30, Math.min(30, e.gamma)), bt = Math.max(-25, Math.min(25, (e.beta || 45) - 45));
    tx = W * 0.5 + g / 30 * W * 0.42; ty = PH() * 0.42 + bt / 25 * PH() * 0.3; lastMove = performance.now();
  }
  function askTilt() {
    const D = window.DeviceOrientationEvent;
    if (tiltAsked || !mobile || !D || typeof D.requestPermission !== 'function') return;
    tiltAsked = true;
    D.requestPermission().then(r => { if (r === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {});
  }
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') addEventListener('deviceorientation', onTilt);
  else addEventListener('touchend', askTilt, { passive: true });   // 要權限的瀏覽器：第一次點畫面時順便問
  setWork(-1);
  addEventListener('resize', layout);
  layout(); sx = tx = W * (mobile ? 0.55 : 0.62); sy = ty = mobile ? PH() * 0.42 : H * 0.45;
  // 舞台排完之後高度可能變了，網址有 #段落 的話再對準一次（中英切換時用得到）
  const reHash = () => { const t = location.hash && document.querySelector(location.hash); if (t) t.scrollIntoView({ behavior: 'auto' }); };
  reHash(); addEventListener('load', reHash, { once: true });
  requestAnimationFrame(frame);
})();

// 手機作品區：橫滑的卡片牌堆。中間那張放大、旁邊的往後轉；點一下卡片翻面看細節
(() => {
  const list = document.querySelector('.works .work-list');
  if (!list || innerWidth >= 900) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = EN ? { hint: 'Swipe for more · tap a card to flip it', flip: 'Tap to flip', back: 'Tap the card to flip back' }
               : { hint: '左右滑換作品，點卡片翻面看細節', flip: '點一下翻面', back: '點卡片空白處翻回正面' };
  const cards = [...list.querySelectorAll(':scope > .work')];
  cards.forEach(c => {
    const img = c.querySelector('img'), body = c.querySelector(':scope > div');
    const a = img?.parentElement.tagName === 'A' ? img.parentElement : null;
    const flip = document.createElement('div'); flip.className = 'm-flip';
    const front = document.createElement('div'); front.className = 'm-front';
    const back = document.createElement('div'); back.className = 'm-back';
    if (img) front.appendChild(img);
    const cap = document.createElement('div'); cap.className = 'm-cap';
    const why = body.querySelector('p');
    cap.innerHTML = `<h3></h3><p></p><span class="m-flip-hint">${L.flip}</span>`;
    cap.querySelector('h3').textContent = body.querySelector('h3')?.textContent || '';
    cap.querySelector('p').textContent = (why?.textContent || '').replace(/^[^：:]{1,8}[：:]\s*/, '');
    front.appendChild(cap);
    back.appendChild(body);
    const tip = document.createElement('p'); tip.className = 'm-back-tip'; tip.textContent = L.back; back.appendChild(tip);
    if (a) a.remove();
    flip.append(front, back); c.appendChild(flip);
  });
  list.classList.add('m-deck');
  const bar = document.createElement('div'); bar.className = 'm-deck-bar';
  bar.innerHTML = `<span class="m-deck-n"></span><span class="m-deck-track"><i></i></span><span class="m-deck-hint">${L.hint}</span>`;
  list.after(bar);
  const nEl = bar.querySelector('.m-deck-n'), fill = bar.querySelector('.m-deck-track i');
  let cur = -1, touched = false, raf = 0;
  const update = () => {
    raf = 0;
    const mid = list.scrollLeft + list.clientWidth / 2;
    let best = 0, bd = 1e9;
    cards.forEach((c, i) => {
      const cc = c.offsetLeft + c.offsetWidth / 2, d = (cc - mid) / c.offsetWidth;
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      const k = Math.max(-1.2, Math.min(1.2, d));
      c.style.transform = calm ? '' : `perspective(900px) rotateY(${-k * 12}deg) scale(${1 - Math.min(Math.abs(k), 1) * 0.06})`;
      c.style.opacity = 1 - Math.min(Math.abs(k), 1) * 0.35;
    });
    if (best !== cur) {
      if (cur >= 0 && touched) navigator.vibrate?.(6);
      cards[cur]?.classList.remove('flipped');
      cur = best; nEl.textContent = `${cur + 1} / ${cards.length}`;
      fill.style.width = ((cur + 1) / cards.length * 100) + '%';
    }
  };
  list.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  list.addEventListener('touchstart', () => { touched = true; }, { passive: true, once: true });
  cards.forEach((c, i) => c.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    if (i !== cur) { list.scrollTo({ left: c.offsetLeft - (list.clientWidth - c.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); return; }
    c.classList.toggle('flipped'); navigator.vibrate?.(10);
    if (c.classList.contains('flipped')) c.querySelector('.m-back').scrollTop = 0;
  }));
  addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(update); });
  update();
  // 第一次滑到作品區時，牌堆輕輕往左推一下，提示可以橫滑
  if (!calm) new IntersectionObserver((es, io) => es.forEach(e => {
    if (!e.isIntersecting) return; io.disconnect();
    setTimeout(() => { if (list.scrollLeft < 4) { list.scrollTo({ left: 70, behavior: 'smooth' }); setTimeout(() => list.scrollTo({ left: 0, behavior: 'smooth' }), 450); } }, 300);
  }), { threshold: 0.5 }).observe(list);
})();
