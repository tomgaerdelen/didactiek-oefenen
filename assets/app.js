/* Didactiek Oefenplatform – generieke motor. Inhoud staat in /courses/<id>/ */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const DAY = 864e5, INTERVALS = [0, 1, 3, 7, 14, 30];
const app = $('#app');
let C = null, S = null, IDX = null, tick = null;

/* ---------- laden & opslaan ---------- */
const KINDS = ['lessons', 'cards', 'q', 'cases', 'open', 'openS'];
const keyOf = id => 'didactiek:' + id;
function readStore(id) {
  let o; try { o = JSON.parse(localStorage.getItem(keyOf(id)) || '{}'); } catch (e) { o = {}; }
  for (const k of KINDS) o[k] = o[k] || {};
  o.tests = o.tests || []; return o;
}
/* Een cursus met 'parts' (de mix) is virtueel: ze bundelt de hoofdstukken van andere cursussen met een uniek nummer. */
function buildChapters(c) {
  const own = c.chapters.slice().sort((a, b) => a.n - b.n).map(ch => ({ ...ch, part: c.id, on: ch.n }));
  if (!c.parts) return own;
  own.forEach(ch => { ch.n = 9000 + ch.on; });
  return own.concat(...c.parts.map((pid, i) => (window.COURSES[pid].chapters.slice().sort((a, b) => a.n - b.n))
    .map(ch => ({ ...ch, n: (i + 1) * 100 + ch.n, part: pid, on: ch.n, pn: i + 1 }))));
}
function loadCourse(id) {
  if (C && C.id === id) return true;
  const c = (window.COURSES || {})[id];
  if (!c || !c.chapters || !c.chapters.length) return false;
  C = { ...c, chapters: buildChapters(c) };
  IDX = { q: {}, card: {}, case: {}, open: {}, ch: {}, home: {} };
  C.chapters.forEach(ch => {
    const reg = (kind, o) => { o.ch = ch.n; IDX[kind][o.id] = o; IDX.home[o.id] = ch.part; };
    IDX.ch[ch.n] = ch;
    (ch.lesson || []).forEach(s => { if (s.check) { s.check.src = 'les'; reg('q', s.check); } });
    (ch.questions || []).forEach(q => reg('q', q));
    (ch.cards || []).forEach(k => reg('card', k));
    (ch.open || []).forEach(o => reg('open', o));
    (ch.cases || []).forEach(cs => {
      reg('case', cs);
      (cs.qs || []).forEach(q => { q.caseId = cs.id; q.scenario = cs.scenario; q.src = 'case'; reg('q', q); });
      if (cs.open) { cs.open.caseId = cs.id; cs.open.scenario = cs.scenario; reg('open', cs.open); }
    });
  });
  S = readStore(id);
  // De mix toont en bewaart voortgang in de cursus waar een vraag thuishoort.
  if (C.parts) C.parts.forEach(p => { const o = readStore(p); KINDS.slice(1).forEach(k => Object.assign(S[k], o[k])); });
  return true;
}
function save() {
  const put = (id, o) => { try { localStorage.setItem(keyOf(id), JSON.stringify(o)); } catch (e) { } };
  if (!C.parts) return put(C.id, S);
  const out = {}; C.parts.forEach(p => { out[p] = readStore(p); });
  const own = { lessons: S.lessons, tests: S.tests };
  KINDS.slice(1).forEach(k => { own[k] = {}; Object.entries(S[k]).forEach(([id, v]) => { const h = IDX.home[id]; if (h) (out[h] || own)[k][id] = v; }); });
  Object.entries(out).forEach(([p, o]) => put(p, o)); put(C.id, own);
}
const allQ = () => Object.values(IDX.q);
const chQ = n => allQ().filter(q => q.ch === n);
const chCards = n => Object.values(IDX.card).filter(c => c.ch === n);
const chCases = n => Object.values(IDX.case).filter(c => c.ch === n);
const chOpen = n => Object.values(IDX.open).filter(o => o.ch === n && !o.caseId);
/* labels: "D2 · H3 · " in de mix, "H3 · " in een deel, niets bij integratie */
const pre = ch => (ch.pn ? 'D' + ch.pn + ' · ' : '') + (ch.integ ? '' : 'H' + ch.on + ' · ');
const chLabel = n => { const ch = IDX.ch[n]; return ch.integ ? (ch.pn ? 'D' + ch.pn + ' · ' : '') + ch.short : pre(ch).slice(0, -3); };
const chName = ch => ch.integ ? ch.title : `Hoofdstuk ${ch.on}: ${ch.title}`;
/* groepen om uit te kiezen: hoofdstukken in een deel, delen in de mix */
function groups() {
  if (!C.parts) return C.chapters.map(ch => ({ sel: String(ch.n), icon: ch.icon || '📘', title: pre(ch) + ch.title, short: chLabel(ch.n), chs: [ch.n], ch }));
  const own = C.chapters.filter(ch => ch.part === C.id);
  return [{ sel: 'samen', icon: '🌐', title: 'Over de drie delen heen', short: 'Alle delen', chs: own.map(ch => ch.n) }]
    .concat(C.parts.map((p, i) => { const l = window.COURSE_LIST.find(x => x.id === p); return { sel: p, icon: l.icon, title: l.title, short: 'Deel ' + (i + 1), chs: C.chapters.filter(ch => ch.part === p).map(ch => ch.n) }; }));
}
const groupOf = sel => groups().find(g => g.sel === String(sel));
const inG = (list, g) => list.filter(x => g.chs.includes(x.ch));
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
  const op = chOpen(n), od = op.filter(o => S.openS[o.id]).length;
  return { les, od, on: op.length, qm, qn: qs.length, ck, cn: cs.length, cd, cases: cases.length, qf, cf, best, pct: Math.round(100 * (0.2 * (les ? 1 : 0) + 0.45 * qf + 0.35 * cf)) };
}
function nextStep() {
  for (const ch of C.chapters) {
    const s = stats(ch.n), n = ch.n;
    if (!s.les && (ch.lesson || []).length) return { n, k: 'les', t: `Lees: ${chName(ch)}`, h: `${base()}/les/${n}/0` };
    if (s.cn && s.cf < .8) return { n, k: 'kaarten', t: `Flashcards: ${chName(ch)}`, h: `${base()}/kaarten/${n}` };
    if (s.qn && s.qf < .7) return { n, k: 'oefen', t: `Oefenvragen: ${chName(ch)}`, h: `${base()}/oefen/${n}` };
    if (s.cases && s.cd < s.cases) { const c = chCases(n).find(c => !(S.cases[c.id] && S.cases[c.id].done)); return { n, k: 'case', t: `Casus: ${c.title}`, h: `${base()}/case/${c.id}` }; }
    if (s.od < s.on) return { n, k: 'open', t: `Open vragen: ${chName(ch)}`, h: `${base()}/open/${n}` };
    if (s.best < 70 && s.qn >= 6) return { n, k: 'toets', t: `Toets: ${chName(ch)}`, h: `${base()}/toets/${n}` };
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
  if (q.type === 'open') return !!(a && a.trim());
  return true;
}
const hint = q => ({ mc: 'Kies één antwoord.', multi: 'Meerdere antwoorden zijn juist. Kies er alle juiste.', classify: 'Deel elk onderdeel in bij de juiste categorie.', order: 'Zet in de juiste volgorde met de pijltjes.' }[q.type]);

/* ---------- vragen: tekenen ---------- */
function renderQ(host, q, o = {}) {
  const st = { ans: o.ans ?? null, locked: !!o.locked };
  if (q.type === 'open') {
    host.innerHTML = `<div class="qtext">${q.o.prompt}</div><textarea placeholder="Typ hier je antwoord…">${esc(st.ans || '')}</textarea>`;
    $('textarea', host).oninput = e => { st.ans = e.target.value; o.onChange && o.onChange(st.ans); };
    return { st, getAns: () => st.ans, answered: () => isAnswered(q, st.ans), lock() { } };
  }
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

/* ---------- open vragen: nakijken ---------- */
const norm = t => String(t).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ');
const plain = h => String(h).replace(/<\/(p|li|h\d|tr)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\n{2,}/g, '\n').trim();
// k = trefwoorden: "a|b && c|d" → minstens één uit elke groep
const hits = (k, t) => k.split('&&').every(g => new RegExp(g.trim(), 'i').test(t));
const critObj = c => typeof c === 'string' ? { t: c } : c;
const openKey = o => o.caseId || o.id;
const isGap = t => t.trim().split(/\s+/).filter(Boolean).length < 8;
function autoCheck(o, text) {
  const t = norm(text), short = isGap(text);
  return o.criteria.map(critObj).map(c => ({ ...c, hit: !short && !!c.k && hits(c.k, t) }));
}
function aiPrompt(o, text) {
  return `Je bent docent didactiek in een Vlaamse lerarenopleiding (cursus Algemene Didactische Competenties). Verbeter mijn antwoord op een open oefenvraag.

${o.scenario ? 'CASUS:\n' + plain(o.scenario) + '\n\n' : ''}VRAAG:
${plain(o.prompt)}

CRITERIA:
${o.criteria.map((c, i) => `${i + 1}. ${critObj(c).t}`).join('\n')}

VOORBEELDANTWOORD (een ander goed antwoord mag ook):
${plain(o.model)}

MIJN ANTWOORD:
${text.trim() || '(leeg)'}

Geef in het Nederlands: 1) per criterium: voldaan, deels of niet, met een citaat uit mijn antwoord; 2) begrippen die ik fout gebruik; 3) een score op 10; 4) één concrete volgende stap. Schrijf mijn antwoord niet volledig opnieuw.`;
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
  const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } ta.remove(); return ok;
}
/* Automatisch verbeteren via een Supabase-functie. De API-sleutel staat daar, nooit in deze site. */
const AI_URL = 'https://ooqzkwjaspwqgmfjpgmc.supabase.co/functions/v1/verbeter', AI_CODE = 'didactiek:aicode', aiCache = new Map();
const AI_ERR = { code: 'De toegangscode klopt niet.', daglimiet: 'De daglimiet is bereikt. Morgen kan het opnieuw.', niet_ingesteld: 'Automatisch verbeteren is nog niet ingesteld.', sleutel: 'De API-sleutel werkt niet. Kijk na of die nog geldig is.', api: 'De AI-dienst gaf een fout. Kijk na of er nog krediet op het API-account staat.', druk: 'Het is even druk. Probeer over een minuut opnieuw.', te_lang: 'Je antwoord is te lang om te verbeteren.', ongeldig: 'Je antwoord kon niet verstuurd worden. Misschien is het te lang (maximaal 6000 tekens).' };
const aiCode = v => { try { if (v === undefined) return localStorage.getItem(AI_CODE) || ''; v ? localStorage.setItem(AI_CODE, v) : localStorage.removeItem(AI_CODE); } catch (e) { } return v || ''; };
async function askAI(o, text, code) {
  const key = openKey(o) + '\n' + text; if (aiCache.has(key)) return aiCache.get(key);
  let r, d; const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 140000);
  try {
    r = await fetch(AI_URL, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, casus: o.scenario ? plain(o.scenario) : '', vraag: plain(o.prompt), criteria: o.criteria.map(c => plain(critObj(c).t)), voorbeeld: plain(o.model), antwoord: text }) });
    d = await r.json();
  } catch (e) { throw { msg: 'Geen verbinding met de verbeteraar. Controleer je internet en probeer opnieuw.' }; } finally { clearTimeout(tm); }
  if (!r.ok) throw { code: d.fout, msg: AI_ERR[d.fout] || 'Het verbeteren lukte niet. Probeer het nog eens.' };
  aiCache.set(key, d); return d;
}

