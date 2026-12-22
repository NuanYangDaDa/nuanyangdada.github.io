/* ============================================================
   向上突破数字科技工作室 — 首页交互与动画
   原生 JS，无外部依赖
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };

  // 带锚点直接打开时立即定位，避免初始平滑滚动导致空白
  if (location.hash) {
    document.documentElement.style.scrollBehavior = 'auto';
    var hashTarget = document.getElementById(location.hash.slice(1));
    if (hashTarget) hashTarget.scrollIntoView();
    setTimeout(function () { document.documentElement.style.scrollBehavior = ''; }, 350);
  }

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast('已复制：' + text); }, fallback);
    } else { fallback(); }
    function fallback() {
      var input = document.createElement('textarea');
      input.value = text;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      try { document.execCommand('copy'); toast('已复制：' + text); }
      catch (e) { toast('请手动复制：' + text); }
      document.body.removeChild(input);
    }
  }

  /* ---------- 滚动相关 ---------- */
  var nav = $('#nav'), progressBar = $('#progressBar'), toTop = $('#toTop');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('scrolled', y > 60);
    if (toTop) toTop.classList.toggle('show', y > 600);
    if (!reduceMotion) parallax(y);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- 导航高亮 ---------- */
  var sections = $$('main section[id]');
  var navLinks = $$('.nav-links a');
  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = '#' + e.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- 移动抽屉 ---------- */
  var menuToggle = $('#menuToggle'), drawer = $('#drawer');
  function setDrawer(open) {
    if (!menuToggle || !drawer) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (menuToggle) menuToggle.addEventListener('click', function () {
    setDrawer(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  if (drawer) $$('a', drawer).forEach(function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });

  /* ---------- 滚动显现 ---------- */
  var reveals = $$('.reveal');
  function revealInView() {
    reveals.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * .95 && r.bottom > 0) el.classList.add('in');
    });
  }
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.02, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach(function (el) { revObserver.observe(el); });
    // 兜底：锚点直达或快速滚动时立即显现视口内元素
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) {
        $$('.reveal', target).forEach(function (el) { el.classList.add('in'); });
        var sec = target.closest('section');
        if (sec) $$('.reveal', sec).forEach(function (el) { el.classList.add('in'); });
      }
    }
    window.addEventListener('load', function () { setTimeout(revealInView, 120); });
    window.addEventListener('hashchange', function () { setTimeout(revealInView, 60); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 数字滚动 ---------- */
  var counters = $$('.count');
  function runCounter(el) {
    var to = parseInt(el.getAttribute('data-to'), 10) || 0;
    var dur = 1100, start = performance.now();
    function frame(now) {
      var t = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(to * eased);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window && !reduceMotion) {
    var cObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cObserver.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-to'); });
  }

  /* ---------- 业务范围 Tabs ---------- */
  var tabs = $$('.service-tab'), panels = $$('.service-panel');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var id = tab.getAttribute('data-panel');
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panels.forEach(function (p) { p.classList.toggle('active', p.id === id); });
    });
  });

  /* ---------- 案例筛选 ---------- */
  var filterBtns = $$('.filter-btn'), cards = $$('.case-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      cards.forEach(function (card) {
        var cat = card.getAttribute('data-cat') || '';
        var show = filter === 'all' || cat.split(' ').indexOf(filter) !== -1;
        card.classList.toggle('hide', !show);
        if (show && !reduceMotion) {
          card.style.animation = 'none';
          void card.offsetWidth;
          card.style.animation = 'panelIn .45s cubic-bezier(.22,1,.36,1)';
        }
      });
    });
  });

  /* ---------- 卡片 3D 倾斜 ---------- */
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5;
        var y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 5).toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });
  }

  /* ---------- 合作流程 ---------- */
  var steps = $$('#processLine .step'), progress = $('#processProgress');
  var pdNum = $('#pdNum'), pdTitle = $('#pdTitle'), pdDesc = $('#pdDesc'), pdWrap = $('#processDetail');
  var stepData = [
    { title: '需求评估', desc: '明确业务目标、使用角色、部署环境与时间节点，评估技术可行性。先把要解决的问题界定清楚，再进入方案设计。' },
    { title: '方案与报价', desc: '输出技术方案与项目计划：功能范围、系统架构、交付里程碑与逐项报价清单，确认后进入研发。' },
    { title: '研发联调', desc: '按迭代节奏提供可体验版本，设计、开发与测试同步推进；涉及硬件的项目同步完成设备联调与稳定性测试。' },
    { title: '上线验收', desc: '部署到目标环境，按验收标准逐项验证，完整移交操作手册、部署文档与源码。' },
    { title: '运维迭代', desc: '上线后 24 小时系统监测，第一年免费维护；后续功能扩展与版本迭代由原研发团队持续支持。' }
  ];
  function setStep(i) {
    steps.forEach(function (s, idx) { s.classList.toggle('active', idx === i); });
    if (progress) progress.style.width = (i / (steps.length - 1) * 100) + '%';
    if (!pdNum || !pdTitle || !pdDesc) return;
    pdNum.textContent = 'STEP 0' + (i + 1) + ' / 05';
    pdTitle.textContent = stepData[i].title;
    pdDesc.textContent = stepData[i].desc;
    if (pdWrap && !reduceMotion) {
      pdWrap.classList.remove('swap'); void pdWrap.offsetWidth; pdWrap.classList.add('swap');
    }
  }
  steps.forEach(function (s, i) { s.addEventListener('click', function () { setStep(i); }); });
  setStep(0);

  /* ---------- 复制 & 联系 ---------- */
  $$('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var text = el.getAttribute('data-copy');
      var href = el.getAttribute('data-href');
      if (href && href.indexOf('tel:') === 0) {
        // 先复制号码，再尝试拨号（桌面端以免弹窗干扰）
        copyText(text);
        if (/Mobile|Android|iPhone/i.test(navigator.userAgent)) {
          setTimeout(function () { window.location.href = href; }, 350);
        }
      } else {
        e.preventDefault();
        copyText(text);
      }
    });
  });

  /* ---------- 二维码 Lightbox ---------- */
  var qrImg = $('#qrImg'), lightbox = $('#lightbox'), lightboxImg = $('#lightboxImg'), lightboxClose = $('#lightboxClose');
  if (qrImg && lightbox) {
    qrImg.addEventListener('click', function () {
      lightboxImg.src = qrImg.src;
      lightboxImg.alt = qrImg.alt;
      lightbox.classList.add('open');
    });
    function closeLb() { lightbox.classList.remove('open'); }
    if (lightboxClose) lightboxClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
  }

  /* ---------- 视差 ---------- */
  function parallax(y) {
    var el = $('[data-parallax]');
    if (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        var offset = (r.top + r.height / 2 - window.innerHeight / 2) * -0.05;
        var img = $('img', el);
        if (img) img.style.transform = 'scale(1.06) translateY(' + offset.toFixed(1) + 'px)';
      }
    }
  }

  /* ---------- Hero 鼠标视差 & 磁性按钮 ---------- */
  var heroFrame = $('#heroFrame');
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var hero = $('.hero');
    if (hero && heroFrame) {
      hero.addEventListener('mousemove', function (e) {
        var nx = (e.clientX / window.innerWidth - .5) * 14;
        var ny = (e.clientY / window.innerHeight - .5) * 10;
        heroFrame.style.transform = 'perspective(1000px) rotateY(' + (nx * .35).toFixed(2) + 'deg) rotateX(' + (-ny * .35).toFixed(2) + 'deg) translate(' + (nx * .4).toFixed(1) + 'px,' + (ny * .4).toFixed(1) + 'px)';
      });
      hero.addEventListener('mouseleave', function () { heroFrame.style.transform = ''; });
    }
    $$('.btn, .nav-cta, .to-top').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * .16;
        var y = (e.clientY - r.top - r.height / 2) * .16;
        btn.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- Hero Canvas 节点连线 ---------- */
  var canvas = $('#hero-canvas');
  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var w, h, dots = [], mx = -999, my = -999;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(46, Math.floor(w * h / 26000));
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
          r: Math.random() * 1.4 + .6
        });
      }
    }
    resize();
    window.addEventListener('resize', resize);
    $('.hero').addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    });
    $('.hero').addEventListener('mouseleave', function () { mx = my = -999; });
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        // 与鼠标连线
        var md = Math.hypot(d.x - mx, d.y - my);
        if (md < 150) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(59,158,255,' + (0.34 * (1 - md / 150)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.moveTo(d.x, d.y); ctx.lineTo(mx, my); ctx.stroke();
        }
        for (var j = i + 1; j < dots.length; j++) {
          var o = dots[j], dist = Math.hypot(d.x - o.x, d.y - o.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(180,210,235,' + (0.12 * (1 - dist / 130)).toFixed(3) + ')';
            ctx.lineWidth = .8;
            ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- 自定义光标 ---------- */
  var dot = $('#cursorDot'), ring = $('#cursorRing');
  if (dot && ring && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    document.body.classList.add('has-cursor');
    var rx = 0, ry = 0, dx = 0, dy = 0;
    document.addEventListener('mousemove', function (e) {
      dx = e.clientX; dy = e.clientY;
      dot.style.transform = 'translate(' + dx + 'px,' + dy + 'px) translate(-50%,-50%)';
    });
    (function loop() {
      rx += (dx - rx) * .18; ry += (dy - ry) * .18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      ring.classList.toggle('big', !!(e.target.closest('a, button, [data-copy], .case-card')));
    });
  }
})();
