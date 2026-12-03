/* ============ Дикий Сёма — основной скрипт ============ */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- шапка ---------- */
  const header = $('#header');
  const onScrollHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
  onScrollHeader();

  /* ---------- мобильное меню ---------- */
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('is-locked', open);
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 1020 && menu.classList.contains('is-open')) setMenu(false); });

  /* ---------- кнопки, которые сразу выбирают «Хочу на занятия» ---------- */
  $$('[data-goal="lessons"]').forEach((a) => a.addEventListener('click', () => {
    const r = $('input[name="goal"][value="Хочу на занятия"]');
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }));

  /* ---------- появление блоков ---------- */
  const hero = $('.hero');
  requestAnimationFrame(() => setTimeout(() => hero.classList.add('is-ready'), 60));

  const revealEls = $$('.reveal');
  // лёгкая «лесенка» для соседних элементов
  revealEls.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`);
  });

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- счётчики ---------- */
  const counters = $$('[data-count]');
  const runCounter = (el) => {
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const plus = el.dataset.plus || '';
    const fmt = (v) => v.toFixed(dec).replace('.', ',') + plus;
    if (reduceMotion) { el.textContent = fmt(end); return; }
    const dur = 1600; const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(end * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  } else counters.forEach(runCounter);

  /* ---------- параллакс ---------- */
  const pEls = $$('[data-speed]');
  let pData = [];
  const measure = () => {
    const sy = window.scrollY;
    pData = pEls.map((el) => {
      el.style.transform = '';
      const r = el.getBoundingClientRect();
      return { el, speed: parseFloat(el.dataset.speed) || 0, center: r.top + sy + r.height / 2 };
    });
  };
  const parallax = () => {
    const vh = window.innerHeight;
    const sy = window.scrollY;
    const k = window.innerWidth < 768 ? 0.5 : 1;
    pData.forEach((d) => {
      const dist = d.center - (sy + vh / 2);
      if (Math.abs(dist) > vh * 1.6) return;
      d.el.style.transform = `translate3d(0, ${(-dist * d.speed * k).toFixed(1)}px, 0)`;
    });
  };

  /* ---------- активный пункт меню ---------- */
  const navLinks = $$('.nav a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const activeNav = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let cur = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top + window.scrollY <= y) cur = s; });
    navLinks.forEach((a) => a.classList.toggle('is-active', cur && a.getAttribute('href') === `#${cur.id}`));
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollHeader();
      if (!reduceMotion) parallax();
      activeNav();
      ticking = false;
    });
  };

  const init = () => { if (!reduceMotion) { measure(); parallax(); } activeNav(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(init, 150); });
  window.addEventListener('load', init);
  init();

  /* ---------- отзывы: «Читать полностью» ---------- */
  const CLAMP = 190;
  const reviews = $$('.rv');
  const setupReviews = () => {
    reviews.forEach((rv) => {
      const text = $('.rv__text', rv);
      const btn = $('.rv__more', rv);
      if (!btn) return;
      if (rv.classList.contains('is-open')) { text.style.maxHeight = `${text.scrollHeight}px`; return; }
      const long = text.scrollHeight > CLAMP + 40;
      btn.hidden = !long;
      rv.classList.toggle('is-clamped', long);
      text.style.maxHeight = long ? `${CLAMP}px` : '';
    });
  };
  reviews.forEach((rv) => {
    const btn = $('.rv__more', rv);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const text = $('.rv__text', rv);
      const open = !rv.classList.contains('is-open');
      rv.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Свернуть' : 'Читать полностью';
      text.style.maxHeight = `${open ? text.scrollHeight : CLAMP}px`;
      if (!open) {
        const top = rv.getBoundingClientRect().top;
        if (top < 0) window.scrollBy({ top: top - 110, behavior: 'smooth' });
      }
      setTimeout(init, 600);
    });
  });
  setupReviews();
  window.addEventListener('resize', setupReviews);
  window.addEventListener('load', setupReviews);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setupReviews);

  /* ---------- FAQ: плавное открытие и закрытие ---------- */
  const EASE = 'cubic-bezier(.22, 1, .36, 1)';
  $$('.faq__item').forEach((d) => {
    const sum = $('summary', d);
    const body = $('.faq__body', d);
    let anim = null;
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      if (reduceMotion) { d.open = !d.open; return; }
      const from = body.getBoundingClientRect().height;
      if (anim) { anim.cancel(); anim = null; }
      const closing = d.open && !d.classList.contains('is-closing');
      if (!closing) {
        d.classList.remove('is-closing');
        d.open = true;
        const to = body.scrollHeight;
        anim = body.animate([{ height: `${d.open && from ? from : 0}px`, opacity: from ? 1 : 0 }, { height: `${to}px`, opacity: 1 }], { duration: 500, easing: EASE });
        anim.onfinish = () => { anim = null; };
      } else {
        d.classList.add('is-closing');
        anim = body.animate([{ height: `${from}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 420, easing: EASE });
        anim.onfinish = () => { d.open = false; d.classList.remove('is-closing'); anim = null; };
      }
    });
  });

  /* ---------- печатающийся код в первом экране ---------- */
  const typer = $('#typer');
  if (typer && !reduceMotion) {
    const out = $('.typer__out', typer);
    // [текст, тип]: k — ключевое слово, n — число, s — строка, c — комментарий, '' — обычный
    const SNIPPETS = [
      [['for', 'k'], [' i ', ''], ['in', 'k'], [' range(', ''], ['100', 'n'], ['):\n  solve(task)', '']],
      [['score', ''], [' = ', ''], ['100', 'n'], ['\n', ''], ['if', 'k'], [' score == ', ''], ['100', 'n'], [':\n  print(', ''], ['"ЕГЭ сдан!"', 's'], [')', '']],
      [['x', ''], [' = int(', ''], ["'1011'", 's'], [', ', ''], ['2', 'n'], [')\n', ''], ['print', 'k'], ['(x)  ', ''], ['# 11', 'c']]
    ];
    const TAG = { k: 'b', n: 'i', s: 'span class="s"', c: 'span class="c"' };
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/ /g, '&nbsp;').replace(/\n/g, '<br>');
    const total = (sn) => sn.reduce((a, [t]) => a + t.length, 0);
    const render = (sn, n) => {
      let html = ''; let left = n;
      for (const [t, k] of sn) {
        if (left <= 0) break;
        const part = esc(t.slice(0, left)); left -= t.length;
        html += k ? `<${TAG[k]}>${part}</${TAG[k].split(' ')[0]}>` : part;
      }
      out.innerHTML = html;
    };
    let si = 0; let n = total(SNIPPETS[0]); let dir = -1;
    const step = () => {
      const sn = SNIPPETS[si]; const max = total(sn);
      if (dir === 1) {
        n += 1; render(sn, n);
        if (n >= max) { dir = -1; return setTimeout(step, 2200); }
        const ch = sn.map(([t]) => t).join('')[n - 1];
        return setTimeout(step, ch === '\n' ? 260 : 45 + Math.random() * 70);
      }
      n -= 1; render(sn, n);
      if (n <= 0) { si = (si + 1) % SNIPPETS.length; dir = 1; return setTimeout(step, 400); }
      return setTimeout(step, 22);
    };
    setTimeout(step, 3200);
  }

  /* ---------- cookie ---------- */
  const cookie = $('#cookie');
  const KEY = 'sema_cookie_ok';
  let accepted = false;
  try { accepted = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage недоступен */ }
  if (!accepted) setTimeout(() => { cookie.hidden = false; }, 1400);
  $('#cookieOk').addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ }
    cookie.classList.add('is-leaving');
    setTimeout(() => { cookie.hidden = true; }, 450);
  });

  /* ---------- год в подвале ---------- */
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
