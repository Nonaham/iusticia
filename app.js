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
  if (onDelete) $('[data-del]', dlg).onclick = async () => { if (await ask('Naozaj zmazať?', 'Zmazať')) { onDelete(); dlg.close(); } };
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
const tb = (c, label, title, val = '') => `<button type="button" class="tbb" data-act="ncmd" data-c="${c}" data-v="${val}" title="${title}">${label}</button>`;
const tsel = (cmd, ph, opts) => `<select class="tbs" data-change="note-cmd" data-nc="${cmd}"><option value="">${ph}</option>${opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`;
const tcol = (cmd, label, val, title) => `<label class="tbb ctl" title="${title}"><span style="border-bottom:3px solid ${val}">${label}</span><input type="color" value="${val}" data-nc="${cmd}" data-input="note-color"></label>`;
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
  ${syncSettingsHtml()}${aiSettingsHtml()}${updateSettingsHtml()}${devSettingsHtml()}<section class="card"><h2>🧪 Ukážkové dáta</h2><p class="muted small">Chceš vidieť, ako to vyzerá naplnené? Pridá niekoľko úloh, udalostí, hodín a kartičiek.</p><button class="btn" data-act="demo">Pridať ukážkové dáta</button></section>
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
  if (!await ask('Obnovenie nahradí všetky aktuálne dáta. Pokračovať?')) return;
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
  const navLink = k => { const v = VIEWS[k]; return v ? `<a href="#${k}" class="${k === route ? 'on' : ''}${MTABS.includes(k) ? ' mtab' : ''}"><span>${v[1]}</span><em>${v[0]}</em></a>` : ''; };
  $('#side').innerHTML = `<div class="brand"><span class="logo">⚖️</span><div class="brand-t"><b>Iustitia</b><small>študijný denník</small></div></div>
  <a href="#nastavenia" class="prof" title="Upraviť profil">${avatarHtml()}<span class="prof-t"><b>${esc(S.settings.name || 'Môj profil')}</b><small>${S.settings.avatar ? 'Upraviť profil' : 'Pridať fotku'}</small></span></a>
  <nav>${NAVG.map(([g, ks]) => `<div class="navgrp">${g}</div>${ks.map(navLink).join('')}`).join('')}${Object.keys(VIEWS).filter(k => !NAVG.some(g => g[1].includes(k))).map(navLink).join('')}<a id="navmore" role="button" tabindex="0" data-act="more-open" class="${MTABS.includes(route) ? '' : 'on'}"><span>☰</span><em>Viac</em></a></nav>
  <div class="foot"><div class="pill" id="sbT"></div>${(() => { try { return syncChipHtml(); } catch (e) { return ''; } })()}<button class="btn" data-act="refresh-ui" title="Prekresliť zobrazenie bez obnovenia celej stránky">↻ Obnoviť zobrazenie</button><button class="btn" data-act="theme">🌓 Vzhľad</button></div>`;
  updTimer();
  try { navDot(); } catch (e) { }
}
/* telefón: spodná lišta = 4 hlavné sekcie + „Viac“ so zvyškom a stavom synchronizácie */
const MTABS = ['prehlad', 'ulohy', 'kalendar', 'rozvrh'];
function navDot() { const m = $('#navmore'); if (!m) return; const s = syncChipState(); m.dataset.sync = s ? s[0] : ''; m.setAttribute('aria-label', 'Viac' + (s ? ' – ' + s[1] : '')); }
const closeMore = () => { const d = $('#moresheet'); if (d) { d.close(); d.remove(); } };
function openMore() {
  closeMore(); const s = syncChipState();
  const d = Object.assign(document.createElement('dialog'), { id: 'moresheet', className: 'modal' });
  d.innerHTML = `<h3>Viac</h3><div class="mgrid">${Object.entries(VIEWS).filter(([k]) => !MTABS.includes(k)).map(([k, v]) => `<a href="#${k}" class="${k === route ? 'on' : ''}"><span>${v[1]}</span>${v[0]}</a>`).join('')}</div>
    <div class="msync ${s ? s[0] : ''}"><span>${s ? s[1] : 'Synchronizácia je vypnutá'}</span>${s ? `<button class="btn sm" data-act="more-sync">${DRIVE.needAuth ? 'Prihlásiť' : 'Synchronizovať'}</button>` : '<a class="btn sm" href="#nastavenia">Zapnúť</a>'}</div>
    <div class="row"><button class="btn" data-act="more-theme">🌓 Vzhľad</button><button class="btn" data-act="more-close" style="margin-left:auto">Zavrieť</button></div>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('a[href]')) closeMore(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal();
}
function render() {
  if (nTimer) flushNote();
  const v = VIEWS[route]; $('#main').innerHTML = v[2](); buildSide(); if (route === 'nastavenia') { aiStatus(); syncInfo(); }
  if (route === 'nastavenia' && navigator.storage?.estimate) navigator.storage.estimate().then(e => { const el = $('#storinfo'); if (el) el.textContent = `Využité úložisko prehliadača: ${fmtSize(e.usage || 0)}`; });
}
window.addEventListener('hashchange', () => { const r = location.hash.slice(1); if (r in VIEWS) { closeMore(); route = r; ui.study = null; render(); scrollTo(0, 0); } });
function applyTheme() {
  document.documentElement.dataset.theme = S.settings.theme;
  const m = document.querySelector('meta[name=theme-color]'), bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if (m && bg) m.content = bg;
}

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
  'task-clear': async () => { if (await ask('Zmazať všetky hotové úlohy?')) { S.tasks = S.tasks.filter(t => !t.done); save(); render(); } },
  'habit-add': () => openForm('Nový denný návyk', [{ name: 'text', label: 'Návyk', req: 1, ph: 'napr. Prečítať 10 strán zákonníka' }], null, v => { S.habits.push({ id: uid(), text: v.text, log: {} }); save(); render(); }),
  'habit-toggle': el => { const h = S.habits.find(x => x.id === el.dataset.id), t = today(); if (h.log[t]) delete h.log[t]; else h.log[t] = true; save(); render(); },
  'habit-del': async el => { if (await ask('Zmazať návyk?')) { S.habits = S.habits.filter(h => h.id !== el.dataset.id); save(); render(); } },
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
  'tt-clear': async () => { if (await ask('Vymazať celý rozvrh?')) { S.lessons = []; save(); render(); } },
  'doc-pick': () => $('#docfile').click(),
  'doc-open': el => previewDoc(docs.find(d => d.id === el.dataset.id)),
  'doc-dl': el => { const d = docs.find(x => x.id === el.dataset.id); downloadBlob(d.blob, d.name); },
  'doc-star': async el => { const d = docs.find(x => x.id === el.dataset.id); d.star = !d.star; await DB.put(d); renderDocList(); },
  'doc-edit': el => {
    const d = docs.find(x => x.id === el.dataset.id);
    openForm('Upraviť dokument', [{ name: 'name', label: 'Názov súboru', req: 1 }, { name: 'subjectId', label: 'Predmet', type: 'select', options: subjOpts(), half: 1 }, { name: 'cat', label: 'Kategória', type: 'select', options: [['', '— žiadna —'], ...DOC_CATS], half: 1 }], d,
      async v => { Object.assign(d, v); await DB.put(d); renderDocList(); });
  },
  'doc-del': async el => { const d = docs.find(x => x.id === el.dataset.id); if (!await ask(`Zmazať „${d.name}“? Nedá sa vrátiť späť.`)) return; await DB.del(d.id); docs = docs.filter(x => x !== d); S.docDel = S.docDel || {}; S.docDel[d.id] = Date.now(); save(); renderDocList(); },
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
    const j = await r.json(); if (!await ask('Obnovenie nahradí všetky aktuálne dáta zálohou z disku. Pokračovať?')) return;
    S = Object.assign(blank(), j.data); save(); await DB.clear(); docs = [];
    for (const m of j.docsMeta || []) {
      const rr = await fetch('/api/doc?name=' + encodeURIComponent(`${m.id}_${m.name}`.replace(/[\\/:*?"<>|]/g, '_')));
      if (rr.ok) { const x = { ...m, blob: await rr.blob() }; await DB.put(x); docs.push(x); }
    }
    applyTheme(); render(); toast('Záloha obnovená');
  },
  'ab-off': async () => { AB.handle = null; AB.last = 0; await kv.set('dir', null); render(); toast('Auto-záloha vypnutá'); },
  backup: exportAll, restore: () => $('#restfile').click(), demo: loadDemo,
  wipe: async () => { if (!await ask('Naozaj vymazať VŠETKO? Odporúčame najprv stiahnuť zálohu.')) return; if (!await ask('Posledné upozornenie – dáta sa nedajú obnoviť.')) return; localStorage.removeItem(KEY); S = load(); await DB.clear(); docs = []; applyTheme(); render(); toast('Všetko vymazané'); }
};
Object.assign(A, NOTE_ACTIONS, {
  'more-open': openMore, 'more-close': closeMore,
  'more-theme': () => A.theme(),
  'more-sync': () => { closeMore(); return DRIVE.needAuth ? A['pill-auth']() : A['sync-now'](); }
});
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
  dlg.addEventListener('cancel', e => { e.preventDefault(); ask('Zavrieť bez uloženia zmien?', 'Zavrieť').then(ok => ok && dlg.close()); });
  dlg.addEventListener('close', () => { nRange = null; dlg.remove(); });
  $('[data-x]', dlg).onclick = async () => { if (await ask('Zavrieť bez uloženia zmien?', 'Zavrieť')) dlg.close(); };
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
  'folder-del': async el => {
    const f = fById(el.dataset.id), n = docs.filter(d => folderOf(d) === f.id).length + S.folders.filter(x => x.parent === f.id).length;
    if (!await ask(`Zmazať priečinok „${f.name}“?${n ? ` Jeho obsah (${n}) sa presunie o úroveň vyššie – nič sa nevymaže.` : ''}`)) return;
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
function syncSoon() { if (!SYNC.on) return; clearTimeout(SYNC.timer); SYNC.timer = setTimeout(() => syncNow(), 2500); }   // zmeny sa zhromaždia a odošlú naraz (nie po každom stlačení klávesu)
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
    if (SYNC.mode === 'drive' && DRIVE.needAuth && !window.__DRIVE_TOKEN) return ['err', '🔑 Treba sa prihlásiť do Google'];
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
  const el = $('#schip'); if (!el) return; const s = syncChipState(); el.hidden = !s; if (s) { el.className = 'schip ' + s[0]; el.textContent = s[1]; el.dataset.act = s[0] === 'err' && DRIVE.needAuth ? 'pill-auth' : 'sync-now'; }
  navDot(); }
setInterval(updSyncChip, 20000);
addEventListener('online', () => { updSyncChip(); syncNow(); }); addEventListener('offline', updSyncChip);
function showPill() { const p = $('#syncpill'); if (p) p.classList.toggle('show', DRIVE.needAuth && (DRIVE.failed || localStorage.getItem('iustitia.autorenew') === 'off')); }
async function syncNow(force) {
  if (!SYNC.on) return;
  if (!docsLoaded) { setTimeout(() => syncNow(force), 400); return; }
  if (force) SYNC.forceFull = true;
  if (SYNC.mode === 'drive' && DRIVE.needAuth && !window.__DRIVE_TOKEN) return;
  if (SYNC.busy) { if (Date.now() - (SYNC.busyAt || 0) > 180000) SYNC.busy = false; else { SYNC.again = true; return; } }   // zaseknutá synchronizácia sa po 3 min uvoľní
  SYNC.busy = true; SYNC.busyAt = SYNC.tried = Date.now(); let changed = false;
  if (navigator.onLine === false) { SYNC.busy = false; updSyncChip(); return; }
  updSyncChip();
  /* dokumenty sa kontrolujú len keď sa niečo zmenilo, ručne, alebo raz za 5 minút – nie pri každej kontrole stavu */
  const full = SYNC.forceFull || SYNC.docsDirty || !SYNC.docsAt || Date.now() - SYNC.docsAt > 120000 || Object.keys(S.docDel || {}).length > 0; SYNC.forceFull = false;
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
  SYNC.on = true; updSyncChip(); syncNow();
  if (!SYNC.loop) {
    SYNC.loop = true;
    /* kontrola zmien z druhého zariadenia: server každých 10 s, Google Drive každých 30 s (1 malý dotaz) – a len keď je okno viditeľné */
    setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - (SYNC.tried || 0) >= (SYNC.mode === 'drive' ? 30000 : 10000)) syncNow(); }, 5000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { const away = Date.now() - (SYNC.tried || 0); if (away > 2000) syncNow(away > 60000); }   // po návrate hneď skontroluj (po dlhšej pauze aj dokumenty)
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
  'sync-pin-off': async () => { if (!await ask('Vypnúť prístup z telefónu? Telefón sa odhlási a stránka sa tam prestane otvárať.')) return; await fetch('/api/sync/pin', { method: 'DELETE' }); toast('Prístup z telefónu vypnutý'); syncInfo(); },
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
const APP_VERSION = '2026-12-09 · poznámky ako Word';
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
  'tt-clear': async () => {
    const sem = ui.ttSem || curSem();
    if (!await ask(`Vymazať rozvrh (${SEMS[sem][0].toLowerCase()})?`)) return;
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
      if (!t || m.contains(t) || t.closest('#side,dialog,#totop,#syncpill,#toast,#npop,#devfps,#schipM') || seen.has(t)) continue; seen.add(t);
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
const lcBlank = () => ({ id: '', title: '', regime: 'oz', principal: '', due: '', end: '', rateMode: 'ecb', rate: '', premium: '', pausal: true, interestFirst: true, partials: [] });
ui.lc = (() => { try { return Object.assign(lcBlank(), JSON.parse(localStorage.getItem(LCKEY)) || {}); } catch (e) { return lcBlank(); } })();
const lcSaveDraft = () => { try { localStorage.setItem(LCKEY, JSON.stringify(ui.lc)); } catch (e) { } };
const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : NaN; };
const eur = n => (Math.round(n * 100) / 100).toLocaleString('sk-SK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const pct = n => n.toLocaleString('sk-SK', { maximumFractionDigits: 2 }) + ' %';
const LCREG = { oz: ['Občianskoprávny vzťah (OZ)', 3], obz: ['Obchodný záväzkový vzťah (ObchZ)', 4], iny: ['Iný / zmluvná sadzba', 0] };

/* zákonný príplatok k ECB: občianskoprávne 5 p. b. (§ 3 NV 87/1995), obchodné 9 p. b. (§ 1 ods. 2 NV 21/2013). Prázdne pole = automaticky.
   Staršie prípady majú pri OZ uloženú pôvodnú predvolenú 9, ktorá je nad zákonnou sadzbou – berie sa ako automatická. */
const lcAutoPrem = c => (c.regime === 'oz' ? 5 : 9);
const lcPrem = c => { const n = num(c.premium); return !isFinite(n) || (c.regime === 'oz' && n === 9) ? lcAutoPrem(c) : n; };
function lcCalc(c) {
  const P0 = num(c.principal), due = c.due, end = c.end || today();
  if (!(P0 > 0)) return { err: 'Zadaj výšku dlhu (istinu).' };
  if (!due) return { err: 'Zadaj dátum splatnosti.' };
  if (end <= due) return { err: 'Dátum výpočtu musí byť neskôr ako splatnosť – omeškanie ešte nenastalo.' };
  let annual, ecb = null, prem = 0;
  if (c.rateMode === 'fixed') { annual = num(c.rate); if (!(annual >= 0)) return { err: 'Zadaj ročnú sadzbu úroku v %.' }; }
  else {
    prem = lcPrem(c);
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
  const pausal = c.regime === 'obz' && c.pausal !== false ? 40 : 0;   // § 2 NV 21/2013
  return { P0, due, end, annual, ecb, prem, rows, pausal, interest: I, totalAcc, principal: P, total: I + P + pausal, perDay, paid, over, days: diffDays(end, due), prescr: LCREG[c.regime][1] ? ymd(new Date(parse(due).getFullYear() + LCREG[c.regime][1], parse(due).getMonth(), parse(due).getDate())) : '' };
}
function lcText(c, r) {
  const L = [`Výpočet úrokov z omeškania${c.title ? ' – ' + c.title : ''}`, `Istina: ${eur(r.P0)}`, `Splatnosť: ${fmtDate(r.due)} · výpočet ku dňu: ${fmtDate(r.end)} (${r.days} dní omeškania)`,
    r.ecb ? `Sadzba: základná sadzba ECB ${pct(r.ecb[1])} (platná k 1. dňu omeškania ${fmtDate(addDays(r.due, 1))}) + ${r.prem} p. b. = ${pct(r.annual)} p. a.` : `Sadzba: ${pct(r.annual)} p. a.`, ''];
  r.rows.forEach(x => L.push(x.t === 'seg' ? `${fmtDate(x.from)} – ${fmtDate(x.to)}: ${x.days} dní z ${eur(x.P)} = ${eur(x.acc)}` : `${fmtDate(x.d)}: úhrada ${eur(x.a)} (na úroky ${eur(x.toI)}, na istinu ${eur(x.toP)})`));
  L.push('', `Úrok z omeškania spolu: ${eur(r.interest)}`, `Zostáva istina: ${eur(r.principal)}`, ...(r.pausal ? [`Paušálna náhrada nákladov spojených s uplatnením pohľadávky: ${eur(r.pausal)}`] : []), `Celkom na úhradu: ${eur(r.total)}`, `Úrok za každý ďalší deň: ${eur(r.perDay)}`);
  return L.join('\n');
}
function lcResHtml() {
  const c = ui.lc, r = lcCalc(c);
  if (r.err) return `<div class="res lc-hint">${esc(r.err)}</div>`;
  const rate = r.ecb ? `ECB <b>${pct(r.ecb[1])}</b> (k ${fmtDate(addDays(r.due, 1))}) + <b>${r.prem} p. b.</b> = <b>${pct(r.annual)}</b> ročne` : `<b>${pct(r.annual)}</b> ročne`;
  const rows = r.rows.map(x => x.t === 'seg' ? `<div class="lc-r"><span>${fmtDate(x.from)} – ${fmtDate(x.to)}</span><span>${x.days} dní</span><span>${eur(x.P)}</span><b>${eur(x.acc)}</b></div>`
    : `<div class="lc-r pay"><span>${fmtDate(x.d)} · úhrada ${eur(x.a)}</span><span class="muted small" style="grid-column:span 2">na úroky ${eur(x.toI)} · na istinu ${eur(x.toP)}${x.left > 0.004 ? ' · preplatok ' + eur(x.left) : ''}</span><span></span></div>`).join('');
  return `<div class="lc-sum"><div><small>Úrok z omeškania</small><b>${eur(r.interest)}</b></div><div><small>Istina zostáva</small><b>${eur(r.principal)}</b></div><div class="tot"><small>Celkom na úhradu</small><b>${eur(r.total)}</b></div></div>
  <p class="muted small" style="margin:10px 2px">Sadzba: ${rate} · omeškanie <b>${r.days}</b> dní · ďalej pribúda <b>${eur(r.perDay)}</b> denne${r.pausal ? ` · v sume celkom je paušál <b>${eur(r.pausal)}</b>` : ''}${r.ecb ? ` · zdroj ECB: ${esc(ECB.src)}` : ''}</p>
  <details class="lc-det"><summary>Rozpis výpočtu</summary><div class="lc-tab"><div class="lc-r hd"><span>Obdobie</span><span>Dni</span><span>Istina</span><span>Úrok</span></div>${rows}</div></details>
  <div class="row wrap" style="margin-top:10px"><button type="button" class="btn sm" data-act="lc-copy">📋 Kopírovať výpočet</button><button type="button" class="btn sm primary" data-act="lc-trovy">⚖️ Vypočítať trovy z tejto istiny</button><button type="button" class="btn sm" data-act="lc-save">💾 Uložiť prípad</button>${r.prescr ? `<button type="button" class="btn sm" data-act="lc-prescr" data-date="${r.prescr}">📅 Premlčanie ${fmtDate(r.prescr)} do kalendára</button>` : ''}</div>`;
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
  <p class="muted small">Úrok z omeškania sa počíta zo splatnej istiny jednoducho (bez úroku z úroku), podľa skutočného počtu dní/365. Sadzba = základná sadzba ECB k 1. dňu omeškania + zákonný príplatok, ktorý sa nastaví sám podľa typu vzťahu (občianskoprávny 5 p. b., obchodný 9 p. b.). Aktuálna sadzba ECB: <b>${pct(last[1])}</b> od ${fmtDate(last[0])} · zdroj: ${ecbTxt} <button type="button" class="linkbtn" data-act="lc-ecb">↻ aktualizovať</button></p>
  <div class="lc-grid"><div class="lc-form">
  <input type="file" id="lcpdf" hidden accept="application/pdf,.pdf" data-change="lc-pdf">
  <button type="button" class="btn primary" data-act="lc-pdf-pick" style="width:100%;margin-bottom:12px">📄 Načítať z faktúry (PDF)</button>${lcNoteHtml()}
  <div class="fgrid">
  <label class="fld"><span>Názov prípadu (nepovinné)</span><input data-lc="title" value="${esc(c.title)}" placeholder="napr. Faktúra č. 2024/015"></label>
  <label class="fld half"><span>Dlh (istina) v €</span><input type="text" inputmode="decimal" data-lc="principal" value="${esc(c.principal)}" placeholder="1 000,00"></label>
  <label class="fld half"><span>Splatnosť (posledný deň lehoty)</span><input type="date" data-lc="due" value="${esc(c.due)}"></label>
  <label class="fld half"><span>Počítať do dňa</span><span class="lc-endrow"><input type="date" data-lc="end" value="${esc(c.end)}"><button type="button" class="btn sm" data-act="lc-today" title="Vždy dnešný deň">dnes</button></span></label>
  <label class="fld half"><span>Typ vzťahu</span><select data-lc="regime">${Object.entries(LCREG).map(([k, v]) => `<option value="${k}" ${c.regime === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
  <label class="fld half"><span>Sadzba</span><select data-lc="rateMode"><option value="ecb" ${c.rateMode === 'ecb' ? 'selected' : ''}>ECB + príplatok (zákonná)</option><option value="fixed" ${c.rateMode === 'fixed' ? 'selected' : ''}>Vlastná / zmluvná sadzba</option></select></label>
  <label class="fld half" ${c.rateMode === 'ecb' ? '' : 'hidden'} data-lcshow="ecb"><span>Príplatok k ECB (p. b.)</span><input type="text" inputmode="decimal" data-lc="premium" value="${c.regime === 'oz' && num(c.premium) === 9 ? '' : esc(c.premium)}" placeholder="automaticky: ${lcAutoPrem(c)}"></label>
  <label class="fld half" ${c.rateMode === 'fixed' ? '' : 'hidden'} data-lcshow="fixed"><span>Sadzba % ročne</span><input type="text" inputmode="decimal" data-lc="rate" value="${esc(c.rate)}" placeholder="napr. 12"></label>
  ${c.regime === 'obz' ? `<label class="lc-chk fld"><span style="display:flex;gap:8px;align-items:center;text-transform:none;letter-spacing:0;font-weight:500"><input type="checkbox" data-lc="pausal" ${c.pausal !== false ? 'checked' : ''}> Pripočítať paušálnu náhradu 40 € (dlžník je podnikateľ)</span></label>` : ''}
  <label class="fld"><span>Čiastočné úhrady</span><div id="lcparts">${lcPartialsHtml()}</div><button type="button" class="btn sm" data-act="lc-padd" style="align-self:flex-start">＋ Pridať úhradu</button>
  <label class="lc-chk"><input type="checkbox" data-lc="interestFirst" ${c.interestFirst ? 'checked' : ''}> Úhrady sa započítavajú najprv na úroky, potom na istinu</label></label>
  </div></div><div class="lc-out"><div id="lcres">${lcResHtml()}</div></div></div>${lcCases()}
  <p class="muted small" style="margin-top:14px">Orientačný výpočet – nenahrádza právne posúdenie. Skontroluj aktuálne znenie predpisov (Slov-Lex), prípadné zmluvné dojednania a trovy.</p></section>`;
}
/* ---------- údaje z faktúry v PDF (spracuje sa len v tomto zariadení, nikam sa neposiela) ---------- */
async function pdfLines(blob) {
  await loadScript('vendor/pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise, lines = [];
  for (let p = 1; p <= Math.min(pdf.numPages, 5); p++) {
    const rows = [];   // text rozdelený do riadkov podľa výšky na stránke
    for (const it of (await (await pdf.getPage(p)).getTextContent()).items) {
      if (!it.str.trim()) continue;
      const x = it.transform[4], y = it.transform[5];
      let r = rows.find(r => Math.abs(r.y - y) < 3); if (!r) rows.push(r = { y, c: [] });
      r.c.push({ x, s: it.str });
    }
    rows.sort((a, b) => b.y - a.y).forEach(r => lines.push(r.c.sort((a, b) => a.x - b.x).map(c => c.s).join(' ').replace(/\s+/g, ' ').trim()));
  }
  return lines;
}
const INV_MONTHS = ['januar', 'februar', 'mar', 'april', 'maj', 'jun', 'jul', 'august', 'septemb', 'oktob', 'novemb', 'decemb'];
function invDates(t) {
  const out = [], re = /\b(\d{4})-(\d\d)-(\d\d)\b|\b(\d{1,2})\s?[./]\s?(\d{1,2})\s?[./]\s?(20\d\d)\b|\b(\d{1,2})\.?\s(januar|februar|mar|april|maj|jun|jul|august|septemb|oktob|novemb|decemb)[a-z]*\s(20\d\d)\b/g;
  for (const m of t.matchAll(re)) {
    const y = +(m[1] || m[6] || m[9]), mo = m[1] ? +m[2] : m[4] ? +m[5] : INV_MONTHS.indexOf(m[8]) + 1, d = +(m[3] || m[4] || m[7]), x = new Date(y, mo - 1, d);
    if (x.getMonth() === mo - 1 && x.getDate() === d) out.push(ymd(x));
  }
  return out;
}
function invAmounts(t) {
  const clean = t.replace(/\b\d{1,2}\s?[./]\s?\d{1,2}\s?[./]\s?20\d\d\b/g, ' ');   // dátumy nie sú sumy
  return [...clean.matchAll(/(?<![\d.,])((?:\d{1,3}(?:[ .,]\d{3})+|\d+)(?:[.,]\d{2}(?![\d])|(?=\s?(?:€|eur\b))))/g)]
    .map(m => { const v = m[1].replace(/ /g, ''), dec = /[.,]\d{2}$/.test(v); return parseFloat(dec ? v.slice(0, -3).replace(/[.,]/g, '') + '.' + v.slice(-2) : v.replace(/[.,]/g, '')); }).filter(n => n > 0);
}
function parseInvoice(lines) {
  const norm = lines.map(l => l.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u00a0/g, ' ').toLowerCase());
  const out = { amount: 0, amountLine: '', due: '', dueLine: '', title: '', business: false, foreign: false };
  /* suma: najprv „na úhradu“, potom „celkom s DPH“, nakoniec „spolu/celkom“; pri viacerých zhodách vyhráva spodnejšia */
  for (const re of [/k uhrade|na uhradu|uhradit|k zaplateniu|amount due/, /(celkom|spolu|suma|cena).{0,12}s dph|celkova (suma|cena)|(suma|cena) celkom|fakturovana suma|total/, /\b(spolu|celkom)\b/]) {
    for (let i = norm.length - 1; i >= 0 && !out.amount; i--) {
      const m = norm[i].match(re); if (!m || /bez dph/.test(norm[i])) continue;
      for (let j = i; j <= i + 2 && j < norm.length; j++) {
        const a = invAmounts(j === i ? norm[i].slice(m.index) : norm[j]);
        if (a.length) { out.amount = a[a.length - 1]; out.amountLine = lines[i] + (j > i ? ' / ' + lines[j] : ''); break; }
      }
    }
    if (out.amount) break;
  }
  /* splatnosť: dátum za slovom „splatnosť“, inak v riadkoch pod ním (tam je to najneskorší dátum) */
  for (let i = 0; i < norm.length && !out.due; i++) {
    const m = norm[i].match(/splatn|uhradte do|zaplatte do|due date/); if (!m) continue;
    const same = invDates(norm[i].slice(m.index));
    if (same.length) { out.due = same[0]; out.dueLine = lines[i]; break; }
    for (let j = i + 1; j <= i + 2 && j < norm.length; j++) { const d = invDates(norm[j]).sort(); if (d.length) { out.due = d[d.length - 1]; out.dueLine = lines[i] + ' / ' + lines[j]; break; } }
  }
  const all = norm.join('\n'), no = all.match(/faktura[^\d\n]{0,25}?(\d[\da-z\/-]{2,})/);
  if (no) out.title = 'Faktúra č. ' + no[1].toUpperCase();
  out.business = new Set([...all.matchAll(/\bico\s*:?\s*(\d{2}\s?\d{3}\s?\d{3})\b/g)].map(m => m[1].replace(/\s/g, ''))).size >= 2;
  out.foreign = /\bczk\b|\bkc\b|\busd\b|\bhuf\b|\bpln\b/.test(all) && !/€|\beur\b/.test(all);
  return out;
}
async function lcFromPdf(file) {
  toast('⏳ Čítam faktúru…');
  const lines = await pdfLines(file);
  if (lines.join('').length < 30) return toast('⚠️ V PDF nie je text (naskenovaný obrázok) – sumu a splatnosť zadaj ručne.');
  const f = parseInvoice(lines);
  if (!f.amount && !f.due) return toast('⚠️ Sumu ani splatnosť som vo faktúre nenašiel – zadaj ich ručne.');
  if (f.foreign) return toast('⚠️ Faktúra nie je v eurách – kalkulačka počíta len v €.');
  ui.lc = Object.assign(lcBlank(), { title: f.title || file.name.replace(/\.pdf$/i, ''), principal: f.amount ? f.amount.toFixed(2).replace('.', ',') : '', due: f.due, regime: f.business ? 'obz' : 'oz' });
  ui.lcNote = { file: file.name, ...f }; lcSaveDraft(); render(); toast('✅ Údaje z faktúry doplnené – skontroluj ich');
}
const lcNoteHtml = () => { const n = ui.lcNote; if (!n) return ''; const row = (l, v, src) => v ? `<div><b>${l}: ${v}</b><br><span class="muted">z riadku „${esc(src.slice(0, 120))}“</span></div>` : `<div style="color:var(--bad)"><b>${l}: nenašiel som – zadaj ručne</b></div>`;
  return `<div class="res small" style="margin:0 0 12px;display:flex;flex-direction:column;gap:6px"><div>📄 <b>${esc(n.file)}</b> – skontroluj, či sedí:</div>${row('Suma', n.amount ? eur(n.amount) : '', n.amountLine)}${row('Splatnosť', n.due ? fmtDate(n.due) : '', n.dueLine)}${n.business ? '<div class="muted">Na faktúre sú dve IČO, preto som nastavil obchodný vzťah.</div>' : ''}</div>`; };
CH['lc-pdf'] = async el => { const f = el.files[0]; el.value = ''; if (!f) return; try { await lcFromPdf(f); } catch (e) { logErr('faktúra', e); toast('⚠️ PDF sa nepodarilo prečítať'); } };
function lcUpd() { const el = $('#lcres'); if (el) el.innerHTML = lcResHtml() }
function lcFromEl(el) {
  const k = el.dataset.lc, c = ui.lc;
  if (k.startsWith('p:')) { const [, i, f] = k.split(':'); if (c.partials[+i]) c.partials[+i][f] = el.value; }
  else c[k] = el.type === 'checkbox' ? el.checked : el.value;
  if (k === 'rateMode') { document.querySelectorAll('[data-lcshow]').forEach(x => { x.hidden = x.dataset.lcshow !== c.rateMode; }); }
  lcSaveDraft(); if (k === 'regime') return render(); lcUpd();
}
document.addEventListener('input', e => { if (e.target.dataset?.lc && e.target.type !== 'checkbox' && e.target.tagName !== 'SELECT') lcFromEl(e.target); });
document.addEventListener('change', e => { if (e.target.dataset?.lc) lcFromEl(e.target); });
Object.assign(A, {
  'lc-today': () => { ui.lc.end = ''; lcSaveDraft(); render(); },
  'lc-padd': () => { ui.lc.partials.push({ d: today(), a: '' }); lcSaveDraft(); render(); },
  'lc-pdel': el => { ui.lc.partials.splice(+el.dataset.i, 1); lcSaveDraft(); render(); },
  'lc-new': () => { ui.lcNote = null; ui.lc = lcBlank(); lcSaveDraft(); render(); },
  'lc-ecb': () => ecbRefresh(true),
  'lc-pdf-pick': () => $('#lcpdf').click(),
  'lc-trovy': () => {
    const c = ui.lc, r = lcCalc(c); if (r.err) return toast(r.err);
    const h = r.principal > 0 ? r.principal : r.P0;
    ui.tr = Object.assign(trBlank(), { title: c.title, value: String(r2(h)).replace('.', ','), obch: c.regime === 'obz', acts: [{ k: 'prev', n: 1 }, { k: 'pz', n: 1 }, { k: 'pod', n: 1 }] });
    trSaveDraft(); render(); document.getElementById('tr')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); toast('Trovy predvyplnené: prevzatie, predžalobná výzva a žaloba');
  },
  'lc-copy': async () => { const r = lcCalc(ui.lc); if (r.err) return toast(r.err); try { await navigator.clipboard.writeText(lcText(ui.lc, r)); toast('Výpočet skopírovaný do schránky'); } catch (e) { toast('Kopírovanie sa nepodarilo'); } },
  'lc-save': () => {
    const c = ui.lc; if (!(num(c.principal) > 0) || !c.due) return toast('Najprv zadaj dlh a splatnosť.');
    const rec = JSON.parse(JSON.stringify(c)); rec.end = ''; rec.title = (rec.title || '').trim() || `Dlh ${eur(num(c.principal))} / ${fmtDate(c.due)}`;
    const ex = c.id && S.claims.find(x => x.id === c.id);
    if (ex) Object.assign(ex, rec); else { rec.id = uid(); S.claims.push(rec); c.id = rec.id; c.title = rec.title; }
    lcSaveDraft(); save(); render(); toast('Prípad uložený – úroky sa v ňom prepočítavajú automaticky každý deň');
  },
  'lc-load': el => { const k = S.claims.find(x => x.id === el.dataset.id); if (!k) return; ui.lcNote = null; ui.lc = Object.assign(lcBlank(), JSON.parse(JSON.stringify(k))); lcSaveDraft(); render(); document.getElementById('lc')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'lc-del': async el => { if (!await ask('Zmazať tento uložený prípad?')) return; const id = el.dataset.id; S.claims = S.claims.filter(x => x.id !== id); if (ui.lc.id === id) ui.lc.id = ''; save(); render(); },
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
/* výpočtový základ = priemerná mzda za 1. polrok predchádzajúceho roka; trestné a priestupkové veci o 3 roky starší */
const TRVZ = { 2023: 1252, 2024: 1373, 2025: 1484, 2026: 1586, 2027: 1659 };
const trAutoVz = c => TRVZ[(+c.rok || new Date().getFullYear()) - (TRCRIM(c.kind) ? 3 : 0)];
/* súdny poplatok: položka 1 písm. a) zákona 71/1992 Zb. (6 %, min. 25 €, max. 25 000 €, obchodné 50 000 €); § 6 ods. 3 elektronicky; § 11c upomínacie konanie */
const TRFEE = { zal: 'Automaticky: žaloba (6 %)', el: 'Automaticky: žaloba podaná elektronicky', upo: 'Automaticky: upomínacie konanie (3 %)', man: 'Zadám sám' };
function trCourt(c, value) {
  if (!c.feeMode || c.feeMode === 'man' || TRK[c.kind][1] !== 'tab') return num(c.fee) || 0;
  let f = Math.min(c.obch ? 50000 : 25000, Math.max(25, Math.floor(value) * (c.feeMode === 'upo' ? .03 : .06)));
  if (c.feeMode === 'el') f -= Math.min(50, f / 2);
  return Math.floor(f * 2 + 1e-9) / 2;   // zaokrúhlenie nadol na celé euro alebo 50 centov (§ 7a)
}
const trBlank = () => ({ id: '', title: '', kind: 'tab', value: '', others: '', rok: String(new Date().getFullYear()), vz: '', vzTr: '', feeMode: 'zal', obch: false, acts: [{ k: 'prev', n: 1 }, { k: 'pod', n: 1 }], persons: 1, raise: '0', vat: false, vatRate: '23', travel: '0', travelCost: '', fee: '', other: '', success: '100' });
ui.tr = (() => { try {
  const d = JSON.parse(localStorage.getItem(TRKEY)) || null;
  if (d && !d.rok) { if (d.vz === '1586') d.vz = ''; if (d.vzTr === '1252') d.vzTr = ''; d.feeMode = 'man'; }   // rozpracovaný výpočet zo staršej verzie
  return Object.assign(trBlank(), d || {});
} catch (e) { return trBlank(); } })();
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
  const K = TRK[c.kind], crim = TRCRIM(c.kind), vz = num(crim ? c.vzTr : c.vz) || trAutoVz(c);
  if (!(vz > 0)) return { err: 'Pre tento rok výpočtový základ nepoznám – zadaj ho ručne (€).' };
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
  const court = trCourt(c, hs.reduce((a, b) => a + b, 0)), oth = num(c.other) || 0;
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
  <p class="muted small">Výpočtový základ sa doplní sám podľa roka, v ktorom sa robili úkony, a súdny poplatok sa vypočíta z hodnoty sporu. Tarifná odmena advokáta podľa vyhlášky č. 655/2004 Z. z. (znenie od 1. 1. 2024): základná sadzba × úkony právnej služby + paušálna náhrada výdavkov (1/100 výpočtového základu za úkon) + DPH.</p>
  <div class="lc-grid"><div class="lc-form"><div class="fgrid">
  <label class="fld"><span>Názov (nepovinné)</span><input data-tr="title" value="${esc(c.title)}" placeholder="napr. Žaloba o zaplatenie"></label>
  <label class="fld"><span>Druh veci</span><select data-tr="kind">${Object.entries(TRK).map(([k, v]) => `<option value="${k}" ${c.kind === k ? 'selected' : ''}>${esc(v[0])}</option>`).join('')}</select></label>
  <label class="fld half" ${isTab ? '' : 'hidden'} data-trshow="tab"><span>Tarifná hodnota v €</span><input type="text" inputmode="decimal" data-tr="value" value="${esc(c.value)}" placeholder="napr. 5 000"></label>
  <label class="fld half" ${isTab ? '' : 'hidden'} data-trshow="tab"><span>Spojené veci – ďalšie hodnoty (;)</span><input data-tr="others" value="${esc(c.others)}" placeholder="nepovinné"></label>
  <label class="fld half"><span>Rok úkonov</span><select data-tr="rok">${Object.keys(TRVZ).map(y => `<option ${String(c.rok) === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
  <label class="fld half" ${crim ? 'hidden' : ''} data-trshow="civ"><span>Výpočtový základ (€)</span><input type="text" inputmode="decimal" data-tr="vz" value="${esc(c.vz)}" placeholder="automaticky: ${TRCRIM(c.kind) ? '' : trAutoVz(c) || '?'}"></label>
  <label class="fld half" ${crim ? '' : 'hidden'} data-trshow="crim"><span>Výpočtový základ – trestné (€)</span><input type="text" inputmode="decimal" data-tr="vzTr" value="${esc(c.vzTr)}" placeholder="automaticky: ${TRCRIM(c.kind) ? trAutoVz(c) || '?' : ''}"></label>
  <label class="fld half"><span>Zvýšenie sadzby % (max. 50)</span><input type="text" inputmode="decimal" data-tr="raise" value="${esc(c.raise)}" title="Mimoriadne obťažné, časovo náročné úkony, cudzie právo alebo jazyk (§ 13 ods. 5)"></label>
  <label class="fld"><span>Úkony právnej služby</span><div id="tracts">${trActsHtml()}</div><button type="button" class="btn sm" data-act="tr-aadd" style="align-self:flex-start">＋ Pridať úkon</button></label>
  <label class="fld half"><span>Počet zastúpených osôb</span><input type="number" min="1" data-tr="persons" value="${esc(c.persons)}"></label>
  <label class="fld half"><span>Úspech v spore %</span><input type="text" inputmode="decimal" data-tr="success" value="${esc(c.success)}"></label>
  <label class="fld half"><span>Cesta mimo sídla (polhodiny)</span><input type="number" min="0" data-tr="travel" value="${esc(c.travel)}"></label>
  <label class="fld half"><span>Cestovné (€)</span><input type="text" inputmode="decimal" data-tr="travelCost" value="${esc(c.travelCost)}"></label>
  <label class="fld half" ${isTab ? '' : 'hidden'}><span>Súdny poplatok</span><select data-tr="feeMode">${Object.entries(TRFEE).map(([k, v]) => `<option value="${k}" ${(c.feeMode || 'man') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
  <label class="fld half" ${!isTab || (c.feeMode || 'man') === 'man' ? '' : 'hidden'}><span>Súdny poplatok (€)</span><input type="text" inputmode="decimal" data-tr="fee" value="${esc(c.fee)}"></label>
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
  if (k === 'rok' || k === 'feeMode') { trSaveDraft(); render(); return; }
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
  'tr-del': async el => { if (!await ask('Zmazať tento uložený výpočet?')) return; const id = el.dataset.id; S.tcases = S.tcases.filter(x => x.id !== id); if (ui.tr.id === id) ui.tr.id = ''; save(); render(); }
});


/* ====================== VÝVOJÁRSKY REŽIM (prihlásenie + nástroje) ======================
   Pozn.: ide o zámok v rozhraní (skrýva diagnostiku pred bežným používateľom). Nie je to serverová ochrana – kto vie otvoriť konzolu prehliadača, vie ho obísť. */
const DEVH = '6341e57c10d4f8393a71cfa22eb2f958b3893008f29272368c4a7b1fcacf8caf';
function sha256(str) {
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const b = new TextEncoder().encode(str), l = b.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n); m.set(b); m[l] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(n - 4, (l * 8) >>> 0); dv.setUint32(n - 8, Math.floor(l * 8 / 4294967296));
  let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]; const w = new Uint32Array(64), rr = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0; }
    let [a, bb, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) { const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25), ch = (e & f) ^ (~e & g), t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0, S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) >>> 0; hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = bb; bb = a; a = (t1 + t2) >>> 0; }
    h = [h[0] + a, h[1] + bb, h[2] + c, h[3] + d, h[4] + e, h[5] + f, h[6] + g, h[7] + hh].map(x => x >>> 0);
  }
  return h.map(x => x.toString(16).padStart(8, '0')).join('');
}
const DEVK = 'iustitia.dev', DEVF = 'iustitia.devflags', DEVL = 'iustitia.devlock';
const devRead = () => { try { return sessionStorage.getItem(DEVK) === '1' || localStorage.getItem(DEVK) === '1'; } catch (e) { return false; } };
let DEV = { on: devRead() };
let DEVFLAGS = (() => { try { return JSON.parse(localStorage.getItem(DEVF)) || {}; } catch (e) { return {}; } })();
const devSaveFlags = () => { try { localStorage.setItem(DEVF, JSON.stringify(DEVFLAGS)); } catch (e) { } };
const DEVAGE = () => { try { return JSON.parse(localStorage.getItem(DEVL)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } };

/* prepínače (FPS, obrysy, zachytávanie varovaní) */
let devFpsOn = false;
function devApply() {
  document.body.classList.toggle('dev', !!DEV.on);
  document.body.classList.toggle('dev-outline', !!(DEV.on && DEVFLAGS.outline));
  const want = !!(DEV.on && DEVFLAGS.fps), el = document.getElementById('devfps');
  if (want && !devFpsOn) {
    devFpsOn = true; let f = 0, t0 = performance.now(); const d = document.createElement('div'); d.id = 'devfps'; document.body.appendChild(d);
    const tick = now => { if (!devFpsOn) return; f++; if (now - t0 >= 500) { const fps = Math.round(f * 1000 / (now - t0)), mem = performance.memory ? ' · ' + Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : ''; d.textContent = fps + ' FPS' + mem + ' · DOM ' + document.getElementsByTagName('*').length; d.className = fps < 30 ? 'bad' : fps < 50 ? 'mid' : ''; f = 0; t0 = now; } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  } else if (!want && devFpsOn) { devFpsOn = false; el?.remove(); }
}
(() => { const w = console.warn; console.warn = function (...a) { try { if (DEV.on && DEVFLAGS.warn) logErr('varovanie', new Error(a.map(x => String(x)).join(' '))); } catch (e) { } return w.apply(this, a); }; })();
try { devApply(); } catch (e) { }

function devInfo() {
  const n = k => (S[k] || []).length, mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : '—';
  let ls = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls += k.length + (localStorage.getItem(k) || '').length; } } catch (e) { }
  return [
    ['Verzia aplikácie', APP_VERSION], ['Režim', (matchMedia('(display-mode: standalone)').matches || navigator.standalone) ? 'nainštalovaná appka (standalone)' : 'prehliadač'],
    ['Desktop (Electron)', window.IUSTITIA_DESKTOP || /Electron/.test(navigator.userAgent) ? 'áno' : 'nie'], ['Prehliadač', navigator.userAgent],
    ['Obrazovka', `${innerWidth}×${innerHeight} px · DPR ${devicePixelRatio} · ${matchMedia('(hover:none)').matches ? 'dotyk' : 'myš'}`],
    ['Online', navigator.onLine ? 'áno' : 'nie'], ['Stránka (route)', route], ['Téma', S.settings.theme],
    ['Záznamy', `úlohy ${n('tasks')} · udalosti ${n('events')} · hodiny ${n('lessons')} · kartičky ${n('cards')} · poznámky ${n('notes')} · predmety ${n('subjects')} · prípady ${n('claims')}/${n('tcases')} · dokumenty ${typeof docs !== 'undefined' ? docs.length : '—'}`],
    ['Veľkosť stavu (JSON)', fmtSize(JSON.stringify(S).length)], ['localStorage spolu', fmtSize(ls * 2)], ['JS pamäť', mem], ['DOM uzlov', document.getElementsByTagName('*').length],
    ['Synchronizácia', (() => { try { return `${SYNC.ok ? 'OK' : 'chyba/neaktívna'} · posledná ${SYNC.last ? new Date(SYNC.last).toLocaleTimeString('sk-SK') : '—'}`; } catch (e) { return '—'; } })()],
    ['Zachytené chyby', String(ERRS.length)], ['Sadzba ECB', ECB.at ? 'stiahnutá ' + new Date(ECB.at).toLocaleString('sk-SK') : 'vstavaná tabuľka']
  ];
}
function devReport() { return ['IUSTITIA – diagnostický report', new Date().toLocaleString('sk-SK'), '', ...devInfo().map(([k, v]) => `${k}: ${v}`), '', 'Chyby:', ...(ERRS.length ? ERRS.map(x => `[${x.t}] ${x.kind}: ${x.msg} ${x.where}`) : ['žiadne'])].join('\n'); }

function devLoginHtml() {
  const lk = DEVAGE(), left = Math.max(0, Math.ceil((lk.until - Date.now()) / 1000));
  return `<section class="card" id="devcard"><h2>🔒 Vývojárske nástroje</h2><p class="muted small">Diagnostika a nástroje pre vývojára sú zamknuté. Prihlás sa vývojárskym účtom.</p>
  <form data-form="dev-login" class="fgrid" autocomplete="off"><label class="fld half"><span>Používateľ</span><input name="u" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>
  <label class="fld half"><span>Heslo</span><input name="p" type="password" autocomplete="off" required></label>
  <label class="lc-chk fld"><span style="display:flex;gap:8px;align-items:center;text-transform:none;letter-spacing:0;font-weight:500;color:var(--muted);font-size:13px"><input type="checkbox" name="keep"> Zostať prihlásený na tomto zariadení</span></label>
  <div class="fld"><button class="btn primary" ${left ? 'disabled' : ''}>Prihlásiť sa</button></div></form><div id="devmsg" class="small" style="color:var(--bad)">${left ? 'Príliš veľa pokusov – skús znova o ' + left + ' s.' : ''}</div></section>`;
}
function devPanelHtml() {
  const info = devInfo().map(([k, v]) => `<div class="dv-r"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
  const flag = (k, t) => `<label class="dv-sw"><input type="checkbox" data-change="dev-flag" data-k="${k}" ${DEVFLAGS[k] ? 'checked' : ''}> ${t}</label>`;
  return `<section class="card" id="devcard"><div class="ch"><h2>🛠️ Vývojárske nástroje <span class="chip" style="--c:#22a06b">prihlásený</span></h2><button class="btn sm" data-act="dev-logout">Odhlásiť</button></div>
  <h3 class="dv-h">🩺 Diagnostika</h3><p class="muted small">Ak sa aplikácia zasekne, klikni na <b>↻ Obnoviť zobrazenie</b>. Zachytené chyby sa ukladajú sem.</p>
  <div class="row wrap" style="margin-bottom:10px"><button class="btn primary" data-act="refresh-ui">↻ Obnoviť zobrazenie</button><button class="btn" data-act="dev-copy">📋 Kopírovať report</button><button class="btn" data-act="errs-clear">Vymazať záznam</button></div>
  ${ERRS.length ? `<div class="small dv-log">${ERRS.map(x => `<div style="margin-bottom:8px"><b>${esc(x.t)}</b> · ${esc(x.kind)}<br>${esc(x.msg)}<br><span class="muted">${esc(x.where)}</span></div>`).join('')}</div>` : '<p class="small">✅ Žiadne zachytené chyby.</p>'}
  <h3 class="dv-h">ℹ️ Systémové informácie</h3><div class="dv-info">${info}</div>
  <h3 class="dv-h">⏱️ Výkon</h3><div class="row wrap"><button class="btn" data-act="dev-bench">Zmerať vykresľovanie stránok</button></div>
  <div class="dv-sw-row">${flag('fps', 'Ukazovateľ FPS a pamäte (overlay)')}${flag('outline', 'Obrysy prvkov (ladenie rozloženia)')}${flag('warn', 'Zapisovať aj varovania z konzoly do záznamu')}</div>
  <h3 class="dv-h">🗄️ Dáta a cache</h3><div class="row wrap"><button class="btn" data-act="dev-export">⬇️ Export stavu (JSON)</button><label class="btn" style="cursor:pointer">⬆️ Import stavu<input type="file" accept=".json,application/json" data-change="dev-import" hidden></label>
  <button class="btn" data-act="dev-seed" data-n="100">＋ 100 testovacích záznamov</button><button class="btn" data-act="dev-seed" data-n="500">＋ 500</button><button class="btn" data-act="dev-unseed">Odstrániť testovacie</button>
  <button class="btn" data-act="dev-forcesync">↻ Vynútiť plnú synchronizáciu</button><button class="btn" data-act="dev-ecb">↻ Sadzba ECB</button><button class="btn danger" data-act="dev-sw">Vymazať cache a service worker</button></div>
  <h3 class="dv-h">🚀 Vydanie aktualizácie</h3><div id="devpub">${devPubHtml(ui.pub)}</div>
  <h3 class="dv-h">⌨️ Konzola</h3><form data-form="dev-eval" class="dv-eval"><textarea name="c" rows="2" spellcheck="false" placeholder="JavaScript, napr.  S.tasks.length   alebo   ERRS"></textarea><button class="btn">Spustiť</button></form>
  <pre id="devout" class="dv-out"></pre></section>`;
}
function devSettingsHtml() { return DEV.on ? devPanelHtml() : devLoginHtml(); }

FORMS['dev-login'] = async f => {
  const v = Object.fromEntries(new FormData(f)), lk = DEVAGE(), msg = $('#devmsg');
  if (lk.until > Date.now()) return;
  const ok = sha256('iustitia-dev\n' + String(v.u || '').trim().toLowerCase() + '\n' + String(v.p || '')) === DEVH;
  if (!ok) { const n = (lk.n || 0) + 1, until = n >= 5 ? Date.now() + 60000 * Math.min(30, 2 ** (n - 5)) : 0; try { localStorage.setItem(DEVL, JSON.stringify({ n, until })); } catch (e) { } if (msg) msg.textContent = until ? 'Príliš veľa pokusov – zámok na ' + Math.round((until - Date.now()) / 60000) + ' min.' : 'Nesprávne prihlasovacie údaje.'; f.querySelector('[name=p]').value = ''; return; }
  try { localStorage.removeItem(DEVL); sessionStorage.setItem(DEVK, '1'); localStorage.setItem('iustitia.devu', String(v.u || '').trim()); if (v.keep) localStorage.setItem(DEVK, '1'); } catch (e) { }
  DEV.on = true; devApply(); devServerLogin(String(v.u || '').trim(), String(v.p || ''), !!v.keep); render(); toast('🛠️ Vývojársky režim odomknutý');
};
FORMS['dev-eval'] = async f => {
  const code = new FormData(f).get('c'), out = $('#devout'); if (!String(code).trim()) return;
  try { let r = (0, eval)(code); if (r && typeof r.then === 'function') r = await r; out.textContent = typeof r === 'string' ? r : (typeof r === 'undefined' ? 'undefined' : (() => { try { return JSON.stringify(r, null, 2); } catch (e) { return String(r); } })()); out.className = 'dv-out'; }
  catch (e) { out.textContent = '✖ ' + e.message; out.className = 'dv-out bad'; }
};
Object.assign(A, {
  'dev-logout': () => { DEV.on = false; try { sessionStorage.removeItem(DEVK); localStorage.removeItem(DEVK); sessionStorage.removeItem('iustitia.devtok'); localStorage.removeItem('iustitia.devtok'); } catch (e) { } devApply(); render(); toast('Odhlásený z vývojárskeho režimu'); },
  'dev-copy': async () => { try { await navigator.clipboard.writeText(devReport()); toast('Report skopírovaný'); } catch (e) { toast('Kopírovanie sa nepodarilo'); } },
  'dev-bench': async el => {
    const out = $('#devout') || (() => { return null; })(); const cur = route, res = [];
    for (const r of Object.keys(VIEWS)) { route = r; let t = performance.now(), n = 8; try { for (let i = 0; i < n; i++) { $('#main').innerHTML = VIEWS[r][2](); } } catch (e) { res.push([r, 'chyba: ' + e.message]); continue; } res.push([r, ((performance.now() - t) / n).toFixed(1) + ' ms', $('#main').getElementsByTagName('*').length + ' uzlov']); await new Promise(x => setTimeout(x, 0)); }
    route = cur; render(); const o = $('#devout'); if (o) { o.className = 'dv-out'; o.textContent = 'Čas na zostavenie stránky (8 opakovaní, priemer):\n' + res.map(x => x.join('  ·  ')).join('\n'); o.scrollIntoView({ block: 'nearest' }); }
  },
  'dev-export': () => { const b = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'iustitia-stav-' + today() + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); },
  'dev-seed': el => {
    const n = +el.dataset.n || 100, sid = i => S.subjects.length ? S.subjects[i % S.subjects.length].id : '';
    for (let i = 0; i < n; i++) {
      S.tasks.push({ id: 'dev_t' + uid() + i, text: 'Test úloha ' + (i + 1), date: addDays(today(), (i % 30) - 5), prio: 1 + (i % 3), subjectId: sid(i), done: i % 4 === 0, created: Date.now() });
      S.cards.push({ id: 'dev_c' + uid() + i, subjectId: sid(i), q: 'Testovacia otázka ' + (i + 1), a: 'Testovacia odpoveď ' + (i + 1), box: 1, due: '' });
      if (i % 3 === 0) S.notes.push({ id: 'dev_n' + uid() + i, title: 'Test poznámka ' + (i + 1), body: ('Lorem ipsum dolor sit amet. ').repeat(40), subjectId: sid(i), updated: Date.now() });
    }
    save(); render(); toast('Pridaných ' + n + ' testovacích záznamov');
  },
  'dev-unseed': () => { const k = x => !String(x.id).startsWith('dev_'); const b = S.tasks.length + S.cards.length + S.notes.length; S.tasks = S.tasks.filter(k); S.cards = S.cards.filter(k); S.notes = S.notes.filter(k); save(); render(); toast('Odstránených ' + (b - S.tasks.length - S.cards.length - S.notes.length) + ' testovacích záznamov'); },
  'dev-forcesync': () => { try { SYNC.forceFull = true; syncNow(true); toast('Spúšťam plnú synchronizáciu'); } catch (e) { toast('Synchronizácia nie je dostupná'); } },
  'dev-ecb': () => ecbRefresh(true),
  'dev-sw': async () => { try { const rs = await navigator.serviceWorker?.getRegistrations?.() || []; await Promise.all(rs.map(r => r.unregister())); const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); toast('Cache vymazaná (' + ks.length + ') a service worker odregistrovaný – načítam znova'); setTimeout(() => location.reload(), 900); } catch (e) { toast('Nepodarilo sa: ' + e.message); } }
});
Object.assign(CH, {
  'dev-flag': el => { DEVFLAGS[el.dataset.k] = el.checked; devSaveFlags(); devApply(); },
  'dev-import': async el => {
    const f = el.files[0]; el.value = ''; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!j || typeof j !== 'object' || !Array.isArray(j.tasks)) throw new Error('Súbor nevyzerá ako záloha Iustitia.'); if (!await ask('Nahradiť všetky aktuálne dáta dátami zo súboru? Odporúčame najprv urobiť export.')) return; S = Object.assign(blank(), j, { settings: Object.assign(blank().settings, j.settings) }); save(); render(); toast('Stav importovaný'); }
    catch (e) { toast('Import zlyhal: ' + e.message); }
  }
});


