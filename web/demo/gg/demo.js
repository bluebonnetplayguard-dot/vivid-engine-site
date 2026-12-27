// Sample site. Nothing typed here is saved or sent anywhere.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
document.documentElement.classList.add('js');

// ---- toast and owner notes ----
let toastTimer;
const toast = text => { const t = $('.toast'); t.textContent = text; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3800); };
$('#notes').addEventListener('click', e => { const on = document.body.classList.toggle('notes'); e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? 'Hide owner notes' : 'Show owner notes'; });
$('#call').addEventListener('click', () => toast('On your site, this button calls you.'));

// ---- walk the job site: the camera moves over one wide picture, then a sharp close-up fades in ----
const SCENE = { w: 2880, h: 1452 };
const STOPS = { storefront: [0, 350, 900, 454], remodel: [490, 455, 830, 418], slab: [820, 668, 1090, 550], drain: [1755, 810, 990, 499], dig: [1712, 435, 1120, 565] };
const hero = $('#walk'), stage = $('.stage'), scene = $('.scene');
let stop = 'all';
function camera(name) {
  const W = stage.clientWidth, H = stage.clientHeight, wide = W >= 900;
  // Whole site: on a computer the picture sits at the bottom with sky above; on a phone we frame the house, slab and machine.
  const all = wide ? [0, SCENE.h - Math.min(SCENE.h, SCENE.w * H / W), SCENE.w, Math.min(SCENE.h, SCENE.w * H / W)] : [900, 300, 1980, 1100];
  const [x, y, w, h] = name === 'all' ? all : STOPS[name];
  const k = name === 'all' && wide ? Math.max(W / w, H / SCENE.h) : Math.max(W / w, H / h);
  let tx = W / 2 - (x + w / 2) * k, ty = name === 'all' && wide ? H - SCENE.h * k * .87 : H / 2 - (y + h / 2) * k;
  tx = Math.min(0, Math.max(W - SCENE.w * k, tx));
  if (!(name === 'all' && wide)) ty = Math.min(0, Math.max(H - SCENE.h * k, ty));
  scene.style.width = SCENE.w + 'px'; scene.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
}
function walk(name) {
  stop = name; hero.dataset.stop = name;
  $$('.close').forEach(i => { const on = i.dataset.for === name; if (on && !i.src) i.src = i.dataset.src; i.classList.toggle('on', on); });
  $$('.panel').forEach(p => { p.hidden = p.dataset.panel !== name; });
  $$('.stops button').forEach(b => { const on = b.dataset.go === name; b.setAttribute('aria-pressed', on); if (on) { const r = b.parentElement; r.scrollTo?.({ left: b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } });
  camera(name);
}
stage.classList.add('still'); camera('all'); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('still')));
addEventListener('resize', () => { stage.classList.add('still'); camera(stop); requestAnimationFrame(() => stage.classList.remove('still')); });
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'), add = e.target.closest('[data-add]');
  if (go) walk(go.dataset.go);
  if (add) { const box = $(`[name=work][value=${add.dataset.add}]`); box.checked = true; add.textContent = 'Added to my quote'; toast('Added. Build my quote has it ticked for you.'); }
});

