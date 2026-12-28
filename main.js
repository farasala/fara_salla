// Голова на первом экране: поворот и свет идут за курсором или пальцем
const s = {};
s.still = matchMedia('(prefers-reduced-motion: reduce)');
s.goal = [-0.25, -0.35]; s.pos = [-0.25, -0.35]; s.seen = 0;
const hero = document.querySelector('.hero'), box = document.querySelector('.hero-head');
const canvas = box && box.querySelector('canvas');
const paint = () => {
  const [x, y] = s.pos;
  if (s.head && s.head.ready) s.head.draw(x, y);
  if (hero && box) {
    // свечение держится за головой и сдвигается к указателю
    const h = hero.getBoundingClientRect(), b = box.getBoundingClientRect();
    hero.style.setProperty('--gx', ((b.left + b.width / 2 - h.left) / h.width * 100 + x * 20).toFixed(1) + '%');
    hero.style.setProperty('--gy', ((b.top + b.height / 2 - h.top) / h.height * 100 + y * 28).toFixed(1) + '%');
  }
};
// Голова и свет идут за указателем; без мыши слегка покачиваются сами
const loop = (t) => {
  s.raf = 0;
  if (!s.visible) return;
  if (s.still.matches) { s.pos = [-0.25, -0.35]; paint(); return; }
  if (!s.seen) s.goal = [Math.sin(t / 2300) * 0.6, Math.sin(t / 3100) * 0.45 - 0.1];
  const still = s.seen && s.pos.every((v, i) => Math.abs(s.goal[i] - v) < 0.001);
  if (still) return;
  s.pos = s.pos.map((v, i) => v + (s.goal[i] - v) * 0.075);
  paint();
  s.raf = requestAnimationFrame(loop);
};
const start = () => { if (!s.raf) s.raf = requestAnimationFrame(loop); };
s.onMove = (e) => {
  if (!box || e.pointerType === 'touch') return;
  const r = box.getBoundingClientRect(), k = (v) => Math.max(-1, Math.min(1, v));
  s.goal = [k((e.clientX - r.left - r.width / 2) / (window.innerWidth * (e.clientX < r.left ? 0.72 : 0.36))), k((e.clientY - r.top - r.height / 2) / (window.innerHeight * 0.5))];
  s.seen = 1;
  if (s.visible) start();
};
window.addEventListener('pointermove', s.onMove, { passive: true });
// Палец: свайп вбок берёт управление головой и светом, вертикальный остаётся прокруткой страницы
let hold = null;
const aim = (e) => {
  const r = box.getBoundingClientRect(), k = (v) => Math.max(-1, Math.min(1, v));
  s.goal = [k((e.clientX - r.left - r.width / 2) / (r.width * 0.55)), k((e.clientY - r.top - r.height / 2) / (r.height * 0.55))];
  s.seen = 1; clearTimeout(s.rest);
  if (s.visible) start();
};
const release = (e) => {
  if (!hold || e.pointerId !== hold.id) return;
  const tap = e.type === 'pointerup' && !hold.on && !e.target.closest('a, button');
  if (tap) aim(e);
  if (tap || hold.on) s.rest = setTimeout(() => { s.seen = 0; if (s.visible) start(); }, 4000);
  hold = null;
};
if (hero && box) {
  hero.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && e.isPrimary) hold = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
  hero.addEventListener('pointermove', (e) => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = Math.abs(e.clientX - hold.x), dy = Math.abs(e.clientY - hold.y);
    if (!hold.on && dx > 6 && dx > dy) hold.on = true;
    if (hold.on) aim(e);
  }, { passive: true });
  hero.addEventListener('pointerup', release);
  hero.addEventListener('pointercancel', release);
}
s.eye = new IntersectionObserver((en) => { s.visible = en[0].isIntersecting; if (s.visible) start(); });
if (hero) s.eye.observe(hero);
s.onSize = () => paint();
window.addEventListener('resize', s.onSize);
if (canvas && window.Head3D) s.head = window.Head3D.mount(canvas, () => { paint(); box.classList.add('live'); });

// Слово в заголовке печатается, проходит два круга и останавливается на «креативы»
function typeWord() {
  const words = ['ролики', 'баннеры', 'сторис', 'креативы'];
  let i = 0, n = 'креативы'.length, back = true, text = 'креативы';
  const tick = () => {
    const el = document.querySelector('.word');
    if (!el || s.still.matches) { if (el) el.textContent = 'креативы'; return; }
    if (back) { n -= 1; if (n <= 0) { back = false; text = words[i % words.length]; i += 1; n = 0; } }
    else n += 1;
    el.textContent = text.slice(0, n);
    const full = !back && n === text.length;
    if (full && i >= words.length * 2) { el.parentNode.classList.add('done'); return; }
    if (full) back = true;
    s.typing = setTimeout(tick, full ? 1900 : back ? 45 : 85);
  };
  s.typing = setTimeout(tick, 2200);
}
typeWord();

// Просмотр работы: «Назад» и «Дальше» листают ту подборку, из которой её открыли
const dialog = document.querySelector('dialog');
const stage = dialog.querySelector('.stage');
let list = [], at = 0, opener = null;

function show() {
  const { title, tools, video } = list[at].dataset, cover = list[at].querySelector('img').getAttribute('src');
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('p').textContent = tools;
  if (!video) {
    const img = new Image(); img.alt = title; img.src = cover;
    stage.replaceChildren(img);
    return;
  }
  // открытый по нажатию ролик играет со звуком
  const v = document.createElement('video');
  v.controls = true; v.playsInline = true; v.poster = cover; v.src = video;
  stage.replaceChildren(v);
  const p = v.play(); if (p) p.catch((e) => { if (e.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => {}); } });
}
const step = (d) => { at = (at + d + list.length) % list.length; stopStage(); show(); };
function stopStage() { const v = stage.querySelector('video'); if (v) v.pause(); }

document.querySelectorAll('.cols').forEach((box) => {
  const tiles = [...box.querySelectorAll('.tile')];
  tiles.forEach((el, i) => el.addEventListener('click', () => {
    list = tiles; at = i; opener = el;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    show(); playVisible();
  }));
});
dialog.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.step) step(+b.dataset.step); else dialog.close();
});
dialog.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'VIDEO') return;
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});
dialog.addEventListener('close', () => {
  stopStage(); stage.replaceChildren();
  document.documentElement.style.overflow = '';
  if (opener) opener.focus({ preventScroll: true });
  playVisible();
});

// Ролики в сетке играют без звука, пока видны на экране
const clips = [...document.querySelectorAll('#motion .tile')];
const onScreen = new Set();
function playVisible() {
  clips.forEach((el) => {
    const frame = el.querySelector('.frame');
    let v = frame.querySelector('video');
    if (dialog.open || !onScreen.has(el)) { if (v) v.pause(); return; }
    if (!v) {
      v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
      v.onerror = () => v.remove();
      v.src = el.dataset.video;
      frame.appendChild(v);
    }
    // если браузер запретил автозапуск, остаётся обложка
    const p = v.play(); if (p) p.catch((e) => { if (e.name === 'NotAllowedError') v.remove(); });
  });
}
if (!s.still.matches && !(navigator.connection && navigator.connection.saveData)) {
  const watch = new IntersectionObserver((list) => {
    list.forEach((n) => { if (n.isIntersecting) onScreen.add(n.target); else onScreen.delete(n.target); });
    playVisible();
  }, { threshold: 0.2 });
  clips.forEach((el) => watch.observe(el));
}
