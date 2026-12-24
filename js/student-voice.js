/* Student voice. A student answers without a name or account. Staff see group totals, respond, and check again later.
   An answer only adds 1 to a counter, so there is no single answer to trace. */
(() => {
  const { esc, say, $ } = PE, C = () => PE.C, D = () => PE.D, V = () => PE.C.voice, S = () => PE.C.student;
  const sample = check => D().voiceTotals.find(v => v.check === check);
  const now = () => { const s = sample(PE.c1), counts = {}; let total = 0; D().voiceThemes.forEach(t => { counts[t.id] = s.counts[t.id] + (PE.store.voice[t.id] || 0); total += counts[t.id]; }); return { counts, total }; };
  const label = id => D().voiceThemes.find(t => t.id === id).label;
  const min = () => D().meta.minimumGroupSize;
  const bar = (n, total, tone = '') => `<div class="bar" aria-hidden="true"><i class="${tone}" style="width:${n / total * 100}%"></i></div>`;

  /* Student side */
  PE.screen('student', p => { const s = S();
    if (p === 'thanks') return PE.head('sun', esc(s.thanksTitle), esc(s.thanks), 'voice') + `<div class="wrap page narrow col"><p class="notice">${esc(s.help)}</p><div class="btns"><button data-do="leave">${esc(s.again)}</button></div></div>`;
    if (p === 'vote') return PE.head('sun', esc(s.voteTitle), esc(s.voteText)) + `<form class="wrap page" data-form="vote"><div class="cards picks">${PE.activities().map(a => `<label class="card"><input type="radio" name="v" value="${esc(a.id)}"><span class="shot blue">${PE.art(PE.artFor(a))}</span><b>${esc(a.title)}</b></label>`).join('')}</div><p class="err" role="alert"></p><div class="btns"><button>${esc(s.vote)}</button><a class="btn alt" href="#student-thanks">${esc(s.skip)}</a></div></form>`;
    return PE.head('sun', esc(s.title), esc(s.text), 'voice') + `<form class="wrap page narrow col" data-form="voice"><fieldset>${D().voiceThemes.map(t => `<label class="act"><input type="radio" name="v" value="${t.id}"><span><b>${esc(t.label)}</b></span></label>`).join('')}</fieldset><p class="err" role="alert"></p><div class="btns"><button>${esc(s.submit)}</button></div><p class="small">${esc(s.practice)}</p><p class="small">${esc(s.help)}</p></form>`; });
  const add = (f, box, next) => { const c = $('input:checked', f); if (!c) return PE.fail(f, S().pick, 'input'); box[c.value] = (box[c.value] || 0) + 1; PE.save(); PE.go(next); };
  PE.submit.voice = f => add(f, PE.store.voice, 'student-vote');
  PE.submit.vote = f => add(f, PE.store.votes, 'student-thanks');

})();
