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

// Flex Capacity: pick a day, see who is free, on leave, or assigned
if (document.getElementById('flex')) {
  // one letter per weekday: F free, A assigned, L on leave
  const TEAM = [['Ava Stone', 'General medicine', 'FAAFA'], ['Leo Marsh', 'Cardiology', 'AFALF'], ['Iris Penn', 'General medicine', 'FAFAA'], ['Theo Vale', 'Orthopaedics', 'AALAF'], ['Mina Brook', 'Oncology', 'FFAFA'], ['Omar Finch', 'Cardiology', 'LAFFA'], ['Nell Hart', 'Orthopaedics', 'AFFAL'], ['Cora Lind', 'General medicine', 'AAFFF']];
  const KIND = { F: ['Free', 'y'], L: ['On leave', 'l'], A: ['Assigned', 'n'] }, ORDER = 'FLA';
  const days = document.getElementById('fdays'), say = document.getElementById('fsay'), body = document.getElementById('ftab').tBodies[0];
  const open = d => {
    [...days.children].forEach((b, i) => b.setAttribute('aria-pressed', i === d));
    const n = k => TEAM.filter(t => t[2][d] === k).length;
    say.textContent = DAYS[d] + ': ' + n('F') + ' free, ' + n('L') + ' on leave, and ' + n('A') + ' assigned.';
    body.replaceChildren(...[...TEAM].sort((a, b) => ORDER.indexOf(a[2][d]) - ORDER.indexOf(b[2][d])).map(([name, skill, week]) => {
      const [label, tone] = KIND[week[d]], s = el('td', {}, el('span', { className: 'tag ' + tone, textContent: label })), k = el('td', { textContent: skill });
      k.dataset.l = 'Skill'; s.dataset.l = 'Status';
      return el('tr', {}, el('th', { scope: 'row', textContent: name }), k, s);
    }));
  };
  days.replaceChildren(...DAYS.map((name, d) => el('button', { type: 'button', ariaLabel: name, onclick: () => open(d) }, name.slice(0, 3))));
  open(0);
}

// Quality checks: step through three versions of a note
if (document.getElementById('diff')) {
  const VERSIONS = [
    [['', 'Patient reports pain in the left knee. Pain is worse on stairs. Advised rest and follow up as needed.']],
    [['', 'Patient reports pain in the '], ['del', 'left'], ['ins', 'right'], ['', ' knee'], ['ins', ' for two weeks'], ['', '. Pain is worse on stairs. Advised rest and '], ['del', 'follow up as needed'], ['ins', 'a follow-up visit'], ['', '.']],
    [['', 'Patient reports pain in the right knee for two weeks. Pain is worse on stairs. Advised rest and a follow-up visit'], ['ins', ' in 14 days'], ['', '.']]
  ];
  const doc = document.getElementById('doc'), marks = document.getElementById('marks'), tabs = [...document.querySelectorAll('#diff [data-v]')];
  // where each change was made and why, version by version
  const REASONS = [
    [],
    [['Symptoms', '"left" became "right"', 'The recording says the right knee.'], ['Symptoms', 'Added "for two weeks"', 'The patient said how long, and the draft missed it.'], ['Plan', '"follow up as needed" became "a follow-up visit"', 'The doctor asked for a visit.']],
    [['Plan', 'Added "in 14 days"', 'The doctor set a date before signing.']]
  ];
  const FROM = ['', 'the AI draft', 'the edited version'], pct = document.getElementById('pct'), why = document.getElementById('why');
  const words = t => t.split(/\s+/).filter(w => /\w/.test(w)).length;
  const share = v => {
    let kept = 0, changed = 0;
    VERSIONS[v].forEach(([tag, text]) => { if (tag) changed += words(text); else kept += words(text); });
    return Math.round(100 * changed / (2 * kept + changed));
  };
  const open = v => {
    if (pct && why) {
      pct.textContent = v ? share(v) + '% changed from ' + FROM[v] : 'This is the first version, so there is nothing to compare yet.';
      why.hidden = !v;
      why.tBodies[0].replaceChildren(...REASONS[v].map(([where, what, reason]) => {
        const cells = [el('th', { scope: 'row', textContent: where }), el('td', { textContent: what }), el('td', { textContent: reason })];
        ['Where', 'Change', 'Why'].forEach((l, i) => { cells[i].dataset.l = l; });
        return el('tr', {}, ...cells);
      }));
    }
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === v));
    doc.replaceChildren(...VERSIONS[v].map(([tag, text]) => tag ? el(tag, { textContent: text }) : text));
  };
  tabs.forEach((t, i) => t.onclick = () => open(i));
  marks.onclick = () => { const on = doc.classList.toggle('plain'); marks.setAttribute('aria-pressed', !on); };
  open(1);
}
