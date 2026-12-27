// The home page is one day over a city. Scrolling moves the time:
// 0 is dawn, about 0.37 is midday, 0.67 is late afternoon, 0.8 is sunset and 1 is night.
(() => {
  const root = document.documentElement, body = document.body;
  const day = document.getElementById('day'), stage = day.querySelector('.stage');
  const canvas = document.getElementById('sky'), g = canvas.getContext('2d');
  const acts = [...document.querySelectorAll('.act')], menu = [...document.querySelectorAll('.top a')], hint = document.querySelector('.hint');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => 'rgb(' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join() + ')';
  const along = (keys, p) => {
    let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    return mix(keys[i][1], keys[i + 1][1], clamp((p - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
  };
  const TOP = [[0, '#c9dcea'], [.37, '#9fcbe8'], [.56, '#b9d3df'], [.7, '#ddd6c2'], [.8, '#4b4a86'], [.88, '#141a44'], [1, '#070b20']];
  const LOW = [[0, '#f6e2c8'], [.37, '#dcecf4'], [.56, '#f9e0ab'], [.7, '#f9b950'], [.8, '#ee7f4a'], [.88, '#4a3566'], [1, '#1a2350']];
  let W = 0, H = 0, ground = 0, far = [], near = [], trails = [], pointer = null, queued = false;

  function build() {
    const n = rng(12), r = rng(77), size = ground;
    far = []; near = []; trails = [];
    for (let x = -20; x < W;) { const w = 50 + n() * 60; far.push([x, size * (.5 + n() * .42), w]); x += w; }
    for (let x = -14; x < W;) {
      const c = 3 + Math.floor(n() * 4), w = c * 18 + 12, rows = Math.max(2, Math.floor(size * (.28 + n() * .6) / 24)), h = rows * 24 + 12;
      const b = { x, w, h, shade: n() > .5, mast: n() > .7, win: [] };
      for (let i = 0; i < rows; i++) for (let j = 0; j < c; j++) b.win.push([x + 11 + j * 18, H - h + 12 + i * 24, n()]);
      near.push(b); x += w + (n() > .6 ? 14 : 0);
    }
    const reach = Math.hypot(W, H);
    for (let i = 0; i < 260; i++) trails.push([4 + reach * Math.pow(r(), .8), r() * 6.283, .5 + r() * .5, r(), .6 + r() * 1.2, .3 + r() * .7]);
  }

  function draw(p) {
    const night = step(.74, .93, p);
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, along(TOP, p)); sky.addColorStop(1, along(LOW, p));
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // stars turn round the pole star and lengthen into trails as the night goes on
    if (night > .02) {
      const cx = W * .7, cy = H * .36, turn = (p - .6) * 1.6;
      g.lineCap = 'round';
      for (const [q, a, l, tint, width, glow] of trails) {
        g.strokeStyle = tint > .93 ? '#f0b429' : tint > .55 ? '#e4ebff' : '#8fa2e0';
        g.globalAlpha = night * glow * .75; g.lineWidth = width;
        g.beginPath(); g.arc(cx, cy, q, a + turn, a + turn + .008 + l * step(.8, 1, p) * .8); g.stroke();
      }
      g.globalAlpha = 1;
    }
    // the sun rises on the left and sets on the right
    const t = p / .85;
    if (t < 1.05) {
      const s = Math.min(W, H) * .085 + 14, x = W * (.1 + .78 * t), y = H - ground * .55 - Math.sin(clamp(.1 + t * .88) * Math.PI) * (H - ground) * .72;
      g.fillStyle = p < .5 ? mix('#f0b429', '#ffe7a3', step(.08, .4, p)) : mix('#ffe7a3', '#f2643c', step(.62, .8, p));
      g.beginPath(); g.arc(x, y, s, 0, 7); g.fill();
    }
    g.fillStyle = mix('#b4c6d3', '#121a40', night);
    for (const [x, h, w] of far) g.fillRect(x, H - h, w + 1, h);
    const lit = .16 - .1 * step(0, .3, p) + .62 * step(.7, .92, p);
    const off = mix('#a9bdd6', '#1b2650', night);
    for (const b of near) {
      g.fillStyle = b.shade ? mix('#2d4470', '#0a0f29', night) : mix('#3f5c8c', '#0e1536', night);
      g.fillRect(b.x, H - b.h, b.w, b.h);
      if (b.mast) g.fillRect(b.x + b.w / 2 - 1.5, H - b.h - 24, 3, 24);
      for (const [x, y, v] of b.win) {
        const close = pointer && Math.hypot(x + 4 - pointer.x, y + 6 - pointer.y) < 85;
        g.fillStyle = close || v < lit ? '#f0b429' : off;
        g.fillRect(x, y, 8, 12);
      }
    }
  }

  const show = (p, from, full, end, gone) => step(from, full, p) * (1 - step(end, gone, p));
  function frame() {
    queued = false;
    if (!body.classList.contains('live')) return;
    const p = clamp((scrollY - day.offsetTop) / (day.offsetHeight - stage.offsetHeight));
    draw(p);
    const seen = [show(p, -1, -.5, .09, .18), show(p, .23, .31, .43, .51), show(p, .56, .63, .72, .79), step(.86, .94, p)];
    acts.forEach((a, i) => {
      const o = seen[i], on = o > .02;
      a.style.opacity = o; a.classList.toggle('on', on); a.inert = !on;
      a.style.transform = 'translateY(' + ((1 - o) * (p > [.05, .37, .67, 2][i] ? -24 : 24)).toFixed(1) + 'px)';
    });
    // the menu marks the scene you are in
    const now = seen.indexOf(Math.max(...seen)) - 1;
    menu.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    // the hint shows on every scene but the last and leads on to the next one
    const cue = Math.max(seen[0], seen[1], seen[2]);
    hint.style.opacity = cue; hint.style.visibility = cue > .02 ? 'visible' : 'hidden';
    hint.firstChild.data = p < .2 ? 'Scroll to explore' : 'Scroll to see more';
    body.classList.toggle('night', p > .79);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };

  function setUp() {
    body.classList.add('live');
    W = stage.clientWidth; H = stage.clientHeight;
    const need = Math.max(...acts.map(a => a.offsetTop + a.offsetHeight));
    const space = H - need - 14;
    // On a very short screen, or if motion is unwanted, the page stays a plain one
    if (calm.matches || space < 56) {
      body.classList.remove('live', 'night');
      acts.forEach(a => { a.inert = false; a.style.opacity = a.style.transform = ''; });
      return;
    }
    ground = Math.min(space, H * .42);
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    build(); frame();
  }
  let wait;
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(setUp, 120); });
  calm.addEventListener('change', setUp);
  stage.addEventListener('pointermove', e => { pointer = { x: e.clientX, y: e.clientY }; ask(); });
  stage.addEventListener('pointerleave', () => { pointer = null; ask(); });
  // the hint also works as a button: it moves the day on to the next scene
  hint.addEventListener('click', () => {
    const run = day.offsetHeight - stage.offsetHeight, p = (scrollY - day.offsetTop) / run;
    scrollTo({ top: day.offsetTop + run * (p < .2 ? .37 : p < .53 ? .67 : 1), behavior: 'smooth' });
  });
  setUp();
  if (document.fonts) document.fonts.ready.then(setUp);
})();
