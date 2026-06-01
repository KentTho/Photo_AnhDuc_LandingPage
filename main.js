/* ================================================================
   PHOTO ANH ĐỨC — 3D Cinematic Landing Page JS
   Functions:
     initPhotoCarousel()   — hero 3D carousel setup + logic
     updateCarousel()      — apply roles, bg, ghost text, copy
     navigateCarousel()    — next/prev with animation lock
     preloadSceneImages()  — lazy-preload scene images
     generateBokeh()       — create bokeh DOM particles
     initScrollReveal()    — intersection observer reveal
     initHeaderScroll()    — sticky header state
     initMobileMenu()      — hamburger drawer
     initPortfolioFilters()— portfolio filter tabs
   ================================================================ */
(function () {
  'use strict';

  /* ================================================================
     SCENE DATA
     Notes: Images are Unsplash placeholders — replace with studio
     photos before production deployment.
  ================================================================ */
  var PHOTO_SCENES = [
    {
      id:          'wedding',
      title:       'Ảnh cưới',
      ghost:       'WEDDING',
      headline:    'Ngày trọng đại, lưu giữ bằng <span class="keep-phrase"><em>cảm xúc.</em></span>',
      desc:        'Từ khoảnh khắc tự nhiên đến concept chỉn chu, mọi cảm xúc được giữ lại trọn vẹn.',
      bgA:         'var(--color-base)',
      bgB:         'var(--color-primary)',
      panel:       'var(--color-accent)',
      img:         'https://images.unsplash.com/photo-1519741497674-611481863552?w=700&q=80&auto=format',
      fallbackIcon:'fa-ring',
      fallbackLbl: 'WEDDING'
    },
    {
      id:          'graduation',
      title:       'Tốt nghiệp',
      ghost:       'GRADUATION',
      headline:    'Lưu giữ <span class="keep-phrase"><em>thanh xuân</em></span> thật đẹp.',
      desc:        'Bộ ảnh trẻ trung, tự nhiên, phù hợp cá nhân, nhóm bạn và tập thể lớp.',
      bgA:         'var(--color-base)',
      bgB:         'var(--color-primary)',
      panel:       'var(--color-accent)',
      img:         'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=700&q=80&auto=format',
      fallbackIcon:'fa-graduation-cap',
      fallbackLbl: 'GRADUATION'
    },
    {
      id:          'event',
      title:       'Sự kiện',
      ghost:       'EVENT',
      headline:    'Bắt trọn <span class="keep-phrase"><em>câu chuyện</em></span> sự kiện.',
      desc:        'Ghi lại khoảnh khắc quan trọng trong hội nghị, tiệc và sự kiện doanh nghiệp.',
      bgA:         'var(--color-base)',
      bgB:         'var(--color-primary)',
      panel:       'var(--color-accent)',
      img:         'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700&q=80&auto=format',
      fallbackIcon:'fa-wand-magic-sparkles',
      fallbackLbl: 'EVENT'
    },
    {
      id:          'family',
      title:       'Gia đình',
      ghost:       'FAMILY',
      headline:    'Khoảnh khắc ấm áp cho <span class="keep-phrase"><em>người thân yêu.</em></span>',
      desc:        'Nhẹ nhàng, gần gũi và ấm áp cho những người thân yêu.',
      bgA:         'var(--color-base)',
      bgB:         'var(--color-primary)',
      panel:       'var(--color-accent)',
      img:         'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=700&q=80&auto=format',
      fallbackIcon:'fa-house-user',
      fallbackLbl: 'FAMILY'
    }
  ];

  var N = PHOTO_SCENES.length;

  /* ================================================================
     CAROUSEL STATE
  ================================================================ */
  var activeIndex  = 0;
  var isAnimating  = false;
  var autoRotateTimer = null;
  var AUTO_DELAY   = 5500; // ms between auto-advances

  /* ================================================================
     DOM REFS — resolved after DOMContentLoaded
  ================================================================ */
  var stage, bgGrad, ghostEl,
      copyLabel, copyHeadline, copyDesc,
      dotsWrap, prevBtn, nextBtn;

  /* ================================================================
     CAROUSEL INIT
  ================================================================ */
  function initPhotoCarousel() {
    stage        = document.getElementById('carousel-stage');
    bgGrad       = document.getElementById('hero-bg-grad');
    ghostEl      = document.getElementById('ghost-text');
    copyLabel    = document.getElementById('hero-service-label');
    copyHeadline = document.getElementById('hero-headline');
    copyDesc     = document.getElementById('hero-desc');
    dotsWrap     = document.getElementById('hero-dots');
    prevBtn      = document.getElementById('car-prev');
    nextBtn      = document.getElementById('car-next');

    if (!stage) return;

    // Build card DOM
    PHOTO_SCENES.forEach(function (scene, i) {
      var card = document.createElement('div');
      card.className = 'car-card';
      card.setAttribute('data-index', i);
      card.setAttribute('aria-label', scene.title);

      // img with fallback
      var img = document.createElement('img');
      img.alt = scene.title;
      img.setAttribute('loading', i === 0 ? 'eager' : 'lazy');
      img.setAttribute('decoding', 'async');
      img.src = scene.img;

      // fallback shown while img loads / errors
      var fallback = document.createElement('div');
      fallback.className = 'car-card-fallback';
      fallback.style.display = 'none';
      fallback.innerHTML =
        '<i class="fa-solid ' + scene.fallbackIcon + '" aria-hidden="true"></i>' +
        '<span>' + scene.fallbackLbl + '</span>';

      img.onerror = function () {
        img.style.display = 'none';
        fallback.style.display = '';
      };

      // Label
      var label = document.createElement('div');
      label.className = 'car-card-label';
      label.textContent = scene.title;

      card.appendChild(img);
      card.appendChild(fallback);
      card.appendChild(label);

      // Click to navigate to that scene
      card.addEventListener('click', function () {
        var idx = parseInt(card.getAttribute('data-index'), 10);
        if (idx !== activeIndex) {
          goToScene(idx);
        }
      });

      stage.appendChild(card);
    });

    // Build dots
    PHOTO_SCENES.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Scene ' + (i + 1));
      dot.addEventListener('click', function () { goToScene(i); });
      dotsWrap.appendChild(dot);
    });

    // Arrow nav
    if (prevBtn) prevBtn.addEventListener('click', function () { navigateCarousel(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { navigateCarousel(+1); });

    // Keyboard
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft')  navigateCarousel(-1);
      if (e.key === 'ArrowRight') navigateCarousel(+1);
    });

    // Pause auto-rotate on hover
    var heroStage = document.getElementById('hero');
    if (heroStage) {
      heroStage.addEventListener('mouseenter', pauseAutoRotate);
      heroStage.addEventListener('mouseleave', startAutoRotate);
    }

    // Initial render
    updateCarousel(true);
    preloadSceneImages();
    startAutoRotate();
  }

  /* ================================================================
     UPDATE CAROUSEL — apply roles + bg + copy
  ================================================================ */
  function updateCarousel(instant) {
    var cards = stage ? Array.from(stage.querySelectorAll('.car-card')) : [];
    var scene = PHOTO_SCENES[activeIndex];

    // Role assignment
    // center = active, right = active+1, back = active+2, left = active+3
    var roles = ['center', 'right', 'back', 'left'];
    cards.forEach(function (card, i) {
      var offset = (i - activeIndex + N) % N;
      var role   = roles[offset] || 'back';
      card.setAttribute('data-role', role);
    });

    // Background gradient
    if (bgGrad) {
      bgGrad.style.background =
        'linear-gradient(135deg, ' + scene.bgA + ' 0%, ' + scene.bgB + ' 100%)';
    }

    // Ghost text
    if (ghostEl) ghostEl.textContent = scene.ghost;

    // Dots
    var dots = dotsWrap ? dotsWrap.querySelectorAll('.hero-dot') : [];
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === activeIndex);
    });

    // Copy — crossfade if not instant
    if (instant) {
      setCopyText(scene);
    } else {
      fadeCopyOut(function () {
        setCopyText(scene);
        fadeCopyIn();
      });
    }
  }

  function setCopyText(scene) {
    if (copyLabel)    copyLabel.textContent    = scene.title;
    if (copyHeadline) copyHeadline.innerHTML   = scene.headline;
    if (copyDesc)     copyDesc.textContent     = scene.desc;
  }

  function fadeCopyOut(cb) {
    [copyLabel, copyHeadline, copyDesc].forEach(function (el) {
      if (el) el.classList.add('fading');
    });
    setTimeout(cb, 260);
  }
  function fadeCopyIn() {
    [copyLabel, copyHeadline, copyDesc].forEach(function (el) {
      if (el) el.classList.remove('fading');
    });
  }

  /* ================================================================
     NAVIGATE — next / prev
  ================================================================ */
  function navigateCarousel(direction) {
    if (isAnimating) return;
    var target = ((activeIndex + direction) % N + N) % N;
    goToScene(target);
  }

  function goToScene(index) {
    if (isAnimating || index === activeIndex) return;
    isAnimating  = true;
    activeIndex  = index;
    updateCarousel(false);
    setTimeout(function () { isAnimating = false; }, 700);
    resetAutoRotate();
  }

  /* ================================================================
     AUTO ROTATE
  ================================================================ */
  function startAutoRotate() {
    clearTimeout(autoRotateTimer);
    autoRotateTimer = setTimeout(function tick() {
      navigateCarousel(+1);
      autoRotateTimer = setTimeout(tick, AUTO_DELAY);
    }, AUTO_DELAY);
  }
  function pauseAutoRotate() {
    clearTimeout(autoRotateTimer);
  }
  function resetAutoRotate() {
    pauseAutoRotate();
    startAutoRotate();
  }

  /* ================================================================
     PRELOAD IMAGES
  ================================================================ */
  function preloadSceneImages() {
    PHOTO_SCENES.forEach(function (scene, i) {
      if (i === 0) return; // already loaded as eager
      var img = new Image();
      img.src = scene.img;
    });
  }

  /* ================================================================
     STATIC IMAGE FALLBACKS
  ================================================================ */
  function initStaticImageFallbacks() {
    document.querySelectorAll('img').forEach(function (img) {
      function showFallback() {
        img.classList.add('img-failed');
      }

      img.addEventListener('error', showFallback);
      if (img.complete && img.naturalWidth === 0) showFallback();
    });
  }

  /* ================================================================
     BOKEH PARTICLES
  ================================================================ */
  function generateBokeh() {
    var field = document.getElementById('bokeh-field');
    if (!field) return;
    var count = window.innerWidth < 600 ? 6 : 12;
    for (var i = 0; i < count; i++) {
      var circle = document.createElement('div');
      circle.className = 'bokeh-circle';
      var size = (Math.random() * 40 + 10) + 'px';
      circle.style.cssText = [
        'width:'  + size,
        'height:' + size,
        'left:'   + (Math.random() * 100) + '%',
        'top:'    + (60 + Math.random() * 40) + '%',
        'animation-duration:' + (Math.random() * 6 + 5) + 's',
        'animation-delay:'    + (Math.random() * -8) + 's',
        'opacity:' + (Math.random() * 0.5 + 0.1)
      ].join(';');
      field.appendChild(circle);
    }
  }

  /* ================================================================
     HEADER SCROLL STATE
  ================================================================ */
  function initHeaderScroll() {
    var header = document.getElementById('site-header');
    if (!header) return;
    function onScroll() {
      header.classList.toggle('hdr-scrolled', window.scrollY > 32);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ================================================================
     MOBILE MENU
  ================================================================ */
  function initMobileMenu() {
    var hamburger = document.getElementById('hamburger');
    var drawer    = document.getElementById('mob-drawer');
    var scrim     = document.getElementById('mob-scrim');
    var closeBtn  = document.getElementById('mob-close');
    if (!hamburger || !drawer) return;

    function openMenu() {
      hamburger.classList.add('open');
      drawer.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function closeMenu() {
      hamburger.classList.remove('open');
      drawer.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    if (scrim) scrim.addEventListener('click', closeMenu);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    drawer.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeMenu);
    });

    return closeMenu;
  }

  /* ================================================================
     SMOOTH ANCHOR SCROLL
  ================================================================ */
  function initSmoothScroll(closeMenu) {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (typeof closeMenu === 'function') closeMenu();
        var y = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      });
    });
  }

  /* ================================================================
     SCROLL REVEAL
  ================================================================ */
  function initScrollReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.09, rootMargin: '0px 0px -5% 0px' });
      els.forEach(function (el) { io.observe(el); });
      // Safety net
      setTimeout(function () {
        els.forEach(function (el) { el.classList.add('in'); });
      }, 1000);
    } else {
      els.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ================================================================
     PORTFOLIO FILTERS
  ================================================================ */
  function initPortfolioFilters() {
    var filterWrap = document.getElementById('pf-filters');
    var shots = Array.from(document.querySelectorAll('#pf-masonry .pf-shot'));
    if (!filterWrap) return;

    filterWrap.addEventListener('click', function (e) {
      var tab = e.target.closest('.pf-tab');
      if (!tab) return;
      filterWrap.querySelectorAll('.pf-tab').forEach(function (t) {
        t.classList.remove('active');
      });
      tab.classList.add('active');
      var cat = tab.getAttribute('data-cat');
      shots.forEach(function (s) {
        var show = cat === 'all' || s.getAttribute('data-cat') === cat;
        s.classList.toggle('pf-hide', !show);
      });
    });
  }

  /* ================================================================
     BOOTSTRAP
  ================================================================ */
  function init() {
    initPhotoCarousel();
    initStaticImageFallbacks();
    generateBokeh();
    initHeaderScroll();
    var closeMenu = initMobileMenu();
    initSmoothScroll(closeMenu);
    initScrollReveal();
    initPortfolioFilters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
