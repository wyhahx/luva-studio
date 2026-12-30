/* LUVA INK — hero-искры, переход «лист поверх hero», параллакс коллажа, reveal-анимации */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');
  var progress = document.getElementById('progress');
  var hero = document.getElementById('hero');
  var heroStage = document.getElementById('heroStage');
  var heroInner = hero ? hero.querySelector('.hero__inner') : null;
  var collage = document.getElementById('collage');
  var aboutWord = document.getElementById('aboutWord');
  var layers = collage ? Array.prototype.slice.call(collage.querySelectorAll('[data-depth]')) : [];

  /* ---------- меню ---------- */
  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---------- reveal при появлении ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) {
      var parent = el.parentElement;
      var siblings = parent ? Array.prototype.slice.call(parent.children) : [el];
      var idx = siblings.indexOf(el);
      if (idx > 0 && parent && (parent.classList.contains('works__grid') || parent.classList.contains('steps') || parent.classList.contains('pricing__grid'))) {
        el.style.transitionDelay = Math.min(idx, 3) * 80 + 'ms';
      }
      io.observe(el);
    });
  } else if (reveals.length) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- скролл-анимации букв и цифр ---------- */
  function splitChars(el) {
    if (!el || el.querySelector('.ch')) return [];
    var full = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!full) return [];
    el.setAttribute('aria-label', full);
    el.classList.add('split');
    var idx = 0, chars = [];
    function walk(node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      for (var k = 0; k < kids.length; k++) {
        var n = kids[k];
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          var s = n.nodeValue || '';
          var wrd = null;
          for (var i = 0; i < s.length; i++) {
            var c = s.charAt(i);
            if (/\s/.test(c)) {
              wrd = null;
              frag.appendChild(document.createTextNode(' '));
              continue;
            }
            if (!wrd) {
              wrd = document.createElement('span');
              wrd.className = 'wrd';
              wrd.setAttribute('aria-hidden', 'true');
              frag.appendChild(wrd);
            }
            var sp = document.createElement('span');
            sp.className = 'ch';
            sp.style.setProperty('--i', idx);
            sp.textContent = c;
            chars.push(sp);
            wrd.appendChild(sp);
            idx++;
          }
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      }
    }
    walk(el);
    if (!chars.length) { el.classList.remove('split'); return []; }
    return chars;
  }

  function splitWords(el) {
    if (!el || el.querySelector('.wd')) return [];
    var words = (el.textContent || '').trim().split(/\s+/);
    if (words.length < 3) return [];
    el.textContent = '';
    el.classList.add('scrub');
    var spans = [];
    for (var i = 0; i < words.length; i++) {
      if (i) el.appendChild(document.createTextNode(' '));
      var sp = document.createElement('span');
      sp.className = 'wd';
      sp.textContent = words[i];
      spans.push(sp);
      el.appendChild(sp);
    }
    return spans;
  }

  // буквы ABOUT: волнистый сдвиг по скроллу
  var aboutChars = [];
  if (aboutWord && !reduce) {
    var awTxt = (aboutWord.textContent || '').trim();
    aboutWord.textContent = '';
    for (var ai = 0; ai < awTxt.length; ai++) {
      var ac = document.createElement('span');
      ac.className = 'aw-ch';
      ac.textContent = awTxt.charAt(ai);
      aboutWord.appendChild(ac);
      aboutChars.push(ac);
    }
  }

  // заголовки: буквы собираются при появлении, а потом всё время идут волной при скролле
  var waveHeads = [];
  if (!reduce) {
    var splitHeads = [];
    Array.prototype.forEach.call(document.querySelectorAll('.sheet__intro h2, .about h2, .section-head h2, .contact h2'), function (h) {
      var chars = splitChars(h);
      if (chars.length) { splitHeads.push(h); waveHeads.push({ el: h, chars: chars }); }
    });
    if (splitHeads.length) {
      var startWave = function (h) {
        setTimeout(function () { h.classList.add('wave'); onScroll(); }, 1700);
      };
      if ('IntersectionObserver' in window) {
        var sio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('is-in'); sio.unobserve(en.target); startWave(en.target); }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        splitHeads.forEach(function (h) { sio.observe(h); });
      } else {
        splitHeads.forEach(function (h) { h.classList.add('is-in'); startWave(h); });
      }
    }
  }

  // абзацы: слова подсвечиваются по мере прокрутки
  var scrubItems = [];
  if (!reduce) {
    Array.prototype.forEach.call(document.querySelectorAll('.sheet__lead, .contact__lead, .about__text p:last-of-type'), function (el) {
      var wds = splitWords(el);
      if (wds.length) scrubItems.push({ el: el, words: wds, n: wds.length });
    });
  }

  // цифры: считаются по мере прокрутки, а сами разряды «дышат» волной
  function fmtNum(v, padLen) {
    if (padLen) { var s = String(v); while (s.length < padLen) s = '0' + s; return s; }
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  function renderNum(item, value) {
    var str = fmtNum(value, item.padLen);
    item.last = value;
    item.num.textContent = '';
    var dgs = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charAt(i);
      var sp = document.createElement('span');
      if (c === ' ') { sp.className = 'dg dg--sp'; sp.textContent = '\u00A0'; }
      else { sp.className = 'dg'; sp.textContent = c; }
      item.num.appendChild(sp);
      dgs.push(sp);
    }
    item.digits = dgs;
  }
  var countItems = [];
  (function initCounters() {
    if (reduce) return;
    var els = Array.prototype.slice.call(document.querySelectorAll('.hero__facts dd, .about__stats dd, .price h3, .step__num'));
    els.forEach(function (el) {
      if (el.hasAttribute('data-count')) return;
      var raw = (el.textContent || '').trim();
      var m = raw.match(/^(\d(?:[\d\u00A0\u202F ]*\d)?)/);
      if (!m) return;
      var numStr = m[1].replace(/[\s\u00A0\u202F]/g, '');
      var target = parseInt(numStr, 10);
      if (isNaN(target)) return;
      var suffix = raw.slice(m[1].length);
      var padLen = (numStr.length > 1 && numStr.charAt(0) === '0') ? numStr.length : 0;
      el.setAttribute('data-count', String(target));
      el.setAttribute('data-count-final', raw);
      el.setAttribute('aria-label', raw);
      var num = document.createElement('span');
      num.className = 'num';
      num.setAttribute('aria-hidden', 'true');
      el.textContent = '';
      el.appendChild(num);
      if (suffix) el.appendChild(document.createTextNode(suffix));
      var item = { el: el, num: num, target: target, padLen: padLen, raw: raw, last: null, digits: [], scrubbed: !el.closest('.hero__facts') };
      countItems.push(item);
      renderNum(item, 0);
      if (item.scrubbed || target === 0) return;
      var run = function () {
        var t0 = 0, dur = 1500;
        var frame = function (now) {
          if (!t0) t0 = now;
          var t = Math.min(1, (now - t0) / dur);
          var e = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
          renderNum(item, Math.round(target * e));
          if (t < 1) requestAnimationFrame(frame);
          else { renderNum(item, target); onScroll(); }
        };
        requestAnimationFrame(frame);
      };
      if ('IntersectionObserver' in window) {
        var cio = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { cio.disconnect(); setTimeout(run, 900); }
        }, { threshold: 0.35 });
        cio.observe(el);
      } else {
        setTimeout(run, 900);
      }
    });
  })();

  // буквы hero: каждая буква отдельно, чтобы шла волна при скролле
  var heroChars = [];
  if (!reduce) {
    Array.prototype.forEach.call(document.querySelectorAll('.hero__line > span'), function (ln) {
      var txt = ln.textContent || '';
      if (!txt) return;
      ln.textContent = '';
      for (var i = 0; i < txt.length; i++) {
        var c = txt.charAt(i);
        if (c === ' ') { ln.appendChild(document.createTextNode(' ')); continue; }
        var hs = document.createElement('span');
        hs.className = 'hh';
        hs.textContent = c;
        ln.appendChild(hs);
        heroChars.push(hs);
      }
    });
  }

  var heroThin = document.querySelector('.hero__line--thin > span');

  /* ---------- hero: появление (после интро-сплэша) ---------- */
  function startHero() {
    if (!hero) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('is-ready'); });
    });
  }

  /* ---------- интро-сплэш: LUVA тушью, потом главная ---------- */
  (function initIntro() {
    var intro = document.getElementById('intro');
    if (!intro) { startHero(); return; }
    var done = false, outTimer = 0, fallbackWave = 0, waveOn = false, writeRaf = 0;
    function cleanup() {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      document.documentElement.classList.remove('intro-lock');
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(true);
    }
    function finish(fast) {
      if (done) return;
      done = true;
      clearTimeout(outTimer);
      clearTimeout(fallbackWave);
      if (writeRaf) cancelAnimationFrame(writeRaf);
      document.removeEventListener('keydown', onKey);
      intro.classList.add('intro--out');
      if (fast) intro.classList.add('intro--fast');
      startHero();
      setTimeout(cleanup, fast ? 480 : 1020);
    }
    if (reduce || location.hash) { cleanup(); startHero(); return; }
    document.documentElement.classList.add('intro-lock');
    // когда рукописная Luva. дописана — буквы начинают «дышать»,
    // ещё через ~1 с сплэш уезжает вверх и стартует главная
    var startWave = function () {
      if (waveOn || done) return;
      waveOn = true;
      clearTimeout(fallbackWave);
      intro.classList.add('intro--wave');
      outTimer = setTimeout(function () { finish(false); }, 1500);
    };
    var go = function () {
      intro.classList.add('is-go');
      var mp = document.getElementById('introMaskPath');
      var sweep = document.getElementById('introMaskSweep');
      var tip = document.getElementById('introTip');
      var dotMask = document.getElementById('introMaskDot');
      if (!mp || typeof mp.getTotalLength !== 'function') { startWave(); return; }
      var L = mp.getTotalLength();
      mp.style.strokeDasharray = L + ' ' + L;
      mp.style.strokeDashoffset = L;
      var trail = document.getElementById('introTrail');
      if (trail) {
        trail.style.strokeDasharray = L + ' ' + L;
        trail.style.strokeDashoffset = L;
      }
      // брызги туши, которые «вылетают» из-под пера по ходу письма
      var drops = [];
      var dropsG = document.getElementById('introDrops');
      if (dropsG) {
        dropsG.textContent = '';
        var fr = [0.07, 0.16, 0.25, 0.35, 0.45, 0.56, 0.67, 0.77, 0.89, 0.97];
        for (var di = 0; di < fr.length; di++) {
          var pd0 = mp.getPointAtLength(fr[di] * L);
          var pd1 = mp.getPointAtLength(Math.min(L, fr[di] * L + 10));
          var ddx = pd1.x - pd0.x, ddy = pd1.y - pd0.y;
          var ddl = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
          var side = (di % 2) ? 1 : -1;
          var off = 16 + ((di * 37) % 26);
          var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('class', 'intro__drop');
          c.setAttribute('cx', (pd0.x + (-ddy / ddl) * side * off).toFixed(1));
          c.setAttribute('cy', (pd0.y + (ddx / ddl) * side * off).toFixed(1));
          c.setAttribute('r', (2.4 + ((di * 13) % 4) * 0.9).toFixed(1));
          dropsG.appendChild(c);
          drops.push({ el: c, f: fr[di] });
        }
      }
      var LS = 0;
      if (sweep) {
        LS = sweep.getTotalLength();
        sweep.style.strokeDasharray = LS + ' ' + LS;
        sweep.style.strokeDashoffset = LS;
      }
      // точка: центр чернил точки в "Luva." — (771.5, 289); маска держит её скрытой, пока перо не дойдёт
      var DOTX = 771.5, DOTY = 289, DOTR = 25;
      if (dotMask) dotMask.setAttribute('r', '0');
      var endPt = mp.getPointAtLength(L);
      intro.classList.add('intro--writing');
      var dur = 3100, travel = 180, pop = 140, t0 = 0; // письмо ~3.1 с, затем перенос пера к точке и «печать» точки
      var tick = function (now) {
        if (done) return;
        if (!t0) t0 = now;
        var el = now - t0;
        if (el <= dur) {
          var t = Math.min(1, el / dur);
          var e = t * t * (3 - 2 * t); // smoothstep: перо разгоняется и аккуратно дописывает
          var cut = (L * (1 - e)).toFixed(1);
          mp.style.strokeDashoffset = cut;
          if (trail) trail.style.strokeDashoffset = cut;
          for (var dj = 0; dj < drops.length; dj++) {
            if (e >= drops[dj].f && !drops[dj].el.classList.contains('is-on')) drops[dj].el.classList.add('is-on');
          }
          if (sweep) {
            var ps = Math.min(1, Math.max(0, (e - 0.86) / 0.14));
            sweep.style.strokeDashoffset = (LS * (1 - ps)).toFixed(1);
          }
          if (tip) {
            var pt = mp.getPointAtLength(Math.max(0, Math.min(L, e * L)));
            tip.setAttribute('cx', pt.x.toFixed(1));
            tip.setAttribute('cy', pt.y.toFixed(1));
          }
          writeRaf = requestAnimationFrame(tick);
          return;
        }
        // буквы дописаны — переносим перо к точке и ставим её точно в центр точки
        mp.style.strokeDashoffset = '0';
        if (trail) trail.style.strokeDashoffset = '0';
        if (sweep) sweep.style.strokeDashoffset = '0';
        var td = el - dur;
        if (td <= travel) {
          var k = td / travel; k = k * k * (3 - 2 * k);
          if (tip) {
            tip.setAttribute('cx', (endPt.x + (DOTX - endPt.x) * k).toFixed(1));
            tip.setAttribute('cy', (endPt.y + (DOTY - endPt.y) * k).toFixed(1));
          }
          writeRaf = requestAnimationFrame(tick);
          return;
        }
        if (tip) {
          tip.setAttribute('cx', DOTX.toFixed(1));
          tip.setAttribute('cy', DOTY.toFixed(1));
        }
        var pp = Math.min(1, (td - travel) / pop);
        var pe = 1 - Math.pow(1 - pp, 3);
        if (dotMask) dotMask.setAttribute('r', (DOTR * pe).toFixed(1));
        if (pp < 1) {
          writeRaf = requestAnimationFrame(tick);
        } else {
          writeRaf = 0;
          startWave();
        }
      };
      writeRaf = requestAnimationFrame(tick);
      fallbackWave = setTimeout(startWave, 4900);
    };
    var t = setTimeout(go, 650);
    if (document.fonts && document.fonts.ready) {
      var warm = document.fonts.load ? document.fonts.load('300px "Marck Script"') : Promise.resolve();
      warm.then(function () { return document.fonts.ready; }).then(function () {
        clearTimeout(t);
        if (!intro.classList.contains('is-go')) go();
      }).catch(function () {
        clearTimeout(t);
        if (!intro.classList.contains('is-go')) go();
      });
    }
    intro.addEventListener('click', function () { finish(true); });
    document.addEventListener('keydown', onKey);
    window.addEventListener('wheel', function () { finish(true); }, { passive: true, once: true });
    window.addEventListener('touchstart', function () { finish(true); }, { passive: true, once: true });
  })();

  /* ---------- скролл: прогресс, шапка, hero → лист, параллакс ---------- */
  var vh = window.innerHeight;
  var stageLen = heroStage ? Math.max(1, heroStage.offsetHeight - vh) : 1;
  var navSolid = false;
  var tick = false;

  function onScroll() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
      var docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);

      if (progress) {
        var pr = docH > vh ? Math.min(1, Math.max(0, sy / (docH - vh))) : 0;
        progress.style.width = (pr * 100).toFixed(2) + '%';
      }

      var p = Math.min(1, Math.max(0, sy / stageLen));
      var solid = p > 0.9;
      if (nav && solid !== navSolid) {
        navSolid = solid;
        nav.classList.toggle('nav--solid', solid);
      }

      if (!reduce && heroInner && heroStage) {
        heroInner.style.transform = 'translate3d(0,' + (-p * 70).toFixed(1) + 'px,0) scale(' + (1 - p * 0.05).toFixed(4) + ')';
        heroInner.style.opacity = (1 - p * 0.72).toFixed(3);
      }

      if (aboutWord && !reduce) {
        var ar = aboutWord.getBoundingClientRect();
        var ap = (vh - ar.top) / (vh + ar.height);
        ap = Math.min(1, Math.max(0, ap));
        var tx = (0.5 - ap) * (window.innerWidth < 900 ? 70 : 130);
        aboutWord.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
        // волна букв ABOUT по скроллу
        if (aboutChars.length) {
          for (var ai2 = 0; ai2 < aboutChars.length; ai2++) {
            var sv = Math.sin(ap * Math.PI * 2.2 - ai2 * 0.62);
            aboutChars[ai2].style.transform = 'translate3d(0,' + (sv * 16).toFixed(1) + 'px,0) rotate(' + (sv * 2.4).toFixed(2) + 'deg)';
          }
        }
      }

      if (!reduce) {
        // тонкая строка hero: разрядка букв растёт на скролле
        if (heroThin) heroThin.style.letterSpacing = (0.44 + p * 0.18).toFixed(3) + 'em';

        // абзацы: слова подсвечиваются по мере прокрутки
        for (var si = 0; si < scrubItems.length; si++) {
          var it = scrubItems[si];
          var r = it.el.getBoundingClientRect();
          if (r.bottom < -vh * 0.4 || r.top > vh * 1.4) continue;
          var wprog = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (r.height + vh * 0.45)));
          var total = it.n + 6;
          for (var wi = 0; wi < it.n; wi++) {
            var tw = wprog * total - wi;
            var aw = tw <= 0 ? 0 : (tw >= 6 ? 1 : tw / 6);
            var wd = it.words[wi];
            wd.style.opacity = (0.14 + 0.86 * aw).toFixed(3);
            wd.style.transform = 'translate3d(0,' + ((1 - aw) * 9).toFixed(1) + 'px,0)';
          }
        }

        // hero: буквы заголовка идут волной при скролле
        if (heroChars.length) {
          var hph = sy * 0.008;
          for (var hci = 0; hci < heroChars.length; hci++) {
            var sh = Math.sin(hph - hci * 0.45);
            heroChars[hci].style.transform = 'translate3d(0,' + (sh * 9).toFixed(1) + 'px,0) rotate(' + (sh * 1.6).toFixed(2) + 'deg)';
          }
        }

        // заголовки: волна букв при скролле
        var gph = sy * 0.0052;
        for (var whi = 0; whi < waveHeads.length; whi++) {
          var wh = waveHeads[whi];
          if (!wh.el.classList.contains('wave')) continue;
          var whr = wh.el.getBoundingClientRect();
          if (whr.bottom < -80 || whr.top > vh + 80) continue;
          var wch = wh.chars;
          var hph2 = gph + whi * 1.3;
          for (var wci = 0; wci < wch.length; wci++) {
            var sw = Math.sin(hph2 - wci * 0.55);
            wch[wci].style.transform = 'translate3d(0,' + (sw * 11).toFixed(1) + 'px,0) rotate(' + (sw * 2.2).toFixed(2) + 'deg)';
          }
        }

        // цифры: счёт по прокрутке + волна разрядов
        for (var cni = 0; cni < countItems.length; cni++) {
          var ci = countItems[cni];
          var cr2 = ci.el.getBoundingClientRect();
          if (cr2.bottom < -40 || cr2.top > vh + 40) continue;
          if (ci.scrubbed && ci.target > 0) {
            var cp = Math.min(1, Math.max(0, (vh * 0.88 - cr2.top) / (vh * 0.3)));
            var ce = 1 - Math.pow(1 - cp, 3);
            var cv = Math.round(ci.target * ce);
            if (cv !== ci.last) renderNum(ci, cv);
          }
          var dph = sy * 0.0075 + cni * 0.9;
          for (var di = 0; di < ci.digits.length; di++) {
            var dg = ci.digits[di];
            if (dg.classList.contains('dg--sp')) continue;
            var sd = Math.sin(dph - di * 0.8);
            dg.style.transform = 'translate3d(0,' + (sd * 3.2).toFixed(1) + 'px,0)';
          }
        }
      }
    });
  }

  /* параллакс коллажа: мышь + скролл */
  var mx = 0, my = 0, tmx = 0, tmy = 0, collageVisible = false, pRaf = 0;
  function applyLayers() {
    if (!collage) return;
    var cr = collage.getBoundingClientRect();
    var mid = (cr.top + cr.height / 2 - vh / 2) / vh; // примерно -1..1
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var lx = coarse ? 0 : mx;
    var ly = coarse ? 0 : my;
    layers.forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-depth')) || 0.5;
      var x = lx * 26 * d;
      var y = ly * 18 * d + (-mid) * 46 * d;
      var t;
      if (el.classList.contains('collage__ink')) {
        t = 'translate(calc(-50% + ' + x.toFixed(1) + 'px), calc(-50% + ' + y.toFixed(1) + 'px))';
      } else if (el.classList.contains('collage__sign')) {
        t = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(-6deg)';
      } else {
        t = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      }
      el.style.transform = t;
    });
  }
  function parallaxLoop() {
    pRaf = 0;
    if (!collage || reduce) return;
    mx += (tmx - mx) * 0.08;
    my += (tmy - my) * 0.08;
    if (collageVisible) applyLayers();
    if (Math.abs(tmx - mx) > 0.002 || Math.abs(tmy - my) > 0.002 || collageVisible) {
      pRaf = requestAnimationFrame(parallaxLoop);
    }
  }
  if (collage && !reduce) {
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      tmx = (e.clientX / window.innerWidth - 0.5) * 2;
      tmy = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!pRaf) pRaf = requestAnimationFrame(parallaxLoop);
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        collageVisible = entries[0].isIntersecting;
        if (collageVisible && !pRaf) pRaf = requestAnimationFrame(parallaxLoop);
      }, { rootMargin: '10% 0px 10% 0px' }).observe(collage);
    } else {
      collageVisible = true;
      applyLayers();
    }
  }

  /* ---------- искры/пыль в hero ---------- */
  (function initSparks() {
    var canvas = document.getElementById('heroSparks');
    if (!canvas || !hero || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, parts = [], raf = 0, running = false, inView = true;

    function spawn(anyY) {
      var red = Math.random() < 0.32;
      return {
        x: Math.random() * w,
        y: anyY ? Math.random() * h : h + 8,
        r: red ? 1 + Math.random() * 1.8 : 0.5 + Math.random() * 1.3,
        vx: (Math.random() - 0.5) * 0.26,
        vy: -(Math.random() * 0.36 + 0.08),
        a: Math.random() * 0.6 + 0.25,
        tw: Math.random() * Math.PI * 2,
        ts: 0.01 + Math.random() * 0.03,
        red: red
      };
    }

    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(120, Math.max(36, (w * h) / 14000)));
      parts = [];
      for (var i = 0; i < n; i++) parts.push(spawn(true));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.tw += p.ts;
        if (p.y < -14) {
          parts[i] = spawn(false);
          continue;
        }
        if (p.x < -14) p.x = w + 12;
        else if (p.x > w + 14) p.x = -12;
        var alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
        ctx.beginPath();
        if (p.red) {
          ctx.fillStyle = 'rgba(255,' + Math.round(96 + 40 * Math.sin(p.tw)) + ',52,' + alpha.toFixed(3) + ')';
          ctx.shadowColor = 'rgba(255,90,40,.9)';
          ctx.shadowBlur = 10;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = 'rgba(255,244,236,' + alpha.toFixed(3) + ')';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function loop() {
      if (!running) return;
      draw();
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    resize();
    if (reduce) {
      draw();
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) start(); else stop();
      }, { threshold: 0.02 }).observe(hero);
    } else {
      start();
    }

    var rTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rTimer);
      rTimer = setTimeout(function () {
        resize();
        if (reduce) draw();
        applyLayers();
      }, 180);
    });
  })();

  /* ---------- scroll / resize ---------- */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    vh = window.innerHeight;
    stageLen = heroStage ? Math.max(1, heroStage.offsetHeight - vh) : 1;
    onScroll();
  });
  window.addEventListener('load', function () {
    vh = window.innerHeight;
    stageLen = heroStage ? Math.max(1, heroStage.offsetHeight - vh) : 1;
    onScroll();
  });
  onScroll();
})();
