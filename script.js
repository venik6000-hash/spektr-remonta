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

  /* ——— Переключатель цветовых вариантов (только для показа заказчику) ———
     Появляется, если в адресе есть ?theme=. После выбора палитры блок можно удалить. */
  var query = new URLSearchParams(location.search);
  if (query.has('theme')) {
    var THEMES = [
      { id: 'navy', name: 'Море: синий', color: '#1f4fd8' },
      { id: 'green', name: 'Субтропики: изумрудный', color: '#0e7c5b' },
      { id: 'brass', name: 'Графит и латунь', color: '#96692a' },
      { id: 'orange', name: 'Текущий оранжевый', color: '#e8651a' }
    ];
    var picker = document.createElement('div');
    picker.className = 'themes';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Цветовой вариант');
    var applyTheme = function (id) {
      if (id === 'orange') delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = id;
      picker.querySelectorAll('button').forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.theme === id));
      });
      query.set('theme', id);
      history.replaceState(null, '', location.pathname + '?' + query.toString().replace(/=(&|$)/g, '$1') + location.hash);
    };
    THEMES.forEach(function (theme) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.theme = theme.id;
      btn.title = theme.name;
      btn.setAttribute('aria-label', theme.name);
      btn.style.background = theme.color;
      btn.addEventListener('click', function () { applyTheme(theme.id); });
      picker.appendChild(btn);
    });
    document.body.appendChild(picker);
    applyTheme(document.documentElement.dataset.theme || 'orange');
  }

  /* ——— Бегущая строка ———
     Двигаем ленту из скрипта, а не CSS-анимацией: мобильный Safari не дорисовывал
     текст за пределами первого экрана, и строка обрывалась на полуслове. */
  var track = document.querySelector('.marquee__track');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (track && !reduceMotion && window.requestAnimationFrame) {
    var LOOP_SECONDS = 38;      // за сколько секунд проезжает один список
    var listWidth = 0;
    var offset = 0;
    var lastTime = 0;
    var running = true;

    var measure = function () {
      listWidth = track.firstElementChild.offsetWidth;
      // копий списка должно хватать на любой экран: одна уезжает, остальные закрывают ширину
      while (listWidth && track.scrollWidth < window.innerWidth + listWidth * 2) {
        track.appendChild(track.firstElementChild.cloneNode(true));
      }
    };
    var step = function (time) {
      if (running && listWidth) {
        if (lastTime) {
          // после сворачивания вкладки кадр приходит с большой паузой — не даём ленте прыгнуть
          var elapsed = Math.min(time - lastTime, 64);
          offset += elapsed * listWidth / (LOOP_SECONDS * 1000);
          if (offset >= listWidth) offset -= listWidth;
          track.style.transform = 'translate3d(' + (-offset).toFixed(2) + 'px,0,0)';
        }
        lastTime = time;
      } else {
        lastTime = 0;
      }
      requestAnimationFrame(step);
    };

    track.classList.add('is-js');
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting;
      }).observe(track.parentNode);
    }
    requestAnimationFrame(step);
  }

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
