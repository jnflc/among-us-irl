// Erzeugt alle Druckseiten (A4) als HTML.
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const staffName = (cfg, i) => (cfg.staff[i] && cfg.staff[i].name) || `Mitarbeiter ${i + 1}`;
  const letter = (i) => String.fromCharCode(65 + i);
  const lines = (txt) => String(txt || '').split('\n').map((x) => x.trim()).filter(Boolean);

  // Dreiecksraster: Dreiecke so groß wie das Logo-Dreieck (72 px), 1 Einheit (6 px) Abstand,
  // lückenlos, oben rechts, oberste Kante auf dem Seitenrand, unterste Spitze auf dem rechten Rand.
  function triangleGrid() {
    const h = 72, g = 6, H = h + 1.5 * g, S = H * 2 / Math.sqrt(3), f = h / H, OX = 434;
    const mk = (X0, Y0) => (r, j) => {
      const x = X0 + j * S / 2, y = Y0 + r * H;
      const pts = (j + r) % 2 === 0 ? [[x, y], [x + S, y], [x + S / 2, y + H]] : [[x, y + H], [x + S / 2, y], [x + S, y + H]];
      const cx = pts.reduce((a, p) => a + p[0], 0) / 3, cy = pts.reduce((a, p) => a + p[1], 0) / 3;
      return pts.map(([px, py]) => [cx + (px - cx) * f, cy + (py - cy) * f]);
    };
    const t0 = mk(447, -30);
    const dx = 794 - t0(2, 6)[2][0], dy = -t0(0, 0)[0][1];
    const tri = mk(447 + dx, -30 + dy);
    const cells = [];
    for (let j = 0; j < 9; j++) cells.push([0, j]);
    for (let j = 3; j < 9; j++) cells.push([1, j]);
    cells.push([2, 6]);
    const light = new Set(['0,2', '1,5', '0,6']);
    const polys = cells.map(([r, j]) => `<polygon points="${tri(r, j).map(([x, y]) => (x - OX).toFixed(2) + ',' + y.toFixed(2)).join(' ')}" fill="#E40038" fill-opacity="${light.has(r + ',' + j) ? 0.45 : 1}"></polygon>`).join('');
    // als Bild eingebunden, damit es auch in der erzeugten PDF erscheint
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 360 240">${polys}</svg>`;
    return `<img class="tri-grid" alt="" width="360" height="240" src="data:image/svg+xml;base64,${btoa(svg)}">`;
  }

  const logoImg = (cfg) => cfg.logo ? `<img class="logo" src="${cfg.logo}" alt="Logo">` : '<div class="logo-space"></div>';

  // Diese Seiten dürfen automatisch auf Folgeseiten umbrechen
  const FLOW = new Set(['cover', 'material', 'rules', 'kids', 'kids2', 'solutions']);

  function page(kind, inner, opts = {}) {
    const flow = FLOW.has(kind) ? ' flow' : '';
    return { kind, html: `<section class="page${flow} ${opts.cls || ''}" data-kind="${kind}">${opts.grid ? triangleGrid() : ''}<div class="page-in ${opts.inCls || ''}">${inner}</div></section>` };
  }

  // ---------- Textbausteine ----------
  function roomLabel(room) { return room.alias ? `${esc(room.name)} = ${esc(room.alias)}` : esc(room.name); }
  function sportRooms(cfg) { return cfg.rooms.filter((r) => r.type === 'sport'); }
  function puzzleRooms(cfg) { return cfg.rooms.filter((r) => r.type !== 'sport'); }
  function codesOf(rooms) { return rooms.map((r) => `<strong>${esc(r.code)}</strong> = ${r.type === 'sport' ? 'Bewegung' : 'Rätsel'} (${esc(r.name)})`).join(', '); }
  function stationsOfStaff(game, i) { return game.stations.filter((s) => s.staff === i); }
  function roomsOfStaff(game, i) { return [...new Set(stationsOfStaff(game, i).map((s) => s.roomName))]; }

  function frozenSteps(cfg) {
    return [
      'Setz dich sofort hin, wo du eingefroren wurdest, und sei still.',
      cfg.frozenTask ? 'Während du wartest, löst du still das <strong>Eis-Rätsel</strong> unten auf deiner Karte.' : 'Warte still, bis dich jemand findet.',
      `Hat dich jemand gefunden, wirst du nach der Sitzung ein <strong>Geist</strong>: Du bekommst ein Geist-Schild und steckst es mit der Wäscheklammer vorne an deine Kleidung. ${ghostCrewText(cfg)}${cfg.frozenTask ? ' Ist dein Eis-Rätsel richtig, darfst du gleich ein Bonusfeld ausmalen.' : ''}`
    ];
  }

  const minWord = (m) => (+m === 1 ? 'eine Minute' : `${m} Minuten`);
  const timesWord = (n) => (+n === 1 ? 'einmal' : `${n}-mal`);
  function ghostCrewText(cfg) {
    return cfg.ghostTasks ? 'Als Geist <strong>spielst du weiter</strong>: Du machst still Aufgaben und malst Felder aus. Nur reden und abstimmen darfst du nicht mehr.' : 'Als Geist schaust du still zu. Reden und abstimmen darfst du nicht mehr.';
  }
  function sabotageText(cfg) {
    return `Saboteur-Geister dürfen ${timesWord(cfg.sabotagePerRound)} pro Runde eine Station <strong>blockieren</strong>: still direkt davorstellen. Solange, höchstens ${minWord(cfg.sabotageMinutes)}, kann dort niemand die Aufgabe machen.`;
  }

  function allRules(cfg) {
    const out = [];
    cfg.rooms.forEach((r) => lines(r.rules).forEach((l) => out.push(l)));
    lines(cfg.extraRules).forEach((l) => out.push(l));
    return out;
  }

  // ---------- Seite: Vorbereitung ----------
  function coverPage(game, refs, opts) {
    const { cfg } = game;
    const ex = new Set(game.stations.filter((s) => s.exercise).map((s) => s.exercise.key));
    const roomCols = cfg.rooms.map((room, ri) => {
      const st = game.stations.filter((s) => s.room === ri);
      const ids = st.length ? `${st[0].id}–${st[st.length - 1].id}` : '';
      const items = room.type === 'sport'
        ? [`Schilder ${ids} an die Wände kleben, so dass die betreuende Person alle sieht`]
        : [`${st.length} Stapel ${ids} auf verschiedene Plätze legen: Runde 1 oben, darunter die weiteren Runden`];
      if (room.type === 'sport' && st.some((s) => s.exercise.wendepunkt)) items.push(`Schild „Wendepunkt“ gegenüber von ${st.find((s) => s.exercise.wendepunkt).id} aufhängen`);
      if (room.type === 'sport' && st.some((s) => s.exercise.material)) items.push(`Luftballon aufblasen und zu ${st.find((s) => s.exercise.material).id} legen`);
      if (ri === 0) { items.push('Fortschrittsposter aufhängen, 2 dicke Stifte daneben'); items.push('Stühle für alle im Kreis aufstellen'); }
      return `<div><h3 class="${room.type === 'sport' ? '' : 'red'}">${roomLabel(room)}</h3><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    }).join('');
    const ks = [];
    for (let k = Math.max(4, game.kids - 3); k <= game.kids + 3; k++) ks.push(k);
    const tbl = `<table class="kt"><tr><th>Kinder</th>${ks.map((k) => `<td>${k}</td>`).join('')}</tr><tr><th>Saboteure</th>${ks.map((k) => `<td>${game.saboteursFor(k)}</td>`).join('')}</tr><tr><th>Ziel-Feld auf dem Poster</th>${ks.map((k) => `<td><strong>${game.goalFor(k)}</strong></td>`).join('')}</tr></table>`;
    const total = cfg.introMinutes + cfg.rounds * cfg.roundMinutes + cfg.outroMinutes;
    const t1 = cfg.introMinutes, t2 = t1 + cfg.rounds * cfg.roundMinutes;
    const staffRows = cfg.staff.map((s, i) => {
      const st = stationsOfStaff(game, i).map((x) => x.id);
      return `<li><strong>${esc(staffName(cfg, i))}</strong>${s.leader ? ' (Spielleitung)' : ''}: ${st.length ? st.join(', ') : 'Springer'}</li>`;
    }).join('');
    const head = `${logoImg(cfg)}
      <div><h1>${esc(cfg.title)}</h1><div>${total} Minuten · ${game.kids} Kinder · ${cfg.staff.length} Mitarbeitende · ${cfg.rooms.map((r) => esc(r.name)).join(' + ')}</div></div>`;
    const prep = `<h2>Vorbereitung</h2>
      <div class="cols${cfg.rooms.length > 2 ? ' cols3' : ''}">${roomCols}
        <div><h3>Vorher</h3><ul><li>Material besorgen: Liste auf Seite ${refs.material}</li><li>Rollenzettel und die Aufgabenkarten aller Runden ausschneiden</li><li>Jedes Kind bekommt eine feste Kartennummer für alle Runden</li></ul></div>
      </div>
      <div class="box"><h2>Je nach Kinderzahl</h2>${tbl}</div>`;
    const flow = `<h2>Ablauf</h2>
      <div class="cells"><div class="box"><h3 class="red">Minute 0–${t1}</h3>Begrüßung, Regeln vorlesen (Seite ${refs.rules}), Proberunde</div><div class="box"><h3 class="red">Minute ${t1}–${t2}</h3>${cfg.rounds} Runden à ${cfg.roundMinutes} Minuten</div><div class="box"><h3 class="red">Minute ${t2}–${total}</h3>Auflösung: Wer hat wen verdächtigt?</div></div>`;
    const staffAndRound = `<div class="cols"><div><h2>Mitarbeitende</h2><ul>${staffRows}</ul><p class="small">Jede Person bekommt ihre Mitarbeiterkarte (ab Seite ${refs.staff}).</p></div>
      <div><h2>Neue Runde</h2><ul><li>Rollenzettel einsammeln und neu ziehen lassen</li><li>Aufgabenkarten der nächsten Runde austeilen</li><li>Rätselstationen: oberstes Blatt jedes Stapels weg</li><li>Geist-Schilder einsammeln</li><li>Poster: nächste Zeile, Ziel-Feld einkreisen</li></ul></div></div>`;
    return [page('cover', head + prep + flow + staffAndRound, { grid: true, inCls: 'compact' })];
  }

  // ---------- Seite: Material ----------
  function materialPage(game, refs, totalPages) {
    const { cfg } = game;
    const ex = game.stations.filter((s) => s.exercise);
    const chk = (t) => `<div class="chk"><span></span><div>${t}</div></div>`;
    const checkers = cfg.staff.filter((_, i) => stationsOfStaff(game, i).some((s) => s.puzzle)).length;
    const sonst = [];
    if (ex.some((e) => e.exercise.material)) sonst.push('2 Luftballons (einer als Ersatz)');
    sonst.push('1 Wäscheklammer pro Kind, für die Geist-Schilder', 'Klebeband für Stationsschilder und Poster', 'Schere zum Ausschneiden', 'Stühle für alle im Stuhlkreis', 'Uhr oder Handy-Timer für die Rundenzeit');
    return page('material', `
      <h1>Materialliste</h1>
      <div><h2>Drucken (Schwarz-Weiß, A4)</h2>${chk(`Alle ${totalPages} Seiten je einmal`)}${chk(`Spielanleitung für Kinder (Seiten ${refs.kids}–${refs.kids2}): zusätzlich so oft, dass jedes Kind eine hat, mindestens eine für je 2 Kinder`)}</div>
      <div><h2>Schreibzeug</h2>${chk('1 Stift pro Kind')}${chk('1 Stift pro Mitarbeitendem, zum Abzeichnen')}${chk('2 dicke Stifte fürs Fortschrittsposter')}</div>
      <div><h2>Sonstiges</h2>${sonst.map(chk).join('')}</div>
      <div><h2>Optional</h2>${chk('Klemmbretter für die Mitarbeitenden')}${chk('Briefumschlag für die Rollenzettel, zum Mischen und Ziehen')}</div>
      <div class="box mt-auto">Die Rollenzettel reichen für alle Runden: Sie werden nur gezogen, nicht beschrieben. Für jede Runde gibt es eigene Aufgabenkarten${checkers ? ' und eigene Rätselblätter' : ''}.</div>
    `);
  }

  // ---------- Seite: Regeln zum Vorlesen ----------
  function rulesPage(game) {
    const { cfg } = game;
    const sab = game.sab;
    const rules = [
      `Ihr seid die Crew eines Raumschiffs. Unter euch sind <strong>${sab} Saboteure</strong>. Niemand weiß, wer es ist.`,
      'Jeder zieht einen Rollenzettel, liest ihn heimlich, faltet ihn und steckt ihn ein.',
      `<strong>Crew:</strong> Erledigt die ${Math.min(cfg.tasksPerCard, game.stations.length)} Aufgaben auf eurer Karte und lasst jede abzeichnen. Bei Bewegungsaufgaben sagt ihr vorher Bescheid und jemand schaut zu. Bei Rätseln zeigt ihr euren Code. Erst mit Kürzel malt ihr <strong>ein Feld</strong> auf dem Poster aus.`,
      `<strong>Saboteure:</strong> Tut so, als würdet ihr Aufgaben machen. Friert Crew-Mitglieder ein: auf die Schulter tippen und „eingefroren“ flüstern, aber nur, wenn es sonst niemand sieht. Jeder Saboteur höchstens ${cfg.freezes}-mal pro Runde. Saboteure malen nie auf dem Poster.`,
      `<strong>Eingefroren?</strong> ${frozenSteps(cfg).join(' ')}`,
      '<strong>Notfall:</strong> Wer ein eingefrorenes Kind findet oder einen Verdacht hat, ruft einem Mitarbeitenden „Notfall!“ zu. Alle kommen in den Stuhlkreis.',
      `<strong>Sitzung:</strong> ${cfg.discussionMinutes} Minuten reden. Dann zeigen alle auf drei gleichzeitig auf einen Verdächtigen (Daumen hoch = niemand). Wer die meisten Stimmen hat, wird Geist, zeigt seinen Zettel und bekommt ein Geist-Schild.`,
      `<strong>Geister</strong> (mit Geist-Schild vorne an der Kleidung) reden nicht mehr und stimmen nicht ab. ${cfg.ghostTasks ? 'Crew-Geister spielen weiter: Sie machen still Aufgaben und malen Felder aus, ihre Felder zählen ganz normal.' : 'Crew-Geister schauen still zu.'} Saboteur-Geister frieren niemanden mehr ein.${cfg.ghostSabotage ? ' ' + sabotageText(cfg) : ''}`,
      '<strong>Die Crew gewinnt</strong>, wenn das eingekreiste Ziel-Feld erreicht ist oder alle Saboteure enttarnt sind. <strong>Die Saboteure gewinnen</strong>, wenn nur noch so viele aktive Crew-Mitglieder übrig sind wie Saboteure.',
      ...allRules(cfg)
    ];
    return page('rules', `
      <h1>Regeln zum Vorlesen</h1>
      <ol class="rules">${rules.map((r) => `<li>${r}</li>`).join('')}</ol>
      <div class="box mt-auto"><h2>So wird geprüft</h2><ul>
        <li><strong>Bewegung:</strong> Das Kind sagt vorher die Station an, zum Beispiel „${esc((game.stations.find((s) => s.exercise) || { id: 'M1' }).id)}!“. Die zuständige Person schaut zu und setzt ihr Kürzel ins Feld.</li>
        <li><strong>Rätsel:</strong> Die zuständige Person vergleicht den Code mit ihrem Lösungsblatt (Runde, Station, Variante) und setzt ihr Kürzel.</li>
        <li><strong>Abschreiben bringt nichts:</strong> Jede Runde gibt es neue Rätsel, und jede Karte hat eigene Varianten.</li>
      </ul></div>
    `);
  }

  // ---------- Seiten: Spielanleitung für Kinder ----------
  function kidsPages(game) {
    const { cfg } = game;
    const step = (n, t, red) => `<div class="step"><div class="num${red ? ' red-bg' : ''}">${n}</div><div>${t}</div></div>`;
    const sportEx = game.stations.find((s) => s.exercise);
    const p1 = page('kids', `
      ${logoImg(cfg)}
      <div><h1>${esc(cfg.title)}</h1><p class="narrow">Ihr seid die Crew eines Raumschiffs. Aber Achtung: <strong>${game.sab} Saboteure</strong> sind heimlich unter euch. Niemand weiß, wer es ist!</p></div>
      <h2>Deine Rolle</h2>
      <div class="cols">
        <div class="box"><div class="role-label">Crew</div><ul><li>Erledige die Aufgaben auf deiner Karte.</li><li>Male nach jeder Aufgabe ein Feld auf dem Poster aus.</li><li>Finde die Saboteure!</li></ul></div>
        <div class="box"><div class="role-label red-bg">Saboteur</div><ul><li>Tu so, als würdest du Aufgaben machen.</li><li>Friere heimlich Crew-Kinder ein, höchstens ${cfg.freezes} pro Runde.</li><li>Male nie ein Feld aus und lass dich nicht erwischen!</li>${cfg.ghostSabotage ? `<li>Als Geist darfst du ${timesWord(cfg.sabotagePerRound)} pro Runde eine Station blockieren.</li>` : ''}</ul></div>
      </div>
      <h2>Schritt für Schritt</h2>
      <div class="steps">
        ${step(1, 'Zieh einen Rollenzettel. Lies ihn heimlich und steck ihn ein. <strong>Zeig ihn niemandem!</strong>')}
        ${step(2, 'Nimm die Aufgabenkarte mit deiner Nummer und schreib deinen Namen drauf.')}
        ${step(3, `Such dir eine Aufgabe aus, die Reihenfolge ist egal. ${codesOf(cfg.rooms)}.`)}
        ${sportEx ? step(4, `<strong>Bewegung:</strong> Sag vorher Bescheid, zum Beispiel „${esc(sportEx.id)}!“. Mach die Übung. Dann bekommst du ein Kürzel auf deine Karte.`) : ''}
        ${step(sportEx ? 5 : 4, '<strong>Rätsel:</strong> Löse nur <strong>deine Variante</strong>, sie steht auf deiner Karte. Schreib den Code auf die Karte und zeig ihn vor. Stimmt er, bekommst du ein Kürzel.')}
        ${step(sportEx ? 6 : 5, 'Mal ein Feld auf dem Fortschrittsposter aus.')}
        ${step(sportEx ? 7 : 6, 'Weiter zur nächsten Aufgabe. Alle geschafft? Halte die Augen offen und such die Saboteure!')}
      </div>
    `, { grid: true });
    const rules = allRules(cfg);
    const p2 = page('kids2', `
      <h1>Die Regeln</h1>
      <h2>Du wirst eingefroren?</h2>
      <div class="steps">${frozenSteps(cfg).map((t, i) => step(i + 1, t)).join('')}</div>
      ${cfg.ghostSabotage ? `<div class="box"><h3>Saboteure als Geist</h3><p>${sabotageText(cfg)}</p></div>` : ''}
      <h2>Notfall!</h2>
      <div class="steps">
        ${step(1, 'Du findest ein eingefrorenes Kind oder hast einen Verdacht? Ruf einem Mitarbeitenden „Notfall!“ zu.', true)}
        ${step(2, 'Alle kommen in den Stuhlkreis.', true)}
        ${step(3, `${cfg.discussionMinutes} Minuten reden: Wer war wo? Wer hat sich komisch verhalten?`, true)}
        ${step(4, 'Auf „drei“ zeigen alle gleichzeitig auf eine verdächtige Person. Daumen hoch heißt: niemand.', true)}
        ${step(5, 'Wer die meisten Stimmen hat, wird Geist, zeigt seinen Rollenzettel und bekommt ein Geist-Schild.', true)}
      </div>
      <h2>Wer gewinnt?</h2>
      <div class="cols"><div class="box"><h3>Die Crew …</h3><p>… wenn das eingekreiste Ziel-Feld auf dem Poster erreicht ist <strong>oder</strong> alle Saboteure enttarnt sind.</p></div><div class="box"><h3>Die Saboteure …</h3><p>… wenn nur noch so viele Crew-Kinder mitspielen dürfen, wie es Saboteure gibt.</p></div></div>
      <h2>Wichtig</h2>
      <ul>${rules.map((r) => `<li>${esc(r)}</li>`).join('')}<li>Die Rätselblätter bleiben liegen.</li><li>Einfrieren heißt nur antippen und flüstern. Niemand wird geschubst oder festgehalten.</li></ul>
    `);
    return [p1, p2];
  }

  // ---------- Mitarbeiterkarten ----------
  function staffPages(game, refs) {
    const { cfg } = game;
    const cards = cfg.staff.map((s, i) => {
      const st = stationsOfStaff(game, i);
      const sport = st.filter((x) => x.exercise), puz = st.filter((x) => x.puzzle);
      const rooms = roomsOfStaff(game, i);
      const sec = [];
      const before = [];
      if (s.leader) before.push('Ziel-Feld auf dem Poster einkreisen (Tabelle Seite 1)', 'Rollenzettel abzählen, Regeln vorlesen', 'Geist-Schilder und Wäscheklammern bereithalten');
      if (sport.length) before.push(`Schilder ${sport.map((x) => x.id).join(', ')} aufhängen`);
      if (puz.length) before.push(`Stapel ${puz.map((x) => x.id).join(', ')} auslegen: Runde 1 oben`, 'Lösungsblatt und Stift bereithalten');
      if (!st.length) before.push('Uhr bereithalten', 'Wissen, wo alle Räume sind');
      sec.push(['Vor dem Spiel', before]);
      const during = [];
      if (sport.length) during.push(`Bei ${sport.map((x) => x.id).join(', ')} zuschauen, dann Kürzel auf die Karte`);
      if (puz.length) during.push(`Codes von ${puz.map((x) => x.id).join(', ')} prüfen: Runde, Station und Variante auf der Karte, dann Lösungsblatt (ab Seite ${refs.solutions})`, 'Richtig: Kürzel ins Feld. Falsch: zurück zum Rätsel');
      if (cfg.ghostSabotage && st.length) during.push(`Steht ein Saboteur-Geist still vor deiner Station, ist sie blockiert: höchstens ${minWord(cfg.sabotageMinutes)}, dann geht es weiter`);
      if (s.leader) during.push('Ausmalen nur mit Kürzel', cfg.ghostTasks ? 'Geister machen weiter Aufgaben, stimmen aber nicht mehr ab' : 'Geister schauen zu und stimmen nicht mehr ab', 'Rollen nie verraten');
      if (!st.length) during.push(`Runden starten und nach ${cfg.roundMinutes} Minuten beenden`, 'Wo es sich staut, beim Prüfen helfen', 'Mitschreiben, wer wen verdächtigt hat');
      rooms.forEach((rn) => { const room = cfg.rooms.find((r) => r.name === rn); lines(room.rules).forEach((l) => during.push('Achten auf: ' + l)); });
      sec.push(['Während der Runde', during]);
      const notfall = s.leader
        ? ['„Notfallsitzung!“ rufen, alle in den Stuhlkreis', `${cfg.discussionMinutes} Minuten reden lassen, dann auf drei zeigen`, 'Stimmen zählen, Rausgewählte zeigen ihren Zettel', 'Gefundene Eingefrorene und Rausgewählte bekommen ein Geist-Schild mit Wäscheklammer'].concat(cfg.frozenTask ? ['Eis-Rätsel der Gefundenen prüfen (Lösungsblatt): richtig = 1 Bonusfeld'] : [])
        : ['Alle Kinder aus deinem Bereich in den Stuhlkreis schicken', 'Eingefrorene Kinder mitbringen', 'Selbst mitkommen'];
      sec.push(['Bei „Notfall!“', notfall]);
      const between = [];
      if (s.leader) between.push('Rollenzettel einsammeln und neu ziehen lassen', 'Geist-Schilder und Wäscheklammern einsammeln', 'Aufgabenkarten der nächsten Runde austeilen', 'Nächste Posterzeile, Ziel-Feld einkreisen');
      if (puz.length) between.push(`Oberstes Blatt der Stapel ${puz.map((x) => x.id).join(', ')} wegnehmen`);
      if (!between.length) between.push('Beim Austeilen helfen');
      sec.push(['Zwischen den Runden', between]);
      const role = s.leader ? 'Spielleitung' : (st.length ? (puz.length && !sport.length ? 'Rätsel prüfen' : sport.length && !puz.length ? 'Bewegung abzeichnen' : 'Stationen prüfen') : 'Springer');
      return `<div class="half staff">
        <div class="staff-head"><div class="staff-letter">${letter(i)}</div><div class="grow"><h1>${esc(staffName(cfg, i))}</h1><div><strong class="red">${role}</strong>${rooms.length ? ' · ' + rooms.map(esc).join(', ') : ''}${st.length ? ' · Stationen ' + st.map((x) => x.id).join(', ') : ''}</div></div></div>
        <div class="cols">${sec.map(([h, items]) => `<div><h3 class="red">${h}</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
      </div>`;
    });
    const pages = [];
    for (let i = 0; i < cards.length; i += 2) pages.push(page('staff', cards.slice(i, i + 2).join(''), { inCls: 'halves' }));
    return pages;
  }

  // ---------- Lösungsblätter ----------
  function solutionPages(game) {
    const { cfg, VAR } = game;
    const pages = [];
    cfg.staff.forEach((s, i) => {
      const puz = stationsOfStaff(game, i).filter((x) => x.puzzle);
      const showIce = s.leader && cfg.frozenTask;
      if (!puz.length && !showIce) return;
      const vars = VAR.slice(0, cfg.variants).split('');
      const blocks = [];
      if (puz.length) {
        game.rounds.forEach((rd) => {
          blocks.push(`<h2>Runde ${rd.no}</h2><table class="sol"><tr class="red"><th>Station</th>${vars.map((v) => `<th>${v}</th>`).join('')}</tr>${puz.map((st) => `<tr><th>${st.id} ${esc(st.title)}</th>${rd.puzzles[st.id].map((p) => `<td>${p.answer}</td>`).join('')}</tr>`).join('')}</table>`);
        });
      }
      let ice = '';
      if (showIce) {
        ice = `<h2>Eis-Rätsel</h2><table class="sol ice"><tr class="red"><th>Karte</th>${game.rounds.map((rd) => `<th>Runde ${rd.no}</th>`).join('')}</tr>${game.rounds[0].cards.map((c, k) => `<tr><th>${c.nr}</th>${game.rounds.map((rd) => `<td>${rd.ice[k].answer}</td>`).join('')}</tr>`).join('')}</table>`;
      }
      const head = `<h1>Lösungen für ${esc(staffName(cfg, i))}</h1><p><strong>Nicht weitergeben.</strong> Ein Kind zeigt dir seine Karte: Runde, Station und Variante stehen darauf. Stimmt der Code, setzt du dein Kürzel ins Feld. Falsch? Zurück ans Rätsel.</p>`;
      // bei vielen Runden aufteilen
      const perPage = Math.max(1, Math.floor(14 / Math.max(1, puz.length + 2)));
      if (!blocks.length) { pages.push(page('solutions', head + ice)); return; }
      for (let b = 0; b < blocks.length; b += perPage) {
        const last = b + perPage >= blocks.length;
        pages.push(page('solutions', head + blocks.slice(b, b + perPage).join('') + (last && ice && game.kids <= 10 ? ice : '')));
      }
      if (ice && game.kids > 10) pages.push(page('solutions', head + ice));
    });
    return pages;
  }

  // ---------- Poster ----------
  function posterPages(game) {
    const { cfg } = game;
    const boxes = Math.ceil(game.goalFor(game.kids + 3) / 9) * 9;
    const rows = Math.ceil(boxes / 9);
    const per = rows <= 4 ? 3 : 2;
    const pages = [];
    for (let r0 = 1; r0 <= cfg.rounds; r0 += per) {
      const rounds = [];
      for (let r = r0; r < r0 + per && r <= cfg.rounds; r++) rounds.push(r);
      pages.push(page('poster', `
        ${logoImg(cfg)}
        <div class="center"><h1 class="big">Fortschritt</h1><p>Nach jeder abgezeichneten Aufgabe ein Feld ausmalen. <strong>Ziel-Feld erreicht = die Crew gewinnt!</strong></p></div>
        ${rounds.map((r) => `<div class="box"><h2>Runde ${r} <span class="small normal">· Ziel-Feld vorher dick einkreisen</span></h2><div class="pgrid">${Array.from({ length: boxes }, (_, i) => `<div>${i + 1}</div>`).join('')}</div></div>`).join('')}
      `, { grid: true }));
    }
    return pages;
  }

  // ---------- Rollenzettel ----------
  function rolePages(game) {
    const crew = game.kids - game.sab;
    const slips = [];
    for (let i = 0; i < crew; i++) slips.push('<div class="slip"><div class="slip-title">CREW</div><div>Erledige deine Aufgaben und male nach jeder ein Feld auf dem Poster aus. Finde die Saboteure!</div></div>');
    for (let i = 0; i < game.sab; i++) slips.push(`<div class="slip"><div class="slip-title red">SABOTEUR</div><div>Friere heimlich Crew-Mitglieder ein (höchstens ${game.cfg.freezes}). Tu so, als würdest du Aufgaben machen. Lass dich nicht erwischen!</div></div>`);
    const pages = [];
    for (let i = 0; i < slips.length; i += 15) pages.push(page('roles', `<div class="cut-note">Rollenzettel · ${crew} × Crew, ${game.sab} × Saboteur · ausschneiden</div><div class="cutgrid slips">${slips.slice(i, i + 15).join('')}</div>`, { inCls: 'tight' }));
    return pages;
  }

  // ---------- Geist-Schilder ----------
  function icePages(game) {
    const slips = [];
    for (let k = 1; k <= game.kids; k++) slips.push(`<div class="frozen-slip"><div class="frozen-title">GEIST</div><div class="frozen-text">${game.cfg.ghostTasks ? 'Ich spiele still weiter.' : 'Ich schaue still zu.'}</div><div>${game.cfg.ghostTasks ? 'Aufgaben mache ich weiter.<br>' : ''}Reden und abstimmen nicht.</div></div>`);
    const pages = [];
    for (let i = 0; i < slips.length; i += 6) pages.push(page('iceblocks', `<div class="cut-note">Geist-Schilder · mit Wäscheklammer vorne an die Kleidung stecken · für alle Runden · ausschneiden</div><div class="cutgrid frozen">${slips.slice(i, i + 6).join('')}</div>`, { inCls: 'tight' }));
    return pages;
  }

  // ---------- Aufgabenkarten ----------
  function cardPages(game) {
    const { cfg } = game;
    const pages = [];
    const n = Math.min(cfg.tasksPerCard, game.stations.length);
    const perPage = n <= 4 ? (cfg.frozenTask ? 4 : 6) : n <= 6 ? 4 : 2;
    const cols = perPage === 2 ? 1 : 2;
    game.rounds.forEach((rd) => {
      const cards = rd.cards.map((c, k) => {
        const ice = cfg.frozenTask ? `<div class="ice"><div><strong>Eis-Rätsel</strong> (nur wenn du eingefroren bist, zum Lösen beim Warten): ${rd.ice[k].html}</div><div class="codebox">Lösung</div></div>` : '';
        return `<div class="card">
          <div class="card-head"><strong>Runde ${rd.no} · Karte ${c.nr}</strong><span>Name: ____________</span></div>
          ${c.tasks.map((t) => `<div class="task"><div class="tag${t.station.puzzle ? ' red-bg' : ''}">${t.station.id}</div><div class="grow"><strong>${esc(t.station.title)}</strong><div class="small">${esc(t.station.roomName)}${t.variant ? ' · Variante ' + t.variant : ''}</div></div><div class="codebox">${t.variant ? 'Code + Kürzel' : 'Kürzel'}</div></div>`).join('')}
          <div class="small red mt-auto"><strong>Erst abzeichnen lassen, dann ein Feld auf dem Poster ausmalen!</strong></div>
          ${ice}
        </div>`;
      });
      for (let i = 0; i < cards.length; i += perPage) {
        const chunk = cards.slice(i, i + perPage);
        while (chunk.length < perPage) chunk.push('<div class="card empty"></div>');
        pages.push(page('cards', `<div class="cut-note">Aufgabenkarten Runde ${rd.no} · ausschneiden</div><div class="cutgrid" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-template-rows: repeat(${perPage / cols}, minmax(0, 1fr))">${chunk.join('')}</div>`, { inCls: 'tight' }));
      }
    });
    return pages;
  }

  // ---------- Bewegungsstationen ----------
  function sportPages(game) {
    const halves = [];
    game.stations.filter((s) => s.exercise).forEach((s) => {
      halves.push(`<div class="half sign"><div class="sign-head"><div class="tag big">${s.id}</div><h1 class="sign-title">${esc(s.exercise.name)}</h1></div><p class="sign-text">${s.exercise.text}</p><div class="box mt-auto right">Vorher Bescheid sagen. Jemand schaut zu und zeichnet eure Karte ab.</div></div>`);
      if (s.exercise.wendepunkt) halves.push(`<div class="half sign center-all"><h1 class="huge">WENDEPUNKT</h1><p class="sign-text">Hier abklatschen und zurück zu ${s.id}!</p></div>`);
    });
    const pages = [];
    for (let i = 0; i < halves.length; i += 2) pages.push(page('sport', halves.slice(i, i + 2).join(''), { inCls: 'halves full' }));
    return pages;
  }

  // ---------- Rätselblätter ----------
  const INSTR = {
    cipher: 'Jede Zahl steht für einen Buchstaben (A = 1, B = 2 …). Schreibt den Buchstaben unter die Zahl.',
    anagram: 'Die Buchstaben sind durcheinandergeraten. Bringt sie in die richtige Reihenfolge.',
    nav: 'Startet im schwarzen START-Feld und schreibt den Buchstaben auf. Pfeil = Richtung, Zahl = so viele Felder weiter. Beim Feld mit ● seid ihr am Ziel.',
    chain: 'Der Bordcomputer ist kaputt! Rechnet von oben nach unten, ohne Taschenrechner.',
    mirror: 'Diese Nachrichten kamen verkehrt herum an. Tipp: Blatt gegen das Licht halten und von hinten lesen!'
  };
  function puzzlePages(game) {
    const { cfg, VAR } = game;
    const pages = [];
    const abc = '<div class="abc">' + Array.from({ length: 26 }, (_, i) => `<div><b>${String.fromCharCode(65 + i)}</b>${i + 1}</div>`).join('') + '</div>';
    game.rounds.forEach((rd) => {
      game.stations.filter((s) => s.puzzle).forEach((s) => {
        const v = rd.puzzles[s.id];
        const cols = v.length === 1 ? 1 : 2;
        const rows = Math.ceil(v.length / cols);
        pages.push(page('puzzle', `
          <div class="sign-head"><div class="tag big red-bg">${s.id}</div><h1 class="sign-title grow">${esc(s.title)}</h1><div class="round-badge"><small>RUNDE</small>${rd.no}</div></div>
          <p class="instr">${INSTR[s.puzzle]} Löst nur <strong>eure Variante</strong> (steht auf eurer Karte).</p>
          ${s.puzzle === 'cipher' ? abc : ''}
          <div class="vgrid" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr))">${v.map((p, i) => `<div class="box variant"><h2>Variante ${VAR[i]}</h2><div class="vbody">${p.html}</div></div>`).join('')}</div>
          <div class="small center">Code auf eure Karte schreiben und vorzeigen. Blatt bitte liegen lassen!</div>
        `));
      });
    });
    return pages;
  }

  window.renderGame = function (game, opts = {}) {
    // Seitenzahlen werden erst nach dem automatischen Umbruch eingesetzt
    const refs = { material: '{{ref:material}}', rules: '{{ref:rules}}', kids: '{{ref:kids}}', kids2: '{{ref:kids2}}', staff: '{{ref:staff}}', solutions: '{{ref:solutions}}' };
    const list = [];
    list.push(...coverPage(game, refs, opts));
    list.push(materialPage(game, refs, '{{ref:total}}'));
    list.push(rulesPage(game));
    list.push(...kidsPages(game));
    list.push(...staffPages(game, refs));
    list.push(...solutionPages(game));
    list.push(...posterPages(game));
    list.push(...rolePages(game));
    list.push(...icePages(game));
    list.push(...cardPages(game));
    list.push(...sportPages(game));
    list.push(...puzzlePages(game));
    return list;
  };
})();
