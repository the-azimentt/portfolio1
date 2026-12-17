(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = reduceMotionQuery.matches;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const pad = (value) => String(value).padStart(2, '0');
  const icon = (name) => `<svg aria-hidden="true"><use href="#icon-${name}"/></svg>`;

  root.classList.add('js');
  requestAnimationFrame(() => root.classList.add('is-ready'));

  reduceMotionQuery.addEventListener('change', (event) => {
    reduceMotion = event.matches;
    if (reduceMotion) $$('.reveal').forEach((item) => item.classList.add('visible'));
  });

  /* Theme */
  const themeToggle = $('.theme-toggle');
  const themeColor = $('meta[name="theme-color"]');

  function applyTheme(theme, save = false) {
    const safeTheme = theme === 'dark' ? 'dark' : 'light';
    root.dataset.theme = safeTheme;
    themeColor?.setAttribute('content', safeTheme === 'dark' ? '#252620' : '#f1eadb');
    if (themeToggle) {
      const nextTheme = safeTheme === 'dark' ? 'дневную' : 'ночную';
      themeToggle.setAttribute('aria-label', `Включить ${nextTheme} тему`);
      themeToggle.setAttribute('aria-pressed', String(safeTheme === 'dark'));
      themeToggle.title = `Включить ${nextTheme} тему`;
    }
    if (save) {
      try { localStorage.setItem('wildcut-theme', safeTheme); } catch (_) { /* Private mode */ }
    }
  }

  applyTheme(root.dataset.theme);
  themeToggle?.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'wildcut-theme' && ['light', 'dark'].includes(event.newValue)) {
      applyTheme(event.newValue);
    }
  });

  /* Navigation and scroll lock */
  const menuButton = $('.menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const header = $('.site-header');
  let menuTimer = 0;

  function syncScrollLock() {
    document.body.classList.toggle('dialog-open', Boolean($('dialog[open]')));
  }

  function openMenu() {
    if (!menuButton || !mobileMenu) return;
    clearTimeout(menuTimer);
    mobileMenu.hidden = false;
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('menu-open');
    requestAnimationFrame(() => mobileMenu.classList.add('is-open'));
  }

  function closeMenu(immediate = false) {
    if (!menuButton || !mobileMenu) return;
    clearTimeout(menuTimer);
    mobileMenu.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('menu-open');
    const finish = () => { mobileMenu.hidden = true; };
    if (immediate || reduceMotion) finish();
    else menuTimer = window.setTimeout(finish, 230);
  }

  menuButton?.addEventListener('click', () => {
    if (menuButton.getAttribute('aria-expanded') === 'true') closeMenu();
    else openMenu();
  });
  $$('#mobile-menu a').forEach((link) => link.addEventListener('click', () => closeMenu(true)));
  document.addEventListener('click', (event) => {
    if (menuButton?.getAttribute('aria-expanded') === 'true' && !header?.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && menuButton?.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });

  /* Scroll progress, active section and header */
  const progressBar = $('.scroll-progress span');
  const navigationLinks = $$('.desktop-nav a');
  const trackedSections = ['works', 'about', 'services', 'contact']
    .map((id) => document.getElementById(id)).filter(Boolean);
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const available = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.transform = `scaleX(${clamp(scrollTop / available, 0, 1)})`;
    header?.classList.toggle('is-scrolled', scrollTop > 18);

    let current = '';
    const marker = scrollTop + window.innerHeight * 0.34;
    trackedSections.forEach((section) => {
      if (section.offsetTop <= marker) current = section.id;
    });
    navigationLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollUI);
  updateScrollUI();

  /* Reveal on scroll */
  const revealItems = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -35px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* PROJECT DATA */
  const projects = {
    dust: {
      index: '01', title: 'ПЫЛЬ И НЕОН', year: '2026',
      format: 'Специальная реклама · 00:45', service: 'Реклама / бренд',
      role: 'Монтаж, цветокоррекция, звук',
      description: 'Динамичный рекламный фильм о встрече классического автомобиля и ночного города. Векторная афиша передаёт контраст тёплой пыли и холодного неона, заложенный в визуальный ритм ролика.',
      tags: ['Реклама', 'Ритмический монтаж', 'Цвет', 'Sound design'],
      task: 'Собрать 45 секунд из съёмок с разным темпом и сохранить ощущение дороги, не превращая ролик в бессмысленную нарезку.',
      solution: 'Разделил историю на три движения: тишина, разгон и неоновый финал. Смонтировал переходы по движению, выстроил саунд-акценты и объединил материал тёплым плёночным цветом.'
    },
    midnight: {
      index: '02', title: 'ПОСЛЕ ПОЛУНОЧИ', year: '2025',
      format: 'Музыкальный клип · 02:47', service: 'Музыкальный клип',
      role: 'Монтаж, VFX, финишинг',
      description: 'Камерный музыкальный клип, в котором сдержанная сценография постепенно раскрывается вместе с треком. Главный герой — не декорация, а исполнитель и его внутренний темп.',
      tags: ['Клип', 'Монтаж в бит', 'VFX', 'Композитинг'],
      task: 'Удержать внимание почти три минуты при ограниченном наборе планов и не перегрузить лирическую песню эффектами.',
      solution: 'Построил монтаж на дыхании исполнителя, оставил длинные ноты в длинных планах и добавил точечный композитинг только там, где музыка меняет состояние.'
    },
    west: {
      index: '03', title: 'НА ЗАПАД', year: '2025',
      format: 'Тревел-фильм · 04:12', service: 'YouTube / история',
      role: 'Драматургия, монтаж, саунд-дизайн',
      description: 'Тревел-история о дороге без навигатора: поезда, горные тропы и случайные разговоры складываются в личный дневник путешествия.',
      tags: ['Тревел', 'Драматургия', 'Звук', 'Цвет'],
      task: 'Найти цельную историю в материале десятидневной поездки и связать несопоставимые по свету и качеству источники.',
      solution: 'Сгруппировал материал вокруг смены состояний героя, добавил закадровую структуру и собрал непрерывный звуковой ландшафт дороги.'
    },
    coffee: {
      index: '04', title: 'ЧЁРНОЕ ЗОЛОТО', year: '2026',
      format: 'Реклама продукта · 00:30', service: 'Реклама / бренд',
      role: 'Монтаж, моушн-дизайн, цвет',
      description: 'Продуктовый ролик для тёмной обжарки: тактильный, лаконичный и построенный вокруг звука открывающейся пачки, падающих зёрен и первого глотка.',
      tags: ['Продукт', 'Моушн', 'Цвет', 'Версии для соцсетей'],
      task: 'Сделать упаковку главным героем и передать вкус без длинных текстовых объяснений, подготовив ролик для трёх площадок.',
      solution: 'Смонтировал крупные планы как последовательность тактильных действий, оживил элементы этикетки и адаптировал композицию для 16:9, 1:1 и 9:16.'
    },
    rodeo: {
      index: '05', title: 'НЕОНОВОЕ РОДЕО', year: '2025',
      format: 'Музыкальный визуалайзер · 01:56', service: 'Музыкальный клип',
      role: 'Моушн-дизайн, VFX, монтаж',
      description: 'Неоновый визуалайзер на стыке вестерна и электронной музыки. Графика реагирует на ритм, а силуэт лошади становится узнаваемым знаком релиза.',
      tags: ['Визуалайзер', 'Моушн', 'VFX', 'Loop'],
      task: 'Создать запоминающийся визуальный образ без съёмочного материала и сохранить читаемость на небольшом экране телефона.',
      solution: 'Разработал систему светящихся контуров и крупных силуэтов, синхронизировал импульсы с басом и собрал бесшовный цикл для соцсетей.'
    },
    lastcut: {
      index: '06', title: 'ПОСЛЕДНИЙ КАДР', year: '2024',
      format: 'Документальный фильм · 12:08', service: 'YouTube / история',
      role: 'Смысловой монтаж, звук',
      description: 'Небольшой документальный портрет фотографа, который закрывает свою лабораторию. Фильм о профессии, памяти и праве оставить последний кадр за собой.',
      tags: ['Документалистика', 'Интервью', 'Архив', 'Звук'],
      task: 'Собрать короткий фильм из двухчасового интервью и семейного архива, не потеряв интонацию и достоинство героя.',
      solution: 'Убрал повторы, сохранил живые паузы и построил повествование вокруг трёх фотографий. Архивные шумы стали связующей частью звуковой дорожки.'
    }
  };

  /* CASES */
  const caseDialog = $('#case-dialog');
  const caseMedia = $('.case-media');

  function showDialog(dialog) {
    if (!dialog) return;
    closeMenu(true);
    if (!dialog.open) dialog.showModal();
    syncScrollLock();
  }

  $$('dialog').forEach((dialog) => {
    dialog.addEventListener('close', syncScrollLock);
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) dialog.close();
    });
  });
  $$('.dialog-close').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog')?.close());
  });

  function openCase(key) {
    const data = projects[key];
    const source = $(`.project-open[data-project="${key}"]`);
    const poster = source?.querySelector('.project-media > svg')?.cloneNode(true);
    if (!data || !caseDialog || !caseMedia || !poster) return;

    poster.removeAttribute('aria-hidden');
    poster.setAttribute('role', 'img');
    poster.setAttribute('aria-label', `${data.title} — авторская векторная афиша`);
    poster.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    caseMedia.replaceChildren(poster);
    caseDialog.dataset.activeProject = key;
    $('.case-index', caseDialog).textContent = data.index;
    $('#case-title').textContent = data.title;
    $('.case-description', caseDialog).textContent = data.description;
    $('.case-role', caseDialog).textContent = data.role;
    $('.case-format', caseDialog).textContent = data.format;
    $('.case-year', caseDialog).textContent = data.year;
    $('.case-task', caseDialog).textContent = data.task;
    $('.case-solution', caseDialog).textContent = data.solution;

    const tags = $('.case-tags', caseDialog);
    tags.replaceChildren(...data.tags.map((tag) => {
      const element = document.createElement('span');
      element.textContent = tag;
      return element;
    }));
    caseDialog.scrollTop = 0;
    showDialog(caseDialog);
  }

  $$('.project-open').forEach((button) => {
    button.addEventListener('click', () => openCase(button.dataset.project));
  });
  $('.case-contact')?.addEventListener('click', () => {
    const key = caseDialog?.dataset.activeProject;
    const data = projects[key];
    caseDialog?.close();
    if (data) goToBrief(data.service, `Хочу проект, похожий на «${data.title}».`);
  });

  /* SHOWREEL */
  const reelDialog = $('#reel-dialog');
  const reelScreen = $('.reel-screen');
  const reelFrames = $('.reel-frames');
  const reelOverlay = $('.reel-overlay');
  const reelProgress = $('.reel-progress');
  const reelCurrent = $('.reel-current');
  const reelPlay = $('.reel-play');
  const reelBigPlay = $('.reel-big-play');
  const REEL_DURATION = 20;
  const reelScenes = [
    { project: 'dust', title: 'СМЕЛЫЕ ИСТОРИИ', caption: 'ДИНАМИЧНЫЙ МОНТАЖ' },
    { project: 'midnight', title: 'ТОЧНЫЙ РИТМ', caption: 'МУЗЫКА · ДЫХАНИЕ · ПАУЗА' },
    { project: 'west', title: 'ЖИВЫЕ МАРШРУТЫ', caption: 'ДРАМАТУРГИЯ · ЗВУК · ЦВЕТ' },
    { project: 'rodeo', title: 'ДИКИЙ ВАЙБ', caption: 'МОУШН · VFX · ФИНИШИНГ' }
  ];
  let reelTime = 0;
  let reelPlaying = false;
  let reelSceneIndex = -1;
  let reelLastTimestamp = 0;
  let reelRaf = 0;

  reelScenes.forEach((scene, index) => {
    const source = $(`.project-open[data-project="${scene.project}"] .project-media > svg`);
    if (!source || !reelFrames) return;
    const frame = document.createElement('div');
    const poster = source.cloneNode(true);
    frame.className = 'reel-frame';
    frame.dataset.scene = String(index);
    poster.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    poster.removeAttribute('aria-hidden');
    frame.append(poster);
    reelFrames.append(frame);
    scene.frame = frame;
  });

  function renderReel() {
    if (!reelDialog) return;
    const index = Math.min(reelScenes.length - 1, Math.floor(reelTime / 5));
    const scene = reelScenes[index];
    if (!scene) return;
    if (index !== reelSceneIndex) {
      reelScenes.forEach((item, itemIndex) => item.frame?.classList.toggle('active', itemIndex === index));
      reelSceneIndex = index;
      $('.reel-chapter', reelDialog).textContent = `${pad(index + 1)} / ${pad(reelScenes.length)}`;
      $('#reel-title').textContent = scene.title;
      $('.reel-caption', reelDialog).textContent = scene.caption;
      if (!reduceMotion && typeof reelOverlay?.animate === 'function') {
        reelOverlay.animate([
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 450, easing: 'ease-out' });
      }
    }
    const activePoster = scene.frame?.querySelector('svg');
    if (activePoster && !reduceMotion) activePoster.style.animationDelay = `${-(reelTime - index * 5)}s`;
    if (reelProgress) {
      reelProgress.value = String(reelTime);
      reelProgress.style.setProperty('--progress', `${reelTime / REEL_DURATION * 100}%`);
      reelProgress.setAttribute('aria-valuetext', `${reelTime.toFixed(1)} секунды из ${REEL_DURATION}`);
    }
    if (reelCurrent) reelCurrent.textContent = `00:${pad(Math.floor(reelTime))}`;
  }

  function setReelTime(value) {
    reelTime = clamp(Number(value) || 0, 0, REEL_DURATION);
    renderReel();
  }

  function setReelPlaying(playing) {
    if (!reelDialog) return;
    if (playing && reelTime >= REEL_DURATION) setReelTime(0);
    reelPlaying = Boolean(playing && reelDialog.open);
    cancelAnimationFrame(reelRaf);
    reelRaf = 0;
    reelLastTimestamp = 0;
    reelDialog.classList.toggle('paused', !reelPlaying);
    reelDialog.classList.toggle('is-finished', reelTime >= REEL_DURATION);
    reelScreen?.classList.toggle('is-playing', reelPlaying);
    if (reelPlay) {
      reelPlay.innerHTML = icon(reelPlaying ? 'pause' : 'play');
      reelPlay.setAttribute('aria-label', reelPlaying ? 'Пауза' : 'Продолжить шоурил');
    }
    if (reelBigPlay) reelBigPlay.setAttribute('aria-label', reelTime >= REEL_DURATION ? 'Смотреть шоурил ещё раз' : 'Запустить шоурил');
    if (reelPlaying) reelRaf = requestAnimationFrame(tickReel);
  }

  function tickReel(timestamp) {
    if (!reelPlaying || !reelDialog?.open) return;
    if (reelLastTimestamp) {
      const elapsed = Math.min((timestamp - reelLastTimestamp) / 1000, 0.1);
      setReelTime(reelTime + elapsed);
    }
    reelLastTimestamp = timestamp;
    if (reelTime >= REEL_DURATION) {
      setReelPlaying(false);
      return;
    }
    reelRaf = requestAnimationFrame(tickReel);
  }

  $$('.open-reel').forEach((button) => button.addEventListener('click', () => {
    if (!reelDialog) return;
    showDialog(reelDialog);
    reelSceneIndex = -1;
    setReelTime(0);
    setReelPlaying(!reduceMotion);
  }));
  reelPlay?.addEventListener('click', () => setReelPlaying(!reelPlaying));
  reelBigPlay?.addEventListener('click', () => setReelPlaying(true));
  $('.reel-restart')?.addEventListener('click', () => {
    setReelTime(0);
    setReelPlaying(true);
  });
  reelProgress?.addEventListener('input', () => {
    setReelPlaying(false);
    setReelTime(reelProgress.value);
  });
  reelDialog?.addEventListener('close', () => setReelPlaying(false));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setReelPlaying(false);
  });
  reduceMotionQuery.addEventListener('change', () => {
    if (reduceMotion) setReelPlaying(false);
    renderReel();
  });
  renderReel();
  setReelPlaying(false);


  /* FILTERS */
  const filterButtons = $$('.filter');
  const projectItems = $$('.project');
  const projectGrid = $('.project-grid');
  const filterEmpty = $('.filter-empty');
  const filterStatus = document.createElement('p');
  filterStatus.className = 'sr-only';
  filterStatus.setAttribute('aria-live', 'polite');
  $('.filter-bar')?.append(filterStatus);

  function applyFilter(filter) {
    let visibleCount = 0;
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    projectGrid?.classList.toggle('is-filtered', filter !== 'all');

    projectItems.forEach((item, index) => {
      const visible = filter === 'all' || item.dataset.category === filter;
      item.hidden = !visible;
      if (!visible) return;
      visibleCount += 1;
      item.classList.add('visible');
      if (!reduceMotion && typeof item.animate === 'function') {
        item.animate([
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 360, delay: index * 35, easing: 'ease-out' });
      }
    });
    if (filterEmpty) filterEmpty.hidden = visibleCount > 0;
    filterStatus.textContent = `Показано проектов: ${visibleCount}`;
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all'));
  });

  /* TESTIMONIALS */
  const quoteStage = $('.quote-stage');
  const quoteLiveRegion = $('.quote-slides');
  const quoteSlideItems = $$('.quote-slide');
  const quoteDots = $$('.quote-dots button');
  const quoteCount = $('.quote-count');
  let quoteIndex = 0;
  let quoteTimer = 0;
  let quoteVisible = true;
  let quoteSuspended = false;
  let quoteTouchStart = null;

  function stopQuoteTimer() {
    clearTimeout(quoteTimer);
    quoteTimer = 0;
  }

  function scheduleQuoteTimer() {
    stopQuoteTimer();
    if (reduceMotion || quoteSuspended || quoteVisible === false || document.hidden || quoteSlideItems.length < 2) return;
    quoteTimer = window.setTimeout(() => {
      showQuote(quoteIndex + 1, false);
    }, 7000);
  }

  function showQuote(nextIndex, userInitiated = true) {
    if (!quoteSlideItems.length) return;
    quoteIndex = (nextIndex + quoteSlideItems.length) % quoteSlideItems.length;
    if (quoteLiveRegion) quoteLiveRegion.setAttribute('aria-live', userInitiated ? 'polite' : 'off');
    quoteSlideItems.forEach((slide, index) => {
      const active = index === quoteIndex;
      slide.hidden = !active;
      slide.classList.toggle('active', active);
      slide.classList.remove('is-entering');
      if (active && userInitiated && !reduceMotion) {
        requestAnimationFrame(() => slide.classList.add('is-entering'));
      }
    });
    quoteDots.forEach((dot, index) => {
      const active = index === quoteIndex;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-pressed', String(active));
    });
    if (quoteCount) quoteCount.textContent = `${pad(quoteIndex + 1)} / ${pad(quoteSlideItems.length)}`;
    scheduleQuoteTimer();
  }

  if (quoteStage) {
    quoteStage.tabIndex = 0;
    quoteStage.setAttribute('role', 'group');
    quoteStage.setAttribute('aria-roledescription', 'карусель');
    quoteStage.setAttribute('aria-label', 'Отзывы клиентов. Используйте стрелки влево и вправо.');
    quoteStage.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        showQuote(quoteIndex + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    quoteStage.addEventListener('pointerenter', () => {
      quoteSuspended = true;
      stopQuoteTimer();
    });
    quoteStage.addEventListener('pointerleave', () => {
      quoteSuspended = false;
      scheduleQuoteTimer();
    });
    quoteStage.addEventListener('focusin', () => {
      quoteSuspended = true;
      stopQuoteTimer();
    });
    quoteStage.addEventListener('focusout', (event) => {
      if (quoteStage.contains(event.relatedTarget)) return;
      quoteSuspended = false;
      scheduleQuoteTimer();
    });
    quoteStage.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse') quoteTouchStart = event.clientX;
    });
    quoteStage.addEventListener('pointerup', (event) => {
      if (quoteTouchStart === null) return;
      const distance = event.clientX - quoteTouchStart;
      quoteTouchStart = null;
      if (Math.abs(distance) > 45) showQuote(quoteIndex + (distance < 0 ? 1 : -1));
    });
    quoteStage.addEventListener('pointercancel', () => { quoteTouchStart = null; });
  }

  $('.quote-prev')?.addEventListener('click', () => showQuote(quoteIndex - 1));
  $('.quote-next')?.addEventListener('click', () => showQuote(quoteIndex + 1));
  quoteDots.forEach((dot) => dot.addEventListener('click', () => showQuote(Number(dot.dataset.slide))));
  document.addEventListener('visibilitychange', scheduleQuoteTimer);
  reduceMotionQuery.addEventListener('change', scheduleQuoteTimer);
  if ('IntersectionObserver' in window && quoteStage) {
    const quoteObserver = new IntersectionObserver(([entry]) => {
      quoteVisible = entry.isIntersecting;
      scheduleQuoteTimer();
    }, { threshold: 0.2 });
    quoteObserver.observe(quoteStage);
  }
  showQuote(0, false);


  /* BRIEF AND CLIPBOARD */
  const CONTACT_EMAIL = 'howdy@wildcut.studio';
  const briefForm = $('#brief-form');
  const briefResult = $('#brief-result');
  const briefPreview = $('#brief-preview');
  const emailBrief = $('.email-brief');
  const toast = $('.toast');
  let briefText = '';
  let toastTimer = 0;

  function showToast(message, isError = false) {
    if (!toast) return;
    clearTimeout(toastTimer);
    $('span', toast).textContent = message;
    $('use', toast)?.setAttribute('href', isError ? '#icon-close' : '#icon-check');
    toast.classList.toggle('is-error', isError);
    toast.hidden = false;
    if (!reduceMotion && typeof toast.animate === 'function') {
      toast.animate([
        { opacity: 0, transform: 'translate(-50%, 10px)' },
        { opacity: 1, transform: 'translate(-50%, 0)' }
      ], { duration: 220, easing: 'ease-out' });
    }
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function legacyCopy(text) {
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.setAttribute('aria-hidden', 'true');
    Object.assign(field.style, { position: 'fixed', left: '-9999px', top: '0', opacity: '0' });
    document.body.append(field);
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    field.remove();
    return copied;
  }

  async function copyText(text, successMessage) {
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (_) { /* Use the legacy path below. */ }
    }
    if (!copied) copied = legacyCopy(text);
    showToast(copied ? successMessage : 'Не удалось скопировать. Выделите текст вручную.', !copied);
    return copied;
  }

  $('.copy-email')?.addEventListener('click', () => copyText(CONTACT_EMAIL, 'Почта скопирована'));
  $('.copy-brief')?.addEventListener('click', () => {
    if (briefText) copyText(briefText, 'Бриф скопирован');
  });

  function goToBrief(service, message = '') {
    if (!briefForm) return;
    closeMenu(true);
    const projectField = briefForm.elements.namedItem('project');
    const messageField = briefForm.elements.namedItem('message');
    if (projectField && $$('option', projectField).some((option) => option.value === service)) {
      projectField.value = service;
    }
    if (messageField && message) messageField.value = message;
    if (briefResult) briefResult.hidden = true;
    briefText = '';
    briefForm.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    briefForm.classList.remove('is-prefilled');
    requestAnimationFrame(() => briefForm.classList.add('is-prefilled'));
    window.setTimeout(() => projectField?.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
  }

  $$('.service-select').forEach((button) => {
    button.addEventListener('click', () => {
      const service = button.dataset.service || 'Другое / пока не знаю';
      goToBrief(service, `Интересует формат «${service}». Хочу обсудить задачу, сроки и стоимость.`);
    });
  });

  function invalidateBrief() {
    briefText = '';
    if (briefResult) briefResult.hidden = true;
  }

  briefForm?.addEventListener('input', invalidateBrief);
  briefForm?.addEventListener('change', invalidateBrief);
  briefForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!briefForm.checkValidity()) {
      briefForm.reportValidity();
      return;
    }

    const data = Object.fromEntries(new FormData(briefForm).entries());
    const name = String(data.name).trim();
    const contact = String(data.contact).trim();
    const project = String(data.project).trim();
    const budget = String(data.budget).trim();
    const message = String(data.message).trim();
    briefText = [
      'Здравствуйте, Алекс!',
      '',
      `Меня зовут ${name}.`,
      `Контакт для связи: ${contact}`,
      `Формат проекта: ${project}`,
      `Ориентир по бюджету: ${budget}`,
      '',
      'О задаче:',
      message,
      '',
      '— Бриф подготовлен на сайте WILD CUT'
    ].join('\n');

    if (briefPreview) briefPreview.textContent = briefText;
    if (emailBrief) {
      const subject = `Новый проект: ${project} — ${name}`;
      emailBrief.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(briefText)}`;
    }
    if (briefResult) {
      briefResult.hidden = false;
      requestAnimationFrame(() => briefResult.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' }));
    }
    showToast('Бриф готов — проверьте текст перед отправкой');
  });

  /* SMALL DETAILS */
  const currentYear = $('#current-year');
  if (currentYear) currentYear.textContent = String(new Date().getFullYear());

  const moscowTime = $('#moscow-time');
  let moscowFormatter = null;
  try {
    moscowFormatter = new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', hour12: false
    });
  } catch (_) { /* A UTC+3 fallback is used below. */ }

  function updateMoscowTime() {
    if (!moscowTime) return;
    const now = new Date();
    const value = moscowFormatter
      ? moscowFormatter.format(now)
      : new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(11, 16);
    moscowTime.textContent = value;
    moscowTime.setAttribute('aria-label', `Московское время ${value}`);
  }

  updateMoscowTime();
  window.setInterval(updateMoscowTime, 30000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateMoscowTime();
  });

  const heroVisual = $('.hero-visual');
  const precisePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  function resetPosterTilt() {
    if (!heroVisual) return;
    heroVisual.classList.remove('is-tilting');
    heroVisual.style.setProperty('--tilt-x', '0deg');
    heroVisual.style.setProperty('--tilt-y', '0deg');
  }

  heroVisual?.addEventListener('pointerenter', () => {
    if (!reduceMotion && precisePointerQuery.matches) heroVisual.classList.add('is-tilting');
  });
  heroVisual?.addEventListener('pointermove', (event) => {
    if (reduceMotion || !precisePointerQuery.matches) return;
    const rect = heroVisual.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const y = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    heroVisual.style.setProperty('--tilt-x', `${(-y * 4).toFixed(2)}deg`);
    heroVisual.style.setProperty('--tilt-y', `${(x * 5).toFixed(2)}deg`);
  });
  heroVisual?.addEventListener('pointerleave', resetPosterTilt);
  precisePointerQuery.addEventListener('change', resetPosterTilt);
  reduceMotionQuery.addEventListener('change', resetPosterTilt);
})();
