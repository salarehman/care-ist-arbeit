/* ============================================================
   CARE IST ARBEIT — JUSO Basel-Stadt campaign site
   app.js — all interactivity, guards, render helpers.
   Emits EXACTLY the class contract documented in styles/main.css
   (charts, calculator, second-shift, quiz, solutions, footer).
   Depends on window.CARE (care-data.js loads first).
   Bundles: header/menu, lang, reveal, count-up, hero tick,
   charts, calculator, second-shift, quiz, solutions, footer,
   share, tabs, term accordion. ZERO console errors.
   ============================================================ */
(function () {
  'use strict';

  function elById(id) { return document.getElementById(id); }

  function fmtInt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  /* German comma formatting: 9.8 -> '9,8' */
  function fmtVal(v) {
    var s = String(v);
    return s.indexOf('.') === -1 ? s : s.replace('.', ',');
  }

  /* Reliable elapsed-time tween. Uses rAF when the compositor pumps it,
     otherwise falls back to setInterval (headless renderers expose rAF but
     never fire it). A watchdog detects a stalled rAF and switches. */
  function tween(duration, tick, done) {
    var STEP = 16, WATCHDOG = 120;
    var t0 = null, last = null, using = 'rAF', cancelled = null;
    var interval = null;
    function finish(p) { tick(eased(p), p); if (done) done(); }
    function eased(p) { return 1 - Math.pow(1 - p, 3); }
    function step(ts) {
      var now = ts && typeof ts === 'number' ? ts : Date.now();
      if (t0 === null) t0 = now;
      last = now;
      var p = Math.min((now - t0) / duration, 1);
      tick(eased(p), p);
      if (p >= 1) { if (interval) clearInterval(interval); finish(p); }
      else if (using === 'rAF') requestAnimationFrame(step);
      else { interval = interval || setInterval(step, STEP); }
    }
    if (typeof requestAnimationFrame === 'function') {
      using = 'rAF';
      requestAnimationFrame(step);
      // Watchdog: if rAF never advances us, switch to setInterval.
      setTimeout(function () {
        if (last === null && using === 'rAF') {
          using = 'int';
          last = Date.now();
          if (t0 === null) t0 = last;
          interval = setInterval(step, STEP);
        }
      }, WATCHDOG);
    } else {
      using = 'int';
      interval = setInterval(step, STEP);
    }
  }

  /* ---------------------------------------------------------- *
   *  1. STICKY HEADER + MOBILE MENU
   * ---------------------------------------------------------- */
  function initHeader() {
    var header = elById('siteHeader');
    if (header) {
      var ticking = false;
      function onScroll() {
        header.classList.toggle('is-scrolled', window.scrollY > 10);
        ticking = false;
      }
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
      }, { passive: true });
      onScroll();
    }

    var menuBtn = elById('menuBtn');
    var mobileMenu = elById('mobileMenu');
    if (menuBtn && mobileMenu) {
      var isOpen = false;
      var prevOverflow = '';
      function set(open) {
        isOpen = open;
        if (header) header.classList.toggle('is-open', isOpen);
        if (menuBtn) menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (mobileMenu) mobileMenu.hidden = !isOpen;
        if (isOpen) { prevOverflow = document.body.style.overflow || ''; document.body.style.overflow = 'hidden'; }
        else document.body.style.overflow = prevOverflow;
      }
      menuBtn.addEventListener('click', function () { set(!isOpen); });
      mobileMenu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { set(false); });
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    }
  }

  /* ---------------------------------------------------------- *
   *  2. LANG TOGGLE (placeholder — no real i18n yet)
   * ---------------------------------------------------------- */
  function initLangToggle() {
    var btn = elById('langToggle');
    if (btn) btn.addEventListener('click', function () { btn.classList.toggle('lang-open'); });
  }

  /* ---------------------------------------------------------- *
   *  3. SCROLL-REVEAL
   * ---------------------------------------------------------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    function show(el) { el.classList.add('is-visible'); }
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    var obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.15 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ---------------------------------------------------------- *
   *  4. COUNT-UP for [data-count]
   * ---------------------------------------------------------- */
  function initCountUps() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;

    function animate(el) {
      if (el.getAttribute('data-done')) return;
      el.setAttribute('data-done', '1');
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
      var dur = 1200;
      tween(dur, function (eased) {
        var val = target * eased;
        el.textContent = decimals > 0 ? val.toFixed(decimals).replace('.', ',') : fmtInt(val);
      }, function () {
        el.textContent = decimals > 0 ? target.toFixed(decimals).replace('.', ',') : fmtInt(target);
      });
    }

    if (!('IntersectionObserver' in window)) { els.forEach(animate); return; }
    var obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { obs.observe(el); });
    // Fallbacks for environments where IO/scroll events never fire.
    function manualCount() {
      els.forEach(function (el) {
        if (el.getAttribute('data-done')) return;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) animate(el);
      });
    }
    window.addEventListener('scroll', manualCount, { passive: true });
    window.setTimeout(manualCount, 500);
    window.setTimeout(manualCount, 1500);
    // Periodic position poll — reliable even where events are suppressed.
    var pollStops = 0;
    var poll = window.setInterval(function () {
      manualCount();
      if (++pollStops > 30) window.clearInterval(poll); // ~30 × 300ms ≈ 9s
    }, 300);
  }

  /* ---------------------------------------------------------- *
   *  5. HERO LIVE TICK
   *     Starts at 0 on page load and counts the hours of unpaid
   *     care work performed in Basel-Stadt since then.
   *     228 Mio. Stunden / Jahr (Statistisches Amt BS, 2020)
   *     ≈ 7,2 Stunden pro Sekunde.
   * ---------------------------------------------------------- */
  function initHeroTick() {
    var tick = elById('heroTick');
    if (!tick) return;
    var PER_SECOND = 228e6 / (365.25 * 24 * 3600); // ≈ 7.23 h/s
    var val = 0;
    function draw() { tick.textContent = fmtInt(val); }
    draw();
    window.setInterval(function () { val += PER_SECOND; draw(); }, 1000);
  }

  /* ---------------------------------------------------------- *
   *  6. CHARTS — grouped horizontal bars (women vs men)
   *     CONTRACT: .chart > .chart-legend > .legend-item(.w/.m)→.legend-swatch
   *               .bar-row > .bar-label + .bar-track > .bar-w + .bar-m
   * ---------------------------------------------------------- */
  var PALETTE = ['#E85D4F', '#F7B267', '#6BBF59', '#2EBDB6', '#9B6DC4', '#C44E8C', '#E30613'];

  function buildLegend(container) {
    var legend = document.createElement('div');
    legend.className = 'chart-legend';

    [['legend-item legend-w', 'Frauen'], ['legend-item legend-m', 'Männer']].forEach(function (pair) {
      var item = document.createElement('span');
      item.className = pair[0];
      var dot = document.createElement('span');
      dot.className = 'legend-swatch';
      item.appendChild(dot);
      item.appendChild(document.createTextNode(pair[1]));
      legend.appendChild(item);
    });
    container.insertBefore(legend, container.firstChild);
  }

  function buildBarChart(container, rows) {
    var fills = [];
    var max = 1;
    rows.forEach(function (r) {
      if (r.women > max) max = r.women;
      if (r.men > max) max = r.men;
    });

    rows.forEach(function (row) {
      var line = document.createElement('div');
      line.className = 'bar-row';

      var label = document.createElement('span');
      label.className = 'bar-label';
      label.textContent = row.label;
      line.appendChild(label);

      var track = document.createElement('span');
      track.className = 'bar-track';

      var w = document.createElement('span');
      w.className = 'bar-w';
      w.title = 'Frauen: ' + fmtVal(row.women) + ' h pro Woche';
      track.appendChild(w);

      var m = document.createElement('span');
      m.className = 'bar-m';
      m.title = 'Männer: ' + fmtVal(row.men) + ' h pro Woche';
      track.appendChild(m);

      line.appendChild(track);
      container.appendChild(line);
      fills.push({ w: w, m: m, wPct: (row.women / max) * 100, mPct: (row.men / max) * 100 });
    });
    return fills;
  }

  function animateBars(container, fills) {
    var done = false;
    function run() {
      if (done) return;
      done = true;
      fills.forEach(function (f) {
        // Animate both bars' width over ~900 ms.
        tween(900, function (eased) {
          f.w.style.width = (f.wPct * eased) + '%';
          f.m.style.width = (f.mPct * eased) + '%';
        });
      });
    }
    // 1. IntersectionObserver (preferred).
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) { run(); observer.unobserve(entry.target); }
        });
      }, { threshold: 0.2 });
      obs.observe(container);
    }
    // 2. Robust fallback: manual scroll check + periodic position poll for
    //    environments where IO/scroll events never fire.
    function manualCheck() {
      if (done || !container) return;
      var r = container.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) run();
    }
    window.addEventListener('scroll', manualCheck, { passive: true });
    window.addEventListener('resize', manualCheck);
    manualCheck();
    window.setTimeout(manualCheck, 400);
    window.setTimeout(manualCheck, 1200);
    var pollStops = 0;
    var poll = window.setInterval(function () {
      manualCheck();
      if (++pollStops > 30) window.clearInterval(poll);
    }, 300);
  }

  function initCharts() {
    if (!window.CARE || !window.CARE.bs) return;

    var task = elById('taskChart');
    if (task && window.CARE.bs.byTask && window.CARE.bs.byTask.length) {
      var taskRows = window.CARE.bs.byTask.map(function (r) {
        return { label: r.task || r.label, women: r.women, men: r.men };
      });
      buildLegend(task);
      animateBars(task, buildBarChart(task, taskRows));
    }

    var age = elById('ageChart');
    if (age && window.CARE.bs.byAge && window.CARE.bs.byAge.length) {
      var ageRows = window.CARE.bs.byAge.map(function (r) {
        return { label: r.age || r.label, women: r.women, men: r.men };
      });
      buildLegend(age);
      animateBars(age, buildBarChart(age, ageRows));
    }
  }

  /* ---------------------------------------------------------- *
   *  7. CARE CALCULATOR
   *     CONTRACT: .slider-row > .slider-head(.slider-name+.slider-val) + input
   *               .calc-bar > .cap + .track(.fill) + .val
   * ---------------------------------------------------------- */
  var CALC_WEEKS_PER_YEAR = 48;

  var CALC_TASKS = [
    { label: 'Kochen',                                  hours: 2 },
    { label: 'Putzen',                                  hours: 2 },
    { label: 'Wäsche',                                  hours: 1 },
    { label: 'Einkaufen',                               hours: 2 },
    { label: 'Kinderbetreuung',                         hours: 3 },
    { label: 'Pflege',                                  hours: 1 },
    { label: 'Organisieren / Mental Load',              hours: 2 }
  ];

  function initCalculator() {
    var sliders = elById('calcSliders');
    if (!sliders) return;

    var rate = (window.CARE && typeof window.CARE.hourlyRate === 'number') ? window.CARE.hourlyRate : 40;
    var inputs = [];

    CALC_TASKS.forEach(function (task, idx) {
      var row = document.createElement('div');
      row.className = 'slider-row';

      var head = document.createElement('div');
      head.className = 'slider-head';

      var name = document.createElement('span');
      name.className = 'slider-name';
      name.textContent = task.label;
      head.appendChild(name);

      var val = document.createElement('span');
      val.className = 'slider-val';
      val.textContent = fmtVal(task.hours) + ' h';
      head.appendChild(val);

      row.appendChild(head);

      var input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '12';
      input.step = '0.5';
      input.value = String(task.hours);
      input.setAttribute('aria-label', task.label);
      input.dataset.idx = String(idx);

      input.addEventListener('input', function () {
        val.textContent = fmtVal(parseFloat(input.value)) + ' h';
        updateCalc();
      });

      row.appendChild(input);
      sliders.appendChild(row);
      inputs.push(input);
    });

    function currentHours() {
      return inputs.map(function (inp) { return parseFloat(inp.value); });
    }

    function renderCalcBars(hours, weekly) {
      var bars = elById('calcBars');
      if (!bars) return;
      bars.innerHTML = '';
      hours.forEach(function (h, idx) {
        var pct = weekly > 0 ? (h / weekly) * 100 : 0;
        var bar = document.createElement('div');
        bar.className = 'calc-bar';

        var cap = document.createElement('span');
        cap.className = 'cap';
        cap.textContent = CALC_TASKS[idx] ? CALC_TASKS[idx].label : '';
        bar.appendChild(cap);

        var track = document.createElement('span');
        track.className = 'track';
        var fill = document.createElement('span');
        fill.className = 'fill';
        fill.style.width = pct + '%';
        fill.style.background = PALETTE[idx % PALETTE.length];
        track.appendChild(fill);
        bar.appendChild(track);

        var val = document.createElement('span');
        val.className = 'val';
        val.textContent = fmtVal(h) + ' h';
        bar.appendChild(val);

        bars.appendChild(bar);
      });
    }

    function updateCalc() {
      var hours = currentHours();
      var weekly = 0;
      hours.forEach(function (h) { weekly += h; });
      var annualHours = weekly * CALC_WEEKS_PER_YEAR;
      var annualChf = annualHours * rate;

      var big = elById('calcBig');
      if (big) big.textContent = fmtInt(Math.round(annualChf));

      var sub = elById('calcSub');
      if (sub) sub.textContent = 'Deine Care-Arbeit pro Woche: ' + fmtVal(weekly) + ' h';

      renderCalcBars(hours, weekly);
    }

    updateCalc();
  }

  /* ---------------------------------------------------------- *
   *  8. SECOND-SHIFT TIMELINE
   *     CONTRACT: .t-track.t-sleep / .t-care / .t-paid / .t-free
   * ---------------------------------------------------------- */
  var ACTIVITIES = {
    sleep: { label: 'Schlaf' },
    paid:  { label: 'Bezahlte Arbeit' },
    care:  { label: 'Care-Arbeit' },
    free:  { label: 'Freie Zeit' }
  };

  function hourTitle(h) {
    var next = (h + 1) % 24;
    return String(h).padStart(2, '0') + ':00–' + String(next).padStart(2, '0') + ':00';
  }

  function renderTrack(container, cells) {
    if (!container || !cells || cells.length !== 24) return;
    container.innerHTML = '';
    cells.forEach(function (key, h) {
      var act = ACTIVITIES[key] || ACTIVITIES.free;
      var cell = document.createElement('div');
      cell.className = 't-track t-' + key;
      cell.style.width = (100 / 24) + '%';
      cell.title = act.label + ' · ' + hourTitle(h);
      container.appendChild(cell);
    });
  }

  function personADay() {
    var cells = new Array(24).fill('free');
    [23, 0, 1, 2, 3, 4, 5, 6].forEach(function (h) { cells[h] = 'sleep'; });
    for (var i = 8; i < 14; i++) cells[i] = 'paid';
    cells[7] = 'care';
    for (var j = 14; j < 17; j++) cells[j] = 'care';
    return cells;
  }

  function personBDay(P) {
    var cells = new Array(24).fill('free');
    [23, 0, 1, 2, 3, 4, 5, 6].forEach(function (h) { cells[h] = 'sleep'; });
    cells[7] = 'care';
    cells[8] = 'care';
    var paidH = Math.round(10 * P);
    for (var k = 0; k < paidH; k++) {
      var i = 9 + k;
      if (i >= 23) break;
      cells[i] = 'paid';
    }
    var rem = [];
    for (var r = 9; r <= 22; r++) if (!cells[r]) rem.push(r);
    rem.forEach(function (h, idx) {
      cells[h] = (rem.length - idx <= 3) ? 'free' : 'care';
    });
    return cells;
  }

  function shiftImbalanceText(careB, pct) {
    var careA = 4;
    if (pct <= 5) {
      return 'Ohne Erwerbsarbeit übernimmt Person B mit <strong>' + careB +
        ' h Care-Arbeit </strong> pro Tag fast den ganzen Tag — die zweite Schicht füllt das ganze Leben.';
    }
    if (pct >= 95) {
      return 'Trotz vollem Erwerbspensum leistet Person A <strong>' + careA +
        ' h Care-Arbeit</strong> pro Tag zusätzlich zu ihrer bezahlten Arbeit — unsichtbar, unbezahlt.';
    }
    return 'Bei einem Pensum von <strong>' + pct + '%</strong> trägt Person B <strong>' + careB +
      ' h Care-Arbeit</strong> pro Tag (Person A: <strong>' + careA + ' h</strong>).';
  }

  function initSecondShift() {
    var tracksA = elById('tracksA');
    var tracksB = elById('tracksB');
    var shiftRange = elById('shiftRange');
    var shiftVal = elById('shiftVal');
    var shiftResult = elById('shiftResult');
    if (!tracksA && !tracksB) return;

    renderTrack(tracksA, personADay());

    function refreshB() {
      var value = shiftRange ? parseInt(shiftRange.value, 10) : 100;
      var P = value / 100;
      var cells = personBDay(P);
      renderTrack(tracksB, cells);
      if (shiftVal) shiftVal.textContent = value + '%';
      if (shiftResult) {
        var careB = cells.filter(function (c) { return c === 'care'; }).length;
        shiftResult.innerHTML = shiftImbalanceText(careB, value);
      }
    }

    if (shiftRange) shiftRange.addEventListener('input', refreshB);
    refreshB();
  }

  /* ---------------------------------------------------------- *
   *  9. MENTAL-LOAD QUIZ
   *     CONTRACT: .quiz-q > .quiz-q-text + .quiz-options > .quiz-option
   *               .quiz-result > .quiz-score + .quiz-result-text + .quiz-replay
   * ---------------------------------------------------------- */
  var QUIZ = [
      { q: 'Wer organisiert den Kinderarzt-Termin?', options: ['Meistens ich', 'Meistens die andere Person', 'Wir beide gleich'] },
      { q: 'Wer merkt zuerst, dass der Kühlschrank leer ist?', options: ['Meistens ich', 'Meistens die andere Person', 'Kommt darauf an'] },
      { q: 'Wer denkt an den Geburtstag der Schwiegereltern?', options: ['Meistens ich', 'Meistens die andere Person', 'Gar niemand 🙂'] },
      { q: 'Wenn das Kind krank ist, wer bleibt zu Hause?', options: ['Meistens ich', 'Meistens die andere Person', 'Wir wechseln uns ab'] },
      { q: 'Wer koordiniert im Kopf die Termine der ganzen Familie?', options: ['Meistens ich', 'Meistens die andere Person', 'Beide gleich viel'] }
    ];

  function initQuiz() {
    var wrap = elById('quizWrap');
    if (!wrap) return;
    var qi = 0;

    function showQuestion() {
      var item = QUIZ[qi];
      wrap.innerHTML = '';

      var card = document.createElement('div');
      card.className = 'quiz-q';

      var q = document.createElement('p');
      q.className = 'quiz-q-text';
      q.textContent = (qi + 1) + '. ' + item.q;
      card.appendChild(q);

      var optsWrap = document.createElement('div');
      optsWrap.className = 'quiz-options';

      item.options.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'quiz-option';
        b.textContent = opt;
        b.addEventListener('click', function () {
          if (card.getAttribute('data-locked') === '1') return;
          card.setAttribute('data-locked', '1');
          b.classList.add('is-correct');
          var others = optsWrap.querySelectorAll('.quiz-option');
          for (var i = 0; i < others.length; i++) {
            if (others[i] !== b) others[i].classList.add('is-wrong');
            others[i].disabled = true;
          }
          setTimeout(function () {
            qi += 1;
            if (qi < QUIZ.length) showQuestion(); else showResult();
          }, 500);
        });
        optsWrap.appendChild(b);
      });

      card.appendChild(optsWrap);
      wrap.appendChild(card);
    }

    function showResult() {
      wrap.innerHTML = '';
      var card = document.createElement('div');
      card.className = 'quiz-result';

      var score = document.createElement('p');
      score.className = 'quiz-score';
      score.textContent = '♥';
      card.appendChild(score);

      var reflection = document.createElement('p');
      reflection.className = 'quiz-result-text';
      reflection.textContent = 'Danke für dein ehrliches Antworten. Es gibt hier kein richtig oder falsch — diese Fragen zeigen: Mental Load ist echte, meist unsichtbare Arbeit. Sie wird überwiegend von FLINTA* getragen, ohne dass es jemand bemerkt.';
      card.appendChild(reflection);

      var tip = document.createElement('p');
      tip.className = 'quiz-result-text';
      tip.textContent = 'Tipp: Macht die unsichtbare Arbeit sichtbar. Schreibt auf, was alles organisiert werden muss, und teilt es bewusst — nicht nur die Aufgaben, sondern auch das Denken dahinter.';
      card.appendChild(tip);

      var again = document.createElement('button');
      again.type = 'button';
      again.className = 'quiz-replay';
      again.textContent = 'Nochmal';
      again.addEventListener('click', function () { qi = 0; showQuestion(); });
      card.appendChild(again);

      wrap.appendChild(card);
    }

    showQuestion();
  }

  /* ---------------------------------------------------------- *
   *  10. SOLUTION CARDS + FILTER
   *      CONTRACT: .sol-card > .sol-problem(.sol-kicker+.sol-log+.sol-text)
   *                          + .sol-solution(.sol-kicker+.sol-log+.sol-text)
   * ---------------------------------------------------------- */
  var SOLUTIONS = [
    { category: 'arbeit', log: 'Arbeit',
      problem: 'Haus- und Sorgearbeit gehört nicht vom Arbeits- und Sozialrecht erfasst.',
      solution: 'Care-Arbeit anerkennen und abrechnen: faire Modelle, die unbezahlte Arbeit sichtbar machen und absichern.' },
    { category: 'familie', log: 'Familie',
      problem: 'Mit der Geburt eines Kindes bricht der Gender Care Gap auf — der Unterschied beginnt sofort.',
      solution: 'Familienfreundliche Rahmenbedingungen: mehr Zeit für beide Elternteile, günstige Betreuung und gemeinsame Verantwortung.' },
    { category: 'rente', log: 'Rente & Absicherung',
      problem: 'Care-Jahre zählen nicht voll in die Altersvorsorge — Care-Arbeitende gehen leer aus.',
      solution: 'Rente fair für alle: Care-Zeiten besser anrechnen, damit Sorgearbeit nicht Armut im Alter bedeutet.' }
  ];

  function initSolutions() {
    var grid = elById('solutionGrid');
    if (!grid) return;

    SOLUTIONS.forEach(function (s) {
      var card = document.createElement('article');
      card.className = 'sol-card';
      card.dataset.category = s.category;

      var problem = document.createElement('div');
      problem.className = 'sol-problem';
      problem.appendChild(makeSol('Problem', s.log, s.problem, 'problem'));
      card.appendChild(problem);

      var solution = document.createElement('div');
      solution.className = 'sol-solution';
      solution.appendChild(makeSol('Lösung', s.log, s.solution, 'solution'));
      card.appendChild(solution);

      grid.appendChild(card);
    });

    function makeSol(kicker, log, text, kind) {
      var frag = document.createDocumentFragment();
      var k = document.createElement('span');
      k.className = 'sol-kicker sol-kicker-' + kind;
      k.textContent = kicker;
      var l = document.createElement('span');
      l.className = 'sol-log sol-log-' + kind;
      l.textContent = log;
      var p = document.createElement('p');
      p.className = 'sol-text';
      p.textContent = text;
      frag.appendChild(k);
      frag.appendChild(l);
      frag.appendChild(p);
      return frag;
    }

    var buttons = document.querySelectorAll('.filter-btn');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        var filter = this.getAttribute('data-filter') || 'alle';
        for (var b = 0; b < buttons.length; b++) {
          buttons[b].classList.toggle('is-active', buttons[b] === this);
        }
        var cards = grid.querySelectorAll('.sol-card');
        for (var c = 0; c < cards.length; c++) {
          var show = filter === 'alle' || cards[c].dataset.category === filter;
          cards[c].classList.toggle('is-hidden', !show);
        }
      });
    }
  }

  /* ---------------------------------------------------------- *
   *  11. FOOTER SOURCES + INLINE SOURCE LINKS
   *      Every source is a real link (care-data.js → sources).
   * ---------------------------------------------------------- */
  function initFooterSources() {
    var list = elById('footerSources');
    if (!list || !window.CARE || !window.CARE.sources) return;
    Object.keys(window.CARE.sources).forEach(function (key) {
      var src = window.CARE.sources[key];
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = src.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = src.label;
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  /* Turn [data-src] elements (stat cards, chart captions, gap callout)
     into clickable source links. */
  function initSourceLinks() {
    if (!window.CARE || !window.CARE.sources) return;
    var els = document.querySelectorAll('[data-src]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var src = window.CARE.sources[el.getAttribute('data-src')];
      if (!src) continue;
      var a = document.createElement('a');
      a.href = src.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.className = 'src-link';
      a.textContent = el.textContent;
      el.textContent = '';
      el.appendChild(a);
    }
  }

  /* ---------------------------------------------------------- *
   *  11b. EVENTS — rendered from CARE.events (sorted by date)
   * ---------------------------------------------------------- */
  var MONTHS_DE = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

  function initEvents() {
    var grid = elById('eventGrid');
    if (!grid || !window.CARE || !Array.isArray(window.CARE.events)) return;

    var events = window.CARE.events.slice().sort(function (a, b) {
      return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    });

    events.forEach(function (ev) {
      var parts = ev.date.split('-');
      var day = parseInt(parts[2], 10);
      var month = MONTHS_DE[parseInt(parts[1], 10) - 1];

      var card = document.createElement('article');
      card.className = 'event-card';

      var dateBox = document.createElement('div');
      dateBox.className = 'event-date';
      var d = document.createElement('span');
      d.className = 'event-day';
      d.textContent = day + '.';
      var m = document.createElement('span');
      m.className = 'event-month';
      m.textContent = month;
      dateBox.appendChild(d);
      dateBox.appendChild(m);
      card.appendChild(dateBox);

      var body = document.createElement('div');
      body.className = 'event-body';

      var title = document.createElement('h3');
      title.className = 'event-title';
      title.textContent = ev.title;
      body.appendChild(title);

      var meta = document.createElement('p');
      meta.className = 'event-meta';
      meta.textContent = ev.date + ' · ' + ev.time + ' · ' + ev.place;
      body.appendChild(meta);

      var org = document.createElement('p');
      org.className = 'event-org';
      org.textContent = ev.org;
      body.appendChild(org);

      if (ev.note) {
        var note = document.createElement('p');
        note.className = 'event-note';
        note.textContent = ev.note;
        body.appendChild(note);
      }

      var link = document.createElement('a');
      link.className = 'event-link';
      link.href = ev.url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Mehr Infos →';
      body.appendChild(link);

      card.appendChild(body);
      grid.appendChild(card);
    });

    // Placeholder card — more events (JUSO & others) will be added later.
    var ph = document.createElement('article');
    ph.className = 'event-card event-card-ph';
    var phBody = document.createElement('div');
    phBody.className = 'event-body';
    var phTitle = document.createElement('h3');
    phTitle.className = 'event-title';
    phTitle.textContent = 'Weitere Veranstaltungen folgen';
    phBody.appendChild(phTitle);
    var phNote = document.createElement('p');
    phNote.className = 'event-note';
    phNote.textContent = 'Events der JUSO Basel-Stadt und anderer Organisationen werden hier laufend ergänzt.';
    phBody.appendChild(phNote);
    var phLink = document.createElement('a');
    phLink.className = 'event-link';
    phLink.href = 'https://bs.juso.ch/aktuelles/veranstaltungen/';
    phLink.target = '_blank';
    phLink.rel = 'noopener';
    phLink.textContent = 'JUSO-Veranstaltungen →';
    phBody.appendChild(phLink);
    ph.appendChild(phBody);
    grid.appendChild(ph);
  }

  /* ---------------------------------------------------------- *
   *  12. SHARE BUTTONS
   * ---------------------------------------------------------- */
  function initShare() {
    var x = elById('shareX');
    var w = elById('shareW');
    var mail = elById('shareEmail');
    if (!x && !w && !mail) return;

    var title = document.title;
    var url = window.location.href;
    var text = 'Unbezahlte Care-Arbeit ist trotzdem Arbeit.';

    if (x) x.href = 'https://x.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url);
    if (w) w.href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url);
    if (mail) mail.href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text + '\n\n' + url);
  }

  /* ---------------------------------------------------------- *
   *  13. TOOL TABS
   * ---------------------------------------------------------- */
  function initTabs() {
    var tabs = document.querySelectorAll('#ausprobieren .tool-tab');
    var panels = document.querySelectorAll('#ausprobieren .tool-panel');
    if (!tabs.length || !panels.length) return;

    function activate(tab) {
      var targetId = tab.getAttribute('aria-controls');
      for (var i = 0; i < tabs.length; i++) {
        var active = tabs[i] === tab;
        tabs[i].classList.toggle('is-active', active);
        tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }
      for (var p = 0; p < panels.length; p++) {
        var show = panels[p].id === targetId;
        panels[p].classList.toggle('is-active', show);
        panels[p].hidden = !show;
      }
    }
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () { activate(this); });
    }
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var idx = Array.prototype.indexOf.call(tabs, this);
        idx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        activate(tabs[idx]);
        tabs[idx].focus();
      });
    }
  }

  /* ---------------------------------------------------------- *
   *  14. TERM CARDS (accordion)
   * ---------------------------------------------------------- */
  function initTerms() {
    var cards = document.querySelectorAll('#termGrid .term-card');
    if (!cards.length) return;
    for (var i = 0; i < cards.length; i++) {
      cards[i].addEventListener('click', function () {
        var isOpen = this.classList.contains('is-open');
        for (var k = 0; k < cards.length; k++) {
          cards[k].classList.remove('is-open');
          cards[k].setAttribute('aria-expanded', 'false');
        }
        if (!isOpen) {
          this.classList.add('is-open');
          this.setAttribute('aria-expanded', 'true');
        }
      });
    }
  }

  /* ---------------------------------------------------------- *
   *  BOOT
   * ---------------------------------------------------------- */
  function boot() {
    initHeader();
    initLangToggle();
    initReveal();
    initCountUps();
    initHeroTick();
    initCharts();
    initCalculator();
    initSecondShift();
    initQuiz();
    initSolutions();
    initEvents();
    initFooterSources();
    initSourceLinks();
    initShare();
    initTabs();
    initTerms();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