/* Tekent de nakijk-uitslag. onScore(score 0..1) bij elke wijziging. */
function reviewOpen(host, o, text, onScore) {
  const res = autoCheck(o, text), empty = !text.trim(), short = isGap(text), id = 'c' + o.id;
  const upd = () => {
    const n = $$('input[data-c]', host).filter(c => c.checked).length, half = $$('.crit.half', host).length, sc = (n + half / 2) / res.length;
    const b = $('.oscore', host); b.className = 'fb oscore ' + (sc >= .8 ? 'ok' : sc >= .4 ? 'part' : 'bad');
    $('.h', b).textContent = `${n} van ${res.length} criteria${half ? `, ${half} deels` : ''}`;
    $$('.crit', host).forEach(l => l.classList.toggle('on', $('input', l).checked));
    onScore(sc);
  };
  host.innerHTML = `<div class="fb oscore"><div class="h"></div><p data-sum>${empty ? 'Je schreef nog niets. Probeer het eerst zelf: ophalen werkt beter dan lezen.' : short ? 'Je antwoord is erg kort. Schrijf volledige zinnen, dan kan ik meer herkennen.' : 'Dit is een voorstel op basis van trefwoorden. De site begrijpt je tekst niet echt: ze ziet niet of je redenering klopt. <b>Pas de vinkjes aan</b> waar dat nodig is.'}</p></div>
    ${res.map((c, i) => `<label class="crit" for="${id}-${i}"><input type="checkbox" data-c="${i}" id="${id}-${i}" ${c.hit ? 'checked' : ''}><span><b>${c.t}</b>${c.tip ? `<span class="tip">💡 ${c.tip}</span>` : ''}<span class="aifb" hidden></span></span></label>`).join('')}
    <div data-extra></div>
    <details class="model" ${empty ? '' : 'open'}><summary><b>Voorbeeldantwoord</b></summary><p>${o.model}</p>${o.ref ? `<p class="ref">📖 Zie cursus ${o.ref}</p>` : ''}</details>
    <div class="box key" data-aibox><span class="t">Verbeteren met AI</span>
    ${empty ? '<p>Schrijf eerst een antwoord. Daarna kan AI je redenering verbeteren.</p>' : `<p>AI leest je redenering en geeft per criterium uitleg. AI kan zich vergissen: controleer bij twijfel de cursus. Je antwoord gaat naar Anthropic, dus schrijf er geen echte namen van leerlingen in.</p>
    <form data-codef hidden><label for="${id}-code"><b>Toegangscode</b> (één keer ingeven op dit toestel)</label><input class="codein" id="${id}-code" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></form>
    <p data-aimsg role="status" aria-live="polite" hidden></p>
    <div class="row"><button type="button" class="btn pri" data-run>🤖 Verbeter met AI</button></div>
    <details class="alt"><summary>Liever zelf in een AI-chat plakken?</summary><div class="row"><button type="button" class="btn sm" data-ai>📋 Kopieer voor AI</button><a class="btn sm" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a><a class="btn sm" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT</a></div></details>`}</div>`;
  $$('input[data-c]', host).forEach(c => c.onchange = () => { c.closest('.crit').classList.remove('half'); upd(); });
  if (!empty) {
    const box = $('[data-aibox]', host), run = $('[data-run]', box), form = $('[data-codef]', box), inp = $('input', form), msg = $('[data-aimsg]', box);
    const say = t => { msg.hidden = !t; msg.textContent = t; };
    const askCode = () => { form.hidden = false; inp.focus(); };
    const show = d => {
      $$('.crit', host).forEach((l, i) => {
        const c = d.criteria[i], f = $('.aifb', l), tip = $('.tip', l); if (tip) tip.hidden = true;
        $('input', l).checked = c.oordeel === 'voldaan'; l.classList.toggle('half', c.oordeel === 'deels');
        f.hidden = false; f.innerHTML = `<b>${{ voldaan: '✅ Voldaan', deels: '🟡 Deels', niet: '❌ Nog niet' }[c.oordeel]}.</b> ${esc(c.uitleg)}${c.citaat ? `<q>${esc(c.citaat)}</q>` : ''}`;
      });
      $('[data-sum]', host).innerHTML = `<b>Verbeterd door AI.</b> ${esc(d.sterk)}`;
      $('[data-extra]', host).innerHTML = (d.fouten.length ? `<div class="box warn"><span class="t">Dit klopt niet</span><ul>${d.fouten.map(x => `<li><b>${esc(x.fout)}</b><br>${esc(x.juist)}</li>`).join('')}</ul></div>` : '') + `<div class="box exam"><span class="t">Volgende stap</span><p>${esc(d.volgende)}</p></div>`;
      upd(); run.hidden = true; form.hidden = true; say('✅ Verbeterd. Pas je antwoord aan en kijk opnieuw na om verder te oefenen.');
      $('.oscore', host).scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    const go = async () => {
      const code = form.hidden ? aiCode() : inp.value.trim();
      if (!code) { askCode(); return say('Geef de toegangscode in die je kreeg.'); }
      run.disabled = true; run.textContent = '⏳ Bezig met verbeteren…'; say('Dit duurt meestal minder dan een minuut.');
      try {
        const d = await askAI(o, text, code); aiCode(code);
        if (box.isConnected) show(d);
      } catch (e) {
        if (e.code === 'code') aiCode('');
        if (box.isConnected) { say('⚠️ ' + (e.msg || 'Het verbeteren lukte niet. Probeer het nog eens.')); if (e.code === 'code') askCode(); }
      }
      run.disabled = false; run.textContent = '🤖 Verbeter met AI';
    };
    run.onclick = go; form.onsubmit = e => { e.preventDefault(); if (!run.disabled) go(); };
    $('[data-ai]', host).onclick = async e => { const b = e.currentTarget; b.textContent = await copyText(aiPrompt(o, text)) ? '✅ Gekopieerd, plak in de chat' : '⚠️ Kopiëren lukte niet'; };
  }
  upd();
}
function saveOpen(o, score) { S.openS[o.id] = { s: score, t: Date.now() }; save(); }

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
        ${q && q.ch != null && cfg.showChap ? `<span class="pill">${chLabel(q.ch)}</span>` : ''}${it.open && cfg.showChap ? `<span class="pill">${chLabel(it.open.ch)}</span> <span class="pill warn">open vraag</span>` : ''}
        <div id="qh"></div>
        <div class="row" style="margin-top:1rem"><button class="btn pri" id="go" ${it.open ? '' : 'disabled'}>${it.open ? 'Verbeter mijn antwoord' : 'Controleer'}</button><button class="btn" id="re" hidden>🔄 Kijk opnieuw na</button></div>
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
    const o = it.open, key = openKey(o);
    host.innerHTML = `<div class="qtext">${o.prompt}</div><p class="sub" style="font-size:.85rem">Schrijf eerst zelf een antwoord in volledige zinnen. Daarna kijken we het samen na.</p><textarea id="ta" placeholder="Typ hier je antwoord…">${esc(S.open[key] || '')}</textarea><div id="rev"></div>`;
    const ta = $('#ta'), re = $('#re'); let shown = false, score = 0;
    ta.oninput = () => { S.open[key] = ta.value; save(); };
    const review = () => reviewOpen($('#rev'), o, ta.value, sc => { score = sc; saveOpen(o, sc); });
    re.onclick = () => { review(); $('#rev').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    go.onclick = () => {
      if (shown) { results.push({ open: true, o, ok: score >= .7, score }); queue.shift(); step++; return show(); }
      shown = true; re.hidden = false; go.textContent = queue.length > 1 ? 'Volgende →' : 'Afronden'; review();
    };
  }
  function finish() {
    const qs = results.filter(r => !r.open), ops = results.filter(r => r.open), op = ops.length ? { score: ops.reduce((a, r) => a + r.score, 0) / ops.length } : null;
    const ok = qs.filter(r => r.ok).length, pct = qs.length ? Math.round(100 * ok / qs.length) : 0;
    if (cfg.onFinish) cfg.onFinish({ ok, n: qs.length, pct, open: op });
    const wrong = qs.filter(r => !r.ok);
    app.innerHTML = `${crumbs(cfg.crumbs)}<h1>${cfg.title} — klaar</h1>
      <div class="card"><div class="stat">${qs.length ? `<div><b>${ok} / ${qs.length}</b><span>meteen juist</span></div>
      <div><b>${pct}%</b><span>score eerste poging</span></div>` : ''}${op ? `<div><b>${Math.round(op.score * 100)}%</b><span>criteria open ${ops.length > 1 ? 'vragen' : 'vraag'}</span></div>` : ''}</div>
      <p>${!qs.length ? '✍️ Goed geoefend. Herschrijf een zwak antwoord morgen nog eens zonder het voorbeeld te bekijken.' : pct >= 80 ? '🎉 Sterk! Plan deze stof later opnieuw in (gespreid herhalen).' : pct >= 50 ? '👍 Goed op weg. De foute vragen komen automatisch terug in "Mijn fouten".' : '💪 Dat wordt beter na herhaling: lees de uitleg bij de foute vragen en probeer opnieuw.'}</p>
      ${wrong.length ? `<h3>Dit ging mis</h3><ul>${wrong.map(r => `<li>${r.q.q.replace(/<[^>]+>/g, '').slice(0, 140)}…</li>`).join('')}</ul>` : ''}
      <div class="row"><a class="btn pri" href="${cfg.again || location.hash}" onclick="setTimeout(()=>location.reload(),0)">Opnieuw</a><a class="btn" href="${cfg.back}">Terug</a></div></div>`;
  }
  show();
}

