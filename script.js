/* Спектр Ремонта — скрипты страницы */
(function () {
  'use strict';

  var PHONE = '79534459252'; // номер для WhatsApp и Telegram, без плюса

  /* ——— Мобильное меню ——— */
  var menu = document.getElementById('menu');
  var burger = document.querySelector('.burger');

  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(true); });
  menu.querySelector('.menu__close').addEventListener('click', function () { setMenu(false); });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ——— Появление блоков при прокрутке ——— */
  var revealed = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealed.forEach(function (el) { io.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ——— Подсветка активного пункта меню ——— */
  var navLinks = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var target = document.querySelector(a.getAttribute('href'));
      if (target) spy.observe(target);
    });
  }

  /* ——— Услуги: открыта только одна ——— */
  var services = document.querySelectorAll('.svc');
  services.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      services.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ——— Отзывы ——— */
  var reviews = document.querySelectorAll('.review');
  var counter = document.querySelector('[data-review-current]');
  var current = 0;
  function showReview(index) {
    current = (index + reviews.length) % reviews.length;
    reviews.forEach(function (el, i) { el.classList.toggle('is-active', i === current); });
    counter.textContent = String(current + 1);
  }
  document.querySelectorAll('[data-review]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      showReview(current + (btn.dataset.review === 'next' ? 1 : -1));
    });
  });

  /* ——— Форма заявки ——— */
  var form = document.getElementById('lead-form');
  var phoneInput = form.elements.phone;
  var comment = form.elements.comment;

  // Маска телефона: +7 (XXX) XXX-XX-XX
  function formatPhone(value) {
    var d = value.replace(/\D/g, '');
    if (!d) return '';
    if (d[0] === '8' || d[0] === '7') d = d.slice(1);
    d = d.slice(0, 10);
    var out = '+7';
    if (d.length) out += ' (' + d.slice(0, 3);
    if (d.length >= 3) out += ') ' + d.slice(3, 6);
    if (d.length >= 6) out += '-' + d.slice(6, 8);
    if (d.length >= 8) out += '-' + d.slice(8, 10);
    return out;
  }
  phoneInput.addEventListener('input', function () {
    phoneInput.value = formatPhone(phoneInput.value);
  });
  phoneInput.addEventListener('focus', function () {
    if (!phoneInput.value) phoneInput.value = '+7 (';
  });
  phoneInput.addEventListener('blur', function () {
    if (phoneInput.value === '+7 (' || phoneInput.value === '+7') phoneInput.value = '';
  });

  // Кнопки «Рассчитать» в тарифах подставляют тариф в комментарий
  document.querySelectorAll('[data-plan]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (!comment.value) comment.value = 'Интересует: ' + link.dataset.plan;
    });
  });

  function setError(input, hasError) {
    input.closest('.field').classList.toggle('is-error', hasError);
  }
  form.addEventListener('input', function (e) {
    if (e.target.closest('.field')) setError(e.target, false);
    if (e.target.name === 'consent') e.target.closest('.consent').classList.remove('is-error');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim();
    var phoneDigits = phoneInput.value.replace(/\D/g, '');
    var consent = form.elements.consent;

    var nameBad = name.length < 2;
    var phoneBad = phoneDigits.length !== 11;
    setError(form.elements.name, nameBad);
    setError(phoneInput, phoneBad);
    consent.closest('.consent').classList.toggle('is-error', !consent.checked);

    if (nameBad) { form.elements.name.focus(); return; }
    if (phoneBad) { phoneInput.focus(); return; }
    if (!consent.checked) { consent.focus(); return; }

    var lines = [
      'Здравствуйте! Заявка на расчёт ремонта с сайта.',
      'Имя: ' + name,
      'Телефон: ' + phoneInput.value,
      'Объект: ' + form.elements.object.value
    ];
    if (form.elements.area.value.trim()) lines.push('Площадь: ' + form.elements.area.value.trim() + ' м²');
    if (comment.value.trim()) lines.push('Комментарий: ' + comment.value.trim());
    var text = encodeURIComponent(lines.join('\n'));

    // Сайт без серверной части: заявка уходит сообщением в мессенджер компании.
    // Когда появится хостинг — сюда добавляется отправка в Telegram-бот или на почту.
    var via = e.submitter && e.submitter.dataset.via === 'tg' ? 'tg' : 'wa';
    var url = via === 'tg'
      ? 'https://t.me/+' + PHONE + '?text=' + text
      : 'https://wa.me/' + PHONE + '?text=' + text;

    window.open(url, '_blank', 'noopener');
    form.classList.add('is-sent');
  });

  form.querySelector('[data-form-reset]').addEventListener('click', function () {
    form.reset();
    form.classList.remove('is-sent');
  });
})();
