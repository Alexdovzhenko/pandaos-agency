/* ============================================================
   PANDAOS AGENCY — INTERACTIONS
   ============================================================ */

// ── Scroll reveal ──────────────────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ── Smooth anchor scroll (header offset) ──────────────────
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = document.querySelector('.header').offsetHeight + 16;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
  });
});

// ── Waitlist form (Formspree) ───────────────────────────────
(function () {
  const form    = document.getElementById('waitlistForm');
  const fields  = document.getElementById('wlFields');
  const success = document.getElementById('wlSuccess');
  const submit  = document.getElementById('wlSubmit');
  if (!form) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    let valid = true;
    ['wlName', 'wlEmail', 'wlCompany', 'wlSize'].forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      if (!el.value.trim() || (id === 'wlEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value))) {
        el.classList.add('error');
        el.addEventListener('input', function () { el.classList.remove('error'); }, { once: true });
        valid = false;
      }
    });
    if (!valid) return;

    submit.disabled = true;
    submit.innerHTML = '<span class="mini-spin"></span> Sending…';

    try {
      const data = new FormData(form);
      const res  = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' },
      });
      if (res.ok) {
        fields.classList.add('hidden');
        success.classList.remove('hidden');
      } else {
        throw new Error('Server error');
      }
    } catch (_) {
      submit.disabled = false;
      submit.innerHTML = 'Try again — something went wrong';
      submit.style.background = 'rgba(248,113,113,.2)';
      submit.style.boxShadow  = 'none';
      setTimeout(function () {
        submit.innerHTML = 'Apply for early access <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="8" x2="13" y2="8"/><polyline points="9 4 13 8 9 12"/></svg>';
        submit.style.background = '';
        submit.style.boxShadow  = '';
      }, 3000);
    }
  });
}());

// ── Use-case tabs ──────────────────────────────────────────
document.querySelectorAll('.uc-tab').forEach((tab) => {
  tab.addEventListener('click', function () {
    const key = this.dataset.tab;

    document.querySelectorAll('.uc-tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.uc-panel').forEach((p) => p.classList.remove('active'));

    this.classList.add('active');
    const panel = document.querySelector(`.uc-panel[data-panel="${key}"]`);
    if (panel) panel.classList.add('active');
  });
});

// ── FAQ accordion ──────────────────────────────────────────
document.querySelectorAll('.faq-q').forEach((btn) => {
  btn.addEventListener('click', function () {
    const item = this.closest('.faq-item');
    const isOpen = item.classList.contains('open');

    // Close all
    document.querySelectorAll('.faq-item').forEach((i) => {
      i.classList.remove('open');
      i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });

    // Toggle clicked
    if (!isOpen) {
      item.classList.add('open');
      this.setAttribute('aria-expanded', 'true');
    }
  });
});

// ── Sticky mobile CTA bar ──────────────────────────────────
(function () {
  const bar      = document.getElementById('mobileCta');
  const hero     = document.querySelector('.hero');
  const waitlist = document.getElementById('waitlist');
  if (!bar) return;

  const mq = window.matchMedia('(max-width: 560px)');

  function update () {
    if (!mq.matches) { bar.classList.add('hidden'); bar.setAttribute('aria-hidden','true'); return; }
    const heroBottom  = hero     ? hero.getBoundingClientRect().bottom  : 0;
    const waitlistTop = waitlist ? waitlist.getBoundingClientRect().top : Infinity;
    const viewH       = window.innerHeight;
    const shouldHide  = heroBottom > viewH * 0.6 || waitlistTop < viewH * 0.9;
    bar.classList.toggle('hidden', shouldHide);
    bar.setAttribute('aria-hidden', shouldHide ? 'true' : 'false');
  }

  window.addEventListener('scroll', update, { passive: true });
  mq.addEventListener('change', update);
  update();
}());

// ── Hero form → scroll to waitlist & prefill email ────────
(function () {
  const btn    = document.getElementById('heroFormBtn');
  const input  = document.getElementById('heroEmail');
  const wlEmail = document.getElementById('wlEmail');
  const target = document.getElementById('waitlist');
  if (!btn || !input || !target) return;

  function doScroll() {
    if (wlEmail) wlEmail.value = input.value.trim();
    const headerH = (document.querySelector('.header') || { offsetHeight: 80 }).offsetHeight;
    const top     = target.offsetTop - headerH - 16;
    const startY  = window.scrollY;
    const dist    = top - startY;
    const duration = 2500;
    let startTime  = null;
    const html     = document.documentElement;

    function ease(t) { return t < 0.5 ? 16*t*t*t*t*t : 1 - Math.pow(-2*t+2,5)/2; }

    html.style.scrollBehavior = 'auto';
    document.body.style.scrollBehavior = 'auto';

    function step(now) {
      if (!startTime) startTime = now;
      const t = Math.min((now - startTime) / duration, 1);
      window.scrollTo(0, startY + dist * ease(t));
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        html.style.scrollBehavior = '';
        document.body.style.scrollBehavior = '';
      }
    }

    requestAnimationFrame(step);
  }

  btn.addEventListener('click', doScroll);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doScroll();
  });
}());

// ── Client switcher hover animation ───────────────────────
(function () {
  const items = document.querySelectorAll('.sw-item');
  if (!items.length) return;

  items.forEach((item) => {
    item.addEventListener('mouseenter', function () {
      items.forEach((i) => i.classList.remove('sw-active'));
      this.classList.add('sw-active');
    });
  });
})();
