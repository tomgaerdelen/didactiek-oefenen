/* Didactiek Oefenplatform – generieke motor. Inhoud staat in /courses/<id>/ */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const DAY = 864e5, INTERVALS = [0, 1, 3, 7, 14, 30];
const app = $('#app');
let C = null, S = null, K = '', IDX = null, tick = null;

/* ---------- laden & opslaan ---------- */
function loadCourse(id) {
  if (C && C.id === id) return true;
  const c = (window.COURSES || {})[id];
  if (!c || !c.chapters || !c.chapters.length) return false;
  C = c; C.chapters.sort((a, b) => a.n - b.n);
  IDX = { q: {}, card: {}, case: {}, ch: {} };
  C.chapters.forEach(ch => {
    IDX.ch[ch.n] = ch;
    (ch.lesson || []).forEach(s => { if (s.check) { s.check.ch = ch.n; s.check.src = 'les'; IDX.q[s.check.id] = s.check; } });
    (ch.questions || []).forEach(q => { q.ch = ch.n; IDX.q[q.id] = q; });
    (ch.cards || []).forEach(c => { c.ch = ch.n; IDX.card[c.id] = c; });
    (ch.cases || []).forEach(cs => {
      cs.ch = ch.n; IDX.case[cs.id] = cs;
      (cs.qs || []).forEach(q => { q.ch = ch.n; q.caseId = cs.id; q.scenario = cs.scenario; q.src = 'case'; IDX.q[q.id] = q; });
    });
  });
  K = 'didactiek:' + id;
  try { S = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { S = {}; }
  for (const k of ['lessons', 'cards', 'q', 'cases', 'open']) S[k] = S[k] || {};
  S.tests = S.tests || [];
  return true;
}
const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { } };
const allQ = () => Object.values(IDX.q);
const chQ = n => allQ().filter(q => q.ch === n);
const chCards = n => Object.values(IDX.card).filter(c => c.ch === n);
const chCases = n => Object.values(IDX.case).filter(c => c.ch === n);
const chLabel = n => (IDX.ch[n].short || ('H' + n));
const base = () => '#/' + C.id;

function rec(id, ok) {
  const r = S.q[id] || { n: 0, ok: 0, streak: 0 };
  r.n++; if (ok) r.ok++; r.last = !!ok; r.streak = ok ? r.streak + 1 : 0; r.t = Date.now();
  S.q[id] = r; save();
}
const mastered = id => !!(S.q[id] && S.q[id].last === true);
const wrongIds = () => allQ().filter(q => S.q[q.id] && S.q[q.id].last === false).map(q => q.id);
const known = c => (S.cards[c.id] || {}).box >= 2;
const dueCard = c => { const s = S.cards[c.id]; return !s || s.due <= Date.now(); };

function stats(n) {
  const qs = chQ(n), cs = chCards(n), cases = chCases(n), les = !(IDX.ch[n].lesson || []).length || !!(S.lessons[n] && S.lessons[n].done);
  const qm = qs.filter(q => mastered(q.id)).length, ck = cs.filter(known).length, cd = cases.filter(c => S.cases[c.id] && S.cases[c.id].done).length;
  const qf = qs.length ? qm / qs.length : 1, cf = cs.length ? ck / cs.length : 1;
  const best = Math.max(0, ...S.tests.filter(t => t.scope && t.scope.length === 1 && t.scope[0] === n).map(t => t.pct));
  return { les, qm, qn: qs.length, ck, cn: cs.length, cd, cases: cases.length, qf, cf, best, pct: Math.round(100 * (0.2 * (les ? 1 : 0) + 0.45 * qf + 0.35 * cf)) };
}
function nextStep() {
  for (const ch of C.chapters) {
    const s = stats(ch.n), n = ch.n;
    if (!s.les && (ch.lesson || []).length) return { n, k: 'les', t: `Lees hoofdstuk ${n}: ${ch.title}`, h: `${base()}/les/${n}/0` };
    if (s.cn && s.cf < .8) return { n, k: 'kaarten', t: `Flashcards hoofdstuk ${n}`, h: `${base()}/kaarten/${n}` };
    if (s.qn && s.qf < .7) return { n, k: 'oefen', t: `Oefenvragen hoofdstuk ${n}`, h: `${base()}/oefen/${n}` };
    if (s.cases && s.cd < s.cases) { const c = chCases(n).find(c => !(S.cases[c.id] && S.cases[c.id].done)); return { n, k: 'case', t: `Casus: ${c.title}`, h: `${base()}/case/${c.id}` }; }
    if (s.best < 70 && s.qn >= 6) return { n, k: 'toets', t: `Hoofdstuktoets ${n}`, h: `${base()}/toets/${n}` };
  }
  return { k: 'sim', t: 'Doe een examensimulatie', h: `${base()}/toets` };
}

/* ---------- vragen: beoordelen ---------- */
function grade(q, a) {
  if (a == null) return { ok: false, score: 0 };
  if (q.type === 'mc') return { ok: a === q.a, score: a === q.a ? 1 : 0 };
  if (q.type === 'multi') {
    const cor = new Set(q.a); let good = 0, bad = 0; a.forEach(i => cor.has(i) ? good++ : bad++);
    return { ok: good === cor.size && bad === 0, score: Math.max(0, (good - bad) / cor.size) };
  }
  if (q.type === 'classify') { let g = 0; q.items.forEach((it, i) => { if (a[i] === it[1]) g++; }); return { ok: g === q.items.length, score: g / q.items.length }; }
  if (q.type === 'order') { let g = 0; a.forEach((v, i) => { if (v === i) g++; }); return { ok: g === a.length, score: g / a.length }; }
  return { ok: false, score: 0 };
}
function isAnswered(q, a) {
  if (q.type === 'mc') return a != null;
  if (q.type === 'multi') return Array.isArray(a) && a.length > 0;
  if (q.type === 'classify') return Array.isArray(a) && a.every(v => v != null);
  return true;
}
const hint = q => ({ mc: 'Kies één antwoord.', multi: 'Meerdere antwoorden zijn juist. Kies er alle juiste.', classify: 'Deel elk onderdeel in bij de juiste categorie.', order: 'Zet in de juiste volgorde met de pijltjes.' }[q.type]);

