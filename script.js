/**
 * ひだまりケア｜トップページ
 * 必要最小限の UI 操作のみ（ライブラリ不使用）
 *  1. ハンバーガーメニュー（スマホ）
 *  2. ヘッダーのスクロール時スタイル切り替え
 *  3. ファーストビューのフェードイン
 *  3-2. ファーストビュー 背景スライドショー（4枚をゆっくりフェード）
 *  4. スクロール連動フェードイン（IntersectionObserver）
 *  5. アンカーリンクで sticky ヘッダー高さ分オフセット
 */

(function () {
  'use strict';

  /* -------------------------------------------------------
   * 1. ハンバーガーメニュー
   * ----------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('globalNav');

  function closeMenu() {
    if (!hamburger || !nav) return;
    hamburger.classList.remove('is-active');
    nav.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    if (!hamburger || !nav) return;
    const isOpen = nav.classList.toggle('is-open');
    hamburger.classList.toggle('is-active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (hamburger && nav) {
    hamburger.addEventListener('click', toggleMenu);

    // メニュー内リンクをタップしたら閉じる
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // ウィンドウ幅が広がったらメニューを閉じる
    window.addEventListener('resize', function () {
      if (window.innerWidth > 880) closeMenu();
    });

    // Escキーで閉じる
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }


  /* -------------------------------------------------------
   * 2. ヘッダーのスクロール状態
   * ----------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    let ticking = false;
    function onScroll() {
      if (window.scrollY > 24) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });
    onScroll();
  }


  /* -------------------------------------------------------
   * 3. ファーストビューのフェードイン（軽いズームアウト）
   * ----------------------------------------------------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(function () {
      hero.classList.add('is-loaded');
    });
  }


  /* -------------------------------------------------------
   * 3-2. ファーストビュー 背景スライドショー
   *   - 4枚の画像をゆっくりフェードで切り替え（自動・無限ループ）
   *   - 表示時間 約5.5秒 / フェード 約1.8秒（CSS側 transition）
   *   - 画像差し替えは下記 heroImages 配列の順番・パスを編集するだけ
   * ----------------------------------------------------- */
  const heroImages = [
    'images/care_facility_exterior.jpg',  // 1. 外観
    'images/care_facility_interior.jpg',  // 2. 内観
    'images/care_room_window_view.jpg',   // 3. 窓辺の暮らし
    'images/care_outdoor_wheelchair.jpg'  // 4. 屋外でのケア
  ];

  const heroSlidesEl = document.getElementById('heroSlides');
  if (heroSlidesEl && heroImages.length > 0) {
    const slides = heroImages.map(function (src, i) {
      const el = document.createElement('div');
      el.className = 'hero-slide';
      el.style.backgroundImage = 'url("' + src + '")';
      if (i === 0) el.classList.add('is-active');
      heroSlidesEl.appendChild(el);
      return el;
    });

    // 2枚目以降を軽くプリロード（フェードのちらつき防止）
    heroImages.slice(1).forEach(function (src) {
      const img = new Image();
      img.src = src;
    });

    const reduceMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (slides.length > 1 && !reduceMotion) {
      let current = 0;
      setInterval(function () {
        slides[current].classList.remove('is-active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('is-active');
      }, 5500);
    }
  }


  /* -------------------------------------------------------
   * 4. スクロール連動フェードイン
   * ----------------------------------------------------- */
  const fadeTargets = document.querySelectorAll(
    '.audience-item, .feature, .life-card, ' +
    '.philosophy-text, .philosophy-visual, ' +
    '.recruit-text, .recruit-photo, ' +
    '.contact-cta-inner, .news-list, ' +
    /* family.html（ご家族向けLP）の各セクション */
    '.reassurance-body, ' +
    '.worry-item, .worry-closing, ' +
    '.checkpoint-item, ' +
    '.visit-points-text, .visit-points-visual, ' +
    '.flow-step, ' +
    '.cost-visual, .cost-text, ' +
    '.faq-item, ' +
    '.cta-prelude-visual, .cta-prelude-text'
  );

  fadeTargets.forEach(function (el) { el.classList.add('fade-in'); });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08
    });

    fadeTargets.forEach(function (el) { io.observe(el); });
  } else {
    // 古いブラウザは即表示
    fadeTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }


  /* -------------------------------------------------------
   * 5. ページ内リンクで sticky ヘッダー分オフセット
   * ----------------------------------------------------- */
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH + 1;

      window.scrollTo({
        top: top,
        behavior: 'smooth'
      });
    });
  });

})();
