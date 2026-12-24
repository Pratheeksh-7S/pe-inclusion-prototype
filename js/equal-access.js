/* Equal-access journey: see the gap between girls and boys, start an action, check the same measure later. */
(() => {
  const { esc, say } = PE, C = () => PE.C, A = () => PE.C.access;
  const ids = () => PE.D.equityMeasures.map(m => m.id);
  const unit = m => PE.D.equityMeasures.find(x => x.id === m).unit;
  const diff = v => v.boys - v.girls, gap = (c, b, m) => Math.abs(diff(PE.vals(c, b, m)));
  const less = v => esc(diff(v) > 0 ? A().girlsLess : diff(v) < 0 ? A().boysLess : A().even);
  const num = (n, m) => unit(m) === '%' ? n + '%' : `${n} ${C().minutes}`;
  const gapText = (n, m) => say(unit(m) === '%' ? A().gapPoints : A().gapMinutes, { n });
  /* The rule: an action belongs to a measure. One marked "for" a group appears only when that group gets less. */
  const fits = (m, v) => C().actions[m].filter(a => !a.for || a.for === (diff(v) > 0 ? 'girls' : diff(v) < 0 ? 'boys' : ''));
  PE.access = { fits, gap, diff, less, num, gapText, unit, ids };

  /* Playground picture. 25 marks for girls and 25 for boys. Inside the lines had access, below the line waited. */
  const spots = (() => { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, a = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) a.push([38 + x * 31.5 + (r() - .5) * 12, 46 + y * 26 + (r() - .5) * 9]);
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  const place = v => ['girls', 'boys'].flatMap((g, k) => { const n = Math.round(v[g] / 4); let out = 0;
    return Array.from({ length: 25 }, (_, i) => { if (i < n) return spots[i * 2 + k]; const o = out++, c = Math.floor(o / 2); return [k ? 342 - c * 18 : 18 + c * 18, 212 + (o % 2) * 20]; }); });
  function picture(v, m) {
    const M = C().measures[m], alt = esc(`${M.name}: ${C().girls} ${num(v.girls, m)}, ${C().boys} ${num(v.boys, m)}`), open = h => `<svg class="ground" viewBox="0 0 360 ${h}" role="img" aria-label="${alt}">`;
    let svg;
    if (M.picture === 'turns') { const n = Math.round(v.girls / 2); svg = open(220) + `<text x="18" y="26">${esc(M.inside)}</text>` + Array.from({ length: 50 }, (_, i) => { const x = 34 + (i % 10) * 32.4, y = 56 + Math.floor(i / 10) * 34; return i < n ? `<circle class="g" cx="${x}" cy="${y}" r="10"/>` : `<rect class="b" x="${x - 8}" y="${y - 8}" width="16" height="16"/>`; }).join('') + '</svg>'; }
    else if (M.picture === 'time') svg = open(180) + `<text x="18" y="28">${esc(M.inside)}</text>` + ['girls', 'boys'].map((g, k) => `<text x="18" y="${62 + k * 58}">${esc(C()[g])}, ${v[g]}</text><rect x="18" y="${70 + k * 58}" width="324" height="24" fill="#8E3822"/><rect x="18" y="${70 + k * 58}" width="${324 * v[g] / 30}" height="24" fill="${k ? '#fff' : '#FFC928'}"/>`).join('') + '</svg>';
    else svg = open(246) + `<rect class="side" y="178" width="360" height="68"/><g class="chalk"><rect x="12" y="30" width="336" height="136"/><path d="M180 30v136M12 66h44v64H12M348 66h-44v64h44"/><circle cx="180" cy="98" r="26"/></g><text x="12" y="20">${esc(M.inside)}</text><text x="12" y="196">${esc(M.outside)}</text>` + place(v).map((p, i) => `<g class="kid" style="transform:translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)">${i < 25 ? '<circle class="g" r="6.5"/>' : '<rect class="b" x="-5" y="-5" width="10" height="10"/>'}</g>`).join('') + '</svg>';
    return `<div class="pic">${svg}</div><p class="small"><b class="sim">${esc(C().tag)}</b> ${esc(M.picture === 'turns' ? A().turns : M.picture === 'time' ? A().time : A().dots)}</p>`;
  }
  const split = p => { const b = PE.D.gradeBands.find(x => p.startsWith(x.id + '-')); return [b.id, p.slice(b.id.length + 1)]; };

  PE.journeys.access = p => { const [b, m] = split(p), v1 = PE.vals(PE.c1, b, m), v2 = PE.vals(PE.c2, b, m), g1 = Math.abs(diff(v1)), g2 = Math.abs(diff(v2)), J = C().journey, d = g1 - g2;
    return { tone: 'earth', kind: C().progress.access, home: 'gap-' + p, list: ['gaps', A().back], title: `${C().measures[m].name}, ${PE.band(b).label}`, problem: `${gapText(g1, m)}, ${less(v1)}`, actions: fits(m, v1), why: g1 ? say(J.why, { who: less(v1).toLowerCase(), m: C().measures[m].name.toLowerCase(), b: PE.band(b).label, g: gapText(g1, m), r: J.reasons[m] || '' }) : '',
      before: say(C().progress.gapLine, { m: C().measures[m].name, b: PE.band(b).label, g: `${num(v1.girls, m)} ${C().girls.toLowerCase()}, ${num(v1.boys, m)} ${C().boys.toLowerCase()}` }), after: gapText(g1, m) + ' &rarr; ' + gapText(g2, m),
      outcome: d > 0 ? say(unit(m) === '%' ? J.smallerPoints : J.smallerMinutes, { n: d }) : d < 0 ? say(J.larger, { n: -d }) : esc(J.same), picture: when => picture(when === 'start' ? v1 : v2, m),
      table: `<table><caption>${esc(C().tag)}: ${esc(C().measures[m].name)}, ${esc(PE.band(b).label)}</caption><thead><tr><th></th><th scope="col">${esc(C().start)}</th><th scope="col">${esc(C().later)}</th></tr></thead><tbody>${PE.groups().map(g => `<tr><td>${esc(g.label)}</td><td>${num(v1[g.id], m)}</td><td>${num(v2[g.id], m)}</td></tr>`).join('')}<tr class="sel"><td>${esc(C().gap)}</td><td>${g1}</td><td>${g2}</td></tr></tbody></table>`, more: breakdown(b, m) }; };

  /* Later check for every grade: start and six weeks later for girls, boys and the gap. */
  const breakdown = (b, m) => { const T = A(), two = (x, y) => `${x} &rarr; ${y}`; return `<table><caption>${esc(C().tag)}: ${say(T.laterGrades, { m: C().measures[m].name, u: unit(m) === '%' ? '%' : C().minutes })}</caption><thead><tr><th scope="col">${esc(C().band)}</th><th scope="col">${esc(C().girls)}</th><th scope="col">${esc(C().boys)}</th><th scope="col">${esc(C().gap)}</th></tr></thead><tbody>${PE.D.gradeBands.map(x => { const s = PE.vals(PE.c1, x.id, m), l = PE.vals(PE.c2, x.id, m); return `<tr class="${x.id === b ? 'sel' : ''}"><td>${esc(x.label.replace('Grades ', ''))}</td><td>${two(s.girls, l.girls)}</td><td>${two(s.boys, l.boys)}</td><td>${two(Math.abs(diff(s)), Math.abs(diff(l)))}</td></tr>`; }).join('')}</tbody></table>`; };

  let shown = 'g4-6';
  PE.screen('gaps', () => { const T = A(), D = PE.D, all = D.gradeBands.flatMap(b => ids().filter(m => unit(m) === '%').map(m => ({ b: b.id, m, n: gap(PE.c1, b.id, m) }))), top = all.filter(x => !PE.planOf(`access-${x.b}-${x.m}`)).sort((a, b) => b.n - a.n)[0];
    return PE.head('earth', esc(T.title), esc(T.intro), 'access') + `<div class="wrap page">${top ? `<div class="lead"><div class="n">${top.n}<small>${esc(C().points)}</small></div><div><p class="small">${esc(T.widest)}</p><h2>${esc(C().measures[top.m].name)}, ${esc(PE.band(top.b).label)}</h2></div><a class="btn" href="#gap-${top.b}-${top.m}">${esc(T.open)}</a></div>` : `<p>${esc(T.allPlanned)}</p>`}
    ${PE.bandPick(shown, D.gradeBands, 'gapsBand')}<div class="rows">${ids().map(m => { const id = `access-${shown}-${m}`, v = PE.vals(PE.c1, shown, m), g = n => gapText(n, m).replace(/&amp;/g, '&'); return `<a class="row" href="#${PE.openJourney(id)}"><b>${esc(C().measures[m].name)}</b><span class="n">${Math.abs(diff(v))}<small>${esc(unit(m) === '%' ? C().points : C().minutes)}</small></span><span class="pair">${PE.groups().map(x => `<span>${PE.mark(x.id)}${esc(x.label)} ${num(v[x.id], m)}</span>`).join('')}</span><span class="st ${PE.planOf(id) ? 'on' : ''}">${PE.planLine(id, { a: gap(PE.c1, shown, m), b: g(gap(PE.c2, shown, m)) }, T.none)}</span></a>`; }).join('')}</div>
    <section class="col whole"><h2>${esc(T.wholeTitle)}</h2><p>${esc(T.wholeText)}</p><p class="small"><b class="sim">${esc(C().tag)}</b> ${esc(PE.D.checks.find(c => c.id === PE.c1).label || C().start)}</p><table><thead><tr><th scope="col">${esc(C().band)}</th>${D.gradeBands.map(b => `<th scope="col">${esc(b.label.replace('Grades ', ''))}</th>`).join('')}</tr></thead><tbody>${ids().map(m => `<tr><th scope="row">${esc(C().measures[m].name)}<span class="small">${unit(m) === '%' ? '%' : esc(C().minutes)}</span></th>${D.gradeBands.map(b => { const v = PE.vals(PE.c1, b.id, m); return `<td>${PE.groups().map(x => `<span class="cell">${PE.mark(x.id)}<span class="sr">${esc(x.label)}</span> ${v[x.id]}</span>`).join('')}<b class="cell">${esc(C().gap)} ${Math.abs(diff(v))}</b></td>`; }).join('')}</tr>`).join('')}</tbody></table><div class="key"><h3>${esc(T.wholeKey)}</h3><dl>${D.equityMeasures.map(x => `<div><dt>${esc(C().measures[x.id].name)}</dt><dd>${esc(x.meaning)}</dd></div>`).join('')}</dl></div><div class="plan fair"><p><b>${esc(T.noRank)}</b></p><p>${esc(T.cause)}</p></div></section></div>`; });
  PE.on.gapsBand = b => { shown = b.dataset.v; PE.glide(`[data-do=gapsBand][data-v="${shown}"]`); };

  PE.screen('gap', p => { const [b, m] = split(p), v = PE.vals(PE.c1, b, m), M = C().measures[m], T = A(); shown = b;
    return PE.head('earth', esc(M.name), esc(PE.D.equityMeasures.find(x => x.id === m).meaning), null, ['gaps', T.back]) + PE.steps(1, 'earth') + `<div class="wrap page two"><div class="col">${PE.bandPick(b, PE.D.gradeBands, 'gapBand')}${picture(v, m)}</div>
    <div class="col"><p class="n big">${gapText(Math.abs(diff(v)), m)}: ${less(v)}</p><div class="who">${PE.groups().map(g => `<div><h3>${PE.mark(g.id)}${esc(g.label)}</h3><div class="n">${v[g.id]}${unit(m) === '%' ? '%' : ''}</div><p>${say(M.sentence, { g: g.label.toLowerCase(), n: v[g.id] })}</p></div>`).join('')}</div><div class="btns"><a class="btn" href="#act-access-${b}-${m}">${esc(C().journey.choose)}</a></div><p class="small">${esc(T.cause)}</p>
    <table><caption>${esc(C().tag)}: ${say(T.allGrades, { m: M.name })}</caption><thead><tr><th scope="col">${esc(C().band)}</th><th scope="col">${esc(C().girls)}</th><th scope="col">${esc(C().boys)}</th><th scope="col">${esc(C().gap)}</th></tr></thead><tbody>${PE.D.gradeBands.map(x => { const y = PE.vals(PE.c1, x.id, m), u = unit(m) === '%' ? '%' : ''; return `<tr class="${x.id === b ? 'sel' : ''}"><td>${esc(x.label.replace('Grades ', ''))}</td><td>${y.girls}${u}</td><td>${y.boys}${u}</td><td>${Math.abs(diff(y))}</td></tr>`; }).join('')}</tbody></table></div></div>`; });
  PE.on.gapBand = b => { const m = split(PE.now()[1])[1]; history.replaceState(null, '', `#gap-${b.dataset.v}-${m}`); PE.glide(`[data-do=gapBand][data-v="${b.dataset.v}"]`); };
})();
