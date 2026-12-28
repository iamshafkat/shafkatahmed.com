// The Builder: small working copies of three tools. Every name, ID, client and number is made up.
(() => {
  const make = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const $ = id => document.getElementById(id);
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const CLIENTS = [
    { name: 'Client A', account: 'Account North', service: 'Recorded', skill: 'General medicine', hours: '8:00 to 17:00', zone: 'Pacific', usual: 'Ava Stone' },
    { name: 'Client B', account: 'Account North', service: 'Live', skill: 'Cardiology', hours: '9:00 to 18:00', zone: 'Pacific', usual: 'Omar Finch' },
    { name: 'Client C', account: 'Account South', service: 'Recorded', skill: 'Orthopaedics', hours: '8:00 to 16:00', zone: 'Central', usual: 'Theo Vale' },
    { name: 'Client D', account: 'Account South', service: 'Live', skill: 'Oncology', hours: '7:00 to 16:00', zone: 'Central', usual: 'Mina Brook' }
  ];
  // free: days on this week's free list. often: times free on each weekday, out of the last 4.
  // past: times each client was covered. ago: weeks since the last time. month: assignments in the last 30 days.
  const P = (id, name, zone, skills, accounts, place, free, often, past, ago, month, leave = {}, status = 'Active') => ({ id, name, zone, skills, accounts, place, free, often, past, ago, month, leave, status });
  const N = 'Account North', S = 'Account South', GM = 'General medicine', CA = 'Cardiology', OR = 'Orthopaedics', ON = 'Oncology', PA = 'Paediatrics';
  const PEOPLE = [
    P('20636089', 'Ava Stone', 'Pacific', [GM, PA], [N], 'Office, floor 3', [1, 3], [1, 2, 1, 2, 0], [0, 2, 0, 0], [0, 5, 0, 0], 3, { 1: ['Late arrival', 'Approved'] }),
    P('35753889', 'Leo Marsh', 'Pacific', [GM, CA], [N], 'Remote', [0, 1, 4], [4, 3, 1, 0, 3], [4, 1, 0, 0], [2, 6, 0, 0], 8, { 1: ['Day off', 'Declined'] }),
    P('39835306', 'Iris Penn', 'Central', [GM], [S], 'Office, floor 2', [0, 2, 4], [3, 1, 4, 1, 2], [0, 0, 1, 0], [0, 0, 7, 0], 1),
    P('46231950', 'Theo Vale', 'Central', [OR], [S], 'Remote', [0, 2, 4], [2, 0, 3, 1, 4], [0, 0, 0, 2], [0, 0, 0, 3], 5, { 2: ['Day off', 'Approved'] }),
    P('46793537', 'Mina Brook', 'Central', [ON, GM], [S], 'Office, floor 2', [1, 3, 4], [0, 3, 1, 4, 2], [1, 0, 3, 0], [8, 0, 1, 0], 4),
    P('52228845', 'Omar Finch', 'Pacific', [CA], [N], 'Office, floor 3', [1, 2], [0, 4, 3, 1, 1], [3, 0, 0, 0], [1, 0, 0, 0], 6),
    P('52588950', 'Nell Hart', 'Eastern', [CA, OR], [N, S], 'Remote', [0, 2, 3], [4, 1, 2, 4, 0], [0, 2, 2, 0], [0, 4, 2, 0], 9, { 3: ['Day off', 'Pending'] }),
    P('54231097', 'Cora Lind', 'Pacific', [GM, OR], [N], 'Remote', [1, 3, 4], [1, 4, 0, 3, 4], [2, 0, 1, 0], [3, 0, 9, 0], 2),
    P('57883430', 'Ray Holt', 'Central', [ON], [S], 'Office, floor 2', [0, 1, 4], [3, 4, 2, 0, 3], [0, 0, 1, 4], [0, 0, 5, 1], 7),
    P('59545654', 'Wren Cole', 'Pacific', [GM, CA, ON], [N, S], 'Remote', [2, 3, 4], [0, 1, 4, 4, 3], [1, 3, 0, 1], [4, 2, 0, 6], 3),
    P('64052839', 'Eli Moss', 'Eastern', [OR, PA], [S], 'Office, floor 3', [0, 1, 3], [4, 4, 1, 2, 0], [0, 0, 2, 0], [0, 0, 3, 0], 0),
    P('84229874', 'Tess Rowe', 'Central', [ON, CA], [N], 'Remote', [0, 2, 3], [3, 0, 4, 3, 1], [0, 1, 0, 2], [0, 7, 0, 2], 5, { 0: ['Day off', 'Withdrawn'] }),
    P('87502506', 'Finn Dale', 'Pacific', [GM], [N], 'Office, floor 3', [0, 1, 2, 3, 4], [4, 4, 4, 4, 4], [2, 0, 0, 0], [10, 0, 0, 0], 0, {}, 'Inactive')
  ];
  // Late arrivals, declined and withdrawn requests are not leave
  const away = (p, d) => { const l = p.leave[d]; return !!l && l[0] !== 'Late arrival' && !['Declined', 'Withdrawn'].includes(l[1]); };
  const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
  const cell = (label, value, cls) => { const c = make('td', { className: cls || '' }, ...(value instanceof Node ? [value] : [String(value)])); c.dataset.label = label; return c; };
  const head = (t, names) => t.replaceChildren(make('thead', {}, make('tr', {}, ...names.map(n => make('th', { scope: 'col', textContent: n })))), make('tbody', {}));
  const pickDays = (box, fn) => box.replaceChildren(...DAYS.map((d, i) => make('button', { type: 'button', ariaLabel: d, onclick: () => fn(i) }, d.slice(0, 3), make('span', { textContent: d.slice(3) }))));
  const press = (box, i) => [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const fillDays = s => s.replaceChildren(...DAYS.map(d => make('option', { textContent: d })));

  // Lookup: put in any number of staff IDs, each one fills its own row
  const ids = $('lids'), lday = $('lday'), ltab = $('ltab');
  const LH = ['Staff ID', 'Name', 'Time zone', 'Usual client', 'Status', 'Leave alert', 'Skills', 'Accounts', 'Work location'];
  fillDays(lday); head(ltab, LH);
  const look = () => {
    const want = [...new Set(ids.value.match(/\d+/g) || [])], d = lday.selectedIndex;
    const found = want.filter(w => PEOPLE.some(p => p.id === w)).length;
    $('lsay').textContent = want.length ? found + ' of ' + want.length + (want.length === 1 ? ' ID' : ' IDs') + ' found for ' + DAYS[d] + '.' : 'Type a staff ID, or tap one below.';
    ltab.hidden = !want.length;
    ltab.tBodies[0].replaceChildren(...want.map(w => {
      const p = PEOPLE.find(x => x.id === w);
      if (!p) return make('tr', { className: 'none' }, cell(LH[0], w), Object.assign(cell('Result', 'Not found'), { colSpan: 8 }));
      const l = p.leave[d], usual = CLIENTS.filter(c => c.usual === p.name).map(c => c.name).join(', ');
      return make('tr', {}, cell(LH[0], p.id), cell(LH[1], p.name, 'nm'), cell(LH[2], p.zone), cell(LH[3], usual || 'None'), cell(LH[4], p.status, p.status === 'Active' ? '' : 'warn'),
        cell(LH[5], l ? l[0] + ', ' + l[1].toLowerCase() : 'None', away(p, d) ? 'warn' : ''), cell(LH[6], p.skills.join(', ')), cell(LH[7], p.accounts.join(', ')), cell(LH[8], p.place));
    }));
    [...$('lpick').children].forEach(b => b.dataset.id && b.setAttribute('aria-pressed', want.includes(b.dataset.id)));
  };
  $('lpick').replaceChildren(...PEOPLE.filter((p, i) => [0, 1, 3, 6, 9, 12].includes(i)).map(p => {
    const b = make('button', { type: 'button', textContent: p.id, onclick: () => {
      const now = ids.value.match(/\d+/g) || [];
      ids.value = (now.includes(p.id) ? now.filter(x => x !== p.id) : [...now, p.id]).join(', '); look();
    } }); b.dataset.id = p.id; return b;
  }), make('button', { type: 'button', textContent: 'Clear', onclick: () => { ids.value = ''; look(); } }));
  ids.oninput = lday.onchange = look; ids.value = '20636089, 46231950, 52588950'; lday.selectedIndex = 2; look();

  // Coverage finder: pick a client and a day, get the best free people with a score and the reasons
  const cl = $('cclient'), cd = $('cday'), ctab = $('ctab');
  const CH = ['#', 'Specialist', 'Staff ID', 'Score', 'Why', 'Time zone', 'Last with client', 'Covered client', 'Covered account', 'Last 30 days', 'Availability'];
  cl.replaceChildren(...CLIENTS.map(c => make('option', { textContent: c.name }))); fillDays(cd); head(ctab, CH);
  const score = (p, c, ci, d) => {
    const why = ['Free on ' + DAYS[d] + ', not on leave']; let s = 0;
    const add = (n, t) => { s += n; why.push(t); };
    const other = CLIENTS.reduce((t, x, i) => t + (i !== ci && x.account === c.account ? p.past[i] : 0), 0);
    if (c.usual === p.name) add(c.service === 'Live' ? 120 : 100, 'Usual specialist for this client');
    if (p.past[ci]) add(Math.min(80, 40 + p.past[ci] * 10), 'Covered this client ' + times(p.past[ci]));
    if (other) add(Math.min(40, 20 + other * 5), 'Covered this account ' + times(other));
    if (p.accounts.includes(c.account)) add(15, 'Knows the account');
    if (p.skills.includes(c.skill)) add(20, 'Has the skill');
    if (p.zone === c.zone) add(10, c.zone + ' time zone');
    if (p.often[d] / 4 >= .8) add(20, 'Almost always free on ' + DAYS[d] + 's (' + p.often[d] + ' of last 4)');
    const l = p.leave[d]; if (l) why.push('Note: ' + (l[0] === 'Late arrival' ? 'arrives late that day' : 'leave request ' + l[1].toLowerCase()));
    return { p, s, why, other, had: p.past[ci], ago: p.ago[ci] };
  };
  const find = () => {
    const ci = cl.selectedIndex, c = CLIENTS[ci], d = cd.selectedIndex;
    const free = PEOPLE.filter(p => p.status === 'Active' && p.free.includes(d) && !away(p, d));
    const rows = free.map(p => score(p, c, ci, d)).sort((a, b) => b.s - a.s || a.p.month - b.p.month);
    const seen = PEOPLE.reduce((t, p) => t + p.past[ci], 0);
    $('cfacts').replaceChildren(...[['Account', c.account], ['Service', c.service], ['Skill', c.skill], ['Usual specialist', c.usual], ['Usual hours', c.hours], ['Past coverages', seen + ' on record']].map(([k, v]) => make('div', {}, make('small', { textContent: k }), make('p', { textContent: v }))));
    $('csay').textContent = 'Showing top ' + Math.min(5, rows.length) + ' of ' + free.length + ' free specialists on ' + DAYS[d] + '.';
    ctab.tBodies[0].replaceChildren(...rows.slice(0, 5).map((r, i) => make('tr', {}, cell(CH[0], i + 1), cell(CH[1], r.p.name, 'nm'), cell(CH[2], r.p.id),
      cell(CH[3], r.s, 'sc ' + (r.s >= 100 ? 'hot' : r.s >= 50 ? 'ok' : 'low')), cell(CH[4], make('ul', {}, ...r.why.map(w => make('li', { textContent: w })))), cell(CH[5], r.p.zone),
      cell(CH[6], r.had ? r.ago + (r.ago === 1 ? ' week ago' : ' weeks ago') : 'Never'), cell(CH[7], r.had), cell(CH[8], r.other), cell(CH[9], r.p.month), cell(CH[10], 'Free', 'yes'))));
    $('cout').hidden = false;
  };
  $('cgo').onclick = find; cl.onchange = cd.onchange = () => { $('cout').hidden = true; }; cd.selectedIndex = 1; find();

  // Dashboard: how many people were free on each of the last 20 working days
  const FREE = [31, 42, 36, 28, 39, 27, 45, 33, 30, 41, 34, 47, 38, 26, 44, 29, 44, 35, 32, 40];
  const SKILL = { 'General medicine': [9.5, 14.3, 11.8, 9, 13.5], Orthopaedics: [7.3, 10.5, 8, 6.8, 9.3], Oncology: [6, 8.8, 7.5, 5.3, 8], Cardiology: [4.3, 6.5, 5, 4.8, 5.8], Paediatrics: [3.3, 4.5, 3.8, 2.5, 4] };
  const total = d => FREE.filter((_, i) => i % 5 === d).reduce((a, b) => a + b), avg = d => total(d) / 4, one = n => n.toFixed(1);
  const best = DAYS.map((_, d) => avg(d)).reduce((m, v, i, a) => v > a[m] ? i : m, 0);
  $('dkpi').replaceChildren(...[['Days tracked', FREE.length], ['Average free a day', one(FREE.reduce((a, b) => a + b) / FREE.length)], ['Best day', DAYS[best]], ['Leave records', 58]].map(([k, v]) => make('div', {}, make('small', { textContent: k }), make('p', { textContent: v }))));
  // a narrower drawing on phones, so the line and its numbers stay readable
  const W = innerWidth < 761 ? 340 : 640, gap = (W - 51) / 19, X = i => (40 + i * gap).toFixed(1), Y = v => (150 - v * 2.7).toFixed(1);
  $('dline').innerHTML = '<svg viewBox="0 -24 ' + W + ' 208" role="img" aria-label="People free on each of the last 20 working days, between 26 and 47">' + [0, 25, 50].map(v => '<path d="M34 ' + Y(v) + 'H' + (W - 4) + '" stroke="#d5dde6"/><text x="26" y="' + (+Y(v) + 5) + '" text-anchor="end" font-size="14" fill="#4a5876">' + v + '</text>').join('') +
    '<path d="M' + FREE.map((v, i) => X(i) + ' ' + Y(v)).join('L') + '" fill="none" stroke="#1f3a60" stroke-width="3"/><g id="dots">' + FREE.map((v, i) => '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="5" fill="#1f3a60"/>').join('') + '</g><text x="0" y="-6" font-size="14" font-weight="650" fill="#33415f">People free</text><text x="' + W / 2 + '" y="178" text-anchor="middle" font-size="14" font-weight="650" fill="#33415f">Last 20 working days</text></svg>';
  const row = (name, v, max, on) => { const i = make('i', { className: on ? 'on' : '' }); i.style.width = v / max * 100 + '%'; return make('div', {}, make('b', { textContent: name }), make('span', { className: 'track' }, i), make('span', { textContent: one(v) })); };
  const open = d => {
    press($('ddays'), d);
    $('dsay').textContent = DAYS[d] + ': ' + total(d) + ' free over 4 days, ' + one(avg(d)) + ' a day.';
    $('dweek').replaceChildren(...DAYS.map((n, i) => row(n, avg(i), 50, i === d)));
    $('dskill').replaceChildren(...Object.entries(SKILL).map(([n, v]) => row(n, v[d], 15, true)));
    [...$('dots').children].forEach((c, i) => c.setAttribute('fill', i % 5 === d ? '#f0b429' : '#1f3a60'));
    $('dlist').replaceChildren(...PEOPLE.filter(p => p.status === 'Active' && p.often[d] >= 3).sort((a, b) => b.often[d] - a.often[d]).map(p => make('li', { className: p.often[d] === 4 ? 'all' : '' }, make('span', { textContent: p.id }), make('b', { textContent: p.name }), make('span', { textContent: p.often[d] + ' of 4' }), make('span', { textContent: p.often[d] * 25 + '%' }))));
    $('dname').textContent = 'Almost always free on ' + DAYS[d] + 's';
  };
  pickDays($('ddays'), open); open(1);
})();

// someone who came from The Professional gets a way back there, and on to the next project
if (location.hash === '#from-professional' && document.getElementById('leave')) {
  const back = document.querySelector('.back'), where = 'Back to the Workforce Allocation Engine project';
  back.href = '/professional/workforce-allocation-engine'; back.title = where; back.setAttribute('aria-label', where);
  document.getElementById('leave').hidden = false;
  document.querySelector('.nextp.site').hidden = true;
}