/* ---------- views ---------- */
function setNav() {
  const nav = $('#nav'); if (!C || !location.hash.startsWith('#/' + C.id)) { nav.innerHTML = ''; return; }
  const b = base(), cur = location.hash;
  const L = [['Start', b], ...(C.parts ? [] : [['Leerpad', b + '/pad']]), ['Flashcards', b + '/kaarten'], ['Oefenen', b + '/oefen'], ['Open vragen', b + '/open'], ['Cases', b + '/cases'], ['Toets', b + '/toets'], ['Begrippen', b + '/begrippen']];
  nav.innerHTML = L.map(([t, h]) => `<a href="${h}" class="${(h === b ? cur === b : cur.startsWith(h)) ? 'on' : ''}">${t}</a>`).join('');
}

function home() {
  C = null;
  app.innerHTML = `<h1>🎓 Didactiek Oefenplatform</h1><p class="sub">Leer actief, herhaal gespreid, test jezelf. Gebaseerd op de cursus <i>Algemene Didactische Competenties</i>.</p>
  <div class="grid">${window.COURSE_LIST.map(c => `<a class="tile ${c.ready ? '' : 'off'}" href="#/${c.id}"><div class="em">${c.icon}</div><b>${c.title}</b><span class="s">${c.sub}</span><br>${c.ready ? '<span class="pill ok">beschikbaar</span>' : '<span class="pill warn">binnenkort</span>'}</a>`).join('')}</div>
  <div class="card" style="margin-top:1.2rem"><b>Hoe werkt het?</b><ol><li><b>Leerpad</b>: per hoofdstuk lezen → flashcards → oefenen → cases → hoofdstuktoets.</li><li><b>Fout?</b> Je krijgt altijd uitleg waaróm, en foute vragen komen terug.</li><li><b>Open vragen</b>: je schrijft zelf een antwoord en krijgt per criterium feedback.</li><li><b>Alles door elkaar</b>: gemengd oefenen over de drie delen, ook met cases.</li><li><b>Voortgang</b> blijft bewaard in je browser (op dit toestel).</li></ol></div>`;
}

