/* ============================================================
   内页统一交互增强 — 导航 / 动效 / 友好联系弹窗
   ============================================================ */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };

  /* ---------- 注入统一导航 ---------- */
  var nav = document.createElement('div');
  nav.className = 'ys-nav';
  nav.innerHTML =
    '<div class="ys-progress" id="ysProgress"></div>' +
    '<div class="ys-nav-inner">' +
      '<a href="./index.html" class="ys-brand" aria-label="返回首页">' +
        '<span class="ys-brand-mark"><img src="./static/cropped-rocket-1-e1697612193232-60x60.png" alt="向上突破"></span>' +
        '<span class="ys-brand-name"><b>向上突破</b><small>YESUP TOP · CHENGDU</small></span>' +
      '</a>' +
      '<nav class="ys-links" aria-label="站内导航">' +
        '<a href="./index.html">首页</a>' +
        '<a href="./case.html" class="active">案例介绍</a>' +
        '<a href="./index.html#wencan">业务范围</a>' +
        '<a href="./index.html#about">关于我们</a>' +
        '<a href="./index.html#contact">联系</a>' +
      '</nav>' +
      '<button class="ys-cta" type="button" id="ysNavCta">聊聊需求 ↗</button>' +
      '<button class="ys-menu" type="button" id="ysMenu" aria-label="菜单" aria-expanded="false"><span></span><span></span></button>' +
    '</div>';
  var drawer = document.createElement('div');
  drawer.className = 'ys-drawer';
  drawer.innerHTML =
    '<a href="./index.html">首页</a>' +
    '<a href="./case.html">案例介绍</a>' +
    '<a href="./index.html#wencan">业务范围</a>' +
    '<a href="./index.html#about">关于我们</a>' +
    '<a href="./index.html#contact">联系</a>' +
    '<a href="./mtms.html">微网实格平台</a>';
  document.body.insertBefore(nav, document.body.firstChild);
  document.body.appendChild(drawer);

  /* ---------- 注入 Toast / 联系弹窗 / 回到顶部 ---------- */
  var toast = document.createElement('div');
  toast.className = 'ys-toast';
  toast.id = 'ysToast';
  var modal = document.createElement('div');
  modal.className = 'ys-modal';
  modal.id = 'ysModal';
  modal.innerHTML =
    '<div class="ys-modal-card" role="dialog" aria-label="联系方式">' +
      '<button class="ys-modal-close" id="ysModalClose" aria-label="关闭">×</button>' +
      '<div class="eyebrow">SAY HELLO</div>' +
      '<h3>聊聊你的项目</h3>' +
      '<p>电话、微信都行，先说清楚想做什么，我们看看怎么配合最省事。</p>' +
      '<img src="./static/qr.jpg" alt="客服微信二维码">' +
      '<div class="ys-modal-actions">' +
        '<a class="call" href="tel:18884001238">拨打电话</a>' +
        '<button class="copy" type="button" id="ysModalCopy">复制微信号 YesupTop</button>' +
      '</div>' +
    '</div>';
  var toTop = document.createElement('button');
  toTop.className = 'ys-top';
  toTop.id = 'ysTop';
  toTop.setAttribute('aria-label', '回到顶部');
  toTop.textContent = '↑';
  document.body.appendChild(toast);
  document.body.appendChild(modal);
  document.body.appendChild(toTop);

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { showToast('已复制：' + text); }, fallback);
    } else { fallback(); }
    function fallback() {
      var input = document.createElement('textarea');
      input.value = text;
      input.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(input);
      input.select();
      try { document.execCommand('copy'); showToast('已复制：' + text); }
      catch (e) { showToast('请手动复制：' + text); }
      document.body.removeChild(input);
    }
  }
  function openModal() { modal.classList.add('open'); }
  function closeModal() { modal.classList.remove('open'); }
  $('#ysModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  $('#ysModalCopy').addEventListener('click', function () { copyText('YesupTop'); });
  $('#ysNavCta').addEventListener('click', openModal);

  /* 覆盖页面里旧的 confirm/alert 弹窗交互 */
  window.showTrialContact = openModal;
  window.copyUrl2 = function () { copyText('YesupTop'); };
  window.callphone = function () { window.location.href = 'tel:18884001238'; };

  /* ---------- 菜单 ---------- */
  var menuBtn = $('#ysMenu');
  function setDrawer(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.classList.toggle('open', open);
  }
  menuBtn.addEventListener('click', function () { setDrawer(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });

  /* ---------- 滚动进度 / 顶栏阴影 / 回到顶部 ---------- */
  var progress = $('#ysProgress'), ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 500);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- 滚动显现 ---------- */
  var targets = $$('.CommonAreaContainer, .feature-box, .result-item, .faq-item, .case-item, .testimonial, .price-plan, .tech-item, .copyright-wrapper');
  if ('IntersectionObserver' in window && !reduceMotion) {
    targets.forEach(function (el) { el.classList.add('ys-reveal'); });
    var obs = new IntersectionObserver(function (entries, o) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    targets.forEach(function (el) { obs.observe(el); });
  }
})();
