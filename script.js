(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* progress line */
  const progress = document.getElementById('progress');
  const onScroll = () => {
    if (!progress) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    progress.style.transform = `scaleX(${p})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* reveal on scroll */
  const revealItems = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -7% 0px' });
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* mobile menu */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', String(open));
    if (burger) burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', String(!open));
  };
  if (burger) {
    burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  }
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  /* custom cursor + hover states */
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  if (fine && cursor && cursorDot) {
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;
    const draw = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      cursor.style.left = `${cx}px`;
      cursor.style.top = `${cy}px`;
      cursorDot.style.left = `${x}px`;
      cursorDot.style.top = `${y}px`;
      raf = requestAnimationFrame(draw);
    };
    window.addEventListener('pointermove', (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!document.body.classList.contains('cursor-ready')) {
        document.body.classList.add('cursor-ready');
        cx = x;
        cy = y;
        draw();
      }
    }, { passive: true });
    document.querySelectorAll('a, button, .work, .service, .price').forEach((el) => {
      el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
    });
    window.addEventListener('pointerleave', () => document.body.classList.remove('cursor-ready'));
    window.addEventListener('pointerenter', () => document.body.classList.add('cursor-ready'));
  }

  /* subtle hero tilt */
  const stage = document.getElementById('heroStage');
  if (stage && fine && !reduce) {
    const browser = stage.querySelector('.browser');
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      if (browser) {
        browser.style.setProperty('--ry', `${px * 5}deg`);
        browser.style.setProperty('--rx', `${-py * 4}deg`);
      }
    };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', () => {
      if (browser) {
        browser.style.setProperty('--ry', '0deg');
        browser.style.setProperty('--rx', '0deg');
      }
    });
  }

  /* ---------- 3D background: perspective grid + particles ---------- */
  const bg = document.getElementById('bg3d');
  if (bg && !reduce) {
    const ctx = bg.getContext('2d');
    let W = 0, H = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const dots = [];
    for (let i = 0; i < 70; i++) {
      dots.push({ x: (Math.random() - 0.5) * 3.4, y: (Math.random() - 0.5) * 2.2, z: 0.35 + Math.random() * 3, s: 0.6 + Math.random() * 1.2, red: Math.random() < 0.16 });
    }

    let ts = window.scrollY || 0, sw = ts;
    window.addEventListener('scroll', () => { ts = window.scrollY || 0; }, { passive: true });
    let mx = 0, my = 0;
    if (fine) {
      window.addEventListener('pointermove', (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    let last = performance.now();
    let running = true;
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) { last = performance.now(); requestAnimationFrame(draw); }
    });

    function draw(now) {
      if (!running) return;
      const dt = Math.min(50, now - last) / 1000; last = now;
      sw += (ts - sw) * Math.min(1, dt * 6);
      ctx.clearRect(0, 0, W, H);

      const f = H * 0.52;
      const cx = W * 0.5 + mx * 14;
      const cy = H * 0.46 + my * 10;

      /* перспективная сетка «пола» */
      const phase = ((now) * 0.00022 + sw * 0.0008) % 1;
      const zNear = 0.55, zFar = 7.5;
      ctx.lineWidth = 1;
      for (let i = 0; i < 26; i++) {
        const z = zNear + (i + phase) * 0.32;
        if (z > zFar) continue;
        const y = cy + f / z;
        if (y > H + 2) continue;
        const a = Math.max(0, 0.16 * (1 - z / zFar));
        ctx.strokeStyle = 'rgba(11,11,10,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(W + 10, y); ctx.stroke();
      }
      for (let i = -7; i <= 7; i++) {
        const xw = i * 0.55;
        ctx.strokeStyle = 'rgba(11,11,10,.075)';
        ctx.beginPath();
        ctx.moveTo(cx + (xw / zNear) * f, cy + f / zNear);
        ctx.lineTo(cx + (xw / zFar) * f, cy + f / zFar);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(217,43,33,.3)';
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();

      /* летящие частицы */
      for (const p of dots) {
        p.z -= dt * (0.05 + p.s * 0.045);
        if (p.z < 0.28) {
          p.z = 3.4 + Math.random() * 0.8;
          p.x = (Math.random() - 0.5) * 3.4;
          p.y = (Math.random() - 0.5) * 2.2;
        }
        const k = f / p.z;
        const sx = cx + p.x * k, sy = cy + p.y * k;
        if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
        const r = Math.min(5, Math.max(0.7, (p.s * 2.4) / p.z));
        const al = Math.max(0, Math.min(1, 1.1 - p.z / 3.6));
        ctx.fillStyle = p.red ? 'rgba(217,43,33,' + (al * 0.75).toFixed(3) + ')' : 'rgba(11,11,10,' + (al * 0.36).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  /* ---------- hero: параллакс LUVA, аура и угли самурая ---------- */
  const heroSection = document.querySelector('.hero--samurai');
  if (heroSection) {
    const heroWord = document.getElementById('heroWord');
    const heroSamurai = document.getElementById('heroSamurai');
    const heroEmbers = document.getElementById('heroEmbers');
    const letters = heroWord ? Array.from(heroWord.querySelectorAll('span')) : [];
    let htx = 0, hty = 0, hpx = 0, hpy = 0, hraf = 0;
    const stepHero = () => {
      hpx += (htx - hpx) * 0.09;
      hpy += (hty - hpy) * 0.09;
      letters.forEach((el) => {
        const d = parseFloat(el.dataset.depth || '1');
        el.style.transform = 'translate3d(' + (-hpx * 16 * d).toFixed(2) + 'px,' + (-hpy * 10 * d).toFixed(2) + 'px,0)';
      });
      if (heroSamurai) heroSamurai.style.transform = 'translate3d(' + (hpx * 7).toFixed(2) + 'px,' + (hpy * 5).toFixed(2) + 'px,0)';
      if (Math.abs(htx - hpx) > 0.002 || Math.abs(hty - hpy) > 0.002) hraf = requestAnimationFrame(stepHero);
      else hraf = 0;
    };
    const kickHero = () => { if (!hraf && !reduce) hraf = requestAnimationFrame(stepHero); };
    if (!reduce) {
      heroSection.addEventListener('pointermove', (e) => {
        const r = heroSection.getBoundingClientRect();
        htx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        hty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
        kickHero();
      });
      heroSection.addEventListener('pointerleave', () => { htx = 0; hty = 0; kickHero(); });
      if (heroWord) {
        const onHeroScroll = () => {
          const y = Math.min(window.scrollY || 0, 900);
          heroWord.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
          heroWord.style.opacity = Math.max(0, 1 - y / 460).toFixed(2);
        };
        window.addEventListener('scroll', onHeroScroll, { passive: true });
        onHeroScroll();
      }
    }
    if (heroEmbers && heroEmbers.getContext && !reduce) {
      const ectx = heroEmbers.getContext('2d');
      let W = 1, H = 1;
      const sizeEmbers = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const r = heroEmbers.getBoundingClientRect();
        W = Math.max(1, r.width); H = Math.max(1, r.height);
        heroEmbers.width = Math.round(W * dpr); heroEmbers.height = Math.round(H * dpr);
        ectx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      sizeEmbers();
      window.addEventListener('resize', sizeEmbers);
      const PTS = {"edge":[[0.4261,0.03],[0.5763,0.03],[0.4075,0.0389],[0.5944,0.0389],[0.393,0.0477],[0.6082,0.0477],[0.3846,0.0565],[0.6166,0.0565],[0.3798,0.0653],[0.6208,0.0653],[0.3786,0.0741],[0.6232,0.0741],[0.3786,0.0829],[0.6226,0.0829],[0.381,0.0917],[0.6202,0.0917],[0.3852,0.1006],[0.616,0.1006],[0.3924,0.1094],[0.6094,0.1094],[0.4008,0.1182],[0.601,0.1182],[0.4117,0.127],[0.5907,0.127],[0.4117,0.1358],[0.5877,0.1358],[0.381,0.1446],[0.6196,0.1446],[0.3768,0.1534],[0.625,0.1534],[0.3906,0.1623],[0.6088,0.1623],[0.3966,0.1711],[0.601,0.1711],[0.393,0.1799],[0.6034,0.1799],[0.3858,0.1887],[0.6106,0.1887],[0.381,0.1975],[0.616,0.1975],[0.375,0.2063],[0.622,0.2063],[0.3678,0.2151],[0.6292,0.2151],[0.363,0.224],[0.634,0.224],[0.3918,0.2328],[0.613,0.2328],[0.4195,0.2416],[0.5799,0.2416],[0.3768,0.2504],[0.6136,0.2504],[0.3395,0.2592],[0.6629,0.2592],[0.3353,0.268],[0.6623,0.268],[0.3173,0.2768],[0.6815,0.2768],[0.3059,0.2857],[0.6929,0.2857],[0.2963,0.2945],[0.7019,0.2945],[0.2939,0.3033],[0.7061,0.3033],[0.2831,0.3121],[0.7151,0.3121],[0.2819,0.3209],[0.7175,0.3209],[0.2764,0.3297],[0.7218,0.3297],[0.2692,0.3385],[0.7284,0.3385],[0.2698,0.3474],[0.7296,0.3474],[0.262,0.3562],[0.7356,0.3562],[0.259,0.365],[0.7392,0.365],[0.259,0.3738],[0.7416,0.3738],[0.2494,0.3826],[0.7482,0.3826],[0.2494,0.3914],[0.7488,0.3914],[0.2476,0.4002],[0.7512,0.4002],[0.2608,0.4091],[0.7368,0.4091],[0.2596,0.4179],[0.735,0.4179],[0.2566,0.4267],[0.7392,0.4267],[0.2536,0.4355],[0.7422,0.4355],[0.2524,0.4443],[0.7428,0.4443],[0.2494,0.4531],[0.7422,0.4531],[0.247,0.4619],[0.7464,0.4619],[0.2452,0.4708],[0.7482,0.4708],[0.2452,0.4796],[0.7494,0.4796],[0.2446,0.4884],[0.7494,0.4884],[0.2464,0.4972],[0.7488,0.4972],[0.2464,0.506],[0.7482,0.506],[0.2464,0.5148],[0.747,0.5148],[0.2476,0.5236],[0.7458,0.5236],[0.2476,0.5325],[0.7452,0.5325],[0.2482,0.5413],[0.7446,0.5413],[0.2404,0.5501],[0.7494,0.5501],[0.2434,0.5589],[0.7494,0.5589],[0.2452,0.5677],[0.7452,0.5677],[0.244,0.5765],[0.747,0.5765],[0.2422,0.5853],[0.75,0.5853],[0.241,0.5942],[0.753,0.5942],[0.2404,0.603],[0.7506,0.603],[0.2476,0.6118],[0.7386,0.6118],[0.2638,0.6206],[0.7278,0.6206],[0.2999,0.6294],[0.6905,0.6294],[0.3077,0.6382],[0.7055,0.6382],[0.2975,0.647],[0.7019,0.647],[0.2945,0.6558],[0.7043,0.6558],[0.2909,0.6647],[0.7067,0.6647],[0.2885,0.6735],[0.7091,0.6735],[0.2861,0.6823],[0.7121,0.6823],[0.2831,0.6911],[0.7145,0.6911],[0.2806,0.6999],[0.7175,0.6999],[0.2776,0.7087],[0.72,0.7087],[0.2746,0.7175],[0.723,0.7175],[0.2722,0.7264],[0.7254,0.7264],[0.2698,0.7352],[0.7284,0.7352],[0.2674,0.744],[0.7308,0.744],[0.2644,0.7528],[0.7338,0.7528],[0.262,0.7616],[0.7362,0.7616],[0.2596,0.7704],[0.7386,0.7704],[0.2566,0.7792],[0.7404,0.7792],[0.2542,0.7881],[0.7434,0.7881],[0.2518,0.7969],[0.7458,0.7969],[0.2494,0.8057],[0.7488,0.8057],[0.247,0.8145],[0.7512,0.8145],[0.244,0.8233],[0.7536,0.8233],[0.2416,0.8321],[0.756,0.8321],[0.2398,0.8409],[0.7584,0.8409],[0.2374,0.8498],[0.7608,0.8498],[0.235,0.8586],[0.7626,0.8586],[0.2332,0.8674],[0.765,0.8674],[0.2314,0.8762],[0.7668,0.8762],[0.2284,0.885],[0.7686,0.885],[0.2266,0.8938],[0.7716,0.8938],[0.2242,0.9026],[0.774,0.9026],[0.2218,0.9115],[0.7764,0.9115],[0.2194,0.9203],[0.7782,0.9203],[0.2169,0.9291],[0.78,0.9291],[0.2145,0.9379],[0.7831,0.9379],[0.2181,0.9467],[0.7752,0.9467],[0.2272,0.9555],[0.7674,0.9555],[0.1737,0.9643],[0.7506,0.9643],[0.1599,0.9732],[0.7482,0.9732],[0.1599,0.982],[0.8389,0.982]],"inner":[[0.6851,0.3958],[0.3131,0.6611],[0.5859,0.3798],[0.6112,0.0705],[0.6815,0.8353],[0.7097,0.4587],[0.3041,0.4543],[0.4465,0.8718],[0.4171,0.7985],[0.2482,0.8574],[0.5288,0.7432],[0.4934,0.1967],[0.2632,0.3982],[0.2278,0.9391],[0.607,0.4884],[0.402,0.7664],[0.4381,0.1366],[0.4093,0.113],[0.3215,0.8213],[0.7127,0.5473],[0.5847,0.869],[0.3894,0.1482],[0.732,0.6006],[0.5282,0.7159],[0.3191,0.8229],[0.5517,0.2432],[0.6809,0.7051],[0.6593,0.5994],[0.3612,0.6947],[0.4315,0.6659],[0.2819,0.7208],[0.3071,0.482],[0.4249,0.1098],[0.3882,0.8129],[0.5721,0.0533],[0.5721,0.5769],[0.7109,0.7873],[0.4141,0.1691],[0.3029,0.4511],[0.4597,0.8702],[0.4495,0.3257],[0.4549,0.2151],[0.6971,0.5028],[0.3419,0.5933],[0.3792,0.5717],[0.5715,0.383],[0.348,0.4932],[0.5968,0.2288],[0.6226,0.2083],[0.4219,0.9675],[0.4862,0.1627],[0.25,0.5477],[0.5306,0.5773],[0.5613,0.1066],[0.5036,0.7632],[0.5427,0.389],[0.3852,0.3189],[0.4627,0.0565],[0.3167,0.8161],[0.381,0.631],[0.5559,0.5661],[0.6118,0.7107],[0.7055,0.4551],[0.518,0.1903],[0.4014,0.7232],[0.4675,0.8882],[0.4838,0.1514],[0.6532,0.3045],[0.3329,0.8345],[0.6989,0.756],[0.6581,0.8105],[0.2813,0.4403],[0.6508,0.8822],[0.3768,0.3578],[0.5859,0.1979],[0.3906,0.0661],[0.646,0.3826],[0.5078,0.8738],[0.628,0.7216],[0.5679,0.5733],[0.494,0.4135],[0.4964,0.0741],[0.7043,0.6134],[0.6821,0.4688],[0.3023,0.9387],[0.5691,0.5028],[0.6016,0.3922],[0.6202,0.3814],[0.5385,0.2135],[0.5841,0.8534],[0.7109,0.5873],[0.6689,0.4247],[0.6124,0.2652],[0.4609,0.0994],[0.634,0.5553],[0.4081,0.1703],[0.3035,0.6118],[0.4105,0.5296],[0.7115,0.766],[0.7212,0.4559],[0.4874,0.3385],[0.2933,0.3105],[0.4453,0.3874],[0.5673,0.6675],[0.3215,0.4383],[0.3011,0.3393],[0.7242,0.9127],[0.4952,0.0893],[0.4303,0.1038],[0.5841,0.256],[0.3041,0.8518],[0.354,0.3333],[0.4892,0.0385],[0.4441,0.0629],[0.3864,0.2023],[0.3618,0.9587],[0.604,0.23],[0.3161,0.3538],[0.4549,0.6298],[0.6749,0.4896],[0.476,0.2055],[0.4501,0.8922],[0.2885,0.4563],[0.5493,0.1546],[0.3894,0.0797],[0.5252,0.268],[0.5817,0.7071],[0.4429,0.123],[0.4165,0.1799],[0.5847,0.0405],[0.4531,0.373],[0.4399,0.4924],[0.4032,0.1891],[0.2482,0.8498],[0.7218,0.5717],[0.5938,0.8421],[0.4477,0.7059],[0.4718,0.5789],[0.5529,0.2448],[0.6947,0.7304]]};
      const parts = [];
      const rnd = (a, b) => a + Math.random() * (b - a);
      const spawn = (init) => {
        const cr = heroEmbers.getBoundingClientRect();
        const sr = heroSamurai ? heroSamurai.getBoundingClientRect() : null;
        const useEdge = Math.random() < 0.55;
        const list = useEdge ? PTS.edge : PTS.inner;
        const p = list[Math.floor(Math.random() * list.length)] || [0.5, 0.5];
        let x, y;
        if (sr && sr.width > 0) { x = (sr.left - cr.left) + p[0] * sr.width; y = (sr.top - cr.top) + p[1] * sr.height; }
        else { x = W * rnd(0.5, 0.9); y = H * rnd(0.3, 0.9); }
        const life = useEdge ? rnd(0.9, 2.4) : rnd(2.4, 5.6);
        parts.push({
          x: x + rnd(-4, 4), y: y + rnd(-4, 4),
          vx: rnd(-16, 16) + (useEdge ? (p[0] < 0.5 ? -14 : 14) : 0),
          vy: useEdge ? rnd(-98, -34) : rnd(-70, -22),
          r: useEdge ? rnd(0.7, 2.0) : rnd(1.0, 2.8),
          age: init ? rnd(0, life) : 0, life: life,
          hue: rnd(14, 40), wob: rnd(0, 6.28), ws: rnd(0.5, 1.8)
        });
      };
      for (let i = 0; i < 110; i++) spawn(true);
      let last = performance.now(), eraf = 0, evisible = true;
      const frame = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
        ectx.clearRect(0, 0, W, H);
        ectx.globalCompositeOperation = 'lighter';
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          p.age += dt;
          if (p.age > p.life) { parts.splice(i, 1); spawn(false); continue; }
          p.wob += dt * p.ws;
          p.x += (p.vx + Math.sin(p.wob) * 20) * dt;
          p.y += p.vy * dt;
          const k = Math.sin(Math.PI * Math.min(1, p.age / p.life));
          const a = Math.max(0, k) * 0.95;
          ectx.fillStyle = 'hsla(' + p.hue + ',100%,' + (58 + Math.sin(p.wob * 2) * 12) + '%,' + a + ')';
          ectx.beginPath(); ectx.arc(p.x, p.y, p.r, 0, 6.283); ectx.fill();
          ectx.fillStyle = 'hsla(' + p.hue + ',100%,55%,' + (a * 0.16).toFixed(3) + ')';
          ectx.beginPath(); ectx.arc(p.x, p.y, p.r * 4.5, 0, 6.283); ectx.fill();
        }
        ectx.globalCompositeOperation = 'source-over';
        eraf = evisible ? requestAnimationFrame(frame) : 0;
      };
      eraf = requestAnimationFrame(frame);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => {
          const vis = es[0].isIntersecting;
          if (vis && !eraf) { last = performance.now(); eraf = requestAnimationFrame(frame); }
          evisible = vis;
          if (!vis && eraf) { cancelAnimationFrame(eraf); eraf = 0; }
        }, { threshold: 0.02 }).observe(heroSection);
      }
    }
  }

})();