function dash() {
  if (C.parts) return mixDash();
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
   <a class="tile" href="${base()}/open"><div class="em">✍️</div><b>Open vragen</b><span class="s">Zelf schrijven, met feedback per criterium</span></a>
   <a class="tile" href="${base()}/toets"><div class="em">📝</div><b>Toets / examensimulatie</b><span class="s">Gemengd, met nabespreking</span></a>
   <a class="tile" href="${base()}/oefen/fouten"><div class="em">🔁</div><b>Mijn fouten</b><span class="s">${wr} vragen om opnieuw te doen</span></a>
  </div>
  <details class="card" style="margin-top:1.2rem"><summary><b>Voortgang beheren</b> (back-up, ander toestel, reset)</summary>
   <p class="sub">Kopieer deze code om je voortgang naar een ander toestel te verhuizen, of plak een code om te importeren.</p>
   <textarea id="bk" style="min-height:70px"></textarea>
   <div class="row" style="margin-top:.5rem"><button class="btn sm" id="ex">Exporteer</button><button class="btn sm" id="im">Importeer</button><span class="sp"></span><button class="btn sm" id="rs">Alles wissen</button></div></details>`;
  $('#ex').onclick = () => { $('#bk').value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('#bk').select(); };
  $('#im').onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#bk').value.trim())))); S = o; save(); loadCourse2(); alert('Voortgang geïmporteerd.'); route(); } catch (e) { alert('Ongeldige code.'); } };
  $('#rs').onclick = () => { if (confirm('Echt alle voortgang wissen?')) { localStorage.removeItem(keyOf(C.id)); const id = C.id; C = null; loadCourse(id); route(); } };
}
function loadCourse2() { for (const k of KINDS) S[k] = S[k] || {}; S.tests = S.tests || []; }
function mixDash() {
  const due = Object.values(IDX.card).filter(dueCard).length, wr = wrongIds().length, qs = allQ(), m = qs.filter(q => mastered(q.id)).length;
  const t = (h, em, b, sm) => `<a class="tile" href="${base()}${h}"><div class="em">${em}</div><b>${b}</b><span class="s">${sm}</span></a>`;
  app.innerHTML = `<h1>🔀 ${C.title}</h1><p class="sub">${C.sub}. Zonder hoofdstuktitel boven de vraag moet je zelf herkennen welk begrip past.</p>
  <div class="card" style="border-color:var(--pri)"><span class="pill">Aanrader</span><h2 style="margin:.3rem 0">Gemengde sessie</h2><p>Acht vragen, één volledige casus en één open vraag, willekeurig uit de drie delen.</p><a class="btn pri" href="${base()}/oefen/sessie">Start een sessie →</a></div>
  <div class="stat"><div><b>${m}/${qs.length}</b><span>vragen beheerst</span></div><div><b>${due}</b><span>flashcards te herhalen</span></div><div><b>${Object.keys(S.openS).filter(id => IDX.open[id]).length}/${Object.keys(IDX.open).length}</b><span>open vragen gemaakt</span></div><div><b>${wr}</b><span>vragen om te herstellen</span></div></div>
  <div class="grid" style="margin-top:1rem">
  ${t('/oefen/all', '✏️', 'Gemengde vragen', '12 vragen uit alle delen')}
  ${t('/cases', '🧩', 'Cases', `${Object.keys(IDX.case).length} cases, ook over de delen heen`)}
  ${t('/open', '✍️', 'Open vragen', 'Zelf schrijven, met feedback per criterium')}
  ${t('/kaarten', '🃏', 'Flashcards', 'Alle begrippen door elkaar')}
  ${t('/toets', '📝', 'Examensimulatie', 'Meerkeuze, cases en open vragen')}
  ${t('/oefen/fouten', '🔁', 'Mijn fouten', `${wr} vragen uit alle delen`)}
  </div><p class="sub" style="margin-top:1rem">Je voortgang telt ook mee in deel 1, 2 en 3.</p>`;
}

function pad() {
  if (C.parts) return mixDash();
  const ns = nextStep(); let h = `${crumbs([['Start', base()], ['Leerpad']])}<h1>🗺️ Leerpad</h1><p class="sub">Volg de stappen per hoofdstuk. Eerst lezen, dan actief ophalen (flashcards & vragen), dan toepassen (cases) en afsluiten met een toets. Je mag overal vrij springen.</p>`;
  C.chapters.forEach(ch => {
    const s = stats(ch.n), n = ch.n, isNext = k => ns.n === n && ns.k === k; let nr = 0;
    const st = (k, href, t, sm, done) => `<a class="step ${done ? 'done' : ''} ${isNext(k) ? 'next' : ''}" href="${href}"><b>${done ? '✅ ' : ''}${++nr} · ${t}</b><small>${sm}</small></a>`;
    h += `<div class="card chap"><h2><span class="ring" style="--p:${s.pct}"><i>${s.pct}%</i></span><span>${chName(ch)}</span></h2>
    ${ch.goals ? `<ul class="goals">${ch.goals.map(g => `<li>${g}</li>`).join('')}</ul>` : ''}
    <div class="steps">
    ${(ch.lesson || []).length ? st('les', `${base()}/les/${n}/0`, 'Lees', `${ch.lesson.length} ${ch.lesson.length === 1 ? 'onderdeel' : 'onderdelen'}`, s.les) : ''}
    ${s.cn ? st('kaarten', `${base()}/kaarten/${n}`, 'Flashcards', `${s.ck}/${s.cn} gekend`, s.cf >= .8) : ''}
    ${s.qn ? st('oefen', `${base()}/oefen/${n}`, 'Oefenen', `${s.qm}/${s.qn} beheerst`, s.qf >= .7) : ''}
    ${s.cases ? st('case', `${base()}/cases#h${n}`, 'Cases', `${s.cd}/${s.cases} gedaan`, s.cd >= s.cases) : ''}
    ${s.on ? st('open', `${base()}/open/${n}`, 'Open vragen', `${s.od}/${s.on} gemaakt`, s.od >= s.on) : ''}
    ${s.qn >= 6 ? st('toets', `${base()}/toets/${n}`, 'Toets', s.best ? `beste: ${s.best}%` : 'nog niet gedaan', s.best >= 70) : ''}
    </div></div>`;
  });
  h += `<div class="card"><h2>🏁 Eindfase</h2><p>Doe een gemengde examensimulatie: door elkaar (interleaved) en zonder hulp, met nabespreking achteraf.</p><a class="btn pri" href="${base()}/toets">Examensimulatie starten</a></div>`;
  app.innerHTML = h;
}

/* --- les --- */
function lesson(n, i) {
  const ch = IDX.ch[n]; if (!ch || !(ch.lesson || []).length) return pad();
  const L = ch.lesson, s = L[i] || L[0]; i = L.indexOf(s);
  S.lessons[n] = S.lessons[n] || {}; S.lessons[n].pos = i; save();
  const last = i === L.length - 1;
  app.innerHTML = `${crumbs([['Start', base()], ['Leerpad', base() + '/pad'], [pre(ch) + ch.title]])}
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
  <div class="grid">${groups().map(g => { const cs = inG(Object.values(IDX.card), g), d = cs.filter(dueCard).length; return cs.length ? `<a class="tile" href="${base()}/kaarten/${g.sel}"><div class="em">${g.icon}</div><b>${g.title}</b><span class="s">${cs.length} kaarten · ${cs.filter(known).length} gekend</span><br><span class="pill ${d ? 'warn' : 'ok'}">${d} aan de beurt</span></a>` : ''; }).join('')}</div>`;
}
function cards(sel, mode) {
  let pool = Object.values(IDX.card); const G = groupOf(sel);
  if (G) pool = inG(pool, G);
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
    app.innerHTML = `${crumbs([['Start', base()], ['Flashcards', base() + '/kaarten'], [G ? G.short : 'Gemengd']])}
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
    app.innerHTML = `${crumbs([['Start', base()], ['Flashcards', base() + '/kaarten']])}<div class="card"><h1>🎉 Sessie klaar</h1><div class="stat"><div><b>${tally[2]}</b><span>gekend</span></div><div><b>${tally[1]}</b><span>twijfel</span></div><div><b>${tally[0]}</b><span>niet gekend</span></div></div><p>Tip: doe nu een korte oefenreeks over dezelfde stof — dat is <i>interleaving</i> met een ander oefentype.</p><div class="row"><a class="btn pri" href="${base()}/oefen${G ? '/' + sel : ''}">✏️ Oefenvragen</a><a class="btn" href="${base()}/kaarten">Terug</a></div></div>`;
  }
  show();
}

