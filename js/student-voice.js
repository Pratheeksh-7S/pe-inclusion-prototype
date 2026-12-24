/* Student voice. A student answers without a name or account. Staff see group totals, respond, and check again later.
   An answer only adds 1 to a counter, so there is no single answer to trace. */
(() => {
  const { esc, say, $ } = PE, C = () => PE.C, D = () => PE.D, V = () => PE.C.voice, S = () => PE.C.student;
  const sample = check => D().voiceTotals.find(v => v.check === check);
  const now = () => { const s = sample(PE.c1), counts = {}; let total = 0; D().voiceThemes.forEach(t => { counts[t.id] = s.counts[t.id] + (PE.store.voice[t.id] || 0); total += counts[t.id]; }); return { counts, total }; };
  const label = id => D().voiceThemes.find(t => t.id === id).label;
  const min = () => D().meta.minimumGroupSize;
  /* A total below the minimum is hidden. If only one is, it could be worked out from the rest, so the next smallest is hidden too. */
  const hidden = counts => { const order = Object.keys(counts).sort((a, b) => counts[a] - counts[b]), small = order.filter(id => counts[id] < min()).length; return new Set(order.slice(0, small === 1 ? 2 : small)); };
  /* While anything is hidden, the overall total is rounded to the nearest 10, so subtracting the other totals gives no exact answer. */
  const round = (counts, total) => hidden(counts).size ? Math.max(10, Math.round(total / 10) * 10) : total;
  const words = (counts, total) => hidden(counts).size ? V().about.replace('{n}', round(counts, total)) : total;
  const bar = (n, total, tone = '') => `<div class="bar" aria-hidden="true"><i class="${tone}" style="width:${n / total * 100}%"></i></div>`;

  /* Student side */
  PE.screen('student', p => { const s = S();
    if (p === 'thanks') return PE.head('sun', esc(s.thanksTitle), esc(s.thanks), 'voice') + `<div class="wrap page narrow col"><p class="notice">${esc(s.help)}</p><div class="btns"><button data-do="leave">${esc(s.again)}</button></div></div>`;
    if (p === 'vote') return PE.head('sun', esc(s.voteTitle), esc(s.voteText)) + `<form class="wrap page" data-form="vote"><div class="cards picks">${PE.activities().map(a => `<label class="card"><input type="radio" name="v" value="${esc(a.id)}"><span class="shot blue">${PE.art(PE.artFor(a))}</span><b>${esc(a.title)}</b></label>`).join('')}</div><p class="err" role="alert"></p><div class="btns"><button>${esc(s.vote)}</button><a class="btn alt" href="#student-thanks">${esc(s.skip)}</a></div></form>`;
    return PE.head('sun', esc(s.title), esc(s.text), 'voice') + `<form class="wrap page narrow col" data-form="voice"><section class="anon"><h2>${esc(s.anonTitle)}</h2><ul class="plain">${s.anon.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section><fieldset>${D().voiceThemes.map(t => `<label class="act"><input type="radio" name="v" value="${t.id}"><span><b>${esc(t.label)}</b>${esc(t.hint || '')}</span></label>`).join('')}</fieldset><p class="err" role="alert"></p><div class="btns"><button>${esc(s.submit)}</button></div><p class="small">${esc(s.practice)}</p><p class="small">${esc(s.help)}</p></form>`; });
  const add = (f, box, next) => { const c = $('input:checked', f); if (!c) return PE.fail(f, S().pick, 'input'); box[c.value] = (box[c.value] || 0) + 1; PE.save(); PE.go(next); };
  PE.submit.voice = f => add(f, PE.store.voice, 'student-vote');
  PE.submit.vote = f => add(f, PE.store.votes, 'student-thanks');

  /* Staff side */
  PE.journeys.voice = id => { const a = now(), b = sample(PE.c2), n1 = a.counts[id], n2 = b.counts[id], d = n1 - n2, J = C().journey, h1 = hidden(a.counts), h2 = hidden(b.counts), veil = esc(V().hidden), first = h1.has(id) ? veil : say(V().of, { n: n1, t: words(a.counts, a.total) }), then = h2.has(id) ? veil : say(V().of, { n: n2, t: words(b.counts, b.totalResponses) }), secret = h1.has(id) || h2.has(id);
    return { tone: 'sun', kind: C().progress.voice, home: 'theme-' + id, list: ['voice', V().back], title: label(id), care: guide(id), problem: first, secret, actions: C().actions[id === 'equipment' ? 'equipment-voice' : id],
      before: `${esc(label(id))}: ${first}`, after: `${first} &rarr; ${then}`,
      outcome: secret ? veil : d === 1 ? esc(J.fewerOne) : d === -1 ? esc(J.moreOne) : d > 0 ? say(J.fewer, { n: d }) : d < 0 ? say(J.more, { n: -d }) : esc(J.sameVoice), picture: w => { const x = w === 'start' ? { n: n1, t: round(a.counts, a.total) } : { n: n2, t: round(b.counts, b.totalResponses) }; return (w === 'start' ? h1 : h2).has(id) ? `<p class="notice">${veil}</p>` : people(x.n, x.t); },
      table: `<table><caption>${esc(C().tag)}: ${esc(V().title.toLowerCase())}</caption><thead><tr><th></th><th scope="col">${esc(C().start)}</th><th scope="col">${esc(C().later)}</th></tr></thead><tbody>${D().voiceThemes.map(t => `<tr class="${t.id === id ? 'sel' : ''}"><td>${esc(t.label)}</td><td>${h1.has(t.id) ? esc(V().hiddenShort) : a.counts[t.id]}</td><td>${h2.has(t.id) ? esc(V().hiddenShort) : b.counts[t.id]}</td></tr>`).join('')}</tbody></table>` }; };
  /* These two touch on mental or menstrual health. Before staff respond, they see that this is educational support,
     the teacher's note, and the lesson for the topic with the grades it suits. */
  const TOPIC = { judgement: 'mental_health', period_discomfort: 'menstrual_health' };
  const guide = id => { const m = PE.modules().find(x => x.topic === TOPIC[id]); if (!m) return ''; const t = V().guide;
    return `<section class="care guide"><h2>${esc(t.title)}</h2><p>${esc(D().wellbeingNotice)}</p>${m.teacherNote ? `<p>${esc(m.teacherNote)}</p>` : ''}<p><a href="#module-${esc(m.id)}">${esc(m.title)}</a> ${say(t.grades, { g: m.gradeBands.map(b => PE.band(b).label.replace('Grades ', '')).join(', ') })}</p></section>`; };
  /* One mark for each answer. */
  const people = (n, t) => { const cols = 10, rows = Math.ceil(t / cols), h = rows * 27 + 24; return `<div class="pic sunpic"><svg viewBox="0 0 300 ${h}" role="img" aria-label="${say(V().of, { n, t })}">${Array.from({ length: t }, (_, i) => `<circle cx="${28 + (i % cols) * 27}" cy="${26 + Math.floor(i / cols) * 27}" r="9" fill="${i < n ? '#1D4391' : 'none'}" stroke="#20242C" stroke-width="1.5"/>`).join('')}</svg></div><p class="small"><b class="sim">${esc(C().tag)}</b> ${say(V().of, { n, t })}</p>`; };
  PE.screen('voice', () => { const a = now(), t = V(), hide = hidden(a.counts), laterHide = hidden(sample(PE.c2).counts), all = PE.activities().map(x => ({ x, n: (D().activityVotes.find(v => v.activity === x.id)?.votes || 0) + (PE.store.votes[x.id] || 0) })).sort((p, q) => q.n - p.n), votes = all.filter(v => v.n >= min()), few = all.filter(v => v.n < min()), top = Math.max(1, ...votes.map(v => v.n));
    return PE.head('sun', esc(t.title), say(hide.size ? t.introAbout : t.intro, { n: round(a.counts, a.total) }), 'voice') + `<div class="wrap page two"><div><p class="small"><b class="sim">${esc(C().tag)}</b> ${esc(V().madeUp)}</p><div class="rows">${D().voiceThemes.map(th => { const n = a.counts[th.id], id = 'voice-' + th.id, inside = `<b>${esc(th.label)}</b><span class="n">${hide.has(th.id) ? '' : n}</span>${hide.has(th.id) ? `<span class="small">${esc(t.hidden)}</span>` : bar(n, round(a.counts, a.total))}`;
      return th.id === 'no_barrier' || hide.has(th.id) ? `<div class="row still">${inside}<span class="st">${th.id === 'no_barrier' ? esc(t.fine) : ''}</span></div>` : `<a class="row" href="#${PE.openJourney(id)}">${inside}<span class="st ${PE.planOf(id) ? 'on' : ''}">${PE.planLine(id, { a: n, b: laterHide.has(th.id) ? t.hiddenShort : sample(PE.c2).counts[th.id] }, t.none)}</span></a>`; }).join('')}</div></div>
    <section class="col"><h2>${esc(t.votesTitle)}</h2><p class="small"><b class="sim">${esc(C().tag)}</b> ${esc(t.votesSim)}</p>${votes.map(v => `<a class="vote" href="#activity-${esc(v.x.id)}"><span>${esc(v.x.title)}</span><span class="small">${say(t.votes, { n: v.n })}</span>${bar(v.n, top, 'alt')}</a>`).join('')}${few.length ? `<p class="small few">${say(t.votesHidden, { n: min(), g: few.map(v => v.x.title).join(', ') })}</p>` : ''}</section></div>`; });
  PE.screen('theme', id => { if (id === 'no_barrier') return null; const j = PE.journey('voice-' + id);
    if (hidden(now().counts).has(id)) return PE.head('sun', esc(j.title), '', null, j.list) + `<div class="wrap page narrow"><p class="notice">${esc(V().hidden)}</p></div>`;
    return PE.head('sun', esc(j.title), j.problem, null, j.list) + PE.steps(1, 'sun') + `<div class="wrap page two"><div class="col">${j.picture('start')}</div><div class="col">${j.care}<p>${esc(V().detail)}</p><div class="btns"><a class="btn" href="#act-voice-${id}">${esc(V().respond)}</a></div></div></div>`; });
})();
