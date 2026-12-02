/* ============ Интерактив «Реши одну задачу со мной» (задание №7) ============ */
(() => {
  const quiz = document.getElementById('quiz');
  if (!quiz) return;

  const opts = [...quiz.querySelectorAll('.quiz__opt')];
  const fb = document.getElementById('quizFeedback');
  const msg = document.getElementById('quizMsg');
  const grids = document.getElementById('quizGrids');
  const retry = document.getElementById('quizRetry');
  const g4 = document.getElementById('grid4');
  const g2 = document.getElementById('grid2');
  const dots = quiz.querySelectorAll('.quiz__dots i');

  g4.innerHTML = '<i></i>'.repeat(16);
  g2.innerHTML = '<i></i>'.repeat(4);

  const MESSAGES = {
    'wrong-1mb': 'Ты учёл, что каждая строка стала вдвое короче. А что случилось с <b>количеством строк</b>? Посмотри на сетки и пересчитай клетки.',
    'wrong-256': 'Почти! Но ты поделил лишний раз. Ширина и высота уменьшились вдвое — значит, пикселей стало <b>в 4 раза</b> меньше, а не в 8. Сравни клетки.',
    right: 'Да, <b>512 Кбайт</b>. Было 16 клеток, осталось 4. С изображением то же самое: ширина и высота уменьшились вдвое, значит, пикселей стало в четыре раза меньше. 2048 Кбайт ÷ 4 = 512 Кбайт.'
  };

  const showGrids = () => {
    grids.hidden = false;
    [g4, g2].forEach((g) => g.classList.remove('is-shown'));
    const cells = [...g4.children, ...g2.children];
    cells.forEach((c, i) => { c.style.transitionDelay = `${i * 0.03}s`; });
    requestAnimationFrame(() => requestAnimationFrame(() => { g4.classList.add('is-shown'); g2.classList.add('is-shown'); }));
  };

  let attempts = 0;
  opts.forEach((btn) => btn.addEventListener('click', () => {
    const type = btn.dataset.answer;
    attempts += 1;
    fb.hidden = false;
    msg.innerHTML = MESSAGES[type];
    showGrids();

    if (type === 'right') {
      btn.classList.add('is-right');
      opts.forEach((o) => { o.disabled = true; });
      retry.hidden = true;
      dots.forEach((d) => { d.style.background = 'var(--y)'; });
    } else {
      btn.classList.add('is-wrong');
      opts.forEach((o) => { o.disabled = true; });
      retry.hidden = false;
      if (dots[Math.min(attempts, 2)]) dots[Math.min(attempts, 2)].style.background = '#0a0a0a';
    }
    // фидбек должен быть виден на телефоне
    if (window.innerWidth < 900) setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 120);
  }));

  retry.addEventListener('click', () => {
    opts.forEach((o) => { if (!o.classList.contains('is-wrong')) o.disabled = false; });
    retry.hidden = true;
    msg.innerHTML = 'Давай ещё раз. Подсказка: посмотри, сколько клеток было и сколько осталось.';
    const next = opts.find((o) => !o.disabled);
    if (next) next.focus({ preventScroll: true });
  });
})();