/* --- oefenen --- */
function practiceLanding() {
  const wr = wrongIds().length;
  app.innerHTML = `${crumbs([['Start', base()], ['Oefenen']])}<h1>✏️ Oefenen</h1><p class="sub">Vragen in 4 vormen (meerkeuze, meerdere juist, indelen, ordenen). Na elke vraag krijg je uitleg — ook waarom andere antwoorden niet kloppen. Foute vragen komen in dezelfde sessie nog één keer terug.</p>
  <div class="grid"><a class="tile" href="${base()}/oefen/all"><div class="em">🔀</div><b>Gemengd (interleaved)</b><span class="s">12 vragen uit alle hoofdstukken</span></a><a class="tile" href="${base()}/oefen/sessie"><div class="em">🎲</div><b>Gemengde sessie</b><span class="s">Vragen + casus + open vraag</span></a><a class="tile" href="${base()}/oefen/fouten"><div class="em">🔁</div><b>Mijn fouten</b><span class="s">${wr} vragen die je nog niet beheerst</span></a>
  ${groups().map(g => { const qs = inG(allQ(), g), m = qs.filter(q => mastered(q.id)).length; return qs.length ? `<a class="tile" href="${base()}/oefen/${g.sel}"><div class="em">${g.icon}</div><b>${g.title}</b><span class="s">${m}/${qs.length} beheerst</span><div class="bar" style="margin-top:.4rem"><i style="width:${Math.round(100 * m / qs.length)}%"></i></div></a>` : ''; }).join('')}</div>`;
}
function practice(sel) {
  let pool, title, size = 10; const G = groupOf(sel);
  if (sel === 'sessie') return mixedSession();
  if (!G && sel !== 'fouten' && sel !== 'all') return practiceLanding();
  if (sel === 'fouten') { pool = wrongIds().map(id => IDX.q[id]); title = 'Mijn fouten'; size = 15; if (!pool.length) { app.innerHTML = `${crumbs([['Start', base()], ['Oefenen', base() + '/oefen']])}<div class="card"><h1>🎉 Geen openstaande fouten</h1><p>Alles wat je probeerde, beheers je op dit moment. Doe een gemengde reeks om te blijven ophalen.</p><a class="btn pri" href="${base()}/oefen/all">Gemengd oefenen</a></div>`; return; } }
  else if (sel === 'all') { pool = allQ().filter(q => q.src !== 'les'); title = 'Gemengd oefenen'; size = 12; }
  else { pool = inG(allQ(), G); title = `Oefenen: ${G.ch ? G.ch.title : G.title}`; }
  pool = shuffle(pool).sort((a, b) => (mastered(a.id) ? 1 : 0) - (mastered(b.id) ? 1 : 0) + 0 * Math.random());
  const pick = shuffle(pool.slice(0, Math.max(size, 1)));
  runPractice({ title, items: pick.map(q => ({ q })), requeue: true, showChap: sel === 'fouten', crumbs: [['Start', base()], ['Oefenen', base() + '/oefen'], [title]], back: base() + '/oefen' });
}

