/* Equal-access journey: see the gap between girls and boys, start an action, check the same measure later. */
(() => {
  const { esc, say } = PE, C = () => PE.C, A = () => PE.C.access;
  const ids = () => PE.D.equityMeasures.map(m => m.id);
  const unit = m => PE.D.equityMeasures.find(x => x.id === m).unit;
  const diff = v => v.boys - v.girls, gap = (c, b, m) => Math.abs(diff(PE.vals(c, b, m)));
  const less = v => esc(diff(v) > 0 ? A().girlsLess : diff(v) < 0 ? A().boysLess : A().even);
  const num = (n, m) => unit(m) === '%' ? n + '%' : `${n} ${C().minutes}`;
  const gapText = (n, m) => say(unit(m) === '%' ? A().gapPoints : A().gapMinutes, { n });
  PE.access = { gap, diff, less, num, gapText, unit, ids };

})();
