/* Core: loads the data, keeps what was tried on this device, and draws the current screen.
   Each feature lives in its own file and adds its screens with PE.screen(). */
const PE = (() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Puts values into a sentence such as "Check again on {d}." and escapes the result. */
  const say = (text, v = {}) => esc(text.replace(/\{(\w+)\}/g, (m, k) => v[k]));

  /* Only these things are saved, and only on this device: actions, class totals, answer counts and edited content.
     Student answers are added to a counter. No name, time or single answer is kept. */
  const KEY = 'everyone-plays-1';
  const fresh = () => ({ plans: {}, voice: {}, votes: {}, effort: [], activities: {}, modules: {} });
  let store = fresh();
  try { store = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

  let role = null;
  try { role = sessionStorage.getItem('role'); } catch (e) {}
  const setRole = r => { role = r; try { r ? sessionStorage.setItem('role', r) : sessionStorage.removeItem('role'); } catch (e) {} };

  const api = { $, $$, esc, say, save, fresh, on: {}, submit: {}, journeys: {}, screens: {}, get store() { return store; }, set store(s) { store = s; }, get role() { return role; }, setRole };
  api.screen = (name, draw) => { api.screens[name] = draw; };

  /* Data helpers */
  api.band = id => api.D.gradeBands.find(b => b.id === id);
  api.groups = () => api.D.genderGroups.filter(g => g.showInComparison);
  api.vals = (check, band, measure) => api.D.equityRecords.find(r => r.check === check && r.gradeBand === band && r.measure === measure).values;
  api.activities = () => merge(api.D.activities, store.activities);
  api.modules = () => merge(api.D.wellbeingModules, store.modules);
  const merge = (base, mine) => [...base.map(x => mine[x.id] || x), ...Object.values(mine).filter(x => !base.some(b => b.id === x.id))];
  api.art = (name, cls = '', alt = '') => `<img src="${api.pictures?.[name] || `art/${name}.webp`}" alt="${esc(alt)}" class="${cls}" ${api.sizes[name] ? `width="${api.sizes[name][0]}" height="${api.sizes[name][1]}"` : ''}>`;
  api.artFor = a => api.D.activities.some(x => x.id === a.id) ? a.id : 'toolkit';
  api.sizes = {};
  api.mark = id => `<svg class="mk" width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true">${id === 'girls' ? '<circle r="7" fill="#FFC928" stroke="#20242C" stroke-width="1.5"/>' : '<rect x="-6" y="-6" width="12" height="12" fill="#fff" stroke="#20242C" stroke-width="2.5"/>'}</svg>`;
  api.bandPick = (cur, items, attr) => `<div class="seg" role="group" aria-label="${esc(api.C.band)}">${items.map(b => `<button type="button" data-do="${attr}" data-v="${b.id}" aria-pressed="${b.id === cur}">${esc(b.label)}</button>`).join('')}</div>`;
  api.head = (tone, title, intro, art, back) => `<section class="head ${tone}"><div class="wrap"><div>${back ? `<a class="back" href="#${back[0]}">&larr; ${esc(back[1])}</a>` : ''}<h1 tabindex="-1">${title}</h1>${intro ? `<p>${intro}</p>` : ''}</div>${art ? api.art(art) : ''}</div></section>`;

  /* Dates */
  const WEEKS = 6;
  api.day = ms => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  api.due = ms => { const d = new Date(ms); d.setDate(d.getDate() + WEEKS * 7); return api.day(d); };

  /* A journey is: problem, action, later check. Equal access and student voice both use it.
     PE.journeys.<kind>(param) returns what is different: titles, actions, pictures and numbers. */
  const journey = id => { const i = id.indexOf('-'); return { id, ...api.journeys[id.slice(0, i)](id.slice(i + 1)) }; };
  api.journey = journey;
  api.planOf = id => store.plans[id];
  api.actionOf = j => j.actions.find(a => a.id === store.plans[j.id].act);
  api.planLine = (id, v, none) => { const p = store.plans[id], T = api.C.journey; return !p ? esc(none) : p.stage === 'running' ? say(T.dueOn, { d: api.due(p.from) }) : say(p.stage === 'kept' ? T.kept : T.checked, v); };
  api.openJourney = id => { const p = store.plans[id]; return !p ? journey(id).home : (p.stage === 'running' ? 'run-' : 'later-') + id; };
  /* Shows where the teacher is in the journey: the gap, the action, the later check. */
  api.steps = (now, tone) => { const T = api.C.journey.steps; return `<div class="wrap"><ol class="path" aria-label="${esc(T.label)}">${[T.first[tone], T.action[tone], T.check].map((s, i) => `<li ${i + 1 === now ? 'aria-current="step"' : ''} class="${i + 1 < now ? 'past' : ''}"><b>${i + 1}</b>${esc(s)}</li>`).join('')}</ol></div>`; };
  let laterTab = 'later';
  api.screen('act', id => { const j = journey(id), T = api.C.journey, p = store.plans[id];
    return api.head(j.tone, esc(T.title), `${esc(j.title)}: ${j.problem}`, null, [j.home, j.title]) + api.steps(2, j.tone) + `<div class="wrap page narrow">${j.care || ''}${j.why ? `<div class="why"><h2>${esc(T.whyTitle)}</h2><p>${j.why}</p><p class="small">${esc(T.whyLimit)}</p></div>` : ''}<form data-form="plan" data-id="${esc(id)}" class="col"><fieldset><legend>${esc(T.legend)}</legend>${j.actions.map(a => `<label class="act"><input type="radio" name="act" value="${a.id}" ${p && p.act === a.id ? 'checked' : ''}><span><b>${esc(a.title)}</b>${esc(a.how)}</span></label>`).join('')}</fieldset><p class="err" role="alert"></p><p>${say(T.review, { d: api.due(Date.now()) })}</p><div class="btns"><button>${esc(T.save)}</button></div><p class="small">${esc(T.note)}</p></form></div>`; });
  api.submit.plan = f => { const c = $('input[name=act]:checked', f); if (!c) return fail(f, api.C.journey.pick, 'input[name=act]'); store.plans[f.dataset.id] = { act: c.value, from: Date.now(), stage: 'running' }; save(); go('run-' + f.dataset.id); };
  api.screen('run', id => { const p = store.plans[id]; if (!p) return go(journey(id).home); const j = journey(id), a = api.actionOf(j), T = api.C.journey;
    return api.head(j.tone, esc(T.running), esc(j.title), null, j.list) + api.steps(2, j.tone) + `<div class="wrap page two"><div class="col">${j.picture('start')}</div><div class="col"><div class="plan"><h2>${esc(a.title)}</h2><p>${esc(a.how)}</p></div><p>${say(T.runText, { s: api.day(p.from), d: api.due(p.from) })}</p><div class="btns"><button data-do="skip" data-v="${esc(id)}">${esc(T.skip)}</button><a class="btn alt" href="#act-${esc(id)}">${esc(T.change)}</a></div><p class="small">${esc(T.skipNote)}</p></div></div>`; });
  api.on.skip = b => { store.plans[b.dataset.v].stage = 'checked'; laterTab = 'later'; save(); go('later-' + b.dataset.v); };
  api.screen('later', id => { const p = store.plans[id]; if (!p) return go(journey(id).home); if (p.stage === 'running') return go('run-' + id); const j = journey(id), T = api.C.journey, C = api.C;
    return api.head(j.tone, j.outcome, esc(j.title), null, j.list) + api.steps(3, j.tone) + `<div class="wrap page two"><div class="col">${`<div class="seg" role="group">${['start', 'later'].map(x => `<button data-do="tab" data-v="${x}" aria-pressed="${x === laterTab}">${esc(C[x])}</button>`).join('')}</div>`}${j.picture(laterTab)}</div>
    <div class="col">${j.table}<div class="plan"><p class="small">${esc(T.action)}</p><h2>${esc(api.actionOf(j).title)}</h2></div><p><b>${esc(T.next)}</b></p><div class="btns"><button data-do="keep" data-v="${esc(id)}">${esc(T.keep)}</button><a class="btn alt" href="#act-${esc(id)}">${esc(T.other)}</a></div><p class="small">${esc(T.proof)}</p></div></div>${j.more ? `<div class="wrap page more">${j.more}</div>` : ''}`; });
  api.on.tab = b => { laterTab = b.dataset.v; api.glide(`[data-do=tab][data-v=${b.dataset.v}]`); };
  api.on.keep = b => { store.plans[b.dataset.v].stage = 'kept'; save(); go(journey(b.dataset.v).list[0]); };
  const fail = (f, text, focus) => { $('.err', f).textContent = text; $('.err', f).classList.remove('done'); if (focus) $(focus, f)?.focus(); };
  api.fail = fail;

  /* Screens and navigation. The part before the first "-" is the screen, the rest is what it shows. */
  const NAV = { teacher: ['teacher', 'gaps', 'activities', 'voice', 'wellbeing'], leader: ['progress', 'gaps', 'voice'], admin: ['admin', 'activities', 'wellbeing'] };
  const GROUP = { act: 'x', run: 'x', later: 'x', gap: 'gaps', record: 'teacher', activity: 'activities', theme: 'voice', module: 'wellbeing', edit: 'admin' };
  const ICON = { teacher: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', gaps: 'M3 5h18v14H3zM12 5v14M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', activities: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c4 5 4 13 0 18M12 3c-4 5-4 13 0 18', voice: 'M4 5h16v11H11l-5 4v-4H4z', wellbeing: 'M12 20C5 15 3 11 5 7.500c2-3 5.500-2 7 1 1.500-3 5-4 7-1 2 3.500 0 7.500-7 12.500z', progress: 'M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7', admin: 'M4 20l1-5L16 4l4 4L9 19z' };
  const now = () => { const h = decodeURIComponent(location.hash.slice(1)), i = h.indexOf('-'), n = i < 0 ? h : h.slice(0, i); return api.screens[n] ? [n, i < 0 ? '' : h.slice(i + 1)] : ['', '']; };
  function chrome(name, param) {
    const C = api.C, items = NAV[role] || [], cur = GROUP[name] === 'x' ? (param.startsWith('voice') ? 'voice' : 'gaps') : GROUP[name] || name;
    const inside = name !== '' && role;
    const link = n => `<a href="#${n}" ${n === cur ? 'aria-current="page"' : ''}><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg><span>${esc(C.nav[n])}</span></a>`;
    const show = inside && role !== 'student', logo = '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M2 5h22v16H2zM13 5v16" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="13" cy="13" r="4" fill="#FFC928" stroke="currentColor" stroke-width="2"/></svg>';
    $('#top').innerHTML = `<div class="wrap"><a class="logo" href="#${show ? items[0] : ''}">${logo}${esc(C.app)}</a>${show ? `<nav class="links">${items.map(link).join('')}</nav>` : ''}<span class="tag">${esc(C.tag)}</span>${name === '' ? `<button class="open" data-do="toRoles">${esc(C.entry.open)}</button>` : ''}${inside ? `<button class="role" data-do="leave">${esc(C.switchRole)}</button>` : ''}</div>`;
    $('#tabs').innerHTML = show ? items.map(link).join('') : ''; $('#tabs').hidden = !show;
    document.body.classList.toggle('tabbed', !!show); document.body.classList.toggle('home', name === '');
    $('#foot').innerHTML = `<div class="wrap"><p>${esc(C.footer)}</p><p>${esc(C.credit)}</p></div>`;
  }
  let first = true;
  const draw = (keep) => {
    const [n, p] = now();
    if (n && !role && n !== 'student') setRole(n === 'progress' ? 'leader' : n === 'admin' || n === 'edit' ? 'admin' : 'teacher');
    if (n === 'student') setRole('student');
    let html; try { html = api.screens[n](p); } catch (e) { console.error(e); html = null; }
    if (html === undefined) return; if (html === null) { location.hash = ''; return; }
    chrome(n, p); $('#view').innerHTML = html;
    const t = $('#view h1')?.textContent; document.title = n && t ? `${t} | ${api.C.app}` : api.C.app;
    api.after?.(n);
    if (!keep && !first) { scrollTo(0, 0); $('h1')?.focus({ preventScroll: true }); } first = false;
  };
  const go = h => { if (location.hash.slice(1) === h) draw(); else location.hash = h; };
  api.go = go; api.draw = draw; api.now = now;
  /* Redraws in place. Children in the playground picture move from their old spot to the new one. */
  api.glide = focus => { const old = $$('.kid').map(k => k.style.transform), y = scrollY; draw(true); scrollTo(0, y); $(focus)?.focus({ preventScroll: true });
    const k = $$('.kid'); if (!k.length || old.length !== k.length) return; const to = k.map(x => x.style.transform);
    k.forEach((x, i) => { x.style.transition = 'none'; x.style.transform = old[i]; }); document.body.getBoundingClientRect(); k.forEach((x, i) => { x.style.transition = ''; x.style.transform = to[i]; }); };
  api.on.leave = () => { setRole(null); go(''); };
  api.on.role = b => { setRole(b.dataset.v); go({ teacher: 'teacher', student: 'student', leader: 'progress', admin: 'admin' }[b.dataset.v]); };

  api.boot = async () => {
    const inline = document.getElementById('bundle');
    try {
      if (inline) ({ D: api.D, C: api.C, sizes: api.sizes, counts: api.counts } = JSON.parse(inline.textContent));
      else [api.D, api.C, api.sizes, api.counts] = await Promise.all(['data/pe-sample-data.json', 'data/content.en.json', 'art/sizes.json', 'art/story/count.json'].map(u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); })));
    } catch (e) { $('#view').innerHTML = '<div class="wrap page"><h1>The data files did not load</h1><p>Open the site through a web address or a local server. The README explains how.</p></div>'; return; }
    [api.c1, api.c2] = [...api.D.checks].sort((a, b) => a.order - b.order).map(c => c.id);
    $('#skip').textContent = api.C.skip;
    $('#skip').addEventListener('click', e => { e.preventDefault(); $('#view').focus(); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) api.on[b.dataset.do](b); });
    document.addEventListener('submit', e => { e.preventDefault(); api.submit[e.target.dataset.form](e.target); });
    document.addEventListener('change', e => { const f = e.target.closest('form'), er = f && $('.err', f); if (er) er.classList.add('done'); });
    addEventListener('hashchange', () => draw());
    draw();
  };
  return api;
})();
