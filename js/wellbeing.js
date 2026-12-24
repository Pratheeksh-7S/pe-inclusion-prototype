/* Teacher-guided wellbeing lessons. */
(() => {
  const { esc } = PE, T = () => PE.C.well, where = m => m.gradeBands.map(b => PE.band(b).label.replace('Grades ', '')).join(', ');
  PE.screen('wellbeing', () => PE.head('green', esc(T().title), esc(T().intro), 'wellbeing') + `<div class="wrap page"><p class="notice">${esc(PE.D.wellbeingNotice)}</p><div class="rows">${PE.modules().map(m => `<a class="row lesson" href="#module-${esc(m.id)}"><b>${esc(m.title)}</b><span class="small">${esc(T().topics[m.topic])}. ${esc(PE.C.band)} ${esc(where(m))}. ${PE.say(PE.C.toolkit.min, { n: m.minutes })}</span></a>`).join('')}</div></div>`);
  PE.screen('module', id => { const m = PE.modules().find(x => x.id === id), t = T(); if (!m) return null;
    return PE.head('green', esc(m.title), `${esc(t.topics[m.topic])}, ${esc(PE.C.band)} ${esc(where(m))}`, null, ['wellbeing', t.back]) + `<div class="wrap page narrow col"><p class="notice">${esc(PE.D.wellbeingNotice)}</p>${m.teacherNote ? `<section class="care"><h2>${esc(t.care)}</h2><p>${esc(m.teacherNote)}</p></section>` : ''}<section><h2>${esc(t.say)}</h2><p>${esc(m.teacherIntro)}</p></section><section><h2>${esc(t.do)}</h2><p>${esc(m.classActivity)}</p></section><div class="plan"><p class="small">${esc(t.ask)}</p><h2>${esc(m.reflectionQuestion)}</h2></div></div>`; });
})();
