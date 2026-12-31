// LUVA — появление блоков и превью работ при наведении.

(function () {
  'use strict';

  // --- Интро: дождь, зонт раскрывается, из-под него появляется LUVA ---
  var root = document.documentElement;
  var intro = document.getElementById('intro');
  if (intro && root.classList.contains('intro-prep')) {
    var rain = document.getElementById('introRain');
    if (rain) {
      for (var r = 0; r < 38; r++) {
        var drop = document.createElement('i');
        drop.style.left = (Math.random() * 102 - 1).toFixed(2) + '%';
        drop.style.height = (10 + Math.random() * 28).toFixed(0) + 'px';
        drop.style.animationDuration = (0.65 + Math.random() * 0.9).toFixed(2) + 's';
        drop.style.animationDelay = (-Math.random() * 1.4).toFixed(2) + 's';
        drop.style.opacity = (0.2 + Math.random() * 0.45).toFixed(2);
        rain.appendChild(drop);
      }
    }

    root.classList.add('intro-lock');

    var introDone = false;
    var introTimers = [];

    var finishIntro = function (instant) {
      if (introDone) return;
      introDone = true;
      introTimers.forEach(function (t) { clearTimeout(t); });
      intro.classList.add('is-out');
      root.classList.remove('intro-lock');
      try { sessionStorage.setItem('luva-intro', '1'); } catch (e) {}

      var hide = function () {
        intro.style.display = 'none';
        root.classList.remove('intro-prep');
      };

      var umb = intro.querySelector('.intro-umbrella');
      var mark = document.querySelector('.logo-mark');
      var canFly = !instant && umb && mark && typeof umb.animate === 'function' && mark.getBoundingClientRect().width > 0;

      if (!canFly) { hide(); return; }

      // Зонт улетает в шапку и садится на место знака в логотипе (FLIP: из своего прямоугольника в прямоугольник .logo-mark)
      var from = umb.getBoundingClientRect();
      var to = mark.getBoundingClientRect();
      var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
      var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
      var sc = to.width / from.width;
      var dur = 680;

      // Фон растворяется, пока зонт летит, текст интро гаснет
      intro.animate(
        [{ backgroundColor: 'rgba(242, 238, 228, 1)' }, { backgroundColor: 'rgba(242, 238, 228, 0)' }],
        { duration: 420, easing: 'ease-out', fill: 'forwards' }
      );
      var text = intro.querySelector('.intro-text');
      if (text) text.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' });

      umb.style.animation = 'none';
      umb.animate([
        { transform: 'translate(0px, 0px) scale(1)', offset: 0, easing: 'cubic-bezier(.25,.6,.35,1)' },
        { transform: 'translate(' + (dx * 0.55).toFixed(1) + 'px, ' + (dy * 0.55 - 24).toFixed(1) + 'px) scale(' + Math.sqrt(sc).toFixed(3) + ')', offset: 0.5, easing: 'cubic-bezier(.4,0,.6,1)' },
        { transform: 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')' }
      ], { duration: dur, easing: 'linear', fill: 'forwards' });

      setTimeout(hide, dur + 60);
    };

    intro.addEventListener('click', function () { finishIntro(false); });
    document.addEventListener('keydown', function (event) {
      if (introDone) return;
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowDown' || event.key === 'PageDown') {
        finishIntro(false);
      }
    });

    introTimers.push(setTimeout(function () { finishIntro(false); }, 2500));
  }

  // --- Появление блоков при прокрутке ---
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  // --- Превью работы при наведении на строку списка (только мышь) ---
  var list = document.getElementById('worksList');
  var preview = document.getElementById('workPreview');
  if (!list || !preview) return;

  var previewImg = preview.querySelector('img');
  if (!previewImg) return;

  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var wideScreen = window.matchMedia('(min-width: 981px)').matches;
  if (!finePointer || !wideScreen) return;

  var active = false;

  function show(link) {
    var src = link.getAttribute('data-img');
    if (!src) return;
    if (previewImg.getAttribute('src') !== src) {
      previewImg.setAttribute('src', src);
    }
    preview.classList.add('is-on');
    active = true;
  }

  function hide() {
    preview.classList.remove('is-on');
    active = false;
  }

  list.addEventListener('pointerover', function (event) {
    var link = event.target.closest ? event.target.closest('.work-link') : null;
    if (link && list.contains(link)) show(link);
  });

  list.addEventListener('pointerout', function (event) {
    var link = event.target.closest ? event.target.closest('.work-link') : null;
    if (!link) return;
    var to = event.relatedTarget;
    if (to && to.closest && to.closest('.work-link')) return;
    hide();
  });

  window.addEventListener('pointermove', function (event) {
    if (!active) return;
    preview.style.left = event.clientX + 'px';
    preview.style.top = event.clientY + 'px';
  }, { passive: true });

  window.addEventListener('scroll', hide, { passive: true });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') hide();
  });
})();
