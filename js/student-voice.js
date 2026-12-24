/* Student voice. A student answers without a name or account. Staff see group totals, respond, and check again later.
   An answer only adds 1 to a counter, so there is no single answer to trace. */
(() => {
  const { esc, say, $ } = PE, C = () => PE.C, D = () => PE.D, V = () => PE.C.voice, S = () => PE.C.student;
  const sample = check => D().voiceTotals.find(v => v.check === check);
  const now = () => { const s = sample(PE.c1), counts = {}; let total = 0; D().voiceThemes.forEach(t => { counts[t.id] = s.counts[t.id] + (PE.store.voice[t.id] || 0); total += counts[t.id]; }); return { counts, total }; };
  const label = id => D().voiceThemes.find(t => t.id === id).label;
  const min = () => D().meta.minimumGroupSize;
  const bar = (n, total, tone = '') => `<div class="bar" aria-hidden="true"><i class="${tone}" style="width:${n / total * 100}%"></i></div>`;

})();
