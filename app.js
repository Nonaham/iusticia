'use strict';
/* ===================== Iustitia – študijný denník ===================== */
const KEY = 'iustitia.v1';
const DAYS = ['Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota', 'Nedeľa'];
const DAYS_S = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
const MONTHS = ['Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún', 'Júl', 'August', 'September', 'Október', 'November', 'December'];
const MONTHS_G = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const PALETTE = ['#c0392b', '#2e6fdb', '#1f9d73', '#b8860b', '#8e44ad', '#d35400', '#16a0b5', '#c2185b', '#5d6d7e'];
const KINDS = {
  skuska: ['Skúška', '#d64545'], termin: ['Termín / odovzdanie', '#e08a1e'], prednaska: ['Prednáška / seminár', '#3b82d6'],
  prax: ['Prax / súd', '#8b5cf6'], osobne: ['Osobné', '#22a06b']
};
const LKINDS = ['Prednáška', 'Seminár', 'Cvičenie', 'Konzultácia', 'Iné'];
const DOC_CATS = ['Skriptá', 'Zákony', 'Judikatúra', 'Poznámky z prednášok', 'Seminárne práce', 'Vzory podaní', 'Iné'];
const GRADES = { A: 1, B: 1.5, C: 2, D: 2.5, E: 3, FX: 4 };
const MAXIMS = [
  ['Ignorantia iuris nocet', 'Neznalosť práva škodí.'], ['Pacta sunt servanda', 'Zmluvy sa majú dodržiavať.'],
  ['Audiatur et altera pars', 'Nech je vypočutá aj druhá strana.'], ['Nullum crimen, nulla poena sine lege', 'Niet trestného činu ani trestu bez zákona.'],
  ['In dubio pro reo', 'V pochybnostiach v prospech obvineného.'], ['Lex specialis derogat legi generali', 'Osobitný zákon ruší všeobecný.'],
  ['Lex posterior derogat legi priori', 'Neskorší zákon ruší skorší.'], ['Ubi societas, ibi ius', 'Kde je spoločnosť, tam je právo.'],
  ['Dura lex, sed lex', 'Zákon je tvrdý, ale je to zákon.'], ['Nemo iudex in causa sua', 'Nikto nesmie byť sudcom vo vlastnej veci.'],
  ['Ne bis in idem', 'Dvakrát o tom istom nie.'], ['Vigilantibus iura scripta sunt', 'Práva sú písané pre bdelých.'],
  ['Iura novit curia', 'Súd pozná právo.'], ['Qui tacet consentire videtur', 'Kto mlčí, zdá sa, že súhlasí.'],
  ['Rebus sic stantibus', 'Za nezmenených okolností.'], ['Fiat iustitia et pereat mundus', 'Nech sa deje spravodlivosť, aj keby zahynul svet.'],
  ['Summum ius, summa iniuria', 'Najvyššie právo je najvyššia krivda.'], ['Nulla poena sine culpa', 'Niet trestu bez viny.'],
  ['Actori incumbit probatio', 'Dôkazné bremeno nesie žalobca.'], ['Res iudicata pro veritate accipitur', 'Právoplatne rozhodnutá vec sa pokladá za pravdu.'],
  ['Nemo plus iuris ad alium transferre potest quam ipse habet', 'Nikto nemôže previesť na iného viac práv, než sám má.'],
  ['Cogitationis poenam nemo patitur', 'Za myšlienky nikto netrpí trest.']
];

/* ---------- pomocné funkcie ---------- */
const $ = (s, r = document) => r.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const wd = d => (d.getDay() + 6) % 7;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtShort = s => { const d = parse(s); return `${d.getDate()}. ${d.getMonth() + 1}.`; };
const fmtDate = s => { const d = parse(s); return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`; };
const fmtLong = d => `${DAYS[wd(d)]}, ${d.getDate()}. ${MONTHS_G[d.getMonth()]} ${d.getFullYear()}`;
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
const tmin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const pl = (n, a) => n === 1 ? a[0] : (n >= 2 && n <= 4) ? a[1] : a[2];
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const dayOfYear = d => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
const fmtSize = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' kB' : (b / 1048576).toFixed(1) + ' MB';
const inDays = n => n < 0 ? `pred ${-n} ${pl(-n, ['dňom', 'dňami', 'dňami'])}` : n === 0 ? 'dnes' : n === 1 ? 'zajtra' : `o ${n} ${pl(n, ['deň', 'dni', 'dní'])}`;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- stav ---------- */
const blank = () => ({
  subjects: [], tasks: [], events: [], lessons: [], habits: [], cards: [], notes: [], sessions: [], folders: [], claims: [], tcases: [],
  settings: { theme: 'auto', name: '', workMin: 25, breakMin: 5, aiProvider: 'gemini', geminiModel: 'gemini-2.5-flash' }
});
const SEED = [['Rímske právo', 6, '#c0392b'], ['Ústavné právo', 5, '#2e6fdb'], ['Teória práva', 5, '#1f9d73'], ['Dejiny štátu a práva', 4, '#b8860b'], ['Občianske právo hmotné', 6, '#8e44ad'], ['Trestné právo hmotné', 5, '#d35400']];
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) { const b = blank(); return Object.assign(b, s, { settings: Object.assign(b.settings, s.settings) }); }
  } catch (e) { }
  const s = blank();
  s.subjects = SEED.map(([name, credits, color]) => ({ id: uid(), name, credits, color, grade: '', teacher: '' }));
  return s;
}
let S = load();
/* značky zmien: každá položka si pamätá čas poslednej úpravy (_m) a zmazané položky sa zapíšu do S.del – vďaka tomu sa synchronizácia vie správne zlúčiť po položkách */
const SCOLL = ['subjects', 'tasks', 'events', 'lessons', 'habits', 'cards', 'notes', 'sessions', 'folders', 'claims', 'tcases'];
const SNAP = {};
const jsonNoM = x => JSON.stringify(x, (k, v) => k === '_m' ? undefined : v);
function snapReset() { SCOLL.forEach(k => { SNAP[k] = new Map((S[k] || []).map(x => [x.id, jsonNoM(x)])); }); }
function stamp() {
  try {
    const now = Date.now(); S.del = S.del || {};
    SCOLL.forEach(k => {
      const prev = SNAP[k] || new Map(), cur = new Map();
      (S[k] || []).forEach(x => { const j = jsonNoM(x); cur.set(x.id, j); if (prev.get(x.id) !== j) x._m = now; });
      prev.forEach((j, id) => { if (!cur.has(id)) S.del[id] = now; });
      SNAP[k] = cur;
    });
    for (const [id, t] of Object.entries(S.del)) if (now - t > 90 * 864e5) delete S.del[id];
  } catch (e) { }
}
snapReset();
function save() { stamp(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('⚠️ Nepodarilo sa uložiť dáta (plné úložisko?)'); } try { syncTouch(); } catch (e) { } }
const subj = id => S.subjects.find(s => s.id === id);
const chip = id => { const s = subj(id); return s ? `<span class="chip" style="--c:${s.color}">${esc(s.name)}</span>` : ''; };
const subjOpts = (blankLabel = '— bez predmetu —') => (blankLabel ? [['', blankLabel]] : []).concat(S.subjects.map(s => [s.id, s.name + (s.sem ? ' · ' + s.sem : '')]));

const ui = {
  taskFilter: 'dnes', cal: { y: new Date().getFullYear(), m: new Date().getMonth() }, sel: today(),
  docQ: '', docSubj: '', docCat: '', cardSubj: '', study: null, noteSel: null
};

/* ---------- IndexedDB (dokumenty) ---------- */
let docs = [];
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('iustitia-docs', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('docs', { keyPath: 'id' });
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  st(mode) { return this.db.transaction('docs', mode).objectStore('docs'); },
  req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  all() { return this.req(this.st('readonly').getAll()); },
  put(d, keep) { if (!keep) { d.mod = Date.now(); try { SYNC.docsDirty = true; syncSoon(); } catch (e) { } } return this.req(this.st('readwrite').put(d)); },
  del(id) { try { SYNC.docsDirty = true; } catch (e) { } return this.req(this.st('readwrite').delete(id)); },
  clear() { return this.req(this.st('readwrite').clear()); }
};

/* ---------- modálne okno s formulárom ---------- */
function subjectsNeeded() { if (!S.subjects.length) { toast('Najprv pridaj aspoň jeden predmet'); location.hash = 'predmety'; return true; } return false; }
function fieldHtml(f, v) {
  v = v ?? f.value ?? '';
  const req = f.req ? 'required' : '';
  let inp;
  if (f.type === 'select') inp = `<select name="${f.name}" ${req}>${f.options.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
  else if (f.type === 'textarea') inp = `<textarea name="${f.name}" rows="3" ${req}>${esc(v)}</textarea>`;
  else inp = `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" ${req} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.step ? `step="${f.step}"` : ''} ${f.ph ? `placeholder="${esc(f.ph)}"` : ''}>`;
  return `<label class="fld ${f.half ? 'half' : ''}"><span>${f.label}</span>${inp}</label>`;
}
function openForm(title, fields, vals, onSave, onDelete, saveLabel = 'Uložiť') {
  const dlg = document.createElement('dialog'); dlg.className = 'modal';
  dlg.innerHTML = `<form method="dialog"><h3>${title}</h3><div class="fgrid">${fields.map(f => fieldHtml(f, (vals || {})[f.name])).join('')}</div>
  <div class="row end">${onDelete ? '<button type="button" class="btn danger" data-del style="margin-right:auto">Zmazať</button>' : ''}<button type="button" class="btn ghost" data-close>Zrušiť</button><button class="btn primary">${saveLabel}</button></div></form>`;
  document.body.append(dlg); dlg.showModal();
  dlg.addEventListener('close', () => dlg.remove());
  $('[data-close]', dlg).onclick = () => dlg.close();
  if (onDelete) $('[data-del]', dlg).onclick = () => { if (confirm('Naozaj zmazať?')) { onDelete(); dlg.close(); } };
  $('form', dlg).onsubmit = e => {
    e.preventDefault(); const fd = new FormData(e.target), o = {};
    fields.forEach(f => o[f.name] = fd.get(f.name));
    if (onSave(o) !== false) dlg.close();
  };
  const first = $('input:not([type=hidden]),textarea', dlg); if (first && !vals) first.focus();
}

/* ====================== ÚLOHY ====================== */
const taskSort = (a, b) => (a.done - b.done) || ((a.date || '9') < (b.date || '9') ? -1 : (a.date || '9') > (b.date || '9') ? 1 : 0) || (a.prio - b.prio);
function taskRow(x) {
  const t = today(), od = !x.done && x.date && x.date < t;
  return `<li class="task ${x.done ? 'done' : ''}"><button class="chk" data-act="task-toggle" data-id="${x.id}" aria-label="Hotovo">${x.done ? '✓' : ''}</button>
  <div class="tbody"><div class="ttext">${esc(x.text)}</div><div class="tmeta">${chip(x.subjectId)}${x.date ? `<span class="dchip ${od ? 'bad' : ''}">📅 ${x.date === t ? 'dnes' : fmtShort(x.date)}${od ? ' – po termíne' : ''}</span>` : ''}${x.prio == 1 ? '<span class="prio p1">Vysoká</span>' : x.prio == 3 ? '<span class="prio p3">Nízka</span>' : ''}</div></div>
  <button class="icon" data-act="task-edit" data-id="${x.id}" title="Upraviť">✎</button><button class="icon" data-act="task-del" data-id="${x.id}" title="Zmazať">✕</button></li>`;
}
function taskAddForm(compact) {
  return `<form class="addtask" data-form="task-add"><input name="text" placeholder="Nová úloha… (napr. Prečítať §§ 1–50 OZ)" required autocomplete="off">
  ${compact ? `<input type="hidden" name="date" value="${today()}">` : `<input type="date" name="date" value="${today()}">`}
  <select name="prio"><option value="1">❗ Vysoká</option><option value="2" selected>Normálna</option><option value="3">Nízka</option></select>
  <select name="subjectId">${subjOpts().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select>
  <button class="btn primary">Pridať</button></form>`;
}
function habitBox() {
  const t = today();
  return `<section class="card"><div class="ch"><h2>🔁 Denné návyky</h2><button class="btn sm" data-act="habit-add">＋ Pridať</button></div>
  ${S.habits.length ? S.habits.map(h => { const on = !!h.log[t], st = streak(h); return `<div class="habit"><button class="chk" style="${on ? 'background:var(--ok);border-color:var(--ok)' : ''}" data-act="habit-toggle" data-id="${h.id}">${on ? '✓' : ''}</button><div style="flex:1">${esc(h.text)}</div>${st ? `<span class="streak">🔥 ${st}</span>` : ''}<button class="icon" data-act="habit-del" data-id="${h.id}">✕</button></div>`; }).join('') : '<div class="empty small">Pridaj si návyky, ktoré chceš robiť každý deň – napr. „Prečítať 10 strán“, „Zopakovať kartičky“.</div>'}</section>`;
}
function streak(h) { let d = today(), n = 0; if (!h.log[d]) d = addDays(d, -1); while (h.log[d]) { n++; d = addDays(d, -1); } return n; }
function taskFilters() {
  const t = today();
  return {
    dnes: x => x.date === t || (!x.done && x.date && x.date < t),
    buduce: x => !x.done && x.date && x.date > t,
    bez: x => !x.done && !x.date,
    hotove: x => x.done,
    vsetko: () => true
  };
}
function vTasks() {
  const F = taskFilters(), names = { dnes: 'Dnes', buduce: 'Nadchádzajúce', bez: 'Bez termínu', hotove: 'Hotové', vsetko: 'Všetko' };
  const list = S.tasks.filter(F[ui.taskFilter]).sort(taskSort);
  return `<header class="page-h"><div><p class="eyebrow">Každodenný plán</p><h1>Úlohy</h1></div>
  ${S.tasks.some(x => x.done) ? '<button class="btn" data-act="task-clear">Vyčistiť hotové</button>' : ''}</header>
  <div class="grid2" style="grid-template-columns:minmax(0,2fr) minmax(300px,1fr)"><section class="card">${taskAddForm(false)}
  <div class="tabs">${Object.keys(names).map(k => `<button class="tab ${ui.taskFilter === k ? 'on' : ''}" data-act="task-filter" data-k="${k}">${names[k]}<b>${S.tasks.filter(F[k]).length}</b></button>`).join('')}</div>
  <ul class="list">${list.length ? list.map(taskRow).join('') : '<div class="empty"><b>🎉</b>Tu nič nie je. Čistý stôl!</div>'}</ul></section>${habitBox()}</div>`;
}

/* ====================== PREHĽAD ====================== */
function vDash() {
  const now = new Date(), t = today(), h = now.getHours(), nm = h * 60 + now.getMinutes();
  const greet = h < 10 ? 'Dobré ráno' : h < 18 ? 'Dobrý deň' : 'Dobrý večer';
  const tt = S.tasks.filter(x => x.date === t || (!x.done && x.date && x.date < t)).sort(taskSort);
  const done = tt.filter(x => x.done).length;
  const exam = occ(t, addDays(t, 400)).filter(e => e.kind === 'skuska').sort(evSort)[0];
  const mins = S.sessions.filter(s => s.date === t).reduce((a, s) => a + s.min, 0);
  const les = lessonsFor(curSem()).filter(l => l.day === wd(now)).sort((a, b) => tmin(a.start) - tmin(b.start));
  const up = occ(t, addDays(t, 30)).sort(evSort).slice(0, 6);
  const mx = MAXIMS[dayOfYear(now) % MAXIMS.length];
  const nameBit = S.settings.name ? `, ${esc(S.settings.name)}` : '';
  const left = tt.length - done, sub = [left ? `${left} ${pl(left, ['úloha', 'úlohy', 'úloh'])} na dnes` : (tt.length ? 'Dnešné úlohy máš hotové 🎉' : 'Dnes zatiaľ nič nemáš naplánované'), les.length ? `${les.length} ${pl(les.length, ['hodina', 'hodiny', 'hodín'])} v rozvrhu` : '', exam ? `skúška ${inDays(diffDays(exam.date, t))}` : ''].filter(Boolean).join(' · ');
  return `<section class="hero"><a href="#nastavenia" class="hero-av" title="Upraviť profil">${avatarHtml('xl')}</a>
    <div class="hero-t"><p class="eyebrow">${fmtLong(now)}</p><h1>${greet}${S.settings.name ? `, <span>${esc(S.settings.name)}</span>` : ''}</h1><p class="hero-sub">${sub}</p></div>
    <div class="hero-act"><button class="btn gold" data-act="ev-add" data-date="${t}">＋ Udalosť</button><a class="btn glass" href="#ulohy">＋ Úloha</a><a class="btn glass" href="#sustredenie">▶ Sústredenie</a></div></section>
  <section class="stats">
    <div class="stat"><small>Úlohy dnes</small><b>${done} / ${tt.length}</b><span>${tt.length ? (done === tt.length ? 'Všetko hotové 🎉' : `ešte ${tt.length - done} ${pl(tt.length - done, ['úloha', 'úlohy', 'úloh'])}`) : 'žiadne naplánované'}</span></div>
    <div class="stat"><small>Najbližšia skúška</small><b>${exam ? inDays(diffDays(exam.date, t)) : '—'}</b><span>${exam ? esc(exam.title) + ' · ' + fmtShort(exam.date) : 'pridaj ju v kalendári'}</span></div>
    <div class="stat"><small>Sústredenie dnes</small><b>${mins} min</b><span>${mins >= 120 ? 'Skvelá práca! 💪' : 'pomodoro v sekcii Sústredenie'}</span></div>
    <div class="stat"><small>Dokumenty</small><b>${docs.length}</b><span>${fmtSize(docs.reduce((a, d) => a + d.size, 0))} uložených</span></div>
  </section>
  <div class="grid2">
    <section class="card"><div class="ch"><h2>🕘 Dnešný rozvrh</h2><a href="#rozvrh" class="small">celý rozvrh →</a></div>
      ${les.length ? les.map(l => { const s = subj(l.subjectId), live = nm >= tmin(l.start) && nm < tmin(l.end), past = nm >= tmin(l.end); return `<div class="les ${live ? 'live' : ''} ${past ? 'past' : ''}" style="--c:${s?.color || '#888'}"><div class="tm">${l.start}–${l.end}</div><div class="bar"></div><div style="flex:1"><b>${esc(s?.name || '?')}</b>${live ? '<span class="live-tag">PRÁVE TERAZ</span>' : ''}<div class="muted small">${esc(l.kind)}${l.room ? ' · ' + esc(l.room) : ''}${l.teacher ? ' · ' + esc(l.teacher) : ''}</div></div></div>`; }).join('')
      : `<div class="empty"><b>${S.lessons.length ? '🌴' : '📥'}</b>${S.lessons.length ? 'Dnes nemáš žiadne hodiny.' : 'Zatiaľ nemáš rozvrh. <a href="#rozvrh">Importuj ho</a> alebo ho pridaj ručne.'}</div>`}</section>
    <section class="card"><div class="ch"><h2>✅ Úlohy na dnes</h2><a href="#ulohy" class="small">všetky →</a></div>${taskAddForm(true)}
      <ul class="list">${tt.length ? tt.map(taskRow).join('') : '<div class="empty small">Na dnes nič nemáš. Pridaj úlohu hore.</div>'}</ul></section>
    <section class="card"><div class="ch"><h2>📅 Najbližšie termíny</h2><button class="btn sm" data-act="ev-add" data-date="${t}">＋ Pridať</button></div>
      ${up.length ? up.map(e => evRow(e, true)).join('') : '<div class="empty small">Žiadne termíny na najbližších 30 dní.</div>'}</section>
    ${habitBox()}
  </div>
  <blockquote class="maxim"><q>${mx[0]}</q><span>${mx[1]}</span></blockquote>`;
}

/* ====================== KALENDÁR ====================== */
const evSort = (a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '');
const eventsOn = k => occ(k, k).sort(evSort);   // vrátane opakujúcich sa udalostí
function evRow(e, showDate) {
  const k = KINDS[e.kind] || KINDS.osobne, t = today();
  return `<div class="evrow" style="--c:${k[1]}"><div class="bar"></div><div class="grow"><b>${esc(e.title)}</b>
  <div class="muted small">${showDate ? `${fmtShort(e.date)} · ${inDays(diffDays(e.date, t))}` : ''}${e.time ? (showDate ? ' · ' : '') + e.time : ''} ${showDate || e.time ? '·' : ''} ${k[0]}</div>${chip(e.subjectId)}${e.note ? `<div class="small muted">${esc(e.note)}</div>` : ''}</div>
  <button class="icon" data-act="ev-edit" data-id="${e.id}">✎</button></div>`;
}
function vCal() {
  const { y, m } = ui.cal, first = new Date(y, m, 1), start = new Date(y, m, 1 - wd(first)), t = today();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = ymd(d), evs = eventsOn(k), tk = S.tasks.filter(x => x.date === k && !x.done).length;
    cells += `<div class="cell ${d.getMonth() !== m ? 'out' : ''} ${k === t ? 'today' : ''} ${k === ui.sel ? 'sel' : ''}" data-act="cal-sel" data-date="${k}"><div class="dn">${d.getDate()}</div>
    ${evs.slice(0, 3).map(e => `<div class="ev" style="--c:${(KINDS[e.kind] || KINDS.osobne)[1]}">${e.time ? e.time + ' ' : ''}${esc(e.title)}</div>`).join('')}${evs.length > 3 ? `<div class="more">+${evs.length - 3} ďalšie</div>` : ''}${tk ? `<div class="tdot">✓ ${tk} ${pl(tk, ['úloha', 'úlohy', 'úloh'])}</div>` : ''}</div>`;
  }
  const sd = parse(ui.sel), les = lessonsFor(curSem(sd)).filter(l => l.day === wd(sd)).sort((a, b) => tmin(a.start) - tmin(b.start)), tks = S.tasks.filter(x => x.date === ui.sel);
  return `<header class="page-h"><div><p class="eyebrow">Plánovanie</p><h1>Kalendár</h1></div><button class="btn primary" data-act="ev-add" data-date="${ui.sel}">＋ Nová udalosť</button></header>
  <div class="calwrap"><section class="card"><div class="calhead"><div class="row"><button class="btn sm" data-act="cal-prev">‹</button><button class="btn sm" data-act="cal-next">›</button><button class="btn sm" data-act="cal-today">Dnes</button></div><h2>${MONTHS[m]} ${y}</h2>
  <div class="row wrap small muted" style="justify-content:flex-end">${Object.values(KINDS).map(k => `<span class="chip" style="--c:${k[1]}">${k[0]}</span>`).join('')}</div></div>
  <div class="calgrid">${DAYS_S.map(d => `<div class="dow">${d}</div>`).join('')}${cells}</div></section>
  <section class="card"><h2>${fmtLong(sd)}</h2>
  <div class="sec-t">Udalosti</div>${eventsOn(ui.sel).map(e => evRow(e)).join('') || '<div class="muted small">Žiadne udalosti.</div>'}
  <div class="sec-t">Úlohy s termínom</div>${tks.length ? `<ul class="list">${tks.map(taskRow).join('')}</ul>` : '<div class="muted small">Žiadne úlohy.</div>'}
  <div class="sec-t">Rozvrh (${DAYS[wd(sd)].toLowerCase()})</div>${les.length ? les.map(l => { const s = subj(l.subjectId); return `<div class="les" style="--c:${s?.color || '#888'}"><div class="tm" style="width:86px">${l.start}–${l.end}</div><div class="bar"></div><div><b>${esc(s?.name || '?')}</b><div class="muted small">${esc(l.kind)}${l.room ? ' · ' + esc(l.room) : ''}</div></div></div>`; }).join('') : '<div class="muted small">V tento deň nemáš hodiny.</div>'}</section></div>`;
}
function evForm(e, date) {
  const fields = [
    { name: 'title', label: 'Názov', req: 1, ph: 'napr. Skúška z rímskeho práva' },
    { name: 'date', label: 'Dátum', type: 'date', req: 1, half: 1 }, { name: 'time', label: 'Čas (nepovinné)', type: 'time', half: 1 },
    { name: 'kind', label: 'Druh', type: 'select', options: Object.entries(KINDS).map(([k, v]) => [k, v[0]]), half: 1 },
    { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(), half: 1 },
    { name: 'note', label: 'Poznámka', type: 'textarea' }];
  openForm(e ? 'Upraviť udalosť' : 'Nová udalosť', fields, e || { date, kind: 'termin' }, v => {
    if (e) Object.assign(e, v); else S.events.push({ id: uid(), ...v });
    ui.sel = v.date; save(); render();
  }, e && (() => { S.events = S.events.filter(x => x !== e); save(); render(); }));
}

