(() => {
  'use strict';

  /* ============================================================
     ВАШИ РАБОТЫ — редактируйте только этот массив.
     src    — путь к видео (mp4/webm), например 'video/dust.mp4'
              или ссылка YouTube/Vimeo embed: 'https://www.youtube.com/embed/ID'
     poster — путь к обложке (jpg/png/webp), необязательно
     cat    — ad (реклама) | clip (клип) | story (история)
     Пока src пустой, на карточке показывается заглушка.
     ============================================================ */
  const CONTACT_EMAIL = 'howdy@wildcut.studio';
  const WORKS = [
    { title: 'ПЫЛЬ И НЕОН', cat: 'ad', type: 'Реклама', year: '2026', len: '00:45', size: 'wide', color: '#6b3322', src: '', poster: '', text: 'Здесь будет описание проекта: задача, ваша роль и результат.' },
    { title: 'ПОСЛЕ ПОЛУНОЧИ', cat: 'clip', type: 'Клип', year: '2025', len: '02:47', size: 'narrow', color: '#2f2a3a', src: '', poster: '', text: 'Здесь будет описание проекта: задача, ваша роль и результат.' },
    { title: 'НА ЗАПАД', cat: 'story', type: 'История', year: '2025', len: '04:12', size: 'narrow', color: '#35544f', src: '', poster: '', text: 'Здесь будет описание проекта: задача, ваша роль и результат.' },
    { title: 'ЧЁРНОЕ ЗОЛОТО', cat: 'ad', type: 'Реклама', year: '2026', len: '00:30', size: 'wide', color: '#4a2f22', src: '', poster: '', text: 'Здесь будет описание проекта: задача, ваша роль и результат.' }
  ];

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;

  requestAnimationFrame(() => root.classList.add('ready'));

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  let toastT = 0;
  function say(msg, err = false) {
    $('span', toast).textContent = msg;
    toast.classList.toggle('err', err);
    toast.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { toast.hidden = true; }, 2800);
  }

  /* ---------- Theme ---------- */
  const themeBtn = $('.theme-toggle');
  const metaTheme = $('meta[name="theme-color"]');
  function applyTheme(t, save) {
    const v = t === 'dark' ? 'dark' : 'light';
    root.dataset.theme = v;
    metaTheme?.setAttribute('content', v === 'dark' ? '#252620' : '#f1eadb');
    themeBtn?.setAttribute('aria-pressed', String(v === 'dark'));
    if (save) { try { localStorage.setItem('wildcut-theme', v); } catch (_) {} }
  }
  applyTheme(root.dataset.theme);
  themeBtn?.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

  /* ---------- Header, progress, parallax ---------- */
  const bar = $('.scroll-progress span');
  const barStar = $('.scroll-progress svg');
  const navLinks = $$('.nav a');
  const sections = ['works', 'about', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
  const layers = { sun: $('.l-sun'), far: $('.l-far'), mid: $('.l-mid'), near: $('.l-near') };
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = clamp(y / max, 0, 1);
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (barStar) { barStar.style.left = `${p * 100}%`; barStar.style.rotate = `${p * 1440}deg`; }
    const marker = y + innerHeight * 0.35;
    let cur = '';
    sections.forEach((s) => { if (s.offsetTop <= marker) cur = s.id; });
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${cur}`));
    if (!mq.matches && y < innerHeight * 1.2) {
      if (layers.sun) layers.sun.style.transform = `translateY(${y * 0.18}px)`;
      if (layers.far) layers.far.style.transform = `translateY(${y * 0.1}px)`;
      if (layers.mid) layers.mid.style.transform = `translateY(${y * 0.05}px)`;
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Reveal ---------- */
  function setupReveal() {
    const items = $$('.heading,.filters,.work,.duel-inner,.wanted-wrap,.about-copy,.contact-copy,.brief');
    items.forEach((i) => i.classList.add('reveal'));
    if (mq.matches || !('IntersectionObserver' in window)) { items.forEach((i) => i.classList.add('visible')); return; }
    const io = new IntersectionObserver((es, o) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); o.unobserve(e.target); }
    }), { threshold: 0.08, rootMargin: '0px 0px -30px' });
    items.forEach((i) => io.observe(i));
  }

  /* ---------- Stat counters ---------- */
  $$('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count), suf = el.dataset.suffix || '';
    if (mq.matches) { el.textContent = end + suf; return; }
    const t0 = performance.now() + 300, dur = 1400;
    const step = (t) => {
      const k = clamp((t - t0) / dur, 0, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  /* ---------- Clock / year ---------- */
  const msk = $('#msk');
  function tick() {
    if (!msk) return;
    try {
      msk.textContent = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
    } catch (_) {
      msk.textContent = new Date(Date.now() + 10800000).toISOString().slice(11, 16);
    }
  }
  tick(); setInterval(tick, 30000);
  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ============================================================
     СТОЛ МОНТАЖА: нож режет клипы, «двигать» переставляет, линейка — перемотка
     ============================================================ */
  const deck = $('#deck');
  const tracksEl = $('#tracks');
  const ruler = $('#ruler');
  const playhead = $('#playhead');
  const razorLine = $('#razor-line');
  const timecode = $('#timecode');
  const cutsEl = $('#cuts');
  const TOTAL = 30; // секунд на линейке

  const INITIAL = [
    [{ l: 0, w: 38, c: 'rust', t: 'ПОГОНЯ' }, { l: 38, w: 26, c: 'gold', t: 'ПУСТЫНЯ' }, { l: 64, w: 36, c: 'sage', t: 'ФИНАЛ' }],
    [{ l: 6, w: 30, c: 'sky', t: 'НЕБО' }, { l: 40, w: 28, c: 'wine', t: 'ТИТРЫ' }],
    [{ l: 0, w: 100, c: 'gold', t: '♪ САУНДТРЕК', wave: true }]
  ];
  let cuts = 0, tool = 'razor', phPos = 24;

  function makeClip(d) {
    const el = document.createElement('div');
    el.className = `clip c-${d.c}${d.wave ? ' wave' : ''}`;
    el.style.left = d.l + '%'; el.style.width = d.w + '%';
    el.dataset.title = d.t; el.textContent = d.t;
    return el;
  }
  function buildDeck() {
    $$('.track', tracksEl).forEach((t) => t.remove());
    INITIAL.forEach((row) => {
      const tr = document.createElement('div');
      tr.className = 'track';
      row.forEach((d) => tr.append(makeClip(d)));
      tracksEl.insertBefore(tr, razorLine);
    });
    cuts = 0; updateCuts();
  }
  function updateCuts() {
    cutsEl.textContent = `Резов: ${cuts}`;
    if (cuts === 10) say('10 резов! Вы почти монтажёр.');
  }
  function setPlayhead(pct) {
    phPos = clamp(pct, 0, 100);
    playhead.style.left = phPos + '%';
    const s = phPos / 100 * TOTAL;
    timecode.textContent = `00:${pad(Math.floor(s))}:${pad(Math.floor((s % 1) * 24))}`;
  }
  const pctOf = (clientX, el) => {
    const r = el.getBoundingClientRect();
    return clamp((clientX - r.left) / r.width * 100, 0, 100);
  };

  deck.querySelectorAll('.tool').forEach((b) => b.addEventListener('click', () => {
    tool = b.dataset.tool; deck.dataset.tool = tool;
    $$('.tool', deck).forEach((x) => { const a = x === b; x.classList.toggle('active', a); x.setAttribute('aria-pressed', String(a)); });
  }));
  $('#deck-reset').addEventListener('click', () => { buildDeck(); setPlayhead(24); });

  tracksEl.addEventListener('pointermove', (e) => {
    if (tool !== 'razor') return;
    const r = tracksEl.getBoundingClientRect();
    razorLine.style.left = (e.clientX - r.left) + 'px';
  });

  tracksEl.addEventListener('click', (e) => {
    if (tool !== 'razor') return;
    const clip = e.target.closest('.clip');
    if (!clip) return;
    const r = clip.getBoundingClientRect();
    const frac = (e.clientX - r.left) / r.width;
    if (frac < 0.1 || frac > 0.9) { say('Слишком близко к краю'); return; }
    const l = parseFloat(clip.style.left), w = parseFloat(clip.style.width);
    const w1 = w * frac, w2 = w - w1;
    clip.style.width = w1 + '%';
    const b = clip.cloneNode(false);
    b.className = clip.className; b.textContent = clip.dataset.title; b.dataset.title = clip.dataset.title;
    b.style.left = (l + w1) + '%'; b.style.width = w2 + '%';
    clip.after(b);
    [clip, b].forEach((c) => { c.classList.add('cut-flash'); setTimeout(() => c.classList.remove('cut-flash'), 400); });
    cuts += 1; updateCuts();
  });

  // перемещение клипов
  let drag = null;
  tracksEl.addEventListener('pointerdown', (e) => {
    if (tool !== 'move') return;
    const clip = e.target.closest('.clip');
    if (!clip) return;
    const track = clip.parentElement;
    const tr = track.getBoundingClientRect();
    drag = { clip, track, startX: e.clientX, startL: parseFloat(clip.style.left), w: parseFloat(clip.style.width), width: tr.width };
    clip.classList.add('dragging');
    clip.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  tracksEl.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / drag.width * 100;
    drag.clip.style.left = clamp(drag.startL + dx, 0, 100 - drag.w) + '%';
  });
  const endDrag = () => { if (drag) { drag.clip.classList.remove('dragging'); drag = null; } };
  tracksEl.addEventListener('pointerup', endDrag);
  tracksEl.addEventListener('pointercancel', endDrag);

  // перемотка
  let scrub = false;
  ruler.addEventListener('pointerdown', (e) => { scrub = true; ruler.setPointerCapture(e.pointerId); setPlayhead(pctOf(e.clientX, ruler)); });
  ruler.addEventListener('pointermove', (e) => { if (scrub) setPlayhead(pctOf(e.clientX, ruler)); });
  ruler.addEventListener('pointerup', () => { scrub = false; });
  ruler.addEventListener('pointercancel', () => { scrub = false; });
  ruler.tabIndex = 0;
  ruler.setAttribute('role', 'slider');
  ruler.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { setPlayhead(phPos - 2); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setPlayhead(phPos + 2); e.preventDefault(); }
  });

  buildDeck(); setPlayhead(24);

  /* ============================================================
     РАБОТЫ: сетка, фильтр, плеер
     ============================================================ */
  const grid = $('#work-grid');
  const empty = $('#empty');
  const dlg = $('#work-dialog');
  const stage = $('#wd-stage');

  function mediaFor(w) {
    if (w.poster) return `<img src="${w.poster}" alt="" loading="lazy">`;
    if (w.src && /\.(mp4|webm|mov)(\?|$)/i.test(w.src)) return `<video src="${w.src}#t=0.5" muted playsinline preload="metadata"></video>`;
    return `<div class="slot" style="--slot:${w.color}"><div class="slot-inner">${icon('star')}<b>${w.title}</b><small>${w.src ? 'нажми, чтобы смотреть' : 'здесь будет ваша работа'}</small></div></div>`;
  }
  function renderWorks() {
    grid.innerHTML = WORKS.map((w, i) => `
      <article class="work ${w.size || ''}" data-cat="${w.cat}">
        <button type="button" class="work-open" data-i="${i}" aria-label="Открыть: ${w.title}">
          <div class="work-media"><span class="work-no">WC—${pad(i + 1, 3)}</span>${mediaFor(w)}<span class="work-play">${icon('play')}</span></div>
          <div class="work-info"><div><h3>${w.title}</h3><p>${w.type}</p></div><span>${w.len} / ${w.year}</span></div>
        </button>
      </article>`).join('');
  }
  renderWorks();

  // 3D-наклон карточек на мыши
  grid.addEventListener('pointermove', (e) => {
    if (mq.matches || e.pointerType !== 'mouse') return;
    const m = e.target.closest('.work-media');
    if (!m) return;
    const r = m.getBoundingClientRect();
    m.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
    m.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 6 + 'deg');
  });
  grid.addEventListener('pointerout', (e) => {
    const m = e.target.closest?.('.work-media');
    if (m) { m.style.setProperty('--rx', '0deg'); m.style.setProperty('--ry', '0deg'); }
  });

  const filters = $$('.filter');
  filters.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter; let n = 0;
    filters.forEach((x) => { const a = x === b; x.classList.toggle('active', a); x.setAttribute('aria-pressed', String(a)); });
    $$('.work', grid).forEach((w) => {
      const show = f === 'all' || w.dataset.cat === f;
      w.hidden = !show; if (show) { n++; w.classList.add('visible'); }
    });
    empty.hidden = n > 0;
  }));

  function openWork(i) {
    const w = WORKS[i]; if (!w) return;
    let html;
    if (!w.src) {
      html = `<div class="slot" style="--slot:${w.color}"><div class="slot-inner">${icon('star')}<b>${w.title}</b><small>видео пока не добавлено</small></div></div>`;
    } else if (/youtube\.com\/embed|player\.vimeo\.com|rutube\.ru\/play\/embed/i.test(w.src)) {
      html = `<iframe src="${w.src}" title="${w.title}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      html = `<video src="${w.src}" ${w.poster ? `poster="${w.poster}"` : ''} controls autoplay playsinline></video>`;
    }
    stage.innerHTML = html;
    $('#wd-meta').textContent = `WC—${pad(i + 1, 3)} · ${w.type} · ${w.year}`;
    $('#wd-title').textContent = w.title;
    $('#wd-text').textContent = w.text || '';
    dlg.showModal(); document.body.classList.add('lock');
  }
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.work-open'); if (b) openWork(Number(b.dataset.i));
  });
  dlg.addEventListener('close', () => { stage.innerHTML = ''; document.body.classList.remove('lock'); });
  $('.dlg-close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });

  /* ============================================================
     ДУЭЛЬ НА ТАЙМКОДЕ
     ============================================================ */
  const pad2 = $('#duel-pad'), dTitle = $('#duel-title'), dSub = $('#duel-sub'), dBest = $('#duel-best');
  let dTimer = 0, dStart = 0, best = null;
  try { const s = Number(localStorage.getItem('wildcut-duel')); if (s > 0) best = s; } catch (_) {}
  if (best) dBest.textContent = `${best} мс`;

  function setDuel(state, title, sub) { pad2.dataset.state = state; dTitle.textContent = title; dSub.textContent = sub; }
  function verdict(ms) {
    if (ms < 200) return 'Быстрее Билли Кида!';
    if (ms < 300) return 'Рука твёрдая.';
    if (ms < 450) return 'Неплохо для монтажёра.';
    return 'Кофе ещё не подействовал?';
  }
  pad2.addEventListener('click', () => {
    const s = pad2.dataset.state;
    if (s === 'idle' || s === 'result' || s === 'early') {
      setDuel('wait', 'ЖДИ…', 'не торопись');
      dTimer = setTimeout(() => { dStart = performance.now(); setDuel('go', 'ПЛИ!', 'жми сейчас!'); }, 1200 + Math.random() * 2800);
    } else if (s === 'wait') {
      clearTimeout(dTimer);
      setDuel('early', 'РАНОВАТО!', 'нажми, чтобы повторить');
    } else if (s === 'go') {
      const ms = Math.round(performance.now() - dStart);
      let note = '';
      if (!best || ms < best) { best = ms; dBest.textContent = `${ms} мс`; note = ' · новый рекорд'; try { localStorage.setItem('wildcut-duel', String(ms)); } catch (_) {} }
      setDuel('result', `${ms} МС`, verdict(ms) + note + ' · ещё раз?');
    }
  });

  /* ============================================================
     WANTED: качается на гвозде
     ============================================================ */
  const wanted = $('#wanted');
  wanted.addEventListener('click', () => {
    wanted.classList.remove('swing'); void wanted.offsetWidth; wanted.classList.add('swing');
  });
  wanted.addEventListener('animationend', () => wanted.classList.remove('swing'));

  /* ============================================================
     РЕЖИМ СТРЕЛЬБЫ: клик оставляет пулевое отверстие
     ============================================================ */
  const shootBtn = $('#shoot-toggle');
  const holes = $('#holes');
  let shoot = false, ac = null;
  function bang() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const len = ac.sampleRate * 0.18, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 1800; g.gain.value = 0.35;
      src.buffer = buf; src.connect(f).connect(g).connect(ac.destination); src.start();
    } catch (_) { /* звук необязателен */ }
  }
  shootBtn.addEventListener('click', () => {
    shoot = !shoot;
    shootBtn.setAttribute('aria-pressed', String(shoot));
    document.body.classList.toggle('shoot-mode', shoot);
    if (shoot) say('Режим стрельбы включён. Клик — выстрел. Всё ещё можно жать кнопки.');
    else holes.replaceChildren();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!shoot || e.target.closest('.shoot-toggle')) return;
    const h = document.createElement('i');
    h.className = 'hole';
    h.style.left = e.clientX + 'px'; h.style.top = e.clientY + 'px';
    holes.append(h);
    if (holes.children.length > 40) holes.firstChild.remove();
    bang();
  }, true);

  /* ============================================================
     Перекати-поле: катится по экрану, когда вы возвращаетесь на вкладку
     и по клику на коня в верхней полосе
     ============================================================ */
  const tumble = $('#tumble');
  function rollTumble() {
    if (mq.matches || !tumble || tumble.classList.contains('roll')) return;
    tumble.classList.add('roll');
    setTimeout(() => tumble.classList.remove('roll'), 7200);
  }
  setTimeout(rollTumble, 6000);
  $('.strip')?.addEventListener('click', rollTumble);
  let lastRoll = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - lastRoll) > 2200) { lastRoll = y; rollTumble(); }
  }, { passive: true });

  /* ============================================================
     КОНТАКТЫ
     ============================================================ */
  async function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    }
    const f = document.createElement('textarea');
    f.value = text; f.readOnly = true;
    Object.assign(f.style, { position: 'fixed', left: '-9999px', opacity: '0' });
    document.body.append(f); f.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
    f.remove(); return ok;
  }
  const mailLink = $('#mail-link');
  if (mailLink) { mailLink.textContent = CONTACT_EMAIL; mailLink.href = `mailto:${CONTACT_EMAIL}`; }
  $('#copy-mail')?.addEventListener('click', async () => {
    say(await copy(CONTACT_EMAIL) ? 'Почта скопирована' : 'Не удалось скопировать', false);
  });

  const form = $('#brief'), formErr = $('#form-error');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim(), contact = f.contact.value.trim(), msg = f.message.value.trim();
    let bad = null;
    [['name', 2], ['contact', 4], ['message', 10]].forEach(([k, min]) => {
      const el = f[k], ok = el.value.trim().length >= min;
      el.classList.toggle('invalid', !ok);
      if (!ok && !bad) bad = el;
    });
    if (bad) {
      formErr.textContent = 'Заполните все поля: имя, контакт и пару слов о задаче.';
      formErr.hidden = false; bad.focus(); return;
    }
    formErr.hidden = true;
    const body = `Здравствуйте, Алекс!\n\nМеня зовут ${name}.\nКонтакт: ${contact}\n\n${msg}`;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Новый проект — ' + name)}&body=${encodeURIComponent(body)}`;
    say('Открываю почтовую программу…');
  });
  form?.addEventListener('input', (e) => { e.target.classList?.remove('invalid'); formErr.hidden = true; });

  setupReveal();
})();