/* ---------- vragen: tekenen ---------- */
function renderQ(host, q, o = {}) {
  const st = { ans: o.ans ?? null, locked: !!o.locked };
  const perm = (q.type === 'mc' || q.type === 'multi') ? shuffle(q.opts.map((_, i) => i)) : null;
  if (q.type === 'order' && !st.ans) {
    let p; do { p = shuffle(q.items.map((_, i) => i)); } while (q.items.length > 1 && p.every((v, i) => v === i)); st.ans = p;
  }
  if (q.type === 'classify' && !st.ans) st.ans = q.items.map(() => null);
  host.innerHTML = `<div class="qtext">${q.q}</div><div class="muted sub" style="font-size:.85rem;margin:-.4rem 0 .4rem">${hint(q)}</div><div class="qin"></div><div class="qfb"></div>`;
  const inp = $('.qin', host), fb = $('.qfb', host);
  const showFb = () => { fb.innerHTML = fbHTML(q, st.ans); };
  const changed = () => o.onChange && o.onChange(st.ans);

  function draw() {
    const L = st.locked && (o.showFb !== false);
    if (q.type === 'mc' || q.type === 'multi') {
      const multi = q.type === 'multi', cor = multi ? q.a : [q.a];
      inp.innerHTML = perm.map(i => {
        const sel = multi ? (st.ans || []).includes(i) : st.ans === i;
        let cls = sel ? 'sel' : '';
        if (L) { if (cor.includes(i)) cls = sel ? 'correct' : 'missed'; else if (sel) cls = 'wrong'; else cls = ''; }
        return `<button type="button" class="opt ${multi ? 'multi' : ''} ${cls}" data-i="${i}" ${st.locked ? 'disabled' : ''}><span class="mark"></span><span>${q.opts[i]}</span></button>`;
      }).join('');
      $$('.opt', inp).forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (multi) { const s = new Set(st.ans || []); s.has(i) ? s.delete(i) : s.add(i); st.ans = [...s]; } else st.ans = i;
        draw(); changed();
      });
    } else if (q.type === 'classify') {
      inp.innerHTML = q.items.map((it, i) => {
        const a = st.ans[i]; let cls = '', why = '';
        if (L) { cls = a === it[1] ? 'correct' : 'wrong'; why = `<div class="cwhy">${a === it[1] ? '✔' : '✘ Juist: <b>' + q.cats[it[1]] + '</b>.'} ${it[2] || ''}</div>`; }
        return `<div class="crow ${cls}"><span class="ctext">${it[0]}</span><select data-i="${i}" ${st.locked ? 'disabled' : ''}><option value="">— kies —</option>${q.cats.map((c, j) => `<option value="${j}" ${a === j ? 'selected' : ''}>${c}</option>`).join('')}</select>${why}</div>`;
      }).join('');
      $$('select', inp).forEach(s => s.onchange = () => { st.ans[+s.dataset.i] = s.value === '' ? null : +s.value; changed(); });
    } else if (q.type === 'order') {
      inp.innerHTML = st.ans.map((v, pos) => {
        const cls = L ? (v === pos ? 'correct' : 'wrong') : '';
        return `<div class="orow ${cls}"><span class="n">${pos + 1}.</span><span class="tx">${q.items[v]}</span>${st.locked ? '' : `<button class="btn sm" data-m="${pos}" data-d="-1" ${pos === 0 ? 'disabled' : ''} aria-label="omhoog">↑</button><button class="btn sm" data-m="${pos}" data-d="1" ${pos === st.ans.length - 1 ? 'disabled' : ''} aria-label="omlaag">↓</button>`}</div>`;
      }).join('');
      $$('button[data-m]', inp).forEach(b => b.onclick = () => {
        const p = +b.dataset.m, d = +b.dataset.d; [st.ans[p], st.ans[p + d]] = [st.ans[p + d], st.ans[p]]; draw(); changed();
      });
    }
  }
  draw(); if (st.locked && o.showFb !== false) showFb();
  return {
    st, getAns: () => st.ans, answered: () => isAnswered(q, st.ans),
    lock(show = true) { st.locked = true; draw(); if (show) showFb(); },
  };
}
function fbHTML(q, a) {
  const g = grade(q, a);
  const cls = g.ok ? 'ok' : (g.score > 0 ? 'part' : 'bad');
  const head = g.ok ? '✅ Juist!' : (a == null ? '⚠️ Geen antwoord' : g.score > 0 ? `🟡 Gedeeltelijk juist (${Math.round(g.score * 100)}%)` : '❌ Niet juist');
  let h = '';
  const why = q.why || [];
  if (q.type === 'mc') {
    if (!g.ok && a != null) h += `<p><b>Jouw antwoord:</b> ${q.opts[a]}${why[a] ? `<br>→ ${why[a]}` : ''}</p>`;
    h += `<p><b>Juiste antwoord:</b> ${q.opts[q.a]}${why[q.a] ? ` — ${why[q.a]}` : ''}</p>`;
    const oth = q.opts.map((o, i) => (i !== q.a && i !== a && why[i]) ? `<li>${o}<br>→ ${why[i]}</li>` : '').join('');
    if (oth) h += `<details><summary>Waarom de andere opties niet kloppen</summary><ul>${oth}</ul></details>`;
  } else if (q.type === 'multi') {
    const sel = a || [];
    h += '<ul>' + q.opts.map((o, i) => {
      const isC = q.a.includes(i), isS = sel.includes(i);
      const ic = isC && isS ? '✅ juist gekozen' : isC ? '⚪ had je moeten kiezen' : isS ? '❌ foutief gekozen' : '— terecht niet gekozen';
      return `<li><b>${ic}:</b> ${o}${why[i] ? `<br>→ ${why[i]}` : ''}</li>`;
    }).join('') + '</ul>';
  } else if (q.type === 'order') {
    h += '<p><b>Juiste volgorde:</b></p><ol>' + q.items.map(i => `<li>${i}</li>`).join('') + '</ol>';
  }
  if (q.expl) h += `<p>💡 ${q.expl}</p>`;
  if (q.ref) h += `<p class="ref">📖 Zie cursus ${q.ref}</p>`;
  return `<div class="fb ${cls}"><div class="h">${head}</div>${h}</div>`;
}

