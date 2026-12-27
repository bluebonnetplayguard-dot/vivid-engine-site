// Homepage town: tapping a pin flies the drone there and shows the example for it.
{
  const town = document.querySelector('.town');
  if (town) {
    const pins = [...town.querySelectorAll('.pin')], drone = town.querySelector('.drone');
    let timer;
    const pick = (pin, focus) => {
      pins.forEach(p => {
        const on = p === pin, panel = document.getElementById(p.getAttribute('aria-controls'));
        p.setAttribute('aria-selected', on); p.tabIndex = on ? 0 : -1; panel.hidden = !on;
        panel.querySelector('.mock').classList.toggle('go', on);
      });
      drone.style.setProperty('--x', pin.dataset.dx + '%'); drone.style.setProperty('--y', pin.dataset.dy + '%');
      drone.classList.add('fly'); clearTimeout(timer); timer = setTimeout(() => drone.classList.remove('fly'), 1500);
      if (focus) pin.focus({ preventScroll: true });
    };
    pins.forEach((p, i) => {
      p.addEventListener('click', () => pick(p));
      p.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (step) { e.preventDefault(); pick(pins[(i + step + pins.length) % pins.length], true); }
      });
    });
    requestAnimationFrame(() => setTimeout(() => pick(pins[0]), 350)); // the drone flies in from the water once
  }
}
// Phone menu: close it with Escape or by tapping outside.
{
  const menu = document.querySelector('.menu');
  if (menu) {
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  }
}
// Which ad or link brought this visit? Kept in this tab only (no cookie) and sent along with a request, so the owner knows what works.
{
  const q = new URLSearchParams(location.search), keep = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  const tag = keep.filter(k => q.get(k)).map(k => k.replace('utm_', '') + '=' + q.get(k).slice(0, 90)).join(' ');
  try { if (tag) sessionStorage.setItem('ve-source', `${location.pathname} ${tag}`.slice(0, 300)); } catch {}
}
// Quote form. If the request cannot be saved, the person gets their message back as a ready text message, so no lead is lost.
{
  const form = document.getElementById('quote');
  if (form) {
    const said = form.querySelector('.said'), send = form.querySelector('button'), label = send.textContent;
    const want = location.hash.slice(1), service = form.elements.service;
    if ([...service.options].some(o => o.value === want)) service.value = want;
    const mark = (name, msg) => {
      const f = form.elements[name], e = document.getElementById(name + '-err');
      f.setAttribute('aria-invalid', msg ? 'true' : 'false'); e.textContent = msg; return !msg;
    };
    const say = (text, link) => {
      said.className = 'said box'; said.textContent = text + ' ';
      if (link) { const a = document.createElement('a'); a.href = link; a.textContent = 'Send it as a text instead'; said.append(a); }
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      // The ad page asks two more things. They travel inside the message, so the server saves them without any change.
      const more = [d.best_time && `Best time: ${d.best_time}.`, d.now_site && `Website now: ${d.now_site}`].filter(Boolean).join(' ');
      delete d.best_time; delete d.now_site; if (more) d.message = `${d.message}\n${more}`.trim();
      try { d.source = sessionStorage.getItem('ve-source') || ''; } catch {}
      const okName = mark('name', d.name.trim() ? '' : 'Enter your name.');
      const okReach = mark('phone', d.phone.trim() || d.email.trim() ? '' : 'Enter a phone number or an email so we can reach you.');
      const okMail = mark('email', !d.email.trim() || /^\S+@\S+\.\S+$/.test(d.email.trim()) ? '' : 'Check the email address.');
      if (!okName || !okReach || !okMail) { form.querySelector('[aria-invalid=true]').focus(); return; }
      if (document.body.dataset.preview) { say('This is the private preview, so nothing was sent. On the live site this is where the thank-you message shows.'); return; }
      const text = `Hi Vivid Engine, this is ${d.name}${d.business ? ' from ' + d.business : ''}. I'd like a quote for: ${service.selectedOptions[0].text}. ${d.message}`;
      const sms = form.dataset.sms + '?&body=' + encodeURIComponent(text.trim());
      send.disabled = true; send.textContent = 'Sending your request';
      const stop = new AbortController(), late = setTimeout(() => stop.abort(), 20000); // a weak signal must not leave them waiting forever
      try {
        const r = await fetch('/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d), signal: stop.signal });
        if (!r.ok) throw new Error();
        const got = await r.json();
        form.reset(); say(`Thanks. We have your request and will reply within one business day. Your reference is ${got.ref}.`);
        if (got.counted) window.dispatchEvent(new CustomEvent('quote-saved', { detail: { ref: got.ref } })); // only after the server saved a new request
      } catch { say('Your request did not go through. Your answers are still here, so you can try again.', sms); }
      clearTimeout(late);
      send.disabled = false; send.textContent = label;
    });
  }
}
// Ad page: show the package that fits, and carry the choice into the form.
{
  const picks = [...document.querySelectorAll('[name=stuck]')], fits = [...document.querySelectorAll('.fit')], service = document.getElementById('service');
  const fit = id => fits.forEach(f => { f.hidden = f.dataset.fit !== id; });
  picks.forEach(p => p.addEventListener('change', () => fit(p.value)));
  if (picks.length) fit(picks.find(p => p.checked)?.value || picks[0].value);
  document.addEventListener('click', e => { const w = e.target.closest('[data-want]'); if (w && service) service.value = w.dataset.want; });
  const want = { '#rescue': 'website-rescue', '#launch': 'new-business-launch', '#professional': 'professional-website', '#complete': 'complete-digital-launch' }[location.hash]; // links from the price list
  if (want && picks.length) { service.value = want; document.getElementById('quote-form').scrollIntoView(); }
}
// Facebook's counter. Off unless the build sets a number, and off for anyone whose browser asks not to be tracked.
{
  const id = document.body.dataset.pixel;
  if (id && !navigator.globalPrivacyControl) {
    const f = window.fbq = function () { f.callMethod ? f.callMethod(...arguments) : f.queue.push(arguments); };
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; window._fbq = f;
    const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s);
    f('set', 'autoConfig', false, id); f('init', id); f('track', 'PageView');
    window.addEventListener('quote-saved', e => f('track', 'Lead', {}, { eventID: e.detail.ref })); // only after the server saved a new request
    document.addEventListener('click', e => { if (e.target.closest('a[href^="tel:"],a[href^="sms:"]')) f('track', 'Contact'); });
  }
}
// Preview only: switch between the new and the current logo.
{
  const buttons = [...document.querySelectorAll('[data-pick-logo]')];
  const set = v => { document.body.dataset.logo = v; buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.pickLogo === v)); try { localStorage.setItem('ve-logo', v); } catch {} };
  buttons.forEach(b => b.addEventListener('click', () => set(b.dataset.pickLogo)));
  if (buttons.length) { let v = 'new'; try { v = localStorage.getItem('ve-logo') || v; } catch {} set(v); }
}
