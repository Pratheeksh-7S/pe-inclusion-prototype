/* First screen and the teacher's home. Sign-in is simulated: nothing is asked or stored.
   The opening is a 3D scene of 24 pictures. Scrolling moves through them, and the counter shows how many children are playing. */
(() => {
  const { esc, say, art, $, $$ } = PE, LAST = 23;
  const shot = (n, alt) => `<div class="phone">${PE.art('screen-' + n, '', alt)}</div>`;
  PE.screen('', () => { const C = PE.C, E = C.entry;
    return `<section class="story" id="story"><div class="stage"><canvas aria-hidden="true"></canvas>
      <div class="wrap beats"><h1 tabindex="-1" class="beat on"><b>${esc(E.beats[0].title)}</b><span>${esc(E.beats[0].text)}</span></h1>${E.beats.slice(1).map(b => `<h2 class="beat"><b>${esc(b.title)}</b><span>${esc(b.text)}</span></h2>`).join('')}</div>
      <div class="wrap tally"><div aria-hidden="true" class="marks">${'<i></i>'.repeat(22)}</div><p><b id="count">${say(E.count, { n: 6 })}</b><span>${esc(E.countNote)}</span></p><p class="hint">${esc(E.scroll)} &darr;</p></div></div></section>
    <section class="wrap sec loop3"><div class="lede"><h2 class="h">${esc(E.loopTitle)}</h2><p>${esc(E.loopText)}</p></div><ol>${E.loop.map(l => `<li>${shot(l.shot, l.title)}<h3>${esc(l.title)}</h3><p>${esc(l.text)}</p></li>`).join('')}</ol></section>
    <section class="hear"><div class="wrap sec"><div><h2 class="h">${esc(E.voiceTitle)}</h2><p>${esc(E.voiceText)}</p><button class="sunb" data-do="role" data-v="student">${esc(E.voiceGo)}</button></div>${art('voice')}</div></section>
    <section class="wrap sec"><h2 class="h">${esc(E.briefTitle)}</h2><div class="brief"><div class="bh" aria-hidden="true"><span>${esc(E.briefHead[0])}</span><span>${esc(E.briefHead[1])}</span></div>${E.brief.map(([a, b]) => `<div><p>${esc(a)}</p><p>${esc(b)}</p></div>`).join('')}</div></section>
    <section class="court"><div class="wrap sec"><div class="trial"><h2 class="h">${esc(E.trialTitle)}</h2><ol>${E.trial.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <div id="roles"><h2 class="h">${esc(E.choose)}</h2><div class="doors">${['teacher', 'student', 'leader', 'admin'].map(r => `<button class="door" data-do="role" data-v="${r}"><b>${esc(C.roles[r].name)}</b><span>${esc(C.roles[r].text)}</span><i aria-hidden="true">&rarr;</i></button>`).join('')}</div><p class="small">${esc(E.signin)}</p></div></div></section>`; });
  PE.on.toRoles = () => $('#roles').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });

  /* Scroll scene. Falls back to the nearest picture that has loaded. */
  const sets = {}; let raf = 0;
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const src = (v, i) => { const n = `story-${v}${String(i).padStart(2, '0')}`; return PE.pictures?.[n] || `art/story/${v}${String(i).padStart(2, '0')}.webp`; };
  const load = v => { if (sets[v]) return sets[v]; const s = sets[v] = Array(LAST + 1).fill(null), get = i => new Promise(r => { const im = new Image(); im.onload = () => { s[i] = im; r(); paint(); }; im.onerror = r; im.src = src(v, i); });
    (async () => { await get(0); await get(LAST); for (const i of [12, 6, 18, 9, 15, 3, 21, ...Array.from({ length: LAST + 1 }, (_, i) => i)]) if (!s[i]) await get(i); })(); return s; };
  function paint() { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
    const st = $('#story'); if (!st) return; const c = $('canvas', st), w = c.clientWidth, h = c.clientHeight, v = w / h < .85 ? 'p' : 'w', s = load(v), k = Math.min(2, devicePixelRatio || 1);
    const span = st.offsetHeight - h, p = span > 0 ? Math.min(1, Math.max(0, -st.getBoundingClientRect().top / span)) : 0, t = Math.min(1, Math.max(0, (p - .12) / .7)); let want = Math.round(t * LAST); if (still()) want = t > .5 ? LAST : 0;
    let f = -1; for (let d = 0; d <= LAST && f < 0; d++) f = s[want - d] ? want - d : s[want + d] ? want + d : -1;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    if (f >= 0 && v === 'p') { /* Phones: fit the whole ground above the counter, and mirror the bare earth to fill the rest. */
      const im = s[f], x = c.getContext('2d'), r = c.width / im.width * 1.04, iw = im.width * r, ih = im.height * r, left = (c.width - iw) / 2, top = c.height - ih - Math.min(84 * k, ih * .13);
      x.drawImage(im, left, top, iw, ih); for (const edge of [top, top + ih]) { x.save(); x.translate(0, edge); x.scale(1, -1); x.beginPath(); edge === top ? x.rect(0, 0, c.width, Math.max(0, top)) : x.rect(0, -(c.height - edge), c.width, c.height - edge); x.clip(); x.drawImage(im, left, edge === top ? 0 : -ih, iw, ih); x.restore(); }
    } else if (f >= 0) { const im = s[f], r = Math.max(c.width / im.width, c.height / im.height), iw = im.width * r, ih = im.height * r; c.getContext('2d').drawImage(im, (c.width - iw) * .75, (c.height - ih) * .35, iw, ih); }
    const n = PE.counts[want], b = p < .3 ? 0 : p < .72 ? 1 : 2;
    $$('.beat', st).forEach((e, i) => e.classList.toggle('on', i === b)); $$('.marks i', st).forEach((e, i) => e.classList.toggle('on', i < n)); $('#count').innerHTML = say(PE.C.entry.count, { n }); $('.hint', st).style.opacity = p > .05 ? 0 : 1;
    document.body.classList.toggle('over', st.getBoundingClientRect().bottom > 60);
  }); }
  PE.after = name => { if (name === '') paint(); else document.body.classList.remove('over'); };
  addEventListener('scroll', () => { if ($('#story')) paint(); }, { passive: true }); addEventListener('resize', () => { if ($('#story')) paint(); });

  PE.screen('teacher', () => { const { C, D } = PE, H = C.home;
    return `<section class="wrap sec first"><p class="small">${esc(D.school.name)}</p><h1 tabindex="-1">${esc(H.title)}</h1><div class="tiles">${H.cards.map(c => `<a class="tile ${c.tone}" href="#${c.to}"><span><b>${esc(c.title)}</b><span>${esc(c.text)}</span></span>${art(c.art)}</a>`).join('')}</div>
    <div class="strip"><div><h2>${esc(H.recordTitle)}</h2><p>${esc(H.recordText)}</p></div><a class="btn alt" href="#record">${esc(H.recordGo)}</a></div></section>`; });
})();