/* ---------- sessie: oefenen / cases ---------- */
function crumbs(parts) { return `<div class="crumbs">${parts.map(p => p[1] ? `<a href="${p[1]}">${p[0]}</a>` : p[0]).join(' › ')}</div>`; }

function runPractice(cfg) {
  let queue = cfg.items.map(i => ({ ...i })), total = queue.length, step = 0;
  const retried = new Set(), results = [];
  function show() {
    if (!queue.length) return finish();
    const it = queue[0], q = it.q;
    app.innerHTML = `${crumbs(cfg.crumbs)}<h1>${cfg.title}</h1>
      <div class="row"><div class="bar sp"><i style="width:${Math.round(100 * step / total)}%"></i></div><span class="sub" style="margin:0">${step} / ${total}</span></div>
      <div class="card" style="margin-top:1rem">
        ${(it.scenario || (q && q.scenario)) ? `<div class="scen">${it.scenario || q.scenario}</div>` : ''}
        ${q && q.ch != null && cfg.showChap ? `<span class="pill">${IDX.ch[q.ch].title}</span>` : ''}
        <div id="qh"></div>
        <div class="row" style="margin-top:1rem"><button class="btn pri" id="go" ${it.open ? '' : 'disabled'}>${it.open ? 'Toon voorbeeldantwoord' : 'Controleer'}</button></div>
      </div>`;
    const go = $('#go'), host = $('#qh');
    if (it.open) return showOpen(it, host, go);
    let checked = false;
    const R = renderQ(host, q, { onChange: () => { go.disabled = !R.answered(); } });
    go.onclick = () => {
      if (checked) { queue.shift(); step = Math.min(step + 1, total); return show(); }
      checked = true; R.lock(true);
      const ok = grade(q, R.getAns()).ok; rec(q.id, ok);
      if (!retried.has(q.id)) results.push({ q, ok, score: grade(q, R.getAns()).score });
      if (!ok && cfg.requeue && !retried.has(q.id)) { retried.add(q.id); queue.push({ ...it }); }
      go.textContent = queue.length > 1 ? 'Volgende →' : 'Afronden'; go.disabled = false; go.focus();
    };
  }
  function showOpen(it, host, go) {
    const o = it.open, key = cfg.caseId || o.id;
    host.innerHTML = `<div class="qtext">${o.prompt}</div><p class="sub" style="font-size:.85rem">Schrijf eerst zelf een antwoord (retrieval!). Vergelijk daarna met het voorbeeld.</p><textarea id="ta" placeholder="Typ hier je antwoord…">${esc(S.open[key] || '')}</textarea><div id="rev"></div>`;
    $('#ta').oninput = e => { S.open[key] = e.target.value; save(); };
    let shown = false;
    go.onclick = () => {
      if (shown) { queue.shift(); step++; return show(); }
      shown = true; go.textContent = 'Afronden';
      $('#rev').innerHTML = `<div class="model"><b>Voorbeeldantwoord</b><br>${o.model}</div><p><b>Zelfbeoordeling</b> — vink aan wat in jouw antwoord zat:</p>` +
        o.criteria.map((c, i) => `<label class="crit"><input type="checkbox" data-c="${i}"><span>${c}</span></label>`).join('') +
        (o.ref ? `<p class="ref sub">📖 ${o.ref}</p>` : '');
      $$('input[data-c]').forEach(cb => cb.onchange = () => { const n = $$('input[data-c]:checked').length; it._score = n / o.criteria.length; });
      it._score = 0;
    };
    it._finish = () => results.push({ open: true, ok: (it._score || 0) >= .7, score: it._score || 0 });
    const old = go.onclick; go.onclick = () => { if (shown) it._finish(); old(); };
  }
  function finish() {
    const qs = results.filter(r => !r.open), op = results.find(r => r.open);
    const ok = qs.filter(r => r.ok).length, pct = qs.length ? Math.round(100 * ok / qs.length) : 0;
    if (cfg.onFinish) cfg.onFinish({ ok, n: qs.length, pct, open: op });
    const wrong = qs.filter(r => !r.ok);
    app.innerHTML = `${crumbs(cfg.crumbs)}<h1>${cfg.title} — klaar</h1>
      <div class="card"><div class="stat"><div><b>${ok} / ${qs.length}</b><span>meteen juist</span></div>
      <div><b>${pct}%</b><span>score eerste poging</span></div>${op ? `<div><b>${Math.round(op.score * 100)}%</b><span>open vraag (zelfbeoordeling)</span></div>` : ''}</div>
      <p>${pct >= 80 ? '🎉 Sterk! Plan deze stof later opnieuw in (gespreid herhalen).' : pct >= 50 ? '👍 Goed op weg. De foute vragen komen automatisch terug in "Mijn fouten".' : '💪 Dat wordt beter na herhaling: lees de uitleg bij de foute vragen en probeer opnieuw.'}</p>
      ${wrong.length ? `<h3>Dit ging mis</h3><ul>${wrong.map(r => `<li>${r.q.q.replace(/<[^>]+>/g, '').slice(0, 140)}…</li>`).join('')}</ul>` : ''}
      <div class="row"><a class="btn pri" href="${cfg.again || location.hash}" onclick="setTimeout(()=>location.reload(),0)">Opnieuw</a><a class="btn" href="${cfg.back}">Terug</a></div></div>`;
  }
  show();
}

/* ---------- views ---------- */
function setNav() {
  const nav = $('#nav'); if (!C || !location.hash.startsWith('#/' + C.id)) { nav.innerHTML = ''; return; }
  const b = base(), cur = location.hash;
  const L = [['Start', b], ['Leerpad', b + '/pad'], ['Flashcards', b + '/kaarten'], ['Oefenen', b + '/oefen'], ['Cases', b + '/cases'], ['Toets', b + '/toets'], ['Begrippen', b + '/begrippen']];
  nav.innerHTML = L.map(([t, h]) => `<a href="${h}" class="${(h === b ? cur === b : cur.startsWith(h)) ? 'on' : ''}">${t}</a>`).join('');
}

