// Opens a photograph larger, with Previous, Next and the arrow keys
const view = document.getElementById('view');
const shots = [...document.querySelectorAll('.shot')];
let at = 0;
function show(n) {
  at = (n + shots.length) % shots.length;
  const from = shots[at].querySelector('img'), img = view.querySelector('img');
  const caption = shots[at].parentElement.querySelector('figcaption, .cap');
  img.src = from.src;
  img.alt = from.alt;
  view.querySelector('p').innerHTML = caption ? caption.innerHTML : '';
  view.querySelector('.count').textContent = (at + 1) + ' of ' + shots.length;
  if (!view.open) view.showModal();
}
shots.forEach((b, n) => b.onclick = () => show(n));
view.onclick = e => {
  const go = e.target.dataset.go;
  if (go === '-1' || go === '1') show(at + Number(go));
  else if (go === '0' || e.target === view) view.close();
};
view.onkeydown = e => {
  if (e.key === 'ArrowRight') show(at + 1);
  if (e.key === 'ArrowLeft') show(at - 1);
};
// Swipe on a phone
let startX = null;
view.addEventListener('touchstart', e => startX = e.touches.length === 1 ? e.touches[0].clientX : null, { passive: true });
view.addEventListener('touchend', e => {
  if (startX === null) return;
  const moved = e.changedTouches[0].clientX - startX;
  if (Math.abs(moved) > 45) show(at + (moved < 0 ? 1 : -1));
  startX = null;
});