// ---- the yard: water collects wherever the ground gives it no way down to the ditch ----
const X0 = 300, STEP = 5, N = (1000 - X0) / STEP + 1;
const ground = (x, t) => { // height above the bottom of the drawing
  const dip = 34 * Math.exp(-(((x - 400) / 78) ** 2)), hump = 9 * Math.exp(-(((x - 640) / 110) ** 2));
  const before = 146 - dip + hump, after = 152 - (x - X0) * 0.058;
  const ditch = 78 * Math.exp(-(((x - 905) / 42) ** 4));
  return before * (1 - t) + after * t - ditch;
};
function yard(t) {
  const g = [], w = [];
  for (let i = 0; i < N; i++) g.push(ground(X0 + i * STEP, t));
  const ditchAt = Math.round((905 - X0) / STEP);
  let rim = -1;
  for (let i = ditchAt; i >= 0; i--) { rim = Math.max(rim, g[i]); w[i] = rim; }         // the house is a wall, the ditch is the way out
  const full = g[ditchAt] + 16 + 26 * t;                                                 // the ditch fills as the yard empties
  for (let i = 0; i < N; i++) { if (i >= ditchAt) w[i] = g[i]; if (Math.abs(i - ditchAt) < 18) w[i] = Math.max(w[i], g[i], full); }
  const pt = (h, i) => `${X0 + i * STEP} ${(400 - h).toFixed(1)}`, line = g.map(pt).join('L');
  $('#dirt').setAttribute('d', `M${line}L1000 400L${X0} 400Z`); $('#turf').setAttribute('d', 'M' + line);
  $('#wet').setAttribute('d', `M${w.map(pt).join('L')}L1000 400L${X0} 400Z`);
  const depth = Math.max(...w.slice(0, 60).map((v, i) => v - g[i]));
  $('#where').textContent = depth > 18 ? 'Water stands by the slab.' : depth > 5 ? 'Less water, still a wet spot.' : depth > .8 ? 'Nearly there.' : 'The rain runs to the ditch.';
  return depth;
}
$('.rain').innerHTML = Array.from({ length: 46 }, (_, i) => { const r = n => Math.abs(Math.sin((i + 1) * n) * 9301) % 1, x = 325 + r(12.9) * 665, y = 30 + r(78.2) * 165; return `<line x1="${x | 0}" y1="${y | 0}" x2="${(x | 0) - 5}" y2="${(y | 0) + 20}" style="animation-delay:-${(i * 37 % 90) / 100}s"/>`; }).join('');
const grade = $('#grade'); grade.addEventListener('input', () => yard(grade.value / 100)); yard(0);

// ---- quote builder ----
const form = $('#builder'), stepEls = $$('[data-step]'), err = $('.err'), next = $('.next'), back = $('.back');
let at = 0;
const picked = name => $$(`[name=${name}]:checked`, form);
const NEAR = z => /^77[0-5]/.test(z);
const show = (i, focus = true) => {
  at = i; err.textContent = ''; stepEls.forEach((s, k) => { s.hidden = k !== i; });
  back.hidden = i === 0; next.textContent = i === stepEls.length - 1 ? 'Write my message' : 'Next';
  $('.track').setAttribute('aria-valuenow', i + 1); $('.track span').style.width = (i + 1) * 20 + '%';
  if (focus) $('input', stepEls[i]).focus({ preventScroll: true });
};
const wrong = [() => picked('work').length ? '' : 'Pick at least one kind of work.', () => picked('size').length ? '' : 'Pick the closest size.', () => picked('when').length ? '' : 'Pick a time.', () => /^\d{5}$/.test(form.elements.zip.value) ? '' : 'Enter a 5-digit ZIP code.', () => form.elements.who.value.trim() ? '' : 'Enter a name.'];
form.elements.zip.addEventListener('input', () => { const z = form.elements.zip.value, a = $('.area'); a.textContent = /^\d{5}$/.test(z) ? NEAR(z) ? 'That’s in our area.' : 'That’s outside our usual area. Send it anyway and we’ll tell you.' : ''; });
back.addEventListener('click', () => show(at - 1));
form.addEventListener('submit', e => {
  e.preventDefault(); const w = wrong[at](); if (w) { err.textContent = w; return; }
  if (at < stepEls.length - 1) return show(at + 1);
  const work = picked('work').map(x => x.dataset.say), list = work.length > 1 ? work.slice(0, -1).join(', ') + ' and ' + work.at(-1) : work[0];
  $('.msg').textContent = `Hi, this is ${form.elements.who.value.trim()}. I need ${list} for ${picked('size')[0].value} in ${form.elements.zip.value}, ${picked('when')[0].value}.${form.elements.more.value.trim() ? ' ' + form.elements.more.value.trim() : ''}`;
  const p = $('.phone'); p.hidden = false; p.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); toast('Your message is ready. This is a sample, so nothing was sent.');
});
show(0, false);