function home() {
  C = null;
  app.innerHTML = `<h1>🎓 Didactiek Oefenplatform</h1><p class="sub">Leer actief, herhaal gespreid, test jezelf. Gebaseerd op de cursus <i>Algemene Didactische Competenties</i>.</p>
  <div class="grid">${window.COURSE_LIST.map(c => `<a class="tile ${c.ready ? '' : 'off'}" href="#/${c.id}"><div class="em">${c.icon}</div><b>${c.title}</b><span class="s">${c.sub}</span><br>${c.ready ? '<span class="pill ok">beschikbaar</span>' : '<span class="pill warn">binnenkort</span>'}</a>`).join('')}</div>
  <div class="card" style="margin-top:1.2rem"><b>Hoe werkt het?</b><ol><li><b>Leerpad</b>: per hoofdstuk lezen → flashcards → oefenen → cases → hoofdstuktoets.</li><li><b>Fout?</b> Je krijgt altijd uitleg waaróm, en foute vragen komen terug.</li><li><b>Voortgang</b> blijft bewaard in je browser (op dit toestel).</li></ol></div>`;
}

function dash() {
  const ns = nextStep(), all = C.chapters.map(c => stats(c.n)), overall = Math.round(all.reduce((a, s) => a + s.pct, 0) / all.length);
  const due = Object.values(IDX.card).filter(dueCard).length, wr = wrongIds().length;
  const tq = allQ().length, dq = allQ().filter(q => S.q[q.id]).length;
  app.innerHTML = `<h1>${C.title}</h1><p class="sub">${C.sub}</p>
  <div class="card" style="border-color:var(--pri)"><span class="pill">Volgende stap</span><h2 style="margin:.3rem 0">${ns.t}</h2><a class="btn pri" href="${ns.h}">Ga verder →</a></div>
  <div class="stat"><div><b>${overall}%</b><span>totale beheersing</span></div><div><b>${due}</b><span>flashcards te herhalen</span></div><div><b>${dq}/${tq}</b><span>vragen geprobeerd</span></div><div><b>${wr}</b><span>vragen om te herstellen</span></div></div>
  <div class="grid" style="margin-top:1rem">
   <a class="tile" href="${base()}/pad"><div class="em">🗺️</div><b>Leerpad</b><span class="s">Stap voor stap door de cursus</span></a>
   <a class="tile" href="${base()}/kaarten"><div class="em">🃏</div><b>Flashcards</b><span class="s">Gespreide herhaling (Leitner)</span></a>
   <a class="tile" href="${base()}/oefen"><div class="em">✏️</div><b>Oefenen</b><span class="s">Vragen met uitleg bij elke fout</span></a>
   <a class="tile" href="${base()}/cases"><div class="em">🧩</div><b>Cases toepassen</b><span class="s">Lessituaties analyseren</span></a>
   <a class="tile" href="${base()}/toets"><div class="em">📝</div><b>Toets / examensimulatie</b><span class="s">Gemengd, met nabespreking</span></a>
   <a class="tile" href="${base()}/oefen/fouten"><div class="em">🔁</div><b>Mijn fouten</b><span class="s">${wr} vragen om opnieuw te doen</span></a>
  </div>
  <details class="card" style="margin-top:1.2rem"><summary><b>Voortgang beheren</b> (back-up, ander toestel, reset)</summary>
   <p class="sub">Kopieer deze code om je voortgang naar een ander toestel te verhuizen, of plak een code om te importeren.</p>
   <textarea id="bk" style="min-height:70px"></textarea>
   <div class="row" style="margin-top:.5rem"><button class="btn sm" id="ex">Exporteer</button><button class="btn sm" id="im">Importeer</button><span class="sp"></span><button class="btn sm" id="rs">Alles wissen</button></div></details>`;
  $('#ex').onclick = () => { $('#bk').value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('#bk').select(); };
  $('#im').onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#bk').value.trim())))); S = o; save(); loadCourse2(); alert('Voortgang geïmporteerd.'); route(); } catch (e) { alert('Ongeldige code.'); } };
  $('#rs').onclick = () => { if (confirm('Echt alle voortgang wissen?')) { localStorage.removeItem(K); const id = C.id; C = null; loadCourse(id); route(); } };
}
function loadCourse2() { for (const k of ['lessons', 'cards', 'q', 'cases', 'open']) S[k] = S[k] || {}; S.tests = S.tests || []; }

