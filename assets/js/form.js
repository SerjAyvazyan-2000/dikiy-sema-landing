/* ============ Форма заявки + скачивание шпаргалки ============ */
(() => {
  /*
   * НАСТРОЙКА ОТПРАВКИ НА ПОЧТУ СЕМЁНА
   * Вставьте почту Семёна вместо EMAIL_СЕМЁНА — заявки будут приходить через сервис FormSubmit.
   * После первой заявки FormSubmit пришлёт на эту почту письмо для подтверждения — его нужно один раз подтвердить.
   */
  const SEMEN_EMAIL = 'EMAIL_СЕМЁНА';
  const ENDPOINT = `https://formsubmit.co/ajax/${SEMEN_EMAIL}`;
  const CHEAT_URL = 'assets/files/shpargalka-informatika.pdf';

  const form = document.getElementById('leadForm');
  if (!form) return;

  const contact = document.getElementById('contact');
  const field = contact.closest('.field');
  const errorEl = document.getElementById('contactError');
  const btnText = document.querySelector('#submitBtn span');
  const success = document.getElementById('formSuccess');
  const successText = document.getElementById('successText');

  const CHANNELS = {
    telegram: { ph: '@username или ссылка t.me/…', type: 'text', mode: 'text', err: 'Укажи ник в Telegram, например @sema' },
    max: { ph: 'Номер или имя в MAX', type: 'text', mode: 'text', err: 'Укажи, как найти тебя в MAX' },
    phone: { ph: '+7 (___) ___-__-__', type: 'tel', mode: 'tel', err: 'Укажи номер телефона полностью' }
  };

  const getVal = (name) => (form.querySelector(`input[name="${name}"]:checked`) || {}).value;

  const applyChannel = () => {
    const c = CHANNELS[getVal('channel')];
    contact.placeholder = c.ph;
    contact.type = c.type;
    contact.inputMode = c.mode;
    errorEl.textContent = c.err;
    field.classList.remove('is-invalid');
  };

  const applyGoal = () => {
    btnText.textContent = getVal('goal') === 'Только шпаргалка'
      ? 'Скачать шпаргалку'
      : 'Оставить заявку и скачать шпаргалку';
  };

  form.addEventListener('change', (e) => {
    if (e.target.name === 'channel') applyChannel();
    if (e.target.name === 'goal') applyGoal();
  });
  applyChannel();
  applyGoal();

  // маска телефона
  contact.addEventListener('input', () => {
    field.classList.remove('is-invalid');
    if (getVal('channel') !== 'phone') return;
    let d = contact.value.replace(/\D/g, '');
    if (!d) { contact.value = ''; return; }
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ') ' + d.slice(4, 7);
    if (d.length >= 7) out += '-' + d.slice(7, 9);
    if (d.length >= 9) out += '-' + d.slice(9, 11);
    contact.value = out;
  });

  const valid = () => {
    const v = contact.value.trim();
    const ch = getVal('channel');
    if (ch === 'phone') return v.replace(/\D/g, '').length === 11;
    if (ch === 'telegram') return /^(@|https?:\/\/t\.me\/|t\.me\/)?[a-zA-Z0-9_]{4,32}$/.test(v.replace(/\s/g, ''));
    return v.length >= 3;
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = CHEAT_URL;
    a.download = 'Шпаргалка по информатике — Дикий Сёма.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form._honey.value) return; // бот
    if (!valid()) { field.classList.add('is-invalid'); contact.focus(); return; }

    const goal = getVal('goal');
    const channelNames = { telegram: 'Telegram', max: 'MAX', phone: 'Телефон' };
    const payload = {
      _subject: `Заявка с сайта: ${goal}`,
      _template: 'table',
      _captcha: 'false',
      'С чем помочь': goal,
      'Способ связи': channelNames[getVal('channel')],
      'Контакт': contact.value.trim(),
      'Вопрос': form.question.value.trim() || '—'
    };

    form.classList.add('is-loading');
    try {
      if (!SEMEN_EMAIL.includes('@')) throw new Error('email not set');
      await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn('[form] Заявка не отправлена — проверьте SEMEN_EMAIL в assets/js/form.js', err);
    }
    form.classList.remove('is-loading');

    successText.textContent = goal === 'Только шпаргалка'
      ? 'Шпаргалка уже скачивается. Если появятся вопросы — пиши, разберёмся.'
      : 'Заявка у Семёна — он ответит в выбранном мессенджере. Шпаргалка уже скачивается.';
    success.hidden = false;
    download();
  });
})();
