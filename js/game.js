// Baut aus der Konfiguration das komplette Spiel: Stationen, Zuteilung,
// Aufgabenkarten pro Runde, Rätsel mit Varianten, Eis-Rätsel und Lösungen.
(function () {
  const VAR = 'ABCDEF';
  const PUZZLE_CYCLE = ['cipher', 'anagram', 'nav', 'chain', 'mirror'];

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    const next = () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      shuffle: (arr) => { const a2 = arr.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; }
    };
  }

  function autoSaboteurs(kids) {
    if (kids <= 6) return 1;
    if (kids <= 12) return 2;
    if (kids <= 18) return 3;
    return 4;
  }

  function saboteursFor(cfg, kids) {
    return cfg.saboteurs === 'auto' || cfg.saboteurs === '' || cfg.saboteurs == null ? autoSaboteurs(kids) : Math.max(1, +cfg.saboteurs);
  }

  function goalFor(cfg, kids) {
    const sab = saboteursFor(cfg, kids);
    const crew = Math.max(1, kids - sab);
    return Math.min(crew * cfg.goalPerCrew, crew * cfg.tasksPerCard);
  }

  // ---------- Stationen und Zuteilung ----------
  function buildStations(cfg) {
    const stations = [];
    let sportIdx = 0, puzIdx = 0;
    cfg.rooms.forEach((room, ri) => {
      for (let i = 1; i <= room.stations; i++) {
        const id = (room.code || '?') + i;
        const st = { id, room: ri, roomName: room.name, roomType: room.type, index: stations.length };
        if (room.type === 'sport') {
          const key = (cfg.stationOptions[id] || {}).exercise;
          st.exercise = window.EXERCISES.find((e) => e.key === key) || window.EXERCISES[sportIdx % window.EXERCISES.length];
          st.title = st.exercise.name;
          sportIdx++;
        } else {
          const key = (cfg.stationOptions[id] || {}).puzzle;
          st.puzzle = window.PUZZLE_TYPES[key] ? key : PUZZLE_CYCLE[puzIdx % PUZZLE_CYCLE.length];
          st.title = window.PUZZLE_TYPES[st.puzzle].name;
          puzIdx++;
        }
        stations.push(st);
      }
    });
    return stations;
  }

  function assignStaff(cfg, stations) {
    const n = cfg.staff.length;
    const leader = Math.max(0, cfg.staff.findIndex((s) => s.leader));
    const others = cfg.staff.map((_, i) => i).filter((i) => i !== leader);
    let rr = 0;
    stations.forEach((st) => {
      const manual = (cfg.stationOptions[st.id] || {}).staff;
      if (manual !== undefined && manual !== '' && +manual < n) { st.staff = +manual; return; }
      if (st.roomType === 'sport' || others.length === 0) st.staff = leader;
      else st.staff = others[rr++ % others.length];
    });
    return leader;
  }

  // ---------- Wörter ----------
  function wordPool(r) {
    const all = [];
    Object.entries(window.WORDS).forEach(([cat, ws]) => ws.forEach((w) => all.push({ w, cat })));
    return r.shuffle(all);
  }

  function makeWordPicker(r, warnings, silent) {
    const pool = wordPool(r);
    const used = new Set();
    return function (min, max) {
      let cand = pool.find((x) => !used.has(x.w) && x.w.length >= min && x.w.length <= max);
      if (!cand && silent) { used.clear(); cand = pool.find((x) => x.w.length >= min && x.w.length <= max); }
      if (!cand) {
        warnings.add('Es gibt nicht genug verschiedene Lösungswörter. Einige Wörter kommen doppelt vor. Weniger Runden, Varianten oder Rätselstationen helfen.');
        cand = r.pick(pool.filter((x) => x.w.length >= min && x.w.length <= max));
      }
      used.add(cand.w);
      return cand;
    };
  }

  // ---------- Rätsel ----------
  const DIRS = { '↑': [-1, 0], '↓': [1, 0], '←': [0, -1], '→': [0, 1] };

  function navGrid(word, r) {
    let path, moves;
    for (let tries = 0; tries < 500; tries++) {
      let rr = r.int(0, 4), cc = r.int(0, 4);
      path = [[rr, cc]]; moves = [];
      let ok = true;
      for (let k = 0; k < word.length - 1; k++) {
        const opts = [];
        Object.entries(DIRS).forEach(([a, [dr, dc]]) => {
          for (let n = 1; n <= 4; n++) {
            const nr = rr + dr * n, nc = cc + dc * n;
            if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5 && !path.some(([pr, pc]) => pr === nr && pc === nc)) opts.push([a, n, nr, nc]);
          }
        });
        if (!opts.length) { ok = false; break; }
        const [a, n, nr, nc] = r.pick(opts);
        moves.push(a + n); path.push([nr, nc]); rr = nr; cc = nc;
      }
      if (ok) break;
    }
    const cells = {};
    path.forEach(([pr, pc], i) => { cells[pr + ',' + pc] = { l: word[i], m: i < moves.length ? moves[i] : '●', start: i === 0 }; });
    const letters = 'ABDEFGHIKLMNOPRSTUW';
    for (let pr = 0; pr < 5; pr++) for (let pc = 0; pc < 5; pc++) {
      if (cells[pr + ',' + pc]) continue;
      const opts = [];
      Object.entries(DIRS).forEach(([a, [dr, dc]]) => { for (let n = 1; n <= 4; n++) { const nr = pr + dr * n, nc = pc + dc * n; if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) opts.push(a + n); } });
      cells[pr + ',' + pc] = { l: r.pick(letters.split('')), m: r.pick(opts), start: false };
    }
    // Probe: Weg ablaufen
    let [pr, pc] = path[0], out = '';
    for (let guard = 0; guard < 30; guard++) {
      const c = cells[pr + ',' + pc]; out += c.l;
      if (c.m === '●') break;
      const [dr, dc] = DIRS[c.m[0]]; const n = +c.m.slice(1); pr += dr * n; pc += dc * n;
    }
    if (out !== word) throw new Error('Navigationsgitter fehlerhaft: ' + out + ' statt ' + word);
    let html = '<div class="nav">';
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
      const c = cells[a + ',' + b];
      html += `<div class="nav-cell${c.start ? ' start' : ''}">${c.start ? '<span class="nav-start">START</span>' : ''}<b>${c.l}</b><span>${c.m}</span></div>`;
    }
    return html + '</div>';
  }

  function chain(r, usedNums) {
    for (let t = 0; t < 2000; t++) {
      const s = r.int(3, 9), a = r.int(2, 5); let v = s * a;
      const b = r.int(4, 19); v += b;
      const divs = [2, 3, 4, 5, 6, 7].filter((d) => v % d === 0);
      if (!divs.length) continue;
      const d = r.pick(divs); v /= d;
      const e = r.int(2, 6); v *= e;
      const f = r.int(1, 9);
      if (v - f < 5 || v - f > 99) continue;
      v -= f;
      if (usedNums.has(v) && t < 1500) continue;
      usedNums.add(v);
      return { steps: ['Start: ' + s, '× ' + a, '+ ' + b, ': ' + d, '× ' + e, '− ' + f], answer: String(v) };
    }
  }

  function makePuzzle(type, r, pickWord, usedNums) {
    const P = window.PUZZLE_TYPES[type];
    if (type === 'chain') {
      const c = chain(r, usedNums);
      return { answer: c.answer, html: `<div class="chain">${c.steps.map((x) => `<div>${x}</div>`).join('')}<div>= ?</div></div>` };
    }
    const { w, cat } = pickWord(P.min, P.max);
    if (type === 'cipher') {
      return { answer: w, html: `<div class="cipher">${w.split('').map((ch) => `<div class="cipher-cell"><div class="cipher-num">${ch.charCodeAt(0) - 64}</div><div class="cipher-line"></div></div>`).join('')}</div>` };
    }
    if (type === 'anagram') {
      let l = w.split('');
      for (let t = 0; t < 20 && l.join('') === w; t++) l = r.shuffle(l);
      return { answer: w, html: `<div class="tiles">${l.map((ch) => `<div class="tile">${ch}</div>`).join('')}</div><div class="hint"><strong>Tipp:</strong> ${cat}</div>` };
    }
    if (type === 'nav') return { answer: w, html: navGrid(w, r) };
    if (type === 'mirror') {
      return { answer: w, html: `<div class="mirror"><div class="mirror-small">EUER CODE:</div><div class="mirror-word${w.length > 9 ? ' long' : ''}">${w}</div></div>` };
    }
  }

  // ---------- Aufgabenkarten ----------
  function buildCards(cfg, stations, kids, r, history) {
    const rooms = cfg.rooms.map((_, i) => stations.filter((s) => s.room === i)).filter((a) => a.length);
    const per = Math.min(cfg.tasksPerCard, stations.length);
    const load = {}; stations.forEach((s) => { load[s.id] = 0; });
    const cards = [];
    const order = r.shuffle(Array.from({ length: kids }, (_, i) => i));
    const tmp = {};
    order.forEach((k) => {
      const chosen = [];
      for (let t = 0; t < per; t++) {
        const last = chosen.length ? chosen[chosen.length - 1].room : -1;
        const hist = history[k] || new Set();
        const cand = stations.filter((s) => !chosen.includes(s));
        const score = (s) => load[s.id] * 10 + (s.room === last && rooms.length > 1 ? 6 : 0) + (hist.has(s.id) && s.puzzle ? 3 : 0) + r.next();
        cand.sort((a, b) => score(a) - score(b));
        const s = cand[0];
        chosen.push(s); load[s.id]++;
      }
      tmp[k] = chosen;
    });
    for (let k = 0; k < kids; k++) {
      history[k] = history[k] || new Set();
      tmp[k].forEach((s) => history[k].add(s.id));
      cards.push({ nr: k + 1, tasks: tmp[k].map((s) => ({ station: s, variant: s.puzzle ? VAR[(k + s.index + r.roundNo) % cfg.variants] : null })) });
    }
    return cards;
  }

  window.buildGame = function (cfg) {
    const warnings = new Set();
    const r = rng(+cfg.seed || 1);
    const stations = buildStations(cfg);
    const leader = assignStaff(cfg, stations);
    const kids = Math.max(2, +cfg.kids);
    const sab = saboteursFor(cfg, kids);
    const pickWord = makeWordPicker(r, warnings);
    const pickIce = makeWordPicker(rng((+cfg.seed || 1) + 7), warnings, true);
    const usedNums = new Set();
    const history = {};
    const ids = stations.map((s) => s.id);
    if (new Set(ids).size !== ids.length) warnings.add('Zwei Räume haben dasselbe Kürzel. Bitte jedem Raum ein eigenes Kürzel geben.');
    if (!stations.length) warnings.add('Es gibt keine Stationen. Bitte mindestens einem Raum Stationen geben.');
    if (cfg.tasksPerCard > stations.length) warnings.add('Es gibt mehr Aufgaben pro Karte als Stationen. Jede Karte bekommt höchstens so viele Aufgaben, wie es Stationen gibt.');
    if (sab >= kids - sab) warnings.add('Es gibt zu viele Saboteure für diese Kinderzahl.');
    cfg.staff.forEach((s, i) => { if (!stations.some((st) => st.staff === i) && i !== leader) warnings.add(`${s.name || 'Mitarbeiter ' + (i + 1)} betreut keine Station.`); });

    const rounds = [];
    for (let rn = 1; rn <= cfg.rounds; rn++) {
      r.roundNo = rn;
      const puzzles = {};
      stations.filter((s) => s.puzzle).forEach((s) => {
        puzzles[s.id] = [];
        for (let v = 0; v < cfg.variants; v++) puzzles[s.id].push(makePuzzle(s.puzzle, r, pickWord, usedNums));
      });
      const cards = buildCards(cfg, stations, kids, r, history);
      const ice = cfg.frozenTask ? cards.map(() => makePuzzle('anagram', r, (mn, mx) => pickIce(4, 6), usedNums)) : [];
      rounds.push({ no: rn, puzzles, cards, ice });
    }
    return { cfg, stations, leader, kids, sab, goal: goalFor(cfg, kids), goalFor: (k) => goalFor(cfg, k), saboteursFor: (k) => saboteursFor(cfg, k), rounds, warnings: [...warnings], VAR };
  };
})();
