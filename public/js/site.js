// How the website moves and how the two forms work. Sending is in send.js.
import { send, handoff } from './send.js';
export function startSite(root) {
  const $$ = (s, r = root) => [...r.querySelectorAll(s)], $ = (s, r = root) => r.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = v => Math.min(1, Math.max(0, v)), jobs = []; let queued = false;
  const tick = () => { queued = false; jobs.forEach(f => f()); }, onScroll = f => { jobs.push(f); f(); };
  const wake = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  for (const x of ['scroll', 'resize', 'hashchange', 'load']) addEventListener(x, wake, { passive: true });
  root.classList.add('live');
  function slider(el) {
    const grip = $('.grip', el); let at = 50, on = false, mine = false, x0 = 0;
    const set = v => { at = Math.min(100, Math.max(0, v)); el.style.setProperty('--at', at + '%'); el.classList.toggle('low', at < 16); el.classList.toggle('high', at > 84); grip.setAttribute('aria-valuenow', Math.round(at)); };
    const move = e => { const r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    // A finger only takes over once it moves sideways, so scrolling past on a phone never grabs the handle.
    el.addEventListener('pointerdown', e => { on = true; x0 = e.clientX; try { el.setPointerCapture(e.pointerId); } catch {} if (e.pointerType === 'mouse') { mine = true; move(e); } });
    el.addEventListener('pointermove', e => { if (on && (mine || Math.abs(e.clientX - x0) > 7)) { mine = true; move(e); } });
    for (const x of ['pointerup', 'pointercancel']) el.addEventListener(x, () => (on = false));
    grip.addEventListener('keydown', e => { const d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key]; mine = true; if (d) set(at + d); else if (e.key === 'Home') set(0); else if (e.key === 'End') set(100); else return; e.preventDefault(); });
    if (!('scrub' in el.dataset) && !calm) {
      set(92); el.hello = () => { const t0 = performance.now(), go = t => { if (mine) return; const k = clamp((t - t0 - 250) / 1900), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; set(92 - 46 * e - Math.sin(Math.PI * e) * 26); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
      hello.observe(el);
    }
    if ('scrub' in el.dataset && !calm) onScroll(() => { // before turns to after as the picture travels up the screen
      const r = el.getBoundingClientRect(); if (mine || !r.height || r.bottom < 0 || r.top > innerHeight) return;
      set(96 - 92 * clamp(((innerHeight - r.top) / (innerHeight + r.height) - .36) / .34));
    });
  }
  // Sliders that do not follow the scroll sweep once when first seen, so people know they move.
  const hello = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.hello(); hello.unobserve(e.target); } }), { threshold: .55 });
  $$('[data-slider]').forEach(slider);
  const burger = $('.burger'), menu = $('#menu');
  burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); $('.drop', menu).open = false; } });
  document.addEventListener('click', e => { if (!e.target.closest('.drop')) $('.drop', menu).open = false; });

  // The opening: doors swing open on the mess, the top shelf turns over by itself, and scrolling tidies the rest.
  const tidy = $('[data-tidy]');
  if (tidy) {
    const stage = $('.stage', tidy), pin = $('.pin', tidy), hold = $('.hold', tidy), way = $('.way', tidy), inside = $('.inside', tidy), clean = $('.tidied', tidy), pic = $('img', clean), rod = $('.wand', tidy), sets = $$('.now', tidy);
    let now = 0, first = 0, open = false, running = false, last = 0, line = 0, h = 0;
    const draw = () => { // whole pixels, moved by the graphics card, so nothing shakes or tears
      const d = devicePixelRatio || 1, y = Math.round(now * h * d) / d;
      clean.style.transform = `translate3d(0,${y - h}px,0)`; pic.style.transform = `translate3d(0,${h - y}px,0)`; rod.style.transform = `translate3d(0,${now > .998 ? h + 40 : now < .002 ? -40 : y}px,0)`;
      const n = now < .15 ? 0 : now < .42 ? 1 : now < .7 ? 2 : now < .97 ? 3 : 4; if (n !== line) { line = n; sets.forEach(p => $$('span', p).forEach((l, i) => l.classList.toggle('on', i === n))); }
    };
    // Finished at about half way, so the whole tidy closet stays on screen a while before the page moves on.
    const goal = () => { if (!open) return 0; const [a, b] = getComputedStyle(stage).position === 'sticky' ? [stage, tidy] : [hold, pin]; return Math.max(first, clamp((a.getBoundingClientRect().top - b.getBoundingClientRect().top) / ((b.offsetHeight - a.offsetHeight) * .53))); };
    const run = t => { const dt = last ? Math.min(50, t - last) : 16; last = t; const g = goal(), d = g - now; if (Math.abs(d) < .0006) { now = g; draw(); running = false; return; } const most = dt * .003; now += Math.max(-most, Math.min(most, d * (1 - Math.exp(-dt / 95)))); draw(); requestAnimationFrame(run); };
    const start = () => { if (!running && tidy.offsetHeight) { running = true; last = 0; requestAnimationFrame(run); } };
    new ResizeObserver(() => { h = inside.clientHeight; draw(); }).observe(inside);
    if (calm) { way.classList.remove('shut'); now = 1; h = inside.clientHeight; draw(); } else {
      const wait = ms => new Promise(r => setTimeout(r, ms)), ready = Promise.race([Promise.all($$('.inside img', tidy).map(i => i.decode().catch(() => {}))), wait(3000)]);
      const look = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; look.disconnect(); ready.then(() => wait(tidy.offsetTop < 200 && scrollY < 40 ? 350 : 60)).then(() => { way.classList.remove('shut'); return wait(650); }).then(() => { open = true; start(); return wait(700); }).then(() => { first = .11; start(); }); }, { threshold: .4 });
      look.observe(way); onScroll(start);
    }
  }
  // Things that move once, when they first come into view.
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .35 });
  $$('[data-seen]').forEach(x => seen.observe(x));
  // The finished closet plays only while it is on screen, and never if someone pauses it.
  $$('[data-film]').forEach(film => {
    const btn = film.parentNode.querySelector('.filmbtn'); let want = !calm;
    const label = () => { btn.textContent = film.paused ? 'Play' : 'Pause'; btn.setAttribute('aria-label', film.paused ? 'Play the video' : 'Pause the video'); };
    const go = () => want ? film.play().catch(() => {}) : film.pause();
    film.onplay = film.onpause = label; label(); btn.onclick = () => { want = film.paused; go(); };
    new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? go() : film.pause(); }, { threshold: .3 }).observe(film);
  });
  // A "Book" button on a service page ticks that service on the booking page. Works across real pages too.
  const tickPick = s => $$('#book-form [name=pick]').forEach(i => { if (i.value === s) i.checked = true; });
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => { tickPick(a.dataset.pick); try { sessionStorage.setItem('pick', a.dataset.pick); } catch {} }));
  try { const s = sessionStorage.getItem('pick'); if (s) { tickPick(s); if ($('#book-form') && location.pathname.startsWith('/book')) sessionStorage.removeItem('pick'); } } catch {}

  // Remember which page brought someone to the booking page.
  let from = root.dataset.from; try { if (from) sessionStorage.setItem('from', from); else from = sessionStorage.getItem('from') || ''; } catch {}
  // Shown if the lead could not be sent by itself: their own text or email app opens with everything filled in.
  const lastTap = (lead, name) => {
    const box = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'), row = document.createElement('div'), h2 = handoff(lead); box.className = 'done'; box.setAttribute('role', 'status'); row.className = 'handoff';
    h.textContent = `One last tap, ${name}`; p.textContent = 'Pick how to send this to me. It is already filled in, so just press send.';
    for (const [t, u] of [['Text it to me', h2.sms], ['Email it to me', h2.mail]]) { const l = document.createElement('a'); l.className = 'btn'; l.href = u; l.textContent = t; row.append(l); }
    box.append(h, p, row); return box;
  };
  // The short form: a name and one way to reach them is enough to be a lead.
  $$('[data-quick]').forEach(form => {
    const err = $('.err', form), btn = $('button', form);
    form.onsubmit = async e => {
      e.preventDefault(); err.textContent = ''; const f = new FormData(form), name = String(f.get('name')).trim(), reach = String(f.get('reach')).trim(), mail = reach.includes('@');
      const lead = { name, phone: mail ? '' : reach, email: mail ? reach : '', service: form.dataset.quick, from };
      btn.disabled = true; btn.textContent = 'Sending...';
      try {
        const sent = await send(lead, f.get('website')), first = name.split(' ')[0];
        if (!sent) { const box = lastTap(lead, first); box.style.gridColumn = '1/-1'; form.replaceChildren(box); return; }
        const box = document.createElement('p'), b = document.createElement('b'); box.className = 'thanks'; box.setAttribute('role', 'status'); b.textContent = `Thank you, ${first}!`;
        box.append(b, mail ? 'I have your request, and I will email you soon.' : 'I have your request, and I will call you soon from (937) 361-3055.'); form.replaceChildren(box);
      } catch (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = 'Call me back'; }
    };
  });
  $$('[data-ask]').forEach(form => {
    const err = $('.err', form), btn = $('.send', form), next = $('.next', form), back = $('.back', form), panes = $$('[data-step]', form);
    let step = 0;
    const picks = () => $$('[name=pick]:checked', form).map(i => i.value), when = () => $$('[name=when]:checked', form).map(i => i.value);
    const show = (n, focus = true) => {
      step = n; panes.forEach((p, i) => (p.hidden = i !== n)); err.textContent = '';
      $('.prog p', form).textContent = `Step ${n + 1} of 3`; $('.prog b', form).style.width = (n + 1) / 3 * 100 + '%';
      back.hidden = !n; next.hidden = n === 2; btn.hidden = n !== 2;
      $('.chosen', form).textContent = [picks().join(', ') || 'Not sure yet', when().length ? 'Call: ' + when().join(', ').toLowerCase() : ''].filter(Boolean).join('. ');
      if (focus) { $('legend', panes[n]).focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 140) form.scrollIntoView({ block: 'start' }); }
    };
    next.onclick = () => show(step + 1); back.onclick = () => show(step - 1);
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && step < 2 && e.target.matches('input')) { e.preventDefault(); show(step + 1); } });
    form.onsubmit = async e => {
      e.preventDefault(); if (step < 2) return show(step + 1); err.textContent = ''; btn.disabled = true; btn.textContent = 'Sending...';
      const f = new FormData(form), get = k => String(f.get(k) || '').trim(), name = get('name'), first = name.split(' ')[0];
      const lead = { name, phone: get('phone'), email: get('email'), town: get('area'), service: picks().join(', ') || 'Not sure yet', when: when().join(', '), note: get('details'), from, smsOk: f.has('smsOk'), emailOffers: f.has('emailOffers'), smsOffers: f.has('smsOffers') };
      try {
        if (!await send(lead, f.get('website'))) { form.replaceChildren(lastTap(lead, first)); form.scrollIntoView({ block: 'center' }); return; }
        const box = document.createElement('div'); box.className = 'done'; box.setAttribute('role', 'status');
        const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = `Thank you, ${first}!`; h.style.marginBottom = '14px';
        p.className = 'big'; p.textContent = 'I have your request, and I will reach out soon.';
        const list = document.createElement('ol'), more = document.createElement('p'), see = document.createElement('a');
        for (const t of ['Save my number, so you know it is me: (937) 361-3055.', 'Leave the mess just as it is. It helps me see how you really live.', 'Want to show me? Text me a photo of the space any time before we talk.']) { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = t; li.append(s); list.append(li); }
        see.href = '/before-after/'; see.textContent = 'See more before and afters'; see.className = 'more'; more.append(see);
        box.append(h, p, list, more); form.replaceChildren(box); form.scrollIntoView({ block: 'center' });
      } catch (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = 'Send my request'; }
    };
  });
}