/* vragen + één volledige casus + één open vraag */
function mixedSession() {
  const fresh = (list, seen) => shuffle(list).sort((a, b) => (seen(a) ? 1 : 0) - (seen(b) ? 1 : 0));
  const own = C.parts ? C.chapters.find(c => c.part === C.id).n : null;
  const cases = fresh(Object.values(IDX.case), c => S.cases[c.id]);
  const cs = (own && Math.random() < .5 && cases.find(c => c.ch === own && !S.cases[c.id])) || cases[0];
  const qs = fresh(allQ().filter(q => !q.src), q => mastered(q.id)).slice(0, 8), op = fresh(Object.values(IDX.open).filter(o => !o.caseId), o => S.openS[o.id])[0];
  const items = shuffle(qs).map(q => ({ q }));
  if (cs) items.splice(4, 0, ...cs.qs.map(q => ({ q })), ...(cs.open ? [{ open: cs.open, scenario: cs.scenario }] : []));
  if (op) items.push({ open: op });
  runPractice({ title: 'Gemengde sessie', items, requeue: true, crumbs: [['Start', base()], ['Oefenen', base() + '/oefen'], ['Gemengde sessie']], back: base(), onFinish: () => {
    if (cs) { const l = cs.qs.filter(q => mastered(q.id)).length; S.cases[cs.id] = { done: true, pct: Math.round(100 * l / cs.qs.length), t: Date.now() }; save(); } } });
}

/* --- open vragen --- */
function openLanding() {
  const tile = o => { const r = S.openS[o.id]; return `<a class="step ${r ? 'done' : ''}" href="${base()}/open/${encodeURIComponent(o.id)}"><b>${o.caseId ? '🧩 ' + IDX.case[o.caseId].title : plain(o.prompt).slice(0, 90) + (plain(o.prompt).length > 90 ? '…' : '')}</b><small>${r ? `${Math.round(r.s * 100)}% van de criteria` : 'nog niet gemaakt'}</small></a>`; };
  app.innerHTML = `${crumbs([['Start', base()], ['Open vragen']])}<h1>✍️ Open vragen</h1><p class="sub">Schrijf je antwoord in volledige zinnen. De site zoekt per criterium naar trefwoorden, toont wat er waarschijnlijk ontbreekt en geeft een voorbeeldantwoord. Voor commentaar op je redenering kopieer je alles met één klik naar een AI-chat.</p>
  <div class="card row"><a class="btn pri" href="${base()}/open/mix">🎲 Drie willekeurige open vragen</a></div>
  ${groups().map(g => { const os = inG(Object.values(IDX.open), g); return os.length ? `<h2>${g.icon} ${g.title}</h2>${os.length > 1 ? `<p><a href="${base()}/open/${g.sel}">Oefen deze reeks →</a></p>` : ''}<div class="steps wide">${os.map(tile).join('')}</div>` : ''; }).join('')}`;
}
function openPractice(sel) {
  const G = groupOf(sel), one = IDX.open[sel]; let list;
  const fresh = l => shuffle(l).sort((a, b) => (S.openS[a.id] ? 1 : 0) - (S.openS[b.id] ? 1 : 0));
  if (one) list = [one]; else if (G) { list = inG(Object.values(IDX.open), G); const free = list.filter(o => !o.caseId); list = fresh(C.parts || !free.length ? list : free).slice(0, 4); } else list = fresh(Object.values(IDX.open)).slice(0, 3);
  if (!list.length) return openLanding();
  runPractice({ title: 'Open vragen', items: list.map(o => ({ open: o, scenario: o.scenario })), showChap: true, crumbs: [['Start', base()], ['Open vragen', base() + '/open'], [G ? G.short : one ? chLabel(one.ch) : 'Gemengd']], back: base() + '/open' });
}