/* ---- vydanie aktualizácie jedným tlačidlom (build + nahratie na GitHub + aktualizácia tejto appky) ---- */
ui.pub = ui.pub || null;
const devTok = () => { try { return sessionStorage.getItem('iustitia.devtok') || localStorage.getItem('iustitia.devtok') || ''; } catch (e) { return ''; } };
const devHdr = () => ({ 'Content-Type': 'application/json', 'X-Dev-Token': devTok() });
async function devServerLogin(u, p, keep) {
  try { const r = await fetch('/api/dev/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ u, p }) }); if (!r.ok) return; const j = await r.json(); sessionStorage.setItem('iustitia.devtok', j.token); if (keep) localStorage.setItem('iustitia.devtok', j.token); if (route === 'nastavenia') devPubRefresh(); } catch (e) { }
}
function devPubHtml(st) {
  if (!st) return '<p class="muted small">Načítavam stav…</p>';
  if (st.err) return `<p class="muted small">${esc(st.err)}</p>`;
  if (!st.available) return `<p class="muted small">Nenašiel som projekt Iustitia (priečinok s <b>desktop\\build.js</b> a nainštalovanými balíkmi). Zadaj jeho cestu – uloží sa a už ju nebudeš musieť zadávať.</p>
  <div class="row"><input id="devproj" placeholder="napr. C:\\Users\\meno\\Documents\\test\\iustitia" style="flex:1"><button class="btn" data-act="dev-project">Použiť</button></div>`;
  const next = st.version ? st.version.replace(/(\d+)$/, m => +m + 1) : '?', log = (st.log || []).slice(-60).join('\n'), busy = st.running;
  const need = !st.authed;
  return `<div class="dv-rel"><div class="dv-relh"><div><b>Verzia ${esc(st.version)} → ${esc(next)}</b><div class="muted small">GitHub: ${esc(st.repo || '—')} · ${st.desktop ? 'po vydaní sa táto appka sama aktualizuje' : 'spustené zo zdrojov (bez automatickej aktualizácie tejto appky)'}</div></div>
  <button class="btn primary big" data-act="dev-publish" ${busy || !st.hasToken ? 'disabled' : ''}>${busy ? '⏳ Prebieha…' : '🚀 Vydať a aktualizovať'}</button></div>
  ${st.hasToken ? '' : '<p class="small" style="color:var(--bad);margin:8px 0 0">Chýba GitHub token – vlož ho do <b>desktop\\github-token.txt</b> (návod v NAVOD-aktualizacie.md).</p>'}
  <div class="fgrid" style="margin:10px 0 0"><label class="fld ${need ? 'half' : ''}"><span>Čo je nové (nepovinné – zobrazí sa v GitHub Release)</span><textarea id="devnotes" rows="2" placeholder="napr. Úroky z omeškania, nový dizajn…" ${busy ? 'disabled' : ''}></textarea></label>
  ${need ? `<label class="fld half"><span>Heslo vývojára (prihlásenie vypršalo)</span><input id="devpw" type="password" autocomplete="off" ${busy ? 'disabled' : ''}></label>` : ''}</div></div>
  ${st.phase ? `<p class="small" style="margin:8px 0 4px"><b>${esc(st.phase)}</b>${st.ok === true && !busy ? ' ✅' : ''}${st.ok === false ? ' ❌' : ''}${st.ok === true && !busy ? ' Nahraj priečinok <b>web</b> na GitHub Pages, ak chceš aktualizovať aj telefón.' : ''}</p>` : ''}
  ${log ? `<pre class="dv-out" id="devpublog">${esc(log)}</pre>` : ''}`;
}
async function devPubFetch() { try { const r = await fetch('/api/dev/publish/status', { headers: devHdr() }); return r.ok ? await r.json() : { err: 'Stav vydania nie je dostupný (' + r.status + ').' }; } catch (e) { return { err: 'Vydávanie funguje len pri spustení cez lokálny server (Spustit.bat alebo nainštalovaná appka v počítači).' }; } }
async function devPubLoad() {
  ui.pub = await devPubFetch(); devPubDraw();
  if (ui.pub?.running && !devPubLoad.t) devPubLoad.t = setInterval(async () => { if (route !== 'nastavenia' || !DEV.on) { clearInterval(devPubLoad.t); devPubLoad.t = 0; return; } await devPubRefresh(); if (!ui.pub?.running) { clearInterval(devPubLoad.t); devPubLoad.t = 0; } }, 1500);
}
async function devPubRefresh() { const s = await devPubFetch(); if (!s.err) { ui.pub = s; devPubDraw(); } }
function devPubDraw() {
  const el = $('#devpub'); if (!el) return;
  const n = $('#devnotes')?.value, pw = $('#devpw')?.value;
  el.innerHTML = devPubHtml(ui.pub); if (n && $('#devnotes')) $('#devnotes').value = n; if (pw && $('#devpw')) $('#devpw').value = pw;
  const l = $('#devpublog'); if (l) l.scrollTop = l.scrollHeight;
}
A['dev-publish'] = async () => {
  const pw = $('#devpw')?.value || '', notes = $('#devnotes')?.value || ''; let u = ''; try { u = localStorage.getItem('iustitia.devu') || ''; } catch (e) { }
  if (!devTok() && !pw) return toast('Zadaj heslo vývojára');
  try {
    const r = await fetch('/api/dev/publish', { method: 'POST', headers: devHdr(), body: JSON.stringify({ u, p: pw, notes }) }), j = await r.json().catch(() => ({}));
    if (!r.ok) { if (r.status === 403) { try { sessionStorage.removeItem('iustitia.devtok'); localStorage.removeItem('iustitia.devtok'); } catch (e) { } await devPubRefresh(); } return toast(j.error?.message || 'Vydanie sa nepodarilo spustiť'); }
    if (pw) devServerLogin(u, pw, false); toast('🚀 Vydanie spustené'); await devPubLoad();
  } catch (e) { toast('Vydanie sa nepodarilo spustiť: ' + e.message); }
};
A['dev-project'] = async () => {
  const dir = $('#devproj')?.value || ''; if (!dir.trim()) return;
  try { const r = await fetch('/api/dev/project', { method: 'POST', headers: devHdr(), body: JSON.stringify({ dir, u: localStorage.getItem('iustitia.devu') || '', p: '' }) }), j = await r.json().catch(() => ({})); if (!r.ok) return toast(j.error?.message || 'Priečinok sa nepodarilo uložiť'); toast('Priečinok projektu uložený'); await devPubLoad(); } catch (e) { toast('Nepodarilo sa: ' + e.message); }
};const renderPub0 = render;
render = function () { renderPub0(); if (route === 'nastavenia' && DEV.on && $('#devpub')) devPubLoad(); };

/* ====================== POZNÁMKY 2 – editor ako vo Worde ====================== */
const NFONTS = ['Calibri', 'Arial', 'Georgia', 'Times New Roman', 'Cambria', 'Segoe UI', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Garamond', 'Palatino Linotype', 'Book Antiqua', 'Courier New', 'Consolas', 'Comic Sans MS', 'Impact'];
const NSIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72];
const NPAGES = { A4: [210, 297], A5: [148, 210], A3: [297, 420], Letter: [216, 279], Legal: [216, 356] };
const NMARG = { normal: [25.4, 25.4, 25.4, 25.4], narrow: [12.7, 12.7, 12.7, 12.7], moderate: [25.4, 19.1, 25.4, 19.1], wide: [25.4, 50.8, 25.4, 50.8] };
const NMARGN = { normal: 'Normálne', narrow: 'Úzke', moderate: 'Stredné', wide: 'Široké' };
const MM = 3.7795;
const NCOLORS = ['#000000', '#434343', '#666666', '#999999', '#cccccc', '#ffffff', '#c0392b', '#e67e22', '#f1c40f', '#27ae60', '#16a085', '#2980b9', '#8e44ad', '#d35400', '#7f8c8d', '#e74c3c', '#f39c12', '#fff176', '#2ecc71', '#1abc9c', '#3498db', '#9b59b6', '#ff6f91', '#a1887f', '#fadbd8', '#fdebd0', '#fcf3cf', '#d5f5e3', '#d6eaf8', '#e8daef', '#1b2540', '#b08d3c'];
const NSYMS = '§ ¶ © ® ™ € £ $ ¥ ° ± × ÷ ≤ ≥ ≠ ≈ ∞ √ ∑ ∏ ∫ ∂ Δ π Ω α β γ δ ε λ μ σ φ ← → ↑ ↓ ↔ ⇒ ⇔ ✓ ✗ ★ ☆ • ‣ ◦ ▪ „ “ ” ‚ ‘ ’ « » – — … † ‡ ‰ ¼ ½ ¾ ² ³ ¹ ⁰ № ℹ ✉ ☎ ⚖ ⚠ ✂ ☑ ☐'.split(' ');
const NVK = 'iustitia.nview';
const NV = (() => { const d = { mode: innerWidth <= 820 ? 'web' : 'paper', zoom: 100, fitAuto: true, list: innerWidth >= 1700, marks: false, nav: false, focus: false, spell: true, auto: true }; try { return Object.assign(d, JSON.parse(localStorage.getItem(NVK)) || {}); } catch (e) { return d; } })();
const nvSave = () => { try { localStorage.setItem(NVK, JSON.stringify(NV)); } catch (e) { } };
const NE = () => document.getElementById('ned');
const pgOf = n => Object.assign({ size: 'A4', orient: 'p', margin: 'normal', cols: 1, hdr: '', ftr: '', pnum: false, wm: '' }, (n && n.pg) || {});
function pgPx(n) { const p = pgOf(n), [w, h] = NPAGES[p.size] || NPAGES.A4, [a, b] = p.orient === 'l' ? [h, w] : [w, h], m = (NMARG[p.margin] || NMARG.normal).map(x => x * MM); return { w: a * MM, h: b * MM, m, p }; }
const nWords = t => { t = (t || '').trim(); return t ? t.split(/\s+/).length : 0; };
let nUndoMark = 0;

/* ---- štýly textu (jediný zdroj pre editor, tlač aj export) ---- */
const NSTYLES = [
  ['normal', 'Normálny', 'p', ''], ['nospace', 'Bez medzier', 'p', 'st-nospace'], ['h1', 'Nadpis 1', 'h1', ''], ['h2', 'Nadpis 2', 'h2', ''], ['h3', 'Nadpis 3', 'h3', ''], ['h4', 'Nadpis 4', 'h4', ''],
  ['title', 'Názov', 'p', 'st-title'], ['sub', 'Podnadpis', 'p', 'st-sub'], ['quote', 'Citát', 'blockquote', ''], ['intense', 'Výrazný citát', 'blockquote', 'st-intense'], ['law', 'Zákon / paragraf', 'blockquote', 'st-law'], ['code', 'Kód', 'pre', '']
];
const nCss = s => `${s} p,${s} div{margin:0 0 .6em}${s} h1{font-size:20pt;margin:.8em 0 .3em;color:#1b2540}${s} h2{font-size:16pt;margin:.8em 0 .3em;color:#1b2540}${s} h3{font-size:13pt;margin:.7em 0 .25em}${s} h4{font-size:12pt;margin:.7em 0 .25em;font-style:italic}
${s} p.st-nospace{margin:0}${s} p.st-title{font-size:28pt;font-weight:700;line-height:1.1;margin:0 0 .2em;color:#1b2540;border-bottom:3px solid #b08d3c;padding-bottom:.15em}${s} p.st-sub{font-size:14pt;color:#666;margin:0 0 .8em;letter-spacing:.5px}
${s} blockquote{margin:.8em 0;padding:6px 14px;border-left:4px solid #b08d3c;background:#f7f1de;border-radius:0 8px 8px 0;color:#333}${s} blockquote.st-intense{border:0;border-top:2px solid #b08d3c;border-bottom:2px solid #b08d3c;border-radius:0;background:transparent;text-align:center;font-style:italic;color:#b08d3c;padding:12px 24px}
${s} blockquote.st-law{border-left:4px solid #1b2540;background:#eef0f7;font-family:Georgia,serif}${s} pre{font:10.5pt/1.5 Consolas,'Courier New',monospace;background:#f2f2f2;border-radius:8px;padding:10px 14px;white-space:pre-wrap;margin:.8em 0;color:#222}
${s} img{max-width:100%;height:auto}${s} table{border-collapse:collapse;margin:.6em 0;width:100%}${s} td,${s} th{border:1px solid #999;padding:6px 8px;vertical-align:top;min-width:40px}${s} th{background:#eceef4;font-weight:700}
${s} table.tb-grid td,${s} table.tb-grid th{border:1px solid #999}${s} table.tb-none td,${s} table.tb-none th{border-color:transparent}${s} table.tb-light td,${s} table.tb-light th{border:0;border-bottom:1px solid #ccd}${s} table.tb-band tr:nth-child(even) td{background:#f3f4f9}${s} table.tb-gold th{background:#b08d3c;color:#fff}${s} table.tb-gold td{border-color:#e6dcc0}
${s} ol ol{list-style-type:lower-alpha}${s} ol ol ol{list-style-type:lower-roman}${s} hr{border:0;border-top:2px solid #ccc;margin:1em 0}${s} .pgbrk{height:0;border-top:2px dashed #9aa;margin:18px 0;page-break-after:always;break-after:page}
${s} .tbox{border:1.5px solid #1b2540;border-radius:6px;padding:10px 14px;margin:.8em 0}${s} .dropcap::first-letter{float:left;font-size:3.4em;line-height:.85;padding:.06em .1em 0 0;font-weight:700;color:#b08d3c}
${s} .frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.85em;line-height:1.1;margin:0 .15em}${s} .frac>span:first-child{border-bottom:1px solid currentColor;padding:0 .2em}${s} .frac>span:last-child{padding:0 .2em}
${s} .sigline{margin-top:2.2em;display:inline-block;min-width:220px;border-top:1px solid #000;text-align:center;font-size:10pt;padding-top:2px}${s} .fnotes{margin-top:2em;border-top:1px solid #999;padding-top:.5em;font-size:10pt}${s} .fnotes p{margin:0 0 .25em}
${s} .toc{border:1px solid #d5d8e3;border-radius:8px;padding:10px 16px;margin:.8em 0;background:#fafbfd}${s} .toc b{display:block;margin-bottom:6px}${s} .toc div{padding:1px 0}${s} .cmt{background:rgba(255,213,79,.45);border-bottom:2px solid #f5b400}${s} sup.fnref{color:#2e6fdb;font-weight:700}
${s} a{color:#1a56c4}${s} input[type=checkbox]{width:15px;height:15px;vertical-align:middle;margin-right:6px}${s} svg.shape{vertical-align:middle;max-width:100%}`;
(() => { const st = document.createElement('style'); st.id = 'nstyle'; st.textContent = nCss('.sheet #ned') + '.sheet #ned .pgbrk::after{content:"Zlom strany";position:absolute;left:50%;transform:translate(-50%,-50%);background:#fff;color:#7a8;font:10px sans-serif;padding:0 8px}.sheet #ned .pgbrk{position:relative}'; document.head.append(st); })();

/* ---- pomocné funkcie na výber a bloky ---- */
const NBLK = 'p,div,h1,h2,h3,h4,h5,h6,li,blockquote,pre,td,th';
function normRoot() {
  const e = NE(); if (!e) return;
  let run = [];
  const flush = () => { if (!run.length) return; if (run.every(x => x.nodeType === 3 && !x.nodeValue.trim())) { run = []; return; } const p = document.createElement('p'); run[0].before(p); run.forEach(x => p.appendChild(x)); run = []; };
  [...e.childNodes].forEach(c => { const blk = c.nodeType === 1 && /^(P|DIV|H[1-6]|UL|OL|BLOCKQUOTE|PRE|TABLE|HR|FIGURE|SECTION|ASIDE)$/.test(c.tagName); if (blk) flush(); else run.push(c); });
  flush();
}
function selBlocks() {
  const e = NE(); if (!e) return [];
  const get = () => { const r = (nRange && e.contains(nRange.commonAncestorContainer)) ? nRange : null; if (!r) return []; return [...e.querySelectorAll(NBLK)].filter(b => r.intersectsNode(b) && !b.querySelector(NBLK) && !b.closest('.fnotes,.toc,.pgbrk')); };
  let l = get(); if (!l.length) { normRoot(); l = get(); } return l;
}
const nAnchor = () => { const s = getSelection(); return s && s.anchorNode ? (s.anchorNode.nodeType === 3 ? s.anchorNode.parentElement : s.anchorNode) : null; };
function nRestore() { const e = NE(); if (!e) return false; e.focus(); if (nRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(nRange); } return true; }
function nDo(cmd, val, css) { if (!nRestore()) return; try { document.execCommand('styleWithCSS', false, !!css); document.execCommand(cmd, false, val ?? null); } catch (e) { } nAfter(); }
function nAfter() { const s = getSelection(); if (s.rangeCount && NE() && NE().contains(s.anchorNode)) nRange = s.getRangeAt(0).cloneRange(); noteSoon(); updRibbon(); }
function nIns(html) { if (!nRestore()) return; document.execCommand('insertHTML', false, html); nAfter(); }
function nBlocksDo(fn) { nRestore(); selBlocks().forEach(fn); nAfter(); }
function nTextNodes(range) {
  const out = [], root = range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentNode : range.commonAncestorContainer;
  if (range.commonAncestorContainer.nodeType === 3) return [range.commonAncestorContainer];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (range.intersectsNode(n)) out.push(n); return out;
}

/* ---- zoznam poznámok ---- */
const NTPL = {
  blank: ['Prázdna poznámka', ''],
  lecture: ['Zápis z prednášky', '<p class="st-title">Názov prednášky</p><p class="st-sub">Predmet · dátum · vyučujúci</p><h2>Kľúčové pojmy</h2><ul><li><br></li></ul><h2>Obsah prednášky</h2><p><br></p><h2>Otázky a nejasnosti</h2><ul><li><br></li></ul><h2>Zhrnutie</h2><p><br></p>'],
  case: ['Rozbor prípadu', '<p class="st-title">Rozbor prípadu</p><h2>1. Skutkový stav</h2><p><br></p><h2>2. Právna otázka</h2><p><br></p><h2>3. Relevantné normy</h2><blockquote class="st-law">§ … zákona č. …/… Z. z.: „…“</blockquote><h2>4. Právna argumentácia</h2><p><br></p><h2>5. Záver</h2><p><br></p>'],
  filing: ['Podanie (hlavička)', '<p>Okresný súd …<br>Adresa súdu</p><p style="text-align:right">V …, dňa …</p><table class="tb-none"><tbody><tr><td><b>Žalobca:</b><br>Meno a priezvisko, dátum narodenia, adresa</td><td><b>Žalovaný:</b><br>Meno a priezvisko, dátum narodenia, adresa</td></tr></tbody></table><p><b>Vo veci:</b> …<br><b>Hodnota sporu:</b> … €</p><h2 style="text-align:center">Žaloba o …</h2><p><br></p><p style="text-align:right"><span class="sigline">podpis</span></p>'],
  contract: ['Zmluva (kostra)', '<p class="st-title" style="text-align:center;font-size:22pt">Zmluva o …</p><p style="text-align:center">uzavretá podľa § … zákona č. …/… Z. z.</p><h3 style="text-align:center">Článok I – Zmluvné strany</h3><p><br></p><h3 style="text-align:center">Článok II – Predmet zmluvy</h3><p><br></p><h3 style="text-align:center">Článok III – Práva a povinnosti</h3><p><br></p><h3 style="text-align:center">Článok IV – Záverečné ustanovenia</h3><p><br></p><table class="tb-none"><tbody><tr><td><span class="sigline">za prvú zmluvnú stranu</span></td><td style="text-align:right"><span class="sigline">za druhú zmluvnú stranu</span></td></tr></tbody></table>'],
  todo: ['Zoznam úloh', '<p class="st-title">Zoznam úloh</p><ul style="list-style:none;padding-left:4px"><li><input type="checkbox">&nbsp;</li><li><input type="checkbox">&nbsp;</li><li><input type="checkbox">&nbsp;</li></ul>']
};
function noteListHtml() {
  const q = norm(ui.noteQ), sf = ui.noteSubj || '', sort = ui.noteSort || 'upd';
  const l = S.notes.filter(n => (!sf || (sf === 'none' ? !n.subjectId : n.subjectId === sf)) && (!q || norm(n.title + ' ' + n.body).includes(q)));
  l.sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (sort === 'title' ? (a.title || '').localeCompare(b.title || '', 'sk') : sort === 'new' ? (b.created || b.updated) - (a.created || a.updated) : b.updated - a.updated));
  return l.length ? l.map(n => { const s = subj(n.subjectId), t = (n.body || '').trim().replace(/\s+/g, ' '); return `<div class="ncard ${n.id === ui.noteSel ? 'on' : ''}" data-act="note-sel" data-id="${n.id}"><div class="nc-t">${n.pin ? '<span class="nc-pin">📌</span>' : ''}${esc(n.title || 'Bez názvu')}</div><div class="nc-s">${t ? esc(t.slice(0, 120)) : '<i>Prázdna poznámka</i>'}</div><div class="nc-m"><span class="nc-dot" style="background:${s ? s.color : 'var(--line)'}"></span><span>${esc(s ? s.name : 'bez predmetu')}</span><span>·</span><span>${fmtShort(ymd(new Date(n.updated)))}</span><span>·</span><span>${nWords(n.body)} slov</span></div></div>`; }).join('')
    : `<div class="empty small">${q || sf ? 'Nič sa nenašlo.' : 'Zatiaľ žiadne poznámky.'}</div>`;
}
const statText = n => { const w = nWords(n.body), pg = pgPx(n), e = NE(), h = e ? e.scrollHeight : 0, pages = Math.max(1, Math.ceil(h / Math.max(300, pg.h - pg.m[0] - pg.m[2]))); return `${w} ${pl(w, ['slovo', 'slová', 'slov'])} · ${(n.body || '').length} znakov · ${pages} ${pl(pages, ['strana', 'strany', 'strán'])}`; };

/* ---- stránka Poznámky ---- */
function vNotes() {
  const n = curNote();
  if (!n && S.notes.length && innerWidth > 820 && !ui.noteNone) { ui.noteSel = S.notes.slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.updated - a.updated)[0].id; return vNotes(); }
  const cur = curNote();
  const side = `<section class="card nside"><div class="nsh">${cur ? '<div class="row nsact"><button class="btn sm primary" data-act="note-add">＋ Nová</button><button class="btn sm" data-act="pop" data-p="tpl">📋 Šablóny</button></div>' : ''}<input type="search" placeholder="🔍 Hľadať v poznámkach" value="${esc(ui.noteQ || '')}" data-input="noteQ"><div class="row"><select data-change="note-filter" title="Predmet"><option value="">Všetky predmety</option>${S.subjects.map(s => `<option value="${s.id}" ${ui.noteSubj === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}<option value="none" ${ui.noteSubj === 'none' ? 'selected' : ''}>Bez predmetu</option></select><select data-change="note-sort" title="Zoradiť"><option value="upd" ${ui.noteSort !== 'title' && ui.noteSort !== 'new' ? 'selected' : ''}>Naposledy upravené</option><option value="new" ${ui.noteSort === 'new' ? 'selected' : ''}>Najnovšie</option><option value="title" ${ui.noteSort === 'title' ? 'selected' : ''}>Podľa názvu</option></select></div></div><div id="nlist" class="nlist">${noteListHtml()}</div></section>`;
  return `<header class="page-h"><div><p class="eyebrow">Zápisky</p><h1>Poznámky</h1></div><div class="row"><button class="btn" data-act="pop" data-p="tpl">📋 Šablóny</button><button class="btn primary" data-act="note-add">＋ Nová poznámka</button></div></header>
  <input type="file" id="noteimg" hidden accept="image/*" data-change="note-img"><input type="file" id="noteopen" hidden accept=".docx,.txt,.html,.htm,.md" data-change="note-open">
  <div class="nwrap ${cur ? 'edit' : ''} ${NV.focus ? 'focus' : ''} ${cur && !NV.list ? 'nolist' : ''}">${side}${cur ? editorHtml(cur) : `<section class="card nempty"><div class="empty"><b>📝</b>Vyber poznámku zo zoznamu alebo vytvor novú.<div class="row" style="justify-content:center;margin-top:16px;flex-wrap:wrap"><button class="btn primary" data-act="note-add">＋ Prázdna poznámka</button><button class="btn" data-act="pop" data-p="tpl">📋 Zo šablóny</button><button class="btn" data-act="nr" data-c="import">⬆ Importovať Word</button></div></div></section>`}</div>`;
}
function editorHtml(n) {
  return `<section class="card nedcard"><div class="ntitle"><button class="icon nlistb" data-act="nr" data-c="list" title="Zoznam poznámok">☰</button><button class="icon nback" data-act="note-back" title="Späť na zoznam">←</button><input class="nt" placeholder="Názov poznámky" value="${esc(n.title)}" data-input="note-title">
  <select class="nsubj" data-input="note-subj" title="Predmet">${subjOpts().map(([v, l]) => `<option value="${v}" ${n.subjectId === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
  <span class="nsave" id="nsave" title="Ukladá sa automaticky">✓ Uložené</span><button class="icon ${n.pin ? 'on' : ''}" data-act="note-pin" title="${n.pin ? 'Odopnúť' : 'Pripnúť navrch'}">📌</button><button class="icon" data-act="nr" data-c="focus" title="Režim sústredenia">⛶</button><button class="icon" data-act="note-del" title="Zmazať">🗑</button></div>
  ${ribbonHtml()}<div id="nfind" class="nfind" hidden></div>
  <div class="ncols ${NV.nav ? 'withnav' : ''}"><aside class="nnav" id="nnav" ${NV.nav ? '' : 'hidden'}></aside><div id="ncanvas" class="ncanvas"><div id="nzoomwrap"><div class="sheet" id="nsheet"><div class="phdr" id="nhdr"></div><div id="ned" class="ned" contenteditable="true" spellcheck="true" lang="sk" data-ph="Sem píš… ( „ # “ + medzera = nadpis, „ - “ + medzera = odrážky, Ctrl+F = hľadať )">${noteHtml(n)}</div><div class="pftr" id="nftr"></div></div></div></div></div>
  <div class="nstatus"><span id="nstat">${statText(n)}</span><span class="nst-sp"></span><button class="nst-b ${NV.mode === 'paper' ? 'on' : ''}" data-act="nr" data-c="mode" data-v="paper" title="Rozloženie strany">📄</button><button class="nst-b ${NV.mode === 'web' ? 'on' : ''}" data-act="nr" data-c="mode" data-v="web" title="Plynulé zobrazenie">🌐</button><button class="nst-b ${NV.mode === 'read' ? 'on' : ''}" data-act="nr" data-c="mode" data-v="read" title="Režim čítania">📖</button>
  <button class="nst-b" data-act="nr" data-c="zoom" data-v="-10" title="Oddialiť">−</button><input type="range" id="nzoom" min="50" max="200" step="10" value="${NV.zoom}" data-input="nzoom" title="Priblíženie"><button class="nst-b" data-act="nr" data-c="zoom" data-v="10" title="Priblížiť">＋</button><button class="nst-z" id="nzoomv" data-act="nr" data-c="zoom" data-v="100" title="100 %">${NV.zoom} %</button></div></section>`;
}

/* ---- stuha (ribbon) ---- */
const rbt = (c, ic, lb, tip, v = '') => `<button type="button" class="rb" data-act="nr" data-c="${c}" ${v !== '' ? `data-v="${esc(v)}"` : ''} title="${esc(tip || lb)}"><span class="ri">${ic}</span><span class="rl">${lb}</span></button>`;
const rbs = (c, ic, tip, v = '') => `<button type="button" class="rs" data-act="nr" data-c="${c}" ${v !== '' ? `data-v="${esc(v)}"` : ''} title="${esc(tip)}">${ic}</button>`;
const rbp = (p, ic, lb, tip) => `<button type="button" class="rb" data-act="pop" data-p="${p}" title="${esc(tip || lb)}"><span class="ri">${ic}</span><span class="rl">${lb} ▾</span></button>`;
const rsp = (p, ic, tip) => `<button type="button" class="rs" data-act="pop" data-p="${p}" title="${esc(tip)}">${ic}</button>`;
const rg = (label, inner) => `<div class="rg"><div class="rgb">${inner}</div><div class="rgl">${label}</div></div>`;
const nLast = { fore: '#c0392b', back: '#fff176' };
const colorBtn = (k, t) => `<span class="rsplit"><button type="button" class="rs" data-act="nr" data-c="${k}" data-v="last" title="${t}">${k === 'fore' ? '<b>A</b>' : '🖍'}<i class="cbar" id="cbar-${k}" style="background:${nLast[k]}"></i></button><button type="button" class="rs arrow" data-act="pop" data-p="${k}" title="${t} – ďalšie farby">▾</button></span>`;
const RTABS = [['home', 'Domov'], ['insert', 'Vložiť'], ['layout', 'Rozloženie'], ['view', 'Zobrazenie'], ['review', 'Kontrola']];
ui.rib = ui.rib || 'home';
function ribHome() {
  return rg('Schránka', `${rbp('paste', '📋', 'Prilepiť', 'Prilepiť (Ctrl+V)')}<div class="rcol">${rbs('cut', '✂', 'Vystrihnúť (Ctrl+X)')}${rbs('copy', '⧉', 'Kopírovať (Ctrl+C)')}${rbs('painter', '🖌', 'Kopírovať formát')}</div>`)
    + rg('Písmo', `<div class="rrow"><select class="rsel" id="rfont" data-change="nr-font" title="Písmo">${NFONTS.map(f => `<option style="font-family:${f}">${f}</option>`).join('')}</select><input class="rsz" id="rsize" list="nsizes" value="12" data-change="nr-size" inputmode="numeric" title="Veľkosť písma"><datalist id="nsizes">${NSIZES.map(s => `<option value="${s}">`).join('')}</datalist>${rbs('sizeUp', 'A<sup>+</sup>', 'Zväčšiť písmo (Ctrl+Shift+>)')}${rbs('sizeDown', 'A<sup>−</sup>', 'Zmenšiť písmo (Ctrl+Shift+<)')}${rsp('case', 'Aa', 'Zmeniť veľkosť písmen')}${rbs('removeFormat', 'Tₓ', 'Vymazať formátovanie')}</div>
    <div class="rrow">${rbs('bold', '<b>B</b>', 'Tučné (Ctrl+B)')}${rbs('italic', '<i>I</i>', 'Kurzíva (Ctrl+I)')}${rbs('underline', '<u>U</u>', 'Podčiarknuté (Ctrl+U)')}${rbs('strikeThrough', '<s>S</s>', 'Preškrtnuté')}${rbs('subscript', 'x₂', 'Dolný index (Ctrl+=)')}${rbs('superscript', 'x²', 'Horný index (Ctrl+Shift+=)')}${colorBtn('back', 'Zvýraznenie textu')}${colorBtn('fore', 'Farba písma')}</div>`)
    + rg('Odsek', `<div class="rrow"><span class="rsplit">${rbs('insertUnorderedList', '• ≡', 'Odrážky (Ctrl+Shift+L)')}${rsp('ulstyle', '▾', 'Štýl odrážok').replace('class="rs"', 'class="rs arrow"')}</span><span class="rsplit">${rbs('insertOrderedList', '1. ≡', 'Číslovanie')}${rsp('olstyle', '▾', 'Štýl číslovania').replace('class="rs"', 'class="rs arrow"')}</span>${rbs('checklist', '☑', 'Zoznam úloh')}${rbs('outdent', '⇤', 'Zmenšiť odsadenie (Shift+Tab)')}${rbs('indent', '⇥', 'Zväčšiť odsadenie (Tab)')}${rbs('marks', '¶', 'Zobraziť/skryť znaky odseku (Ctrl+Shift+8)')}</div>
    <div class="rrow">${rbs('justifyLeft', '⯇', 'Zarovnať vľavo (Ctrl+L)')}${rbs('justifyCenter', '≡', 'Na stred (Ctrl+E)')}${rbs('justifyRight', '⯈', 'Zarovnať vpravo (Ctrl+R)')}${rbs('justifyFull', '☰', 'Do bloku (Ctrl+J)')}${rsp('linesp', '↕', 'Riadkovanie a medzery v odseku')}${rsp('shade', '▧', 'Tieňovanie odseku')}${rsp('pborder', '▢', 'Orámovanie odseku')}</div>`)
    + rg('Štýly', `<div class="rstyles">${['normal', 'h1', 'h2', 'h3', 'title'].map(id => NSTYLES.find(x => x[0] === id)).map(s => `<button type="button" class="rstyle" data-act="nr" data-c="style" data-v="${s[0]}" title="${s[1]}"><span class="${s[3]}" style="${s[2] === 'h1' ? 'font:700 15px var(--serif)' : s[2] === 'h2' ? 'font:700 13px var(--serif)' : s[2] === 'h3' ? 'font:700 12px var(--serif)' : s[3] === 'st-title' ? 'font:700 15px var(--serif);color:var(--navy)' : s[2] === 'blockquote' ? 'font-style:italic' : ''}">Aa</span><small>${s[1]}</small></button>`).join('')}${rsp('styles', '▾', 'Všetky štýly').replace('class="rs"', 'class="rs arrow tall"')}</div>`)
    + rg('Úpravy', `<div class="rrow">${rbs('find', '🔍', 'Nájsť (Ctrl+F)')}${rbs('replace', '⇄', 'Nahradiť (Ctrl+H)')}${rbs('selectAll', '▣', 'Vybrať všetko (Ctrl+A)')}</div>`);
}
function ribInsert() {
  return rg('Stránka', `${rbt('pgbrk', '⤓', 'Zlom strany', 'Zlom strany (Ctrl+Enter)')}${rbt('hr', '―', 'Čiara', 'Vodorovná čiara')}`)
    + rg('Tabuľky', rbp('tablepick', '▦', 'Tabuľka'))
    + rg('Ilustrácie', `${rbp('imgpop', '🖼', 'Obrázok', 'Obrázok (aj Ctrl+V)')}${rbp('shapes', '◇', 'Tvary')}`)
    + rg('Odkazy', `${rbt('link', '🔗', 'Odkaz', 'Odkaz (Ctrl+K)')}${rbt('footnote', '¹', 'Poznámka', 'Poznámka pod čiarou')}${rbp('tocpop', '☰', 'Obsah')}${rbt('comment', '💬', 'Komentár')}`)
    + rg('Strana', `${rbp('hfpop', '⏶', 'Hlavička a päta')}${rbp('textpop', '▭', 'Text')}`)
    + rg('Znaky', `${rbp('sympop', 'Ω', 'Symbol')}${rbp('blocks', '⚖', 'Právne bloky')}`);
}
function ribLayout() {
  const pg = pgOf(curNote());
  return rg('Nastavenie strany', `${rbp('margins', '⬚', 'Okraje', 'Okraje: ' + NMARGN[pg.margin])}${rbp('orient', '⟳', pg.orient === 'l' ? 'Na šírku' : 'Na výšku', 'Orientácia')}${rbp('psize', '▯', pg.size, 'Veľkosť papiera')}${rbp('cols', '⫴', pg.cols + ' stĺp.', 'Stĺpce')}`)
    + rg('Odsek', `<div class="rcol2"><label class="rnum">Odsadenie vľavo<input type="number" step="0.5" min="0" max="20" placeholder="cm" data-change="nr-indl"></label><label class="rnum">Odsadenie vpravo<input type="number" step="0.5" min="0" max="20" placeholder="cm" data-change="nr-indr"></label></div><div class="rcol2"><label class="rnum">Medzera pred<input type="number" step="2" min="0" max="120" placeholder="pt" data-change="nr-spb"></label><label class="rnum">Medzera po<input type="number" step="2" min="0" max="120" placeholder="pt" data-change="nr-spa"></label></div><div class="rcol2"><label class="rnum">Prvý riadok<input type="number" step="0.25" min="0" max="10" placeholder="cm" data-change="nr-ind1"></label></div>`)
    + rg('Pozadie stránky', `${rbt('watermark', '💧', 'Vodoznak')}${rbt('pgbrk', '⤓', 'Zlom strany')}`);
}
function ribView() {
  return rg('Zobrazenie', `${rbt('mode', '📄', 'Rozloženie', 'Rozloženie strany', 'paper')}${rbt('mode', '🌐', 'Plynulé', 'Plynulé zobrazenie', 'web')}${rbt('mode', '📖', 'Čítanie', 'Režim čítania (bez úprav)', 'read')}`)
    + rg('Zobraziť', `${rbt('nav', '🧭', 'Navigácia', 'Navigačný panel (nadpisy a komentáre)')}${rbt('marks', '¶', 'Znaky odseku')}${rbt('focus', '⛶', 'Sústredenie', 'Skryť zoznam poznámok')}`)
    + rg('Priblíženie', `${rbt('zoom', '＋', 'Priblížiť', '', '10')}${rbt('zoom', '1×', '100 %', '', '100')}${rbt('zoom', '−', 'Oddialiť', '', '-10')}${rbt('fit', '↔', 'Na šírku', 'Prispôsobiť šírke okna')}`);
}
function ribReview() {
  return rg('Kontrola', `${rbt('spell', 'ABC✓', 'Pravopis', 'Zapnúť/vypnúť kontrolu pravopisu')}${rbt('words', '123', 'Počet slov')}${rbt('speak', '🔊', 'Čítať nahlas', 'Prečíta označený text (alebo celú poznámku)')}`)
    + rg('Komentáre', `${rbt('comment', '💬', 'Nový komentár')}${rbt('cmtdel', '🗑', 'Zmazať komentár')}`)
    + rg('Úpravy', `${rbt('auto', '✨', 'Autoopravy', 'Automatické opravy (úvodzovky, pomlčky, zoznamy…)')}${rbp('versions', '🕘', 'História verzií')}`);
}
function ribTable() {
  return rg('Riadky a stĺpce', `${rbt('t_rowup', '⬆▭', 'Riadok nad')}${rbt('t_rowdn', '⬇▭', 'Riadok pod')}${rbt('t_colL', '⬅▯', 'Stĺpec vľavo')}${rbt('t_colR', '➡▯', 'Stĺpec vpravo')}${rbp('tdel', '✕', 'Odstrániť')}`)
    + rg('Zlúčiť', `${rbt('t_mergeR', '⇥▭', 'Zlúčiť doprava')}${rbt('t_mergeD', '⇩▭', 'Zlúčiť nadol')}${rbt('t_split', '⫼', 'Rozdeliť bunku')}`)
    + rg('Štýl tabuľky', `${rbp('tstyle', '▦', 'Štýl')}${rbp('tshade', '▧', 'Tieňovanie bunky')}${rbt('t_header', 'H', 'Hlavičkový riadok')}${rbp('tborder', '▢', 'Orámovanie')}`)
    + rg('Zarovnanie', `<div class="rrow">${rbs('t_alL', '⯇', 'Text vľavo v bunke')}${rbs('t_alC', '≡', 'Text na stred')}${rbs('t_alR', '⯈', 'Text vpravo')}</div><div class="rrow">${rbs('t_vT', '⤒', 'Hore')}${rbs('t_vM', '↕', 'Do stredu')}${rbs('t_vB', '⤓', 'Dole')}</div>`)
    + rg('Veľkosť', `${rbt('t_w100', '↔', 'Na celú šírku')}${rbt('t_wauto', '⇔', 'Podľa obsahu')}${rbt('t_equal', '▥', 'Rovnaké stĺpce')}`);
}
function ribImg() {
  return rg('Veľkosť', `${rbt('i_w', '25%', '25 %', '', '25')}${rbt('i_w', '50%', '50 %', '', '50')}${rbt('i_w', '75%', '75 %', '', '75')}${rbt('i_w', '100%', '100 %', '', '100')}${rbt('i_w0', '⤢', 'Pôvodná')}`)
    + rg('Zarovnanie a obtekanie', `${rbt('i_al', '⯇', 'Vľavo', '', 'left')}${rbt('i_al', '≡', 'Na stred', '', 'center')}${rbt('i_al', '⯈', 'Vpravo', '', 'right')}${rbt('i_wrap', '◧', 'Obtekať vľavo', '', 'left')}${rbt('i_wrap', '◨', 'Obtekať vpravo', '', 'right')}`)
    + rg('Štýl', `${rbt('i_border', '▢', 'Rámik')}${rbt('i_round', '◯', 'Zaoblenie')}${rbt('i_shadow', '◐', 'Tieň')}${rbt('i_rot', '⟳', 'Otočiť 90°')}`)
    + rg('Úpravy', `${rbt('i_alt', '🏷', 'Popis (alt)')}${rbt('i_cap', '✎', 'Titulok')}${rbt('i_del', '🗑', 'Odstrániť')}`);
}
function ribbonHtml() { return `<div class="nrib" id="nrib">${ribInner()}</div>`; }
function ribInner() {
  const ctx = []; if (NCTX.tbl) ctx.push(['tbl', 'Tabuľka']); if (NCTX.img) ctx.push(['img', 'Obrázok']);
  const tabs = RTABS.concat(ctx), cur = tabs.some(t => t[0] === ui.rib) ? ui.rib : 'home', pan = { home: ribHome, insert: ribInsert, layout: ribLayout, view: ribView, review: ribReview, tbl: ribTable, img: ribImg }[cur];
  return `<div class="rtabs"><button type="button" class="rtab file" data-act="pop" data-p="file">Súbor</button>${tabs.map(t => `<button type="button" class="rtab ${t[0] === cur ? 'on' : ''} ${ctx.some(c => c[0] === t[0]) ? 'ctx' : ''}" data-act="nr" data-c="tab" data-v="${t[0]}">${t[1]}</button>`).join('')}<button type="button" class="rtab rcolbtn" data-act="nr" data-c="rcol" title="Zbaliť / rozbaliť stuhu">${NV.rcol ? '⌄' : '⌃'}</button></div><div class="rpanel" ${NV.rcol ? 'hidden' : ''}>${pan()}</div>`;
}
const NCTX = { tbl: false, img: false };
function drawRibbon() { const r = $('#nrib'); if (r) { r.innerHTML = ribInner(); updRibbon(); } }
const nSel = () => { const s = getSelection(), e = NE(); return s.rangeCount && e && e.contains(s.anchorNode) ? s : null; };
function updRibbon() {
  const e = NE(); if (!e) return; const s = nSel(); if (!s && !NCTX.img) return;
  const a = nAnchor(), q = c => { try { return document.queryCommandState(c); } catch (x) { return false; } };
  const tbl = !!(a && a.closest('td,th') && e.contains(a)), img = !!(NCTX.imgEl && e.contains(NCTX.imgEl));
  if (tbl !== NCTX.tbl || img !== NCTX.img) { NCTX.tbl = tbl; NCTX.img = img; drawRibbon(); return; }
  document.querySelectorAll('.nrib .rs[data-c]').forEach(b => { const c = b.dataset.c; if (['bold', 'italic', 'underline', 'strikeThrough', 'subscript', 'superscript', 'insertUnorderedList', 'insertOrderedList', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'].includes(c)) b.classList.toggle('on', q(c)); if (c === 'marks') b.classList.toggle('on', NV.marks); });
  if (!a) return; const cs = getComputedStyle(a), fam = (cs.fontFamily.split(',')[0] || '').replace(/["']/g, '').trim(), f = $('#rfont'), sz = $('#rsize');
  if (f && document.activeElement !== f) { if (![...f.options].some(o => o.value === fam)) { const o = document.createElement('option'); o.value = o.textContent = fam; f.append(o); } f.value = fam; }
  if (sz && document.activeElement !== sz) sz.value = Math.round(parseFloat(cs.fontSize) * 0.75 * 2) / 2;
  const blk = a.closest('p,h1,h2,h3,h4,blockquote,pre'); document.querySelectorAll('.rstyle').forEach(b => { const st = NSTYLES.find(x => x[0] === b.dataset.v); b.classList.toggle('on', !!(blk && st && blk.tagName.toLowerCase() === st[2] && (blk.className.match(/st-\w+/)?.[0] || '') === st[3])); });
  const cbf = $('#cbar-fore'); if (cbf) cbf.style.background = nLast.fore; const cbb = $('#cbar-back'); if (cbb) cbb.style.background = nLast.back;
}

/* ---- vyskakovacie ponuky ---- */
function closePop() { $('#npop')?.remove(); }
function openPop(btn, html) {
  closePop(); const p = document.createElement('div'); p.id = 'npop'; p.className = 'npop'; p.innerHTML = html; document.body.append(p);
  const r = btn.getBoundingClientRect(); let x = r.left, y = r.bottom + 4;
  const w = p.offsetWidth, h = p.offsetHeight; if (x + w > innerWidth - 8) x = Math.max(8, innerWidth - w - 8); if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 4);
  p.style.left = x + 'px'; p.style.top = y + 'px';
}
document.addEventListener('mousedown', e => {
  const p = $('#npop'); if (p && !e.target.closest('#npop') && !e.target.closest('[data-act="pop"]')) closePop();
  if (e.target.closest('.rb,.rs,.rstyle,.rtab,.npop button,.npop .pitem,.nst-b') && !e.target.closest('.npop input,.npop select')) e.preventDefault();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
const pitem = (c, v, label, ex = '') => `<button type="button" class="pitem" data-act="nr" data-c="${c}" ${v !== '' ? `data-v="${esc(v)}"` : ''} ${ex}>${label}</button>`;
const swatches = (c, none) => `<div class="pcol">${NCOLORS.map(x => `<button type="button" class="sw" style="background:${x}" data-act="nr" data-c="${c}" data-v="${x}" title="${x}"></button>`).join('')}</div><div class="prow">${none ? pitem(c, 'none', 'Bez farby') : pitem(c, '#000000', 'Automatická')}<label class="pitem">Vlastná…<input type="color" value="${nLast[c] || '#000000'}" data-change="nr-color" data-k="${c}" style="width:0;height:0;opacity:0;position:absolute"></label></div>`;
const POPS = {
  paste: () => pitem('paste', '', '📋 Prilepiť') + pitem('pasteText', '', '𝐓 Prilepiť len text'),
  fore: () => swatches('fore'), back: () => swatches('back', true),
  case: () => pitem('case', 'sentence', 'Veta s veľkým začiatkom') + pitem('case', 'lower', 'malé písmená') + pitem('case', 'upper', 'VEĽKÉ PÍSMENÁ') + pitem('case', 'title', 'Každé Slovo Veľkým') + pitem('case', 'toggle', 'pREHODIŤ vEĽKOSŤ'),
  ulstyle: () => [['disc', '● Plný kruh'], ['circle', '○ Kruh'], ['square', '■ Štvorec'], ['none', '— Bez odrážky']].map(([v, l]) => pitem('liststyle', v, l)).join(''),
  olstyle: () => [['decimal', '1. 2. 3.'], ['lower-alpha', 'a. b. c.'], ['upper-alpha', 'A. B. C.'], ['lower-roman', 'i. ii. iii.'], ['upper-roman', 'I. II. III.'], ['decimal-leading-zero', '01. 02. 03.']].map(([v, l]) => pitem('liststyle', v, l)).join(''),
  linesp: () => ['1', '1.15', '1.5', '2', '2.5', '3'].map(v => pitem('linesp', v, 'Riadkovanie ' + v)).join('') + '<hr class="phr">' + pitem('spb', '12', 'Pridať medzeru pred odsekom') + pitem('spa', '12', 'Pridať medzeru po odseku') + pitem('spb', '0', 'Odstrániť medzeru pred') + pitem('spa', '0', 'Odstrániť medzeru po'),
  shade: () => swatches('shade', true),
  pborder: () => [['box', '▢ Celé orámovanie'], ['bottom', '▁ Dolné'], ['top', '▔ Horné'], ['left', '▏ Ľavé (citát)'], ['none', '✕ Bez orámovania']].map(([v, l]) => pitem('pborder', v, l)).join(''),
  styles: () => NSTYLES.map(s => `<button type="button" class="pitem pstyle" data-act="nr" data-c="style" data-v="${s[0]}"><span class="${s[3]}" style="${s[2].startsWith('h') ? 'font:700 ' + ({ h1: 20, h2: 17, h3: 15, h4: 14 }[s[2]]) + 'px var(--serif)' : s[3] === 'st-title' ? 'font:700 20px var(--serif)' : s[2] === 'pre' ? 'font:13px Consolas,monospace' : s[2] === 'blockquote' ? 'font-style:italic' : ''}">${s[1]}</span></button>`).join(''),
  tablepick: () => `<div class="tgrid" id="tgrid">${Array.from({ length: 80 }, (_, i) => `<i data-r="${Math.floor(i / 10) + 1}" data-c="${i % 10 + 1}"></i>`).join('')}</div><div class="tinfo" id="tinfo">Vyber veľkosť tabuľky</div><hr class="phr">${pitem('tablecustom', '', '▦ Vlastná veľkosť…')}`,
  shapes: () => `<div class="pcol shp">${Object.keys(NSHAPES).map(k => `<button type="button" class="pitem sq" data-act="nr" data-c="shape" data-v="${k}" title="${NSHAPES[k][0]}">${NSHAPES[k][1]}</button>`).join('')}</div>`,
  imgpop: () => pitem('imgfile', '', '🖼 Zo zariadenia') + pitem('imgurl', '', '🌐 Z adresy URL'),
  hfpop: () => pitem('hdr', '', '⏶ Hlavička…') + pitem('ftr', '', '⏷ Päta…') + pitem('pnum', '', '# Zapnúť / vypnúť čísla strán'),
  textpop: () => pitem('tbox', '', '▭ Textové pole') + pitem('dropcap', '', 'A̲ Iniciála (zväčšené prvé písmeno)') + pitem('sig', '', '✍ Podpisový riadok') + '<hr class="phr">' + datePopItems(),  tocpop: () => pitem('toc', '', '☰ Vložiť obsah') + pitem('tocUpd', '', '↻ Aktualizovať obsah'),
  datepop: () => datePopItems(),
  _dp: () => { const d = new Date(), p2 = pad; return [`${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`, `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`, fmtLong(d), `${d.getDate()}. ${MONTHS_G[d.getMonth()]} ${d.getFullYear()}`, `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, `${p2(d.getHours())}:${p2(d.getMinutes())}`, `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`].map(t => pitem('date', t, esc(t))).join(''); },
  sympop: () => `<div class="pcol sym">${NSYMS.map(s => `<button type="button" class="pitem sq" data-act="nr" data-c="sym" data-v="${s}">${s}</button>`).join('')}</div><hr class="phr">${pitem('frac', '', '½ Zlomok')}${pitem('para', '', '§ Vložiť paragraf')}`,
  blocks: () => [['clause', '§ Citácia ustanovenia'], ['caseh', '⚖ Hlavička rozsudku'], ['argue', '▤ Argumentačná tabuľka (pre/proti)'], ['sigblock', '✍ Podpisový blok'], ['place', '📍 Miesto a dátum'], ['note', '💡 Poznámka v rámčeku']].map(([v, l]) => pitem('block', v, l)).join(''),
  margins: () => Object.keys(NMARG).map(k => pitem('margin', k, `${NMARGN[k]} <small>${NMARG[k].map(x => Math.round(x / 10 * 10) / 10).join(' / ')} mm</small>`)).join(''),
  orient: () => pitem('orient', 'p', '▯ Na výšku') + pitem('orient', 'l', '▭ Na šírku'),
  psize: () => Object.entries(NPAGES).map(([k, v]) => pitem('psize', k, `${k} <small>${v[0]} × ${v[1]} mm</small>`)).join(''),
  cols: () => [1, 2, 3].map(k => pitem('cols', k, k + (k === 1 ? ' stĺpec' : k < 5 ? ' stĺpce' : ' stĺpcov'))).join(''),
  tdel: () => pitem('t_delrow', '', 'Odstrániť riadok') + pitem('t_delcol', '', 'Odstrániť stĺpec') + pitem('t_deltbl', '', 'Odstrániť tabuľku'),
  tstyle: () => [['grid', 'Mriežka'], ['light', 'Ľahká'], ['band', 'Pruhované riadky'], ['gold', 'Zlatá hlavička'], ['none', 'Bez čiar']].map(([v, l]) => pitem('t_style', v, l)).join(''),
  tshade: () => swatches('t_shade', true), tborder: () => [['all', '▦ Všetky čiary'], ['none', '▢ Bez čiar'], ['outer', '▣ Vonkajšie']].map(([v, l]) => pitem('t_border', v, l)).join(''),
  tpl: () => Object.entries(NTPL).map(([k, v]) => pitem('newtpl', k, esc(v[0]))).join(''),
  versions: () => { const v = nVersions(); return v.length ? v.map((x, i) => pitem('restore', String(i), `🕘 ${new Date(x.t).toLocaleString('sk-SK')} <small>${nWords(x.text)} slov</small>`)).join('') : '<div class="small muted" style="padding:8px 12px">Zatiaľ žiadne uložené verzie. Vytvoria sa automaticky počas písania.</div>'; },
  file: () => pitem('newnote', '', '📄 Nová poznámka') + pitem('dup', '', '⧉ Duplikovať poznámku') + '<hr class="phr">' + pitem('import', '', '⬆ Otvoriť / importovať (.docx, .txt, .html, .md)') + '<hr class="phr">' + pitem('exp', 'doc', '⬇ Uložiť ako Word (.doc)') + pitem('exp', 'docx', '⬇ Uložiť ako Word (.docx)') + pitem('exp', 'html', '⬇ Uložiť ako webovú stránku (.html)') + pitem('exp', 'txt', '⬇ Uložiť ako text (.txt)') + pitem('exp', 'md', '⬇ Uložiť ako Markdown (.md)') + pitem('print', '', '🖨 Tlačiť / uložiť ako PDF (Ctrl+P)') + '<hr class="phr">' + pitem('tab', 'layout', '⚙ Nastavenie strany') + pitem('words', '', '123 Počet slov') + pitem('pin', '', '📌 Pripnúť / odopnúť')
};
function datePopItems() { const d = new Date(), p2 = pad; return [`${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`, `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`, fmtLong(d), `${d.getDate()}. ${MONTHS_G[d.getMonth()]} ${d.getFullYear()}`, `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, `${p2(d.getHours())}:${p2(d.getMinutes())}`].map(t => pitem('date', t, '📅 ' + esc(t))).join(''); }
const NSHAPES = {
  rect: ['Obdĺžnik', '▭', '<rect x="2" y="2" width="96" height="56" fill="none" stroke="#1b2540" stroke-width="3"/>'], round: ['Zaoblený obdĺžnik', '▢', '<rect x="2" y="2" width="96" height="56" rx="14" fill="none" stroke="#1b2540" stroke-width="3"/>'], ell: ['Elipsa', '◯', '<ellipse cx="50" cy="30" rx="47" ry="27" fill="none" stroke="#1b2540" stroke-width="3"/>'],
  tri: ['Trojuholník', '△', '<polygon points="50,3 97,57 3,57" fill="none" stroke="#1b2540" stroke-width="3"/>'], arrow: ['Šípka', '➡', '<line x1="4" y1="30" x2="86" y2="30" stroke="#1b2540" stroke-width="4"/><polygon points="96,30 78,18 78,42" fill="#1b2540"/>'], line: ['Čiara', '╱', '<line x1="4" y1="56" x2="96" y2="4" stroke="#1b2540" stroke-width="3"/>'],
  star: ['Hviezda', '☆', '<polygon points="50,3 61,36 96,36 68,56 79,90 50,70 21,90 32,56 4,36 39,36" transform="scale(1 .66)" fill="#b08d3c"/>'], diamond: ['Kosoštvorec', '◇', '<polygon points="50,2 97,30 50,58 3,30" fill="none" stroke="#1b2540" stroke-width="3"/>']
};
document.addEventListener('mouseover', e => { const i = e.target.closest?.('#tgrid i'); if (!i) return; const r = +i.dataset.r, c = +i.dataset.c; document.querySelectorAll('#tgrid i').forEach(x => x.classList.toggle('on', +x.dataset.r <= r && +x.dataset.c <= c)); const t = $('#tinfo'); if (t) t.textContent = `${r} × ${c}`; });
document.addEventListener('click', e => { const i = e.target.closest?.('#tgrid i'); if (i) { closePop(); NR.table(+i.dataset.r, +i.dataset.c); } });
A.pop = el => { const f = POPS[el.dataset.p]; if (!f) return; if ($('#npop') && $('#npop').dataset.for === el.dataset.p + (el.dataset.k || '')) return closePop(); openPop(el, f(el)); const p = $('#npop'); if (p) p.dataset.for = el.dataset.p + (el.dataset.k || ''); };

/* ---- príkazy stuhy ---- */
const EXEC = ['undo', 'redo', 'cut', 'copy', 'bold', 'italic', 'underline', 'strikeThrough', 'subscript', 'superscript', 'removeFormat', 'insertUnorderedList', 'insertOrderedList', 'outdent', 'indent', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull', 'selectAll', 'insertHorizontalRule', 'unlink'];
const NR = {};
let nPaint = null, nPendingPt = null;
const nSync = () => { const s = getSelection(); if (s.rangeCount && NE() && NE().contains(s.anchorNode)) nRange = s.getRangeAt(0).cloneRange(); };
function nRestore() { const e = NE(); if (!e) return false; if (document.activeElement !== e) { e.focus(); if (nRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(nRange); } } return true; }
A.nr = el => { const c = el.dataset.c, v = el.dataset.v; if (el.closest('#npop')) closePop(); if (EXEC.includes(c)) return nDo(c); const f = NR[c]; if (f) return f(v, el); };
Object.assign(CH, {
  'nr-font': el => nDo('fontName', el.value, true), 'nr-size': el => { const p = parseFloat(el.value); if (p > 0) setSizePt(Math.min(400, p)); },
  'nr-color': el => NR[el.dataset.k](el.value),
  'nr-indl': el => nBlocksDo(b => b.style.marginLeft = el.value === '' ? '' : el.value + 'cm'), 'nr-indr': el => nBlocksDo(b => b.style.marginRight = el.value === '' ? '' : el.value + 'cm'),
  'nr-ind1': el => nBlocksDo(b => b.style.textIndent = el.value === '' ? '' : el.value + 'cm'), 'nr-spb': el => nBlocksDo(b => b.style.marginTop = el.value === '' ? '' : el.value + 'pt'), 'nr-spa': el => nBlocksDo(b => b.style.marginBottom = el.value === '' ? '' : el.value + 'pt'),
  'note-filter': el => { ui.noteSubj = el.value; const l = $('#nlist'); if (l) l.innerHTML = noteListHtml(); }, 'note-sort': el => { ui.noteSort = el.value; const l = $('#nlist'); if (l) l.innerHTML = noteListHtml(); },
  'nf-opt': () => findAll(true), 'note-open': async el => { const f = el.files[0]; el.value = ''; if (f) await importNote(f); }
});
INP.nzoom = v => { NV.zoom = +v; NV.fitAuto = false; nvSave(); applyPaper(); };
INP['nf-q'] = () => findAll(true);
function fixFonts() { const e = NE(); if (!e) return; e.querySelectorAll('font[size="7"]').forEach(f => { const s = document.createElement('span'); s.style.fontSize = (nPendingPt || 12) + 'pt'; while (f.firstChild) s.appendChild(f.firstChild); f.replaceWith(s); }); }
function setSizePt(pt) { if (!nRestore()) return; nPendingPt = pt; document.execCommand('styleWithCSS', false, false); document.execCommand('fontSize', false, '7'); fixFonts(); nAfter(); const sz = $('#rsize'); if (sz) sz.value = pt; }
const curPt = () => { const a = nAnchor(); return a ? Math.round(parseFloat(getComputedStyle(a).fontSize) * 0.75) : 12; };
Object.assign(NR, {
  tab: v => { ui.rib = v; if (NV.rcol) { NV.rcol = false; nvSave(); } drawRibbon(); },
  list: () => { NV.list = !NV.list; nvSave(); $('.nwrap')?.classList.toggle('nolist', !NV.list); setTimeout(applyPaper, 30); },
  rcol: () => { NV.rcol = !NV.rcol; nvSave(); drawRibbon(); },
  paste: async () => { try { for (const it of await navigator.clipboard.read()) { if (it.types.includes('text/html')) { nIns(sanitize(await (await it.getType('text/html')).text(), true)); return; } if (it.types.includes('text/plain')) { nDo('insertText', await (await it.getType('text/plain')).text()); return; } } } catch (e) { try { nDo('insertText', await navigator.clipboard.readText()); } catch (e2) { toast('Použi Ctrl+V – prehliadač nepovolil prístup do schránky'); } } },
  pasteText: async () => { try { nDo('insertText', await navigator.clipboard.readText()); } catch (e) { toast('Použi Ctrl+Shift+V – prehliadač nepovolil prístup do schránky'); } },
  painter: () => { if (!nRestore()) return; const a = nAnchor(); if (!a) return; const cs = getComputedStyle(a), q = c => { try { return document.queryCommandState(c); } catch (e) { return false; } }; nPaint = { bold: q('bold'), italic: q('italic'), underline: q('underline'), strikeThrough: q('strikeThrough'), font: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), pt: parseFloat(cs.fontSize) * 0.75, color: cs.color, bg: cs.backgroundColor }; document.body.classList.add('painting'); toast('🖌 Označ text, na ktorý chceš preniesť formát'); },
  sizeUp: () => setSizePt(NSIZES.find(s => s > curPt()) || curPt() + 4), sizeDown: () => setSizePt([...NSIZES].reverse().find(s => s < curPt()) || Math.max(6, curPt() - 2)),
  case: v => { nRestore(); const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return toast('Najprv označ text'); const r = s.getRangeAt(0), f = { upper: t => t.toUpperCase(), lower: t => t.toLowerCase(), title: t => t.toLowerCase().replace(/(^|\s|[„"(])(\S)/g, (m, a, b) => a + b.toUpperCase()), sentence: t => t.toLowerCase().replace(/(^\s*|[.!?]\s+)(\S)/g, (m, a, b) => a + b.toUpperCase()), toggle: t => [...t].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('') }[v]; nTextNodes(r).forEach(n => { let a = 0, b = n.nodeValue.length; if (n === r.startContainer) a = r.startOffset; if (n === r.endContainer) b = r.endOffset; n.nodeValue = n.nodeValue.slice(0, a) + f(n.nodeValue.slice(a, b)) + n.nodeValue.slice(b); }); noteSoon(); },
  fore: v => { if (v === 'last') v = nLast.fore; else nLast.fore = v; nDo('foreColor', v, true); drawLast(); },
  back: v => { if (v === 'last') v = nLast.back; else if (v !== 'none') nLast.back = v; nDo('hiliteColor', v === 'none' ? 'transparent' : v, true); drawLast(); },
  shade: v => nBlocksDo(b => b.style.backgroundColor = v === 'none' ? '' : v),
  liststyle: v => { nRestore(); let l = nAnchor()?.closest('ol,ul'); if (!l) { document.execCommand(/decimal|alpha|roman/.test(v) ? 'insertOrderedList' : 'insertUnorderedList'); nSync(); l = nAnchor()?.closest('ol,ul'); } if (l) l.style.listStyleType = v; nAfter(); },
  checklist: () => nIns('<ul style="list-style:none;padding-left:4px"><li><input type="checkbox">&nbsp;</li></ul>'),
  linesp: v => nBlocksDo(b => b.style.lineHeight = v), spb: v => nBlocksDo(b => b.style.marginTop = v + 'pt'), spa: v => nBlocksDo(b => b.style.marginBottom = v + 'pt'),
  pborder: v => nBlocksDo(b => { b.style.border = b.style.borderBottom = b.style.borderTop = b.style.borderLeft = b.style.padding = ''; if (v === 'box') { b.style.border = '1px solid #888'; b.style.padding = '6px 10px'; } else if (v === 'bottom') b.style.borderBottom = '1.5px solid #888'; else if (v === 'top') b.style.borderTop = '1.5px solid #888'; else if (v === 'left') { b.style.borderLeft = '4px solid #b08d3c'; b.style.paddingLeft = '12px'; } }),
  marks: () => { NV.marks = !NV.marks; nvSave(); applyPaper(); updRibbon(); },
  style: v => { const st = NSTYLES.find(x => x[0] === v); if (!st) return; nRestore(); document.execCommand('formatBlock', false, '<' + st[2] + '>'); nSync(); selBlocks().forEach(b => { [...b.classList].filter(c => c.startsWith('st-')).forEach(c => b.classList.remove(c)); if (st[3]) b.classList.add(st[3]); if (!b.className) b.removeAttribute('class'); }); nAfter(); },
  find: () => openFind(false), replace: () => openFind(true),
  /* vložiť */
  pgbrk: () => nIns('<div class="pgbrk" contenteditable="false"></div><p><br></p>'),
  table: (r, c) => nIns(`<table class="tb-grid"><tbody>${('<tr>' + '<td><br></td>'.repeat(c) + '</tr>').repeat(r)}</tbody></table><p><br></p>`),
  tablecustom: () => openForm('Vložiť tabuľku', [{ name: 'r', label: 'Riadkov', type: 'number', min: 1, max: 50, half: 1 }, { name: 'c', label: 'Stĺpcov', type: 'number', min: 1, max: 12, half: 1 }], { r: 3, c: 3 }, v => NR.table(+v.r, +v.c), null, 'Vložiť'),
  imgfile: () => $('#noteimg')?.click(),
  imgurl: () => openForm('Obrázok z adresy', [{ name: 'u', label: 'Adresa obrázka (https://…)', req: 1 }, { name: 'a', label: 'Popis (alt)' }], null, v => { if (!/^https?:\/\//i.test(v.u)) { toast('Adresa musí začínať http:// alebo https://'); return false; } nIns(`<img src="${esc(v.u)}" alt="${esc(v.a)}">`); }, null, 'Vložiť'),
  shape: v => nIns(`<svg class="shape" viewBox="0 0 100 60" width="120" height="72" xmlns="http://www.w3.org/2000/svg">${NSHAPES[v][2]}</svg>&nbsp;`),
  link: () => { nRestore(); const s = getSelection(), a = nAnchor()?.closest('a'), txt = s.isCollapsed ? '' : s.toString(); nSync(); openForm('Odkaz', [{ name: 't', label: 'Text' }, { name: 'u', label: 'Adresa (https://…)', req: 1 }], { t: a ? a.textContent : txt, u: a ? a.getAttribute('href') : '' }, v => { let u = v.u.trim(); if (!/^[a-z]+:/i.test(u)) u = 'https://' + u; if (/^\s*javascript:/i.test(u)) return false; nRestore(); if (a && NE().contains(a)) { a.href = u; if (v.t) a.textContent = v.t; nAfter(); } else if (nRange && !nRange.collapsed && !v.t) nDo('createLink', u); else nIns(`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(v.t || u)}</a>&nbsp;`); }, a && (() => { nRestore(); nDo('unlink'); }), 'Použiť'); },
  footnote: () => openForm('Poznámka pod čiarou', [{ name: 't', label: 'Text poznámky', type: 'textarea', req: 1 }], null, v => { const id = 'fn' + uid(); nIns(`<sup class="fnref" data-fn="${id}">?</sup>`); const e = NE(); let box = e.querySelector('.fnotes'); if (!box) { box = document.createElement('div'); box.className = 'fnotes'; e.append(box); } const p = document.createElement('p'); p.dataset.fn = id; p.innerHTML = `<sup>?</sup> ${esc(v.t)}`; box.append(p); renumFn(); noteSoon(); }, null, 'Vložiť'),
  toc: () => nIns(`<div class="toc" contenteditable="false">${buildToc()}</div><p><br></p>`),
  tocUpd: () => { NE().querySelectorAll('.toc').forEach(t => t.innerHTML = buildToc()); noteSoon(); toast('Obsah aktualizovaný'); },
  comment: () => { nRestore(); const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return toast('Najprv označ text, ku ktorému chceš komentár'); const r = s.getRangeAt(0), blk = n => (n.nodeType === 3 ? n.parentElement : n).closest(NBLK); if (blk(r.startContainer) !== blk(r.endContainer)) return toast('Označ text v rámci jedného odseku'); openForm('Nový komentár', [{ name: 't', label: 'Komentár', type: 'textarea', req: 1 }], null, v => { const id = 'c' + uid(), sp = document.createElement('span'); sp.className = 'cmt'; sp.dataset.cid = id; sp.append(r.extractContents()); r.insertNode(sp); const n = curNote(); (n.comments = n.comments || []).push({ id, t: v.t, at: Date.now() }); NV.nav = true; nvSave(); noteSoon(); applyPaper(); drawNav(); }, null, 'Pridať'); },
  cmtdel: () => { nRestore(); const c = nAnchor()?.closest('.cmt'); if (!c) return toast('Klikni do komentovaného textu'); NR.cmtdel2(c.dataset.cid); },
  cmtdel2: id => { const e = NE(), c = e.querySelector(`.cmt[data-cid="${id}"]`); if (c) { while (c.firstChild) c.before(c.firstChild); c.remove(); } const n = curNote(); n.comments = (n.comments || []).filter(x => x.id !== id); noteSoon(); drawNav(); },
  gocmt: id => NE().querySelector(`.cmt[data-cid="${id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
  gohead: i => [...NE().querySelectorAll('h1,h2,h3,h4')].filter(h => !h.closest('.toc'))[+i]?.scrollIntoView({ block: 'start', behavior: 'smooth' }),
  hdr: () => openForm('Hlavička', [{ name: 't', label: 'Text hlavičky (zobrazí sa na vrchu strán pri tlači)' }], { t: pgOf(curNote()).hdr }, v => pgSet({ hdr: v.t })),
  ftr: () => openForm('Päta', [{ name: 't', label: 'Text päty' }], { t: pgOf(curNote()).ftr }, v => pgSet({ ftr: v.t })),
  pnum: () => { const p = pgOf(curNote()); pgSet({ pnum: !p.pnum }); toast(p.pnum ? 'Číslovanie strán vypnuté' : 'Číslovanie strán zapnuté (v pätičke pri tlači a v .docx)'); },
  watermark: () => openForm('Vodoznak', [{ name: 't', label: 'Text vodoznaku (prázdne = bez vodoznaku)', ph: 'napr. DÔVERNÉ' }], { t: pgOf(curNote()).wm }, v => pgSet({ wm: v.t.trim() })),
  tbox: () => nIns('<div class="tbox"><p>Text v rámčeku…</p></div><p><br></p>'),
  dropcap: () => nBlocksDo(b => b.classList.toggle('dropcap')),
  sig: () => nIns('<span class="sigline">podpis</span>&nbsp;'),
  date: v => nDo('insertText', v), sym: v => nDo('insertText', v), para: () => nDo('insertText', '§ '),
  frac: () => nIns('<span class="frac"><span>a</span><span>b</span></span>&nbsp;'),
  block: v => nIns({
    clause: '<blockquote class="st-law"><b>§ …</b> zákona č. …/… Z. z.<br>„…“</blockquote><p><br></p>', caseh: '<p style="text-align:center"><b>ROZSUDOK<br>V MENE SLOVENSKEJ REPUBLIKY</b></p><p>Súd: …<br>Spisová značka: …<br>Dátum: …</p><p><br></p>',
    argue: '<table class="tb-gold"><thead><tr><th>Argumenty PRE</th><th>Argumenty PROTI</th></tr></thead><tbody><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table><p><br></p>',
    sigblock: '<table class="tb-none"><tbody><tr><td><span class="sigline">podpis</span></td><td style="text-align:right"><span class="sigline">podpis</span></td></tr></tbody></table><p><br></p>', place: `<p>V …, dňa ${fmtDate(today())}</p>`, note: '<div class="tbox"><p><b>Poznámka:</b> …</p></div><p><br></p>'
  }[v]),
  /* rozloženie */
  margin: v => pgSet({ margin: v }), orient: v => pgSet({ orient: v }), psize: v => pgSet({ size: v }), cols: v => pgSet({ cols: +v }),
  /* zobrazenie */
  mode: v => { NV.mode = v; nvSave(); applyPaper(); document.querySelectorAll('.nst-b[data-c="mode"]').forEach(b => b.classList.toggle('on', b.dataset.v === v)); },
  zoom: v => { const cur = effZoom(); NV.fitAuto = false; NV.zoom = +v === 100 ? 100 : Math.max(40, Math.min(200, cur + +v)); nvSave(); applyPaper(); },
  fit: () => { NV.fitAuto = true; nvSave(); applyPaper(); },
  nav: () => { NV.nav = !NV.nav; nvSave(); drawNav(); },
  focus: () => { NV.focus = !NV.focus; nvSave(); $('.nwrap')?.classList.toggle('focus', NV.focus); },
  /* kontrola */
  spell: () => { NV.spell = !NV.spell; nvSave(); applyPaper(); toast(NV.spell ? 'Kontrola pravopisu zapnutá' : 'Kontrola pravopisu vypnutá'); },
  auto: () => { NV.auto = !NV.auto; nvSave(); toast(NV.auto ? 'Automatické opravy zapnuté' : 'Automatické opravy vypnuté'); },
  words: () => { const e = NE(), t = e.innerText, w = nWords(t); nInfo('Počet slov', `<div class="dv-info"><div class="dv-r"><span>Slová</span><b>${w}</b></div><div class="dv-r"><span>Znaky (s medzerami)</span><b>${t.replace(/\n/g, '').length}</b></div><div class="dv-r"><span>Znaky (bez medzier)</span><b>${t.replace(/\s/g, '').length}</b></div><div class="dv-r"><span>Odseky</span><b>${[...e.querySelectorAll('p,li,h1,h2,h3,h4,blockquote')].filter(x => x.textContent.trim()).length}</b></div><div class="dv-r"><span>Vety (odhad)</span><b>${(t.match(/[.!?](\s|$)/g) || []).length}</b></div><div class="dv-r"><span>Strany (odhad)</span><b>${Math.max(1, Math.ceil(e.scrollHeight / Math.max(300, pgPx(curNote()).h - pgPx(curNote()).m[0] - pgPx(curNote()).m[2])))}</b></div><div class="dv-r"><span>Čas čítania</span><b>${Math.max(1, Math.round(w / 200))} min</b></div></div>`); },
  speak: () => { if (speechSynthesis.speaking) { speechSynthesis.cancel(); return toast('Čítanie zastavené'); } const s = getSelection(), t = (s && !s.isCollapsed && NE()?.contains(s.anchorNode)) ? s.toString() : NE().innerText; if (!t.trim()) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'sk-SK'; speechSynthesis.speak(u); toast('🔊 Čítam… (klikni znova pre zastavenie)'); },
  restore: i => { const v = nVersions()[+i]; if (!v) return; snapVersion(curNote(), true); NE().innerHTML = sanitize(v.html); flushNote(); applyPaper(); toast('Verzia obnovená'); },
  /* súbor */
  newnote: () => A['note-add'](), dup: () => { flushNote(); const n = curNote(), c = JSON.parse(JSON.stringify(n)); c.id = uid(); c.title = (n.title || 'Poznámka') + ' (kópia)'; c.updated = c.created = Date.now(); S.notes.push(c); ui.noteSel = c.id; save(); render(); toast('Poznámka duplikovaná'); },
  newtpl: v => { const t = NTPL[v]; const n = { id: uid(), title: v === 'blank' ? '' : t[0], body: '', html: t[1], subjectId: '', updated: Date.now(), created: Date.now(), pg: {} }; S.notes.push(n); ui.noteSel = n.id; ui.noteNone = false; save(); render(); if (t[1]) flushNote(); },
  import: () => $('#noteopen')?.click(), pin: () => A['note-pin'](), print: () => nPrint(), exp: v => nExport(v),
  /* tabuľky */
  t_rowup: () => tOp((c, t) => { const r = c.tr.cloneNode(true); r.querySelectorAll('td,th').forEach(x => { x.innerHTML = '<br>'; x.removeAttribute('colspan'); x.removeAttribute('rowspan'); }); c.tr.before(r); }),
  t_rowdn: () => tOp(c => { const r = c.tr.cloneNode(true); r.querySelectorAll('td,th').forEach(x => { x.innerHTML = '<br>'; x.removeAttribute('colspan'); x.removeAttribute('rowspan'); }); c.tr.after(r); }),
  t_colL: () => tOp(c => addCol(c, true)), t_colR: () => tOp(c => addCol(c, false)),
  t_delrow: () => tOp(c => { c.tr.remove(); if (!c.tbl.rows.length) c.tbl.remove(); }), t_delcol: () => tOp(c => { const i = c.td.cellIndex; [...c.tbl.rows].forEach(r => r.cells[i]?.remove()); if (![...c.tbl.rows].some(r => r.cells.length)) c.tbl.remove(); }), t_deltbl: () => tOp(c => c.tbl.remove()),
  t_mergeR: () => tOp(c => { const n = c.td.nextElementSibling; if (!n) return toast('Vpravo nie je bunka na zlúčenie'); c.td.colSpan += n.colSpan; if (n.textContent.trim()) c.td.innerHTML += '<br>' + n.innerHTML; n.remove(); }),
  t_mergeD: () => tOp(c => { const nx = c.tr.nextElementSibling, n = nx && nx.cells[c.td.cellIndex]; if (!n) return toast('Pod bunkou nie je bunka na zlúčenie'); c.td.rowSpan += n.rowSpan; if (n.textContent.trim()) c.td.innerHTML += '<br>' + n.innerHTML; n.remove(); }),
  t_split: () => tOp(c => { if (c.td.colSpan > 1) { c.td.colSpan -= 1; const n = document.createElement(c.td.tagName); n.innerHTML = '<br>'; c.td.after(n); } else if (c.td.rowSpan > 1) { const nx = c.tr.nextElementSibling, n = document.createElement(c.td.tagName); n.innerHTML = '<br>'; c.td.rowSpan -= 1; nx?.insertBefore(n, nx.cells[c.td.cellIndex] || null); } else toast('Bunka nie je zlúčená'); }),
  t_header: () => tOp(c => { const first = c.tbl.rows[0]; if (!first) return; const toTh = first.cells[0].tagName === 'TD'; [...first.cells].forEach(x => { const n = document.createElement(toTh ? 'th' : 'td'); [...x.attributes].forEach(a => n.setAttribute(a.name, a.value)); n.innerHTML = x.innerHTML; x.replaceWith(n); }); const rr = document.createRange(); rr.selectNodeContents(first.cells[0]); rr.collapse(true); const ss = getSelection(); ss.removeAllRanges(); ss.addRange(rr); nSync(); }),
  t_style: v => tOp(c => { [...c.tbl.classList].filter(x => x.startsWith('tb-')).forEach(x => c.tbl.classList.remove(x)); c.tbl.classList.add('tb-' + v); }),
  t_border: v => tOp(c => { [...c.tbl.classList].filter(x => x.startsWith('tb-')).forEach(x => c.tbl.classList.remove(x)); c.tbl.style.border = ''; if (v === 'all') c.tbl.classList.add('tb-grid'); else if (v === 'none') c.tbl.classList.add('tb-none'); else { c.tbl.classList.add('tb-none'); c.tbl.style.border = '1.5px solid #666'; } }),
  t_shade: v => tOp(c => c.td.style.backgroundColor = v === 'none' ? '' : v),
  t_alL: () => tOp(c => c.td.style.textAlign = 'left'), t_alC: () => tOp(c => c.td.style.textAlign = 'center'), t_alR: () => tOp(c => c.td.style.textAlign = 'right'),
  t_vT: () => tOp(c => c.td.style.verticalAlign = 'top'), t_vM: () => tOp(c => c.td.style.verticalAlign = 'middle'), t_vB: () => tOp(c => c.td.style.verticalAlign = 'bottom'),
  t_w100: () => tOp(c => c.tbl.style.width = '100%'), t_wauto: () => tOp(c => { c.tbl.style.width = 'auto'; c.tbl.style.tableLayout = ''; }),
  t_equal: () => tOp(c => { c.tbl.style.tableLayout = 'fixed'; c.tbl.style.width = '100%'; const n = c.tbl.rows[0].cells.length; [...c.tbl.rows[0].cells].forEach(x => x.style.width = (100 / n) + '%'); }),
  /* obrázky */
  i_w: v => iOp(i => { i.style.width = v + '%'; i.style.height = 'auto'; i.removeAttribute('width'); i.removeAttribute('height'); }), i_w0: () => iOp(i => { i.style.width = ''; i.style.height = ''; }),
  i_al: v => iOp(i => { i.style.float = 'none'; i.style.display = 'block'; i.style.margin = v === 'left' ? '8px auto 8px 0' : v === 'right' ? '8px 0 8px auto' : '8px auto'; }),
  i_wrap: v => iOp(i => { i.style.display = 'inline'; i.style.float = v; i.style.margin = v === 'left' ? '4px 14px 8px 0' : '4px 0 8px 14px'; }),
  i_border: () => iOp(i => i.style.border = i.style.border ? '' : '2px solid #1b2540'), i_round: () => iOp(i => i.style.borderRadius = i.style.borderRadius ? '' : '14px'), i_shadow: () => iOp(i => i.style.boxShadow = i.style.boxShadow ? '' : '0 4px 14px rgba(0,0,0,.3)'),
  i_rot: () => iOp(i => { const r = ((+i.dataset.rot || 0) + 90) % 360; i.dataset.rot = r; i.style.transform = r ? `rotate(${r}deg)` : ''; }),
  i_alt: () => { const i = NCTX.imgEl; if (!i) return; openForm('Popis obrázka (alt)', [{ name: 'a', label: 'Alternatívny text' }], { a: i.alt }, v => { i.alt = v.a; noteSoon(); }); },
  i_cap: () => { const i = NCTX.imgEl; if (!i) return; if (i.closest('figure')) { const fc = i.closest('figure').querySelector('figcaption'); return openForm('Titulok obrázka', [{ name: 'c', label: 'Text titulku' }], { c: fc ? fc.textContent : '' }, v => { if (fc) fc.textContent = v.c; noteSoon(); }); } openForm('Titulok obrázka', [{ name: 'c', label: 'Text titulku' }], null, v => { const f = document.createElement('figure'); f.style.cssText = 'margin:.8em auto;text-align:center;display:table'; i.before(f); f.append(i); const c = document.createElement('figcaption'); c.style.cssText = 'font-size:9.5pt;color:#555;font-style:italic'; c.textContent = v.c; f.append(c); noteSoon(); }, null, 'Pridať'); },
  i_del: () => { const i = NCTX.imgEl; if (!i) return; (i.closest('figure') || i).remove(); NCTX.imgEl = null; hideHandle(); noteSoon(); updRibbon(); }
});
function drawLast() { const f = $('#cbar-fore'), b = $('#cbar-back'); if (f) f.style.background = nLast.fore; if (b) b.style.background = nLast.back; }
function pgSet(o) { const n = curNote(); if (!n) return; n.pg = Object.assign(pgOf(n), o); n.updated = Date.now(); save(); applyPaper(); drawRibbon(); const st = $('#nstat'); if (st) st.textContent = statText(n); }
function tOp(fn) { nRestore(); const td = nAnchor()?.closest('td,th'); if (!td || !NE().contains(td)) return toast('Klikni do bunky tabuľky'); fn({ td, tr: td.parentElement, tbl: td.closest('table') }); noteSoon(); updRibbon(); }
function addCol(c, left) { const i = c.td.cellIndex; [...c.tbl.rows].forEach(r => { const x = r.cells[i]; if (!x) return; const n = document.createElement(x.tagName); n.innerHTML = '<br>'; left ? x.before(n) : x.after(n); }); }
function iOp(fn) { const i = NCTX.imgEl; if (!i) return toast('Klikni na obrázok'); fn(i); noteSoon(); showHandle(i); }
function renumFn() { const e = NE(); if (!e) return; [...e.querySelectorAll('sup.fnref')].forEach((s, i) => { s.textContent = i + 1; const p = e.querySelector(`.fnotes p[data-fn="${s.dataset.fn}"]`); if (p && p.firstElementChild) p.firstElementChild.textContent = i + 1; }); e.querySelectorAll('.fnotes p').forEach(p => { if (!e.querySelector(`sup.fnref[data-fn="${p.dataset.fn}"]`)) p.remove(); }); const b = e.querySelector('.fnotes'); if (b && !b.children.length) b.remove(); }
function buildToc() { const hs = [...NE().querySelectorAll('h1,h2,h3')].filter(h => !h.closest('.toc')); hs.forEach(h => { if (!h.dataset.hid) h.dataset.hid = 'h' + uid(); }); return '<b>Obsah</b>' + (hs.length ? hs.map(h => `<div style="margin-left:${(+h.tagName[1] - 1) * 16}px"><span data-goto="${h.dataset.hid}" style="cursor:pointer">${esc(h.textContent)}</span></div>`).join('') : '<i>Pridaj nadpisy (Domov → Štýly) a obsah aktualizuj.</i>'); }
function nInfo(title, html) { const d = document.createElement('dialog'); d.className = 'modal'; d.innerHTML = `<h3>${title}</h3>${html}<div class="row end" style="margin-top:14px"><button class="btn primary" data-close>Zavrieť</button></div>`; document.body.append(d); d.showModal(); d.querySelector('[data-close]').onclick = () => d.close(); d.addEventListener('close', () => d.remove()); }

/* ---- vzhľad strany ---- */
function effZoom() { const n = curNote(), c = $('#ncanvas'); if (!n || !c) return NV.zoom; if (NV.mode !== 'paper' || innerWidth <= 820) return NV.zoom; if (!NV.fitAuto) return NV.zoom; return Math.max(40, Math.min(100, Math.floor((c.clientWidth - 36) / pgPx(n).w * 100))); }
function applyPaper() {
  const n = curNote(), sh = $('#nsheet'), e = NE(); if (!n || !sh || !e) return;
  const d = pgPx(n), paper = NV.mode === 'paper' && innerWidth > 820 || (NV.mode === 'paper' && innerWidth <= 820 && false);
  sh.className = 'sheet' + (paper ? '' : ' web') + (NV.marks ? ' marks' : '') + (NV.mode === 'read' ? ' read' : '');
  if (paper) { sh.style.width = d.w + 'px'; sh.style.minHeight = d.h + 'px'; sh.style.padding = `${d.m[0]}px ${d.m[1]}px ${d.m[2]}px ${d.m[3]}px`; sh.style.setProperty('--ph', d.h + 'px'); sh.style.setProperty('--ml', d.m[3] + 'px'); sh.style.setProperty('--mr', d.m[1] + 'px'); sh.style.setProperty('--mt', d.m[0] + 'px'); sh.style.setProperty('--mb', d.m[2] + 'px'); }
  else { sh.style.width = sh.style.minHeight = sh.style.padding = ''; }
  e.style.columnCount = d.p.cols > 1 ? d.p.cols : ''; e.style.columnGap = d.p.cols > 1 ? '28px' : '';
  e.contentEditable = NV.mode === 'read' ? 'false' : 'true'; e.spellcheck = !!NV.spell;
  sh.dataset.wm = d.p.wm || ''; const h = $('#nhdr'), f = $('#nftr'); if (h) h.textContent = d.p.hdr || ''; if (f) f.textContent = [d.p.ftr, d.p.pnum ? 'Strana 1' : ''].filter(Boolean).join('   ·   ');
  const ez = effZoom(), z = $('#nzoomwrap'); if (z) { z.style.zoom = paper ? ez / 100 : (NV.zoom !== 100 && !NV.fitAuto ? NV.zoom / 100 : ''); }
  const zr = $('#nzoom'); if (zr) zr.value = ez; const zv = $('#nzoomv'); if (zv) zv.textContent = ez + ' %';
  document.querySelectorAll('.nst-b[data-c="mode"]').forEach(b => b.classList.toggle('on', b.dataset.v === NV.mode));
  const st = $('#nstat'); if (st) st.textContent = statText(n);
}
function drawNav() {
  const nv = $('#nnav'); if (!nv) return; nv.hidden = !NV.nav; $('.ncols')?.classList.toggle('withnav', NV.nav); if (!NV.nav) return;
  const e = NE(), n = curNote(); if (!e || !n) return;
  const hs = [...e.querySelectorAll('h1,h2,h3,h4')].filter(h => !h.closest('.toc')), cm = (n.comments || []).filter(c => e.querySelector(`.cmt[data-cid="${c.id}"]`));
  nv.innerHTML = `<div class="nvh">Nadpisy</div>${hs.length ? hs.map((h, i) => `<div class="nvi l${h.tagName[1]}" data-act="nr" data-c="gohead" data-v="${i}">${esc(h.textContent || '(prázdny nadpis)')}</div>`).join('') : '<div class="small muted">Pridaj nadpisy cez Domov → Štýly.</div>'}<div class="nvh">Komentáre (${cm.length})</div>${cm.map(c => `<div class="nvc" data-act="nr" data-c="gocmt" data-v="${c.id}"><div>${esc(c.t)}</div><small>${new Date(c.at).toLocaleString('sk-SK')}</small><button type="button" class="icon" data-act="nr" data-c="cmtdel2" data-v="${c.id}" title="Zmazať komentár">🗑</button></div>`).join('') || '<div class="small muted">Žiadne komentáre.</div>'}`;
}
let navT = null; const drawNavSoon = () => { if (!NV.nav) return; clearTimeout(navT); navT = setTimeout(drawNav, 600); };

/* ---- nájsť a nahradiť ---- */
const FIND = { hits: [], i: -1 };
function openFind(rep) {
  const f = $('#nfind'); if (!f) return; nRestore(); const s = getSelection(), pre = (!s.isCollapsed && NE().contains(s.anchorNode)) ? s.toString().slice(0, 60) : '';
  f.hidden = false; f.innerHTML = `<div class="fr"><input id="fq" placeholder="Nájsť…" data-input="nf-q" value="${esc(pre)}"><span id="fcount" class="small muted"></span><button type="button" class="btn sm" data-act="nf" data-k="prev" title="Predchádzajúce (Shift+Enter)">▲</button><button type="button" class="btn sm" data-act="nf" data-k="next" title="Ďalšie (Enter)">▼</button><label class="fopt"><input type="checkbox" id="fcase" data-change="nf-opt"> Aa</label><label class="fopt"><input type="checkbox" id="fword" data-change="nf-opt"> celé slovo</label><button type="button" class="btn sm ghost" data-act="nf" data-k="toggle">${rep ? '▾ Menej' : '▸ Nahradiť'}</button><button type="button" class="icon" data-act="nf" data-k="close" title="Zavrieť (Esc)">✕</button></div>
  <div class="fr" id="frrep" ${rep ? '' : 'hidden'}><input id="frp" placeholder="Nahradiť čím…"><button type="button" class="btn sm" data-act="nf" data-k="rep">Nahradiť</button><button type="button" class="btn sm primary" data-act="nf" data-k="repall">Nahradiť všetko</button></div>`;
  const q = $(rep && pre ? '#frp' : '#fq'); q.focus(); q.select?.(); findAll(true);
}
function findAll(go) {
  const e = NE(), q = $('#fq')?.value || ''; FIND.hits = []; FIND.i = -1; try { CSS.highlights?.delete('nfind'); CSS.highlights?.delete('nfind-cur'); } catch (x) { }
  if (!e || !q) { const c = $('#fcount'); if (c) c.textContent = ''; return; }
  const cs = $('#fcase')?.checked, ww = $('#fword')?.checked, re = new RegExp((ww ? '(?<![\\p{L}\\p{N}])' : '') + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (ww ? '(?![\\p{L}\\p{N}])' : ''), 'gu' + (cs ? '' : 'i'));
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { let m; re.lastIndex = 0; while ((m = re.exec(t.nodeValue))) { if (!m[0]) { re.lastIndex++; continue; } const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); FIND.hits.push(r); } }
  try { if (CSS.highlights && FIND.hits.length) CSS.highlights.set('nfind', new Highlight(...FIND.hits)); } catch (x) { }
  if (go && FIND.hits.length) { let i = 0; if (nRange) { const k = FIND.hits.findIndex(r => r.compareBoundaryPoints(Range.START_TO_START, nRange) >= 0); i = k < 0 ? 0 : k; } findGo(i, false); } else findCount();
}
function findCount() { const c = $('#fcount'); if (c) c.textContent = FIND.hits.length ? `${FIND.i + 1} / ${FIND.hits.length}` : ($('#fq')?.value ? 'nič' : ''); }
function findGo(i, sel = true) {
  if (!FIND.hits.length) return findCount(); FIND.i = (i + FIND.hits.length) % FIND.hits.length; const r = FIND.hits[FIND.i];
  try { if (CSS.highlights) CSS.highlights.set('nfind-cur', new Highlight(r)); } catch (x) { }
  r.startContainer.parentElement?.scrollIntoView({ block: 'center' }); findCount();
}
function findSelect() { const r = FIND.hits[FIND.i]; if (!r) return false; const e = NE(); e.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r.cloneRange()); return true; }
A.nf = el => {
  const k = el.dataset.k;
  if (k === 'next') findGo(FIND.i + 1); else if (k === 'prev') findGo(FIND.i - 1);
  else if (k === 'close') { $('#nfind').hidden = true; try { CSS.highlights?.delete('nfind'); CSS.highlights?.delete('nfind-cur'); } catch (x) { } }
  else if (k === 'toggle') { const r = $('#frrep'); r.hidden = !r.hidden; el.textContent = r.hidden ? '▸ Nahradiť' : '▾ Menej'; }
  else if (k === 'rep') { if (!FIND.hits.length) return; if (FIND.i < 0) findGo(0); if (!findSelect()) return; document.execCommand('insertText', false, $('#frp').value); noteSoon(); findAll(true); $('#frp').focus(); }
  else if (k === 'repall') { const n = FIND.hits.length; if (!n) return; const v = $('#frp').value, hits = FIND.hits.slice().reverse(); NE().focus(); hits.forEach(r => { const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('insertText', false, v); }); noteSoon(); findAll(false); toast(`Nahradených: ${n}`); }
};
document.addEventListener('keydown', e => { const q = e.target.closest?.('#nfind'); if (!q) return; if (e.key === 'Enter') { e.preventDefault(); if (e.target.id === 'frp') A.nf({ dataset: { k: 'rep' } }); else findGo(FIND.i + (e.shiftKey ? -1 : 1)); } if (e.key === 'Escape') { A.nf({ dataset: { k: 'close' } }); NE()?.focus(); } });

/* ---- obrázky: výber a zmena veľkosti ---- */
function showHandle(img) {
  hideHandle(); const sh = $('#nsheet'); if (!sh || !img) return; let x = 0, y = 0, o = img; while (o && o !== sh) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; }
  const h = document.createElement('div'); h.id = 'imgh'; h.className = 'imgh'; h.style.left = (x + img.offsetWidth - 9) + 'px'; h.style.top = (y + img.offsetHeight - 9) + 'px'; sh.append(h);
  h.addEventListener('pointerdown', ev => { ev.preventDefault(); h.setPointerCapture(ev.pointerId); const sx = ev.clientX, w0 = img.offsetWidth, z = (NV.zoom || 100) / 100; h.onpointermove = m => { img.style.width = Math.max(30, w0 + (m.clientX - sx) / z) + 'px'; img.style.height = 'auto'; img.removeAttribute('width'); img.removeAttribute('height'); h.style.left = (x + img.offsetWidth - 9) + 'px'; h.style.top = (y + img.offsetHeight - 9) + 'px'; }; h.onpointerup = () => { h.onpointermove = h.onpointerup = null; noteSoon(); showHandle(img); }; });
}
function hideHandle() { $('#imgh')?.remove(); }
document.addEventListener('click', e => {
  const ed = NE(); if (!ed) return;
  const g = e.target.closest?.('[data-goto]'); if (g) { ed.querySelector(`[data-hid="${g.dataset.goto}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (!e.target.closest?.('.nedcard')) return;
  const im = e.target.closest('#ned img'); ed.querySelectorAll('img.nsel').forEach(x => x.classList.remove('nsel')); const was = NCTX.imgEl; NCTX.imgEl = null; hideHandle();
  if (im) { im.classList.add('nsel'); NCTX.imgEl = im; showHandle(im); if (ui.rib !== 'img') { ui.rib = 'img'; } }
  else if (was && ui.rib === 'img') ui.rib = 'home';
  nSync(); updRibbon(); if (!!im !== !!was) drawRibbon();
});
document.addEventListener('mouseup', e => {
  if (!nPaint || !e.target.closest?.('#ned')) return; setTimeout(() => {
    const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return; const p = nPaint; nPaint = null; document.body.classList.remove('painting'); nSync();
    const q = c => { try { return document.queryCommandState(c); } catch (x) { return false; } };
    ['bold', 'italic', 'underline', 'strikeThrough'].forEach(c => { if (q(c) !== p[c]) document.execCommand(c); });
    document.execCommand('styleWithCSS', false, true); document.execCommand('fontName', false, p.font); document.execCommand('foreColor', false, p.color); if (p.bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(p.bg)) document.execCommand('hiliteColor', false, p.bg); setSizePt(Math.round(p.pt * 2) / 2); toast('Formát prenesený');
  }, 10);
});

/* ---- história verzií (len v tomto zariadení) ---- */
const nverKey = id => 'iustitia.nver.' + id;
function nVersions() { const n = curNote(); if (!n) return []; try { return JSON.parse(localStorage.getItem(nverKey(n.id))) || []; } catch (e) { return []; } }
function snapVersion(n, force) { try { const v = JSON.parse(localStorage.getItem(nverKey(n.id))) || [], last = v[0]; if (!force && last && (Date.now() - last.t < 180000 || last.html === n.html)) return; if (!n.html || n.html.length > 150000) return; v.unshift({ t: Date.now(), html: n.html, text: n.body || '' }); v.length = Math.min(v.length, 6); localStorage.setItem(nverKey(n.id), JSON.stringify(v)); } catch (e) { } }

/* ---- ukladanie ---- */
function tidyEditor() {
  const ed = NE(); if (!ed) return; const s = getSelection(), anc = s.rangeCount ? s.anchorNode : null;
  ed.querySelectorAll('p > ul, p > ol').forEach(l => { const p = l.parentElement; if (p.childNodes.length === 1) p.replaceWith(l); });
  ed.querySelectorAll('[style]').forEach(el => {
    if (anc && el.contains(anc)) return; const pf = el.parentElement ? getComputedStyle(el.parentElement).fontSize : '';
    if (el.style.fontSize === '12pt' && pf === '16px') el.style.removeProperty('font-size');
    if (!(el.getAttribute('style') || '').trim()) el.removeAttribute('style');
    if (el.tagName === 'SPAN' && !el.attributes.length) { while (el.firstChild) el.before(el.firstChild); el.remove(); }
  });
}
function noteSoon() { clearTimeout(nTimer); const sv = $('#nsave'); if (sv) { sv.textContent = 'Ukladá sa…'; sv.classList.add('busy'); } nTimer = setTimeout(flushNote, 500); }
function flushNote() {
  clearTimeout(nTimer); nTimer = null; const ed = NE(), n = curNote(); if (!ed || !n) return;
  tidyEditor(); renumFn(); hideHandle(); const had = NCTX.imgEl; ed.querySelectorAll('img.nsel').forEach(x => x.classList.remove('nsel'));
  n.html = ed.innerHTML; n.body = ed.innerText; n.updated = Date.now(); if (!n.created) n.created = n.updated; if (had) { had.classList.add('nsel'); showHandle(had); }
  save(); snapVersion(n); const l = $('#nlist'); if (l) l.innerHTML = noteListHtml(); const st = $('#nstat'); if (st) st.textContent = statText(n);
  const sv = $('#nsave'); if (sv) { sv.textContent = '✓ Uložené'; sv.classList.remove('busy'); } drawNavSoon();
}
Object.assign(A, {
  'note-add': () => { const n = { id: uid(), title: '', body: '', html: '', subjectId: ui.noteSubj && ui.noteSubj !== 'none' ? ui.noteSubj : '', updated: Date.now(), created: Date.now(), pg: {} }; S.notes.push(n); ui.noteSel = n.id; ui.noteNone = false; save(); render(); $('.nt')?.focus(); },
  'note-sel': el => { if (nTimer) flushNote(); ui.noteSel = el.dataset.id; ui.noteNone = false; render(); },
  'note-back': () => { if (nTimer) flushNote(); ui.noteSel = null; ui.noteNone = true; render(); },
  'note-del': async () => { if (!await ask('Zmazať túto poznámku?', 'Zmazať')) return; try { localStorage.removeItem(nverKey(ui.noteSel)); } catch (e) { } S.notes = S.notes.filter(n => n.id !== ui.noteSel); ui.noteSel = null; ui.noteNone = false; save(); render(); }
});
document.addEventListener('input', e => { if (e.target.id !== 'ned') return; fixFonts(); const ed = NE(); if (ed.firstChild && ed.firstChild.nodeType === 3) normRoot(); drawNavSoon(); });
document.addEventListener('selectionchange', () => { const ed = NE(); if (ed && document.activeElement === ed) updRibbon(); });
document.addEventListener('dragover', e => { if (e.target.closest?.('#ned') && [...(e.dataTransfer?.items || [])].some(i => i.kind === 'file')) e.preventDefault(); });
document.addEventListener('drop', e => { const f = e.target.closest?.('#ned') && [...(e.dataTransfer?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); resizeImg(f).then(u => nIns(`<img src="${u}" alt="">`)); } });

/* ---- klávesové skratky a automatické opravy ---- */
function textBefore() { const s = getSelection(); if (!s.rangeCount) return ''; const r = s.getRangeAt(0), b = (r.startContainer.nodeType === 3 ? r.startContainer.parentElement : r.startContainer).closest(NBLK); if (!b) return ''; const rr = document.createRange(); rr.selectNodeContents(b); rr.setEnd(r.startContainer, r.startOffset); return rr.toString(); }
function autoFormat() {
  const t = textBefore(), b = nAnchor()?.closest(NBLK), del = k => { for (let i = 0; i < k; i++) document.execCommand('delete'); }, inLi = b && b.tagName === 'LI'; let m;
  if (/^[-*]$/.test(t) && b && !inLi) { del(1); document.execCommand('insertUnorderedList'); return true; }
  if (/^\d{1,2}[.)]$/.test(t) && b && !inLi) { del(t.length); document.execCommand('insertOrderedList'); return true; }
  if ((m = /^(#{1,4})$/.exec(t)) && b && !inLi) { del(m[1].length); nSync(); NR.style('h' + m[1].length); return true; }
  if (t === '>' && b && !inLi) { del(1); nSync(); NR.style('quote'); return true; }
  if ((m = /(https?:\/\/[^\s]+)$/i.exec(t))) { del(m[1].length); document.execCommand('insertHTML', false, `<a href="${esc(m[1])}" target="_blank" rel="noopener">${esc(m[1])}</a>&nbsp;`); return true; }
  if (/(^|\s)-$/.test(t) && !/^-$/.test(t)) { del(1); document.execCommand('insertText', false, '– '); return true; }
  const rep = [[/\(c\)$/i, '©', 3], [/\(r\)$/i, '®', 3], [/\(tm\)$/i, '™', 4], [/\.\.\.$/, '…', 3], [/->$/, '→', 2], [/<-$/, '←', 2], [/=>$/, '⇒', 2], [/(^|\s)1\/2$/, '½', 3], [/(^|\s)1\/4$/, '¼', 3], [/(^|\s)3\/4$/, '¾', 3], [/--$/, '–', 2]];
  for (const [re, ch, k] of rep) if (re.test(t)) { del(k); document.execCommand('insertText', false, ch); return false; }
  return false;
}
document.addEventListener('keydown', e => {
  const ed = e.target.closest?.('#ned'); if (!ed) return; const ctrl = e.ctrlKey || e.metaKey, k = e.key;
  if (ctrl && !e.altKey) {
    const lk = k.toLowerCase(), M = { k: () => NR.link(), f: () => openFind(false), h: () => openFind(true), e: () => nDo('justifyCenter'), l: () => nDo(e.shiftKey ? 'insertUnorderedList' : 'justifyLeft'), r: () => nDo('justifyRight'), j: () => nDo('justifyFull'), s: () => { flushNote(); toast('✓ Uložené'); }, p: () => nPrint(), '[': () => NR.sizeDown(), ']': () => NR.sizeUp(), '=': () => nDo(e.shiftKey ? 'superscript' : 'subscript'), '+': () => nDo('superscript'), enter: () => NR.pgbrk() };
    if (M[lk]) { e.preventDefault(); M[lk](); return; }
    if (e.shiftKey && (k === '>' || k === '.')) { e.preventDefault(); NR.sizeUp(); return; } if (e.shiftKey && (k === '<' || k === ',')) { e.preventDefault(); NR.sizeDown(); return; }
  }
  if (e.ctrlKey && e.altKey && /^[0-6]$/.test(k)) { e.preventDefault(); NR.style(k === '0' ? 'normal' : 'h' + k); return; }
  if (!NV.auto || ctrl || e.altKey || e.isComposing) return;
  if (k === '"' || k === "'") { const s = getSelection(); if (!s.isCollapsed) return; const pre = textBefore(), open = !pre || /[\s(\[{„‚–—]$/.test(pre); e.preventDefault(); document.execCommand('insertText', false, k === '"' ? (open ? '„' : '“') : (open ? '‚' : '’')); return; }
  if (k === ' ' && autoFormat()) e.preventDefault();
});

/* ---- tlač a export ---- */
function nPageCss(n) { const p = pgOf(n); return `@page{size:${p.size} ${p.orient === 'l' ? 'landscape' : 'portrait'};margin:${(NMARG[p.margin] || NMARG.normal).map(x => x + 'mm').join(' ')}}`; }
function nFullHtml(n, o = {}) {
  const p = pgOf(n), m = NMARG[p.margin] || NMARG.normal, clone = NE().cloneNode(true); clone.querySelectorAll('img.nsel').forEach(x => x.classList.remove('nsel')); clone.querySelectorAll('[contenteditable]').forEach(x => x.removeAttribute('contenteditable')); clone.querySelectorAll('.pgbrk').forEach(x => x.style.borderTop = '0');
  const body = `<h1 class="doc-title">${esc(n.title || 'Poznámka')}</h1>` + clone.innerHTML;
  const fixed = o.word ? '' : `${p.hdr ? `<div class="phd">${esc(p.hdr)}</div>` : ''}${(p.ftr || p.pnum) ? `<div class="pft">${esc(p.ftr || '')}</div>` : ''}${p.wm ? `<div class="pwm">${esc(p.wm)}</div>` : ''}`;
  return `<!doctype html><html lang="sk" ${o.word ? 'xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"' : ''}><head><meta charset="utf-8"><title>${esc(n.title || 'Poznámka')}</title><style>${nPageCss(n)}body{font:12pt/1.55 Calibri,'Segoe UI',Arial,sans-serif;color:#000;margin:0}.doc-title{font:700 22pt Georgia,serif;color:#1b2540;margin:0 0 .5em}${nCss('body')}${o.word ? '' : `.phd,.pft{position:fixed;left:0;right:0;font-size:9pt;color:#666}.phd{top:-${m[0] / 2}mm}.pft{bottom:-${m[2] / 2}mm}${p.pnum ? '.pft::after{content:" Strana " counter(page)}' : ''}.pwm{position:fixed;top:40%;left:0;right:0;text-align:center;font:700 90pt Arial;color:rgba(0,0,0,.07);transform:rotate(-30deg);z-index:-1}`}${p.cols > 1 ? `.cols{column-count:${p.cols};column-gap:10mm}` : ''}.cmt{background:none;border:0}</style></head><body>${fixed}<div class="${p.cols > 1 ? 'cols' : ''}">${body}</div></body></html>`;
}
function nPrint() {
  flushNote(); const n = curNote(); if (!n) return; const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.append(f);
  const d = f.contentDocument; d.open(); d.write(nFullHtml(n)); d.close(); setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 3000); }, 400);
}
function htmlToMd(root) {
  const walk = (el, ctx = {}) => [...el.childNodes].map(c => {
    if (c.nodeType === 3) return c.nodeValue.replace(/\n/g, ' '); if (c.nodeType !== 1) return ''; const t = c.tagName.toLowerCase(), inner = () => walk(c, ctx);
    if (/^h[1-6]$/.test(t)) return '\n\n' + '#'.repeat(+t[1]) + ' ' + inner().trim() + '\n\n'; if (t === 'p' || t === 'div') return '\n\n' + inner().trim() + '\n\n'; if (t === 'br') return '  \n'; if (t === 'b' || t === 'strong') return '**' + inner() + '**'; if (t === 'i' || t === 'em') return '*' + inner() + '*'; if (t === 's' || t === 'strike') return '~~' + inner() + '~~';
    if (t === 'a') return `[${inner()}](${c.getAttribute('href') || ''})`; if (t === 'hr') return '\n\n---\n\n'; if (t === 'blockquote') return '\n\n' + inner().trim().split('\n').map(l => '> ' + l).join('\n') + '\n\n'; if (t === 'pre') return '\n\n```\n' + c.textContent + '\n```\n\n'; if (t === 'img') return c.src.startsWith('data:') ? '' : `![${c.alt || ''}](${c.src})`;
    if (t === 'ul' || t === 'ol') return '\n' + [...c.children].map((li, i) => (t === 'ol' ? (i + 1) + '. ' : '- ') + walk(li, ctx).trim().replace(/\n+/g, '\n  ')).join('\n') + '\n';
    if (t === 'table') { const rows = [...c.rows].map(r => [...r.cells].map(x => x.textContent.trim().replace(/\|/g, '\\|') || ' ')); if (!rows.length) return ''; return '\n\n| ' + rows[0].join(' | ') + ' |\n|' + rows[0].map(() => '---').join('|') + '|\n' + rows.slice(1).map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n\n'; }
    if (t === 'input') return c.checked ? '[x] ' : '[ ] '; return inner();
  }).join('');
  return walk(root).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
async function nExport(v) {
  flushNote(); const n = curNote(); if (!n) return; const nm = (n.title || 'poznamka').replace(/[\\/:*?"<>|]/g, '_');
  if (v === 'txt') return downloadBlob(new Blob(['﻿' + (n.title ? n.title + '\n\n' : '') + NE().innerText], { type: 'text/plain' }), nm + '.txt');
  if (v === 'md') return downloadBlob(new Blob([(n.title ? '# ' + n.title + '\n\n' : '') + htmlToMd(NE())], { type: 'text/markdown' }), nm + '.md');
  if (v === 'html') return downloadBlob(new Blob([nFullHtml(n)], { type: 'text/html' }), nm + '.html');
  if (v === 'doc') return downloadBlob(new Blob(['﻿' + nFullHtml(n, { word: true })], { type: 'application/msword' }), nm + '.doc');
  if (v === 'docx') { try { downloadBlob(await noteDocx(n), nm + '.docx'); } catch (e) { logErr('docx', e); toast('Export do .docx zlyhal: ' + e.message); } }
}

/* ---- export do .docx (skutočný Word súbor, bez knižníc) ---- */
function crc32(u8) { let c, crc = -1; if (!crc32.t) { crc32.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crc32.t[n] = c; } } for (let i = 0; i < u8.length; i++) crc = crc32.t[(crc ^ u8[i]) & 255] ^ (crc >>> 8); return (crc ^ -1) >>> 0; }
function zipStore(files, mime) {
  const enc = new TextEncoder(), parts = [], cd = []; let off = 0; const d = new Date(), dt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dd = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  files.forEach(f => {
    const nm = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data), sz = data.length;
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(h.buffer), nm, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cd.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + sz;
  });
  const cdSize = cd.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, new Uint8Array(e.buffer)], { type: mime });
}
async function noteDocx(n) {
  const e = NE(), rels = [], media = [], X = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  let rid = 20, imgId = 1; const tw = px => Math.round(px * 15);
  const hex = (c, skipClear) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(',').map(x => parseFloat(x)); if (p.length > 3 && p[3] === 0) return null; if (skipClear && p.length > 3 && p[3] < .3) return null; return p.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase(); };
  const rPr = el => {
    const cs = getComputedStyle(el), fam = (cs.fontFamily.split(',')[0] || '').replace(/["']/g, '').trim(), td = cs.textDecorationLine || ''; let p = '';
    if (fam) p += `<w:rFonts w:ascii="${X(fam)}" w:hAnsi="${X(fam)}" w:cs="${X(fam)}"/>`; if (+cs.fontWeight >= 600) p += '<w:b/>'; if (cs.fontStyle === 'italic') p += '<w:i/>'; if (td.includes('line-through')) p += '<w:strike/>';
    const col = hex(cs.color); if (col && col !== '000000') p += `<w:color w:val="${col}"/>`; p += `<w:sz w:val="${Math.round(parseFloat(cs.fontSize) * 0.75 * 2)}"/>`; if (td.includes('underline')) p += '<w:u w:val="single"/>';
    const bg = hex(cs.backgroundColor, true); if (bg && bg !== 'FFFFFF') p += `<w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>`; if (el.closest('sup')) p += '<w:vertAlign w:val="superscript"/>'; else if (el.closest('sub')) p += '<w:vertAlign w:val="subscript"/>';
    return p ? `<w:rPr>${p}</w:rPr>` : '';
  };
  const b64 = u => { const m = /^data:(image\/(png|jpe?g|gif));base64,(.+)$/i.exec(u); if (!m) return null; const bin = atob(m[3]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return { ext: m[2].toLowerCase().replace('jpeg', 'jpg'), data: a }; };
  const imgRun = im => {
    const b = b64(im.src); if (!b) return `<w:r><w:t xml:space="preserve">${X(im.alt ? '[' + im.alt + ']' : '[obrázok]')}</w:t></w:r>`;
    const id = imgId++, rd = 'rId' + (rid++), cx = Math.round((im.offsetWidth || 300) * 9525), cy = Math.round((im.offsetHeight || 200) * 9525);
    media.push({ name: `word/media/image${id}.${b.ext}`, data: b.data }); rels.push(`<Relationship Id="${rd}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${id}.${b.ext}"/>`);
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Obrázok ${id}" descr="${X(im.alt || '')}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="image${id}.${b.ext}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rd}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  };
  const inline = el => [...el.childNodes].map(c => {
    if (c.nodeType === 3) { const t = c.nodeValue.replace(/[\r\n]+/g, ' '); return t ? `<w:r>${rPr(c.parentElement)}<w:t xml:space="preserve">${X(t)}</w:t></w:r>` : ''; }
    if (c.nodeType !== 1) return ''; const t = c.tagName;
    if (t === 'BR') return '<w:r><w:br/></w:r>'; if (t === 'IMG') return imgRun(c); if (t === 'INPUT') return `<w:r><w:t>${c.checked ? '☑ ' : '☐ '}</w:t></w:r>`; if (t === 'SVG' || t === 'svg') return '';
    if (/^(UL|OL|TABLE|DIV|P|H[1-6]|BLOCKQUOTE|PRE)$/.test(t) && !c.classList.contains('frac')) return '';
    if (t === 'A' && c.getAttribute('href') && /^https?:/i.test(c.getAttribute('href'))) { const rd = 'rId' + (rid++); rels.push(`<Relationship Id="${rd}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${X(c.getAttribute('href'))}" TargetMode="External"/>`); return `<w:hyperlink r:id="${rd}">${inline(c)}</w:hyperlink>`; }
    return inline(c);
  }).join('');
  const para = (el, o = {}) => {
    const cs = getComputedStyle(el), al = cs.textAlign, jc = al === 'center' ? 'center' : al === 'right' || al === 'end' ? 'right' : al === 'justify' ? 'both' : 'left';
    const ind = tw((parseFloat(cs.marginLeft) || 0) + (parseFloat(cs.paddingLeft) || 0) + (o.ind || 0)), first = parseFloat(cs.textIndent) || 0, bef = tw(parseFloat(cs.marginTop) || 0), aft = tw(parseFloat(cs.marginBottom) || 0), lh = parseFloat(cs.lineHeight), fs = parseFloat(cs.fontSize), line = isFinite(lh) && fs ? Math.round(lh / fs * 240) : 276;
    const bg = hex(cs.backgroundColor, true), shd = bg && bg !== 'FFFFFF' ? `<w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>` : '', bl = parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none' ? `<w:pBdr><w:left w:val="single" w:sz="18" w:space="6" w:color="${hex(cs.borderLeftColor) || '999999'}"/></w:pBdr>` : '';
    const pPr = `<w:pPr>${bl}${shd}<w:spacing w:before="${bef}" w:after="${aft}" w:line="${line}" w:lineRule="auto"/><w:ind w:left="${ind + (o.hang || 0)}" ${o.hang ? `w:hanging="${o.hang}"` : (first ? `w:firstLine="${tw(first)}"` : '')}/><w:jc w:val="${jc}"/>${/^H[1-6]$/.test(el.tagName) ? `<w:outlineLvl w:val="${+el.tagName[1] - 1}"/>` : ""}</w:pPr>`;
    return `<w:p>${pPr}${o.prefix ? `<w:r>${rPr(el)}<w:t xml:space="preserve">${X(o.prefix)}</w:t></w:r><w:r><w:tab/></w:r>` : ''}${inline(el)}</w:p>`;
  };
  const hasBlk = el => [...el.children].some(c => /^(UL|OL|TABLE|DIV|P|H[1-6]|BLOCKQUOTE|PRE|HR)$/.test(c.tagName) && !c.classList.contains('frac'));
  function cellXml(c) { return hasBlk(c) ? walk(c, 0) || '<w:p/>' : para(c); }
  function tableXml(t) {
    const none = t.classList.contains('tb-none'), bd = none ? '' : '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="999999"/>`).join('') + '</w:tblBorders>';
    const rows = [...t.rows], cols = rows[0] ? [...rows[0].cells].reduce((a, c) => a + (c.colSpan || 1), 0) : 1, grid = Array.from({ length: cols }, () => `<w:gridCol w:w="${Math.round(9000 / cols)}"/>`).join(''), pend = []; let out = '';
    rows.forEach(r => {
      let col = 0, tcs = ''; const place = () => { while (pend[col] > 0) { tcs += `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/><w:vMerge/></w:tcPr><w:p/></w:tc>`; pend[col]--; col++; } };
      [...r.cells].forEach(c => { place(); const span = c.colSpan || 1, bg = hex(getComputedStyle(c).backgroundColor, true); tcs += `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}${c.rowSpan > 1 ? '<w:vMerge w:val="restart"/>' : ''}${bg && bg !== 'FFFFFF' ? `<w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>` : ''}</w:tcPr>${cellXml(c)}</w:tc>`; if (c.rowSpan > 1) pend[col] = c.rowSpan - 1; col += span; });
      place(); out += `<w:tr>${tcs}</w:tr>`;
    });
    return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>${bd}<w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${out}</w:tbl><w:p/>`;
  }
  function listXml(l, depth) {
    const ord = l.tagName === 'OL', ls = getComputedStyle(l).listStyleType; let i = 0, out = '';
    [...l.children].forEach(li => { if (li.tagName !== 'LI') return; i++; const alpha = ls.includes('alpha') ? String.fromCharCode(96 + ((i - 1) % 26 + 1)) : String(i), pre = ls === 'none' || li.querySelector(':scope > input[type=checkbox]') ? '' : ord ? alpha + '.' : depth ? '–' : '•';
      out += para(li, { prefix: pre || undefined, ind: depth * 24 + 18, hang: 18 * 15 }); [...li.children].filter(c => /^(UL|OL)$/.test(c.tagName)).forEach(c => out += listXml(c, depth + 1)); });
    return out;
  }
  function walk(root, depth) {
    let out = '';
    [...root.children].forEach(c => {
      const t = c.tagName;
      if (c.classList.contains('pgbrk')) out += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      else if (t === 'TABLE') out += tableXml(c); else if (t === 'UL' || t === 'OL') out += listXml(c, depth);
      else if (t === 'HR') out += '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="1" w:color="999999"/></w:pBdr></w:pPr></w:p>';
      else if (t === 'FIGURE') out += `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>${inline(c)}</w:p>${c.querySelector('figcaption') ? para(c.querySelector('figcaption')) : ''}`;
      else if (/^(P|H[1-6]|BLOCKQUOTE|PRE)$/.test(t)) { if (hasBlk(c) && !c.querySelector(':scope > br')) out += walk(c, depth); else out += para(c); }
      else if (t === 'DIV' || t === 'SECTION') { if (hasBlk(c)) out += walk(c, depth); else if (c.textContent.trim() || c.querySelector('img')) out += para(c); }
    });
    return out;
  }
  const clone = NE(); const body = para(Object.assign(document.createElement('h1'), { textContent: n.title || 'Poznámka' }), {}).replace(/<w:rPr>.*?<\/w:rPr>/g, '<w:rPr><w:b/><w:sz w:val="44"/></w:rPr>') + walk(clone, 0);
  const pg = pgOf(n), d = pgPx(n), mm = x => Math.round(x * 56.693), mg = (NMARG[pg.margin] || NMARG.normal);
  const W = d.w / MM, H = d.h / MM;
  let hfRefs = '', extra = [], ct = '';
  if (pg.hdr) { extra.push({ name: 'word/header1.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="666666"/></w:rPr><w:t xml:space="preserve">${X(pg.hdr)}</w:t></w:r></w:p></w:hdr>` }); rels.push('<Relationship Id="rIdH1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>'); hfRefs += '<w:headerReference w:type="default" r:id="rIdH1"/>'; ct += '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'; }
  if (pg.ftr || pg.pnum) { extra.push({ name: 'word/footer1.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/><w:color w:val="666666"/></w:rPr><w:t xml:space="preserve">${X(pg.ftr || '')}${pg.ftr && pg.pnum ? '   ·   ' : ''}${pg.pnum ? 'Strana ' : ''}</w:t></w:r>${pg.pnum ? '<w:r><w:rPr><w:sz w:val="18"/><w:color w:val="666666"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>' : ''}</w:p></w:ftr>` }); rels.push('<Relationship Id="rIdF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'); hfRefs += '<w:footerReference w:type="default" r:id="rIdF1"/>'; ct += '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'; }
  const sect = `<w:sectPr>${hfRefs}<w:pgSz w:w="${mm(W)}" w:h="${mm(H)}" ${pg.orient === 'l' ? 'w:orient="landscape"' : ''}/><w:pgMar w:top="${mm(mg[0])}" w:right="${mm(mg[1])}" w:bottom="${mm(mg[2])}" w:left="${mm(mg[3])}" w:header="709" w:footer="709" w:gutter="0"/>${pg.cols > 1 ? `<w:cols w:num="${pg.cols}" w:space="425"/>` : ''}</w:sectPr>`;
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  const files = [
    { name: '[Content_Types].xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>${ct}</Types>` },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/document.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${body}${sect}</w:body></w:document>` },
    { name: 'word/_rels/document.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>` },
    ...extra, ...media
  ];
  return zipStore(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

/* ---- import (.docx, .txt, .html, .md) ---- */
function mdToHtml(md) {
  const lines = md.replace(/\r/g, '').split('\n'), out = []; let list = null, code = false, buf = [];
  const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/~~([^~]+)~~/g, '<s>$1</s>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const endList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  lines.forEach(l => {
    if (/^```/.test(l)) { if (code) { out.push('<pre>' + esc(buf.join('\n')) + '</pre>'); buf = []; code = false; } else { endList(); code = true; } return; } if (code) { buf.push(l); return; }
    let m; if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { endList(); out.push(`<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`); }
    else if ((m = /^\s*[-*+]\s+(?:\[( |x)\]\s+)?(.*)$/.exec(l))) { if (list !== 'ul') { endList(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${m[1] ? `<input type="checkbox" ${m[1] === 'x' ? 'checked' : ''}> ` : ''}${inl(m[2])}</li>`); }
    else if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(l))) { if (list !== 'ol') { endList(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inl(m[1])}</li>`); }
    else if (/^>\s?/.test(l)) { endList(); out.push(`<blockquote>${inl(l.replace(/^>\s?/, ''))}</blockquote>`); } else if (/^---+$/.test(l.trim())) { endList(); out.push('<hr>'); } else if (!l.trim()) endList(); else { endList(); out.push(`<p>${inl(l)}</p>`); }
  }); endList(); return out.join('');
}
async function importNote(f) {
  try {
    let html = '', name = f.name.replace(/\.[^.]+$/, '');
    if (/\.docx$/i.test(f.name)) { await loadScript('vendor/mammoth.browser.min.js'); html = (await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() })).value; }
    else if (/\.html?$/i.test(f.name)) { const d = new DOMParser().parseFromString(await f.text(), 'text/html'); html = d.body.innerHTML; }
    else if (/\.md$/i.test(f.name)) html = mdToHtml(await f.text());
    else html = (await f.text()).replace(/\r/g, '').split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
    const n = { id: uid(), title: name, html: sanitize(html), body: '', subjectId: '', updated: Date.now(), created: Date.now(), pg: {} }; S.notes.push(n); ui.noteSel = n.id; ui.noteNone = false; save(); render();
    const e = NE(); if (e) { n.body = e.innerText; flushNote(); } toast('Importované: ' + f.name);
  } catch (e) { logErr('import', e); toast('Import zlyhal: ' + e.message); }
}

/* ---- inicializácia editora po vykreslení ---- */
function nInit() {
  const e = NE(); if (!e || !curNote()) return; normRoot(); applyPaper(); drawNav(); try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (x) { } updRibbon();
}
const renderN0 = render;
render = function () { renderN0(); if (route === 'poznamky') { try { nInit(); } catch (e) { logErr('poznamky', e); } } };
window.addEventListener('resize', () => { if (route === 'poznamky') applyPaper(); });

/* ====================== SPRÁVANIE AKO APPKA NA TELEFÓNE ====================== */
function ask(msg, yes = 'Potvrdiť') {
  return new Promise(res => {
    const d = Object.assign(document.createElement('dialog'), { className: 'modal ask' });
    d.innerHTML = `<p>${esc(msg)}</p><div class="row end"><button type="button" class="btn ghost" data-n>Zrušiť</button><button type="button" class="btn danger" data-y>${esc(yes)}</button></div>`;
    let ok = false;
    d.querySelector('[data-y]').onclick = () => { ok = true; d.close(); };
    d.querySelector('[data-n]').onclick = () => d.close();
    d.addEventListener('close', () => { d.remove(); res(ok); });
    document.body.append(d); d.showModal();
  });
}
const isPhone = () => matchMedia('(max-width:820px)').matches;
/* tlačidlo / gesto Späť: najprv zavrie otvorené okno alebo poznámku, až potom mení obrazovku */
let dlgSeq = 0;
const showModal0 = HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal = function () {
  showModal0.call(this); if (!isPhone()) return;
  const id = ++dlgSeq; this.dataset.iu = id; history.pushState({ iuDlg: id }, '');
  this.addEventListener('close', () => { if (history.state?.iuDlg === id) history.back(); }, { once: true });
};
addEventListener('popstate', () => {
  const d = [...document.querySelectorAll('dialog[open][data-iu]')].pop();
  if (d) {
    const id = +d.dataset.iu; if (history.state?.iuDlg === id) return;
    history.pushState({ iuDlg: id }, '');   // ak okno odmietne zatvorenie (neuložené zmeny), ostane všetko tak ako bolo
    if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close();
    return;
  }
  if (isPhone() && !history.state?.iuNote && $('.nwrap.edit')) $('.nback')?.click();
});
const renderApp0 = render;
render = function () {
  renderApp0();
  if (!isPhone() || document.querySelector('dialog[open]')) return;
  const editing = !!$('.nwrap.edit');
  if (editing && !history.state?.iuNote) history.pushState({ iuNote: 1 }, '');
  else if (!editing && history.state?.iuNote) history.back();
};
/* prepínanie sekcií neukladá dlhú históriu: Späť zo sekcie vedie na Prehľad a potom von z appky */
document.addEventListener('click', e => {
  const a = e.target.closest?.('.side nav a[href^="#"], #moresheet a[href^="#"]');
  if (!a || !isPhone()) return;
  const href = a.getAttribute('href'), go = () => (route === 'prehlad' ? (location.hash = href) : location.replace(href));
  if (history.state?.iuDlg) {   // z ponuky „Viac“: najprv odstráň záznam otvoreného okna z histórie
    e.preventDefault(); history.replaceState(null, ''); addEventListener('popstate', go, { once: true }); history.back(); return;
  }
  if (route !== 'prehlad') { e.preventDefault(); go(); }
});
