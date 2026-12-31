/**
 * app.js
 * -----------------------------------------------------------------------
 * Small, dependency-free app logic. No framework/build step on purpose:
 * fewer bytes to download on a bad connection, and one less thing that
 * can break when this is finally offline. State lives in a plain object;
 * views are rendered by building strings and setting innerHTML from data
 * we control (CATEGORIES / UI_STRINGS from data.js) — nothing here ever
 * injects unsanitised external input.
 * -----------------------------------------------------------------------
 */

(function () {
  'use strict';

  // ---------------------------------------------------------------------
  // Safe storage: real localStorage when available (normal hosted use),
  // falls back to an in-memory object if storage is blocked or throws
  // (private browsing, sandboxed preview, storage full, etc.) so the app
  // never crashes over a preference save.
  // ---------------------------------------------------------------------
  const memoryStore = {};
  const storage = {
    get(key, fallback) {
      try {
        const v = window.localStorage.getItem(key);
        return v === null ? fallback : v;
      } catch (e) {
        return key in memoryStore ? memoryStore[key] : fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (e) {
        memoryStore[key] = value;
      }
    }
  };

  // ---------------------------------------------------------------------
  // App state
  // ---------------------------------------------------------------------
  const SCALE_STEPS = [1, 1.15, 1.3];

  // A stored language is only honoured if it still exists in UI_STRINGS, and a
  // stored scale is clamped — otherwise a stale value (or a hand-edited
  // localStorage) leaves every lookup falling through, or sets --scale to
  // "undefined" and silently kills all font sizing.
  const storedLang = storage.get('fr_lang', 'en');
  const storedScale = parseInt(storage.get('fr_scale', '0'), 10) || 0;

  const state = {
    lang: Object.prototype.hasOwnProperty.call(UI_STRINGS, storedLang) ? storedLang : 'en',
    scaleStep: Math.min(SCALE_STEPS.length - 1, Math.max(0, storedScale)),
    view: 'home',
    categoryId: null,
    speaking: false
  };

  function t(field) {
    // field is an object keyed by lang, e.g. { en: '...' }
    if (!field) return '';
    return field[state.lang] || field.en || '';
  }

  function ui(key) {
    const dict = UI_STRINGS[state.lang] || UI_STRINGS.en;
    return dict[key] || UI_STRINGS.en[key] || '';
  }

  // Everything below is interpolated into innerHTML. Content lives in data.js
  // today, so this is belt-and-braces — but the documented way to grow this app
  // is for someone else to edit that file, and this is the line that stops a
  // stray "<" in a translation from becoming markup.
  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/[&<>"']/g, function (c) { return HTML_ESCAPES[c]; });
  }

  // "2026-12-28" reads as 28 Dec 2026, in the reader's own locale.
  function formatDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return isNaN(d) ? iso : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Speech and scroll animations have to honour the same preference the
  // stylesheet does, or the "no motion" promise only ever covers CSS.
  const reducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  // speechSynthesis needs a full BCP-47 tag. A bare "hi" falls back to the
  // default voice and reads the text in the wrong language entirely.
  const SPEECH_LANG = {
    en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN', mr: 'mr-IN', gu: 'gu-IN',
    ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN', pa: 'pa-IN',
    or: 'or-IN', as: 'as-IN', ur: 'ur-IN', ne: 'ne-NP'
  };

  // ---------------------------------------------------------------------
  // Hand-authored icon set — plain SVG path data, no icon font/library.
  // Every icon shares a 24x24 viewBox / stroke style so they drop in
  // uniformly wherever ICON() is used.
  // ---------------------------------------------------------------------
  const ICON_PATHS = {
    cross: '<path d="M12 4v16M4 12h16"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    heartPulse: '<path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z"/><polyline points="6 12 9 12 10.5 9 13 15 14.5 12 18 12"/>',
    blocked: '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    flame: '<path d="M12 2c1.2 3.2-2.1 4.4-2.1 7.4a4.1 4.1 0 0 0 8.2 0c0-1.1-.4-2-1-2.9 2 1.1 3.4 3.2 3.4 6.1a6.5 6.5 0 1 1-13 0c0-4.6 2.6-6.8 4.5-10.6z"/>',
    bone: '<rect x="3" y="10" width="4.5" height="4.5" rx="2.25"/><rect x="16.5" y="10" width="4.5" height="4.5" rx="2.25"/><line x1="7.5" y1="12.25" x2="16.5" y2="12.25" stroke-width="3"/>',
    snake: '<path d="M2 13c2-4.5 4.5 4.5 6.5 0s4.5-4.5 6.5 0 4.5 4.5 6.5 0"/><circle cx="21.2" cy="13" r="1.1" fill="currentColor" stroke="none"/>',
    bug: '<path d="M8 2l1.9 1.9M16 2l-1.9 1.9M9 7.1V6a3 3 0 1 1 6 0v1.1M12 20c-3.3 0-6-2.7-6-6v-3a6 6 0 0 1 12 0v3c0 3.3-2.7 6-6 6z"/><path d="M12 20v-9M6.5 9C4.6 8.8 3 7.1 3 5M6 13H2M6.5 15c-1.9.2-3.5 1.9-3.5 4M17.5 9c1.9-.2 3.5-1.9 3.5-4M18 13h4M17.5 15c1.9.2 3.5 1.9 3.5 4"/>',
    alertTriangle: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    waves: '<path d="M2 7.5c1.5-2 3.5-2 5 0s3.5 2 5 0 3.5-2 5 0 3.5 2 5 0"/><path d="M2 13.5c1.5-2 3.5-2 5 0s3.5 2 5 0 3.5-2 5 0 3.5 2 5 0"/><path d="M2 19.5c1.5-2 3.5-2 5 0s3.5 2 5 0 3.5-2 5 0 3.5 2 5 0"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    brain: '<path d="M9.5 3A3.5 3.5 0 0 0 6 6.5c0 .5.1 1 .3 1.4A3.5 3.5 0 0 0 4 11a3.5 3.5 0 0 0 1.6 2.9A3.5 3.5 0 0 0 9 19.5a3 3 0 0 0 2.5-1.3V4.3A3 3 0 0 0 9.5 3z"/><path d="M14.5 3A3.5 3.5 0 0 1 18 6.5c0 .5-.1 1-.3 1.4A3.5 3.5 0 0 1 20 11a3.5 3.5 0 0 1-1.6 2.9A3.5 3.5 0 0 1 15 19.5a3 3 0 0 1-2.5-1.3V4.3A3 3 0 0 1 14.5 3z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    lungs: '<path d="M12 4v16"/><path d="M12 9c0-2.2-1.8-4-4-4s-4 1.8-4 4v5a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2V9"/><path d="M12 9c0-2.2 1.8-4 4-4s4 1.8 4 4v5a3 3 0 0 1-3 3h-1a2 2 0 0 1-2-2V9"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    head: '<circle cx="12" cy="8" r="5"/><path d="M3 21v-2a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v2"/>',
    spine: '<path d="M12 2v20"/><path d="M8 5h8M7 9h10M8 13h8M7 17h10M8 21h8"/>'
  };

  function ICON(name, extraClass) {
    const paths = ICON_PATHS[name] || '';
    return (
      '<svg class="' + (extraClass || '') + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths +
      '</svg>'
    );
  }

  // ---------------------------------------------------------------------
  // DOM refs
  // ---------------------------------------------------------------------
  const el = {
    hazardStrip: document.getElementById('hazard-strip'),
    main: document.getElementById('app-main'),
    scaleBtn: document.getElementById('scale-btn'),
    aboutBtn: document.getElementById('about-btn'),
    aboutModal: document.getElementById('about-modal'),
    aboutTitle: document.getElementById('about-title'),
    aboutClose: document.getElementById('about-close'),
    statusDot: document.getElementById('status-dot'),
    statusText: document.getElementById('status-text'),
    installBanner: document.getElementById('install-banner'),
    installText: document.getElementById('install-text'),
    installBtn: document.getElementById('install-btn'),
    installDismiss: document.getElementById('install-dismiss')
  };

  // ---------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------
  function renderHazardStrip() {
    const cat = state.view === 'detail' ? getCurrentCategory() : null;
    const critical = !!(cat && cat.critical);
    el.hazardStrip.classList.toggle('is-critical', critical);
    el.hazardStrip.innerHTML =
      '<span class="strip-label">' +
      (critical ? esc(ui('criticalBadge')) + ' — ' : '') +
      esc(ui('inAnEmergency')) + '</span>' +
      '<a class="call-btn" href="tel:' + esc(EMERGENCY_NUMBER) + '">' +
      ICON('phone') + '<span>' + esc(ui('callNow')) + '</span></a>';
  }

  function getCurrentCategory() {
    return CATEGORIES.find(function (c) { return c.id === state.categoryId; });
  }

  // Moving focus to the new screen's heading is what tells a screen-reader user
  // the view changed. Replacing a whole subtree inside an aria-live region is
  // not: it either announces everything at once or announces nothing.
  function focusHeading() {
    const heading = el.main.querySelector('h1');
    if (heading) heading.focus({ preventScroll: true });
  }

  function renderHome() {
    stopSpeaking();
    const cards = CATEGORIES.map(function (cat) {
      return (
        '<button class="symptom-card' + (cat.critical ? ' is-critical' : '') + '" data-nav="' + esc(cat.id) + '">' +
        '<span class="icon-wrap">' + ICON(cat.icon) + '</span>' +
        (cat.critical ? '<span class="critical-tag">' + esc(ui('criticalBadge')) + '</span>' : '') +
        '<span class="card-label">' + esc(t(cat.label)) + '</span>' +
        '<span class="card-sub">' + esc(t(cat.subtitle)) + '</span>' +
        '</button>'
      );
    }).join('');

    el.main.innerHTML =
      '<h1 class="home-heading" tabindex="-1">' + esc(ui('homeHeading')) + '</h1>' +
      '<p class="home-tagline">' + esc(ui('tagline')) + '</p>' +
      '<p class="home-disclaimer">' + esc(ui('homeDisclaimer')) + '</p>' +
      '<div class="symptom-grid">' + cards + '</div>';

    el.main.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        navigateTo(btn.getAttribute('data-nav'));
      });
    });

    document.title = ui('appName');
    focusHeading();
  }

  function renderDetail(cat) {
    const signs = t(cat.signs).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    const steps = t(cat.steps).map(function (s, i) {
      return (
        '<li class="step-item" data-step="' + i + '">' +
        '<span class="step-num">' + (i + 1) + '</span>' +
        '<span class="step-text">' + esc(s) + '</span>' +
        '</li>'
      );
    }).join('');
    const doNots = t(cat.doNot).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    const extraData = cat.extra ? (cat.extra[state.lang] || cat.extra.en) : null;
    const extra = extraData ?
      '<section class="block extra-box">' +
      '<h2 class="block-heading">' + esc(extraData.heading) + '</h2>' +
      '<p>' + esc(extraData.text) + '</p>' +
      '</section>' : '';

    el.main.innerHTML =
      '<button class="back-btn" id="back-btn" type="button">' + ICON('chevronLeft') + '<span>' + esc(ui('back')) + '</span></button>' +
      '<header class="detail-header">' +
      (cat.critical ? '<span class="critical-tag">' + esc(ui('criticalBadge')) + '</span>' : '') +
      '<h1 class="detail-title" tabindex="-1">' + esc(t(cat.label)) + '</h1>' +
      '<p class="detail-sub">' + esc(t(cat.subtitle)) + '</p>' +
      '</header>' +
      '<div class="action-row">' +
      '<a class="btn btn-call" href="tel:' + esc(EMERGENCY_NUMBER) + '">' + ICON('phone') + '<span>' + esc(ui('callNow')) + '</span></a>' +
      '<button class="btn btn-voice" id="voice-btn" type="button">' + ICON('volume') + '<span>' + esc(ui('readAloud')) + '</span></button>' +
      '</div>' +
      '<section class="block">' +
      '<h2 class="block-heading">' + esc(ui('signsHeading')) + '</h2>' +
      '<ul class="signs-list">' + signs + '</ul>' +
      '</section>' +
      '<section class="block">' +
      '<h2 class="block-heading">' + esc(ui('stepsHeading')) + '</h2>' +
      '<ol class="steps-list">' + steps + '</ol>' +
      '</section>' +
      (extra ? extra : '') +
      '<section class="block donot-box">' +
      '<h2 class="block-heading">' + esc(ui('doNotHeading')) + '</h2>' +
      '<ul>' + doNots + '</ul>' +
      '</section>';

    document.getElementById('back-btn').addEventListener('click', function () {
      navigateHome();
    });
    document.getElementById('voice-btn').addEventListener('click', function () {
      toggleSpeak(cat);
    });

    document.title = t(cat.label) + ' — ' + ui('appName');
    focusHeading();
  }

  function render() {
    renderHazardStrip();
    if (state.view === 'detail') {
      const cat = getCurrentCategory();
      if (cat) {
        renderDetail(cat);
      } else {
        navigateHome();
        return;
      }
    } else {
      renderHome();
    }
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------------
  // Routing (hash-based so the phone's own Back button/gesture works)
  // ---------------------------------------------------------------------
  function navigateTo(categoryId) {
    window.location.hash = '#/aid/' + categoryId;
  }
  function navigateHome() {
    window.location.hash = '#/';
  }
  function handleHashChange() {
    const hash = window.location.hash || '#/';
    const match = hash.match(/^#\/aid\/([a-z-]+)/i);
    if (match) {
      state.view = 'detail';
      state.categoryId = match[1];
    } else {
      state.view = 'home';
      state.categoryId = null;
    }
    render();
  }
  window.addEventListener('hashchange', handleHashChange);

  // ---------------------------------------------------------------------
  // Voice walkthrough (Web Speech API)
  // -----------------------------------------------------------------------
  // Deliberate design choice vs. "download voiceover audio files per
  // location": the browser's built-in speech synthesis needs no download
  // at all (zero extra bytes, works the instant the page itself is
  // cached), and it degrades gracefully — if a voice isn't available for
  // the current language, the browser falls back to a default installed
  // voice rather than the app going silent. The trade-off is that voice
  // *quality* and language coverage depend on what's installed on the
  // person's own phone, not on us. See README for the pre-recorded-audio
  // alternative and when it's worth the extra download size.
  // ---------------------------------------------------------------------
  let utteranceQueue = [];
  let queuePos = 0;

  function stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state.speaking = false;
    utteranceQueue = [];
    queuePos = 0;
    document.querySelectorAll('.step-item.is-speaking').forEach(function (n) {
      n.classList.remove('is-speaking');
    });
    const btn = document.getElementById('voice-btn');
    if (btn) {
      btn.classList.remove('is-active');
      btn.innerHTML = ICON('volume') + '<span>' + ui('readAloud') + '</span>';
    }
  }

  function speakQueueItem() {
    if (queuePos >= utteranceQueue.length) {
      stopSpeaking();
      return;
    }
    const item = utteranceQueue[queuePos];
    document.querySelectorAll('.step-item.is-speaking').forEach(function (n) {
      n.classList.remove('is-speaking');
    });
    if (item.stepIndex !== undefined) {
      const node = document.querySelector('.step-item[data-step="' + item.stepIndex + '"]');
      if (node) {
        node.classList.add('is-speaking');
        node.scrollIntoView({
          block: 'center',
          behavior: reducedMotion.matches ? 'auto' : 'smooth'
        });
      }
    }
    const utter = new SpeechSynthesisUtterance(item.text);
    utter.lang = SPEECH_LANG[state.lang] || 'en-IN';
    utter.rate = 0.95;
    utter.onend = function () {
      queuePos += 1;
      speakQueueItem();
    };
    utter.onerror = function () {
      queuePos += 1;
      speakQueueItem();
    };
    window.speechSynthesis.speak(utter);
  }

  function toggleSpeak(cat) {
    if (!('speechSynthesis' in window)) {
      alert('Voice read-aloud is not supported in this browser.');
      return;
    }
    if (state.speaking) {
      stopSpeaking();
      return;
    }
    utteranceQueue = [{ text: t(cat.label) }, { text: ui('signsHeading') }];
    t(cat.signs).forEach(function (s) { utteranceQueue.push({ text: s }); });
    utteranceQueue.push({ text: ui('stepsHeading') });
    t(cat.steps).forEach(function (s, i) {
      // Say the number out loud: hands-free, if you miss a sentence you have no
      // other way of knowing which step you are on.
      utteranceQueue.push({ text: ui('stepSpoken') + ' ' + (i + 1) + '. ' + s, stepIndex: i });
    });
    t(cat.doNot).forEach(function (s) { utteranceQueue.push({ text: ui('doNotHeading') + ': ' + s }); });
    queuePos = 0;
    state.speaking = true;
    const btn = document.getElementById('voice-btn');
    if (btn) {
      btn.classList.add('is-active');
      btn.innerHTML = ICON('stop') + '<span>' + ui('stopReading') + '</span>';
    }
    speakQueueItem();
  }

  // ---------------------------------------------------------------------
  // Text size control
  // ---------------------------------------------------------------------
  function applyScale() {
    document.documentElement.style.setProperty('--scale', SCALE_STEPS[state.scaleStep]);
    const pct = Math.round(SCALE_STEPS[state.scaleStep] * 100) + '%';
    el.scaleBtn.setAttribute('aria-pressed', state.scaleStep > 0 ? 'true' : 'false');
    // "Pressed / not pressed" never told anyone what size they are on.
    el.scaleBtn.setAttribute('aria-label', ui('textSize') + ': ' + pct);
    el.scaleBtn.title = ui('textSize') + ': ' + pct;
  }

  // The shell strings are hardcoded in index.html so the first paint is instant;
  // copy the active language over them at boot, or a second language reaches the
  // content and never reaches the chrome.
  function applyStaticStrings() {
    document.documentElement.lang = state.lang;
    el.hazardStrip.setAttribute('aria-label', ui('emergencyRegion'));
    el.installText.textContent = ui('installPrompt');
    el.installBtn.textContent = ui('installAction');
    el.installDismiss.textContent = ui('installDismiss');
    el.aboutTitle.textContent = ui('aboutTitle');
    el.aboutClose.textContent = ui('close');
    el.aboutBtn.setAttribute('aria-label', ui('footerAbout'));
    el.aboutBtn.title = ui('footerAbout');
  }
  el.scaleBtn.addEventListener('click', function () {
    state.scaleStep = (state.scaleStep + 1) % SCALE_STEPS.length;
    storage.set('fr_scale', String(state.scaleStep));
    applyScale();
  });

  // ---------------------------------------------------------------------
  // About / safety-note modal
  // ---------------------------------------------------------------------
  let lastFocused = null;

  // aria-modal="true" is a promise that nothing outside the dialog is
  // reachable. Inerting the siblings, trapping Tab, moving focus in on open and
  // back out on close is what makes that promise true.
  function setBackgroundInert(on) {
    const shell = document.querySelectorAll('.app-shell > *');
    Array.prototype.forEach.call(shell, function (node) {
      if (node === el.aboutModal) return;
      if (on) node.setAttribute('inert', ''); else node.removeAttribute('inert');
    });
  }

  function onModalKeydown(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeAbout(); return; }
    if (e.key !== 'Tab') return;
    const focusables = el.aboutModal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  function openAbout() {
    lastFocused = document.activeElement;
    const sources = CATEGORIES.map(function (cat) {
      return '<li><strong>' + esc(t(cat.label)) + '</strong> — ' + esc(cat.sources.join('; ')) + '</li>';
    }).join('');
    document.getElementById('about-body').innerHTML =
      '<p><strong>' + esc(ui('disclaimer')) + '</strong></p>' +
      '<p>' + esc(SAFETY_NOTE[state.lang] || SAFETY_NOTE.en) + '</p>' +
      '<h3 class="about-heading">' + esc(ui('sourcesHeading')) + '</h3>' +
      '<p class="about-meta">' + esc(CONTENT_META.guideline) + ' · v' + esc(CONTENT_META.version) +
      ' · ' + esc(ui('reviewedOn')) + ' ' + esc(formatDate(CONTENT_META.reviewed)) + '</p>' +
      '<ul class="sources-list">' + sources + '</ul>';
    el.aboutModal.hidden = false;
    document.body.classList.add('modal-open');
    setBackgroundInert(true);
    el.aboutClose.focus();
    document.addEventListener('keydown', onModalKeydown);
  }

  function closeAbout() {
    el.aboutModal.hidden = true;
    document.body.classList.remove('modal-open');
    setBackgroundInert(false);
    document.removeEventListener('keydown', onModalKeydown);
    if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
    lastFocused = null;
  }

  el.aboutBtn.addEventListener('click', openAbout);
  el.aboutClose.addEventListener('click', closeAbout);
  el.aboutModal.addEventListener('click', function (e) {
    if (e.target === el.aboutModal) closeAbout();
  });

  // ---------------------------------------------------------------------
  // Offline status + service worker
  // ---------------------------------------------------------------------
  function setStatus(ready, text) {
    el.statusDot.classList.toggle('is-ready', !!ready);
    el.statusText.textContent = text;
  }

  if ('serviceWorker' in navigator) {
    setStatus(false, ui('offlineSaving'));
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('./sw.js')
        .then(function (reg) {
          if (navigator.serviceWorker.controller) {
            setStatus(true, ui('offlineReady'));
          }
          reg.addEventListener('updatefound', function () {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', function () {
              if (installing.state === 'activated') {
                setStatus(true, ui('offlineReady'));
              }
            });
          });
        })
        .catch(function () {
          setStatus(false, ui('offlineUnavailable'));
        });
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        setStatus(true, ui('offlineReady'));
      });
    });
  } else {
    setStatus(false, ui('offlineNotSupported'));
  }

  // ---------------------------------------------------------------------
  // Install prompt (Android/desktop Chromium). iOS Safari has no
  // beforeinstallprompt event — those users add to home screen manually
  // via the Share sheet, which the About panel explains.
  // ---------------------------------------------------------------------
  let deferredInstallPrompt = null;
  const installDismissed = storage.get('fr_install_dismissed', '0') === '1';
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (!installDismissed && !isStandalone) {
      el.installBanner.hidden = false;
    }
  });

  el.installBtn.addEventListener('click', function () {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.finally(function () {
      deferredInstallPrompt = null;
      el.installBanner.hidden = true;
    });
  });

  el.installDismiss.addEventListener('click', function () {
    storage.set('fr_install_dismissed', '1');
    el.installBanner.hidden = true;
  });

  // ---------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------
  applyStaticStrings();
  applyScale();
  handleHashChange();
})();
