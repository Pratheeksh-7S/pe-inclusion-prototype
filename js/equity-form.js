/* Equity-check form. A teacher types totals for a whole group and sees the gaps. Nothing here is saved. */
(() => {
  const { esc, say, $, $$ } = PE, T = () => PE.C.record; let done = null, band = 'g4-6';
  const max = m => PE.D.equityMeasures.find(x => x.id === m).unit === '%' ? 100 : 60;
  PE.screen('record', () => { const C = PE.C, D = PE.D, R = T();
    if (done) { const list = D.equityMeasures.map(m => ({ m: m.id, v: done.v[m.id], g: Math.abs(done.v[m.id].boys - done.v[m.id].girls) })), sorted = [...list].sort((a, b) => b.g / max(b.m) - a.g / max(a.m)); const h = PE.head('earth', say(R.result, { b: PE.band(done.band).label }), '', null, ['teacher', C.nav.teacher]);
      return h + `<div class="wrap page"><div class="rows">${sorted.map(x => `<div class="row still"><b>${esc(C.measures[x.m].name)}</b><span class="n">${x.g}<small>${esc(max(x.m) === 100 ? C.points : C.minutes)}</small></span><span class="pair">${PE.groups().map(g => `<span>${PE.mark(g.id)}${esc(g.label)} ${PE.access.num(x.v[g.id], x.m)}</span>`).join('')}</span><span class="st">${x.g ? `${esc(R.try)}: ${esc(C.actions[x.m][0].title.toLowerCase())}` : esc(R.none)}</span></div>`).join('')}</div><p class="small">${esc(C.access.cause)}</p><div class="btns"><button data-do="recordAgain">${esc(R.again)}</button><a class="btn alt" href="#gaps">${esc(R.see)}</a></div></div>`; }
    return PE.head('earth', esc(R.title), esc(R.intro), null, ['teacher', C.nav.teacher]) + `<div class="wrap page narrow"><form class="col" data-form="record" novalidate><div><p class="lab">${esc(R.group)}</p>${PE.bandPick(band, D.gradeBands, 'recordBand')}</div>
    ${D.equityMeasures.map(m => `<fieldset class="nums"><legend>${esc(C.measures[m.id].name)} <span class="small">${esc(m.id === 'leadership' ? R.share : m.unit === '%' ? R.percent : R.mins)}</span></legend>${PE.groups().map(g => `<label>${PE.mark(g.id)}${esc(g.label)}<input type="number" inputmode="numeric" min="0" max="${max(m.id)}" name="${m.id}|${g.id}" id="${m.id}-${g.id}"></label>`).join('')}</fieldset>`).join('')}
    <p class="small">${esc(R.optional)}</p><label class="check"><input type="checkbox" name="size"><span><b>${esc(R.size)}</b>${esc(R.sizeWhy)}</span></label><p class="err" role="alert"></p><div class="btns"><button>${esc(R.save)}</button><button type="button" class="alt" data-do="recordFill">${esc(R.example)}</button></div></form></div>`; });
  PE.on.recordBand = b => { band = b.dataset.v; $$('[data-do=recordBand]').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  PE.on.recordFill = () => { PE.D.equityMeasures.forEach(m => PE.groups().forEach(g => { $(`[name="${m.id}|${g.id}"]`).value = PE.vals(PE.c1, band, m.id)[g.id]; })); $('[name=size]').checked = true; $('.err').textContent = ''; };
  PE.on.recordAgain = () => { done = null; PE.draw(); };
  /* Shows the message right under the box that needs fixing, so it is on screen when the cursor lands there. */
  const wrong = (f, box, text) => { box.closest('fieldset,.check').after($('.err', f)); PE.fail(f, text); box.focus(); };
  PE.submit.record = f => { const v = {};
    for (const m of PE.D.equityMeasures) { v[m.id] = {}; for (const g of PE.groups()) { const i = f.elements[`${m.id}|${g.id}`], n = Number(i.value); if (i.value === '' || !Number.isInteger(n) || n < 0 || n > max(m.id)) { return wrong(f, i, T().errNum.replace('{m}', PE.C.measures[m.id].name).replace('{x}', max(m.id))); } v[m.id][g.id] = n; } }
    if (v.leadership.girls + v.leadership.boys !== 100) return wrong(f, f.elements['leadership|girls'], T().errShare);
    if (!f.elements.size.checked) return wrong(f, f.elements.size, T().errSize);
    done = { band, v }; PE.draw(); };
})();
