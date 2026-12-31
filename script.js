// LUVA — появление блоков и превью работ при наведении.

(function () {
  'use strict';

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