/* --- cases --- */
function caseList() {
  app.innerHTML = `${crumbs([['Start', base()], ['Cases']])}<h1>🧩 Cases toepassen</h1><p class="sub">Op het examen draait het om <b>toepassen en onderbouwen</b>, niet om definities reproduceren. Elke casus: herken het begrip in een lessituatie, kies de beste aanpak én verantwoord waarom.</p>` +
    (C.parts ? `<div class="card row"><a class="btn pri" href="${base()}/case/${shuffle(Object.values(IDX.case)).sort((a, b) => (S.cases[a.id] ? 1 : 0) - (S.cases[b.id] ? 1 : 0))[0].id}">🎲 Willekeurige casus</a></div>` : '') +
    groups().map(g => { const l = inG(Object.values(IDX.case), g); return l.length ? `<h2 id="h${g.sel}">${g.title}</h2><div class="grid">${l.map(cs => { const d = S.cases[cs.id]; return `<a class="tile" href="${base()}/case/${cs.id}"><div class="em">${cs.icon || '🧩'}</div><b>${cs.title}</b><span class="s">${cs.qs.length} vragen${cs.open ? ' + open vraag' : ''}</span><br>${d && d.done ? `<span class="pill ok">gedaan · ${d.pct}%</span>` : '<span class="pill">nieuw</span>'}</a>`; }).join('')}</div>` : ''; }).join('');
  if (location.hash.includes('#h')) { /* anchor */ }
}
function caseView(id) {
  const cs = IDX.case[id]; if (!cs) return caseList();
  const items = cs.qs.map(q => ({ q })); if (cs.open) items.push({ open: cs.open, scenario: cs.scenario });
  app.innerHTML = `${crumbs([['Start', base()], ['Cases', base() + '/cases'], [cs.title]])}<h1>${cs.icon || '🧩'} ${cs.title}</h1><div class="card"><div class="scen" style="border-left-color:var(--pri)">${cs.scenario}</div><p class="sub">Lees de casus goed. Denk eerst zelf: welke begrippen uit de cursus herken je?</p><button class="btn pri" id="st">Start de vragen</button></div>`;
  $('#st').onclick = () => runPractice({ title: cs.title, items, requeue: false, caseId: cs.id, crumbs: [['Start', base()], ['Cases', base() + '/cases'], [cs.title]], back: base() + '/cases', again: base() + '/case/' + cs.id, onFinish: r => { S.cases[cs.id] = { done: true, pct: r.pct, t: Date.now() }; save(); } });
}

