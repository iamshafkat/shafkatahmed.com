// Small working versions of the tools. Every name and number is made up.
const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

// Workforce Allocation Engine: scores each free person and says why
if (document.getElementById('finder')) {
  const CLIENTS = {
    'Client A': { skill: 'General medicine', hours: '9:00 to 17:00', zone: 'East' },
    'Client B': { skill: 'Cardiology', hours: '8:00 to 16:00', zone: 'West' },
    'Client C': { skill: 'Orthopaedics', hours: '10:00 to 18:00', zone: 'East' }
  };
  // name, id, skills, free days (0 is Monday), zone, times with clients A, B and C
  const PEOPLE = [
    ['Ava Stone', 'SP-101', ['General medicine', 'Oncology'], [0, 3], 'East', [4, 0, 1]],
    ['Leo Marsh', 'SP-114', ['General medicine', 'Cardiology'], [0, 1, 4], 'West', [2, 3, 0]],
    ['Iris Penn', 'SP-127', ['General medicine'], [0, 2], 'West', [0, 0, 0]],
    ['Theo Vale', 'SP-139', ['Orthopaedics'], [0, 4], 'East', [0, 0, 2]],
    ['Mina Brook', 'SP-142', ['Orthopaedics', 'General medicine'], [1, 2, 4], 'East', [1, 0, 4]],
    ['Omar Finch', 'SP-150', ['Cardiology'], [1, 2, 3], 'West', [0, 4, 0]],
    ['Nell Hart', 'SP-158', ['Cardiology', 'Orthopaedics'], [0, 2, 3], 'East', [0, 1, 1]],
    ['Cora Lind', 'SP-163', ['General medicine', 'Orthopaedics'], [1, 3, 4], 'East', [3, 0, 0]],
    ['Ray Holt', 'SP-171', ['Oncology'], [1, 2, 4], 'West', [0, 1, 0]],
    ['Wren Cole', 'SP-188', ['General medicine', 'Cardiology'], [2, 3, 4], 'East', [1, 2, 0]]
  ];
  const client = document.getElementById('fclient'), dayPick = document.getElementById('fday');
  const find = () => {
    const c = CLIENTS[client.value], ci = client.selectedIndex, d = dayPick.selectedIndex;
    const free = PEOPLE.filter(p => p[3].includes(d));
    const ranked = free.map(([name, id, skills, , zone, past]) => {
      const why = ['Free on ' + DAYS[d] + ', not on leave']; let score = 36;
      if (skills.includes(c.skill)) { score += 32; why.push('Has the skill needed'); }
      if (past[ci]) { score += Math.min(4, past[ci]) * 5; why.push('Worked with this client ' + (['once', 'twice'][past[ci] - 1] || past[ci] + ' times')); }
      if (zone === c.zone) { score += 8; why.push('Same time zone'); }
      return { name, id, score, why };
    }).sort((a, b) => b.score - a.score);
    document.getElementById('fcount').textContent = free.length + ' of ' + PEOPLE.length + ' people are free';
    document.getElementById('ffacts').replaceChildren(...[['Skill needed', c.skill], ['Usual hours', c.hours], ['Time zone', c.zone]].map(([k, v]) => el('div', {}, el('small', { textContent: k }), el('p', { textContent: v }))));
    document.getElementById('fhits').replaceChildren(...ranked.slice(0, 4).map(r => el('li', {},
      el('div', { className: 'who' }, el('b', { textContent: r.name }), el('span', { textContent: r.id })),
      el('div', { className: 'score ' + (r.score > 74 ? 'hi' : r.score > 54 ? 'mid' : 'lo'), textContent: r.score }),
      el('ul', {}, ...r.why.map(w => el('li', { textContent: w }))),
      el('div', { className: 'av', textContent: r.score > 74 ? 'Best fit' : r.score > 54 ? 'Good fit' : 'Backup' }))));
  };
  client.onchange = dayPick.onchange = find;
  find();
}

