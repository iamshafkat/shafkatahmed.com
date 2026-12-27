// Opens a photograph larger, with Previous, Next, the arrow keys and zoom
const view = document.getElementById('view');
const pane = view.querySelector('.pane'), img = pane.querySelector('img'), level = view.querySelector('output');
const shots = [...document.querySelectorAll('.shot')];
const MAX = 4;
let at = 0, zoom = 1, x = 0, y = 0;

function place() {
  // keep the photograph from being dragged out of sight
  const w = Math.max(0, (img.offsetWidth * zoom - pane.clientWidth) / 2), h = Math.max(0, (img.offsetHeight * zoom - pane.clientHeight) / 2);
  x = Math.min(w, Math.max(-w, x)); y = Math.min(h, Math.max(-h, y));
  img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + zoom + ')';
  pane.classList.toggle('in', zoom > 1);
  level.textContent = Math.round(zoom * 100) + '%';
  view.querySelector('[data-zoom="-1"]').disabled = zoom <= 1;
  view.querySelector('[data-zoom="1"]').disabled = zoom >= MAX;
}
// Zoom while the point under the pointer stays where it is
function zoomTo(z, px, py) {
  z = Math.min(MAX, Math.max(1, z));
  const r = pane.getBoundingClientRect();
  const cx = px === undefined ? 0 : px - r.left - r.width / 2, cy = py === undefined ? 0 : py - r.top - r.height / 2;
  x = cx - (cx - x) * z / zoom; y = cy - (cy - y) * z / zoom; zoom = z;
  if (z === 1) x = y = 0;
  place();
}
function show(n) {
  at = (n + shots.length) % shots.length;
  const from = shots[at].querySelector('img');
  const caption = shots[at].parentElement.querySelector('figcaption, .cap');
  img.src = from.src;
  img.alt = from.alt;
  view.querySelector('p').innerHTML = caption ? caption.innerHTML : '';
  view.querySelector('.count').textContent = (at + 1) + ' of ' + shots.length;
  if (!view.open) view.showModal();
  zoom = 1; x = y = 0; place();
}
shots.forEach((b, n) => b.onclick = () => show(n));
view.querySelector('.bar2').onclick = e => {
  const { go, zoom: z } = e.target.dataset;
  if (go === '-1' || go === '1') show(at + Number(go));
  else if (go === '0') view.close();
  else if (z) zoomTo(z === '1' ? zoom * 1.5 : zoom / 1.5);
};
view.onkeydown = e => {
  if (e.key === 'ArrowRight') show(at + 1);
  else if (e.key === 'ArrowLeft') show(at - 1);
  else if (e.key === '+' || e.key === '=') zoomTo(zoom * 1.5);
  else if (e.key === '-') zoomTo(zoom / 1.5);
  else if (e.key === '0') zoomTo(1);
};
pane.addEventListener('wheel', e => { e.preventDefault(); zoomTo(zoom * Math.exp(-e.deltaY / 400), e.clientX, e.clientY); }, { passive: false });

// Drag to move, pinch to zoom, double tap to jump in or out, swipe to change photograph
const fingers = new Map();
let start = null, moved = 0, wide = 0, pinched = false, last = 0;
const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
pane.addEventListener('pointerdown', e => {
  pane.setPointerCapture(e.pointerId);
  if (!fingers.size) { start = { x: e.clientX, y: e.clientY, on: e.target }; moved = 0; pinched = false; }
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 2) { wide = gap(); pinched = true; }
});
pane.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  const dx = e.clientX - f.x, dy = e.clientY - f.y;
  f.x = e.clientX; f.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()], now = gap();
    zoomTo(zoom * now / wide, (a.x + b.x) / 2, (a.y + b.y) / 2); wide = now;
  } else if (zoom > 1) { x += dx; y += dy; place(); }
});
function lift(e) {
  if (!fingers.delete(e.pointerId) || fingers.size || e.type === 'pointercancel') return;
  const across = e.clientX - start.x;
  if (moved < 8) {
    if (start.on === pane) { view.close(); return; }
    if (e.timeStamp - last < 350) { zoomTo(zoom > 1 ? 1 : 2.5, e.clientX, e.clientY); last = 0; } else last = e.timeStamp;
  } else if (zoom === 1 && !pinched && e.pointerType !== 'mouse' && Math.abs(across) > 45) show(at + (across < 0 ? 1 : -1));
}
pane.addEventListener('pointerup', lift);
pane.addEventListener('pointercancel', lift);
addEventListener('resize', () => { if (view.open) place(); });