function pad() {
  const ns = nextStep(); let h = `${crumbs([['Start', base()], ['Leerpad']])}<h1>🗺️ Leerpad</h1><p class="sub">Volg de stappen per hoofdstuk. Eerst lezen, dan actief ophalen (flashcards & vragen), dan toepassen (cases) en afsluiten met een toets. Je mag overal vrij springen.</p>`;
  C.chapters.forEach(ch => {
    const s = stats(ch.n), n = ch.n, isNext = k => ns.n === n && ns.k === k;
    const st = (k, href, t, sm, done) => `<a class="step ${done ? 'done' : ''} ${isNext(k) ? 'next' : ''}" href="${href}"><b>${done ? '✅ ' : ''}${t}</b><small>${sm}</small></a>`;
    h += `<div class="card chap"><h2><span class="ring" style="--p:${s.pct}"><i>${s.pct}%</i></span><span>${ch.n === 7 ? '' : 'Hoofdstuk ' + n + ': '}${ch.title}</span></h2>
    ${ch.goals ? `<ul class="goals">${ch.goals.map(g => `<li>${g}</li>`).join('')}</ul>` : ''}
    <div class="steps">
    ${(ch.lesson || []).length ? st('les', `${base()}/les/${n}/0`, '1 · Lees', `${ch.lesson.length} onderdelen`, s.les) : ''}
    ${s.cn ? st('kaarten', `${base()}/kaarten/${n}`, '2 · Flashcards', `${s.ck}/${s.cn} gekend`, s.cf >= .8) : ''}
    ${s.qn ? st('oefen', `${base()}/oefen/${n}`, '3 · Oefenen', `${s.qm}/${s.qn} beheerst`, s.qf >= .7) : ''}
    ${s.cases ? st('case', `${base()}/cases#h${n}`, '4 · Cases', `${s.cd}/${s.cases} gedaan`, s.cd >= s.cases) : ''}
    ${s.qn >= 6 ? st('toets', `${base()}/toets/${n}`, '5 · Hoofdstuktoets', s.best ? `beste: ${s.best}%` : 'nog niet gedaan', s.best >= 70) : ''}
    </div></div>`;
  });
  h += `<div class="card"><h2>🏁 Eindfase</h2><p>Doe een gemengde examensimulatie: door elkaar (interleaved) en zonder hulp, met nabespreking achteraf.</p><a class="btn pri" href="${base()}/toets">Examensimulatie starten</a></div>`;
  app.innerHTML = h;
}

/* --- les --- */
function lesson(n, i) {
  const ch = IDX.ch[n]; if (!ch) return pad();
  const L = ch.lesson, s = L[i] || L[0]; i = L.indexOf(s);
  S.lessons[n] = S.lessons[n] || {}; S.lessons[n].pos = i; save();
  const last = i === L.length - 1;
  app.innerHTML = `${crumbs([['Start', base()], ['Leerpad', base() + '/pad'], ['H' + n + ' · ' + ch.title]])}
  <div class="dots">${L.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div>
  <div class="card lesson"><span class="pill">${i + 1} / ${L.length}</span><h1 style="margin-top:.4rem">${s.title}</h1>${s.html}
    ${s.check ? `<div class="checkbox"><div class="lbl">🧠 Even checken (ophalen!)</div><div id="ck"></div><div class="row" style="margin-top:.8rem"><button class="btn pri sm" id="ckb" disabled>Controleer</button></div></div>` : ''}</div>
  <div class="row"><button class="btn" id="pv" ${i === 0 ? 'disabled' : ''}>← Vorige</button><span class="sp"></span>${last ? `<button class="btn pri" id="fin">Hoofdstuk afronden ✓</button>` : `<button class="btn pri" id="nx">Volgende →</button>`}</div>`;
  if (s.check) {
    const R = renderQ($('#ck'), s.check, { onChange: () => { $('#ckb').disabled = !R.answered(); } });
    $('#ckb').onclick = e => { if (e.target.disabled) return; R.lock(true); rec(s.check.id, grade(s.check, R.getAns()).ok); e.target.disabled = true; };
  }
  $('#pv').onclick = () => location.hash = `${base()}/les/${n}/${i - 1}`;
  if ($('#nx')) $('#nx').onclick = () => location.hash = `${base()}/les/${n}/${i + 1}`;
  if ($('#fin')) $('#fin').onclick = () => { S.lessons[n].done = true; save(); app.innerHTML = `<div class="card"><h1>🎉 Hoofdstuk ${n} gelezen!</h1><p>Nu komt het belangrijkste deel: <b>actief ophalen</b>. Pak de flashcards en doe daarna de oefenvragen — liefst na een pauze, zodat je echt moet terughalen.</p><div class="row"><a class="btn pri" href="${base()}/kaarten/${n}">🃏 Flashcards</a><a class="btn" href="${base()}/oefen/${n}">✏️ Oefenvragen</a><a class="btn" href="${base()}/pad">🗺️ Leerpad</a></div></div>`; };
}

/* --- flashcards --- */
function cardsLanding() {
  const due = Object.values(IDX.card).filter(dueCard).length;
  app.innerHTML = `${crumbs([['Start', base()], ['Flashcards']])}<h1>🃏 Flashcards</h1><p class="sub">Gespreide herhaling (Leitner): wat je kent, komt later terug; wat je niet kent, snel opnieuw. Probeer het antwoord eerst <b>uit je hoofd</b> te geven voor je omdraait.</p>
  <div class="card"><b>${due}</b> kaarten zijn nu aan de beurt. <div class="row" style="margin-top:.6rem"><a class="btn pri" href="${base()}/kaarten/due">Alle aan de beurt</a><a class="btn" href="${base()}/kaarten/all/alles">Alle kaarten (door elkaar)</a></div></div>
  <div class="grid">${C.chapters.filter(c => (c.cards || []).length).map(c => { const cs = chCards(c.n), d = cs.filter(dueCard).length; return `<a class="tile" href="${base()}/kaarten/${c.n}"><div class="em">${c.icon || '📘'}</div><b>${c.n === 7 ? '' : 'H' + c.n + ' · '}${c.title}</b><span class="s">${cs.length} kaarten · ${cs.filter(known).length} gekend</span><br><span class="pill ${d ? 'warn' : 'ok'}">${d} aan de beurt</span></a>`; }).join('')}</div>`;
}
function cards(sel, mode) {
  let pool = Object.values(IDX.card);
  if (/^\d+$/.test(sel)) pool = pool.filter(c => c.ch === +sel);
  const all = mode === 'alles' || sel === 'all';
  let q = shuffle(all ? pool : pool.filter(dueCard)).slice(0, 30).map(c => c.id);
  if (!q.length) { app.innerHTML = `${crumbs([['Start', base()], ['Flashcards', base() + '/kaarten']])}<div class="card"><h1>✅ Alles bijgewerkt</h1><p>Geen kaarten die nu aan de beurt zijn. Kom later terug — gespreid herhalen werkt het best!</p><div class="row"><a class="btn pri" href="${base()}/kaarten/${sel}/alles">Toch alles oefenen</a><a class="btn" href="${base()}/kaarten">Terug</a></div></div>`; return; }
  const total = q.length; let done = 0, flipped = false; const again = new Set(); const tally = [0, 0, 0];
  const onKey = e => { if (!$('#fc')) { document.removeEventListener('keydown', onKey); return; } if (e.code === 'Space') { e.preventDefault(); flip(); } else if (flipped && '123'.includes(e.key)) grade_(+e.key - 1); };
  document.addEventListener('keydown', onKey);
  function flip() { flipped = true; $('#fc').classList.toggle('flip'); $('#gr').style.visibility = 'visible'; }
  function show() {
    if (!q.length) return end();
    const c = IDX.card[q[0]]; flipped = false;
    app.innerHTML = `${crumbs([['Start', base()], ['Flashcards', base() + '/kaarten'], [/^\d+$/.test(sel) ? 'H' + sel : 'Mix']])}
    <div class="row"><div class="bar sp"><i style="width:${Math.round(100 * done / total)}%"></i></div><span class="sub" style="margin:0">${done} / ${total}</span></div>
    <div class="fc" id="fc"><div class="in" id="fci"><div class="face front"><small>${chLabel(c.ch)} · vraag</small><div>${c.f}</div></div><div class="face back"><small>antwoord</small><div>${c.b}</div></div></div></div>
    <div class="grades" id="gr" style="visibility:hidden"><button class="btn" data-g="0">😕 Niet gekend</button><button class="btn" data-g="1">🤔 Twijfel</button><button class="btn pri" data-g="2">😀 Gekend</button></div>
    <div class="kbd">Spatie = omdraaien · 1 / 2 / 3 = beoordelen</div>`;
    $('#fci').onclick = () => { if (!flipped) flip(); else { $('#fc').classList.toggle('flip'); } };
    $$('#gr .btn').forEach(b => b.onclick = () => grade_(+b.dataset.g));
  }
  function grade_(g) {
    const id = q.shift(), s = S.cards[id] || { box: 0 };
    tally[g]++;
    if (g === 2) s.box = Math.min(s.box + 1, 5); else if (g === 0) s.box = 0;
    s.due = Date.now() + (g === 0 ? 0 : g === 1 ? Math.max(1, INTERVALS[s.box]) * DAY / 2 : INTERVALS[s.box] * DAY);
    S.cards[id] = s; save();
    if (g === 0 && !again.has(id)) { again.add(id); q.push(id); } else done++;
    show();
  }
  function end() {
    document.removeEventListener('keydown', onKey);
    app.innerHTML = `${crumbs([['Start', base()], ['Flashcards', base() + '/kaarten']])}<div class="card"><h1>🎉 Sessie klaar</h1><div class="stat"><div><b>${tally[2]}</b><span>gekend</span></div><div><b>${tally[1]}</b><span>twijfel</span></div><div><b>${tally[0]}</b><span>niet gekend</span></div></div><p>Tip: doe nu een korte oefenreeks over dezelfde stof — dat is <i>interleaving</i> met een ander oefentype.</p><div class="row"><a class="btn pri" href="${/^\d+$/.test(sel) ? base() + '/oefen/' + sel : base() + '/oefen'}">✏️ Oefenvragen</a><a class="btn" href="${base()}/kaarten">Terug</a></div></div>`;
  }
  show();
}

/* --- oefenen --- */
function practiceLanding() {
  const wr = wrongIds().length;
  app.innerHTML = `${crumbs([['Start', base()], ['Oefenen']])}<h1>✏️ Oefenen</h1><p class="sub">Vragen in 4 vormen (meerkeuze, meerdere juist, indelen, ordenen). Na elke vraag krijg je uitleg — ook waarom andere antwoorden niet kloppen. Foute vragen komen in dezelfde sessie nog één keer terug.</p>
  <div class="grid"><a class="tile" href="${base()}/oefen/all"><div class="em">🔀</div><b>Gemengd (interleaved)</b><span class="s">12 vragen uit alle hoofdstukken</span></a><a class="tile" href="${base()}/oefen/fouten"><div class="em">🔁</div><b>Mijn fouten</b><span class="s">${wr} vragen die je nog niet beheerst</span></a>
  ${C.chapters.filter(c => chQ(c.n).length).map(c => { const s = stats(c.n); return `<a class="tile" href="${base()}/oefen/${c.n}"><div class="em">${c.icon || '📘'}</div><b>${c.n === 7 ? '' : 'H' + c.n + ' · '}${c.title}</b><span class="s">${s.qm}/${s.qn} beheerst</span><div class="bar" style="margin-top:.4rem"><i style="width:${Math.round(100 * s.qf)}%"></i></div></a>`; }).join('')}</div>`;
}
function practice(sel) {
  let pool, title, size = 10;
  if (sel === 'fouten') { pool = wrongIds().map(id => IDX.q[id]); title = 'Mijn fouten'; size = 15; if (!pool.length) { app.innerHTML = `${crumbs([['Start', base()], ['Oefenen', base() + '/oefen']])}<div class="card"><h1>🎉 Geen openstaande fouten</h1><p>Alles wat je probeerde, beheers je op dit moment. Doe een gemengde reeks om te blijven ophalen.</p><a class="btn pri" href="${base()}/oefen/all">Gemengd oefenen</a></div>`; return; } }
  else if (sel === 'all') { pool = allQ().filter(q => q.src !== 'les'); title = 'Gemengd oefenen'; size = 12; }
  else { pool = chQ(+sel); title = `Oefenen: ${IDX.ch[+sel].title}`; }
  pool = shuffle(pool).sort((a, b) => (mastered(a.id) ? 1 : 0) - (mastered(b.id) ? 1 : 0) + 0 * Math.random());
  const pick = shuffle(pool.slice(0, Math.max(size, 1)));
  runPractice({ title, items: pick.map(q => ({ q })), requeue: true, showChap: sel === 'all' || sel === 'fouten', crumbs: [['Start', base()], ['Oefenen', base() + '/oefen'], [title]], back: base() + '/oefen' });
}

/* --- cases --- */
function caseList() {
  app.innerHTML = `${crumbs([['Start', base()], ['Cases']])}<h1>🧩 Cases toepassen</h1><p class="sub">Op het examen draait het om <b>toepassen en onderbouwen</b>, niet om definities reproduceren. Elke casus: herken het begrip in een lessituatie, kies de beste aanpak én verantwoord waarom.</p>` +
    C.chapters.filter(c => chCases(c.n).length).map(c => `<h2 id="h${c.n}">${c.n === 7 ? '' : 'H' + c.n + ' · '}${c.title}</h2><div class="grid">${chCases(c.n).map(cs => { const d = S.cases[cs.id]; return `<a class="tile" href="${base()}/case/${cs.id}"><div class="em">${cs.icon || '🧩'}</div><b>${cs.title}</b><span class="s">${cs.qs.length} vragen${cs.open ? ' + open vraag' : ''}</span><br>${d && d.done ? `<span class="pill ok">gedaan · ${d.pct}%</span>` : '<span class="pill">nieuw</span>'}</a>`; }).join('')}</div>`).join('');
  if (location.hash.includes('#h')) { /* anchor */ }
}
function caseView(id) {
  const cs = IDX.case[id]; if (!cs) return caseList();
  const items = cs.qs.map(q => ({ q })); if (cs.open) items.push({ open: cs.open, scenario: cs.scenario });
  app.innerHTML = `${crumbs([['Start', base()], ['Cases', base() + '/cases'], [cs.title]])}<h1>${cs.icon || '🧩'} ${cs.title}</h1><div class="card"><div class="scen" style="border-left-color:var(--pri)">${cs.scenario}</div><p class="sub">Lees de casus goed. Denk eerst zelf: welke begrippen uit de cursus herken je?</p><button class="btn pri" id="st">Start de vragen</button></div>`;
  $('#st').onclick = () => runPractice({ title: cs.title, items, requeue: false, caseId: cs.id, crumbs: [['Start', base()], ['Cases', base() + '/cases'], [cs.title]], back: base() + '/cases', again: base() + '/case/' + cs.id, onFinish: r => { S.cases[cs.id] = { done: true, pct: r.pct, t: Date.now() }; save(); } });
}

/* --- toets --- */
function testSetup(pre) {
  const chs = C.chapters.filter(c => chQ(c.n).filter(q => q.src !== 'les').length);
  const sel = /^\d+$/.test(pre || '') ? [+pre] : chs.map(c => c.n);
  app.innerHTML = `${crumbs([['Start', base()], ['Toets']])}<h1>📝 Toets / examensimulatie</h1><p class="sub">Geen feedback tijdens de toets (net als op het examen). Achteraf krijg je een volledige nabespreking met uitleg per vraag. De vragen komen gemengd (interleaved).</p>
  <div class="card"><h3>Welke hoofdstukken?</h3>${chs.map(c => `<label class="chk"><input type="checkbox" class="chc" value="${c.n}" ${sel.includes(c.n) ? 'checked' : ''}> ${c.n === 7 ? '' : 'H' + c.n + ' · '}${c.title}</label>`).join('')}
  <div class="row" style="margin:.4rem 0"><button class="btn sm" id="sa">Alles</button><button class="btn sm" id="sn">Niets</button></div>
  <h3>Aantal vragen</h3><div class="row">${[10, 20, 30, 40].map(n => `<label class="chk"><input type="radio" name="cnt" value="${n}" ${n === (sel.length === 1 ? 10 : 20) ? 'checked' : ''}> ${n}</label>`).join('')}</div>
  <h3>Opties</h3><label class="chk"><input type="checkbox" id="oc" checked> Casusvragen opnemen (toepassing)</label><label class="chk"><input type="checkbox" id="ot"> Tijdslimiet (1 minuut per vraag)</label>
  <div class="row" style="margin-top:1rem"><button class="btn pri" id="go">Toets starten</button></div></div>
  ${S.tests.length ? `<h2>Eerdere toetsen</h2><div class="card">${S.tests.slice(-8).reverse().map(t => `<div class="row"><span class="timer">${new Date(t.t).toLocaleDateString('nl-BE')}</span><span class="sp">${t.n} vragen · ${t.scope.length === 1 ? 'H' + t.scope[0] : t.scope.length + ' hoofdstukken'}</span><span class="pill ${t.pct >= 70 ? 'ok' : t.pct >= 50 ? 'warn' : ''}">${t.pct}%</span></div>`).join('')}</div>` : ''}`;
  $('#sa').onclick = () => $$('.chc').forEach(c => c.checked = true); $('#sn').onclick = () => $$('.chc').forEach(c => c.checked = false);
  $('#go').onclick = () => {
    const scope = $$('.chc:checked').map(c => +c.value); if (!scope.length) return alert('Kies minstens één hoofdstuk.');
    const n = +$('input[name=cnt]:checked').value, withCase = $('#oc').checked, timed = $('#ot').checked;
    let pool = allQ().filter(q => scope.includes(q.ch) && q.src !== 'les' && (withCase || q.src !== 'case'));
    if (!pool.length) return alert('Geen vragen beschikbaar voor deze keuze.');
    // gelijkmatig verdelen over hoofdstukken, nieuw/fout eerst
    const by = {}; scope.forEach(s => by[s] = shuffle(pool.filter(q => q.ch === s)).sort((a, b) => (S.q[a.id] ? 1 : 0) - (S.q[b.id] ? 1 : 0)));
    const pick = []; let guard = 0; while (pick.length < n && guard++ < 999) { let any = false; for (const s of scope) { if (by[s].length && pick.length < n) { pick.push(by[s].shift()); any = true; } } if (!any) break; }
    runTest(shuffle(pick), { scope, minutes: timed ? pick.length : 0 });
  };
}
function runTest(items, opt) {
  const ans = items.map(() => null), flags = new Set(); let cur = 0, left = opt.minutes * 60, R = null;
  const total = items.length;
  function draw() {
    app.innerHTML = `<div class="row"><h1 class="sp" style="margin:0">📝 Toets</h1>${opt.minutes ? `<span class="timer pill" id="tm"></span>` : ''}<button class="btn sm" id="fl">${flags.has(cur) ? '🚩 Markering weg' : '🚩 Markeer'}</button></div>
    <div class="qnav">${items.map((q, i) => `<button class="${ans[i] != null && isAnswered(q, ans[i]) ? 'done' : ''} ${i === cur ? 'cur' : ''} ${flags.has(i) ? 'flag' : ''}" data-i="${i}">${i + 1}</button>`).join('')}</div>
    <div class="card">${items[cur].scenario ? `<div class="scen">${items[cur].scenario}</div>` : ''}<span class="pill">Vraag ${cur + 1} van ${total}</span><div id="qh" style="margin-top:.5rem"></div></div>
    <div class="row"><button class="btn" id="pv" ${cur === 0 ? 'disabled' : ''}>← Vorige</button><span class="sp"></span>${cur < total - 1 ? '<button class="btn pri" id="nx">Volgende →</button>' : '<button class="btn pri" id="sub">Inleveren</button>'}</div>
    ${cur < total - 1 ? '<div class="row" style="margin-top:.6rem"><span class="sp"></span><button class="btn sm" id="sub2">Nu inleveren</button></div>' : ''}`;
    R = renderQ($('#qh'), items[cur], { ans: ans[cur], onChange: a => { ans[cur] = a; $(`.qnav button[data-i="${cur}"]`).classList.toggle('done', isAnswered(items[cur], a)); } });
    if (items[cur].type === 'order' && ans[cur] == null) ans[cur] = R.getAns();
    $$('.qnav button').forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
    $('#pv').onclick = () => { cur--; draw(); };
    if ($('#nx')) $('#nx').onclick = () => { cur++; draw(); };
    $('#fl').onclick = () => { flags.has(cur) ? flags.delete(cur) : flags.add(cur); draw(); };
    const submit = () => { const un = items.filter((q, i) => ans[i] == null || !isAnswered(q, ans[i])).length; if (un && !confirm(`${un} vraag/vragen zijn niet beantwoord. Toch inleveren?`)) return; finish(); };
    if ($('#sub')) $('#sub').onclick = submit; if ($('#sub2')) $('#sub2').onclick = submit;
    updTimer();
  }
  function updTimer() { const t = $('#tm'); if (!t) return; const m = Math.floor(left / 60), s = left % 60; t.textContent = `⏱ ${m}:${String(s).padStart(2, '0')}`; }
  if (opt.minutes) tick = setInterval(() => { left--; updTimer(); if (left <= 0) { clearInterval(tick); finish(); } }, 1000);
  function finish() {
    clearInterval(tick); tick = null;
    const res = items.map((q, i) => ({ q, a: ans[i], g: grade(q, ans[i]) })); res.forEach(r => rec(r.q.id, r.g.ok));
    const pts = res.reduce((s, r) => s + r.g.score, 0), pct = Math.round(100 * pts / total);
    const per = {}; res.forEach(r => { const p = per[r.q.ch] = per[r.q.ch] || { s: 0, n: 0 }; p.s += r.g.score; p.n++; });
    S.tests.push({ t: Date.now(), n: total, pct, scope: opt.scope, per }); save();
    const msg = pct >= 85 ? '🏆 Uitstekend! Je beheerst dit goed.' : pct >= 70 ? '🎉 Goed gedaan. Bekijk de foute vragen nog even.' : pct >= 50 ? '👍 Voldoende, maar er is nog winst: herhaal de zwakste hoofdstukken.' : '💪 Nog niet op niveau — dat is net waarvoor je oefent. Werk de foute vragen na.';
    const weak = Object.entries(per).sort((a, b) => a[1].s / a[1].n - b[1].s / b[1].n);
    app.innerHTML = `${crumbs([['Start', base()], ['Toets', base() + '/toets'], ['Resultaat']])}<h1>Resultaat</h1>
    <div class="card"><div class="big">${pct}%</div><p>${pts.toFixed(1).replace('.0', '')} van ${total} punten (deelpunten voor gedeeltelijk juiste vragen)</p><p>${msg}</p>
    <h3>Per hoofdstuk</h3>${Object.entries(per).map(([c, p]) => `<div class="row"><span style="width:55%">${IDX.ch[c].n === 7 ? 'Integratie' : 'H' + c + ' · ' + IDX.ch[c].title}</span><div class="bar sp ${p.s / p.n >= .7 ? 'ok' : ''}"><i style="width:${Math.round(100 * p.s / p.n)}%"></i></div><b>${Math.round(100 * p.s / p.n)}%</b></div>`).join('')}
    ${weak.length > 1 && weak[0][1].s / weak[0][1].n < .7 ? `<p style="margin-top:.8rem">👉 Meeste winst: <b>${IDX.ch[weak[0][0]].title}</b>. <a href="${base()}/les/${weak[0][0]}/0">Herlezen</a> of <a href="${base()}/oefen/${weak[0][0]}">oefenen</a>.</p>` : ''}
    <div class="row"><a class="btn pri" href="${base()}/oefen/fouten">🔁 Foute vragen oefenen</a><a class="btn" href="${base()}/toets">Nieuwe toets</a></div></div>
    <h2>Nabespreking</h2>` + res.map((r, i) => `<div class="card"><span class="pill ${r.g.ok ? 'ok' : 'warn'}">Vraag ${i + 1} · ${IDX.ch[r.q.ch].title}</span>${r.q.scenario ? `<div class="scen" style="margin-top:.6rem">${r.q.scenario}</div>` : ''}<div id="rv${i}" style="margin-top:.6rem"></div></div>`).join('');
    res.forEach((r, i) => renderQ($('#rv' + i), r.q, { ans: r.a, locked: true }));
    window.scrollTo(0, 0);
  }
  draw();
}

/* --- fouten / begrippen --- */
function glossary() {
  app.innerHTML = `${crumbs([['Start', base()], ['Begrippen']])}<h1>📚 Begrippenlijst</h1><p class="sub">Alle flashcards in één overzicht. Zoek of blader per hoofdstuk. (Tip: dek het antwoord af en test jezelf!)</p><input type="search" id="s" placeholder="Zoek een begrip…"><div id="gl"></div>`;
  const draw = f => { f = f.toLowerCase(); $('#gl').innerHTML = C.chapters.map(c => { const cs = chCards(c.n).filter(x => !f || (x.f + ' ' + x.b).toLowerCase().includes(f)); return cs.length ? `<h2>${c.n === 7 ? '' : 'H' + c.n + ' · '}${c.title}</h2><dl class="gl">${cs.map(x => `<dt>${x.f}</dt><dd>${x.b}</dd>`).join('')}</dl>` : ''; }).join('') || '<p>Niets gevonden.</p>'; };
  $('#s').oninput = e => draw(e.target.value); draw('');
}

/* ---------- router ---------- */
function route() {
  if (tick) { clearInterval(tick); tick = null; }
  const p = location.hash.replace(/^#\/?/, '').split('#')[0].split('/').filter(Boolean).map(decodeURIComponent);
  if (!p.length || !loadCourse(p[0])) { home(); setNav(); return; }
  const [, v, a, b] = p;
  switch (v) {
    case undefined: dash(); break;
    case 'pad': pad(); break;
    case 'les': lesson(+a, +b || 0); break;
    case 'kaarten': a ? cards(a, b) : cardsLanding(); break;
    case 'oefen': a ? practice(a) : practiceLanding(); break;
    case 'cases': caseList(); break;
    case 'case': caseView(a); break;
    case 'toets': testSetup(a); break;
    case 'begrippen': glossary(); break;
    default: dash();
  }
  setNav();
  const h = location.hash.split('#')[2]; if (h && v === 'cases') setTimeout(() => { const e = document.getElementById(h); e && e.scrollIntoView(); }, 0); else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);
if (document.readyState !== 'loading') route();
})();
