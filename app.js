(function () {
  'use strict';
  var cfg = window.BUSINESS || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Contact buttons (WhatsApp / phone from config.js) ---------- */
  function showNotice() {
    var t = document.getElementById('notice');
    if (!t) return;
    t.hidden = false;
    clearTimeout(window.__nt);
    window.__nt = setTimeout(function () { t.hidden = true; }, 5000);
  }
  function contact(kind, product) {
    var n = kind === 'wa' ? cfg.whatsapp : cfg.phone;
    if (!n) { showNotice(); return; }
    if (kind === 'wa') {
      var msg = 'שלום, אשמח לקבל מידע' + (product ? ' על ' + product : ' על פתרונות אוויר דחוס');
      window.open('https://wa.me/' + String(n).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    } else {
      location.href = 'tel:' + n;
    }
  }
  document.querySelectorAll('[data-contact]').forEach(function (b) {
    b.addEventListener('click', function () { contact(b.dataset.contact, b.dataset.product || ''); });
  });

  /* ---------- Catalogue filter + search ---------- */
  var category = 'הכל';
  var search = document.getElementById('search');
  var countEl = document.getElementById('count');
  function filter() {
    var q = (search ? search.value : '').trim().toLowerCase();
    var count = 0;
    document.querySelectorAll('.card[data-cat]').forEach(function (p) {
      var ok = (category === 'הכל' || p.dataset.cat === category) && p.dataset.search.toLowerCase().indexOf(q) !== -1;
      p.hidden = !ok;
      if (ok) count++;
    });
    var e = document.getElementById('empty');
    if (e) e.hidden = count !== 0;
    if (countEl) countEl.textContent = (count < 10 ? '0' : '') + count;
  }
  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      category = b.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach(function (x) {
        x.classList.toggle('active', x === b);
        x.setAttribute('aria-pressed', String(x === b));
      });
      filter();
    });
  });
  if (search) search.addEventListener('input', filter);

  /* ---------- Mobile menu ---------- */
  var menu = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  function closeMenu() {
    if (nav) nav.classList.remove('open');
    if (menu) menu.setAttribute('aria-expanded', 'false');
  }
  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Reduced motion: stop SVG (SMIL) rotor animation ---------- */
  function syncMotion() {
    document.querySelectorAll('svg.dwg').forEach(function (s) {
      if (!s.pauseAnimations) return;
      if (reduce && reduce.matches) s.pauseAnimations(); else s.unpauseAnimations();
    });
  }
  syncMotion();
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', syncMotion);

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window && !(reduce && reduce.matches)) {
    var items = document.querySelectorAll('[data-reveal]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (el.dataset.reveal ? Number(el.dataset.reveal) * 90 : 0) + 'ms';
      io.observe(el);
    });
  }
})();