/* --- toets --- */
function testSetup(only) {
  const gs = groups().filter(g => inG(allQ(), g).some(q => q.src !== 'les')), G = groupOf(only || '');
  const sel = G ? [G.sel] : gs.map(g => g.sel);
  app.innerHTML = `${crumbs([['Start', base()], ['Toets']])}<h1>📝 Toets / examensimulatie</h1><p class="sub">Geen feedback tijdens de toets (net als op het examen). Achteraf krijg je een volledige nabespreking met uitleg per vraag. De vragen komen gemengd (interleaved).</p>
  <div class="card"><h3>${C.parts ? 'Welke delen?' : 'Welke hoofdstukken?'}</h3>${gs.map(g => `<label class="chk"><input type="checkbox" class="chc" value="${g.sel}" ${sel.includes(g.sel) ? 'checked' : ''}> ${g.title}</label>`).join('')}
  <div class="row" style="margin:.4rem 0"><button class="btn sm" id="sa">Alles</button><button class="btn sm" id="sn">Niets</button></div>
  <h3>Aantal vragen</h3><div class="row">${[10, 20, 30, 40].map(n => `<label class="chk"><input type="radio" name="cnt" value="${n}" ${n === (sel.length === 1 ? 10 : 20) ? 'checked' : ''}> ${n}</label>`).join('')}</div>
  <h3>Opties</h3><label class="chk"><input type="checkbox" id="oc" checked> Casusvragen opnemen (toepassing)</label><label class="chk"><input type="checkbox" id="oo" ${C.parts ? 'checked' : ''}> Twee open vragen toevoegen</label><label class="chk"><input type="checkbox" id="ot"> Tijdslimiet (1 minuut per vraag, 5 per open vraag)</label>
  <div class="row" style="margin-top:1rem"><button class="btn pri" id="go">Toets starten</button></div></div>
  ${S.tests.length ? `<h2>Eerdere toetsen</h2><div class="card">${S.tests.slice(-8).reverse().map(t => `<div class="row"><span class="timer">${new Date(t.t).toLocaleDateString('nl-BE')}</span><span class="sp">${t.n} vragen · ${t.lbl || (t.scope.length === 1 ? 'H' + t.scope[0] : t.scope.length + ' hoofdstukken')}</span><span class="pill ${t.pct >= 70 ? 'ok' : t.pct >= 50 ? 'warn' : ''}">${t.pct}%</span></div>`).join('')}</div>` : ''}`;
  $('#sa').onclick = () => $$('.chc').forEach(c => c.checked = true); $('#sn').onclick = () => $$('.chc').forEach(c => c.checked = false);
  $('#go').onclick = () => {
    const picked = $$('.chc:checked').map(c => groupOf(c.value)), scope = shuffle(picked.flatMap(g => g.chs)); if (!scope.length) return alert('Maak minstens één keuze.');
    const n = +$('input[name=cnt]:checked').value, withCase = $('#oc').checked, timed = $('#ot').checked;
    let pool = allQ().filter(q => scope.includes(q.ch) && q.src !== 'les' && (withCase || q.src !== 'case'));
    if (!pool.length) return alert('Geen vragen beschikbaar voor deze keuze.');
    // gelijkmatig verdelen over hoofdstukken, nieuw/fout eerst
    const by = {}; scope.forEach(s => by[s] = shuffle(pool.filter(q => q.ch === s)).sort((a, b) => (S.q[a.id] ? 1 : 0) - (S.q[b.id] ? 1 : 0)));
    const pick = []; let guard = 0; while (pick.length < n && guard++ < 999) { let any = false; for (const s of scope) { if (by[s].length && pick.length < n) { pick.push(by[s].shift()); any = true; } } if (!any) break; }
    const ops = $('#oo').checked ? shuffle(Object.values(IDX.open).filter(o => scope.includes(o.ch) && (withCase || !o.caseId))).sort((a, b) => (S.openS[a.id] ? 1 : 0) - (S.openS[b.id] ? 1 : 0)).slice(0, 2) : [];
    const lbl = picked.length === 1 ? picked[0].short : picked.length === gs.length ? 'alles' : C.parts ? picked.map(g => g.short).join(', ') : picked.length + ' hoofdstukken';
    runTest(shuffle(pick).concat(ops.map(o => ({ id: o.id, ch: o.ch, type: 'open', o, scenario: o.scenario }))), { scope, lbl, minutes: timed ? pick.length + 5 * ops.length : 0 });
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
    const opens = items.map((q, i) => ({ q, a: ans[i] || '' })).filter(r => r.q.type === 'open');
    const res = items.map((q, i) => ({ q, a: ans[i], g: grade(q, ans[i]) })).filter(r => r.q.type !== 'open');
    const nq = res.length; res.forEach(r => rec(r.q.id, r.g.ok));
    const pts = res.reduce((s, r) => s + r.g.score, 0), pct = Math.round(100 * pts / nq);
    const per = {}; res.forEach(r => { const p = per[r.q.ch] = per[r.q.ch] || { s: 0, n: 0 }; p.s += r.g.score; p.n++; });
    S.tests.push({ t: Date.now(), n: total, pct, scope: opt.scope, lbl: opt.lbl, per }); opens.forEach(r => { if (r.a.trim()) S.open[openKey(r.q.o)] = r.a; }); save();
    const gper = groups().map(g => ({ g, s: 0, n: 0 })); Object.entries(per).forEach(([c, p]) => { const x = gper.find(x => x.g.chs.includes(+c)); x.s += p.s; x.n += p.n; }); const rows = gper.filter(x => x.n);
    const msg = pct >= 85 ? '🏆 Uitstekend! Je beheerst dit goed.' : pct >= 70 ? '🎉 Goed gedaan. Bekijk de foute vragen nog even.' : pct >= 50 ? '👍 Voldoende, maar er is nog winst: herhaal de zwakste hoofdstukken.' : '💪 Nog niet op niveau — dat is net waarvoor je oefent. Werk de foute vragen na.';
    const weak = rows.slice().sort((a, b) => a.s / a.n - b.s / b.n)[0];
    app.innerHTML = `${crumbs([['Start', base()], ['Toets', base() + '/toets'], ['Resultaat']])}<h1>Resultaat</h1>
    <div class="card"><div class="big">${pct}%</div><p>${pts.toFixed(1).replace('.0', '')} van ${nq} punten (deelpunten voor gedeeltelijk juiste vragen)</p>${opens.length ? '<p>✍️ De open vragen tellen niet mee in dit percentage. Kijk ze onderaan zelf na.</p>' : ''}<p>${msg}</p>
    <h3>${C.parts ? 'Per deel' : 'Per hoofdstuk'}</h3>${rows.map(p => `<div class="row"><span style="width:55%">${p.g.title}</span><div class="bar sp ${p.s / p.n >= .7 ? 'ok' : ''}"><i style="width:${Math.round(100 * p.s / p.n)}%"></i></div><b>${Math.round(100 * p.s / p.n)}%</b></div>`).join('')}
    ${rows.length > 1 && weak.s / weak.n < .7 ? `<p style="margin-top:.8rem">👉 Meeste winst: <b>${weak.g.title}</b>. ${weak.g.ch && (weak.g.ch.lesson || []).length ? `<a href="${base()}/les/${weak.g.sel}/0">Herlezen</a> of ` : ''}<a href="${base()}/oefen/${weak.g.sel}">Oefenen</a>.</p>` : ''}
    <div class="row"><a class="btn pri" href="${base()}/oefen/fouten">🔁 Foute vragen oefenen</a><a class="btn" href="${base()}/toets">Nieuwe toets</a></div></div>
    <h2>Nabespreking</h2>` + res.map((r, i) => `<div class="card"><span class="pill ${r.g.ok ? 'ok' : 'warn'}">Vraag ${i + 1} · ${pre(IDX.ch[r.q.ch])}${IDX.ch[r.q.ch].title}</span>${r.q.scenario ? `<div class="scen" style="margin-top:.6rem">${r.q.scenario}</div>` : ''}<div id="rv${i}" style="margin-top:.6rem"></div></div>`).join('') + opens.map((r, i) => `<div class="card"><span class="pill warn">Open vraag · ${chLabel(r.q.ch)}</span>${r.q.scenario ? `<div class="scen" style="margin-top:.6rem">${r.q.scenario}</div>` : ''}<div class="qtext" style="margin-top:.6rem">${r.q.o.prompt}</div><div class="scen" style="white-space:pre-wrap">${esc(r.a) || '<i>Geen antwoord</i>'}</div><div id="ro${i}"></div></div>`).join('');
    opens.forEach((r, i) => reviewOpen($('#ro' + i), r.q.o, r.a, sc => { if (r.a.trim()) saveOpen(r.q.o, sc); }));
    res.forEach((r, i) => renderQ($('#rv' + i), r.q, { ans: r.a, locked: true }));
    window.scrollTo(0, 0);
  }
  draw();
}

/* --- fouten / begrippen --- */
function glossary() {
  app.innerHTML = `${crumbs([['Start', base()], ['Begrippen']])}<h1>📚 Begrippenlijst</h1><p class="sub">Alle flashcards in één overzicht. Zoek of blader per hoofdstuk. (Tip: dek het antwoord af en test jezelf!)</p><input type="search" id="s" placeholder="Zoek een begrip…"><div id="gl"></div>`;
  const draw = f => { f = f.toLowerCase(); $('#gl').innerHTML = C.chapters.map(c => { const cs = chCards(c.n).filter(x => !f || (x.f + ' ' + x.b).toLowerCase().includes(f)); return cs.length ? `<h2>${pre(c)}${c.title}</h2><dl class="gl">${cs.map(x => `<dt>${x.f}</dt><dd>${x.b}</dd>`).join('')}</dl>` : ''; }).join('') || '<p>Niets gevonden.</p>'; };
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
    case 'open': a ? openPractice(a) : openLanding(); break;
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
