// Bedienoberfläche: Konfiguration bearbeiten, speichern, Seiten neu erzeugen.
(function () {
  const KEY = 'among-us-irl-config';
  const LOGO_KEY = 'among-us-irl-logo';

  const DEFAULT = {
    title: 'Among Us IRL',
    kids: 11, rounds: 3, roundMinutes: 15, introMinutes: 10, outroMinutes: 5,
    tasksPerCard: 4, variants: 4, saboteurs: 'auto', goalPerCrew: 3, freezes: 3, discussionMinutes: 2,
    frozenTask: true, ghostTasks: true, ghostSabotage: true, sabotagePerRound: 1, sabotageMinutes: 1, seed: 42,
    rooms: [
      { name: 'Gemeinderaum', alias: 'Maschinenraum', code: 'M', type: 'sport', stations: 5, rules: '' },
      { name: 'Kirche', alias: 'Brücke', code: 'B', type: 'raetsel', stations: 5, rules: 'In der Kirche darfst du dich frei bewegen, aber nichts anfassen außer den Rätselblättern.' }
    ],
    extraRules: 'Auf der Treppe wird nur gegangen.',
    staff: [{ name: 'Spielleitung', leader: true }, { name: 'Aufsicht Kirche', leader: false }],
    stationOptions: {
      M1: { exercise: 'hampel' }, M2: { exercise: 'wand' }, M3: { exercise: 'ballon' }, M4: { exercise: 'pendel' }, M5: { exercise: 'krebs' }
    }
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  let cfg;
  try { cfg = Object.assign(clone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { cfg = clone(DEFAULT); }
  let logo = null;
  try { logo = localStorage.getItem(LOGO_KEY); } catch (e) { /* ignorieren */ }
  if (!logo) fetch('logo.svg').then((r) => (r.ok ? r.text() : null)).then((t) => { if (t && t.includes('<svg')) { logo = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(t))); render(); } }).catch(() => {});

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NUMS = ['kids', 'rounds', 'roundMinutes', 'introMinutes', 'outroMinutes', 'tasksPerCard', 'variants', 'goalPerCrew', 'freezes', 'discussionMinutes', 'sabotagePerRound', 'sabotageMinutes', 'seed'];
  const LIMITS = { kids: [3, 60], rounds: [1, 8], roundMinutes: [3, 60], introMinutes: [0, 60], outroMinutes: [0, 60], tasksPerCard: [1, 10], variants: [1, 4], goalPerCrew: [1, 10], freezes: [1, 10], discussionMinutes: [1, 10], sabotagePerRound: [1, 5], sabotageMinutes: [1, 5], seed: [1, 999999] };

  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* ignorieren */ } }

  function fillGeneral() {
    $('f-title').value = cfg.title;
    NUMS.forEach((k) => { $('f-' + k).value = cfg[k]; });
    $('f-saboteurs').value = String(cfg.saboteurs);
    $('f-frozenTask').checked = !!cfg.frozenTask;
    $('f-ghostTasks').checked = !!cfg.ghostTasks;
    $('f-ghostSabotage').checked = !!cfg.ghostSabotage;
    $('f-extraRules').value = cfg.extraRules || '';
  }

  function bindGeneral() {
    $('f-title').addEventListener('input', (e) => { cfg.title = e.target.value; changed(); });
    NUMS.forEach((k) => $('f-' + k).addEventListener('change', (e) => {
      const [lo, hi] = LIMITS[k]; let v = Math.round(+e.target.value); if (isNaN(v)) v = DEFAULT[k];
      cfg[k] = Math.min(hi, Math.max(lo, v)); e.target.value = cfg[k]; changed(true);
    }));
    $('f-saboteurs').addEventListener('change', (e) => { cfg.saboteurs = e.target.value === 'auto' ? 'auto' : +e.target.value; changed(); });
    $('f-frozenTask').addEventListener('change', (e) => { cfg.frozenTask = e.target.checked; changed(); });
    $('f-ghostTasks').addEventListener('change', (e) => { cfg.ghostTasks = e.target.checked; changed(); });
    $('f-ghostSabotage').addEventListener('change', (e) => { cfg.ghostSabotage = e.target.checked; changed(); });
    $('f-extraRules').addEventListener('input', (e) => { cfg.extraRules = e.target.value; changed(); });
    $('btn-seed').addEventListener('click', () => { cfg.seed = Math.floor(Math.random() * 999998) + 1; $('f-seed').value = cfg.seed; changed(); });
  }

  function drawRooms() {
    $('rooms').innerHTML = cfg.rooms.map((r, i) => `
      <div class="item">
        <div class="item-head">Raum ${i + 1}${cfg.rooms.length > 1 ? `<button type="button" class="small" data-del-room="${i}">Entfernen</button>` : ''}</div>
        <div class="grid2">
          <label>Name <input type="text" data-room="${i}" data-k="name" value="${esc(r.name)}"></label>
          <label>Name im Spiel <input type="text" data-room="${i}" data-k="alias" value="${esc(r.alias)}" placeholder="z. B. Maschinenraum"></label>
          <label>Kürzel <input type="text" maxlength="2" data-room="${i}" data-k="code" value="${esc(r.code)}"></label>
          <label>Stationen <input type="number" min="0" max="12" data-room="${i}" data-k="stations" value="${r.stations}"></label>
        </div>
        <label>Art der Stationen <select data-room="${i}" data-k="type"><option value="sport"${r.type === 'sport' ? ' selected' : ''}>Bewegung (wird zugeschaut und abgezeichnet)</option><option value="raetsel"${r.type !== 'sport' ? ' selected' : ''}>Rätsel (Code wird geprüft)</option></select></label>
        <label>Regeln für diesen Raum (eine pro Zeile) <textarea rows="2" data-room="${i}" data-k="rules">${esc(r.rules)}</textarea></label>
      </div>`).join('');
  }

  function drawStaff() {
    $('staff').innerHTML = cfg.staff.map((s, i) => `
      <div class="item">
        <div class="item-head">Person ${String.fromCharCode(65 + i)}${cfg.staff.length > 1 ? `<button type="button" class="small" data-del-staff="${i}">Entfernen</button>` : ''}</div>
        <label>Name oder Aufgabe <input type="text" data-staff="${i}" data-k="name" value="${esc(s.name)}"></label>
        <label class="check"><input type="radio" name="leader" data-leader="${i}"${s.leader ? ' checked' : ''}> Spielleitung (leitet Sitzungen, führt das Poster)</label>
      </div>`).join('');
  }

  function drawStations(game) {
    const exOpts = (sel) => window.EXERCISES.map((e) => `<option value="${e.key}"${e.key === sel ? ' selected' : ''}>${esc(e.name)}</option>`).join('');
    const puzOpts = (sel) => Object.entries(window.PUZZLE_TYPES).map(([k, p]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
    const staffOpts = (st) => `<option value="">automatisch</option>` + cfg.staff.map((s, i) => `<option value="${i}"${String((cfg.stationOptions[st.id] || {}).staff) === String(i) ? ' selected' : ''}>${esc(s.name || 'Person ' + (i + 1))}</option>`).join('');
    $('stations').innerHTML = game.stations.length ? `<table class="st-table"><tr><th>Station</th><th>Aufgabe</th><th>Betreut von</th></tr>${game.stations.map((st) => `
      <tr><td><strong>${esc(st.id)}</strong><br><small>${esc(st.roomName)}</small></td>
      <td><select data-st="${esc(st.id)}" data-k="${st.exercise ? 'exercise' : 'puzzle'}">${st.exercise ? exOpts(st.exercise.key) : puzOpts(st.puzzle)}</select></td>
      <td><select data-st="${esc(st.id)}" data-k="staff">${staffOpts(st)}</select><br><small>jetzt: ${esc((cfg.staff[st.staff] || {}).name || '')}</small></td></tr>`).join('')}</table>` : '<p class="hint-text">Noch keine Stationen.</p>';
  }

  function bindLists() {
    $('panel').addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.room !== undefined && t.tagName !== 'SELECT' && t.type !== 'number') { cfg.rooms[+t.dataset.room][t.dataset.k] = t.dataset.k === 'code' ? t.value.toUpperCase() : t.value; changed(false, true); }
      if (t.dataset.staff !== undefined) { cfg.staff[+t.dataset.staff].name = t.value; changed(false, true); }
    });
    $('panel').addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.room !== undefined && (t.tagName === 'SELECT' || t.type === 'number')) {
        const room = cfg.rooms[+t.dataset.room];
        room[t.dataset.k] = t.type === 'number' ? Math.min(12, Math.max(0, Math.round(+t.value) || 0)) : t.value;
        changed(true);
      }
      if (t.dataset.leader !== undefined) { cfg.staff.forEach((s, i) => { s.leader = i === +t.dataset.leader; }); changed(true); }
      if (t.dataset.st !== undefined) {
        cfg.stationOptions[t.dataset.st] = cfg.stationOptions[t.dataset.st] || {};
        cfg.stationOptions[t.dataset.st][t.dataset.k] = t.value;
        changed(true);
      }
    });
    $('panel').addEventListener('click', (e) => {
      const t = e.target;
      if (t.dataset.delRoom !== undefined) { cfg.rooms.splice(+t.dataset.delRoom, 1); changed(true); }
      if (t.dataset.delStaff !== undefined) {
        const wasLeader = cfg.staff[+t.dataset.delStaff].leader;
        cfg.staff.splice(+t.dataset.delStaff, 1);
        if (wasLeader && cfg.staff[0]) cfg.staff[0].leader = true;
        Object.values(cfg.stationOptions).forEach((o) => { if (o.staff !== undefined && o.staff !== '') delete o.staff; });
        changed(true);
      }
    });
    $('btn-add-room').addEventListener('click', () => {
      const used = new Set(cfg.rooms.map((r) => r.code));
      const code = 'ABCDEFGHJKLNPRSTUVWXYZ'.split('').find((c) => !used.has(c));
      cfg.rooms.push({ name: 'Neuer Raum', alias: '', code, type: 'raetsel', stations: 3, rules: '' });
      changed(true);
    });
    $('btn-add-staff').addEventListener('click', () => { cfg.staff.push({ name: 'Person ' + (cfg.staff.length + 1), leader: false }); changed(true); });
  }

  function bindFiles() {
    $('f-logo').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => { logo = rd.result; try { localStorage.setItem(LOGO_KEY, logo); } catch (err) { alert('Das Logo ist zu groß, um es dauerhaft zu speichern. Es wird nur bis zum Neuladen angezeigt.'); } render(); };
      rd.readAsDataURL(f);
    });
    $('btn-logo-clear').addEventListener('click', () => { logo = null; try { localStorage.removeItem(LOGO_KEY); } catch (e) { /* ignorieren */ } render(); });
    $('btn-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'among-us-irl-konfiguration.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('f-import').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => { cfg = Object.assign(clone(DEFAULT), JSON.parse(t)); fillGeneral(); changed(true); }).catch(() => alert('Die Datei konnte nicht gelesen werden.'));
    });
    $('btn-reset').addEventListener('click', () => { if (confirm('Alle Einstellungen auf den Standard zurücksetzen?')) { cfg = clone(DEFAULT); fillGeneral(); changed(true); } });
    $('btn-print').addEventListener('click', () => window.print());
    $('btn-pdf').addEventListener('click', makePdf);
    $('f-zoom').addEventListener('input', (e) => { document.documentElement.style.setProperty('--z', e.target.value); });
  }

  let timer = null;
  function changed(redrawForm, noFormRedraw) {
    save();
    if (redrawForm) { drawRooms(); drawStaff(); }
    clearTimeout(timer); timer = setTimeout(render, noFormRedraw ? 300 : 50);
  }

  // Ist der Inhalt höher als die Seite?
  function overflows(inner) {
    const top = inner.getBoundingClientRect().top;
    const bottom = [...inner.children].reduce((m, c) => Math.max(m, c.getBoundingClientRect().bottom), top);
    const zoom = inner.getBoundingClientRect().height / inner.offsetHeight || 1;
    return inner.scrollHeight > inner.clientHeight + 2 || (bottom - top) / zoom > inner.clientHeight + 2;
  }

  // Textseiten automatisch auf Folgeseiten umbrechen
  function paginate() {
    let guard = 0;
    for (let k = 0; k < document.querySelectorAll('#pages .page-wrap').length && guard < 400; k++) {
      const wrap = document.querySelectorAll('#pages .page-wrap')[k];
      const pg = wrap.querySelector('.page');
      if (!pg.classList.contains('flow')) continue;
      const inner = pg.querySelector('.page-in');
      if (!overflows(inner)) continue;
      const nw = document.createElement('div');
      nw.className = 'page-wrap';
      nw.innerHTML = `<div class="page-no"></div><section class="page flow" data-kind="${pg.dataset.kind}-weiter"><div class="${inner.className}"></div></section>`;
      wrap.after(nw);
      const target = nw.querySelector('.page-in');
      while (overflows(inner) && guard++ < 400) {
        const kids = [...inner.children].filter((c) => !c.classList.contains('logo') && !c.classList.contains('logo-space'));
        if (kids.length <= 1) {
          const only = kids[0];
          if (only && /^(UL|OL)$/.test(only.tagName) && only.children.length > 1) { moveListItem(only, target); continue; }
          break;
        }
        const last = kids[kids.length - 1];
        // Listen lieber Punkt für Punkt umbrechen
        if (/^(UL|OL)$/.test(last.tagName) && last.children.length > 1) { moveListItem(last, target); continue; }
        target.prepend(last);
      }
      if (!target.children.length) nw.remove();
    }
  }
  function moveListItem(list, target) {
    let cont = target.firstElementChild;
    if (!cont || cont.tagName !== list.tagName || !cont.dataset.cont) {
      cont = document.createElement(list.tagName);
      cont.className = list.className; cont.dataset.cont = '1';
      target.prepend(cont);
    }
    cont.prepend(list.lastElementChild);
    if (list.tagName === 'OL') cont.setAttribute('start', String(list.children.length + 1));
  }

  // Seitenzahlen in den Texten einsetzen
  function fillRefs() {
    const pages = [...document.querySelectorAll('#pages .page')];
    const first = (k) => pages.findIndex((p) => p.dataset.kind === k) + 1;
    const map = { total: pages.length, material: first('material'), rules: first('rules'), kids: first('kids'), kids2: first('kids2'), staff: first('staff'), solutions: first('solutions') || first('staff') };
    pages.forEach((p) => {
      if (p.innerHTML.includes('{{ref:')) p.innerHTML = p.innerHTML.replace(/\{\{ref:(\w+)\}\}/g, (_, k) => map[k]);
    });
  }

  // PDF im Browser erzeugen: ohne Kopf- und Fußzeilen, ohne Ränder, jede Seite genau A4
  function loadScript(src) {
    return new Promise((ok, fail) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = () => fail(new Error('Konnte ' + src + ' nicht laden')); document.head.appendChild(sc); });
  }
  let pdfBusy = false;
  async function makePdf() {
    if (pdfBusy) return;
    pdfBusy = true;
    const btn = $('btn-pdf'); const label = btn.textContent;
    const holder = document.createElement('div');
    holder.style.cssText = 'position: absolute; left: -12000px; top: 0; width: 210mm;';
    document.body.appendChild(holder);
    try {
      if (!window.html2canvas) await loadScript('js/vendor/html2canvas.min.js');
      if (!window.jspdf) await loadScript('js/vendor/jspdf.umd.min.js');
      if (document.fonts) await document.fonts.ready;
      const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      const pages = [...document.querySelectorAll('#pages .page')];
      for (let i = 0; i < pages.length; i++) {
        btn.textContent = `PDF wird erstellt … ${i + 1}/${pages.length}`;
        const clone = pages[i].cloneNode(true);
        clone.classList.remove('overflow');
        holder.appendChild(clone);
        const canvas = await window.html2canvas(clone, { scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true });
        const img = canvas.toDataURL('image/jpeg', 0.88);
        if (i > 0) pdf.addPage('a4', 'portrait');
        pdf.addImage(img, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
        holder.removeChild(clone);
        canvas.width = canvas.height = 0;
      }
      const name = (cfg.title || 'Spielmaterial').replace(/[^A-Za-z0-9ÄÖÜäöüß _.-]/g, '').trim() || 'Spielmaterial';
      pdf.save(name + '.pdf');
    } catch (err) {
      alert('Die PDF konnte nicht erstellt werden: ' + err.message);
    } finally {
      holder.remove();
      btn.textContent = label;
      pdfBusy = false;
    }
  }

  function render() {
    const warnings = [];
    let game;
    try {
      game = window.buildGame(Object.assign({}, cfg, { logo }));
    } catch (err) {
      $('warnings').innerHTML = '<strong>Fehler:</strong> ' + esc(err.message);
      return;
    }
    game.cfg.logo = logo;
    warnings.push(...game.warnings);
    drawStations(game);
    const pages = window.renderGame(game);
    $('pages').innerHTML = pages.map((p) => `<div class="page-wrap"><div class="page-no"></div>${p.html}</div>`).join('');
    const check = () => {
      paginate();
      fillRefs();
      const over = [];
      const wraps = [...document.querySelectorAll('#pages .page-wrap')];
      wraps.forEach((w, i) => {
        w.querySelector('.page-no').textContent = 'Seite ' + (i + 1);
        const pg = w.querySelector('.page');
        const inner = pg.querySelector('.page-in');
        const bad = overflows(inner) || [...inner.querySelectorAll('.card, .variant, .half, .slip, .frozen-slip')].some((el) => el.scrollHeight > el.clientHeight + 2);
        pg.classList.toggle('overflow', bad);
        if (bad) over.push(i + 1);
      });
      $('page-count').textContent = `${wraps.length} Seiten A4`;
      document.title = `${cfg.title || 'Spielmaterial'} – Druckvorlagen`;
      const all = warnings.slice();
      if (over.length) all.push(`Auf Seite ${over.join(', ')} passt der Inhalt nicht auf A4 (rot markiert). Weniger Aufgaben pro Karte oder weniger Varianten helfen.`);
      $('warnings').innerHTML = all.length ? '<ul>' + all.map((w) => `<li>${esc(w)}</li>`).join('') + '</ul>' : '';
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(check, 50));
  }

  fillGeneral(); drawRooms(); drawStaff(); bindGeneral(); bindLists(); bindFiles();
  document.documentElement.style.setProperty('--z', $('f-zoom').value);
  render();
})();