/* ====================== ROZVRH ====================== */
function lessonColor(l) { return subj(l.subjectId)?.color || '#888'; }
const LICON = { 'Prednáška': '🎓', 'Seminár': '💬', 'Cvičenie': '✍️', 'Konzultácia': '🤝', 'Iné': '📌' };
/* „práve teraz“ / „ďalšia hodina“ – prvý nasledujúci blok v rozvrhu */
function ttNext(LS) {
  const now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), td = wd(now);
  for (let k = 0; k < 7; k++) {
    const d = (td + k) % 7, ls = LS.filter(l => l.day === d).sort((a, b) => tmin(a.start) - tmin(b.start));
    for (const l of ls) {
      if (k === 0 && nm >= tmin(l.end)) continue;
      if (k === 0 && nm >= tmin(l.start)) return { l, live: true, left: tmin(l.end) - nm };
      return { l, live: false, k, wait: k === 0 ? tmin(l.start) - nm : null };
    }
  }
  return null;
}
function ttBanner(LS) {
  const n = ttNext(LS); if (!LS.length) return '';
  const mins = LS.reduce((a, l) => a + tmin(l.end) - tmin(l.start), 0), hrs = (mins / 60).toFixed(mins % 60 ? 1 : 0).replace('.', ',');
  const dur = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + ' min' : ''}` : `${m} min`;
  let txt = '';
  if (n) { const s = subj(n.l.subjectId); txt = n.live
    ? `<span class="ttb-tag live">PRÁVE TERAZ</span><b>${esc(s?.name || '?')}</b><span class="muted">${esc(n.l.kind)}${n.l.room ? ' · ' + esc(n.l.room) : ''} · ešte ${dur(n.left)}</span>`
    : `<span class="ttb-tag">ĎALŠIA HODINA</span><b>${esc(s?.name || '?')}</b><span class="muted">${n.k === 0 ? 'o ' + dur(n.wait) : n.k === 1 ? 'zajtra ' + n.l.start : DAYS[n.l.day].toLowerCase() + ' ' + n.l.start}${n.l.room ? ' · ' + esc(n.l.room) : ''}</span>`; }
  return `<div class="ttbanner" style="--c:${n ? lessonColor(n.l) : 'var(--gold)'}"><div class="ttb-l">${txt}</div><div class="ttb-r"><span><b>${LS.length}</b> ${pl(LS.length, ['hodina', 'hodiny', 'hodín'])}</span><span><b>${hrs}</b> h týždenne</span></div></div>`;
}
function vTT() {
  const sem = ui.ttSem || curSem(), LS = lessonsFor(sem), semTabs = `<div class="seg ttseg">${['ZS', 'LS'].map(k => `<button class="${sem === k ? 'on' : ''}" data-act="tt-sem" data-k="${k}">${SEMS[k][1]} ${SEMS[k][0]} <b>${lessonsFor(k).length}</b></button>`).join('')}</div>`;
  const days = [0, 1, 2, 3, 4]; if (LS.some(l => l.day === 5)) days.push(5); if (LS.some(l => l.day === 6)) days.push(6);
  let s0 = 7 * 60, e0 = 19 * 60; LS.forEach(l => { s0 = Math.min(s0, Math.floor(tmin(l.start) / 60) * 60); e0 = Math.max(e0, Math.ceil(tmin(l.end) / 60) * 60); });
  const PX = 1.05, H = (e0 - s0) * PX, now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), td = wd(now);
  let hrs = ''; for (let m = s0; m <= e0; m += 60) hrs += `<i style="top:${(m - s0) * PX}px">${pad(m / 60)}:00</i>`;
  const head = `<div class="th"></div>` + days.map(d => `<div class="th ${d === td ? 'now' : ''}"><small>${DAYS_S[d]}</small><b>${DAYS[d]}</b>${d === td ? '<em>dnes</em>' : ''}</div>`).join('');
  const cols = days.map(d => `<div class="tcol ${d === td ? 'now' : ''}" data-act="tt-slot" data-day="${d}" data-s0="${s0}" data-px="${PX}" style="height:${H}px;--hp:${60 * PX}">
    ${LS.filter(l => l.day === d).map(l => {
      const s = subj(l.subjectId), live = d === td && nm >= tmin(l.start) && nm < tmin(l.end), past = d === td && nm >= tmin(l.end), h = (tmin(l.end) - tmin(l.start)) * PX - 3;
      return `<div class="lesson ${live ? 'live' : ''} ${past ? 'past' : ''} ${h < 46 ? 'short' : ''}" data-act="les-edit" data-id="${l.id}" style="top:${(tmin(l.start) - s0) * PX}px;height:${h}px;--c:${lessonColor(l)}"><b>${LICON[l.kind] || '📌'} ${esc(s?.name || '?')}</b><div class="lt">${l.start}–${l.end}${l.room ? ' · 📍 ' + esc(l.room) : ''}</div><div class="lt">${esc(l.kind)}${l.teacher ? ' · ' + esc(l.teacher) : ''}</div></div>`; }).join('')}
    ${d === td && nm >= s0 && nm <= e0 ? `<div class="nowline" style="top:${(nm - s0) * PX}px"></div>` : ''}</div>`).join('');
  return `<header class="page-h"><div><p class="eyebrow">Týždeň</p><h1>Rozvrh</h1></div>
  <div class="row wrap"><input type="file" id="ttfile" hidden accept=".ics,.csv,.txt" data-change="tt-file">
  <button class="btn" data-act="tt-import">📥 Importovať (.ics / .csv)</button><button class="btn" data-act="tt-template">CSV šablóna</button>
  ${LS.length ? '<button class="btn danger" data-act="tt-clear">Vymazať rozvrh</button>' : ''}<button class="btn primary" data-act="les-add">＋ Pridať hodinu</button></div></header>
  ${S.lessons.length ? '' : `<section class="card" style="margin-bottom:18px"><h2>Ako dostať rozvrh dovnútra?</h2><ol class="muted" style="line-height:1.8"><li><b>Súbor kalendára (.ics)</b> – ak ti škola/AIS umožňuje export rozvrhu do kalendára, stiahni súbor a klikni na „Importovať“.</li><li><b>Tabuľka (.csv)</b> – stiahni „CSV šablónu“, otvor ju v Exceli, vypíš hodiny (stĺpce: deň, od, do, predmet, miestnosť, vyučujúci, typ) a importuj.</li><li><b>Ručne</b> – tlačidlo „Pridať hodinu“. Predmety sa pri importe vytvoria automaticky.</li></ol></section>`}
  <div class="ttbar">${semTabs}<span class="muted small ttbar-h">Klikni do prázdneho miesta pre novú hodinu</span></div>${ttBanner(LS)}
  <section class="card ttwrap"><div class="tt" style="--n:${days.length}"><div style="display:contents">${head}</div><div class="hrs" style="height:${H}px">${hrs}</div>${cols}</div></section>${ttMobile(LS)}`;
}
function ttMobile(LS) {          // rozvrh ako zoznam po dňoch (zobrazuje sa len na telefóne)
  const td = wd(new Date()), days = [0, 1, 2, 3, 4, 5, 6].filter(d => d < 5 || LS.some(l => l.day === d));
  return `<div class="ttm">${days.map(d => {
    const ls = LS.filter(l => l.day === d).sort((a, b) => tmin(a.start) - tmin(b.start));
    return `<section class="card ${d === td ? 'today' : ''}"><div class="ch"><h2>${DAYS[d]}${d === td ? ' <span class="live-tag" style="background:var(--gold);color:#1b1608">DNES</span>' : ''}</h2><span class="muted small">${ls.length} ${pl(ls.length, ['hodina', 'hodiny', 'hodín'])}</span></div>
    ${ls.length ? ls.map(l => { const s = subj(l.subjectId); return `<div class="les" data-act="les-edit" data-id="${l.id}" style="--c:${lessonColor(l)};cursor:pointer"><div class="tm">${l.start}–${l.end}</div><div class="bar"></div><div style="flex:1;min-width:0"><b>${LICON[l.kind] || '📌'} ${esc(s?.name || '?')}</b><div class="muted small">${esc(l.kind)}${l.room ? ' · ' + esc(l.room) : ''}${l.teacher ? ' · ' + esc(l.teacher) : ''}</div></div></div>`; }).join('') : '<div class="muted small">Voľný deň</div>'}</section>`;
  }).join('')}</div>`;
}
function lessonForm(l, pre) {
  if (subjectsNeeded()) return;
  const fields = [
    { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(''), req: 1 },
    { name: 'day', label: 'Deň', type: 'select', options: DAYS.map((d, i) => [i, d]), half: 1 }, { name: 'kind', label: 'Typ', type: 'select', options: LKINDS, half: 1 },
    { name: 'start', label: 'Od', type: 'time', req: 1, half: 1 }, { name: 'end', label: 'Do', type: 'time', req: 1, half: 1 },
    { name: 'room', label: 'Miestnosť', half: 1 }, { name: 'teacher', label: 'Vyučujúci', half: 1 }];
  openForm(l ? 'Upraviť hodinu' : 'Nová hodina', fields, l || { day: wd(new Date()), start: '08:00', end: '09:30', kind: 'Prednáška', ...pre }, v => {
    if (tmin(v.end) <= tmin(v.start)) { toast('Koniec musí byť po začiatku'); return false; }
    v.day = +v.day; if (l) Object.assign(l, v); else S.lessons.push({ id: uid(), ...v });
    save(); render();
  }, l && (() => { S.lessons = S.lessons.filter(x => x !== l); save(); render(); }));
}
/* import rozvrhu */
const normTime = s => { const m = String(s).match(/(\d{1,2})\s*[:.h]\s*(\d{2})/); return m ? `${pad(+m[1])}:${m[2]}` : null; };
function parseDay(s) {
  const l = String(s).toLowerCase().trim(), n = norm(s);
  if (/^\d$/.test(l) && +l >= 1 && +l <= 7) return +l - 1;
  if (l.startsWith('št') || n.startsWith('stv') || n.startsWith('thu')) return 3;
  const map = { po: 0, mo: 0, ut: 1, tu: 1, st: 2, we: 2, pi: 4, fr: 4, so: 5, sa: 5, ne: 6, su: 6 };
  return map[n.slice(0, 2)] ?? null;
}
function guessKind(s) {
  const n = norm(s);
  if (/prednask|lecture|^p\b/.test(n)) return 'Prednáška'; if (/seminar|^s\b/.test(n)) return 'Seminár';
  if (/cvicen|^c\b|lab/.test(n)) return 'Cvičenie'; if (/konzult/.test(n)) return 'Konzultácia'; return 'Iné';
}
function parseICS(text) {
  const lines = text.replace(/\r/g, '').replace(/\n[ \t]/g, '').split('\n'), out = [], seen = new Set();
  let ev = null;
  const dt = v => { const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/); if (!m) return null; return m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)); };
  const un = s => (s || '').replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  for (const ln of lines) {
    if (ln.startsWith('BEGIN:VEVENT')) ev = {}; else if (ln.startsWith('END:VEVENT') && ev) {
      if (ev.s && ev.e && ev.title) {
        const l = { day: wd(ev.s), start: `${pad(ev.s.getHours())}:${pad(ev.s.getMinutes())}`, end: `${pad(ev.e.getHours())}:${pad(ev.e.getMinutes())}`, title: ev.title, room: ev.room || '', teacher: '', kind: guessKind(ev.title + ' ' + (ev.desc || '')) };
        const k = [l.day, l.start, l.end, l.title].join('|'); if (!seen.has(k) && tmin(l.end) > tmin(l.start)) { seen.add(k); out.push(l); }
      } ev = null;
    } else if (ev) {
      const i = ln.indexOf(':'); if (i < 0) continue; const name = ln.slice(0, i).split(';')[0].toUpperCase(), val = ln.slice(i + 1);
      if (name === 'DTSTART') ev.s = dt(val); else if (name === 'DTEND') ev.e = dt(val); else if (name === 'SUMMARY') ev.title = un(val); else if (name === 'LOCATION') ev.room = un(val); else if (name === 'DESCRIPTION') ev.desc = un(val);
    }
  }
  return out;
}
function csvRows(text, d) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === d) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; rows.push(row); row = []; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
function parseCSV(text) {
  text = text.replace(/^﻿/, ''); const first = text.split('\n')[0];
  const delim = [';', ',', '\t'].map(d => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = csvRows(text, delim); if (!rows.length) return [];
  const keys = { day: ['den', 'day'], start: ['od', 'zac', 'start', 'from'], end: ['do', 'kon', 'end', 'to'], title: ['predmet', 'nazov', 'subject', 'title', 'summary'], room: ['miest', 'room', 'ucebn', 'location'], teacher: ['vyuc', 'ucitel', 'teacher'], kind: ['typ', 'druh', 'type', 'kind'] };
  const hdr = rows[0].map(norm); let idx = {}, hasHdr = false;
  for (const k in keys) { const i = hdr.findIndex(h => keys[k].some(p => h.startsWith(p))); if (i >= 0) { idx[k] = i; hasHdr = true; } }
  if (!hasHdr || idx.day == null || idx.title == null) idx = { day: 0, start: 1, end: 2, title: 3, room: 4, teacher: 5, kind: 6 }, hasHdr = false;
  const out = [];
  rows.slice(hasHdr ? 1 : 0).forEach(r => {
    const day = parseDay(r[idx.day] || ''), st = normTime(r[idx.start] || ''), en = normTime(r[idx.end] || ''), title = (r[idx.title] || '').trim();
    if (day == null || !st || !en || !title || tmin(en) <= tmin(st)) return;
    out.push({ day, start: st, end: en, title, room: (r[idx.room] || '').trim(), teacher: (r[idx.teacher] || '').trim(), kind: r[idx.kind] ? guessKind(r[idx.kind]) : guessKind(title) });
  });
  return out;
}
function importLessons(arr, mode, sem = '') {
  if (mode === 'replace') S.lessons = sem ? S.lessons.filter(l => { const sb = subj(l.subjectId); return sb && sb.sem && sb.sem !== sem; }) : [];
  let added = 0;
  arr.forEach(l => {
    let s = S.subjects.find(x => norm(x.name) === norm(l.title));
    if (!s) { s = { id: uid(), name: l.title, credits: 0, color: PALETTE[S.subjects.length % PALETTE.length], grade: '', teacher: '', sem }; S.subjects.push(s); }
    if (sem && !s.sem) s.sem = sem; const dup = S.lessons.some(x => x.day === l.day && x.start === l.start && x.end === l.end && x.subjectId === s.id);
    if (!dup) { S.lessons.push({ id: uid(), day: l.day, start: l.start, end: l.end, subjectId: s.id, kind: l.kind, room: l.room, teacher: l.teacher }); added++; }
  });
  if (sem) ui.ttSem = sem; save(); render(); toast(`Importovaných hodín: ${added}`);
}
async function readTextSmart(file) {
  const buf = await file.arrayBuffer(); let t = new TextDecoder('utf-8').decode(buf);
  if (t.includes('�')) t = new TextDecoder('windows-1250').decode(buf); return t;
}

/* ====================== DOKUMENTY ====================== */
const ICONS = { pdf: '📕', doc: '📘', docx: '📘', odt: '📘', rtf: '📘', xls: '📗', xlsx: '📗', csv: '📗', ppt: '📙', pptx: '📙', txt: '📄', md: '📄', zip: '🗜️', rar: '🗜️', mp3: '🎧', m4a: '🎧', wav: '🎧', mp4: '🎬' };
const docIcon = d => d.type.startsWith('image/') ? '🖼️' : ICONS[d.name.split('.').pop().toLowerCase()] || '📎';
/* ---------- priečinky ---------- */
const folderOf = d => d.folder || '';
const fById = id => S.folders.find(f => f.id === id);
function fPath(id) { const p = []; let f = fById(id), g = 0; while (f && g++ < 50) { p.unshift(f); f = fById(f.parent); } return p; }
const fPathName = id => fPath(id).map(f => f.name).join(' / ');
function folderOpts(exclude) {
  const bad = new Set();
  if (exclude) { const walk = id => { bad.add(id); S.folders.filter(f => f.parent === id).forEach(f => walk(f.id)); }; walk(exclude); }
  return [['', '📂 Hlavný priečinok'], ...S.folders.filter(f => !bad.has(f.id)).map(f => [f.id, '📁 ' + fPathName(f.id)]).sort((a, b) => a[1].localeCompare(b[1], 'sk'))];
}
function countIn(id) { let n = docs.filter(d => folderOf(d) === id).length; S.folders.filter(f => (f.parent || '') === id).forEach(f => n += countIn(f.id)); return n; }
const isFiltering = () => !!(norm(ui.docQ) || ui.docSubj || ui.docCat);
function filteredDocs() {
  const q = norm(ui.docQ), flt = isFiltering();
  return docs.filter(d => (flt || folderOf(d) === (ui.docFolder || '')) && (!q || norm(d.name).includes(q)) && (!ui.docSubj || d.subjectId === ui.docSubj) && (!ui.docCat || d.cat === ui.docCat))
    .sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || b.added - a.added);
}
function docCard(d, showPath) {
  return `<div class="dcard" draggable="true" data-dragdoc="${d.id}"><div class="top"><span class="ic">${docIcon(d)}</span><div class="nm" data-act="doc-open" data-id="${d.id}" title="Otvoriť">${esc(d.name)}</div><button class="icon star ${d.star ? 'on' : ''}" data-act="doc-star" data-id="${d.id}" title="Obľúbené">${d.star ? '★' : '☆'}</button></div>
  <div class="row wrap">${chip(d.subjectId)}${d.cat ? `<span class="chip" style="--c:#888">${esc(d.cat)}</span>` : ''}</div>
  <div class="muted small">${showPath && folderOf(d) ? '📁 ' + esc(fPathName(folderOf(d))) + ' · ' : ''}${d.remote ? '☁ na serveri · ' : ''}${fmtSize(d.size)} · pridané ${fmtDate(ymd(new Date(d.added)))}</div>
  <div class="acts"><button class="btn sm" data-act="doc-open" data-id="${d.id}">Otvoriť</button>${editKind(d) ? `<button class="btn sm" data-act="doc-editc" data-id="${d.id}">✎ Obsah</button>` : ''}<button class="icon" data-act="doc-ai" data-id="${d.id}" title="Vytvoriť kartičky z dokumentu (AI)">✨</button><button class="btn sm ghost" data-act="doc-dl" data-id="${d.id}">⬇ Stiahnuť</button><button class="icon" data-act="doc-edit" data-id="${d.id}" title="Upraviť / presunúť">✎</button><button class="icon" data-act="doc-del" data-id="${d.id}" title="Zmazať">🗑</button></div></div>`;
}
function docListHtml() {
  const flt = isFiltering(), l = filteredDocs(), cur = ui.docFolder || '';
  const folders = flt ? [] : S.folders.filter(f => (f.parent || '') === cur).sort((a, b) => a.name.localeCompare(b.name, 'sk'));
  const fh = folders.map(f => { const sub = S.folders.filter(x => x.parent === f.id).length; return `<div class="dcard fcard" data-fid="${f.id}" data-act="folder-open" data-id="${f.id}"><div class="top"><span class="ic">📁</span><div class="nm">${esc(f.name)}</div></div><div class="muted small">${countIn(f.id)} ${pl(countIn(f.id), ['dokument', 'dokumenty', 'dokumentov'])}${sub ? ` · ${sub} ${pl(sub, ['priečinok', 'priečinky', 'priečinkov'])}` : ''}</div><div class="acts"><button class="icon" data-act="folder-edit" data-id="${f.id}" title="Premenovať / presunúť">✎</button><button class="icon" data-act="folder-del" data-id="${f.id}" title="Zmazať priečinok">🗑</button></div></div>`; }).join('');
  if (!l.length && !folders.length) return `<div class="empty card" style="grid-column:1/-1"><b>📂</b>${flt ? 'Nič sa nenašlo.' : cur ? 'Tento priečinok je prázdny. Pretiahni sem súbory alebo ich nahraj.' : 'Zatiaľ žiadne dokumenty. Vytvor priečinok alebo nahraj súbory.'}</div>`;
  return fh + l.map(d => docCard(d, flt)).join('');
}
function renderDocList() { const el = $('#doclist'); if (el) { el.innerHTML = docListHtml(); const s = $('#docsum'); if (s) s.textContent = docSum(); } }
const docSum = () => { const l = filteredDocs(); return `${l.length} ${pl(l.length, ['súbor', 'súbory', 'súborov'])} · ${fmtSize(l.reduce((a, d) => a + d.size, 0))}`; };
function vDocs() {
  if (ui.docFolder && !fById(ui.docFolder)) ui.docFolder = '';
  const crumbs = `<nav class="crumbs"><button class="crumb" data-act="folder-open" data-id="" data-fid="">📂 Dokumenty</button>${fPath(ui.docFolder || '').map(f => ` <span class="muted">›</span> <button class="crumb" data-act="folder-open" data-id="${f.id}" data-fid="${f.id}">${esc(f.name)}</button>`).join('')}${isFiltering() ? ' <span class="muted small">· hľadáš vo všetkých priečinkoch</span>' : ''}</nav>`;
  return `<header class="page-h"><div><p class="eyebrow">Úložisko</p><h1>Dokumenty</h1></div><div class="row wrap"><button class="btn" data-act="folder-new">📁 Nový priečinok</button><button class="btn" data-act="doc-new">📝 Nový dokument</button><button class="btn primary" data-act="doc-pick">＋ Nahrať súbory</button></div></header>
  <input type="file" id="docfile" multiple hidden data-change="doc-file">
  ${crumbs}
  <div class="drop" id="drop" data-act="doc-pick"><b>Pretiahni sem súbory</b> alebo klikni – uložia sa do aktuálneho priečinka <small>Dokumenty môžeš presúvať aj ťahaním na priečinok alebo na cestu navrchu. Všetko ostáva len na tvojom počítači.</small></div>
  <div class="filters"><input type="search" placeholder="🔍 Hľadať v dokumentoch (vo všetkých priečinkoch)…" value="${esc(ui.docQ)}" data-input="docQ">
  <select data-change="ui" name="docSubj">${[['', 'Všetky predmety'], ...subjOpts(null)].map(([v, l]) => `<option value="${v}" ${ui.docSubj === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
  <select data-change="ui" name="docCat">${[['', 'Všetky kategórie'], ...DOC_CATS.map(c => [c, c])].map(([v, l]) => `<option value="${esc(v)}" ${ui.docCat === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
  <span class="muted small" id="docsum">${docSum()}</span></div>
  <div class="docgrid" id="doclist">${docListHtml()}</div>`;
}
async function addFiles(files, folder = ui.docFolder || '') {
  let n = 0;
  for (const f of files) {
    const d = { id: uid(), name: f.name, type: f.type || '', size: f.size, subjectId: ui.docSubj || '', cat: ui.docCat || '', folder, star: false, added: Date.now(), blob: f };
    try { await DB.put(d); docs.push(d); n++; } catch (e) { toast('⚠️ Súbor ' + f.name + ' sa nepodarilo uložiť'); }
  }
  if (n) { toast(`Nahrané súbory: ${n}`); render(); }
}
function downloadBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function previewDoc(d) {
  const ext = d.name.split('.').pop().toLowerCase(), url = URL.createObjectURL(d.blob);
  let body = null;
  if (d.type === 'application/pdf' || ext === 'pdf') body = `<iframe class="pv" src="${url}"></iframe>`;
  else if (d.type.startsWith('image/')) body = `<img class="pv-img" src="${url}">`;
  else if (d.type.startsWith('audio/')) body = `<audio controls src="${url}" style="width:100%"></audio>`;
  else if (d.type.startsWith('video/')) body = `<video controls src="${url}" class="pv"></video>`;
  if (!body && (d.type.startsWith('text/') || ['txt', 'md', 'csv'].includes(ext))) { d.blob.text().then(t => { $('#pvtxt').textContent = t; }); body = '<pre id="pvtxt" style="white-space:pre-wrap;max-height:75vh;overflow:auto"></pre>'; }
  if (!body) { URL.revokeObjectURL(url); downloadBlob(d.blob, d.name); toast('Tento typ súboru sa nedá zobraziť – sťahujem'); return; }
  const dlg = document.createElement('dialog'); dlg.className = 'modal big';
  dlg.innerHTML = `<div class="row" style="margin-bottom:12px"><h3 style="flex:1;margin:0">${docIcon(d)} ${esc(d.name)}</h3><button class="btn sm" data-dl>⬇ Stiahnuť</button><button class="btn sm primary" data-close>Zavrieť</button></div>${body}`;
  document.body.append(dlg); dlg.showModal();
  $('[data-close]', dlg).onclick = () => dlg.close(); $('[data-dl]', dlg).onclick = () => downloadBlob(d.blob, d.name);
  dlg.addEventListener('close', () => { URL.revokeObjectURL(url); dlg.remove(); });
}

/* ====================== SÚSTREDENIE (pomodoro) ====================== */
const T = { mode: 'work', dur: 25 * 60, left: 25 * 60, running: false, end: 0, iv: null, subj: '' };
function setMode(m) { T.mode = m; T.dur = (m === 'work' ? S.settings.workMin : S.settings.breakMin) * 60; T.left = T.dur; T.running = false; clearInterval(T.iv); }
setMode('work');
function beep() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .25, .5].forEach(o => { const os = c.createOscillator(), g = c.createGain(); os.frequency.value = 660; os.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.15, c.currentTime + o); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + o + .2); os.start(c.currentTime + o); os.stop(c.currentTime + o + .22); }); } catch (e) { } }
function timerStart() { if (T.running) return; T.running = true; T.end = Date.now() + T.left * 1000; T.iv = setInterval(tick, 250); updTimer(); }
function timerPause() { if (!T.running) return; tick(); T.running = false; clearInterval(T.iv); updTimer(); }
function tick() { T.left = Math.max(0, Math.round((T.end - Date.now()) / 1000)); if (T.left <= 0) timerDone(); updTimer(); }
function timerDone() {
  const wasWork = T.mode === 'work'; beep();
  if (wasWork) { S.sessions.push({ id: uid(), date: today(), min: Math.round(T.dur / 60), subjectId: T.subj }); save(); toast(`✅ Hotovo! +${Math.round(T.dur / 60)} min sústredenia`); setMode('break'); }
  else { toast('Pauza skončila – do práce!'); setMode('work'); }
  if (route === 'sustredenie') render();
}
const mmss = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
function updTimer() {
  const C = 2 * Math.PI * 110;
  const a = $('#tm'); if (a) a.textContent = mmss(T.left);
  const r = $('#ring'); if (r) r.style.strokeDashoffset = C * (1 - T.left / T.dur);
  const b = $('#tbtn'); if (b) { b.textContent = T.running ? '⏸ Pauza' : '▶ Štart'; b.dataset.act = T.running ? 'timer-pause' : 'timer-start'; }
  const sb = $('#sbT'); if (sb) { sb.style.display = T.running ? 'block' : 'none'; sb.textContent = `${T.mode === 'work' ? '📚' : '☕'} ${mmss(T.left)}`; }
  document.title = T.running ? `${mmss(T.left)} · Iustitia` : 'Iustitia – študijný denník';
}
function vFocus() {
  const t = today(), C = 2 * Math.PI * 110;
  const week = [...Array(7)].map((_, i) => addDays(t, i - 6)), per = week.map(d => S.sessions.filter(s => s.date === d).reduce((a, s) => a + s.min, 0)), mx = Math.max(60, ...per);
  const by = {}; S.sessions.filter(s => s.date >= week[0]).forEach(s => by[s.subjectId || ''] = (by[s.subjectId || ''] || 0) + s.min);
  const tot = Object.values(by).reduce((a, b) => a + b, 0);
  return `<header class="page-h"><div><p class="eyebrow">Pomodoro</p><h1>Sústredenie</h1></div></header>
  <div class="focus"><section class="card" style="text-align:center">
    <div class="tabs" style="justify-content:center"><button class="tab ${T.mode === 'work' ? 'on' : ''}" data-act="timer-mode" data-m="work">📚 Učenie</button><button class="tab ${T.mode === 'break' ? 'on' : ''}" data-act="timer-mode" data-m="break">☕ Pauza</button></div>
    <div class="ringbox"><svg width="260" height="260" viewBox="0 0 260 260"><circle cx="130" cy="130" r="110" fill="none" stroke="var(--line)" stroke-width="12"/><circle id="ring" cx="130" cy="130" r="110" fill="none" stroke="var(--gold)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - T.left / T.dur)}"/></svg>
    <div class="t"><b id="tm">${mmss(T.left)}</b><span class="muted">${T.mode === 'work' ? 'čas na učenie' : 'oddychuj'}</span></div></div>
    <div class="row" style="justify-content:center;margin-bottom:14px"><button class="btn primary" id="tbtn" data-act="${T.running ? 'timer-pause' : 'timer-start'}">${T.running ? '⏸ Pauza' : '▶ Štart'}</button><button class="btn" data-act="timer-reset">↺ Reset</button></div>
    <label class="fld" style="margin-bottom:10px;text-align:left"><span>Čo sa učíš?</span><select data-change="timer-subj">${subjOpts('— voľná téma —').map(([v, l]) => `<option value="${v}" ${T.subj === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
    <div class="fgrid" style="text-align:left"><label class="fld half"><span>Učenie (min)</span><input type="number" min="1" max="180" value="${S.settings.workMin}" data-change="timer-cfg" name="workMin"></label><label class="fld half"><span>Pauza (min)</span><input type="number" min="1" max="60" value="${S.settings.breakMin}" data-change="timer-cfg" name="breakMin"></label></div></section>
  <section class="card"><h2>Posledných 7 dní</h2><div class="bars">${per.map((m, i) => `<div title="${m} min"><i style="height:${m / mx * 100}%"></i>${DAYS_S[wd(parse(week[i]))]}</div>`).join('')}</div>
    <p class="muted small">Spolu za týždeň: <b>${per.reduce((a, b) => a + b, 0)} min</b> (${(per.reduce((a, b) => a + b, 0) / 60).toFixed(1).replace('.', ',')} h)</p>
    <h2 style="margin-top:18px">Podľa predmetov</h2>${tot ? Object.entries(by).sort((a, b) => b[1] - a[1]).map(([id, m]) => { const s = subj(id); return `<div class="hbar"><span style="width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s?.name || 'Voľná téma')}</span><div class="tr"><i style="width:${m / tot * 100}%;--c:${s?.color || '#888'}"></i></div><b>${m} min</b></div>`; }).join('') : '<div class="empty small">Spusti prvé pomodoro a tu sa objaví štatistika.</div>'}</section></div>`;
}

/* ====================== KARTIČKY ====================== */
function vCards() {
  if (ui.study) return vStudy();
  const t = today(), pool = S.cards.filter(c => !ui.cardSubj || c.subjectId === ui.cardSubj), due = pool.filter(c => !c.due || c.due <= t).length;
  return `<header class="page-h"><div><p class="eyebrow">Opakovanie s rozostupmi</p><h1>Kartičky</h1></div><div class="row"><button class="btn" data-act="card-ai">✨ Z dokumentu (AI)</button><button class="btn" data-act="card-add">＋ Nová kartička</button><button class="btn primary" data-act="study-start">▶ Opakovať (${due})</button></div></header>
  <div class="filters"><select data-change="ui" name="cardSubj">${[['', 'Všetky predmety'], ...subjOpts(null)].map(([v, l]) => `<option value="${v}" ${ui.cardSubj === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><span class="muted small">${pool.length} kartičiek · na dnes ${due}</span></div>
  ${pool.length ? `<div class="docgrid">${pool.map(c => `<div class="dcard"><div class="row">${chip(c.subjectId)}<span class="muted small" style="margin-left:auto">škatuľa ${c.box || 1}/5</span></div><b>${esc(c.q)}</b><div class="muted small" style="white-space:pre-wrap">${esc(c.a)}</div><div class="acts"><button class="icon" data-act="card-edit" data-id="${c.id}">✎</button></div></div>`).join('')}</div>`
    : '<div class="card empty"><b>🗂️</b>Vytvor si kartičky na definície, skutkové podstaty, lehoty alebo latinské výrazy.<br>Aplikácia ti ich bude opakovať v rozostupoch (1, 2, 4, 8, 16 dní), aby si ich skutočne zapamätal.</div>'}`;
}
function vStudy() {
  const st = ui.study;
  if (st.i >= st.q.length) return `<section class="card" style="text-align:center;max-width:560px;margin:40px auto"><div style="font-size:54px">🎓</div><h2>Hotovo!</h2><p class="muted">Vedel si ${st.ok}×, nevedel ${st.no}×.</p><button class="btn primary" data-act="study-end">Späť na kartičky</button></section>`;
  const c = S.cards.find(x => x.id === st.q[st.i]);
  return `<header class="page-h"><div><p class="eyebrow">Opakovanie</p><h1>Kartička ${st.i + 1} / ${st.q.length}</h1></div><button class="btn" data-act="study-end">Ukončiť</button></header>
  <div style="max-width:680px;margin:0 auto"><div class="prog"><i style="width:${st.i / st.q.length * 100}%"></i></div>
  <section class="card fc" data-act="study-flip"><div><small>${st.flip ? 'Odpoveď' : 'Otázka'} ${subj(c.subjectId) ? '· ' + esc(subj(c.subjectId).name) : ''}</small><span style="white-space:pre-wrap">${esc(st.flip ? c.a : c.q)}</span>${st.flip ? '' : '<div class="muted small" style="margin-top:20px;font-family:var(--sans)">klikni pre odpoveď</div>'}</div></section>
  ${st.flip ? '<div class="row" style="justify-content:center;margin-top:16px"><button class="btn danger" data-act="study-no">✗ Nevedel som</button><button class="btn primary" data-act="study-ok">✓ Vedel som</button></div>' : ''}</div>`;
}
function cardForm(c) {
  if (subjectsNeeded()) return;
  openForm(c ? 'Upraviť kartičku' : 'Nová kartička', [
    { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(''), req: 1 },
    { name: 'q', label: 'Otázka / pojem', type: 'textarea', req: 1 }, { name: 'a', label: 'Odpoveď / definícia', type: 'textarea', req: 1 }], c || { subjectId: ui.cardSubj },
    v => { if (c) Object.assign(c, v); else S.cards.push({ id: uid(), box: 1, due: '', ...v }); save(); render(); },
    c && (() => { S.cards = S.cards.filter(x => x !== c); save(); render(); }));
}

/* ====================== POZNÁMKY (formátovaný text ako vo Worde) ====================== */
function sanitize(html, strip) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,iframe,object,embed,style,link,meta,form,base,noscript,title').forEach(e => e.remove());
  doc.body.querySelectorAll('*').forEach(el => {
    [...el.attributes].forEach(a => {
      const nm = a.name.toLowerCase();
      if (nm.startsWith('on') || (['href', 'src', 'xlink:href'].includes(nm) && /^\s*(javascript|vbscript):/i.test(a.value)) || (nm === 'src' && /^\s*data:(?!image\/)/i.test(a.value)) ||
        (strip && ['style', 'class', 'id', 'lang', 'dir'].includes(nm) && el.tagName !== 'TD' && el.tagName !== 'TH')) el.removeAttribute(a.name);
    });
    if (el.tagName === 'A') { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
  });
  return doc.body.innerHTML;
}
const textToHtml = t => esc(t).replace(/\n/g, '<br>');
const noteHtml = n => sanitize(n.html ?? textToHtml(n.body || ''));
const curNote = () => S.notes.find(x => x.id === ui.noteSel);
function noteListHtml() {
  const q = norm(ui.noteQ);
  const l = S.notes.filter(n => !q || norm(n.title + ' ' + n.body).includes(q)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.updated - a.updated);
  return l.length ? l.map(n => `<div class="nitem ${n.id === ui.noteSel ? 'on' : ''}" data-act="note-sel" data-id="${n.id}"><b>${n.pin ? '📌 ' : ''}${esc(n.title || 'Bez názvu')}</b><span class="muted small">${subj(n.subjectId)?.name || 'bez predmetu'} · ${fmtShort(ymd(new Date(n.updated)))}</span></div>`).join('') : `<div class="empty small">${q ? 'Nič sa nenašlo.' : 'Zatiaľ žiadne poznámky.'}</div>`;
}
const tb = (c, label, title, val = '') => `<button type="button" class="tbb" data-act="ncmd" data-c="${c}" data-v="${val}" title="${title}">${label}</button>`;
const tsel = (cmd, ph, opts) => `<select class="tbs" data-change="note-cmd" data-nc="${cmd}"><option value="">${ph}</option>${opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`;
const tcol = (cmd, label, val, title) => `<label class="tbb ctl" title="${title}"><span style="border-bottom:3px solid ${val}">${label}</span><input type="color" value="${val}" data-nc="${cmd}" data-input="note-color"></label>`;
const statText = n => { const t = (n.body || '').trim(); return `${t ? t.split(/\s+/).length : 0} slov · ${t.length} znakov · ukladá sa automaticky`; };
function toolbarHtml() {
  return `<div class="ntool">${tb('undo', '↶', 'Späť (Ctrl+Z)')}${tb('redo', '↷', 'Znova (Ctrl+Y)')}<i></i>
  ${tsel('formatBlock', 'Štýl', [['P', 'Normálny text'], ['H1', 'Nadpis 1'], ['H2', 'Nadpis 2'], ['H3', 'Nadpis 3'], ['BLOCKQUOTE', 'Citát / zákon']])}
  ${tsel('fontName', 'Písmo', ['Georgia', 'Arial', 'Times New Roman', 'Courier New', 'Verdana'].map(f => [f, f]))}
  ${tsel('fontSize', 'Veľkosť', [[2, 'Malé'], [3, 'Normálne'], [4, 'Stredné'], [5, 'Veľké'], [6, 'Veľmi veľké']])}<i></i>
  ${tb('bold', '<b>B</b>', 'Tučné (Ctrl+B)')}${tb('italic', '<i>I</i>', 'Kurzíva (Ctrl+I)')}${tb('underline', '<u>U</u>', 'Podčiarknuté (Ctrl+U)')}${tb('strikeThrough', '<s>S</s>', 'Preškrtnuté')}
  ${tcol('foreColor', 'A', '#c0392b', 'Farba textu')}${tcol('hiliteColor', '🖍', '#fff176', 'Zvýraznenie textu')}<i></i>
  ${tb('insertUnorderedList', '• ≡', 'Odrážky')}${tb('insertOrderedList', '1. ≡', 'Číslovanie')}${tb('checklist', '☑', 'Zoznam úloh (zaškrtávacie políčka)')}${tb('outdent', '⇤', 'Zmenšiť odsadenie (Shift+Tab)')}${tb('indent', '⇥', 'Zväčšiť odsadenie (Tab)')}<i></i>
  ${tb('justifyLeft', '⬅', 'Zarovnať vľavo')}${tb('justifyCenter', '↔', 'Na stred')}${tb('justifyRight', '➡', 'Zarovnať vpravo')}${tb('justifyFull', '☰', 'Do bloku')}<i></i>
  ${tb('link', '🔗', 'Vložiť odkaz')}${tb('table', '▦', 'Vložiť tabuľku')}${tb('image', '🖼', 'Vložiť obrázok (aj Ctrl+V)')}${tb('hr', '―', 'Vodorovná čiara')}${tb('date', '📅', 'Vložiť dnešný dátum')}${tb('para', '§', 'Vložiť znak paragrafu')}<i></i>
  ${tb('removeFormat', 'Tₓ', 'Vymazať formátovanie')}</div>`;
}
function vNotes() {
  const n = curNote();
  const toolbar = toolbarHtml();
  return `<header class="page-h"><div><p class="eyebrow">Zápisky</p><h1>Poznámky</h1></div><button class="btn primary" data-act="note-add">＋ Nová poznámka</button></header>
  <input type="file" id="noteimg" hidden accept="image/*" data-change="note-img">
  <div class="notes"><section class="card" style="padding:10px"><input type="search" placeholder="🔍 Hľadať v poznámkach" value="${esc(ui.noteQ || '')}" data-input="noteQ" style="margin-bottom:8px"><div id="nlist">${noteListHtml()}</div></section>
  <section class="card neditor">${n ? `<div class="row wrap"><input class="nt" placeholder="Názov poznámky" value="${esc(n.title)}" data-input="note-title" style="flex:1;min-width:180px">
  <select style="width:auto" data-input="note-subj">${subjOpts().map(([v, l]) => `<option value="${v}" ${n.subjectId === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
  <button class="icon" data-act="note-pin" title="${n.pin ? 'Odopnúť' : 'Pripnúť navrch'}" style="${n.pin ? 'background:var(--gold-soft)' : ''}">📌</button><button class="icon" data-act="note-doc" title="Stiahnuť ako Word (.doc)">📄</button><button class="icon" data-act="note-print" title="Tlačiť / uložiť ako PDF">🖨</button><button class="icon" data-act="note-del" title="Zmazať">🗑</button></div>
  ${toolbar}<div id="ned" class="ned" contenteditable="true" spellcheck="true" lang="sk" data-ph="Sem píš… Tab = odsadenie, Ctrl+B = tučné">${noteHtml(n)}</div><div class="muted small" id="nstat" style="margin-top:6px">${statText(n)}</div>`
      : '<div class="empty"><b>📝</b>Vyber poznámku zo zoznamu alebo vytvor novú.</div>'}</section></div>`;
}
let nRange = null, nTimer = null;
document.addEventListener('selectionchange', () => { const ed = $('#ned'), s = getSelection(); if (ed && s.rangeCount && ed.contains(s.anchorNode)) { nRange = s.getRangeAt(0).cloneRange(); updToolbar(); } });
function fmt(cmd, val) {
  const ed = $('#ned'); if (!ed) return;
  ed.focus();
  if (nRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(nRange); }
  document.execCommand('styleWithCSS', false, cmd === 'foreColor' || cmd === 'hiliteColor');
  document.execCommand(cmd, false, val ?? null); updToolbar();
  noteSoon();
}
function noteSoon() { clearTimeout(nTimer); nTimer = setTimeout(flushNote, 400); }
function flushNote() {
  clearTimeout(nTimer); nTimer = null;
  const ed = $('#ned'), n = curNote(); if (!ed || !n) return;
  n.html = ed.innerHTML; n.body = ed.innerText; n.updated = Date.now(); save();
  const l = $('#nlist'); if (l) l.innerHTML = noteListHtml();
  const st = $('#nstat'); if (st) st.textContent = statText(n);
}
function resizeImg(file, max = 900) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .72)); };
    img.onerror = rej; img.src = u;
  });
}
const noteDocHtml = n => `<h1>${esc(n.title || 'Poznámka')}</h1>${noteHtml(n)}`;
const NOTE_ACTIONS = {
  ncmd: el => {
    const c = el.dataset.c;
    if (!$('#ned')) return;
    if (c === 'checklist') fmt('insertHTML', '<ul style="list-style:none;padding-left:4px"><li><input type="checkbox">&nbsp;</li></ul>');
    else if (c === 'link') {
      let url = prompt('Adresa odkazu (napr. https://www.slov-lex.sk)'); if (!url) return; if (!/^[a-z]+:/i.test(url)) url = 'https://' + url;
      if (nRange && nRange.collapsed) fmt('insertHTML', `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a>&nbsp;`); else fmt('createLink', url);
    }
    else if (c === 'table') openForm('Vložiť tabuľku', [{ name: 'r', label: 'Riadkov', type: 'number', min: 1, max: 30, half: 1 }, { name: 'c', label: 'Stĺpcov', type: 'number', min: 1, max: 10, half: 1 }], { r: 3, c: 3 }, v => {
      const td = '<td style="border:1px solid #999;padding:6px;min-width:60px"><br></td>', row = '<tr>' + td.repeat(+v.c) + '</tr>';
      fmt('insertHTML', `<table style="border-collapse:collapse;width:100%"><tbody>${row.repeat(+v.r)}</tbody></table><p><br></p>`);
    }, null, 'Vložiť');
    else if (c === 'image') $('#noteimg').click();
    else if (c === 'hr') fmt('insertHorizontalRule');
    else if (c === 'date') fmt('insertText', fmtDate(today()));
    else if (c === 'para') fmt('insertText', '§ ');
    else fmt(c, el.dataset.v || null);
  },
  'note-pin': () => { const n = curNote(); n.pin = !n.pin; save(); render(); },
  'note-doc': () => {
    flushNote(); const n = curNote();
    downloadBlob(new Blob(['﻿<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>' + esc(n.title) + '</title></head><body style="font-family:Georgia,serif">' + noteDocHtml(n) + '</body></html>'], { type: 'application/msword' }), (n.title || 'poznamka').replace(/[\\/:*?"<>|]/g, '_') + '.doc');
  },
  'note-print': () => {
    flushNote(); const n = curNote(), f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.append(f);
    const d = f.contentDocument; d.open(); d.write(`<!doctype html><meta charset="utf-8"><title>${esc(n.title)}</title><style>body{font:12pt/1.5 Georgia,serif;margin:2cm;color:#000}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #888;padding:4px}blockquote{border-left:3px solid #999;margin-left:0;padding-left:12px;color:#444}</style>${noteDocHtml(n)}`); d.close();
    setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 3000); }, 300);
  }
};
document.addEventListener('mousedown', e => { if (e.target.closest('.tbb') && !e.target.closest('.ctl')) e.preventDefault(); });
document.addEventListener('input', e => { if (e.target.id === 'ned') noteSoon(); });
document.addEventListener('click', e => {
  if (!e.target.closest?.('#ned')) return;
  if (e.target.type === 'checkbox') { e.target.toggleAttribute('checked', e.target.checked); noteSoon(); }
  const a = e.target.closest('a[href]'); if (a && (e.ctrlKey || e.metaKey)) window.open(a.href, '_blank', 'noopener');
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !e.target.closest?.('#ned')) return; e.preventDefault();
  const inList = getSelection().anchorNode?.parentElement?.closest('li');
  if (e.shiftKey) document.execCommand('outdent'); else if (inList) document.execCommand('indent'); else document.execCommand('insertText', false, ' ');
  noteSoon();
});
document.addEventListener('paste', e => {
  if (!e.target.closest?.('#ned')) return;
  const cd = e.clipboardData, img = [...cd.files].find(f => f.type.startsWith('image/'));
  if (img) { e.preventDefault(); resizeImg(img).then(u => fmt('insertImage', u)); return; }
  const h = cd.getData('text/html'); if (h) { e.preventDefault(); fmt('insertHTML', sanitize(h, true)); }
});
window.addEventListener('beforeunload', () => { if (nTimer) flushNote(); });

/* ====================== PREDMETY ====================== */
function subjForm(s) {
  openForm(s ? 'Upraviť predmet' : 'Nový predmet', [
    { name: 'name', label: 'Názov predmetu', req: 1 }, { name: 'credits', label: 'Kredity', type: 'number', min: 0, max: 30, half: 1 },
    { name: 'grade', label: 'Známka', type: 'select', options: [['', '— zatiaľ nič —'], ...Object.keys(GRADES)], half: 1 },
    { name: 'sem', label: 'Semester', type: 'select', options: [['', '— nezaradený —'], ['ZS', 'Zimný semester'], ['LS', 'Letný semester']] }, { name: 'teacher', label: 'Vyučujúci', half: 1 }, { name: 'color', label: 'Farba', type: 'color', half: 1 }], s || { color: PALETTE[S.subjects.length % PALETTE.length], credits: 5, sem: ['ZS', 'LS'].includes(ui.subSem) ? ui.subSem : '' },
    v => { v.credits = +v.credits || 0; if (s) Object.assign(s, v); else S.subjects.push({ id: uid(), ...v }); save(); render(); },
    s && (() => { const id = s.id; S.subjects = S.subjects.filter(x => x !== s); S.lessons = S.lessons.filter(l => l.subjectId !== id);[S.tasks, S.events, S.cards, S.notes, docs].forEach(a => a.forEach(x => { if (x.subjectId === id) { x.subjectId = ''; if (a === docs) DB.put(x); } })); save(); render(); }));
}

/* ====================== ZDROJE A NÁSTROJE ====================== */
const LINKS = [
  ['Slov-Lex', 'https://www.slov-lex.sk', 'Zbierka zákonov – aktuálne a historické znenia'], ['Zákony pre ľudí', 'https://www.zakonypreludi.sk', 'Zákony s výkladom a súvislosťami'],
  ['Ústavný súd SR', 'https://www.ustavnysud.sk', 'Rozhodnutia a judikatúra ÚS'], ['Najvyšší súd SR', 'https://www.nsud.sk', 'Judikatúra, zbierka stanovísk'],
  ['Ministerstvo spravodlivosti SR', 'https://www.justice.gov.sk', 'Registre, legislatíva, súdy'], ['Obchodný register SR', 'https://www.orsr.sk', 'Vyhľadávanie obchodných spoločností'],
  ['Národná rada SR', 'https://www.nrsr.sk', 'Legislatívny proces, návrhy zákonov'], ['EUR-Lex', 'https://eur-lex.europa.eu/homepage.html?locale=sk', 'Právo Európskej únie'],
  ['Súdny dvor EÚ (CURIA)', 'https://curia.europa.eu', 'Judikatúra SD EÚ'], ['HUDOC – ESĽP', 'https://hudoc.echr.coe.int', 'Európsky súd pre ľudské práva'],
  ['Slovenská advokátska komora', 'https://www.sak.sk', 'Advokácia, koncipienti'], ['Kataster nehnuteľností (ÚGKK SR)', 'https://www.skgeodesy.sk', 'Katastrálny portál, geodézia a kartografia']
];
function vTools() {
  return `<header class="page-h"><div><p class="eyebrow">Pomôcky</p><h1>Zdroje a nástroje</h1></div></header>${lateCard()}${trCard()}
  <div class="grid2"><section class="card"><h2>⏳ Kalkulačka lehôt</h2><p class="muted small">Orientačný výpočet konca lehoty. Ak koniec lehoty pripadne na sobotu, nedeľu alebo sviatok, posúva sa na najbližší pracovný deň. Vždy si over aj znenie konkrétneho predpisu.</p>
  <form data-form="calc" class="fgrid"><label class="fld"><span>Začiatok (deň udalosti)</span><input type="date" name="from" value="${today()}" required></label>
  <label class="fld half"><span>Dĺžka lehoty</span><input type="number" name="n" min="1" value="15" required></label>
  <label class="fld half"><span>Jednotka</span><select name="u"><option value="d">dní</option><option value="w">týždňov</option><option value="m">mesiacov</option><option value="y">rokov</option></select></label>
  <div class="fld"><button class="btn primary">Vypočítať</button></div></form><div id="calcres"></div></section>
  <section class="card"><h2>📚 Právne zdroje</h2><div class="links" style="grid-template-columns:1fr">${LINKS.map(l => `<a href="${l[1]}" target="_blank" rel="noopener"><b>${l[0]} ↗</b><span>${l[2]}</span></a>`).join('')}</div></section></div>`;
}
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
function holiday(d) {
  const md = `${d.getMonth() + 1}-${d.getDate()}`, fixed = ['1-1', '1-6', '5-1', '5-8', '7-5', '8-29', '9-1', '9-15', '11-1', '11-17', '12-24', '12-25', '12-26'];
  if (fixed.includes(md)) return true; const e = easter(d.getFullYear()), fri = new Date(e), mon = new Date(e); fri.setDate(e.getDate() - 2); mon.setDate(e.getDate() + 1);
  return ymd(d) === ymd(fri) || ymd(d) === ymd(mon);
}
function calcDeadline(f) {
  const v = Object.fromEntries(new FormData(f)), start = parse(v.from), n = +v.n; let end = new Date(start);
  if (v.u === 'd') end.setDate(end.getDate() + n); else if (v.u === 'w') end.setDate(end.getDate() + 7 * n);
  else { const months = v.u === 'm' ? n : 12 * n, tm = start.getMonth() + months, last = new Date(start.getFullYear(), tm + 1, 0).getDate(); end = new Date(start.getFullYear(), tm, Math.min(start.getDate(), last)); }
  const raw = new Date(end); let moved = false; while (wd(end) >= 5 || holiday(end)) { end.setDate(end.getDate() + 1); moved = true; }
  $('#calcres').innerHTML = `<div class="res">Lehota uplynie: <b>${fmtLong(raw)}</b>${moved ? `<br>Keďže pripadá na víkend/sviatok, posúva sa na: <b>${fmtLong(end)}</b>` : ''}<div style="margin-top:8px"><button type="button" class="btn sm" data-act="calc-event" data-date="${ymd(end)}">📅 Pridať do kalendára</button></div></div>`;
}

/* ====================== NASTAVENIA ====================== */
function vSettings() {
  return `<header class="page-h"><div><p class="eyebrow">Správa</p><h1>Nastavenia a záloha</h1></div></header>
  <div class="grid2"><section class="card"><h2>👤 Profil a vzhľad</h2><div class="avrow">${avatarHtml('big')}<div><div class="row wrap"><button class="btn" data-act="avatar-pick">📷 ${S.settings.avatar ? 'Zmeniť fotku' : 'Pridať profilovú fotku'}</button>${S.settings.avatar ? '<button class="btn danger" data-act="avatar-del">Odstrániť</button>' : ''}</div><p class="muted small" style="margin:6px 0 0">Zobrazí sa vedľa loga Iustitia. Fotka ostáva len u teba (a v synchronizácii).</p><input type="file" id="avfile" hidden accept="image/*" data-change="avatar-file"></div></div><div class="fgrid" style="margin-top:12px"><label class="fld"><span>Ako ťa oslovovať?</span><input value="${esc(S.settings.name)}" placeholder="Tvoje meno" data-input="set-name"></label>
  <label class="fld"><span>Vzhľad</span><select data-change="set-theme">${[['auto', 'Podľa systému'], ['light', 'Svetlý'], ['dark', 'Tmavý']].map(([v, l]) => `<option value="${v}" ${S.settings.theme === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="fld"><span>Aktuálny semester (prehľad a rozvrh)</span><select data-change="set-sem">${[['', 'Automaticky podľa dátumu'], ['ZS', 'Zimný semester'], ['LS', 'Letný semester']].map(([v, l]) => `<option value="${v}" ${(S.settings.sem || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div></section>
  <section class="card"><h2>💾 Záloha dát</h2><p class="muted small">Všetko (aj dokumenty) je uložené iba v tomto prehliadači. Ak vymažeš údaje prehliadača alebo presunieš súbor <code>index.html</code> inam, dáta sa nemusia zobraziť. Rob si preto zálohy – napr. raz za týždeň.</p>
  <div class="row wrap"><button class="btn primary" data-act="backup">⬇ Stiahnuť zálohu</button><button class="btn" data-act="restore">⬆ Obnoviť zo zálohy</button><input type="file" id="restfile" hidden accept=".json" data-change="restore-file"></div>
  <p class="muted small" id="storinfo"></p></section>
  <section class="card"><h2>🔄 Automatická záloha (každých 10 minút)</h2>
  ${AB.server ? `<p class="muted small">Zálohy ukladá lokálny server (Spustit.bat) do priečinka <code>zaloha</code> vedľa aplikácie: <code>iustitia-auto-zaloha.json</code>, raz denne súbor s dátumom a dokumenty v podpriečinku <code>dokumenty</code>. Funguje v každom prehliadači aj bez klikania.</p>
  <p class="small"><b>✅ Auto-záloha beží každých 10 minút</b>${AB.last ? ' · posledná ' + new Date(AB.last).toLocaleTimeString('sk-SK') : ''}</p>
  <div class="row wrap"><button class="btn primary" data-act="ab-now">Zálohovať teraz</button><button class="btn" data-act="ab-restore">Obnoviť z auto-zálohy na disku</button></div>`
  : 'showDirectoryPicker' in window ? `<p class="muted small">Vyber priečinok na disku (najlepšie nový, napr. <code>Iustitia-zaloha</code> – nie priamo Dokumenty/Plocha). Do neho sa každých 10 minút uloží <code>iustitia-auto-zaloha.json</code> (úlohy, kalendár, rozvrh, poznámky…), raz denne aj súbor s dátumom a všetky dokumenty ako bežné súbory v podpriečinku <code>dokumenty</code>. Po otvorení stránky treba raz kliknúť a povoliť prístup.</p>
  <p id="abinfo" class="small"><b>${AB.handle ? '✅ Priečinok: ' + esc(AB.handle.name) : '❌ Auto-záloha je vypnutá'}</b>${AB.last ? ' · posledná záloha ' + new Date(AB.last).toLocaleTimeString('sk-SK') : ''}</p>
  <div class="row wrap"><button class="btn primary" data-act="ab-pick">📂 Vybrať priečinok</button>${AB.handle ? '<button class="btn" data-act="ab-now">Zálohovať teraz</button><button class="btn danger" data-act="ab-off">Vypnúť</button>' : ''}</div>` : '<p class="muted small">Tento prehliadač (napr. Brave) nepodporuje zápis do priečinka. Zatvor túto kartu, dvojklikom spusti <code>Spustit.bat</code> v priečinku aplikácie a stránka sa otvorí na adrese localhost:8765 – tam auto-záloha funguje.</p>'}</section>
  ${syncSettingsHtml()}${aiSettingsHtml()}${updateSettingsHtml()}${diagSettingsHtml()}<section class="card"><h2>🧪 Ukážkové dáta</h2><p class="muted small">Chceš vidieť, ako to vyzerá naplnené? Pridá niekoľko úloh, udalostí, hodín a kartičiek.</p><button class="btn" data-act="demo">Pridať ukážkové dáta</button></section>
  <section class="card"><h2>🗑 Nebezpečná zóna</h2><p class="muted small">Zmaže všetky úlohy, udalosti, rozvrh, poznámky, kartičky aj dokumenty.</p><button class="btn danger" data-act="wipe">Vymazať všetko</button></section></div>`;
}
async function exportAll() {
  const b2d = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  const out = { app: 'iustitia', version: 1, exported: new Date().toISOString(), data: S, docs: [] };
  for (const d of docs) if (d.blob) out.docs.push({ ...d, blob: undefined, data: await b2d(d.blob) });
  downloadBlob(new Blob([JSON.stringify(out)], { type: 'application/json' }), `iustitia-zaloha-${today()}.json`); toast('Záloha stiahnutá');
}
async function importAll(file) {
  let j; try { j = JSON.parse(await file.text()); } catch (e) { return toast('Súbor nie je platná záloha'); }
  if (j.app !== 'iustitia') return toast('Toto nie je záloha Iustitie');
  if (!confirm('Obnovenie nahradí všetky aktuálne dáta. Pokračovať?')) return;
  S = Object.assign(blank(), j.data); save();
  if (j.docs) await DB.clear(); if (j.docs) docs = [];
  for (const d of j.docs || []) { const blob = await (await fetch(d.data)).blob(); const x = { ...d, blob }; delete x.data; await DB.put(x); docs.push(x); }
  applyTheme(); render(); toast('Záloha obnovená');
}
function loadDemo() {
  const t = today(), id = n => S.subjects[n % Math.max(1, S.subjects.length)]?.id || '';
  if (!S.subjects.length) return toast('Najprv pridaj predmety');
  S.tasks.push({ id: uid(), text: 'Prečítať kapitolu o vecných právach', date: t, prio: 1, subjectId: id(4), done: false }, { id: uid(), text: 'Zopakovať rímske pramene práva', date: t, prio: 2, subjectId: id(0), done: false }, { id: uid(), text: 'Seminárna práca – koncept', date: addDays(t, 3), prio: 2, subjectId: id(1), done: false }, { id: uid(), text: 'Vytlačiť skriptá', date: '', prio: 3, subjectId: '', done: false });
  S.events.push({ id: uid(), title: 'Skúška – Rímske právo', date: addDays(t, 12), time: '09:00', kind: 'skuska', subjectId: id(0), note: 'Miestnosť 204' }, { id: uid(), title: 'Odovzdať seminárku', date: addDays(t, 5), time: '', kind: 'termin', subjectId: id(1), note: '' }, { id: uid(), title: 'Návšteva súdneho pojednávania', date: addDays(t, 8), time: '10:30', kind: 'prax', subjectId: id(5), note: '' });
  [[0, '08:00', '09:30', 0, 'Prednáška', 'A101'], [0, '10:00', '11:30', 1, 'Seminár', 'B204'], [1, '09:00', '10:30', 4, 'Prednáška', 'A102'], [2, '12:00', '13:30', 2, 'Cvičenie', 'C005'], [3, '08:00', '09:30', 5, 'Prednáška', 'A101'], [4, '10:00', '11:30', 3, 'Seminár', 'B110']].forEach(([day, start, end, s, kind, room]) => S.lessons.push({ id: uid(), day, start, end, subjectId: id(s), kind, room, teacher: '' }));
  S.cards.push({ id: uid(), subjectId: id(0), q: 'Čo znamená „usucapio“?', a: 'Vydržanie – nadobudnutie vlastníctva dlhodobým riadnym držaním veci.', box: 1, due: '' }, { id: uid(), subjectId: id(1), q: 'Kto vyhlasuje zákony v Zbierke zákonov?', a: 'Zákony sa vyhlasujú v Zbierke zákonov SR; podpisuje ich predseda NR SR, prezident a predseda vlády.', box: 1, due: '' });
  S.habits.push({ id: uid(), text: 'Prečítať 10 strán', log: {} }); save(); render(); toast('Ukážkové dáta pridané');
}

/* ====================== AUTO-ZÁLOHA DO PRIEČINKA ====================== */
const kv = {
  open() { return new Promise((res, rej) => { const r = indexedDB.open('iustitia-meta', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async get(k) { const db = await this.open(); return new Promise(res => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); },
  async set(k, v) { const db = await this.open(); return new Promise(res => { const t = db.transaction('kv', 'readwrite'); v == null ? t.objectStore('kv').delete(k) : t.objectStore('kv').put(v, k); t.oncomplete = res; }); }
};
const AB = {
  handle: null, last: 0, tried: false, busy: false, server: false,
  json() { return JSON.stringify({ app: 'iustitia', version: 1, exported: new Date().toISOString(), data: S, docsMeta: docs.map(d => ({ ...d, blob: undefined })) }); },
  async runServer(manual) {
    if (this.busy) return; this.busy = true;
    try {
      let r = await fetch('/api/backup', { method: 'POST', body: this.json() }); if (!r.ok) throw new Error('server ' + r.status);
      const have = new Set(await (await fetch('/api/docs')).json());
      for (const d of docs) { const name = `${d.id}_${d.name}`.replace(/[\\/:*?"<>|]/g, '_'); if (!have.has(name)) await fetch('/api/doc?name=' + encodeURIComponent(name), { method: 'POST', body: d.blob }); }
      this.last = Date.now(); if (manual) toast('✅ Záloha uložená na disk'); if (route === 'nastavenia') render();
    } catch (e) { toast('⚠️ Záloha zlyhala – beží ešte Spustit.bat? (' + e.message + ')'); }
    this.busy = false;
  },
  async init() {
    if (location.protocol.startsWith('http')) { try { this.server = (await fetch('/api/ping')).ok; } catch (e) { } }
    if (this.server) {
      try { this.local = (await (await fetch('/api/auth')).json()).local; } catch (e) { this.local = true; }
      if (this.local) { setInterval(() => this.runServer(), 10 * 60 * 1000); setTimeout(() => this.runServer(), 5000); }
      return;
    }
    try { this.handle = await kv.get('dir'); } catch (e) { }
    setInterval(() => this.run(), 10 * 60 * 1000);
    document.addEventListener('click', async () => {   /* povolenie vyžaduje klik používateľa */
      if (!this.handle || this.tried) return; this.tried = true;
      if (await this.perm(true)) this.run();
    });
  },
  async perm(ask) {
    if (!this.handle) return false; const o = { mode: 'readwrite' };
    try { if (await this.handle.queryPermission(o) === 'granted') return true; if (ask) return await this.handle.requestPermission(o) === 'granted'; } catch (e) { }
    return false;
  },
  async writeFile(dir, name, data) { const fh = await dir.getFileHandle(name, { create: true }), w = await fh.createWritable(); await w.write(data); await w.close(); },
  async run(manual) {
    if (!this.handle || this.busy) return; if (!await this.perm(manual)) { if (manual) toast('Chýba povolenie k priečinku'); return; }
    this.busy = true;
    try {
      const json = this.json();
      await this.writeFile(this.handle, 'iustitia-auto-zaloha.json', json);
      await this.writeFile(this.handle, `iustitia-zaloha-${today()}.json`, json);
      const dir = await this.handle.getDirectoryHandle('dokumenty', { create: true });
      for (const d of docs) {
        const name = `${d.id}_${d.name}`.replace(/[\\/:*?"<>|]/g, '_');
        try { await dir.getFileHandle(name); } catch (e) { await this.writeFile(dir, name, d.blob); }
      }
      this.last = Date.now(); if (manual) toast('✅ Záloha uložená'); if (route === 'nastavenia') render();
    } catch (e) { toast('⚠️ Auto-záloha zlyhala: ' + e.message); }
    this.busy = false;
  }
};

/* ====================== ROUTER A RENDER ====================== */
const VIEWS = {
  prehlad: ['Prehľad', '🏛️', vDash], ulohy: ['Úlohy', '✅', vTasks], kalendar: ['Kalendár', '📅', vCal], rozvrh: ['Rozvrh', '🕘', vTT],
  dokumenty: ['Dokumenty', '📁', vDocs], sustredenie: ['Sústredenie', '⏱️', vFocus], kartky: ['Kartičky', '🗂️', vCards], poznamky: ['Poznámky', '📝', vNotes],
  predmety: ['Predmety', '🎓', vSubjects], zdroje: ['Nástroje', '🧰', vTools], nastavenia: ['Nastavenia', '⚙️', vSettings]
};
let route = location.hash.slice(1) in VIEWS ? location.hash.slice(1) : 'prehlad';
/* profilová fotka (vedľa loga, v nastaveniach a v prehľade) */
function avatarHtml(cls = '') {
  const a = S.settings.avatar, n = (S.settings.name || '').trim();
  return a ? `<span class="av ${cls}"><img src="${a}" alt="Profil"></span>` : `<span class="av ${cls} empty">${n ? esc(n[0].toUpperCase()) : '👤'}</span>`;
}
function avatarResize(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const ctx = c.getContext('2d'), s = Math.min(img.width, img.height);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, N, N); ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, N, N);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .86));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Súbor sa nepodarilo načítať ako obrázok')); }; img.src = url;
  });
}
function buildSide() {
  const NAVG = [['Štúdium', ['prehlad', 'ulohy', 'kalendar', 'rozvrh']], ['Materiály', ['dokumenty', 'poznamky', 'kartky', 'predmety']], ['Nástroje', ['sustredenie', 'zdroje']], ['Aplikácia', ['nastavenia']]];
  const navLink = k => { const v = VIEWS[k]; return v ? `<a href="#${k}" class="${k === route ? 'on' : ''}"><span>${v[1]}</span><em>${v[0]}</em></a>` : ''; };
  $('#side').innerHTML = `<div class="brand"><span class="logo">⚖️</span><div class="brand-t"><b>Iustitia</b><small>študijný denník</small></div></div>
  <a href="#nastavenia" class="prof" title="Upraviť profil">${avatarHtml()}<span class="prof-t"><b>${esc(S.settings.name || 'Môj profil')}</b><small>${S.settings.avatar ? 'Upraviť profil' : 'Pridať fotku'}</small></span></a>
  <nav>${NAVG.map(([g, ks]) => `<div class="navgrp">${g}</div>${ks.map(navLink).join('')}`).join('')}${Object.keys(VIEWS).filter(k => !NAVG.some(g => g[1].includes(k))).map(navLink).join('')}</nav>
  <div class="foot"><div class="pill" id="sbT"></div>${(() => { try { return syncChipHtml(); } catch (e) { return ''; } })()}<button class="btn" data-act="refresh-ui" title="Prekresliť zobrazenie bez obnovenia celej stránky">↻ Obnoviť zobrazenie</button><button class="btn" data-act="theme">🌓 Vzhľad</button></div>`;
  updTimer();
}
function render() {
  if (nTimer) flushNote();
  const v = VIEWS[route]; $('#main').innerHTML = v[2](); buildSide(); if (route === 'nastavenia') { aiStatus(); syncInfo(); }
  if (route === 'nastavenia' && navigator.storage?.estimate) navigator.storage.estimate().then(e => { const el = $('#storinfo'); if (el) el.textContent = `Využité úložisko prehliadača: ${fmtSize(e.usage || 0)}`; });
}
window.addEventListener('hashchange', () => { const r = location.hash.slice(1); if (r in VIEWS) { route = r; ui.study = null; render(); scrollTo(0, 0); } });
function applyTheme() { document.documentElement.dataset.theme = S.settings.theme; }

/* ====================== AKCIE ====================== */
const A = {
  'task-toggle': el => { const x = S.tasks.find(t => t.id === el.dataset.id); x.done = !x.done; save(); render(); },
  'task-del': el => { S.tasks = S.tasks.filter(t => t.id !== el.dataset.id); save(); render(); },
  'task-edit': el => {
    const x = S.tasks.find(t => t.id === el.dataset.id);
    openForm('Upraviť úlohu', [{ name: 'text', label: 'Úloha', req: 1 }, { name: 'date', label: 'Termín', type: 'date', half: 1 }, { name: 'prio', label: 'Priorita', type: 'select', options: [[1, 'Vysoká'], [2, 'Normálna'], [3, 'Nízka']], half: 1 }, { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts() }], x,
      v => { v.prio = +v.prio; Object.assign(x, v); save(); render(); });
  },
  'task-filter': el => { ui.taskFilter = el.dataset.k; render(); },
  'task-clear': () => { if (confirm('Zmazať všetky hotové úlohy?')) { S.tasks = S.tasks.filter(t => !t.done); save(); render(); } },
  'habit-add': () => openForm('Nový denný návyk', [{ name: 'text', label: 'Návyk', req: 1, ph: 'napr. Prečítať 10 strán zákonníka' }], null, v => { S.habits.push({ id: uid(), text: v.text, log: {} }); save(); render(); }),
  'habit-toggle': el => { const h = S.habits.find(x => x.id === el.dataset.id), t = today(); if (h.log[t]) delete h.log[t]; else h.log[t] = true; save(); render(); },
  'habit-del': el => { if (confirm('Zmazať návyk?')) { S.habits = S.habits.filter(h => h.id !== el.dataset.id); save(); render(); } },
  'cal-prev': () => { ui.cal.m--; if (ui.cal.m < 0) { ui.cal.m = 11; ui.cal.y--; } render(); },
  'cal-next': () => { ui.cal.m++; if (ui.cal.m > 11) { ui.cal.m = 0; ui.cal.y++; } render(); },
  'cal-today': () => { const n = new Date(); ui.cal = { y: n.getFullYear(), m: n.getMonth() }; ui.sel = today(); render(); },
  'cal-sel': el => { ui.sel = el.dataset.date; const d = parse(ui.sel); ui.cal = { y: d.getFullYear(), m: d.getMonth() }; render(); },
  'ev-add': el => evForm(null, el.dataset.date),
  'ev-edit': el => evForm(S.events.find(e => e.id === el.dataset.id)),
  'les-add': () => lessonForm(null),
  'les-edit': el => lessonForm(S.lessons.find(l => l.id === el.dataset.id)),
  'tt-import': () => $('#ttfile').click(),
  'tt-template': () => downloadBlob(new Blob(['﻿den;od;do;predmet;miestnost;vyucujuci;typ\nPondelok;08:00;09:30;Rímske právo;A102;JUDr. Novák;Prednáška\nPondelok;10:00;11:30;Ústavné právo;B204;doc. Kováč;Seminár\nUtorok;09:00;10:30;Občianske právo hmotné;A101;JUDr. Horváth;Prednáška\n'], { type: 'text/csv' }), 'rozvrh-sablona.csv'),
  'tt-clear': () => { if (confirm('Vymazať celý rozvrh?')) { S.lessons = []; save(); render(); } },
  'doc-pick': () => $('#docfile').click(),
  'doc-open': el => previewDoc(docs.find(d => d.id === el.dataset.id)),
  'doc-dl': el => { const d = docs.find(x => x.id === el.dataset.id); downloadBlob(d.blob, d.name); },
  'doc-star': async el => { const d = docs.find(x => x.id === el.dataset.id); d.star = !d.star; await DB.put(d); renderDocList(); },
  'doc-edit': el => {
    const d = docs.find(x => x.id === el.dataset.id);
    openForm('Upraviť dokument', [{ name: 'name', label: 'Názov súboru', req: 1 }, { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(), half: 1 }, { name: 'cat', label: 'Kategória', type: 'select', options: [['', '— žiadna —'], ...DOC_CATS], half: 1 }], d,
      async v => { Object.assign(d, v); await DB.put(d); renderDocList(); });
  },
  'doc-del': async el => { const d = docs.find(x => x.id === el.dataset.id); if (!confirm(`Zmazať „${d.name}“? Nedá sa vrátiť späť.`)) return; await DB.del(d.id); docs = docs.filter(x => x !== d); S.docDel = S.docDel || {}; S.docDel[d.id] = Date.now(); save(); renderDocList(); },
  'subj-add': () => subjForm(null),
  'subj-edit': el => subjForm(subj(el.dataset.id)),
  'subj-docs': el => { ui.docSubj = el.dataset.id; ui.docCat = ''; ui.docQ = ''; },
  'timer-start': timerStart, 'timer-pause': timerPause,
  'timer-reset': () => { setMode(T.mode); render(); },
  'timer-mode': el => { setMode(el.dataset.m); render(); },
  'card-add': () => cardForm(null),
  'card-edit': el => cardForm(S.cards.find(c => c.id === el.dataset.id)),
  'study-start': () => {
    const t = today(), q = shuffle(S.cards.filter(c => (!ui.cardSubj || c.subjectId === ui.cardSubj) && (!c.due || c.due <= t)).map(c => c.id));
    if (!q.length) return toast(S.cards.length ? 'Dnes nie je čo opakovať 🎉' : 'Najprv vytvor nejaké kartičky'); ui.study = { q, i: 0, flip: false, ok: 0, no: 0, retry: {} }; render();
  },
  'study-flip': () => { ui.study.flip = !ui.study.flip; render(); },
  'study-end': () => { ui.study = null; render(); },
  'study-ok': () => { const st = ui.study, c = S.cards.find(x => x.id === st.q[st.i]); c.box = Math.min(5, (c.box || 1) + 1); c.due = addDays(today(), [1, 1, 2, 4, 8, 16][c.box]); st.ok++; st.i++; st.flip = false; save(); render(); },
  'study-no': () => { const st = ui.study, c = S.cards.find(x => x.id === st.q[st.i]); c.box = 1; c.due = today(); st.no++; if ((st.retry[c.id] = (st.retry[c.id] || 0) + 1) <= 2) st.q.push(c.id); st.i++; st.flip = false; save(); render(); },
  'note-add': () => { const n = { id: uid(), title: '', body: '', subjectId: '', updated: Date.now() }; S.notes.push(n); ui.noteSel = n.id; save(); render(); $('.nt')?.focus(); },
  'note-sel': el => { ui.noteSel = el.dataset.id; render(); },
  'note-del': () => { if (confirm('Zmazať túto poznámku?')) { S.notes = S.notes.filter(n => n.id !== ui.noteSel); ui.noteSel = null; save(); render(); } },
  'calc-event': el => evForm(null, el.dataset.date),
  theme: () => { const o = ['auto', 'light', 'dark'], n = o[(o.indexOf(S.settings.theme) + 1) % 3]; S.settings.theme = n; applyTheme(); save(); toast({ auto: 'Vzhľad: podľa systému', light: 'Svetlý vzhľad', dark: 'Tmavý vzhľad' }[n]); },
  'ab-pick': async () => { try { AB.handle = await showDirectoryPicker({ mode: 'readwrite' }); await kv.set('dir', AB.handle); AB.tried = true; await AB.run(true); render(); } catch (e) { if (e.name !== 'AbortError') toast('⚠️ ' + e.message); } },
  'ab-now': () => AB.server ? AB.runServer(true) : AB.run(true),
  'ab-restore': async () => {
    const r = await fetch('/api/backup'); if (!r.ok) return toast('Na disku zatiaľ nie je žiadna záloha');
    const j = await r.json(); if (!confirm('Obnovenie nahradí všetky aktuálne dáta zálohou z disku. Pokračovať?')) return;
    S = Object.assign(blank(), j.data); save(); await DB.clear(); docs = [];
    for (const m of j.docsMeta || []) {
      const rr = await fetch('/api/doc?name=' + encodeURIComponent(`${m.id}_${m.name}`.replace(/[\\/:*?"<>|]/g, '_')));
      if (rr.ok) { const x = { ...m, blob: await rr.blob() }; await DB.put(x); docs.push(x); }
    }
    applyTheme(); render(); toast('Záloha obnovená');
  },
  'ab-off': async () => { AB.handle = null; AB.last = 0; await kv.set('dir', null); render(); toast('Auto-záloha vypnutá'); },
  backup: exportAll, restore: () => $('#restfile').click(), demo: loadDemo,
  wipe: async () => { if (!confirm('Naozaj vymazať VŠETKO? Odporúčame najprv stiahnuť zálohu.')) return; if (!confirm('Posledné upozornenie – dáta sa nedajú obnoviť.')) return; localStorage.removeItem(KEY); S = load(); await DB.clear(); docs = []; applyTheme(); render(); toast('Všetko vymazané'); }
};
Object.assign(A, NOTE_ACTIONS);
document.addEventListener('click', e => {
  const el = e.target.closest?.('[data-act]'); if (!el || !A[el.dataset.act]) return;
  const bad = err => { logErr('akcia ' + el.dataset.act, err); toast('⚠️ Nastala chyba: ' + (err?.message || err)); };
  try { const r = A[el.dataset.act](el, e); if (r && r.catch) r.catch(bad); } catch (err) { bad(err); }
});

const FORMS = {
  'task-add': f => {
    const v = Object.fromEntries(new FormData(f)); if (!v.text.trim()) return;
    S.tasks.push({ id: uid(), text: v.text.trim(), date: v.date || '', prio: +v.prio || 2, subjectId: v.subjectId || '', done: false, created: Date.now() });
    save(); render(); $('[data-form="task-add"] input[name=text]')?.focus();
  },
  calc: f => calcDeadline(f)
};
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); FORMS[f.dataset.form](f); });

const INP = {
  docQ: v => { ui.docQ = v; renderDocList(); },
  'note-title': v => noteUpd({ title: v }), 'note-subj': v => noteUpd({ subjectId: v }),
  noteQ: v => { ui.noteQ = v; const l = $('#nlist'); if (l) l.innerHTML = noteListHtml(); },
  'note-color': (v, el) => { fmt(el.dataset.nc, v); if (el.previousElementSibling) el.previousElementSibling.style.borderBottomColor = v; },
  'set-name': v => { S.settings.name = v; save(); const a = document.querySelector('.brand-av'); if (a) a.innerHTML = avatarHtml(); }
};
function noteUpd(p) { const n = curNote(); if (!n) return; Object.assign(n, p, { updated: Date.now() }); save(); const l = $('#nlist'); if (l) l.innerHTML = noteListHtml(); }
document.addEventListener('input', e => { const k = e.target.dataset.input; if (k && INP[k]) INP[k](e.target.value, e.target); });
const CH = {
  ui: el => { ui[el.name] = el.value; render(); },
  'tt-file': async el => {
    const f = el.files[0]; el.value = ''; if (!f) return;
    const txt = await readTextSmart(f), arr = /\.ics$/i.test(f.name) || txt.includes('BEGIN:VCALENDAR') ? parseICS(txt) : parseCSV(txt);
    if (!arr.length) return toast('V súbore som nenašiel žiadne hodiny. Skontroluj formát.');
    openForm('Import rozvrhu', [{ name: 'mode', label: `Nájdených hodín: ${arr.length}. Čo s nimi?`, type: 'select', options: [['add', 'Pridať k existujúcemu rozvrhu'], ['replace', 'Nahradiť rozvrh vybraného semestra']] }, { name: 'sem', label: 'Do ktorého semestra patrí tento rozvrh?', type: 'select', options: [['ZS', 'Zimný semester'], ['LS', 'Letný semester'], ['', 'Nezaradiť (zobrazí sa v oboch)']] }], { mode: S.lessons.length ? 'replace' : 'add', sem: curSem() }, v => importLessons(arr, v.mode, v.sem), null, 'Importovať');
  },
  'note-img': async el => { const f = el.files[0]; el.value = ''; if (f) fmt('insertImage', await resizeImg(f)); },
  'note-cmd': el => { if (el.value) fmt(el.dataset.nc, el.value); },
  'doc-file': el => { const fs = [...el.files]; el.value = ''; if (fs.length) addFiles(fs); },
  'timer-subj': el => { T.subj = el.value; },
  'timer-cfg': el => { const v = Math.max(1, Math.min(180, +el.value || 1)); S.settings[el.name] = v; save(); if (!T.running) { setMode(T.mode); render(); } },
  'set-theme': el => { S.settings.theme = el.value; applyTheme(); save(); },
  'restore-file': el => { const f = el.files[0]; el.value = ''; if (f) importAll(f); }
};
document.addEventListener('change', e => { const k = e.target.dataset.change; if (k && CH[k]) CH[k](e.target, e); });

/* drag & drop súborov */
['dragover', 'dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => {
  if (route !== 'dokumenty') return; e.preventDefault(); const dz = $('#drop');
  if (ev === 'dragover' && e.dataTransfer?.types.includes('Files')) dz?.classList.add('over'); else dz?.classList.remove('over');
  if (ev === 'drop' && e.dataTransfer?.files.length && !e.target.closest?.('.fcard,.crumb')) addFiles([...e.dataTransfer.files]);
}));

/* ====================== ŠTART ====================== */
applyTheme(); AB.ready = AB.init();
DB.open().then(() => DB.all()).then(d => { docs = d; }).catch(() => toast('⚠️ Úložisko dokumentov nie je dostupné')).finally(() => { docsLoaded = true; render(); });
setInterval(() => { if (route === 'prehlad' && !document.querySelector('dialog[open]') && document.activeElement?.tagName !== 'INPUT') render(); }, 60000);

/* ====================== NOVÝ DOKUMENT A ÚPRAVA OBSAHU ====================== */
const extOf = n => (String(n).split('.').pop() || '').toLowerCase();
function editKind(d) { return d.editable || (['txt', 'md'].includes(extOf(d.name)) ? 'text' : null); }
const wrapDoc = (title, body) => `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title></head><body style="font-family:Georgia,serif">${body}</body></html>`;
async function docEditor(d) {
  const kind = editKind(d); if (!kind) return;
  const raw = d.blob.size ? await d.blob.text() : '';
  const html = kind === 'rich' ? sanitize(raw ? new DOMParser().parseFromString(raw, 'text/html').body.innerHTML : '') : '';
  const dlg = document.createElement('dialog'); dlg.className = 'modal big';
  dlg.innerHTML = `<div class="row" style="margin-bottom:12px"><h3 style="flex:1;margin:0">${docIcon(d)} ${esc(d.name)}</h3><button class="btn sm" data-x>Zrušiť</button><button class="btn sm primary" data-s>💾 Uložiť</button></div>
  ${kind === 'rich' ? `<input type="file" id="noteimg" hidden accept="image/*" data-change="note-img">${toolbarHtml()}<div id="ned" class="ned" contenteditable="true" spellcheck="true" lang="sk" style="max-height:60vh;overflow:auto" data-ph="Sem píš…">${html}</div>`
      : `<textarea id="ptxt" spellcheck="true" style="min-height:62vh;font:14px/1.6 ui-monospace,Consolas,monospace">${esc(raw)}</textarea>`}`;
  document.body.append(dlg); dlg.showModal();
  (kind === 'rich' ? $('#ned', dlg) : $('#ptxt', dlg)).focus();
  dlg.addEventListener('cancel', e => { if (!confirm('Zavrieť bez uloženia zmien?')) e.preventDefault(); });
  dlg.addEventListener('close', () => { nRange = null; dlg.remove(); });
  $('[data-x]', dlg).onclick = () => { if (confirm('Zavrieť bez uloženia zmien?')) dlg.close(); };
  $('[data-s]', dlg).onclick = async () => {
    const blob = kind === 'rich' ? new Blob(['﻿' + wrapDoc(d.name, $('#ned', dlg).innerHTML)], { type: 'application/msword' }) : new Blob([$('#ptxt', dlg).value], { type: 'text/plain' });
    d.blob = blob; d.size = blob.size; d.type = blob.type; await DB.put(d); dlg.close(); renderDocList(); toast('Dokument uložený');
  };
}

/* ====================== ČÍTANIE SÚBOROV (PDF / DOCX / PPTX / …) ====================== */
async function unzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf); let i = u8.length - 22;
  while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw new Error('Súbor je poškodený alebo nie je v podporovanom formáte.');
  const n = dv.getUint16(i + 10, true); let p = dv.getUint32(i + 16, true); const files = {};
  for (let k = 0; k < n && dv.getUint32(p, true) === 0x02014b50; k++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    files[new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl))] = { method, csize, off }; p += 46 + nl + el + cl;
  }
  return {
    names: Object.keys(files),
    async read(name) {
      const f = files[name]; if (!f) return null;
      const nl = dv.getUint16(f.off + 26, true), el = dv.getUint16(f.off + 28, true), s = f.off + 30 + nl + el, data = u8.subarray(s, s + f.csize);
      if (f.method === 0) return data;
      return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    }
  };
}
const xmlDoc = u8 => new DOMParser().parseFromString(new TextDecoder().decode(u8), 'application/xml');
async function docxText(blob) {
  const z = await unzip(await blob.arrayBuffer()), x = await z.read('word/document.xml'); if (!x) throw new Error('Toto nie je platný DOCX súbor.');
  return [...xmlDoc(x).getElementsByTagName('w:p')].map(p => [...p.getElementsByTagName('*')].map(e => e.nodeName === 'w:t' ? e.textContent : e.nodeName === 'w:tab' ? '\t' : '').join('')).join('\n');
}
async function pptxText(blob) {
  const z = await unzip(await blob.arrayBuffer()), num = s => +s.match(/(\d+)\.xml$/)[1];
  const slides = z.names.filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => num(a) - num(b)); if (!slides.length) throw new Error('Toto nie je platný PPTX súbor.');
  const out = [];
  for (const n of slides) out.push(`--- Snímka ${num(n)} ---\n` + [...xmlDoc(await z.read(n)).getElementsByTagName('a:p')].map(p => [...p.getElementsByTagName('a:t')].map(t => t.textContent).join('')).filter(Boolean).join('\n'));
  return out.join('\n\n');
}
const toB64 = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); });
/* vráti neutrálne časti: {file,mime,data} alebo {text} */
async function extractMaterial(blob, name) {
  const ext = extOf(name);
  if (ext === 'pdf') return [{ file: true, mime: 'application/pdf', data: await toB64(blob) }];
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return [{ file: true, mime: ext === 'jpg' ? 'image/jpeg' : 'image/' + ext, data: await toB64(blob) }];
  let text;
  if (ext === 'docx') text = await docxText(blob);
  else if (ext === 'pptx') text = await pptxText(blob);
  else if (['txt', 'md', 'csv'].includes(ext)) text = await blob.text();
  else if (['doc', 'html', 'htm'].includes(ext)) { const t = await blob.text(); if (!/<(html|body)/i.test(t)) throw new Error('Starý binárny formát .doc neviem čítať. Ulož ho vo Worde ako .docx alebo PDF.'); text = new DOMParser().parseFromString(t, 'text/html').body.innerText; }
  else throw new Error('Tento typ súboru (.' + ext + ') zatiaľ neviem čítať. Použi PDF, DOCX, PPTX, TXT alebo obrázok.');
  text = text.trim(); if (text.length < 20) throw new Error('V súbore som nenašiel žiadny text.');
  return [{ text: `Študijný materiál „${name}“:\n\n${text.slice(0, 200000)}` }];
}
function parseCards(t) {
  t = t.replace(/```(?:json)?/gi, ''); const a = t.search(/\[\s*\{/); if (a < 0) return [];
  const s = t.slice(a), b = s.lastIndexOf(']'); let arr;
  try { arr = JSON.parse(b >= 0 ? s.slice(0, b + 1) : s); } catch (e) { try { arr = JSON.parse(s.slice(0, s.lastIndexOf('}') + 1) + ']'); } catch (e2) { return []; } }
  return arr.filter(x => x && x.q && x.a).map(x => ({ q: String(x.q).trim(), a: String(x.a).trim() }));
}

/* ====================== AI KARTIČKY (Gemini zadarmo / OpenAI / Claude / ručný režim) ====================== */
const CLAUDE_MODEL = 'claude-sonnet-5-5';
const AI_SYS = 'Si pomocník pre študenta právnickej fakulty na Slovensku. Z dodaného študijného materiálu vytvor kvalitné kartičky na učenie (otázka – odpoveď). Pravidlá: píš po slovensky (latinské výrazy a názvy predpisov ponechaj); každá kartička testuje JEDEN pojem alebo myšlienku; otázka je krátka a konkrétna (napr. „Čo je vydržanie?“, „Aká je lehota na podanie…?“, „Aké sú podmienky…?“); odpoveď je presná a stručná (1–4 vety, pri vymenovaní jednotlivé body oddeľ novým riadkom); uprednostni definície, podmienky, lehoty, výnimky, rozdiely medzi pojmami a zásady; nevymýšľaj fakty, ktoré v materiáli nie sú; žiadne duplicity. Vráť IBA platné JSON pole objektov v tvare [{"q":"otázka","a":"odpoveď"}] bez akéhokoľvek ďalšieho textu.';
const AI_NAMES = { gemini: 'Google Gemini', openai: 'OpenAI (ChatGPT API)', claude: 'Claude', manual: 'ručný režim (ChatGPT)' };
const aiProv = () => S.settings.aiProvider || 'gemini';
function aiSettingsHtml() {
  const p = aiProv(), api = p !== 'manual';
  const info = {
    gemini: `<b>Predplatné Gemini (Google AI Pro) sa na to nedá použiť</b> – API je samostatná služba. Google ale dáva <b>bezplatný API kľúč</b>:
      <ol style="margin:6px 0;padding-left:20px"><li>Otvor <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> a prihlás sa Google účtom.</li><li>Klikni „Create API key“ a kľúč skopíruj.</li><li>Vlož ho sem nižšie.</li></ol>
      Bezplatná úroveň má denný limit (na kartičky bohato stačí). <b>Pozor:</b> pri bezplatnej úrovni Google môže odoslaný obsah využívať na zlepšovanie svojich služieb – nenahrávaj dôverné veci.`,
    openai: `<b>ChatGPT Pro API nezahŕňa.</b> OpenAI API je samostatná služba platená podľa spotreby – na <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com</a> si vytvoríš kľúč a musíš si dobiť kredit (Billing). Bez kreditu volanie zlyhá. Ak nechceš platiť navyše, použi <b>ručný režim</b>.`,
    claude: 'API kľúč z console.anthropic.com – <b>je spoplatnený</b> podľa spotreby (pri bežnom dokumente zvyčajne centy).',
    manual: '<b>Bez kľúča a bez poplatkov.</b> Využiješ svoje ChatGPT Pro (alebo akúkoľvek inú AI, aj webovú Gemini). Aplikácia pripraví zadanie, ty ho vložíš do ChatGPT a odpoveď vložíš späť – z nej sa vytvoria kartičky. Funguje aj bez spusteného servera.'
  }[p];
  const model = p === 'gemini' ? `<label class="fld" style="margin-top:10px"><span>Model Gemini</span><input value="${esc(S.settings.geminiModel || 'gemini-2.5-flash')}" data-input="gemini-model"></label>`
    : p === 'openai' ? `<label class="fld" style="margin-top:10px"><span>Model OpenAI</span><input value="${esc(S.settings.openaiModel || 'gpt-4o-mini')}" data-input="openai-model"></label>` : '';
  const keys = !api ? '' : AB.server ? `<p class="small" id="aistat" style="margin:10px 0">…</p>
  <div class="row wrap"><input type="password" id="aikey" placeholder="${{ gemini: 'AIza…', openai: 'sk-…', claude: 'sk-ant-…' }[p]}" style="flex:1;min-width:200px" autocomplete="off"><button class="btn primary" data-act="ai-save">Uložiť kľúč</button><button class="btn danger" data-act="ai-del">Odstrániť</button></div>
  <p class="muted small" style="margin-top:8px">Kľúč sa uloží len do súboru na tvojom počítači vedľa <code>server.js</code> – prehliadač ho nikdy nevidí a do záloh sa nedostane.</p>`
    : '<p class="small" style="margin-top:10px;color:var(--warn)">API režimy fungujú po spustení cez <code>Spustit-na-pozadi.bat</code> (adresa localhost:8765).</p>';
  return `<section class="card"><h2>✨ AI kartičky</h2>
  <label class="fld" style="margin:10px 0"><span>Poskytovateľ AI</span><select data-change="ai-prov">${Object.entries({ manual: 'Ručný režim – ChatGPT Pro, zadarmo', gemini: 'Google Gemini – bezplatný API kľúč', openai: 'OpenAI API – platené (kľúč)', claude: 'Claude API – platené (kľúč)' }).map(([v, l]) => `<option value="${v}" ${p === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <div class="muted small" style="line-height:1.6">${info}</div>${model}${keys}</section>`;
}
async function aiStatus() { const el = $('#aistat'); if (!el) return; try { el.innerHTML = (await (await fetch('/api/key?p=' + aiProv())).json()).set ? '<b>✅ Kľúč je nastavený</b>' : '❌ Kľúč zatiaľ nie je nastavený'; } catch (e) { } }
function aiErr(j, status) {
  const m = j.error?.message || '', code = j.error?.code || '';
  if (code === 'insufficient_quota') return 'Na OpenAI API účte nie je kredit. API sa platí zvlášť od ChatGPT Pro – dobi kredit, alebo použi ručný režim.';
  if (status === 429) return 'Prekročený limit využitia AI (minútový/denný). Skús o chvíľu alebo zajtra.';
  if (status === 404) return 'Model neexistuje. Zmeň jeho názov v Nastaveniach.';
  if (status === 401 || (status === 400 && /API key/i.test(m))) return 'Kľúč nie je platný – skontroluj ho v Nastaveniach.';
  return m || 'Chyba ' + status;
}
async function aiGenerate(parts, n, focus) {
  const ask = `Vytvor približne ${n} kartičiek.${focus ? ' Zameranie: ' + focus + '.' : ''}`, prov = aiProv(), JH = { 'content-type': 'application/json' };
  if (prov === 'gemini') {
    const body = { systemInstruction: { parts: [{ text: AI_SYS }] }, contents: [{ role: 'user', parts: [...parts.map(p => p.file ? { inlineData: { mimeType: p.mime, data: p.data } } : { text: p.text }), { text: ask }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192, temperature: 0.3 } };
    const r = await fetch('/api/gemini?model=' + encodeURIComponent(S.settings.geminiModel || 'gemini-2.5-flash'), { method: 'POST', headers: JH, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(aiErr(j, r.status));
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    if (!text) throw new Error(j.promptFeedback?.blockReason ? 'Google odpoveď zablokoval (' + j.promptFeedback.blockReason + ').' : 'AI nevrátila žiadny text.');
    return text;
  }
  if (prov === 'openai') {
    const content = parts.map(p => p.file ? (p.mime === 'application/pdf' ? { type: 'file', file: { filename: 'material.pdf', file_data: `data:application/pdf;base64,${p.data}` } } : { type: 'image_url', image_url: { url: `data:${p.mime};base64,${p.data}` } }) : { type: 'text', text: p.text });
    const r = await fetch('/api/openai', { method: 'POST', headers: JH, body: JSON.stringify({ model: S.settings.openaiModel || 'gpt-4o-mini', temperature: 0.3, messages: [{ role: 'system', content: AI_SYS }, { role: 'user', content: [...content, { type: 'text', text: ask }] }] }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(aiErr(j, r.status));
    return j.choices?.[0]?.message?.content || '';
  }
  const blocks = parts.map(p => p.file ? (p.mime === 'application/pdf' ? { type: 'document', source: { type: 'base64', media_type: p.mime, data: p.data } } : { type: 'image', source: { type: 'base64', media_type: p.mime, data: p.data } }) : { type: 'text', text: p.text });
  const r = await fetch('/api/claude', { method: 'POST', headers: JH, body: JSON.stringify({ model: CLAUDE_MODEL, max_tokens: 8000, system: AI_SYS, messages: [{ role: 'user', content: [...blocks, { type: 'text', text: ask }] }] }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(aiErr(j, r.status));
  return (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
}
function showCards(dlg, cards) {
  const res = $('#aires', dlg);
  res.innerHTML = `<div class="row" style="margin-bottom:8px"><b style="flex:1">Vygenerované: ${cards.length} – uprav alebo odškrtni, čo nechceš</b><button class="btn primary sm" id="aiadd">➕ Pridať vybrané</button></div>
  <div style="max-height:42vh;overflow:auto">${cards.map(c => `<div class="aic"><input type="checkbox" checked><div style="flex:1"><textarea rows="2" data-q>${esc(c.q)}</textarea><textarea rows="2" data-a>${esc(c.a)}</textarea></div></div>`).join('')}</div>`;
  $('#aiadd', dlg).onclick = () => {
    const subjectId = $('#ais', dlg).value; let k = 0;
    res.querySelectorAll('.aic').forEach(r => { const q = $('[data-q]', r).value.trim(), a = $('[data-a]', r).value.trim(); if ($('input', r).checked && q && a) { S.cards.push({ id: uid(), subjectId, q, a, box: 1, due: '' }); k++; } });
    save(); dlg.close(); ui.cardSubj = ''; toast(`Pridaných kartičiek: ${k}`); if (route === 'kartky') render(); else location.hash = 'kartky';
  };
}
function aiCardsDialog(docId) {
  const prov = aiProv(), manual = prov === 'manual';
  if (!manual && !AB.server) return alert('API režimy fungujú po spustení cez Spustit-na-pozadi.bat (adresa localhost:8765). Ručný režim funguje vždy – prepni ho v Nastaveniach.');
  if (subjectsNeeded()) return;
  const pre = docs.find(d => d.id === docId), sid = pre?.subjectId || ui.cardSubj || '';
  const dlg = document.createElement('dialog'); dlg.className = 'modal big';
  dlg.innerHTML = `<h3>✨ Kartičky z dokumentu (AI)</h3><div class="fgrid">
  <label class="fld half"><span>Nahraj súbor (PDF, DOCX, PPTX, TXT, obrázok)</span><input type="file" id="aif" accept=".pdf,.docx,.pptx,.txt,.md,.csv,.html,.doc,.png,.jpg,.jpeg,.webp"></label>
  <label class="fld half"><span>…alebo vyber z mojich dokumentov</span><select id="aid"><option value="">—</option>${docs.map(d => `<option value="${d.id}" ${d.id === docId ? 'selected' : ''}>${esc((folderOf(d) ? fPathName(folderOf(d)) + ' / ' : '') + d.name)}</option>`).join('')}</select></label>
  <label class="fld half"><span>Pridať do predmetu</span><select id="ais">${subjOpts('').map(([v, l]) => `<option value="${v}" ${v === sid ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
  <label class="fld half"><span>Približný počet kartičiek</span><select id="ain">${[10, 20, 30, 40].map(n => `<option ${n === 20 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="fld"><span>Zameranie (nepovinné)</span><input id="aifo" placeholder="napr. iba definície a lehoty, kapitola 3…"></label></div>
  <div id="aires" style="margin-bottom:14px"></div><div class="row end"><span class="muted small" style="margin-right:auto">AI: ${AI_NAMES[prov]}</span><button class="btn ghost" data-x>Zavrieť</button><button class="btn primary" id="aigo">${manual ? '📋 Pripraviť zadanie pre ChatGPT' : '✨ Vygenerovať'}</button></div>`;
  document.body.append(dlg); dlg.showModal();
  dlg.addEventListener('close', () => dlg.remove()); $('[data-x]', dlg).onclick = () => dlg.close();
  const res = $('#aires', dlg), btn = $('#aigo', dlg);
  btn.onclick = async () => {
    const f = $('#aif', dlg).files[0], d = docs.find(x => x.id === $('#aid', dlg).value), name = f?.name || d?.name;
    if (d && !f) await ensureBlob(d);
    const blob = f || d?.blob; if (!blob) return toast('Vyber súbor alebo dokument');
    const n = +$('#ain', dlg).value, focus = $('#aifo', dlg).value.trim();
    btn.disabled = true;
    try {
      if (manual) {
        res.innerHTML = '<div class="empty small">⏳ Čítam dokument…</div>';
        const parts = await extractMaterial(blob, name), txt = parts.filter(p => p.text).map(p => p.text).join('\n\n'), hasFile = parts.some(p => p.file);
        const ask = `Vytvor približne ${n} kartičiek.${focus ? ' Zameranie: ' + focus + '.' : ''}`;
        const prompt = `${AI_SYS}\n\n${ask}\n\n` + (hasFile ? `Študijný materiál je v priloženom súbore „${name}“.` : txt.slice(0, 90000));
        let copied = true; try { await navigator.clipboard.writeText(prompt); } catch (e) { copied = false; }
        res.innerHTML = `<div class="card" style="box-shadow:none;margin-bottom:10px"><b>1.</b> ${copied ? '✅ Zadanie je v schránke.' : 'Skopíruj zadanie nižšie (Ctrl+C).'} <a href="https://chatgpt.com/" target="_blank" rel="noopener">Otvor ChatGPT</a> a vlož ho (Ctrl+V).${hasFile ? ` <b>Súbor „${esc(name)}“ prilož v ChatGPT ručne</b> (sponka / „+“).` : ''}
          <details style="margin-top:6px"><summary class="small muted" style="cursor:pointer">Zobraziť zadanie</summary><textarea readonly rows="6" style="margin-top:6px;font-size:12px">${esc(prompt.length > 20000 ? prompt.slice(0, 20000) + '\n… (skrátené v náhľade, v schránke je celé)' : prompt)}</textarea></details></div>
          <div class="card" style="box-shadow:none"><b>2.</b> Skopíruj odpoveď od ChatGPT a vlož ju sem:<textarea id="aipaste" rows="5" placeholder='[{"q":"…","a":"…"}, …]' style="margin:8px 0"></textarea><button class="btn primary sm" id="aimk">Vytvoriť kartičky</button></div>`;
        $('#aimk', dlg).onclick = () => { const c = parseCards($('#aipaste', dlg).value); if (!c.length) return toast('V odpovedi som nenašiel kartičky – vlož celú odpoveď (JSON zoznam)'); showCards(dlg, c); };
      } else {
        res.innerHTML = '<div class="empty small">⏳ Čítam dokument a vytváram kartičky… (môže to trvať aj minútu)</div>';
        if (!(await (await fetch('/api/key?p=' + prov)).json()).set) throw new Error('Najprv v Nastaveniach ulož AI kľúč (sekcia „AI kartičky“).');
        const cards = parseCards(await aiGenerate(await extractMaterial(blob, name), n, focus));
        if (!cards.length) throw new Error('AI nevrátila použiteľné kartičky. Skús iný dokument alebo menší rozsah.');
        showCards(dlg, cards);
      }
    } catch (e) { res.innerHTML = `<div class="empty small" style="color:var(--bad)">⚠️ ${esc(e.message)}</div>`; }
    btn.disabled = false; btn.textContent = manual ? '📋 Pripraviť zadanie znova' : '✨ Vygenerovať znova';
  };
}
INP['openai-model'] = v => { S.settings.openaiModel = v.trim(); save(); };

/* ====================== AKCIE: dokumenty, priečinky, AI ====================== */
Object.assign(A, {
  'doc-new': () => openForm('Nový dokument', [
    { name: 'name', label: 'Názov', req: 1, ph: 'napr. Zápisky z rímskeho práva' },
    { name: 'type', label: 'Typ', type: 'select', options: [['rich', 'Formátovaný dokument (Word .doc)'], ['text', 'Textový súbor (.txt)']] },
    { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(), half: 1 }, { name: 'cat', label: 'Kategória', type: 'select', options: [['', '— žiadna —'], ...DOC_CATS], half: 1 }],
    { subjectId: ui.docSubj, cat: ui.docCat }, async v => {
      const rich = v.type === 'rich'; let name = v.name.trim().replace(/[\\/:*?"<>|]/g, '_');
      name = rich ? name.replace(/\.(docx?|html?)$/i, '') + '.doc' : (/\.(txt|md)$/i.test(name) ? name : name + '.txt');
      const blob = new Blob([rich ? '﻿' + wrapDoc(name, '<p><br></p>') : ''], { type: rich ? 'application/msword' : 'text/plain' });
      const d = { id: uid(), name, type: blob.type, size: blob.size, subjectId: v.subjectId || '', cat: v.cat || '', folder: ui.docFolder || '', star: false, added: Date.now(), blob, editable: rich ? 'rich' : 'text' };
      await DB.put(d); docs.push(d); render(); docEditor(d);
    }, null, 'Vytvoriť a otvoriť'),
  'doc-open': el => { const d = docs.find(x => x.id === el.dataset.id); if (d.editable === 'rich') docEditor(d); else previewDoc(d); },
  'doc-editc': el => docEditor(docs.find(x => x.id === el.dataset.id)),
  'doc-edit': el => {
    const d = docs.find(x => x.id === el.dataset.id);
    openForm('Upraviť dokument', [{ name: 'name', label: 'Názov súboru', req: 1 }, { name: 'folder', label: 'Priečinok', type: 'select', options: folderOpts() }, { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(), half: 1 }, { name: 'cat', label: 'Kategória', type: 'select', options: [['', '— žiadna —'], ...DOC_CATS], half: 1 }],
      { ...d, folder: folderOf(d) }, async v => { Object.assign(d, v); await DB.put(d); renderDocList(); });
  },
  'doc-ai': el => aiCardsDialog(el.dataset.id),
  'card-ai': () => aiCardsDialog(),
  'folder-open': el => { ui.docFolder = el.dataset.id || ''; ui.docQ = ''; ui.docSubj = ''; ui.docCat = ''; render(); },
  'folder-new': () => openForm('Nový priečinok', [{ name: 'name', label: 'Názov priečinka', req: 1, ph: 'napr. 1. ročník  alebo  Rímske právo' }], null, v => { S.folders.push({ id: uid(), name: v.name.trim(), parent: ui.docFolder || '' }); save(); render(); }, null, 'Vytvoriť'),
  'folder-edit': el => {
    const f = fById(el.dataset.id);
    openForm('Upraviť priečinok', [{ name: 'name', label: 'Názov', req: 1 }, { name: 'parent', label: 'Umiestnenie', type: 'select', options: folderOpts(f.id) }], { name: f.name, parent: f.parent || '' }, v => { f.name = v.name.trim(); f.parent = v.parent; save(); render(); });
  },
  'folder-del': el => {
    const f = fById(el.dataset.id), n = docs.filter(d => folderOf(d) === f.id).length + S.folders.filter(x => x.parent === f.id).length;
    if (!confirm(`Zmazať priečinok „${f.name}“?${n ? ` Jeho obsah (${n}) sa presunie o úroveň vyššie – nič sa nevymaže.` : ''}`)) return;
    S.folders.filter(x => x.parent === f.id).forEach(x => x.parent = f.parent || '');
    docs.filter(d => folderOf(d) === f.id).forEach(d => { d.folder = f.parent || ''; DB.put(d); });
    S.folders = S.folders.filter(x => x !== f); if (ui.docFolder === f.id) ui.docFolder = f.parent || ''; save(); render();
  },
  'ai-save': async () => { const k = $('#aikey').value.trim(); if (!k) return; const r = await fetch('/api/key?p=' + aiProv(), { method: 'POST', body: JSON.stringify({ key: k }) }); if (r.ok) { $('#aikey').value = ''; toast('Kľúč uložený'); aiStatus(); } else toast('⚠️ ' + await r.text()); },
  'ai-del': async () => { await fetch('/api/key?p=' + aiProv(), { method: 'DELETE' }); aiStatus(); toast('Kľúč odstránený'); }
});
CH['ai-prov'] = el => { S.settings.aiProvider = el.value; save(); render(); };
INP['gemini-model'] = v => { S.settings.geminiModel = v.trim(); save(); };

/* presúvanie dokumentov ťahaním na priečinok / cestu navrchu */
document.addEventListener('dragstart', e => { const c = e.target.closest?.('[data-dragdoc]'); if (c) { e.dataTransfer.setData('text/plain', 'doc:' + c.dataset.dragdoc); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { e.target.closest?.('.fcard,.crumb')?.classList.add('over'); });
document.addEventListener('dragleave', e => { e.target.closest?.('.fcard,.crumb')?.classList.remove('over'); });
document.addEventListener('drop', async e => {
  const t = e.target.closest?.('.fcard,.crumb'); if (!t || route !== 'dokumenty') return;
  e.preventDefault(); t.classList.remove('over'); const target = t.dataset.fid ?? '', txt = e.dataTransfer.getData('text/plain') || '';
  if (txt.startsWith('doc:')) { const d = docs.find(x => x.id === txt.slice(4)); if (d && folderOf(d) !== target) { d.folder = target; await DB.put(d); toast('Dokument presunutý'); render(); } }
  else if (e.dataTransfer.files.length) addFiles([...e.dataTransfer.files], target);
});

/* ====================== UI: prepojenie panela nástrojov, scroll a efekty ====================== */
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TB_STATE = ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'];
function updToolbar() {
  const ed = $('#ned'), s = getSelection(); if (!ed || !s.rangeCount || !ed.contains(s.anchorNode)) return;
  const st = c => { try { return document.queryCommandState(c); } catch (e) { return false; } };
  const val = c => { try { return String(document.queryCommandValue(c) || ''); } catch (e) { return ''; } };
  document.querySelectorAll('.ntool [data-c]').forEach(b => { if (TB_STATE.includes(b.dataset.c)) b.classList.toggle('on', st(b.dataset.c)); });
  const setSel = (nc, v, hi) => { const el = document.querySelector(`.ntool select[data-nc="${nc}"]`); if (!el) return; const o = [...el.options].find(x => x.value && x.value.toLowerCase() === v.toLowerCase()); el.value = o ? o.value : ''; el.classList.toggle('on', !!o && hi(o.value)); };
  let blk = val('formatBlock').replace(/[<>]/g, '').toUpperCase(); if (!['H1', 'H2', 'H3', 'BLOCKQUOTE'].includes(blk)) blk = 'P';
  setSel('formatBlock', blk, v => v !== 'P');
  setSel('fontName', val('fontName').replace(/["']/g, ''), () => true);
  setSel('fontSize', val('fontSize'), v => v !== '3');
}
/* hlavička, ukazovateľ posunu, tlačidlo hore */
const sprog = Object.assign(document.createElement('div'), { id: 'sprog' });
const totop = Object.assign(document.createElement('button'), { id: 'totop', title: 'Späť hore', textContent: '↑' });
document.body.append(sprog, totop); totop.onclick = () => scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
const hdrRO = new ResizeObserver(() => { const h = $('.page-h'); if (h) document.documentElement.style.setProperty('--hh', h.offsetHeight + 'px'); });
function updHeader() {
  const h = $('.page-h'), root = document.documentElement;
  if (!h) { root.style.setProperty('--hh', '0px'); return; }
  const on = h.classList.contains('stuck'); if (!on && scrollY > 40) h.classList.add('stuck'); else if (on && scrollY < 10) h.classList.remove('stuck');
  root.style.setProperty('--hh', h.offsetHeight + 'px'); hdrRO.disconnect(); hdrRO.observe(h);
}
function onScroll() {
  updHeader(); const max = document.documentElement.scrollHeight - innerHeight;
  sprog.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%'; totop.classList.toggle('show', scrollY > 500);
}
let scrollTick = false;
addEventListener('scroll', () => { if (scrollTick) return; scrollTick = true; requestAnimationFrame(() => { scrollTick = false; onScroll(); }); }, { passive: true });
addEventListener('resize', onScroll);
/* postupné zobrazenie kariet pri zmene stránky */
let rvIO = null, lastRoute = null;
function revealInit() {
  if (REDUCED || !('IntersectionObserver' in window)) return;
  rvIO?.disconnect();
  rvIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const el = en.target; el.classList.add('in'); rvIO.unobserve(el); setTimeout(() => el.classList.remove('rv', 'in'), 900); } }), { threshold: .05 });
  [...document.querySelectorAll('#main .stat,#main .card,#main .dcard,#main .maxim')].forEach((el, i) => { el.style.setProperty('--d', Math.min(i, 8) * 45 + 'ms'); el.classList.add('rv'); rvIO.observe(el); });
}
const render0 = render;
render = function () {
  render0(); const changed = lastRoute !== route; lastRoute = route;
  if (changed) { revealInit(); if (!REDUCED) { const an = $('#main').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); setTimeout(() => { try { an.cancel(); } catch (e) { } }, 500); } }   /* po 0,5 s sa animácia vždy zruší, aby nemohla ostať zaseknutá */
  onScroll();
};
/* efekt kliknutia – pulz v mieste kurzora (prežije aj prekreslenie stránky) */
const CLICKABLE = '.btn,.tab,.icon,.tbb,.chk,.crumb,.nitem,.cell,.side nav a,.fcard,.dcard .nm,.links a,.lesson,.tbs,#totop';
document.addEventListener('pointerdown', e => {
  if (REDUCED || e.button > 0) return; const t = e.target.closest?.(CLICKABLE); if (!t || t.disabled) return;
  const b = document.createElement('span'); b.className = 'burst'; b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
  (document.querySelector('dialog[open]') || document.body).append(b); setTimeout(() => b.remove(), 600);
});

/* ====================== SYNCHRONIZÁCIA (počítač doma / Google Drive) ====================== */
let docsLoaded = false;
const SYNC = { mode: 'off', on: false, rev: 0, dirty: false, busy: false, again: false, timer: null, last: 0, err: '', prog: '', pristine: false, local: true, loop: false };
const modeKey = () => 'iustitia.sync' + (SYNC.mode === 'server' ? '' : '.' + SYNC.mode);
const syncSave = () => { try { localStorage.setItem(modeKey(), JSON.stringify({ rev: SYNC.rev, dirty: SYNC.dirty, ok: SYNC.ok || 0 })); } catch (e) { } };
function syncSoon() { if (!SYNC.on) return; clearTimeout(SYNC.timer); SYNC.timer = setTimeout(() => syncNow(), 8000); }   // zmeny sa zhromaždia a odošlú naraz (nie po každom stlačení klávesu)
function syncTouch() { if (!SYNC.on) return; SYNC.dirty = true; syncSave(); syncSoon(); }
/* zlúčenie po položkách: vyhráva novšia úprava (_m), zmazanie vyhráva nad staršou úpravou, poznámky upravené na oboch miestach naraz sa nestratia (vznikne kópia) */
function mergeState(srv, loc, since) {
  const out = Object.assign(blank(), srv), del = {};
  for (const src of [srv.del, loc.del]) for (const [id, t] of Object.entries(src || {})) del[id] = Math.max(del[id] || 0, t);
  const conflicts = [];
  SCOLL.forEach(k => {
    const m = new Map(); (srv[k] || []).forEach(x => m.set(x.id, x));
    (loc[k] || []).forEach(x => {
      const o = m.get(x.id); if (!o) { m.set(x.id, x); return; }
      const lm = x._m || 0, rm = o._m || 0;
      if (k === 'notes' && since && lm > since && rm > since && jsonNoM(x) !== jsonNoM(o)) {
        const older = lm >= rm ? o : x, newer = lm >= rm ? x : o; m.set(x.id, newer);
        const cp = JSON.parse(JSON.stringify(older)); cp.id = uid(); cp.title = (cp.title || 'Poznámka') + ' (z druhého zariadenia)'; cp._m = Date.now(); m.set(cp.id, cp); conflicts.push(cp.title);
      } else if (lm >= rm) m.set(x.id, x);
    });
    out[k] = [...m.values()].filter(x => !(del[x.id] && (x._m || 0) <= del[x.id]));
  });
  const alive = new Set(SCOLL.flatMap(k => out[k].map(x => x.id)));
  Object.keys(del).forEach(id => { if (alive.has(id)) delete del[id]; });
  out.del = del; out.settings = Object.assign(blank().settings, srv.settings, loc.settings); out.docDel = Object.assign({}, srv.docDel, loc.docDel);
  if (conflicts.length) setTimeout(() => toast('ℹ️ Poznámka bola upravená na dvoch miestach naraz – obe verzie som zachoval'), 300);
  return out;
}
const rawSaveS = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const editingNow = () => { const a = document.activeElement; return !!document.querySelector('dialog[open]') || !!(a && (a.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(a.tagName))); };
const docMeta = d => ({ name: d.name, type: d.type, size: d.size, subjectId: d.subjectId || '', cat: d.cat || '', folder: d.folder || '', star: !!d.star, added: d.added, editable: d.editable || '' });

/* ---------- adaptér 1: server v počítači ---------- */
const SBserver = {
  async begin() { },
  async getState(rev) { const r = await fetch('/api/sync/state?rev=' + rev); if (!r.ok) throw new Error('server (' + r.status + ')'); return r.json(); },
  async putState(rev, data) {
    const r = await fetch('/api/sync/state', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rev, data }) });
    if (r.status === 409) { const j = await r.json(); return { conflict: true, rev: j.rev, data: j.data }; }
    if (!r.ok) throw new Error('server (' + r.status + ')'); return { rev: (await r.json()).rev };
  },
  async listDocs() { const r = await fetch('/api/sync/docs'); if (!r.ok) throw new Error('server (' + r.status + ')'); return r.json(); },
  async getDoc(id) { const r = await fetch('/api/sync/doc?id=' + id); if (!r.ok) throw new Error('sťahovanie dokumentu (' + r.status + ')'); return r.blob(); },
  async putDoc(d) { const r = await fetch(`/api/sync/doc?id=${d.id}&mod=${d.mod}`, { method: 'POST', headers: { 'x-meta': encodeURIComponent(JSON.stringify(docMeta(d))) }, body: d.blob }); if (!r.ok) throw new Error('nahrávanie dokumentu (' + r.status + ')'); },
  async delDoc(id, mod) { const r = await fetch(`/api/sync/doc/delete?id=${id}&mod=${mod}`, { method: 'POST' }); if (!r.ok) throw new Error('mazanie dokumentu (' + r.status + ')'); }
};

/* ---------- adaptér 2: Google Drive (skrytý priečinok aplikácie) ---------- */
const DSCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const DRIVE = { token: '', exp: 0, client: null, clientId: '', cb: null, files: [], needAuth: false, authing: false, failed: false, lastTry: 0 };
const DAPI = () => window.__DRIVE_API || 'https://www.googleapis.com/drive/v3';
const DUP = () => window.__DRIVE_UPLOAD || 'https://www.googleapis.com/upload/drive/v3';
const driveClientId = () => window.IUSTITIA_CONFIG?.googleClientId || localStorage.getItem('iustitia.gclient') || '';
function loadGIS() {
  return new Promise((res, rej) => {
    if (window.google?.accounts?.oauth2) return res();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = res;
    s.onerror = () => rej(new Error('Nepodarilo sa načítať prihlásenie Google (si pripojený na internet?)')); document.head.append(s);
  });
}
/* stolná aplikácia: prihlásenie prebehne v bežnom prehliadači, server drží trvalý obnovovací token (okno Googlu vo vnútri aplikácie Google blokuje) */
let deskP = null;
const deskInfo = () => deskP || (deskP = fetch('/api/gdrive/status').then(r => r.ok ? r.json() : { desktop: false }).then(j => j && typeof j === 'object' ? j : { desktop: false }).catch(() => ({ desktop: false })));
async function deskToken() {
  const force = DRIVE.force; DRIVE.force = false;
  const r = await fetch('/api/gdrive/token' + (force ? '?force=1' : '')); if (!r.ok) return false;
  const j = await r.json(); DRIVE.token = j.token; DRIVE.exp = j.exp;
  try { localStorage.setItem('iustitia.gconn', '1'); } catch (e) { } return true;
}
async function driveAuthDesk(interactive) {
  if (await deskToken()) return DRIVE.token;
  if (!interactive) throw new Error('AUTH');
  const id = driveClientId(); if (!id) throw new Error('Chýba Google Client ID – pozri Nastavenia → Synchronizácia.');
  const s = await fetch('/api/gdrive/start', { method: 'POST', body: JSON.stringify({ clientId: id }) }), sj = await s.json().catch(() => ({}));
  if (!s.ok) throw new Error(sj.error?.message || 'Prihlásenie sa nepodarilo spustiť');
  window.open(sj.url, '_blank'); toast('🌐 Dokonči prihlásenie v otvorenom prehliadači…');
  for (let i = 0; i < 120; i++) { await new Promise(r => setTimeout(r, 1500)); if (await deskToken()) return DRIVE.token; }
  throw new Error('Prihlásenie vypršalo – skús znova.');
}
function driveAuth(interactive) {
  return new Promise(async (res, rej) => {
    try { if ((await deskInfo()).desktop) return driveAuthDesk(interactive).then(res, rej); } catch (e) { return rej(e); }
    try { await loadGIS(); } catch (e) { return rej(e); }
    const id = driveClientId(); if (!id) return rej(new Error('Chýba Google Client ID – pozri Nastavenia → Synchronizácia.'));
    if (!DRIVE.client || DRIVE.clientId !== id) { DRIVE.clientId = id; DRIVE.client = google.accounts.oauth2.initTokenClient({ client_id: id, scope: DSCOPE, callback: r => DRIVE.cb && DRIVE.cb(r), error_callback: e => DRIVE.cb && DRIVE.cb({ error: e?.type || 'popup' }) }); }
    DRIVE.cb = r => {
      if (r.error || !r.access_token) return rej(new Error('AUTH'));
      DRIVE.token = r.access_token; DRIVE.exp = Date.now() + (r.expires_in || 3600) * 1000;
      try { localStorage.setItem('iustitia.gtok', JSON.stringify({ t: DRIVE.token, e: DRIVE.exp })); localStorage.setItem('iustitia.gconn', '1'); } catch (e) { }
      res(DRIVE.token);
    };
    DRIVE.client.requestAccessToken({ prompt: interactive ? '' : 'none' });
  });
}
async function driveToken() {
  if (window.__DRIVE_TOKEN) return window.__DRIVE_TOKEN;
  if (DRIVE.token && Date.now() < DRIVE.exp - 60000) return DRIVE.token;
  if ((await deskInfo()).desktop && await deskToken()) return DRIVE.token;   // stolná aplikácia: obnovenie potichu cez server
  throw new Error('AUTH');
}
async function dfetch(url, opts = {}) {
  const t = await driveToken(), r = await fetch(url, { ...opts, headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + t } });
  if (r.status === 401) { DRIVE.token = ''; DRIVE.force = true; throw new Error('AUTH'); }
  if (!r.ok) throw new Error('Google Drive (' + r.status + ')'); return r;
}
async function dlist() {
  let files = [], page = '';
  do { const j = await (await dfetch(`${DAPI()}/files?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name,appProperties)${page ? '&pageToken=' + page : ''}`)).json(); files = files.concat(j.files || []); page = j.nextPageToken || ''; } while (page);
  return files;
}
async function dup(id, meta, blob) {            // nahranie súboru (multipart) – vytvorenie alebo aktualizácia
  const b = 'iu' + Math.random().toString(36).slice(2), type = blob.type || 'application/octet-stream';
  const body = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${type}\r\n\r\n`, blob, `\r\n--${b}--`]);
  const r = await dfetch(`${DUP()}/files${id ? '/' + id : ''}?uploadType=multipart&fields=id,name,appProperties`, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body });
  return r.json();
}
const SBdrive = {
  file(name) { return DRIVE.files.find(f => f.name === name); },
  store(nf) { const i = DRIVE.files.findIndex(f => f.id === nf.id); if (i >= 0) DRIVE.files[i] = nf; else DRIVE.files.push(nf); },
  async begin(full) {                          // celý zoznam súborov len občas; pri bežnej kontrole stačí pozrieť revíziu stavu (1 malý dotaz)
    const f = this.file('state.json');
    if (full || !f || !DRIVE.files.length) { DRIVE.files = await dlist(); return; }
    this.store({ ...f, ...(await (await dfetch(`${DAPI()}/files/${f.id}?fields=id,name,appProperties`)).json()) });
  },
  async getState(rev) {
    const f = this.file('state.json'); if (!f) return { rev: 0, same: rev === 0 };
    const rr = +(f.appProperties?.rev || 0); if (rr === rev) return { rev: rr, same: true };
    return { rev: rr, data: await (await dfetch(`${DAPI()}/files/${f.id}?alt=media`)).json() };
  },
  async putState(rev, data) {
    const f = this.file('state.json');
    if (f) { const m = await (await dfetch(`${DAPI()}/files/${f.id}?fields=appProperties`)).json(), rr = +(m.appProperties?.rev || 0); if (rr !== rev) return { conflict: true, rev: rr, data: await (await dfetch(`${DAPI()}/files/${f.id}?alt=media`)).json() }; }
    const nf = await dup(f?.id, { name: 'state.json', appProperties: { rev: String(rev + 1) }, ...(f ? {} : { parents: ['appDataFolder'] }) }, new Blob([JSON.stringify(data)], { type: 'application/json' }));
    this.store(nf); return { rev: rev + 1 };
  },
  async readIndex() { const f = this.file('docs-index.json'); return f ? (await dfetch(`${DAPI()}/files/${f.id}?alt=media`)).json() : {}; },
  async listDocs() { return this.readIndex(); },
  async writeIndex(mut) {
    const idx = await this.readIndex(); mut(idx); const f = this.file('docs-index.json');
    this.store(await dup(f?.id, { name: 'docs-index.json', ...(f ? {} : { parents: ['appDataFolder'] }) }, new Blob([JSON.stringify(idx)], { type: 'application/json' })));
  },
  async getDoc(id) { const f = this.file('doc_' + id); if (!f) throw new Error('dokument nie je na Google Drive'); return (await dfetch(`${DAPI()}/files/${f.id}?alt=media`)).blob(); },
  async putDoc(d) {
    const f = this.file('doc_' + d.id);
    this.store(await dup(f?.id, { name: 'doc_' + d.id, ...(f ? {} : { parents: ['appDataFolder'] }) }, d.blob));
    await this.writeIndex(idx => { if (!idx[d.id] || idx[d.id].mod <= d.mod) idx[d.id] = { meta: docMeta(d), mod: d.mod, del: false }; });
  },
  async delDoc(id, mod) {
    const f = this.file('doc_' + id); if (f) { await dfetch(`${DAPI()}/files/${f.id}`, { method: 'DELETE' }); DRIVE.files = DRIVE.files.filter(x => x !== f); }
    await this.writeIndex(idx => { idx[id] = { meta: {}, mod, del: true }; });
  }
};
const SB = () => (SYNC.mode === 'drive' ? SBdrive : SBserver);

/* ---------- vlastná synchronizácia ---------- */
async function syncState() {
  const sb = SB();
  if (SYNC.dirty) {
    if (nTimer) flushNote();
    let changed = false;
    for (let i = 0; i < 3; i++) {
      const r = await sb.putState(SYNC.rev, S);
      if (r.conflict) { S = mergeState(r.data || {}, S, SYNC.ok); snapReset(); SYNC.rev = r.rev; rawSaveS(); changed = true; continue; }
      SYNC.rev = r.rev; SYNC.dirty = false; syncSave(); return changed;
    }
    return changed;
  }
  const j = await sb.getState(SYNC.rev); if (j.same || !j.data) return false;
  if (editingNow()) return false;                       // neprepisuj to, čo práve píšeš – skúsi sa neskôr
  if (SYNC.rev === 0 && !SYNC.pristine) { S = mergeState(j.data, S, 0); snapReset(); SYNC.rev = j.rev; SYNC.dirty = true; rawSaveS(); syncSave(); syncSoon(); return true; }
  const b = blank(); S = Object.assign(b, j.data, { settings: Object.assign(b.settings, j.data.settings) }); snapReset(); SYNC.rev = j.rev; SYNC.dirty = false; SYNC.pristine = false; rawSaveS(); syncSave(); applyTheme(); return true;
}
const LAZY_MB = 25;   // na telefóne sa väčšie dokumenty sťahujú až pri otvorení
async function ensureBlob(d) {
  if (d.blob) return true; toast('⏳ Sťahujem dokument…');
  try { d.blob = new Blob([await SB().getDoc(d.id)], { type: d.type || '' }); d.remote = false; await DB.put(d, true); return true; }
  catch (e) { toast(e.message === 'AUTH' ? '⚠️ Najprv obnov prihlásenie (☁ vpravo hore)' : '⚠️ Dokument sa nepodarilo stiahnuť'); return false; }
}
async function downDoc(id, R) {
  let d;
  if (!SYNC.local && (R.meta.size || 0) > LAZY_MB * 1048576) d = { ...R.meta, id, mod: R.mod, blob: null, remote: true };
  else d = { ...R.meta, id, mod: R.mod, blob: new Blob([await SB().getDoc(id)], { type: R.meta.type || '' }) };
  await DB.put(d, true); const i = docs.findIndex(x => x.id === id); if (i >= 0) docs[i] = d; else docs.push(d);
}
async function upDoc(d) {
  if (!d.blob) return; if (!d.mod) { d.mod = Date.now(); await DB.put(d, true); }
  await SB().putDoc(d);
}
async function syncDocs() {
  let changed = false; const sb = SB(), del = S.docDel || {};
  for (const [id, ts] of Object.entries(del)) { try { await sb.delDoc(id, ts); delete del[id]; } catch (e) { if (e.message === 'AUTH') throw e; } }
  const idx = await sb.listDocs(), ops = [];
  for (const id of new Set([...docs.map(d => d.id), ...Object.keys(idx)])) {
    const L = docs.find(d => d.id === id), R = idx[id], lm = L?.mod || 0;
    if (R?.del) { if (L && lm <= R.mod) ops.push(['rm', id]); else if (L) ops.push(['up', id]); }
    else if (L && !R) ops.push(['up', id]);
    else if (R && !L) ops.push(['down', id]);
    else if (R.mod > lm) ops.push(['down', id]);
    else if (lm > R.mod) ops.push(['up', id]);
  }
  for (let i = 0; i < ops.length; i++) {
    const [t, id] = ops[i], L = docs.find(d => d.id === id); SYNC.prog = `Dokumenty: ${i + 1}/${ops.length}` + (L ? ' – ' + L.name : ''); if (route === 'nastavenia') syncInfo();
    if (t === 'rm') { await DB.del(id); docs = docs.filter(d => d.id !== id); changed = true; }
    else if (t === 'up') await upDoc(L);
    else { await downDoc(id, idx[id]); changed = true; }
  }
  SYNC.prog = ''; return changed;
}
/* ukazovateľ stavu synchronizácie (vľavo dole) */
function syncChipState() {
  try {
    if (!SYNC.on) return null;
    if (navigator.onLine === false) return ['off', '📴 Bez internetu · odošle sa neskôr'];
    if (SYNC.busy || SYNC.prog) return ['busy', '⏳ Synchronizujem…'];
    if (SYNC.err) return ['err', DRIVE.needAuth ? '🔑 Treba sa prihlásiť do Google' : '⚠️ Synchronizácia zlyhala · skúsiť znova'];
    if (SYNC.dirty) return ['busy', '⏳ Čaká na odoslanie…'];
    if (SYNC.last) { const m = Math.round((Date.now() - SYNC.last) / 60000); return ['ok', '✅ Synchronizované · ' + (m < 1 ? 'práve teraz' : 'pred ' + m + ' min')]; }
    return ['busy', '⏳ Pripájam…'];
  } catch (e) { return null; }
}
function syncChipHtml() { const s = syncChipState(); return `<button class="schip ${s ? s[0] : ''}" id="schip" data-act="${s && s[0] === 'err' && DRIVE.needAuth ? 'pill-auth' : 'sync-now'}" title="Klikni pre okamžitú synchronizáciu" ${s ? '' : 'hidden'}>${s ? s[1] : ''}</button>`; }
const schipM = Object.assign(document.createElement('button'), { id: 'schipM', hidden: true }); schipM.dataset.act = 'sync-now'; document.body.append(schipM);   // na telefóne (spodné menu nemá miesto) – ukáže sa len pri probléme
function updSyncChip() {
  const s0 = syncChipState(); schipM.hidden = !s0 || s0[0] === 'ok' || s0[0] === 'busy' && !SYNC.err; if (s0) { schipM.className = 'schip ' + s0[0]; schipM.textContent = s0[1]; schipM.dataset.act = s0[0] === 'err' && DRIVE.needAuth ? 'pill-auth' : 'sync-now'; }
  const el = $('#schip'); if (!el) return; const s = syncChipState(); el.hidden = !s; if (s) { el.className = 'schip ' + s[0]; el.textContent = s[1]; el.dataset.act = s[0] === 'err' && DRIVE.needAuth ? 'pill-auth' : 'sync-now'; } }
setInterval(updSyncChip, 20000);
addEventListener('online', () => { updSyncChip(); syncNow(); }); addEventListener('offline', updSyncChip);
function showPill() { const p = $('#syncpill'); if (p) p.classList.toggle('show', DRIVE.needAuth && (DRIVE.failed || localStorage.getItem('iustitia.autorenew') === 'off')); }
async function syncNow(force) {
  if (!SYNC.on) return;
  if (!docsLoaded) { setTimeout(() => syncNow(force), 400); return; }
  if (force) SYNC.forceFull = true;
  if (SYNC.mode === 'drive' && DRIVE.needAuth && !window.__DRIVE_TOKEN) return;
  if (SYNC.busy) { if (Date.now() - (SYNC.busyAt || 0) > 180000) SYNC.busy = false; else { SYNC.again = true; return; } }   // zaseknutá synchronizácia sa po 3 min uvoľní
  SYNC.busy = true; SYNC.busyAt = Date.now(); let changed = false;
  if (navigator.onLine === false) { SYNC.busy = false; updSyncChip(); return; }
  updSyncChip();
  /* dokumenty sa kontrolujú len keď sa niečo zmenilo, ručne, alebo raz za 5 minút – nie pri každej kontrole stavu */
  const full = SYNC.forceFull || SYNC.docsDirty || !SYNC.docsAt || Date.now() - SYNC.docsAt > 300000 || Object.keys(S.docDel || {}).length > 0; SYNC.forceFull = false;
  try { await SB().begin(full); changed = await syncState(); if (full) { changed = (await syncDocs()) || changed; SYNC.docsAt = Date.now(); SYNC.docsDirty = false; } SYNC.last = Date.now(); SYNC.polled = SYNC.last; if (!SYNC.dirty) { SYNC.ok = SYNC.last; syncSave(); } SYNC.err = ''; DRIVE.needAuth = false; DRIVE.failed = false; }
  catch (e) {
    if (e.message === 'AUTH') { DRIVE.needAuth = true; SYNC.err = 'Treba sa prihlásiť do Google – klikni na „☁ Obnoviť synchronizáciu“.'; }
    else SYNC.err = e.message || 'chyba spojenia';
  }
  SYNC.busy = false; SYNC.prog = ''; showPill(); updSyncChip(); if (route === 'nastavenia') syncInfo();
  if (changed && !editingNow()) render();
  if (SYNC.again) { SYNC.again = false; syncSoon(); }
}
async function initSync() {
  SYNC.on = false; clearTimeout(SYNC.timer);
  SYNC.mode = localStorage.getItem('iustitia.syncmode') || (AB.server ? 'server' : 'off');
  if (SYNC.mode === 'server' && !AB.server) SYNC.mode = 'off';
  SYNC.local = SYNC.mode === 'server' ? AB.local !== false : !matchMedia('(pointer:coarse)').matches;
  showPill(); if (SYNC.mode === 'off') return;
  SYNC.pristine = localStorage.getItem(KEY) === null;
  const st = (() => { try { return JSON.parse(localStorage.getItem(modeKey())) || {}; } catch (e) { return {}; } })();
  SYNC.rev = st.rev || 0; SYNC.ok = st.ok || 0; SYNC.dirty = !!st.dirty || (!SYNC.pristine && SYNC.rev === 0); SYNC.err = '';
  if (SYNC.mode === 'drive') {
    try { const t = JSON.parse(localStorage.getItem('iustitia.gtok')); if (t && t.e > Date.now() + 60000) { DRIVE.token = t.t; DRIVE.exp = t.e; } } catch (e) { }
    if (!DRIVE.token && (await deskInfo()).desktop) { try { await deskToken(); } catch (e) { } }
    if (!DRIVE.token && !window.__DRIVE_TOKEN) { if (localStorage.getItem('iustitia.gconn')) { DRIVE.needAuth = true; showPill(); } else { SYNC.err = 'Google Drive ešte nie je pripojený – Nastavenia → Synchronizácia.'; return; } }
  }
  SYNC.on = true; syncNow();
  if (!SYNC.loop) {
    SYNC.loop = true;
    /* kontrola zmien z druhého zariadenia: server každú minútu, Google Drive každé 3 minúty – a len keď je okno viditeľné */
    setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - (SYNC.polled || 0) >= (SYNC.mode === 'drive' ? 180000 : 60000)) syncNow(); }, 20000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { if (Date.now() - (SYNC.polled || 0) > 30000) syncNow(); }
      else if (SYNC.dirty) syncNow();                                   // pri odchode z okna odošli, čo je rozpracované
    });
  }
}
function setSyncMode(m) {
  try { localStorage.setItem('iustitia.syncmode', m); } catch (e) { }
  SYNC.on = false; initSync(); render();
}

/* ---------- nastavenia synchronizácie ---------- */
function syncSettingsHtml() {
  const m = localStorage.getItem('iustitia.syncmode') || (AB.server ? 'server' : 'off');
  return `<section class="card" style="grid-column:1/-1"><h2>📱 Synchronizácia medzi zariadeniami</h2>
  <label class="fld" style="margin:10px 0"><span>Spôsob synchronizácie</span><select data-change="sync-mode">
    <option value="off" ${m === 'off' ? 'selected' : ''}>Vypnutá (dáta len v tomto zariadení)</option>
    <option value="drive" ${m === 'drive' ? 'selected' : ''}>Cez Google Drive – zadarmo, odkiaľkoľvek, bez zapnutého počítača</option>
    ${AB.server ? `<option value="server" ${m === 'server' ? 'selected' : ''}>Cez počítač doma (rovnaká Wi-Fi)</option>` : ''}</select></label>
  <div id="syncinfo" class="small muted" style="line-height:1.6">…</div></section>`;
}
async function syncInfo() {
  const el = $('#syncinfo'); if (!el) return;
  const mode = SYNC.mode;
  const state = SYNC.err ? `<span style="color:var(--bad)">⚠️ ${esc(SYNC.err)}</span>` : SYNC.prog ? `⏳ ${esc(SYNC.prog)}` : SYNC.last ? `✅ synchronizované · posledná ${new Date(SYNC.last).toLocaleTimeString('sk-SK')}` : '⏳ ešte nebola prvá synchronizácia';
  let h = '';
  if (mode === 'off') h = '<p>Synchronizácia je vypnutá – dáta ostávajú len v tomto zariadení. Vyber vyššie spôsob, ktorým chceš dáta prenášať medzi počítačom a telefónom.</p>';
  else h = `<p style="margin:0 0 10px">${state} <button class="btn sm" data-act="sync-now" style="margin-left:6px">Synchronizovať teraz</button></p>`;
  if (mode === 'drive' || (mode === 'off' && false)) {
    const id = driveClientId();
    h += `<p>Dáta a dokumenty sa ukladajú do <b>skrytého priečinka aplikácie na tvojom Google Drive</b> (zadarmo, 15 GB). Nikto iný k nim nemá prístup a v zozname súborov na Drive ich neuvidíš. Na každom zariadení sa prihlás tým istým Google účtom.</p>`;
    if (!window.IUSTITIA_CONFIG?.googleClientId) h += `<div class="row wrap" style="margin:8px 0"><input id="gclient" placeholder="Google Client ID (…apps.googleusercontent.com)" value="${esc(localStorage.getItem('iustitia.gclient') || '')}" style="flex:1;min-width:220px"><button class="btn" data-act="drive-client-save">Uložiť</button></div>`;
    const desk = await deskInfo();
    if (desk.desktop) h += `<div class="card" style="margin:8px 0;background:var(--gold-soft)"><p style="margin:0 0 8px"><b>🖥️ Stolná aplikácia:</b> Google nepustí prihlásenie vo vnútri okna aplikácie, preto sa prihlásiš vo svojom <b>bežnom prehliadači</b>. Výhoda: prihlásenie sa potom obnovuje samo, nemusíš ho opakovať každú hodinu.</p>
      <ol class="small" style="margin:0 0 8px 18px;line-height:1.6"><li>V Google Cloud → <i>Credentials</i> → tvoj OAuth klient → do <b>Authorized redirect URIs</b> pridaj <code>http://localhost:8765/oauth-cb</code> a ulož.</li><li>Na tej istej stránke skopíruj <b>Client secret</b> a vlož ho sem:</li></ol>
      <div class="row wrap"><input id="gsecret" type="password" placeholder="${desk.hasSecret ? '✅ Client secret je uložený (vlož nový, ak ho chceš zmeniť)' : 'Client secret (GOCSPX-…)'}" autocomplete="off" style="flex:1;min-width:220px"><button class="btn" data-act="drive-secret-save">Uložiť</button></div></div>`;
    h += `<div class="row wrap"><button class="btn primary" data-act="drive-connect" ${id ? '' : 'disabled'}>${localStorage.getItem('iustitia.gconn') ? '🔑 Obnoviť prihlásenie do Google' : '🔑 Pripojiť Google Drive'}</button>${localStorage.getItem('iustitia.gconn') ? '<button class="btn danger" data-act="drive-disconnect">Odpojiť</button>' : ''}</div>`;
    h += `<p class="muted" style="margin-top:10px">${id ? '' : 'Najprv vlož Google Client ID (postup je v súbore <b>NAVOD-telefon-zadarmo.md</b>). '}Prvá synchronizácia nahrá všetky dokumenty na Drive – rob ju radšej na rýchlej domácej Wi-Fi. Veľké dokumenty (nad 25 MB) sa na telefón stiahnu až pri otvorení. Prihlásenie do Google platí približne hodinu – potom sa v rohu objaví tlačidlo „☁ Obnoviť synchronizáciu“.</p>`;
    h += `<label class="row" style="margin-top:6px;gap:8px;align-items:flex-start"><input type="checkbox" style="width:auto;margin-top:4px" data-change="autorenew" ${localStorage.getItem('iustitia.autorenew') !== 'off' ? 'checked' : ''}><span>Automaticky obnovovať prihlásenie pri klepnutí (ak to Google nevie urobiť potichu, na okamih sa otvorí okno – vtedy sa táto voľba sama vypne).</span></label>`;
  } else if (mode === 'server') {
    try {
      const j = await (await fetch('/api/sync/info')).json();
      if (!j.local) h += '<p>Si pripojený na server v počítači. Zmeny sa posielajú automaticky, približne každých 10 sekúnd.</p>';
      else if (!j.pinSet) h += `<p>Aby si mohol aplikáciu otvoriť na telefóne, nastav <b>heslo</b> (aspoň 6 znakov). Bez hesla sa k aplikácii z iných zariadení nikto nedostane.</p>
        <div class="row wrap"><input type="password" id="syncpin" placeholder="Nové heslo" style="flex:1;min-width:180px" autocomplete="new-password"><button class="btn primary" data-act="sync-pin">Nastaviť heslo</button></div>`;
      else h += `<p><b>✅ Prístup z telefónu je zapnutý.</b> Na telefóne (pripojenom na <b>rovnakú Wi-Fi</b>) otvor v prehliadači jednu z adries a prihlás sa heslom:</p>
        <p>${j.urls.length ? j.urls.map(u => `<code style="font-size:15px;display:inline-block;margin:2px 6px 2px 0;padding:3px 8px">${esc(u)}</code>`).join('') : '<i>nenašiel som sieťovú adresu – si pripojený na Wi-Fi/sieť?</i>'}</p>
        <div class="row wrap"><input type="password" id="syncpin" placeholder="Zmeniť heslo" style="flex:1;min-width:180px" autocomplete="new-password"><button class="btn" data-act="sync-pin">Zmeniť heslo</button><button class="btn danger" data-act="sync-pin-off">Vypnúť prístup z telefónu</button></div>`;
      h += '<p class="muted" style="margin-top:10px">Počítač musí byť zapnutý a spustený server. Mimo domácej Wi-Fi to nepôjde (na to použi synchronizáciu cez Google Drive). Pri prvom spustení môže Windows ukázať otázku o sieťovom prístupe – zvoľ <b>Povoliť</b> pre <b>súkromné siete</b>. Heslo sa po Wi-Fi posiela nešifrovane, preto len na domácej sieti.</p>';
    } catch (e) { h += '<p>Server neodpovedá.</p>'; }
  }
  el.innerHTML = h;
}
CH['sync-mode'] = el => setSyncMode(el.value);
Object.assign(A, {
  'sync-now': async () => { if (!SYNC.on) return toast('Synchronizácia nie je zapnutá'); SYNC.again = false; await syncNow(true); toast(SYNC.err ? '⚠️ ' + SYNC.err : '✅ Synchronizované'); },
  'sync-pin': async () => {
    const pin = $('#syncpin').value; if (pin.length < 6) return toast('Heslo musí mať aspoň 6 znakov');
    const r = await fetch('/api/sync/pin', { method: 'POST', body: JSON.stringify({ pin }) }); if (!r.ok) return toast('⚠️ ' + ((await r.json().catch(() => ({}))).error?.message || 'Chyba'));
    toast('Heslo nastavené'); syncInfo();
  },
  'sync-pin-off': async () => { if (!confirm('Vypnúť prístup z telefónu? Telefón sa odhlási a stránka sa tam prestane otvárať.')) return; await fetch('/api/sync/pin', { method: 'DELETE' }); toast('Prístup z telefónu vypnutý'); syncInfo(); },
  'drive-client-save': () => { const v = $('#gclient').value.trim(); try { localStorage.setItem('iustitia.gclient', v); } catch (e) { } toast('Client ID uložené'); render(); },
  'drive-connect': async () => {
    try { await driveAuth(true); DRIVE.needAuth = false; DRIVE.failed = false; showPill(); toast('✅ Google Drive pripojený'); if (SYNC.mode !== 'drive') setSyncMode('drive'); else { SYNC.on = true; initSync(); } render(); }
    catch (e) { toast('⚠️ ' + (e.message === 'AUTH' ? 'Prihlásenie sa nepodarilo alebo bolo zrušené' : e.message)); }
  },
  'drive-secret-save': async () => {
    const s = $('#gsecret').value.trim(); if (!s) return toast('Vlož Client secret');
    const r = await fetch('/api/gdrive/secret', { method: 'POST', body: JSON.stringify({ secret: s }) }); if (!r.ok) return toast('⚠️ ' + ((await r.json().catch(() => ({}))).error?.message || 'Chyba'));
    deskP = null; toast('Client secret uložený – teraz klikni na „Pripojiť Google Drive“'); syncInfo();
  },
  'drive-disconnect': () => {
    deskInfo().then(d => { if (d.desktop) fetch('/api/gdrive', { method: 'DELETE' }).catch(() => { }); deskP = null; });
    try { if (DRIVE.token && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(DRIVE.token, () => { }); } catch (e) { }
    DRIVE.token = ''; DRIVE.needAuth = false; ['iustitia.gtok', 'iustitia.gconn'].forEach(k => localStorage.removeItem(k)); SYNC.on = false; showPill(); toast('Google Drive odpojený'); render();
  },
  'pill-auth': async () => { try { await driveAuth(true); DRIVE.needAuth = false; DRIVE.failed = false; showPill(); syncNow(); } catch (e) { toast('⚠️ Prihlásenie sa nepodarilo'); } }
});
/* dokumenty uložené len na serveri/Drive (telefón) – stiahnu sa až pri otvorení */
for (const k of ['doc-open', 'doc-dl', 'doc-editc']) { const orig = A[k]; A[k] = async (el, e) => { const d = docs.find(x => x.id === el.dataset.id); if (d && !(await ensureBlob(d))) return; renderDocList(); return orig(el, e); }; }
/* plávajúce tlačidlo na obnovu prihlásenia */
const syncPill = Object.assign(document.createElement('button'), { id: 'syncpill', textContent: '☁ Obnoviť synchronizáciu' });
syncPill.dataset.act = 'pill-auth'; document.body.append(syncPill);
/* automatické obnovenie prihlásenia: pri bežnom klepnutí/stlačení klávesu, ešte skôr než platnosť vyprší (prehliadač povolí okno prihlásenia len pri takejto akcii) */
function tryRenew() {
  if (SYNC.mode !== 'drive' || !SYNC.on || window.__DRIVE_TOKEN || DRIVE.authing) return;
  if (localStorage.getItem('iustitia.autorenew') === 'off') return;                     // vypnuté (používateľom alebo po zlyhaní)
  if (DRIVE.token && DRIVE.exp - Date.now() > 5 * 60 * 1000) return;                   // platí ešte dosť dlho
  if (!DRIVE.token && !DRIVE.needAuth && !localStorage.getItem('iustitia.gconn')) return;
  if (Date.now() - DRIVE.lastTry < 60000) return;                                       // nespamovať okná
  DRIVE.lastTry = Date.now(); DRIVE.authing = true; const t0 = Date.now();
  const giveUp = why => { try { localStorage.setItem('iustitia.autorenew', 'off'); } catch (e) { } toast('ℹ️ ' + why + ' Automatické obnovenie som vypol – použi tlačidlo „☁ Obnoviť synchronizáciu“.'); };
  driveAuth(false)
    .then(() => { if (Date.now() - t0 > 6000) giveUp('Google si vyžiadal prihlásenie v okne.'); DRIVE.needAuth = false; DRIVE.failed = false; showPill(); syncNow(); })
    .catch(() => { giveUp('Google nevie obnoviť prihlásenie potichu.'); if (!DRIVE.token || Date.now() >= DRIVE.exp) DRIVE.failed = true; showPill(); })
    .finally(() => { DRIVE.authing = false; });
}document.addEventListener('click', e => { if (!e.target.closest('#syncpill,[data-act=drive-connect]')) tryRenew(); }, true);
/* offline režim (len cez HTTPS alebo localhost) */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
Promise.resolve(AB.ready).then(() => initSync());

/* ====================== verzia a aktualizácia aplikácie ====================== */
const APP_VERSION = '2026-12-08 · nový dizajn';
function updateSettingsHtml() {
  return `<section class="card"><h2>🔄 Aktualizácia aplikácie</h2><p class="muted small">Verzia v tomto zariadení: <b>${APP_VERSION}</b>. Ak si na web nahral novú verziu a telefón ukazuje starú, klikni na tlačidlo – vymaže sa len uložená kópia stránky, tvoje dáta ostanú.</p><button class="btn primary" data-act="app-update">Aktualizovať aplikáciu</button></section>`;
}
A['app-update'] = async () => {
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); } catch (e) { }
  toast('Aktualizujem…'); setTimeout(() => location.reload(), 400);
};
/* ====================== PREHLIADAČ DOKUMENTOV ====================== */
const scriptCache = {};
function loadScript(src) {
  return scriptCache[src] || (scriptCache[src] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.onload = res;
    s.onerror = () => { delete scriptCache[src]; rej(new Error('Nepodarilo sa načítať súčasť prehliadača (' + src + ')')); }; document.head.append(s);
  }));
}
function viewKind(d) {
  const e = extOf(d.name), t = d.type || '';
  if (e === 'pdf' || t === 'application/pdf') return 'pdf';
  if (t.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(e)) return 'image';
  if (t.startsWith('audio/') || ['mp3', 'm4a', 'wav', 'ogg'].includes(e)) return 'audio';
  if (t.startsWith('video/') || ['mp4', 'webm', 'mov'].includes(e)) return 'video';
  if (e === 'docx') return 'docx'; if (e === 'pptx') return 'pptx'; if (e === 'xlsx') return 'xlsx'; if (e === 'csv') return 'csv';
  if (['txt', 'md', 'json', 'log'].includes(e) || t === 'text/plain') return 'text';
  if (['doc', 'html', 'htm'].includes(e)) return 'dochtml';
  return 'none';
}
const nonePanel = (d, why) => `<div class="vnone"><div class="vbig">${docIcon(d)}</div><h3>${esc(d.name)}</h3><p>${why || 'Tento typ súboru sa nedá zobraziť priamo v aplikácii.'}</p><button class="btn primary" data-v="dl">⬇ Stiahnuť súbor</button></div>`;
const tableHtml = rows => { const w = Math.max(0, ...rows.map(r => r.length)); return `<div class="vtablewrap"><table class="vtable">${rows.map((r, i) => `<tr>${Array.from({ length: w }, (_, c) => `<${i === 0 ? 'th' : 'td'}>${esc(r[c] ?? '')}</${i === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table></div>`; };

async function xlsxRows(blob) {
  const z = await unzip(await blob.arrayBuffer()), ss = [], sst = await z.read('xl/sharedStrings.xml');
  if (sst) [...xmlDoc(sst).getElementsByTagName('si')].forEach(si => ss.push([...si.getElementsByTagName('t')].map(t => t.textContent).join('')));
  const sheet = z.names.filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0]; if (!sheet) throw new Error('Toto nie je platný XLSX súbor.');
  const rows = [];
  for (const row of xmlDoc(await z.read(sheet)).getElementsByTagName('row')) {
    const r = [];
    for (const c of row.getElementsByTagName('c')) {
      let col = 0; for (const ch of (c.getAttribute('r') || '').replace(/\d+/g, '')) col = col * 26 + ch.charCodeAt(0) - 64; col--;
      const v = c.getElementsByTagName('v')[0]?.textContent ?? c.getElementsByTagName('t')[0]?.textContent ?? '';
      r[col < 0 ? r.length : col] = c.getAttribute('t') === 's' ? (ss[+v] ?? '') : v;
    }
    rows.push(r); if (rows.length >= 500) break;
  }
  return rows;
}
async function pptxSlideList(blob) {
  const z = await unzip(await blob.arrayBuffer()), num = s => +s.match(/(\d+)\.xml$/)[1], out = [];
  for (const n of z.names.filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => num(a) - num(b)))
    out.push([...xmlDoc(await z.read(n)).getElementsByTagName('a:p')].map(p => [...p.getElementsByTagName('a:t')].map(t => t.textContent).join('')).filter(Boolean));
  if (!out.length) throw new Error('Toto nie je platný PPTX súbor.'); return out;
}

/* ---- PDF: vlastný prehliadač (PDF.js) s lenivým vykresľovaním stránok ---- */
async function renderPdf(body, d, ctl) {
  if (d.size > 90 * 1048576) return renderNativePdf(body, d, ctl, 'Súbor je veľmi veľký, preto sa otvoril v prehliadači PDF vášho zariadenia.');
  await loadScript('vendor/pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await d.blob.arrayBuffer()) }).promise;
  ctl.cleanup.push(() => { try { pdf.destroy(); } catch (e) { } });
  body.classList.add('pdf');
  body.innerHTML = `<div class="pdftool"><button class="pbtn" data-z="out" title="Oddialiť">−</button><span id="zv" class="zv">100 %</span><button class="pbtn" data-z="in" title="Približiť">＋</button><button class="pbtn" data-z="fit" title="Prispôsobiť šírke">↔ Šírka</button><span class="sp"></span><span class="muted small">Strana</span><input id="pgn" type="number" min="1" max="${pdf.numPages}" value="1"><span class="muted small">/ ${pdf.numPages}</span></div><div class="pdfpages" id="pdfp"></div>`;
  const wrap = $('#pdfp', body), n = pdf.numPages, first = await pdf.getPage(1), v1 = first.getViewport({ scale: 1 }), dpr = Math.min(2, window.devicePixelRatio || 1), els = [];
  const fit = () => Math.max(0.3, (wrap.clientWidth - 56) / v1.width), fit0 = fit();
  let scale = Math.min(1.8, fit());
  const draw = async w => {
    if (w._tok) return; const tok = w._tok = {}, i = +w.dataset.p;
    try {
      const page = i === 1 ? first : await pdf.getPage(i), vp = page.getViewport({ scale });
      if (w._tok !== tok) return;
      w.style.width = Math.round(vp.width) + 'px'; w.style.height = Math.round(vp.height) + 'px';
      const cv = document.createElement('canvas'); cv.width = Math.round(vp.width * dpr); cv.height = Math.round(vp.height * dpr); cv.style.width = '100%'; cv.style.height = '100%';
      w.append(cv); await page.render({ canvasContext: cv.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise;
      if (w._tok !== tok) return;
      const tl = document.createElement('div'); tl.className = 'textLayer'; tl.style.setProperty('--scale-factor', vp.scale); w.append(tl);
      pdfjsLib.renderTextLayer({ textContentSource: await page.getTextContent(), container: tl, viewport: vp, textDivs: [] });
    } catch (e) { }
  };
  const undraw = w => { w._tok = null; w.innerHTML = ''; };
  const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting ? draw(en.target) : undraw(en.target)), { root: wrap, rootMargin: '800px 0px' });
  const label = () => { $('#zv', body).textContent = Math.round(scale / fit0 * 100) + ' %'; };
  const layout = () => { io.disconnect(); wrap.innerHTML = ''; els.length = 0; for (let i = 1; i <= n; i++) { const w = document.createElement('div'); w.className = 'pgw'; w.dataset.p = i; w.style.width = Math.round(v1.width * scale) + 'px'; w.style.height = Math.round(v1.height * scale) + 'px'; wrap.append(w); els.push(w); io.observe(w); } label(); };
  const curPage = () => { let c = 1; for (let i = 0; i < els.length; i++) { if (els[i].offsetTop <= wrap.scrollTop + 60) c = i + 1; else break; } return c; };
  const zoomTo = ns => { const p = curPage(); scale = Math.max(0.3, Math.min(4, ns)); layout(); wrap.scrollTop = els[p - 1].offsetTop - 8; };
  layout();
  let tick = false; wrap.addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; const el = $('#pgn', body); if (el && document.activeElement !== el) el.value = curPage(); }); }, { passive: true });
  $('#pgn', body).addEventListener('change', e => { const p = Math.max(1, Math.min(n, +e.target.value || 1)); wrap.scrollTop = els[p - 1].offsetTop - 8; });
  body.addEventListener('click', e => { const z = e.target.closest('[data-z]')?.dataset.z; if (!z) return; zoomTo(z === 'in' ? scale * 1.2 : z === 'out' ? scale / 1.2 : fit()); });
  ctl.cleanup.push(() => io.disconnect());
}
function renderNativePdf(body, d, ctl, note) {
  const url = URL.createObjectURL(d.blob); ctl.url = url; ctl.cleanup.push(() => URL.revokeObjectURL(url));
  body.innerHTML = (note ? `<div class="vnote">${esc(note)}</div>` : '') + `<iframe class="vframe" src="${url}"></iframe>`;
}

/* ---- hlavné okno ---- */
async function openViewer(d, list) {
  const lst = list || filteredDocs(), i = lst.findIndex(x => x.id === d.id), kind = viewKind(d);
  document.querySelector('dialog.viewer')?.close();
  const ctl = { cleanup: [], url: '' }, dlg = document.createElement('dialog'); dlg.className = 'viewer';
  const folder = folderOf(d) ? `<span>📁 ${esc(fPathName(folderOf(d)))}</span>` : '';
  dlg.innerHTML = `<header class="vhead"><div class="vic">${docIcon(d)}</div><div class="vti"><h3 title="${esc(d.name)}">${esc(d.name)}</h3><div class="vmeta">${chip(d.subjectId)}${d.cat ? `<span class="chip" style="--c:#aaa">${esc(d.cat)}</span>` : ''}${folder}<span>${fmtSize(d.size)} · ${fmtDate(ymd(new Date(d.added)))}</span></div></div>
  <div class="vact">${lst.length > 1 ? `<button class="vbtn" data-v="prev" title="Predchádzajúci dokument" ${i <= 0 ? 'disabled' : ''}>◀</button><button class="vbtn" data-v="next" title="Ďalší dokument" ${i >= lst.length - 1 ? 'disabled' : ''}>▶</button>` : ''}
  <button class="vbtn" data-v="ai" title="Vytvoriť kartičky (AI)">✨<span> Kartičky</span></button>${editKind(d) ? '<button class="vbtn" data-v="edit" title="Upraviť obsah">✎<span> Upraviť</span></button>' : ''}
  ${['pdf', 'image', 'text', 'video', 'audio'].includes(kind) ? '<button class="vbtn" data-v="tab" title="Otvoriť v novej karte (tlač)">↗<span> Nová karta</span></button>' : ''}
  <button class="vbtn" data-v="dl" title="Stiahnuť">⬇<span> Stiahnuť</span></button><button class="vbtn x" data-v="close" title="Zavrieť (Esc)">✕</button></div></header>
  <div class="vbody" id="vbody"><div class="vload"><div class="spin"></div>Načítavam dokument…</div></div>`;
  document.body.append(dlg); dlg.showModal();
  dlg.addEventListener('close', () => { ctl.cleanup.forEach(f => { try { f(); } catch (e) { } }); dlg.remove(); });
  dlg.addEventListener('click', async e => {
    if (e.target === dlg) return dlg.close();
    const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return;
    if (v === 'close') dlg.close();
    else if (v === 'dl') downloadBlob(d.blob, d.name);
    else if (v === 'tab') { const u = ctl.url || URL.createObjectURL(d.blob); window.open(u, '_blank', 'noopener'); }
    else if (v === 'ai') { dlg.close(); aiCardsDialog(d.id); }
    else if (v === 'edit') { dlg.close(); docEditor(d); }
    else if (v === 'prev' || v === 'next') { const nd = lst[i + (v === 'next' ? 1 : -1)]; if (nd && await ensureBlob(nd)) { if (nd.editable === 'rich') { dlg.close(); docEditor(nd); } else openViewer(nd, lst); } }
  });
  const body = $('#vbody', dlg);
  try {
    if (kind === 'pdf') await renderPdf(body, d, ctl);
    else if (kind === 'image') { const u = URL.createObjectURL(d.blob); ctl.url = u; ctl.cleanup.push(() => URL.revokeObjectURL(u)); body.innerHTML = `<div class="vimg"><img src="${u}" alt="${esc(d.name)}"></div>`; body.querySelector('img').onclick = e => e.target.classList.toggle('full'); }
    else if (kind === 'audio' || kind === 'video') { const u = URL.createObjectURL(d.blob); ctl.url = u; ctl.cleanup.push(() => URL.revokeObjectURL(u)); body.innerHTML = `<div class="vmedia">${kind === 'audio' ? `<div class="vbig">🎧</div><audio controls src="${u}"></audio>` : `<video controls src="${u}"></video>`}</div>`; }
    else if (kind === 'docx') {
      await loadScript('vendor/mammoth.browser.min.js');
      const r = await mammoth.convertToHtml({ arrayBuffer: await d.blob.arrayBuffer() });
      body.innerHTML = `<article class="paper">${sanitize(r.value) || '<p class="muted">Dokument je prázdny.</p>'}</article>`;
    }
    else if (kind === 'pptx') {
      const sl = await pptxSlideList(d.blob);
      body.innerHTML = `<div class="vslides">${sl.map((p, k) => `<section class="slide"><div class="sn">${k + 1}</div><h4>${esc(p[0] || '(bez názvu)')}</h4>${p.length > 1 ? `<ul>${p.slice(1).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</section>`).join('')}</div><div class="vnote" style="margin:0 auto 20px;max-width:900px">Zobrazuje sa text snímok. Obrázky, grafy a animácie uvidíš po stiahnutí v PowerPointe.</div>`;
    }
    else if (kind === 'xlsx') body.innerHTML = tableHtml(await xlsxRows(d.blob)) + '<div class="vnote">Zobrazuje sa prvý hárok (najviac 500 riadkov).</div>';
    else if (kind === 'csv') { const t = (await d.blob.text()).replace(/^﻿/, ''), first = t.split('\n')[0], dl = [';', ',', '\t'].map(c => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0]; body.innerHTML = tableHtml(csvRows(t, dl).slice(0, 500)); }
    else if (kind === 'text') { body.innerHTML = `<article class="paper txt">${esc(await d.blob.text())}</article>`; }
    else if (kind === 'dochtml') {
      const t = await d.blob.text();
      body.innerHTML = /<(html|body)/i.test(t) ? `<article class="paper">${sanitize(new DOMParser().parseFromString(t, 'text/html').body.innerHTML)}</article>` : nonePanel(d, 'Starý formát Word (.doc) sa nedá zobraziť priamo. Ulož ho vo Worde ako .docx alebo PDF, alebo ho stiahni.');
    }
    else body.innerHTML = nonePanel(d);
  } catch (e) {
    if (kind === 'pdf') renderNativePdf(body, d, ctl, 'Vlastné zobrazenie PDF zlyhalo, otvoril som ho v prehliadači zariadenia.');
    else body.innerHTML = nonePanel(d, 'Dokument sa nepodarilo zobraziť (' + esc(e.message) + '). Môžeš ho stiahnuť.');
  }
}
previewDoc = d => { openViewer(d); };

/* ====================== SEMESTRE (zimný / letný) ====================== */
const SEMS = { ZS: ['Zimný semester', '❄️'], LS: ['Letný semester', '☀️'] };
const autoSem = (d = new Date()) => { const m = d.getMonth() + 1; return (m >= 9 || m === 1) ? 'ZS' : 'LS'; };   // sept.–jan. zimný, feb.–aug. letný
const curSem = d => S.settings.sem || autoSem(d || new Date());
const subjSem = id => subj(id)?.sem || '';
const semOk = (subjectId, sem) => { const s = subjSem(subjectId); return !s || s === sem; };      // predmet bez semestra sa zobrazuje v oboch
const lessonsFor = sem => S.lessons.filter(l => semOk(l.subjectId, sem));
function semStats(list) {
  const g = list.filter(s => s.grade && s.credits > 0), cr = g.reduce((a, s) => a + +s.credits, 0);
  return { avg: cr ? g.reduce((a, s) => a + GRADES[s.grade] * s.credits, 0) / cr : null, earned: list.filter(s => s.grade && s.grade !== 'FX').reduce((a, s) => a + +s.credits, 0), total: list.reduce((a, s) => a + +s.credits, 0), graded: list.filter(s => s.grade).length };
}
const fmtAvg = a => a == null ? '—' : a.toFixed(2).replace('.', ',');
function subjCard(s) {
  return `<div class="card scard" style="--c:${s.color}"><div class="ch"><h2>${esc(s.name)}</h2><span class="grade">${s.grade || '–'}</span></div>
  <div class="meta"><span>🎓 ${s.credits || 0} kr.</span>${s.sem ? `<span>${SEMS[s.sem][1]} ${s.sem === 'ZS' ? 'zimný' : 'letný'}</span>` : ''}${s.teacher ? `<span>👤 ${esc(s.teacher)}</span>` : ''}</div>
  <div class="meta"><span>📄 ${docs.filter(d => d.subjectId === s.id).length} dok.</span><span>✅ ${S.tasks.filter(t => t.subjectId === s.id && !t.done).length} úloh</span><span>🗂️ ${S.cards.filter(c => c.subjectId === s.id).length} kartičiek</span></div>
  <div class="row"><button class="btn sm" data-act="subj-edit" data-id="${s.id}">Upraviť</button><a class="btn sm ghost" href="#dokumenty" data-act="subj-docs" data-id="${s.id}" style="text-decoration:none;color:inherit">Dokumenty →</a></div></div>`;
}
function vSubjects() {
  const f = ui.subSem || '', by = k => S.subjects.filter(s => (s.sem || '') === k).sort((a, b) => a.name.localeCompare(b.name, 'sk'));
  const groups = [['ZS', by('ZS')], ['LS', by('LS')], ['', by('')]];
  const scope = f === 'none' ? by('') : f ? by(f) : S.subjects, st = semStats(scope), zs = semStats(by('ZS')), ls = semStats(by('LS'));
  const tabs = [['', 'Všetky', S.subjects.length], ['ZS', '❄️ Zimný', by('ZS').length], ['LS', '☀️ Letný', by('LS').length], ...(by('').length ? [['none', 'Nezaradené', by('').length]] : [])];
  const head = (k, list) => { const x = semStats(list); return `<h2 class="semh">${k ? SEMS[k][1] + ' ' + SEMS[k][0] : '📌 Nezaradené do semestra'}<span class="muted">${list.length} ${pl(list.length, ['predmet', 'predmety', 'predmetov'])} · priemer ${fmtAvg(x.avg)} · ${x.earned}/${x.total} kr.</span></h2>`; };
  const show = groups.filter(([k, l]) => l.length && (!f || (f === 'none' ? k === '' : k === f)));
  return `<header class="page-h"><div><p class="eyebrow">Štúdium</p><h1>Predmety a známky</h1></div><button class="btn primary" data-act="subj-add">＋ Nový predmet</button></header>
  <div class="tabs">${tabs.map(([k, l, n]) => `<button class="tab ${f === k ? 'on' : ''}" data-act="sub-sem" data-k="${k}">${l}<b>${n}</b></button>`).join('')}</div>
  <section class="stats"><div class="stat"><small>Vážený priemer${f ? ' – ' + (f === 'none' ? 'nezaradené' : SEMS[f][0].toLowerCase()) : ''}</small><b>${fmtAvg(st.avg)}</b><span>${f ? 'podľa kreditov (A = 1,0 … FX = 4,0)' : `zimný ${fmtAvg(zs.avg)} · letný ${fmtAvg(ls.avg)}`}</span></div>
  <div class="stat"><small>Získané kredity</small><b>${st.earned}</b><span>z ${st.total} zapísaných</span></div>
  <div class="stat"><small>Predmetov</small><b>${scope.length}</b><span>${st.graded} ohodnotených</span></div></section>
  ${show.map(([k, l]) => `${head(k, l)}<div class="sgrid">${l.map(subjCard).join('')}</div>`).join('') || '<div class="card empty">V tejto skupine zatiaľ nie sú žiadne predmety.</div>'}
  ${by('').length && !f ? '<p class="muted small" style="margin-top:14px">Predmety bez semestra sa v rozvrhu zobrazujú v oboch semestroch. Priraď im semester cez „Upraviť“.</p>' : ''}`;
}
CH['set-sem'] = el => { S.settings.sem = el.value; save(); render(); };
Object.assign(A, {
  'sub-sem': el => { ui.subSem = el.dataset.k; render(); },
  'tt-sem': el => { ui.ttSem = el.dataset.k; render(); },
  'tt-clear': () => {
    const sem = ui.ttSem || curSem();
    if (!confirm(`Vymazať rozvrh (${SEMS[sem][0].toLowerCase()})?`)) return;
    const del = new Set(lessonsFor(sem).map(l => l.id)); S.lessons = S.lessons.filter(l => !del.has(l.id)); save(); render();
  }
});

/* ====================== OCHRANA PRED ZASEKNUTÍM UI + DIAGNOSTIKA ====================== */
const ERRS = (() => { try { return JSON.parse(localStorage.getItem('iustitia.errs')) || []; } catch (e) { return []; } })();
function logErr(kind, e) {
  const msg = String(e?.message || e || 'neznáma chyba'); if (msg === 'AUTH' || /ResizeObserver loop/.test(msg)) return;
  ERRS.unshift({ t: new Date().toLocaleString('sk-SK'), kind, msg, where: String(e?.stack || '').split('\n').slice(1, 3).map(s => s.trim()).join(' ← ') });
  ERRS.length = Math.min(ERRS.length, 30); try { localStorage.setItem('iustitia.errs', JSON.stringify(ERRS)); } catch (x) { }
}
/* uvoľní všetko, čo by mohlo blokovať klikanie (neviditeľné okná, zaseknuté pomocné stavy) */
/* nájde a zneškodní čokoľvek, čo leží nad hlavnou časťou a požiera kliky; vráti zoznam nájdených blokátorov */
function unblock() {
  const found = [];
  try {
    const m = $('#main'); if (!m) return found;
    document.querySelectorAll('[inert]').forEach(e => { e.removeAttribute('inert'); found.push('inert ' + e.tagName); });
    [document.documentElement, document.body, m].forEach(e => { if (getComputedStyle(e).pointerEvents === 'none') { e.style.setProperty('pointer-events', 'auto', 'important'); found.push('pointer-events:none na ' + e.tagName); } });
    if (document.querySelector('dialog[open]')) return found;
    const r = m.getBoundingClientRect(), x0 = Math.max(r.left, 0) + 12, x1 = Math.min(r.right, innerWidth) - 12, y0 = Math.max(r.top, 0) + 12, y1 = Math.min(r.bottom, innerHeight) - 12;
    if (x1 <= x0 || y1 <= y0) return found;
    const seen = new Set();
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      const t = document.elementFromPoint(x0 + (x1 - x0) * i / 5, y0 + (y1 - y0) * j / 5);
      if (!t || m.contains(t) || t.closest('#side,dialog,#totop,#syncpill,#toast') || seen.has(t)) continue; seen.add(t);
      const d = `${t.tagName.toLowerCase()}${t.id ? '#' + t.id : ''}${t.className && typeof t.className === 'string' ? '.' + t.className.trim().replace(/\s+/g, '.') : ''}`;
      found.push(d);
      if (t === document.documentElement || t === document.body) {
        /* stránka je „priehľadná“ pre kliky – zistí prečo, zapíše podrobnosti a opraví */
        const cs = getComputedStyle(m), an = [...document.getAnimations()].map(a => `${a.playState}:${a.effect?.target?.id || a.effect?.target?.tagName || '?'}`).slice(0, 6).join(',');
        found.push(`main[vis=${cs.visibility} pe=${cs.pointerEvents} op=${cs.opacity} disp=${cs.display} tr=${cs.transform} cv=${cs.contentVisibility}] animácie=[${an}] modal=${document.querySelectorAll(':modal').length}`);
        document.getAnimations().forEach(a => { try { a.cancel(); } catch (e) { } });
        [m, document.body].forEach(e => { e.style.setProperty('visibility', 'visible', 'important'); e.style.setProperty('pointer-events', 'auto', 'important'); e.style.removeProperty('content-visibility'); });
        break;
      }
      t.style.setProperty('pointer-events', 'none', 'important');
    }
    if (found.length) logErr('blokátor kliknutia', new Error(found.join(' | ')));
  } catch (e) { logErr('odblokovanie', e); }
  return found;
}
/* je hlavná časť „mŕtva“? (na jej mieste odpovedá holé pozadie) */
function stillStuck() {
  try {
    const m = $('#main'); if (!m || document.querySelector('dialog[open]')) return false;
    const r = m.getBoundingClientRect(), x0 = Math.max(r.left, 0) + 12, x1 = Math.min(r.right, innerWidth) - 12, y0 = Math.max(r.top, 0) + 12, y1 = Math.min(r.bottom, innerHeight) - 12;
    if (x1 <= x0 || y1 <= y0) return false;
    let bad = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const t = document.elementFromPoint(x0 + (x1 - x0) * i / 2, y0 + (y1 - y0) * j / 2); if (t === document.body || t === document.documentElement) bad++; }
    return bad >= 5;
  } catch (e) { return false; }
}
/* posledná záchrana – rovnaké ako F5, ale automaticky (najviac raz za 10 s) */
function hardRecover(why) {
  try {
    const last = +sessionStorage.getItem('iustitia.rec') || 0; if (Date.now() - last < 10000) return false;
    sessionStorage.setItem('iustitia.rec', Date.now()); logErr('automatické obnovenie stránky', new Error(why));
    if (nTimer) flushNote(); rawSaveS(); setTimeout(() => location.reload(), 150); return true;
  } catch (e) { return false; }
}
document.addEventListener('pointerdown', e => {
  if (e.target !== document.body && e.target !== document.documentElement) return;
  const m = $('#main'); if (!m) return; const r = m.getBoundingClientRect();
  if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { unblock(); if (stillStuck()) hardRecover('kliknutie na prázdne pozadie namiesto stránky'); }
}, true);
function heal() {
  unblock();
  try {
    document.querySelectorAll('.burst').forEach(b => b.remove());
    document.querySelectorAll('dialog[open]').forEach(d => { const r = d.getBoundingClientRect(); if (!d.isConnected || r.width < 2 || r.height < 2) { try { d.close(); } catch (e) { } d.remove(); } });
    if (!$('#main')?.children.length) render();
    if (DRIVE.authing && Date.now() - DRIVE.lastTry > 60000) DRIVE.authing = false;
    if (SYNC.busy && Date.now() - (SYNC.busyAt || 0) > 180000) SYNC.busy = false;
  } catch (e) { logErr('uzdravenie', e); }
}
window.addEventListener('error', e => { if (e.message && e.message !== 'Script error.') { logErr('chyba', e.error || e.message); heal(); } });
window.addEventListener('unhandledrejection', e => logErr('prísľub', e.reason));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') heal(); });
window.addEventListener('focus', heal); window.addEventListener('pageshow', heal);
window.addEventListener('hashchange', () => setTimeout(heal, 0));
/* poistka 1: nič nesmie zostať neviditeľné (postupné zobrazovanie kariet) */
setInterval(() => { document.querySelectorAll('#main .rv:not(.in)').forEach(el => { if (!el.dataset.rvT) el.dataset.rvT = Date.now(); else if (Date.now() - el.dataset.rvT > 2500 && el.offsetHeight > 0) { el.classList.remove('rv', 'in'); } }); }, 1000);
/* poistka 2: ak klik padne na neviditeľný prvok alebo na „prázdnu“ vrstvu, zaznamenaj ju, zneškodni a prekresli */
document.addEventListener('pointerdown', e => {
  try {
    const t = e.target; if (!(t instanceof Element)) return;
    if (t.closest('dialog') || t.closest('.rv')) return;
    const cs = getComputedStyle(t);
    if (cs.opacity === '0' || cs.visibility === 'hidden') {
      logErr('blokujúca vrstva', new Error(`${t.tagName.toLowerCase()}${t.id ? '#' + t.id : ''}.${String(t.className).trim().replace(/\s+/g, '.')} (opacity ${cs.opacity})`));
      heal();
    }
  } catch (x) { }
}, true);
/* poistka 3: zaznamená, keď sa celá stránka na chvíľu zasekla (dlhé spracovanie), aby sa dala nájsť príčina */
(() => { let last = Date.now(); setInterval(() => { const now = Date.now(), gap = now - last - 1000; last = now; if (gap > 2500 && document.visibilityState === 'visible') logErr('zasekla sa stránka', new Error('vlákno bolo zablokované ' + (gap / 1000).toFixed(1) + ' s')); }, 1000); })();
/* vykresľovanie nikdy nesmie nechať stránku „mŕtvu“ */
const renderUnsafe = render;
render = function () {
  try { renderUnsafe(); }
  catch (e) {
    logErr('stránka ' + route, e);
    try {
      $('#main').innerHTML = `<div class="card empty" style="margin-top:30px"><b>⚠️</b>Túto stránku sa nepodarilo zobraziť.<br><span class="small">${esc(e.message)}</span><br><br><button class="btn primary" data-act="refresh-ui">Skúsiť znova</button> <a class="btn" href="#prehlad" style="text-decoration:none">Späť na prehľad</a></div>`; buildSide();
    } catch (e2) { }
  }
};
function diagSettingsHtml() {
  return `<section class="card"><h2>🩺 Diagnostika</h2><p class="muted small">Ak sa aplikácia zasekne, klikni na <b>↻ Obnoviť zobrazenie</b> (vľavo dole) – nemusíš obnovovať celú stránku. Zachytené chyby sa ukladajú sem, aby sa dalo zistiť, čo sa stalo.</p>
  <div class="row wrap" style="margin-bottom:10px"><button class="btn primary" data-act="refresh-ui">↻ Obnoviť zobrazenie</button><button class="btn" data-act="errs-clear">Vymazať záznam</button></div>
  ${ERRS.length ? `<div class="small" style="max-height:220px;overflow:auto;font-family:ui-monospace,Consolas,monospace;line-height:1.5">${ERRS.map(x => `<div style="margin-bottom:8px"><b>${esc(x.t)}</b> · ${esc(x.kind)}<br>${esc(x.msg)}<br><span class="muted">${esc(x.where)}</span></div>`).join('')}</div>` : '<p class="small">✅ Žiadne zachytené chyby.</p>'}</section>`;
}
Object.assign(A, {
  'refresh-ui': () => { const f = unblock(); heal(); render(); if (stillStuck()) { try { sessionStorage.removeItem('iustitia.rec'); } catch (e) { } hardRecover('Obnoviť zobrazenie nepomohlo'); return; } SYNC.again = false; try { syncNow(); } catch (e) { } toast(f.length ? '↻ Našiel a odstránil som blokátor: ' + f[0] : '↻ Zobrazenie obnovené'); },
  'errs-clear': () => { ERRS.length = 0; try { localStorage.removeItem('iustitia.errs'); } catch (e) { } render(); }
});
CH['autorenew'] = el => { try { localStorage.setItem('iustitia.autorenew', el.checked ? 'on' : 'off'); } catch (e) { } DRIVE.lastTry = 0; showPill(); toast(el.checked ? 'Automatické obnovenie zapnuté' : 'Automatické obnovenie vypnuté'); };


/* ====================== KALENDÁR 2: mesiac / týždeň / deň / agenda, opakovanie, pripomienky ====================== */
const PXH = 56, QPX = PXH / 4;                       // výška hodiny v týždennom pohľade; 15 min = 14 px
const REPEATS = [['', 'Neopakuje sa'], ['daily', 'Každý deň'], ['weekly', 'Každý týždeň'], ['monthly', 'Každý mesiac'], ['yearly', 'Každý rok']];
const REMINDS = [['', 'Bez pripomienky'], ['0', 'V čase začiatku'], ['10', '10 minút predtým'], ['30', '30 minút predtým'], ['60', '1 hodinu predtým'], ['1440', '1 deň predtým']];
const hhmm = m => { m = Math.max(0, Math.min(1439, Math.round(m))); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const dim = (y, m) => new Date(y, m + 1, 0).getDate();

/* dátumy, v ktoré udalosť nastane v intervale <from; to> (obe hranice vrátane) */
function occDates(e, from, to) {
  if (!e.date) return [];
  if (!e.repeat) return e.date >= from && e.date <= to ? [e.date] : [];
  const until = e.until && e.until < to ? e.until : to, out = [];
  if (e.date > until) return out;
  if (e.repeat === 'daily' || e.repeat === 'weekly') {
    const step = e.repeat === 'daily' ? 1 : 7;
    for (let n = Math.max(0, Math.ceil(diffDays(from, e.date) / step)), d = addDays(e.date, n * step), g = 0; d <= until && g < 800; n++, g++, d = addDays(e.date, n * step)) out.push(d);
    return out;
  }
  const b = parse(e.date), step = e.repeat === 'yearly' ? 12 : 1, f = parse(from);
  let i = Math.max(0, Math.floor(((f.getFullYear() - b.getFullYear()) * 12 + f.getMonth() - b.getMonth()) / step) - 1);
  for (let g = 0; g < 800; i++, g++) {
    const mo = b.getMonth() + i * step, y = b.getFullYear() + Math.floor(mo / 12), m = ((mo % 12) + 12) % 12, d = ymd(new Date(y, m, Math.min(b.getDate(), dim(y, m))));
    if (d > until) break; if (d >= from) out.push(d);
  }
  return out;
}
function occ(from, to) { return S.events.flatMap(e => occDates(e, from, to).map(d => ({ ...e, date: d, base: e.date }))); }
const evColor = e => (KINDS[e.kind] || KINDS.osobne)[1];
const evTime = e => e.time ? e.time + (e.end ? '–' + e.end : '') : 'celý deň';
const evIcons = e => (e.repeat ? ' <span title="Opakuje sa">🔁</span>' : '') + (e.remind !== '' && e.remind != null ? ' <span title="Pripomienka">🔔</span>' : '');

evRow = function (e, showDate) {
  const k = KINDS[e.kind] || KINDS.osobne, t = today();
  return `<div class="evrow" style="--c:${k[1]}"><div class="bar"></div><div class="grow"><b>${esc(e.title)}</b>${evIcons(e)}
  <div class="muted small">${showDate ? `${fmtShort(e.date)} · ${inDays(diffDays(e.date, t))} · ` : ''}${evTime(e)} · ${k[0]}</div>${chip(e.subjectId)}${e.note ? `<div class="small muted">${esc(e.note)}</div>` : ''}</div>
  <button class="icon" data-act="ev-edit" data-id="${e.id}" title="Upraviť">✎</button></div>`;
};

/* ---------- formulár udalosti ---------- */
evForm = function (e, date, time) {
  const fields = [
    { name: 'title', label: 'Názov', req: 1, ph: 'napr. Skúška z rímskeho práva' },
    { name: 'date', label: 'Dátum', type: 'date', req: 1, half: 1 }, { name: 'kind', label: 'Druh', type: 'select', options: Object.entries(KINDS).map(([k, v]) => [k, v[0]]), half: 1 },
    { name: 'time', label: 'Od (prázdne = celý deň)', type: 'time', half: 1 }, { name: 'end', label: 'Do (nepovinné)', type: 'time', half: 1 },
    { name: 'repeat', label: 'Opakovanie', type: 'select', options: REPEATS, half: 1 }, { name: 'until', label: 'Opakovať do (nepovinné)', type: 'date', half: 1 },
    { name: 'remind', label: 'Pripomienka', type: 'select', options: REMINDS, half: 1 }, { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(), half: 1 },
    { name: 'note', label: 'Poznámka', type: 'textarea' }];
  const init = e ? { ...e, remind: e.remind == null ? '' : String(e.remind) } : { date, kind: 'termin', time: time || '', end: time ? hhmm(tmin(time) + 60) : '', repeat: '', until: '', remind: '' };
  openForm(e ? 'Upraviť udalosť' : 'Nová udalosť', fields, init, v => {
    if (v.time && v.end && v.end <= v.time) { toast('Koniec musí byť po začiatku'); return false; }
    if (!v.time) v.end = '';
    if (!v.repeat) v.until = ''; else if (v.until && v.until < v.date) { toast('„Opakovať do“ je pred začiatkom'); return false; }
    if (e) Object.assign(e, v); else S.events.push({ id: uid(), ...v });
    if (v.remind !== '' && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    ui.sel = v.date; save(); render(); remindTick();
  }, e && (() => { S.events = S.events.filter(x => x !== e); save(); render(); }));
};

/* ---------- navigácia a zobrazenia ---------- */
ui.calView = (() => { try { return localStorage.getItem('iustitia.calview') || 'month'; } catch (e) { return 'month'; } })();
const weekStart = s => addDays(s, -wd(parse(s)));
function calTitle() {
  const v = ui.calView, sd = parse(ui.sel);
  if (v === 'month') return `${MONTHS[ui.cal.m]} ${ui.cal.y}`;
  if (v === 'week') { const a = weekStart(ui.sel), b = addDays(a, 6), pa = parse(a), pb = parse(b); return `${pa.getDate()}. ${pa.getMonth() + 1}. – ${pb.getDate()}. ${pb.getMonth() + 1}. ${pb.getFullYear()}`; }
  if (v === 'day') return fmtLong(sd);
  return 'Agenda · ' + fmtShort(ui.sel) + ' – ' + fmtShort(addDays(ui.sel, 59));
}
function calMove(dir) {
  const v = ui.calView;
  if (v === 'month') { ui.cal.m += dir; if (ui.cal.m < 0) { ui.cal.m = 11; ui.cal.y--; } if (ui.cal.m > 11) { ui.cal.m = 0; ui.cal.y++; } ui.sel = ymd(new Date(ui.cal.y, ui.cal.m, Math.min(parse(ui.sel).getDate(), dim(ui.cal.y, ui.cal.m)))); }
  else { ui.sel = addDays(ui.sel, dir * (v === 'week' ? 7 : v === 'day' ? 1 : 30)); const d = parse(ui.sel); ui.cal = { y: d.getFullYear(), m: d.getMonth() }; }
  render();
}

function laneItems(items) {
  items.sort((a, b) => a.s - b.s || b.e - a.e); let cl = [], end = 0;
  const flush = () => { const ln = []; cl.forEach(it => { let i = ln.findIndex(x => x <= it.s); if (i < 0) { i = ln.length; ln.push(0); } ln[i] = it.e; it.lane = i; }); cl.forEach(it => it.n = ln.length); cl = []; };
  items.forEach(it => { if (cl.length && it.s >= end) { flush(); end = 0; } cl.push(it); end = Math.max(end, it.e); }); if (cl.length) flush();
  return items;
}
function weekView() {
  const days = ui.calView === 'day' ? [ui.sel] : Array.from({ length: 7 }, (_, i) => addDays(weekStart(ui.sel), i)), t = today(), nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const evs = occ(days[0], days[days.length - 1]);
  const head = days.map(d => { const dt = parse(d); return `<div class="wkdh ${d === t ? 'today' : ''} ${d === ui.sel ? 'sel' : ''}" data-act="cal-day" data-date="${d}"><small>${DAYS_S[wd(dt)]}</small><b>${dt.getDate()}</b></div>`; }).join('');
  const allday = days.map(d => {
    const it = evs.filter(e => e.date === d && !e.time).map(e => `<div class="wkpill" style="--c:${evColor(e)}" data-act="ev-edit" data-id="${e.id}" title="${esc(e.title)}">${esc(e.title)}</div>`).join('');
    const tk = S.tasks.filter(x => x.date === d).map(x => `<div class="wkpill task ${x.done ? 'done' : ''}" data-act="task-toggle" data-id="${x.id}" title="Úloha – klikni pre splnenie">${x.done ? '✔' : '☐'} ${esc(x.text)}</div>`).join('');
    return `<div class="wkad">${it}${tk}</div>`;
  }).join('');
  const hours = Array.from({ length: 24 }, (_, h) => `<div class="wkh" style="height:${PXH}px"><span>${h ? pad(h) + ':00' : ''}</span></div>`).join('');
  const cols = days.map(d => {
    const items = laneItems(evs.filter(e => e.date === d && e.time).map(e => { const s = tmin(e.time), en = e.end && tmin(e.end) > s ? tmin(e.end) : s + 60; return { ev: e, s, e: en }; }));
    const blocks = items.map(it => { const o = it.ev, top = it.s * PXH / 60, h = Math.max(24, (it.e - it.s) * PXH / 60 - 2), w = 100 / it.n; return `<div class="wkev" data-act="ev-edit" data-id="${o.id}" data-date="${o.date}" style="top:${top}px;height:${h}px;left:calc(${it.lane * w}% + 2px);width:calc(${w}% - 4px);--c:${evColor(o)}"><b>${esc(o.title)}</b><span>${o.time}${o.end ? '–' + o.end : ''}${o.repeat ? ' 🔁' : ''}${o.remind !== '' && o.remind != null ? ' 🔔' : ''}</span><i class="wkrs" title="Potiahni pre zmenu dĺžky"></i></div>`; }).join('');
    const les = lessonsFor(curSem(parse(d))).filter(l => l.day === wd(parse(d))).map(l => { const s = subj(l.subjectId), a = tmin(l.start), b = tmin(l.end); return `<div class="wkles" style="top:${a * PXH / 60}px;height:${(b - a) * PXH / 60 - 2}px;--c:${s?.color || '#888'}" title="Rozvrh: ${esc(s?.name || '')} ${l.start}–${l.end}"><b>${esc(s?.name || '?')}</b><span>${l.start}–${l.end}${l.room ? ' · ' + esc(l.room) : ''}</span></div>`; }).join('');
    return `<div class="wkcol ${d === t ? 'today' : ''}" data-act="wk-slot" data-date="${d}" style="height:${24 * PXH}px">${ui.calLes === false ? '' : les}${blocks}${d === t ? `<div class="wknow" style="top:${nowMin * PXH / 60}px"></div>` : ''}</div>`;
  }).join('');
  return `<div class="wkscroll" id="wkscroll"><div class="wkgrid" style="--n:${days.length}">
    <div class="wkstick"><div class="wkrow"><div class="wkcorner"></div>${head}</div><div class="wkrow ad"><div class="wkcorner small">celý deň</div>${allday}</div></div>
    <div class="wkrow body"><div class="wkhours">${hours}</div>${cols}</div></div></div>
    <div class="row small muted" style="margin-top:10px;gap:14px;flex-wrap:wrap"><label class="row" style="gap:6px"><input type="checkbox" style="width:auto" data-change="cal-les" ${ui.calLes === false ? '' : 'checked'}> Zobraziť rozvrh</label><span>Klikni do prázdneho miesta = nová udalosť · potiahni udalosť = presun · potiahni spodný okraj = dĺžka</span></div>`;
}
function agendaView() {
  const t = today(), to = addDays(ui.sel, 59), evs = occ(ui.sel, to), out = [];
  for (let i = 0; i < 60; i++) {
    const d = addDays(ui.sel, i), es = evs.filter(e => e.date === d).sort(evSort), ts = S.tasks.filter(x => x.date === d);
    if (!es.length && !ts.length) continue; const dt = parse(d);
    out.push(`<div class="agd ${d === t ? 'today' : ''}"><div class="agh"><b>${dt.getDate()}</b><span>${DAYS[wd(dt)]}<small>${MONTHS[dt.getMonth()]}${d === t ? ' · dnes' : ' · ' + inDays(diffDays(d, t))}</small></span></div><div class="agb">${es.map(e => evRow(e)).join('')}${ts.length ? `<ul class="list">${ts.map(taskRow).join('')}</ul>` : ''}</div></div>`);
  }
  return out.join('') || '<div class="empty"><b>🌴</b>V najbližších 60 dňoch nemáš nič naplánované.</div>';
}
function monthView() {
  const { y, m } = ui.cal, first = new Date(y, m, 1), start = new Date(y, m, 1 - wd(first)), t = today(), s0 = ymd(start), evs = occ(s0, addDays(s0, 41));
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = ymd(d), es = evs.filter(e => e.date === k).sort(evSort), tk = S.tasks.filter(x => x.date === k && !x.done).length;
    cells += `<div class="cell ${d.getMonth() !== m ? 'out' : ''} ${k === t ? 'today' : ''} ${k === ui.sel ? 'sel' : ''}" data-act="cal-sel" data-date="${k}"><div class="dn">${d.getDate()}</div>
    ${es.slice(0, 3).map(e => `<div class="ev" style="--c:${evColor(e)}">${e.time ? e.time + ' ' : ''}${esc(e.title)}</div>`).join('')}${es.length > 3 ? `<div class="more">+${es.length - 3} ďalšie</div>` : ''}${tk ? `<div class="tdot">✓ ${tk} ${pl(tk, ['úloha', 'úlohy', 'úloh'])}</div>` : ''}</div>`;
  }
  return `<div class="calgrid">${DAYS_S.map(d => `<div class="dow">${d}</div>`).join('')}${cells}</div>`;
}
function dayPanel() {
  const sd = parse(ui.sel), les = lessonsFor(curSem(sd)).filter(l => l.day === wd(sd)).sort((a, b) => tmin(a.start) - tmin(b.start)), tks = S.tasks.filter(x => x.date === ui.sel);
  return `<section class="card"><h2>${fmtLong(sd)}</h2>
  <div class="sec-t">Udalosti</div>${eventsOn(ui.sel).map(e => evRow(e)).join('') || '<div class="muted small">Žiadne udalosti.</div>'}
  <div class="sec-t">Úlohy s termínom</div>${tks.length ? `<ul class="list">${tks.map(taskRow).join('')}</ul>` : '<div class="muted small">Žiadne úlohy.</div>'}
  <div class="sec-t">Rozvrh (${DAYS[wd(sd)].toLowerCase()})</div>${les.length ? les.map(l => { const s = subj(l.subjectId); return `<div class="les" style="--c:${s?.color || '#888'}"><div class="tm" style="width:86px">${l.start}–${l.end}</div><div class="bar"></div><div><b>${esc(s?.name || '?')}</b><div class="muted small">${esc(l.kind)}${l.room ? ' · ' + esc(l.room) : ''}</div></div></div>`; }).join('') : '<div class="muted small">V tento deň nemáš hodiny.</div>'}</section>`;
}
vCal = function () {
  const v = ui.calView, VIEWSL = [['month', 'Mesiac'], ['week', 'Týždeň'], ['day', 'Deň'], ['agenda', 'Agenda']];
  const body = v === 'month' ? monthView() : v === 'agenda' ? agendaView() : weekView();
  return `<header class="page-h"><div><p class="eyebrow">Plánovanie</p><h1>Kalendár</h1></div><button class="btn primary" data-act="ev-add" data-date="${ui.sel}">＋ Nová udalosť</button></header>
  <div class="calwrap ${v === 'month' ? '' : 'one'}"><section class="card calcard">
    <div class="calbar"><div class="calnav"><button class="btn sm" data-act="cal-prev" title="Späť">‹</button><button class="btn sm" data-act="cal-today">Dnes</button><button class="btn sm" data-act="cal-next" title="Ďalej">›</button></div>
    <h2 class="caltitle">${calTitle()}</h2>
    <div class="seg" role="tablist">${VIEWSL.map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-act="cal-view" data-k="${k}">${l}</button>`).join('')}</div></div>
    ${v === 'month' ? `<div class="row wrap small muted" style="justify-content:center;margin-bottom:8px">${Object.values(KINDS).map(k => `<span class="chip" style="--c:${k[1]}">${k[0]}</span>`).join('')}</div>` : ''}
    ${body}</section>${v === 'month' ? dayPanel() : ''}</div>`;
};
VIEWS.kalendar[2] = vCal;

Object.assign(A, {
  'cal-prev': () => calMove(-1), 'cal-next': () => calMove(1),
  'cal-today': () => { const n = new Date(); ui.cal = { y: n.getFullYear(), m: n.getMonth() }; ui.sel = today(); if (ui.calView === 'week' || ui.calView === 'day') ui.wkTop = undefined; render(); },
  'cal-view': el => { ui.calView = el.dataset.k; try { localStorage.setItem('iustitia.calview', ui.calView); } catch (e) { } const d = parse(ui.sel); ui.cal = { y: d.getFullYear(), m: d.getMonth() }; ui.wkTop = undefined; render(); },
  'cal-day': el => { ui.sel = el.dataset.date; ui.calView = 'day'; ui.wkTop = undefined; render(); },
  'wk-slot': (el, e) => {
    if (window.__calNoClick) return; const r = el.getBoundingClientRect(), min = Math.floor((e.clientY - r.top) / PXH * 2) * 30;
    evForm(null, el.dataset.date, hhmm(Math.min(min, 23 * 60 + 30)));
  }
});
CH['cal-les'] = el => { ui.calLes = el.checked; render(); };

/* posun a zmena dĺžky udalosti ťahaním (myš/pero); na dotyku len zmena dĺžky úchytkou */
let CALDRAG = null;
document.addEventListener('pointerdown', e => {
  const ev = e.target.closest?.('.wkev'); if (!ev || e.button > 0) return;
  const rs = !!e.target.closest('.wkrs'); if (!rs && e.pointerType === 'touch') return;
  const o = S.events.find(x => x.id === ev.dataset.id); if (!o || !o.time) return;
  CALDRAG = { ev, o, rs, x0: e.clientX, y0: e.clientY, h0: ev.offsetHeight, date0: ev.dataset.date, moved: false };
  if (rs) e.preventDefault();
});
document.addEventListener('pointermove', e => {
  const d = CALDRAG; if (!d) return; const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
  if (!d.moved && Math.hypot(dx, dy) < 5) return; d.moved = true; d.ev.classList.add('drag');
  const q = Math.round(dy / QPX) * QPX;
  if (d.rs) d.ev.style.height = Math.max(QPX * 2 - 2, d.h0 + q) + 'px'; else { const top0 = d.ev.offsetTop; d.ev.style.transform = `translate(${dx}px,${Math.max(-top0, q)}px)`; }
}, { passive: true });
document.addEventListener('pointerup', e => {
  const d = CALDRAG; CALDRAG = null; if (!d) return; d.ev.classList.remove('drag'); if (!d.moved) return;
  window.__calNoClick = true; setTimeout(() => { window.__calNoClick = false; }, 80);
  const o = d.o, dyq = Math.round((e.clientY - d.y0) / QPX), s = tmin(o.time), dur = o.end && tmin(o.end) > s ? tmin(o.end) - s : 60;
  if (d.rs) { o.end = hhmm(Math.min(1439, s + Math.max(15, dur + dyq * 15))); }
  else {
    const ns = Math.max(0, Math.min(1439 - 15, s + dyq * 15)); o.time = hhmm(ns); if (o.end) o.end = hhmm(Math.min(1439, ns + dur));
    const col = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('wkcol')); if (col) { const dd = diffDays(col.dataset.date, d.date0); if (dd) o.date = addDays(o.date, dd); }
  }
  save(); render();
});
document.addEventListener('click', e => { if (window.__calNoClick) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('scroll', e => { if (e.target?.id === 'wkscroll') ui.wkTop = e.target.scrollTop; }, true);
const renderCal0 = render;
render = function () {
  renderCal0();
  if (route === 'kalendar' && (ui.calView === 'week' || ui.calView === 'day')) { const sc = $('#wkscroll'); if (sc) sc.scrollTop = ui.wkTop != null ? ui.wkTop : Math.max(7, new Date().getHours() - 1) * PXH; }
};

/* profilovka v hlavičke každej stránky (hlavne mobil, kde nie je bočný panel) */
const renderAv0 = render;
render = function () {
  renderAv0();
  document.body.dataset.route = route;
  try {
    const h = document.querySelector('#main .page-h, main .page-h');
    if (h && !h.querySelector('.hdr-av') && !document.querySelector('.hero')) {
      const a = document.createElement('a'); a.href = '#nastavenia'; a.className = 'hdr-av'; a.title = S.settings.name || 'Profil'; a.innerHTML = avatarHtml('mid');
      h.appendChild(a);
    }
  } catch (e) { logErr('hdr-av', e); }
};

const setRouteAttr = () => { document.body.dataset.route = location.hash.slice(1) || 'prehlad'; };
window.addEventListener('hashchange', setRouteAttr); setRouteAttr();

/* ---------- pripomienky ---------- */
const FIRED = (() => { try { return JSON.parse(localStorage.getItem('iustitia.fired')) || {}; } catch (e) { return {}; } })();
function remindTick() {
  try {
    const now = Date.now(), t = today(); let ch = false;
    occ(addDays(t, -1), addDays(t, 2)).forEach(o => {
      if (o.remind === '' || o.remind == null) return;
      const [h, mi] = (o.time || '08:00').split(':').map(Number), st = parse(o.date); st.setHours(h, mi, 0, 0);
      const fireAt = st.getTime() - (+o.remind) * 60000, key = o.id + '|' + o.date;
      if (now < fireAt || FIRED[key]) return;
      FIRED[key] = now; ch = true;
      if (now - fireAt > 6 * 3600 * 1000) return;                      // už dávno prešlo – len si to zapamätaj, neupozorňuj
      const when = o.time ? (+o.remind ? `o ${+o.remind >= 60 ? (+o.remind / 60) + ' h' : o.remind + ' min'}` : 'teraz') : 'dnes';
      const body = `${o.time ? o.time + ' · ' : ''}${(KINDS[o.kind] || KINDS.osobne)[0]}${o.note ? ' · ' + o.note : ''}`;
      toast(`🔔 ${o.title} – ${when}`);
      try { if ('Notification' in window && Notification.permission === 'granted') { const n = new Notification('📅 ' + o.title + ' (' + when + ')', { body, tag: key }); n.onclick = () => { window.focus(); location.hash = 'kalendar'; }; } } catch (e) { }
    });
    for (const k of Object.keys(FIRED)) if (now - FIRED[k] > 4 * 864e5) { delete FIRED[k]; ch = true; }
    if (ch) localStorage.setItem('iustitia.fired', JSON.stringify(FIRED));
  } catch (e) { logErr('pripomienky', e); }
}
setInterval(remindTick, 30000); setTimeout(remindTick, 4000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') remindTick(); });

/* rozvrh: klik do prázdneho miesta = nová hodina */
A['tt-slot'] = (el, e) => {
  const r = el.getBoundingClientRect(), px = +el.dataset.px, s0 = +el.dataset.s0, min = s0 + Math.floor((e.clientY - r.top) / px / 30) * 30;
  lessonForm(null, { day: +el.dataset.day, start: hhmm(min), end: hhmm(min + 90) });
};
/* profilová fotka: výber, zmenšenie na 256 px a uloženie do nastavení */
Object.assign(A, {
  'avatar-pick': () => $('#avfile').click(),
  'avatar-del': () => { delete S.settings.avatar; save(); render(); toast('Fotka odstránená'); }
});
CH['avatar-file'] = async el => {
  const f = el.files[0]; el.value = ''; if (!f) return;
  if (!f.type.startsWith('image/')) return toast('Vyber obrázok (JPG, PNG…)');
  try { S.settings.avatar = await avatarResize(f); save(); render(); toast('✅ Profilová fotka nastavená'); } catch (e) { toast('⚠️ ' + e.message); }
};

/* ====================== ÚROKY Z OMEŠKANIA ====================== */
/* Základná sadzba ECB (hlavné refinančné operácie, pevná sadzba) – vstavaná tabuľka [platná od, % p.a.]; appka si ju sama aktualizuje z dátového portálu ECB. */
const ECB0 = [['2008-07-09', 4.25], ['2008-10-15', 3.75], ['2008-11-12', 3.25], ['2008-12-10', 2.5], ['2009-01-21', 2], ['2009-03-11', 1.5], ['2009-04-08', 1.25], ['2009-05-13', 1], ['2011-04-13', 1.25], ['2011-07-13', 1.5], ['2011-11-09', 1.25], ['2011-12-14', 1], ['2012-07-11', 0.75], ['2013-05-08', 0.5], ['2013-11-13', 0.25], ['2014-06-11', 0.15], ['2014-09-10', 0.05], ['2016-03-16', 0], ['2022-07-27', 0.5], ['2022-09-14', 1.25], ['2022-11-02', 2], ['2022-12-21', 2.5], ['2023-02-08', 3], ['2023-03-22', 3.5], ['2023-05-10', 3.75], ['2023-06-21', 4], ['2023-08-02', 4.25], ['2023-09-20', 4.5], ['2024-06-12', 4.25], ['2024-09-18', 3.65], ['2024-10-23', 3.4], ['2024-12-18', 3.15], ['2025-02-05', 2.9], ['2025-03-12', 2.65], ['2025-04-23', 2.4], ['2025-06-11', 2.15]];
const ECBKEY = 'iustitia.ecb';
let ECB = { rows: ECB0, at: 0, src: 'vstavaná tabuľka' };
try { const c = JSON.parse(localStorage.getItem(ECBKEY)); if (c && Array.isArray(c.rows) && c.rows.length > 10) ECB = c; } catch (e) { }
const ecbAt = d => { let r = null; for (const x of ECB.rows) { if (x[0] <= d) r = x; else break; } return r; };
async function ecbRefresh(force) {
  try {
    if (!force && ECB.at && Date.now() - ECB.at < 3 * 864e5) return;
    if (ecbRefresh.busy || navigator.onLine === false) return; ecbRefresh.busy = true;
    const r = await fetch('https://data-api.ecb.europa.eu/service/data/FM/B.U2.EUR.4F.KR.MRR_FR.LEV?format=csvdata&startPeriod=2008-01-01&detail=dataonly', { cache: 'no-cache' });
    if (!r.ok) throw new Error('ECB ' + r.status);
    const lines = (await r.text()).trim().split(/\r?\n/), h = lines[0].split(','), it = h.indexOf('TIME_PERIOD'), iv = h.indexOf('OBS_VALUE');
    const rows = lines.slice(1).map(l => l.split(',')).map(c => [c[it], parseFloat(c[iv])]).filter(x => /^\d{4}-\d\d-\d\d$/.test(x[0]) && isFinite(x[1])).sort((a, b) => a[0] < b[0] ? -1 : 1);
    if (rows.length < 10) throw new Error('málo údajov');
    ECB = { rows, at: Date.now(), src: 'ECB (automaticky)' }; localStorage.setItem(ECBKEY, JSON.stringify(ECB));
    if (force) toast('Sadzba ECB aktualizovaná'); if (route === 'zdroje' && !document.activeElement?.dataset?.lc) render(); else lcUpd();
  } catch (e) { if (force) toast('Sadzbu ECB sa nepodarilo stiahnuť – používam uloženú tabuľku'); logErr('ecb', e); }
  finally { ecbRefresh.busy = false; }
}
const LCKEY = 'iustitia.lcdraft';
const lcBlank = () => ({ id: '', title: '', regime: 'oz', principal: '', due: '', end: '', rateMode: 'ecb', rate: '', premium: '9', interestFirst: true, partials: [] });
ui.lc = (() => { try { return Object.assign(lcBlank(), JSON.parse(localStorage.getItem(LCKEY)) || {}); } catch (e) { return lcBlank(); } })();
const lcSaveDraft = () => { try { localStorage.setItem(LCKEY, JSON.stringify(ui.lc)); } catch (e) { } };
const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : NaN; };
const eur = n => (Math.round(n * 100) / 100).toLocaleString('sk-SK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const pct = n => n.toLocaleString('sk-SK', { maximumFractionDigits: 2 }) + ' %';
const LCREG = { oz: ['Občianskoprávny vzťah (OZ)', 3], obz: ['Obchodný záväzkový vzťah (ObchZ)', 4], iny: ['Iný / zmluvná sadzba', 0] };

function lcCalc(c) {
  const P0 = num(c.principal), due = c.due, end = c.end || today();
  if (!(P0 > 0)) return { err: 'Zadaj výšku dlhu (istinu).' };
  if (!due) return { err: 'Zadaj dátum splatnosti.' };
  if (end <= due) return { err: 'Dátum výpočtu musí byť neskôr ako splatnosť – omeškanie ešte nenastalo.' };
  let annual, ecb = null, prem = 0;
  if (c.rateMode === 'fixed') { annual = num(c.rate); if (!(annual >= 0)) return { err: 'Zadaj ročnú sadzbu úroku v %.' }; }
  else {
    prem = num(c.premium); if (!isFinite(prem)) prem = 9;
    ecb = ecbAt(addDays(due, 1)); if (!ecb) return { err: 'Pre dátum pred 2008 nemám sadzbu ECB – zadaj vlastnú ročnú sadzbu.' };
    annual = ecb[1] + prem;
  }
  const parts = (c.partials || []).map(p => ({ d: p.d, a: num(p.a) })).filter(p => p.d && p.a > 0 && p.d <= end).sort((a, b) => a.d < b.d ? -1 : 1);
  let P = P0, I = 0, cur = due, rows = [], paid = 0, over = 0, totalAcc = 0;
  const seg = to => { const days = diffDays(to, cur); if (days <= 0) return; const acc = P * annual / 100 * days / 365; I += acc; totalAcc += acc; rows.push({ t: 'seg', from: addDays(cur, 1), to, days, P, acc }); cur = to; };
  const pay = (d, a) => {
    paid += a; let left = a, toI = 0, toP = 0;
    if (c.interestFirst) { toI = Math.min(left, I); I -= toI; left -= toI; toP = Math.min(left, P); P -= toP; left -= toP; }
    else { toP = Math.min(left, P); P -= toP; left -= toP; toI = Math.min(left, I); I -= toI; left -= toI; }
    over += left; rows.push({ t: 'pay', d, a, toI, toP, left });
  };
  for (const p of parts) { if (p.d <= due) { const x = Math.min(p.a, P); P -= x; paid += p.a; rows.push({ t: 'pay', d: p.d, a: p.a, toI: 0, toP: x, left: p.a - x }); continue; } seg(p.d); pay(p.d, p.a); }
  seg(end);
  const perDay = P * annual / 100 / 365;
  return { P0, due, end, annual, ecb, prem, rows, interest: I, totalAcc, principal: P, total: I + P, perDay, paid, over, days: diffDays(end, due), prescr: LCREG[c.regime][1] ? ymd(new Date(parse(due).getFullYear() + LCREG[c.regime][1], parse(due).getMonth(), parse(due).getDate())) : '' };
}
function lcText(c, r) {
  const L = [`Výpočet úrokov z omeškania${c.title ? ' – ' + c.title : ''}`, `Istina: ${eur(r.P0)}`, `Splatnosť: ${fmtDate(r.due)} · výpočet ku dňu: ${fmtDate(r.end)} (${r.days} dní omeškania)`,
    r.ecb ? `Sadzba: základná sadzba ECB ${pct(r.ecb[1])} (platná k 1. dňu omeškania ${fmtDate(addDays(r.due, 1))}) + ${r.prem} p. b. = ${pct(r.annual)} p. a.` : `Sadzba: ${pct(r.annual)} p. a.`, ''];
  r.rows.forEach(x => L.push(x.t === 'seg' ? `${fmtDate(x.from)} – ${fmtDate(x.to)}: ${x.days} dní z ${eur(x.P)} = ${eur(x.acc)}` : `${fmtDate(x.d)}: úhrada ${eur(x.a)} (na úroky ${eur(x.toI)}, na istinu ${eur(x.toP)})`));
  L.push('', `Úrok z omeškania spolu: ${eur(r.interest)}`, `Zostáva istina: ${eur(r.principal)}`, `Celkom na úhradu: ${eur(r.total)}`, `Úrok za každý ďalší deň: ${eur(r.perDay)}`);
  return L.join('\n');
}
function lcResHtml() {
  const c = ui.lc, r = lcCalc(c);
  if (r.err) return `<div class="res lc-hint">${esc(r.err)}</div>`;
  const rate = r.ecb ? `ECB <b>${pct(r.ecb[1])}</b> (k ${fmtDate(addDays(r.due, 1))}) + <b>${r.prem} p. b.</b> = <b>${pct(r.annual)}</b> ročne` : `<b>${pct(r.annual)}</b> ročne`;
  const rows = r.rows.map(x => x.t === 'seg' ? `<div class="lc-r"><span>${fmtDate(x.from)} – ${fmtDate(x.to)}</span><span>${x.days} dní</span><span>${eur(x.P)}</span><b>${eur(x.acc)}</b></div>`
    : `<div class="lc-r pay"><span>${fmtDate(x.d)} · úhrada ${eur(x.a)}</span><span class="muted small" style="grid-column:span 2">na úroky ${eur(x.toI)} · na istinu ${eur(x.toP)}${x.left > 0.004 ? ' · preplatok ' + eur(x.left) : ''}</span><span></span></div>`).join('');
  return `<div class="lc-sum"><div><small>Úrok z omeškania</small><b>${eur(r.interest)}</b></div><div><small>Istina zostáva</small><b>${eur(r.principal)}</b></div><div class="tot"><small>Celkom na úhradu</small><b>${eur(r.total)}</b></div></div>
  <p class="muted small" style="margin:10px 2px">Sadzba: ${rate} · omeškanie <b>${r.days}</b> dní · ďalej pribúda <b>${eur(r.perDay)}</b> denne${r.ecb ? ` · zdroj ECB: ${esc(ECB.src)}` : ''}</p>
  <details class="lc-det"><summary>Rozpis výpočtu</summary><div class="lc-tab"><div class="lc-r hd"><span>Obdobie</span><span>Dni</span><span>Istina</span><span>Úrok</span></div>${rows}</div></details>
  <div class="row wrap" style="margin-top:10px"><button type="button" class="btn sm" data-act="lc-copy">📋 Kopírovať výpočet</button><button type="button" class="btn sm" data-act="lc-save">💾 Uložiť prípad</button>${r.prescr ? `<button type="button" class="btn sm" data-act="lc-prescr" data-date="${r.prescr}">📅 Premlčanie ${fmtDate(r.prescr)} do kalendára</button>` : ''}</div>`;
}
function lcPartialsHtml() {
  return (ui.lc.partials || []).map((p, i) => `<div class="lc-pr"><input type="date" data-lc="p:${i}:d" value="${esc(p.d)}"><input type="text" inputmode="decimal" placeholder="Suma €" data-lc="p:${i}:a" value="${esc(p.a)}"><button type="button" class="icon" data-act="lc-pdel" data-i="${i}" title="Odstrániť">✕</button></div>`).join('');
}
function lcCases() {
  if (!S.claims.length) return '';
  let sum = 0;
  const items = S.claims.slice().sort((a, b) => (b._m || 0) - (a._m || 0)).map(k => {
    const r = lcCalc({ ...k, end: '' });
    if (!r.err) sum += r.total;
    return `<div class="lc-case"><div><b>${esc(k.title || 'Prípad bez názvu')}</b><div class="muted small">${eur(num(k.principal) || 0)} · splatné ${k.due ? fmtDate(k.due) : '—'}${r.err ? '' : ` · dnes spolu <b>${eur(r.total)}</b> (úrok ${eur(r.interest)})`}</div></div><div class="row"><button type="button" class="btn sm" data-act="lc-load" data-id="${k.id}">Otvoriť</button><button type="button" class="icon" data-act="lc-del" data-id="${k.id}" title="Zmazať">🗑</button></div></div>`;
  }).join('');
  return `<h3 style="margin:18px 0 8px">Uložené prípady <span class="muted small">· spolu dnes ${eur(sum)}</span></h3><div class="lc-cases">${items}</div>`;
}
function lateCard() {
  const c = ui.lc, ecbTxt = ECB.at ? `ECB ${new Date(ECB.at).toLocaleDateString('sk-SK')} (automaticky)` : 'vstavaná tabuľka (čaká na aktualizáciu)';
  const last = ECB.rows[ECB.rows.length - 1];
  return `<section class="card lc" id="lc"><div class="ch"><h2>💶 Výpočet úrokov z omeškania</h2><button type="button" class="btn sm ghost" data-act="lc-new">Nový výpočet</button></div>
  <p class="muted small">Úrok z omeškania sa počíta zo splatnej istiny jednoducho (bez úroku z úroku), podľa skutočného počtu dní/365. Sadzba = základná sadzba ECB k 1. dňu omeškania + príplatok (9 p. b.). Aktuálna sadzba ECB: <b>${pct(last[1])}</b> od ${fmtDate(last[0])} · zdroj: ${ecbTxt} <button type="button" class="linkbtn" data-act="lc-ecb">↻ aktualizovať</button></p>
  <div class="lc-grid"><div class="lc-form"><div class="fgrid">
  <label class="fld"><span>Názov prípadu (nepovinné)</span><input data-lc="title" value="${esc(c.title)}" placeholder="napr. Faktúra č. 2024/015"></label>
  <label class="fld half"><span>Dlh (istina) v €</span><input type="text" inputmode="decimal" data-lc="principal" value="${esc(c.principal)}" placeholder="1 000,00"></label>
  <label class="fld half"><span>Splatnosť (posledný deň lehoty)</span><input type="date" data-lc="due" value="${esc(c.due)}"></label>
  <label class="fld half"><span>Počítať do dňa</span><span class="lc-endrow"><input type="date" data-lc="end" value="${esc(c.end)}"><button type="button" class="btn sm" data-act="lc-today" title="Vždy dnešný deň">dnes</button></span></label>
  <label class="fld half"><span>Typ vzťahu</span><select data-lc="regime">${Object.entries(LCREG).map(([k, v]) => `<option value="${k}" ${c.regime === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
  <label class="fld half"><span>Sadzba</span><select data-lc="rateMode"><option value="ecb" ${c.rateMode === 'ecb' ? 'selected' : ''}>ECB + príplatok (zákonná)</option><option value="fixed" ${c.rateMode === 'fixed' ? 'selected' : ''}>Vlastná / zmluvná sadzba</option></select></label>
  <label class="fld half" ${c.rateMode === 'ecb' ? '' : 'hidden'} data-lcshow="ecb"><span>Príplatok k ECB (p. b.)</span><input type="text" inputmode="decimal" data-lc="premium" value="${esc(c.premium)}"></label>
  <label class="fld half" ${c.rateMode === 'fixed' ? '' : 'hidden'} data-lcshow="fixed"><span>Sadzba % ročne</span><input type="text" inputmode="decimal" data-lc="rate" value="${esc(c.rate)}" placeholder="napr. 12"></label>
  <label class="fld"><span>Čiastočné úhrady</span><div id="lcparts">${lcPartialsHtml()}</div><button type="button" class="btn sm" data-act="lc-padd" style="align-self:flex-start">＋ Pridať úhradu</button>
  <label class="lc-chk"><input type="checkbox" data-lc="interestFirst" ${c.interestFirst ? 'checked' : ''}> Úhrady sa započítavajú najprv na úroky, potom na istinu</label></label>
  </div></div><div class="lc-out"><div id="lcres">${lcResHtml()}</div></div></div>${lcCases()}
  <p class="muted small" style="margin-top:14px">Orientačný výpočet – nenahrádza právne posúdenie. Skontroluj aktuálne znenie predpisov (Slov-Lex), prípadné zmluvné dojednania a trovy.</p></section>`;
}
function lcUpd() { const el = $('#lcres'); if (el) el.innerHTML = lcResHtml() }
function lcFromEl(el) {
  const k = el.dataset.lc, c = ui.lc;
  if (k.startsWith('p:')) { const [, i, f] = k.split(':'); if (c.partials[+i]) c.partials[+i][f] = el.value; }
  else c[k] = el.type === 'checkbox' ? el.checked : el.value;
  if (k === 'rateMode') { document.querySelectorAll('[data-lcshow]').forEach(x => { x.hidden = x.dataset.lcshow !== c.rateMode; }); }
  lcSaveDraft(); lcUpd();
}
document.addEventListener('input', e => { if (e.target.dataset?.lc && e.target.type !== 'checkbox' && e.target.tagName !== 'SELECT') lcFromEl(e.target); });
document.addEventListener('change', e => { if (e.target.dataset?.lc) lcFromEl(e.target); });
Object.assign(A, {
  'lc-today': () => { ui.lc.end = ''; lcSaveDraft(); render(); },
  'lc-padd': () => { ui.lc.partials.push({ d: today(), a: '' }); lcSaveDraft(); render(); },
  'lc-pdel': el => { ui.lc.partials.splice(+el.dataset.i, 1); lcSaveDraft(); render(); },
  'lc-new': () => { ui.lc = lcBlank(); lcSaveDraft(); render(); },
  'lc-ecb': () => ecbRefresh(true),
  'lc-copy': async () => { const r = lcCalc(ui.lc); if (r.err) return toast(r.err); try { await navigator.clipboard.writeText(lcText(ui.lc, r)); toast('Výpočet skopírovaný do schránky'); } catch (e) { toast('Kopírovanie sa nepodarilo'); } },
  'lc-save': () => {
    const c = ui.lc; if (!(num(c.principal) > 0) || !c.due) return toast('Najprv zadaj dlh a splatnosť.');
    const rec = JSON.parse(JSON.stringify(c)); rec.end = ''; rec.title = (rec.title || '').trim() || `Dlh ${eur(num(c.principal))} / ${fmtDate(c.due)}`;
    const ex = c.id && S.claims.find(x => x.id === c.id);
    if (ex) Object.assign(ex, rec); else { rec.id = uid(); S.claims.push(rec); c.id = rec.id; c.title = rec.title; }
    lcSaveDraft(); save(); render(); toast('Prípad uložený – úroky sa v ňom prepočítavajú automaticky každý deň');
  },
  'lc-load': el => { const k = S.claims.find(x => x.id === el.dataset.id); if (!k) return; ui.lc = Object.assign(lcBlank(), JSON.parse(JSON.stringify(k))); lcSaveDraft(); render(); document.getElementById('lc')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'lc-del': el => { if (!confirm('Zmazať tento uložený prípad?')) return; const id = el.dataset.id; S.claims = S.claims.filter(x => x.id !== id); if (ui.lc.id === id) ui.lc.id = ''; save(); render(); },
  'lc-prescr': el => evForm(null, el.dataset.date)
});
const renderLc0 = render;
render = function () { renderLc0(); if (route === 'zdroje') ecbRefresh(false); };


/* ====================== TROVY PRÁVNEHO ZASTÚPENIA (advokátska tarifa) ======================
   Podľa vyhlášky MS SR č. 655/2004 Z. z. o odmenách a náhradách advokátov – znenie účinné od 1. 1. 2024 (zmeny po tomto dátume nemusia byť zahrnuté).
   Výpočtový základ: priemerná mesačná mzda v hospodárstve SR za 1. polrok predchádzajúceho roka (v trestných a priestupkových veciach o 3 roky staršia). */
const TRKEY = 'iustitia.trdraft';
const TRK = {
  tab: ['Peňažná hodnota sporu (tabuľka § 10)', 'tab'], n13: ['Hodnotu nemožno vyjadriť v peniazoch / spotrebiteľ / bývanie – 1/13 VZ (§ 11 ods. 1)', 1 / 13],
  us: ['Ústavný súd, hodnotu nemožno vyjadriť v peniazoch – 1/4 VZ (§ 11 ods. 3)', 1 / 4], ssp: ['Správne súdnictvo (SSP) – 1/6 VZ (§ 11 ods. 4)', 1 / 6],
  soc: ['Sociálne poistenie / sociálne služby (SSP) – 1/13 VZ (§ 11 ods. 4)', 1 / 13],
  t24: ['Trestné – neverejné zasadnutie 1. stupňa – 1/24 VZ (§ 12 ods. 1)', 1 / 24], t12: ['Trestné – trest do 5 rokov – 1/12 VZ (§ 12 ods. 3 a)', 1 / 12],
  t8: ['Trestné – trest nad 5 do 10 rokov – 1/8 VZ (§ 12 ods. 3 b)', 1 / 8], t6: ['Trestné – trest nad 10 rokov / výnimočný – 1/6 VZ (§ 12 ods. 3 c)', 1 / 6], pr: ['Priestupkové konanie – 1/24 VZ (§ 12 ods. 2)', 1 / 24]
};
const TRCRIM = k => /^(t24|t12|t8|t6|pr)$/.test(k);
const TRACT_CIV = [['prev', 'Prevzatie a príprava zastúpenia (vrátane prvej porady)', 1], ['pod', 'Písomné podanie (žaloba, návrh, vyjadrenie k veci)', 1], ['poj', 'Účasť na pojednávaní – za každé začaté 2 hodiny', 1], ['pojv', 'Pojednávanie, na ktorom sa len vyhlási rozhodnutie', .5], ['poj0', 'Pojednávanie odročené bez prejednania veci', .25], ['por', 'Ďalšia porada s klientom – za každú skončenú hodinu', 1], ['porK', 'Ďalšia porada s klientom – kratšia ako 1 hodina', .5], ['rok', 'Rokovanie s protistranou – za každú skončenú hodinu', 1], ['rokK', 'Rokovanie s protistranou – kratšie ako 1 hodina', .5], ['pz', 'Predžalobná výzva', 1], ['roz', 'Právny rozbor', 1], ['opr', 'Odvolanie / dovolanie / obnova konania', 1], ['opru', 'Odvolanie proti uzneseniu (nie vo veci samej) a vyjadrenie k nemu', .5], ['list', 'Listina o právnom úkone (zmluva, plná moc…)', 1], ['exe', 'Úkon v exekučnom konaní', .5], ['pol', 'Iný úkon s polovičnou sadzbou', .5]];
const TRACT_CRIM = [['prev', 'Prevzatie a príprava obhajoby (vrátane prvej porady)', 1], ['pod', 'Písomné podanie k veci samej', 1], ['ucas', 'Účasť na vyšetrovacom úkone / pojednávaní – za každé začaté 2 hodiny', 1], ['por', 'Ďalšia porada s klientom – za každú skončenú hodinu', 2 / 3], ['rok', 'Rokovanie s protistranou – za každú skončenú hodinu', 2 / 3], ['porK', 'Porada / rokovanie kratšie ako 1 hodina', 1 / 3], ['opr', 'Odvolanie / dovolanie / obnova konania', 1], ['dz', 'Účasť na verejnom zasadnutí (okrem odvolania)', .5], ['dp', 'Návrh na zabezpečenie dôkazu / odvolanie proti uzneseniu', .5], ['vyh', 'Len vyhlásenie rozhodnutia / odročené bez prejednania', .25], ['dvt', 'Schválená dohoda o vine a treste pred podaním obžaloby (4× sadzba)', 4], ['list', 'Listina o právnom úkone', 1]];
const trActs = k => TRCRIM(k) ? TRACT_CRIM : TRACT_CIV;
const trBlank = () => ({ id: '', title: '', kind: 'tab', value: '', others: '', vz: '1586', vzTr: '1252', acts: [{ k: 'prev', n: 1 }, { k: 'pod', n: 1 }], persons: 1, raise: '0', vat: false, vatRate: '23', travel: '0', travelCost: '', fee: '', other: '', success: '100' });
ui.tr = (() => { try { return Object.assign(trBlank(), JSON.parse(localStorage.getItem(TRKEY)) || {}); } catch (e) { return trBlank(); } })();
const trSaveDraft = () => { try { localStorage.setItem(TRKEY, JSON.stringify(ui.tr)); } catch (e) { } };
const r2 = x => Math.round(x * 100) / 100;
function trBase(h) {
  if (h <= 165.97) return 16.60;
  const up = (x, d) => Math.ceil(+(x / d).toFixed(6));
  if (h <= 663.88) return 16.60 + 1.66 * up(h - 165.97, 33.19);
  if (h <= 6638.78) return 41.49 + 9.96 * up(h - 663.88, 331.94);
  if (h <= 33193.92) return 220.74 + 16.60 * up(h - 6638.78, 1659.70);
  return 486.29 + 6.64 * up(h - 33193.92, 3319.39);
}
function trCalc(c) {
  const K = TRK[c.kind], crim = TRCRIM(c.kind), vz = num(crim ? c.vzTr : c.vz);
  if (!(vz > 0)) return { err: 'Zadaj výpočtový základ (€).' };
  let base, baseNote = '', hs = [];
  if (K[1] === 'tab') {
    const h = num(c.value); if (!(h > 0)) return { err: 'Zadaj tarifnú hodnotu (hodnotu veci / výšku plnenia).' };
    hs = [h].concat(String(c.others || '').split(/[;\n]+/).map(num).filter(x => x > 0));
    const bs = hs.map(trBase).sort((a, b) => b - a); base = bs[0];
    if (bs.length > 1) { const add = bs.slice(1).reduce((s, x) => s + x, 0) / 3; base += add; baseNote = `spojené veci: + 1/3 sadzby ďalších ${bs.length - 1} ${pl(bs.length - 1, ['veci', 'vecí', 'vecí'])} (${eur(add)})`; }
  } else base = vz * K[1];
  const raisePct = Math.min(50, Math.max(0, num(c.raise) || 0)), persons = Math.max(1, Math.round(num(c.persons) || 1));
  const rate = base * (1 + raisePct / 100);
  const personF = 1 + 0.5 * (persons - 1);
  const lst = trActs(c.kind), rows = []; let count = 0, fee = 0;
  (c.acts || []).forEach(a => { const t = lst.find(x => x[0] === a.k), n = Math.max(0, Math.round(num(a.n) || 0)); if (!t || !n) return; const one = rate * t[2], sum = one * n; rows.push({ name: t[1], f: t[2], n, one, sum }); fee += sum; count += n; });
  if (!rows.length) return { err: 'Pridaj aspoň jeden úkon právnej služby.' };
  const feeP = fee * personF;
  const flat = count * vz / 100, lost = (num(c.travel) || 0) * vz / 60, trav = num(c.travelCost) || 0;
  const vatRate = c.vat ? (num(c.vatRate) || 0) : 0;
  const net = feeP + flat + lost + trav, vat = net * vatRate / 100;
  const court = num(c.fee) || 0, oth = num(c.other) || 0;
  const total = net + vat + court + oth, succ = Math.min(100, Math.max(0, isFinite(num(c.success)) ? num(c.success) : 100));
  return { base, baseNote, rate, raisePct, persons, personF, rows, count, fee, feeP, flat, lost, trav, vat, vatRate, net, court, oth, total, succ, claim: total * succ / 100, vz, crim, hs };
}
function trText(c, r) {
  const L = [`Výpočet trov právneho zastúpenia${c.title ? ' – ' + c.title : ''}`, TRK[c.kind][0], `Výpočtový základ: ${eur(r.vz)}`, `Základná sadzba tarifnej odmeny za 1 úkon: ${eur(r.base)}${r.baseNote ? ' (' + r.baseNote + ')' : ''}${r.raisePct ? ` · zvýšenie ${r.raisePct} % = ${eur(r.rate)}` : ''}`, ''];
  r.rows.forEach(x => L.push(`${x.n}× ${x.name} (${Math.round(x.f * 100) / 100}× sadzba): ${eur(x.sum)}`));
  if (r.persons > 1) L.push(`Spoločné zastupovanie ${r.persons} osôb (druhá a ďalšia osoba −50 %): ${eur(r.feeP)}`);
  L.push(`Tarifná odmena spolu: ${eur(r.feeP)}`, `Paušálna náhrada výdavkov (${r.count}× 1/100 VZ): ${eur(r.flat)}`);
  if (r.lost) L.push(`Náhrada za stratu času: ${eur(r.lost)}`); if (r.trav) L.push(`Cestovné: ${eur(r.trav)}`);
  if (r.vatRate) L.push(`DPH ${r.vatRate} %: ${eur(r.vat)}`); if (r.court) L.push(`Súdny poplatok: ${eur(r.court)}`); if (r.oth) L.push(`Ostatné výdavky: ${eur(r.oth)}`);
  L.push('', `Trovy spolu: ${eur(r.total)}`); if (r.succ < 100) L.push(`Pri úspechu ${r.succ} %: ${eur(r.claim)}`);
  return L.join('\n');
}
function trResHtml() {
  const c = ui.tr, r = trCalc(c); if (r.err) return `<div class="res lc-hint">${esc(r.err)}</div>`;
  const rows = r.rows.map(x => `<div class="lc-r tr"><span>${x.n}× ${esc(x.name)}</span><span>${Math.round(x.f * 100) / 100}×</span><span>${eur(x.one)}</span><b>${eur(x.sum)}</b></div>`).join('');
  const line = (l, v, cls = '') => v ? `<div class="lc-r tr ${cls}"><span style="grid-column:span 3">${l}</span><b>${eur(v)}</b></div>` : '';
  return `<div class="lc-sum"><div><small>Tarifná odmena</small><b>${eur(r.feeP)}</b></div><div><small>Náhrady a DPH</small><b>${eur(r.total - r.feeP - r.court - r.oth)}</b></div><div class="tot"><small>Trovy spolu</small><b>${eur(r.total)}</b></div></div>
  ${r.succ < 100 ? `<p class="lc-succ">Pri úspechu <b>${r.succ} %</b> je nárok na náhradu <b>${eur(r.claim)}</b></p>` : ''}
  <p class="muted small" style="margin:10px 2px">Základná sadzba za 1 úkon: <b>${eur(r.base)}</b>${r.raisePct ? ` (+${r.raisePct} % = ${eur(r.rate)})` : ''}${r.baseNote ? ' · ' + r.baseNote : ''} · výpočtový základ ${eur(r.vz)} · úkonov ${r.count}</p>
  <details class="lc-det" open><summary>Rozpis výpočtu</summary><div class="lc-tab"><div class="lc-r tr hd"><span>Úkon</span><span>Podiel</span><span>Za 1</span><span>Spolu</span></div>${rows}
  ${r.persons > 1 ? line(`Spoločné zastupovanie ${r.persons} osôb (druhá a ďalšia osoba −50 %)`, r.feeP - r.fee, 'pay') : ''}${line('Paušálna náhrada výdavkov (1/100 VZ za úkon)', r.flat)}${line('Náhrada za stratu času pri ceste (1/60 VZ za polhodinu)', r.lost)}${line('Cestovné', r.trav)}${line(`DPH ${r.vatRate} %`, r.vat)}${line('Súdny poplatok', r.court)}${line('Ostatné hotové výdavky', r.oth)}</div></details>
  <div class="row wrap" style="margin-top:10px"><button type="button" class="btn sm" data-act="tr-copy">📋 Kopírovať výpočet</button><button type="button" class="btn sm" data-act="tr-save">💾 Uložiť</button></div>`;
}
function trActsHtml() {
  const lst = trActs(ui.tr.kind);
  return (ui.tr.acts || []).map((a, i) => `<div class="tr-act"><select data-tr="a:${i}:k">${lst.map(t => `<option value="${t[0]}" ${a.k === t[0] ? 'selected' : ''}>${esc(t[1])}</option>`).join('')}</select><input type="number" min="1" step="1" data-tr="a:${i}:n" value="${esc(a.n)}" title="Počet"><button type="button" class="icon" data-act="tr-adel" data-i="${i}" title="Odstrániť">✕</button></div>`).join('');
}
function trCases() {
  if (!S.tcases.length) return '';
  const items = S.tcases.slice().sort((a, b) => (b._m || 0) - (a._m || 0)).map(k => { const r = trCalc(k); return `<div class="lc-case"><div><b>${esc(k.title || 'Trovy bez názvu')}</b><div class="muted small">${esc(TRK[k.kind]?.[0].split(' – ')[0] || '')}${r.err ? '' : ` · spolu <b>${eur(r.total)}</b>`}</div></div><div class="row"><button type="button" class="btn sm" data-act="tr-load" data-id="${k.id}">Otvoriť</button><button type="button" class="icon" data-act="tr-del" data-id="${k.id}" title="Zmazať">🗑</button></div></div>`; }).join('');
  return `<h3 style="margin:18px 0 8px">Uložené výpočty trov</h3><div class="lc-cases">${items}</div>`;
}
function trCard() {
  const c = ui.tr, crim = TRCRIM(c.kind), isTab = TRK[c.kind][1] === 'tab';
  return `<section class="card lc" id="tr"><div class="ch"><h2>⚖️ Výpočet trov právneho zastúpenia</h2><button type="button" class="btn sm ghost" data-act="tr-new">Nový výpočet</button></div>
  <p class="muted small">Tarifná odmena advokáta podľa vyhlášky č. 655/2004 Z. z. (znenie od 1. 1. 2024): základná sadzba × úkony právnej služby + paušálna náhrada výdavkov (1/100 výpočtového základu za úkon) + DPH. Výpočtový základ pre rok 2026 je 1 586 € (trestné a priestupkové veci 1 252 €) – pre iný rok ho prepíš.</p>
  <div class="lc-grid"><div class="lc-form"><div class="fgrid">
  <label class="fld"><span>Názov (nepovinné)</span><input data-tr="title" value="${esc(c.title)}" placeholder="napr. Žaloba o zaplatenie"></label>
  <label class="fld"><span>Druh veci</span><select data-tr="kind">${Object.entries(TRK).map(([k, v]) => `<option value="${k}" ${c.kind === k ? 'selected' : ''}>${esc(v[0])}</option>`).join('')}</select></label>
  <label class="fld half" ${isTab ? '' : 'hidden'} data-trshow="tab"><span>Tarifná hodnota v €</span><input type="text" inputmode="decimal" data-tr="value" value="${esc(c.value)}" placeholder="napr. 5 000"></label>
  <label class="fld half" ${isTab ? '' : 'hidden'} data-trshow="tab"><span>Spojené veci – ďalšie hodnoty (;)</span><input data-tr="others" value="${esc(c.others)}" placeholder="nepovinné"></label>
  <label class="fld half" ${crim ? 'hidden' : ''} data-trshow="civ"><span>Výpočtový základ (€)</span><input type="text" inputmode="decimal" data-tr="vz" value="${esc(c.vz)}"></label>
  <label class="fld half" ${crim ? '' : 'hidden'} data-trshow="crim"><span>Výpočtový základ – trestné (€)</span><input type="text" inputmode="decimal" data-tr="vzTr" value="${esc(c.vzTr)}"></label>
  <label class="fld half"><span>Zvýšenie sadzby % (max. 50)</span><input type="text" inputmode="decimal" data-tr="raise" value="${esc(c.raise)}" title="Mimoriadne obťažné, časovo náročné úkony, cudzie právo alebo jazyk (§ 13 ods. 5)"></label>
  <label class="fld"><span>Úkony právnej služby</span><div id="tracts">${trActsHtml()}</div><button type="button" class="btn sm" data-act="tr-aadd" style="align-self:flex-start">＋ Pridať úkon</button></label>
  <label class="fld half"><span>Počet zastúpených osôb</span><input type="number" min="1" data-tr="persons" value="${esc(c.persons)}"></label>
  <label class="fld half"><span>Úspech v spore %</span><input type="text" inputmode="decimal" data-tr="success" value="${esc(c.success)}"></label>
  <label class="fld half"><span>Cesta mimo sídla (polhodiny)</span><input type="number" min="0" data-tr="travel" value="${esc(c.travel)}"></label>
  <label class="fld half"><span>Cestovné (€)</span><input type="text" inputmode="decimal" data-tr="travelCost" value="${esc(c.travelCost)}"></label>
  <label class="fld half"><span>Súdny poplatok (€)</span><input type="text" inputmode="decimal" data-tr="fee" value="${esc(c.fee)}"></label>
  <label class="fld half"><span>Ostatné výdavky (€)</span><input type="text" inputmode="decimal" data-tr="other" value="${esc(c.other)}" placeholder="znalec, ..."></label>
  <label class="lc-chk fld"><span style="display:flex;gap:8px;align-items:center;text-transform:none;letter-spacing:0;font-weight:500;color:var(--muted);font-size:13px"><input type="checkbox" data-tr="vat" ${c.vat ? 'checked' : ''}> Advokát je platiteľ DPH – sadzba <input type="text" inputmode="decimal" data-tr="vatRate" value="${esc(c.vatRate)}" style="width:64px;padding:4px 8px"> %</span></label>
  </div></div><div class="lc-out"><div id="trres">${trResHtml()}</div></div></div>${trCases()}
  <p class="muted small" style="margin-top:14px">Orientačný výpočet. Súd môže priznať náhradu trov podľa vlastného posúdenia (pomer úspechu, účelnosť, § 255 a nasl. CSP). Overte si aktuálne znenie vyhlášky v Slov-Lex – po 1. 1. 2024 mohlo dôjsť k zmenám. Hotové výdavky ako súdny poplatok sa DPH nezvyšujú.</p></section>`;
}
function trUpd() { const el = $('#trres'); if (el) el.innerHTML = trResHtml(); }
function trFromEl(el) {
  const k = el.dataset.tr, c = ui.tr;
  if (k.startsWith('a:')) { const [, i, f] = k.split(':'); if (c.acts[+i]) c.acts[+i][f] = el.value; }
  else c[k] = el.type === 'checkbox' ? el.checked : el.value;
  if (k === 'kind') { const l = trActs(c.kind).map(t => t[0]); c.acts.forEach(a => { if (!l.includes(a.k)) a.k = l[0]; }); trSaveDraft(); render(); return; }
  trSaveDraft(); trUpd();
}
document.addEventListener('input', e => { if (e.target.dataset?.tr && e.target.type !== 'checkbox' && e.target.tagName !== 'SELECT') trFromEl(e.target); });
document.addEventListener('change', e => { if (e.target.dataset?.tr) trFromEl(e.target); });
Object.assign(A, {
  'tr-new': () => { ui.tr = trBlank(); trSaveDraft(); render(); },
  'tr-aadd': () => { ui.tr.acts.push({ k: trActs(ui.tr.kind)[0][0], n: 1 }); trSaveDraft(); render(); },
  'tr-adel': el => { ui.tr.acts.splice(+el.dataset.i, 1); trSaveDraft(); render(); },
  'tr-copy': async () => { const r = trCalc(ui.tr); if (r.err) return toast(r.err); try { await navigator.clipboard.writeText(trText(ui.tr, r)); toast('Výpočet skopírovaný do schránky'); } catch (e) { toast('Kopírovanie sa nepodarilo'); } },
  'tr-save': () => {
    const c = ui.tr, r = trCalc(c); if (r.err) return toast(r.err);
    const rec = JSON.parse(JSON.stringify(c)); rec.title = (rec.title || '').trim() || `Trovy ${eur(r.total)}`;
    const ex = c.id && S.tcases.find(x => x.id === c.id);
    if (ex) Object.assign(ex, rec); else { rec.id = uid(); S.tcases.push(rec); c.id = rec.id; c.title = rec.title; }
    trSaveDraft(); save(); render(); toast('Výpočet uložený');
  },
  'tr-load': el => { const k = S.tcases.find(x => x.id === el.dataset.id); if (!k) return; ui.tr = Object.assign(trBlank(), JSON.parse(JSON.stringify(k))); trSaveDraft(); render(); document.getElementById('tr')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'tr-del': el => { if (!confirm('Zmazať tento uložený výpočet?')) return; const id = el.dataset.id; S.tcases = S.tcases.filter(x => x.id !== id); if (ui.tr.id === id) ui.tr.id = ''; save(); render(); }
});
