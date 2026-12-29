/* Equity-check form. A teacher types totals for a whole group and sees the gaps. Nothing here is saved. */
(() => {
  const { esc, say, $, $$ } = PE, T = () => PE.C.record; let done = null, band = 'g4-6';
  const max = m => PE.D.equityMeasures.find(x => x.id === m).unit === '%' ? 100 : 60;
  /* Gender groups that are counted but never compared, such as "Prefer not to report". The list is in the data file. */
  const others = () => PE.D.genderGroups.filter(g => !g.showInComparison);
  /* A small count could point to one child, so it is shown only as "fewer than 10". */
  const otherLine = (g, n) => { const min = PE.D.meta.minimumGroupSize; return n === null ? '' : `<p>${n === 0 ? say(T().otherNone, { g: g.label }) : n < min ? say(T().otherFew, { g: g.label, n: min }) : say(T().otherSome, { g: g.label, n })}</p>`; };
  PE.screen('record', () => { const C = PE.C, D = PE.D, R = T();
    if (done) { const list = D.equityMeasures.map(m => ({ m: m.id, v: done.v[m.id], g: Math.abs(done.v[m.id].boys - done.v[m.id].girls) })), sorted = [...list].sort((a, b) => b.g / max(b.m) - a.g / max(a.m)); const h = PE.head('earth', say(R.result, { b: PE.band(done.band).label }), '', null, ['teacher', C.nav.teacher]);
      return h + `<div class="wrap page"><div class="rows">${sorted.map(x => `<div class="row still"><b>${esc(C.measures[x.m].name)}</b><span class="n">${x.g}<small>${esc(max(x.m) === 100 ? C.points : C.minutes)}</small></span><span class="pair">${PE.groups().map(g => `<span>${PE.mark(g.id)}${esc(g.label)} ${PE.access.num(x.v[g.id], x.m)}</span>`).join('')}</span><span class="st">${x.g ? `${esc(R.try)}: ${esc(PE.access.fits(x.m, x.v)[0].title.toLowerCase())}` : esc(R.none)}</span></div>`).join('')}</div>${others().map(g => otherLine(g, done.other[g.id])).join('')}<p class="small">${esc(C.access.cause)}</p><div class="btns"><button data-do="recordAgain">${esc(R.again)}</button><button class="alt" data-do="recordEdit">${esc(R.edit)}</button><a class="btn alt" href="#gaps">${esc(R.see)}</a></div></div>`; }
    return PE.head('earth', esc(R.title), esc(R.intro), null, ['teacher', C.nav.teacher]) + `<div class="wrap page narrow"><form class="col" data-form="record" novalidate><div><p class="lab">${esc(R.group)}</p>${PE.bandPick(band, D.gradeBands, 'recordBand')}</div>
    ${D.equityMeasures.map(m => `<fieldset class="nums"><legend>${esc(C.measures[m.id].name)} <span class="small">${esc(m.id === 'leadership' ? R.share : m.unit === '%' ? R.percent : R.mins)}</span></legend>${PE.groups().map(g => `<label>${PE.mark(g.id)}${esc(g.label)}<input type="number" inputmode="numeric" min="0" max="${max(m.id)}" name="${m.id}|${g.id}" id="${m.id}-${g.id}"></label>`).join('')}</fieldset>`).join('')}
    ${others().map(g => `<fieldset class="nums other"><legend>${esc(g.label)} <span class="small">${esc(R.optionalTag)}</span></legend><label>${esc(R.children)}<input type="number" inputmode="numeric" min="0" max="999" name="other|${g.id}" id="other-${g.id}"></label><p class="small">${esc(R.optional)}</p></fieldset>`).join('')}<label class="check"><input type="checkbox" name="size"><span><b>${esc(R.size)}</b>${esc(R.sizeWhy)}</span></label><p class="err" role="alert"></p><div class="btns"><button>${esc(R.save)}</button><button type="button" class="alt" data-do="recordFill">${esc(R.example)}</button></div></form></div>`; });
  PE.on.recordBand = b => { band = b.dataset.v; $$('[data-do=recordBand]').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  PE.on.recordFill = () => { PE.D.equityMeasures.forEach(m => PE.groups().forEach(g => { $(`[name="${m.id}|${g.id}"]`).value = PE.vals(PE.c1, band, m.id)[g.id]; })); others().forEach(g => { $(`[name="other|${g.id}"]`).value = g.exampleCount ?? ''; }); $('[name=size]').checked = true; $('.err').textContent = ''; };
  /* Goes back to the form with every number still in place, so one mistake does not mean typing all ten again. */
  PE.on.recordEdit = () => { const d = done; done = null; band = d.band; PE.draw(); Object.entries(d.v).forEach(([m, v]) => Object.entries(v).forEach(([g, n]) => { $(`[name="${m}|${g}"]`).value = n; })); Object.entries(d.other).forEach(([g, n]) => { $(`[name="other|${g}"]`).value = n ?? ''; }); $('[name=size]').checked = true; };
  PE.on.recordAgain = () => { done = null; PE.draw(); };
  /* Shows the message right under the box that needs fixing, so it is on screen when the cursor lands there. */
  const wrong = (f, box, text) => { box.closest('fieldset,.check').after($('.err', f)); PE.fail(f, text); box.focus(); };
  PE.submit.record = f => { const v = {};
    for (const m of PE.D.equityMeasures) { v[m.id] = {}; for (const g of PE.groups()) { const i = f.elements[`${m.id}|${g.id}`], n = Number(i.value); if (i.value === '' || !Number.isInteger(n) || n < 0 || n > max(m.id)) { return wrong(f, i, T().errNum.replace('{m}', PE.C.measures[m.id].name).replace('{x}', max(m.id))); } v[m.id][g.id] = n; } }
    if (v.leadership.girls + v.leadership.boys !== 100) return wrong(f, f.elements['leadership|girls'], T().errShare);
    if (!f.elements.size.checked) return wrong(f, f.elements.size, T().errSize);
    const other = {}; for (const g of others()) { const i = f.elements[`other|${g.id}`], n = Number(i.value); if (!i.validity.valid || !Number.isInteger(n) || n < 0 || n > 999) return wrong(f, i, T().errOther.replace('{g}', g.label)); other[g.id] = i.value === '' ? null : n; }
    done = { band, v, other }; PE.draw(); };
})();
