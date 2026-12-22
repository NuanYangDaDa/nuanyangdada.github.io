/* 向上突破 — 全站基础交互（克制、无特效） */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var header = $('.site-header'), topBtn = $('.to-top');
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 10);
    if (topBtn) topBtn.classList.toggle('show', y > 480);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  // 移动端菜单
  var menuBtn = $('.menu-btn'), mobileNav = $('.mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') !== 'true';
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileNav.classList.toggle('open', open);
    });
    $$('a', mobileNav).forEach(function (a) {
      a.addEventListener('click', function () {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.classList.remove('open');
      });
    });
  }

  // 滚动淡入
  var reveals = $$('.reveal');
  function revealInView() {
    reveals.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * .96 && r.bottom > 0) el.classList.add('in');
    });
  }
  if ('IntersectionObserver' in window && !reduce) {
    var obs = new IntersectionObserver(function (entries, o) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
      });
    }, { threshold: .02, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach(function (el) { obs.observe(el); });
    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) $$('.reveal', t.closest('section') || document).forEach(function (el) { el.classList.add('in'); });
    }
    window.addEventListener('load', function () { setTimeout(revealInView, 100); });
    window.addEventListener('hashchange', function () { setTimeout(revealInView, 60); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // FAQ 手风琴
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      var open = item.classList.contains('open');
      $$('.faq-item').forEach(function (i) { i.classList.remove('open'); });
      if (!open) item.classList.add('open');
    });
  });

  // 案例筛选
  var filterBtns = $$('.filter-btn');
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        $$('[data-cat]').forEach(function (card) {
          var cats = (card.getAttribute('data-cat') || '').split(' ');
          card.classList.toggle('hide', f !== 'all' && cats.indexOf(f) === -1);
        });
      });
    });
  }

  // 复制
  var toast = $('.toast'), toastTimer;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { say('已复制：' + text); }, fb);
    } else fb();
    function fb() {
      var i = document.createElement('textarea');
      i.value = text; i.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(i); i.select();
      try { document.execCommand('copy'); say('已复制：' + text); } catch (e) { say('请手动复制：' + text); }
      document.body.removeChild(i);
    }
  }
  $$('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var text = el.getAttribute('data-copy');
      var href = el.getAttribute('data-href');
      if (href && href.indexOf('tel:') === 0) {
        copy(text);
        if (/Mobile|Android|iPhone/i.test(navigator.userAgent)) setTimeout(function () { location.href = href; }, 300);
      } else { e.preventDefault(); copy(text); }
    });
  });

  // 二维码放大
  var qr = $('#qrImg'), lb = $('.lightbox');
  if (qr && lb) {
    qr.addEventListener('click', function () { $('#lightboxImg').src = qr.src; lb.classList.add('open'); });
    $('.lightbox-close').addEventListener('click', function () { lb.classList.remove('open'); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('open'); });
  }

  // 覆盖旧内页的 confirm/alert 弹窗
  window.showTrialContact = function () { location.href = './contact.html'; };
  window.copyUrl2 = function () { copy('YesupTop'); };
  window.callphone = function () { location.href = 'tel:18884001238'; };
})();