// Flex Capacity: fill the gaps in a week with people who have bandwidth
if (document.getElementById('flex')) {
  const TEAM = { Ava: [0, 3], Nell: [1], Mina: [0, 2, 4], Theo: [4], Cora: [3], Omar: [0, 1] };
  const GAPS = [2, 2, 1, 1, 1], BUSY = [1, 1, 2, 2, 2], filled = GAPS.map(n => Array(n).fill(null));
  const short = DAYS.map(d => d.slice(0, 3)), people = document.getElementById('people'), week = document.getElementById('week'), say = document.getElementById('say');
  let who = null;
  const left = () => filled.flat().filter(x => !x).length;
  const paint = (note, focus) => {
    people.replaceChildren(...Object.entries(TEAM).map(([name, days]) => {
      const b = el('button', { type: 'button', textContent: name + ': ' + days.map(d => short[d]).join(', ') });
      b.setAttribute('aria-pressed', who === name);
      b.onclick = () => { who = who === name ? null : name; paint(who ? name + ' has bandwidth on ' + days.map(d => DAYS[d]).join(' and ') + '.' : ''); [...people.children].find(x => x.textContent.startsWith(name)).focus(); };
      return b;
    }), el('button', { type: 'button', textContent: left() ? 'Fill it for me' : 'Start again', onclick: () => {
      if (!left()) { filled.forEach(f => f.fill(null)); who = null; return paint(); }
      [['Ava', 'Omar'], ['Nell', 'Omar'], ['Mina'], ['Cora'], ['Theo']].forEach((names, d) => names.forEach((n, i) => filled[d][i] = n)); who = null; paint();
    } }));
    week.replaceChildren(...DAYS.map((name, d) => el('div', {}, el('b', { textContent: short[d] }),
      ...Array.from({ length: BUSY[d] }, () => el('div', { className: 'busy', textContent: 'Covered' })),
      ...filled[d].map((f, i) => {
        const can = !f && who && TEAM[who].includes(d) && !filled[d].includes(who);
        const b = el('button', { type: 'button', className: 'slot' + (f ? ' full' : can ? ' can' : ''), textContent: f || 'Gap' });
        b.setAttribute('aria-label', name + (f ? ', covered by ' + f + '. Tap to clear.' : ', gap'));
        b.dataset.at = d + '-' + i;
        b.onclick = () => {
          if (f) { filled[d][i] = null; return paint(f + ' is free again on ' + name + '.', d + '-' + i); }
          if (!who) return paint('Pick a person first.', d + '-' + i);
          if (filled[d].includes(who)) return paint(who + ' is already covering ' + name + '.', d + '-' + i);
          if (!can) return paint(who + ' has no bandwidth on ' + name + '.', d + '-' + i);
          filled[d][i] = who; paint('', d + '-' + i);
        };
        return b;
      }))));
    say.textContent = note || (left() ? left() + (left() === 1 ? ' gap' : ' gaps') + ' left to cover.' : 'The whole week is covered, with the people already on the team.');
    if (focus) week.querySelector('[data-at="' + focus + '"]').focus();
  };
  paint();
}

// Quality checks: step through three versions of a note
if (document.getElementById('diff')) {
  const VERSIONS = [
    [['', 'Patient reports pain in the left knee. Pain is worse on stairs. Advised rest and follow up as needed.']],
    [['', 'Patient reports pain in the '], ['del', 'left'], ['ins', 'right'], ['', ' knee'], ['ins', ' for two weeks'], ['', '. Pain is worse on stairs. Advised rest and '], ['del', 'follow up as needed'], ['ins', 'a follow-up visit'], ['', '.']],
    [['', 'Patient reports pain in the right knee for two weeks. Pain is worse on stairs. Advised rest and a follow-up visit'], ['ins', ' in 14 days'], ['', '.']]
  ];
  const doc = document.getElementById('doc'), marks = document.getElementById('marks'), tabs = [...document.querySelectorAll('#diff [data-v]')];
  const open = v => {
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === v));
    doc.replaceChildren(...VERSIONS[v].map(([tag, text]) => tag ? el(tag, { textContent: text }) : text));
  };
  tabs.forEach((t, i) => t.onclick = () => open(i));
  marks.onclick = () => { const on = doc.classList.toggle('plain'); marks.setAttribute('aria-pressed', !on); };
  open(1);
}
