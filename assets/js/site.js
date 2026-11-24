/* ACODAX — site interactions (nav, theme, tabs, reveal, trial form) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');

  // Theme toggle
  function currentTheme() {
    var t = doc.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  doc.setAttribute('data-theme', currentTheme());
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      doc.setAttribute('data-theme', next);
      try { localStorage.setItem('acx-theme', next); } catch (e) {}
    });
  });

  // Sticky nav border
  var nav = document.querySelector('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mega menus
  var triggers = document.querySelectorAll('[data-mega]');
  function closeAll(except) {
    triggers.forEach(function (t) {
      if (t === except) return;
      t.setAttribute('aria-expanded', 'false');
      var m = document.getElementById(t.getAttribute('aria-controls'));
      if (m) m.classList.remove('open');
    });
  }
  triggers.forEach(function (t) {
    var menu = document.getElementById(t.getAttribute('aria-controls'));
    var li = t.parentElement, timer;
    function open() { clearTimeout(timer); closeAll(t); t.setAttribute('aria-expanded', 'true'); menu.classList.add('open'); }
    function close() { timer = setTimeout(function () { t.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); }, 120); }
    t.addEventListener('click', function (e) { e.preventDefault(); t.getAttribute('aria-expanded') === 'true' ? (t.setAttribute('aria-expanded', 'false'), menu.classList.remove('open')) : open(); });
    if (window.matchMedia('(hover:hover)').matches) {
      li.addEventListener('mouseenter', open);
      li.addEventListener('mouseleave', close);
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav-menu')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); closeDrawer(); } });

  // Mobile drawer
  var drawer = document.getElementById('drawer');
  function openDrawer() { if (drawer) { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; } }
  function closeDrawer() { if (drawer) { drawer.classList.remove('open'); document.body.style.overflow = ''; } }
  document.querySelectorAll('[data-drawer-open]').forEach(function (b) { b.addEventListener('click', openDrawer); });
  document.querySelectorAll('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', closeDrawer); });

  // Tabs
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = list.querySelectorAll('[role="tab"]');
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (n === null) return;
        var nt = tabs[(n + tabs.length) % tabs.length]; nt.focus(); select(nt);
      });
    });
  });

  // Pricing billing toggle
  document.querySelectorAll('[data-billing]').forEach(function (b) {
    b.addEventListener('click', function () {
      var mode = b.getAttribute('data-billing');
      document.querySelectorAll('[data-billing]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      document.querySelectorAll('[data-monthly]').forEach(function (el) {
        el.textContent = mode === 'yearly' ? el.getAttribute('data-yearly') : el.getAttribute('data-monthly');
      });
      document.querySelectorAll('[data-billed]').forEach(function (el) {
        el.textContent = mode === 'yearly' ? 'per month, billed yearly' : 'per month, billed monthly';
      });
    });
  });

  // Trial forms → app signup with company name
  document.querySelectorAll('form[data-trial]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (f.querySelector('input') || {}).value || '';
      var src = f.getAttribute('data-trial') || 'website';
      var url = 'https://app.acodax.com/register?utm_source=website&utm_medium=' + encodeURIComponent(src) + '&utm_campaign=free_trial';
      if (name.trim()) url += '&company=' + encodeURIComponent(name.trim());
      window.location.href = url;
    });
  });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.05 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
