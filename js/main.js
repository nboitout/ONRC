/* NTRO — main.js v2 */

// Navigation
(function () {
  const toggle = document.getElementById('mobileMenuToggle');
  const nav = document.getElementById('mainNav');
  const services = nav.querySelector('details');

  function closeMenu() {
    nav.classList.remove('nav--open');
    toggle.setAttribute('aria-expanded', 'false');
    services.open = false;
  }

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('nav--open');
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) services.open = false;
  });
  document.addEventListener('click', (event) => {
    if (toggle.contains(event.target)) return;
    if (!nav.contains(event.target) || event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (services.open) {
      services.open = false;
      services.querySelector('summary').focus();
    } else if (nav.classList.contains('nav--open')) {
      closeMenu();
      toggle.focus();
    }
  });
})();

// Sticky header class
(function () {
  const h = document.querySelector('.header');
  if (!h) return;
  window.addEventListener('scroll', () => h.classList.toggle('header--scrolled', window.scrollY > 20), { passive: true });
})();

// Scroll-to-top
(function () {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 400), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// Animated counters
(function () {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const run  = (el) => {
    const target   = parseFloat(el.dataset.count);
    const suffix   = el.dataset.suffix   || '';
    const decimals = parseInt(el.dataset.decimals || '0');
    const dur = 1600;
    const t0  = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = (target * ease(p)).toFixed(decimals)
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  els.forEach((el) => io.observe(el));
})();

// News tabs
(function () {
  const tabs   = document.querySelectorAll('[data-tab-target]');
  const panels = document.querySelectorAll('[role="tabpanel"]');
  if (!tabs.length) return;
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.tabTarget);
      if (!target) return;
      tabs.forEach((b)   => { b.classList.remove('news-tab--active'); b.setAttribute('aria-selected', 'false'); });
      panels.forEach((p) => { p.hidden = true; p.classList.remove('news-panel--active'); });
      btn.classList.add('news-tab--active');
      btn.setAttribute('aria-selected', 'true');
      target.hidden = false;
      target.classList.add('news-panel--active');
    });
  });
})();

// Search the services described on this page.
(function () {
  const form = document.getElementById('searchForm');
  const results = document.getElementById('searchResults');
  const status = results.querySelector('[role="status"]');
  const list = results.querySelector('ul');
  const input = form.querySelector('input');
  const category = form.querySelector('select');
  const cards = document.querySelectorAll('.svc-card');

  function normalize(text) {
    return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const terms = normalize(input.value).trim().split(/\s+/);
    list.replaceChildren();
    for (const card of cards) {
      if (category.value && card.dataset.category !== category.value) continue;
      const text = normalize(card.textContent);
      if (!terms.every(term => text.includes(term))) continue;
      const link = document.createElement('a');
      link.href = '#' + card.id;
      link.textContent = card.querySelector('h3').textContent;
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    }
    results.hidden = false;
    status.textContent = list.childElementCount
      ? status.dataset.found + ' (' + list.childElementCount + ')'
      : status.dataset.empty;
  });
  form.addEventListener('input', () => { results.hidden = true; });
})();
