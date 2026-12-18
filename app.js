(function () {
  'use strict';

  var CH = (window.CHAPTERS || []).slice().sort(function (a, b) { return a.num - b.num; });
  var T = window.TOOLS || {};
  var app = document.getElementById('app');
  var titleEl = document.getElementById('title');
  var backBtn = document.getElementById('back');

  /* ---------- helpers ---------- */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem('fitm:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem('fitm:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ }
    }
  };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function chapter(num) { for (var i = 0; i < CH.length; i++) if (CH[i].num === num) return CH[i]; return null; }
  function roundTo(n, step) { return Math.round(n / step) * step; }

  // Accepts 3/8, 1-1/2, 1 1/2, 0.375, .375, 1.5 (an inch mark is ignored)
  function parseSize(str) {
    var s = String(str || '').trim().replace(/(["″]|in\.?|inch(es)?)$/i, '').trim();
    var m;
    if ((m = s.match(/^(\d+)\s*[-\s]\s*(\d+)\s*\/\s*(\d+)$/))) return +m[1] + (+m[2] / +m[3]);
    if ((m = s.match(/^(\d+)\s*\/\s*(\d+)$/))) return +m[2] ? +m[1] / +m[2] : NaN;
    if (/^\d*\.?\d+$/.test(s)) return parseFloat(s);
    return NaN;
  }
  function sizeLabel(s) { return s + '"'; }

  var ICON = {
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 13l2.5 2.5 4.5-5"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.2v.1"/></svg>',
    cards: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="14" height="12" rx="2"/><path d="M7 7V5h12a2 2 0 0 1 2 2v10h-4"/></svg>',
    tools: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.2"/></svg>'
  };

  function badgeColor(num, featured) {
    if (featured) return 'c1';
    var n = typeof num === 'number' ? num : String(num).charCodeAt(0) + String(num).charCodeAt(1 % String(num).length);
    return 'c' + (n % 3);
  }
  function row(href, num, title, sub, featured) {
    return '<li><a class="row' + (featured ? ' featured' : '') + '" href="' + href + '">' +
      (num != null ? '<span class="num ' + badgeColor(num, featured) + '">' + esc(num) + '</span>' : '') +
      '<span class="txt"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</span>' +
      ICON.chev + '</a></li>';
  }
  function seg(name, options, value) {
    return '<div class="seg" role="group" data-seg="' + name + '">' + options.map(function (o) {
      return '<button type="button" data-val="' + esc(o[0]) + '" aria-pressed="' + (o[0] === value) + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function bindSeg(root, name, cb) {
    var g = root.querySelector('[data-seg="' + name + '"]');
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      cb(b.getAttribute('data-val'));
    });
  }
  function sizeSelect(id, sizes, value) {
    return '<select class="field" id="' + id + '">' + sizes.map(function (s) {
      return '<option value="' + s + '"' + (s === value ? ' selected' : '') + '>' + sizeLabel(s) + '</option>';
    }).join('') + '<option value="other">Other size…</option></select>' +
      '<input class="field" id="' + id + '-other" inputmode="decimal" placeholder="e.g. 7/8 or 0.875" hidden style="margin-top:8px">';
  }
  function readSize(root, id) {
    var sel = root.querySelector('#' + id);
    if (sel.value !== 'other') return { d: parseSize(sel.value), label: sizeLabel(sel.value), listed: true };
    var raw = root.querySelector('#' + id + '-other').value;
    return { d: parseSize(raw), label: raw ? raw.replace(/"$/, '') + '"' : '', listed: false };
  }
  function bindSize(root, id, cb) {
    var sel = root.querySelector('#' + id), other = root.querySelector('#' + id + '-other');
    sel.addEventListener('change', function () {
      other.hidden = sel.value !== 'other';
      if (!other.hidden) other.focus();
      cb();
    });
    other.addEventListener('input', cb);
  }
  function invalidSize() {
    return '<div class="note info"><b>Enter a size</b>Type a fraction like 7/8 or 1-1/2, or a decimal like 0.875.</div>';
  }

  /* ---------- install prompt ---------- */
  var deferredPrompt = null;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e;
    if (!location.hash || location.hash === '#/') render();
  });
  function installCard() {
    if (isStandalone() || store.get('installDismissed', false)) return '';
    var body;
    if (deferredPrompt) {
      body = '<div><b>Install this app</b>Add it to your home screen so it opens like an app and works without a signal.' +
        '<div class="btn-row"><button class="btn primary" id="do-install" type="button">Install</button></div></div>';
    } else if (isIOS) {
      body = '<div><b>Add to your home screen</b>In Safari, tap the <b style="display:inline">Share</b> button, then <b style="display:inline">Add to Home Screen</b>. It will open like an app and work without a signal.</div>';
    } else {
      body = '<div><b>Add to your home screen</b>Open your browser menu and choose <b style="display:inline">Install app</b> or <b style="display:inline">Add to Home screen</b>.</div>';
    }
    return '<div class="note info install">' + body + '<button class="x" id="dismiss-install" type="button" aria-label="Dismiss">×</button></div>';
  }

  /* Decorative stickers for the home hero, drawn like the cover: outlined shapes with white line art and orange centerlines */
  var HERO_ART =
    '<svg class="hero-art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    // orange spring plate, top left
    '<g transform="rotate(-18 60 40)"><rect x="-30" y="5" width="170" height="70" rx="22" fill="#fc983c" stroke="#0a2246" stroke-width="3"/>' +
    '<path d="M0 22l14 36M18 22l14 36M36 22l14 36M54 22l14 36M72 22l14 36M90 22l14 36" stroke="#0e2e5e" stroke-width="3"/></g>' +
    // blue hex nut, top right
    '<circle cx="368" cy="34" r="66" fill="#3d88d9" stroke="#0a2246" stroke-width="3"/>' +
    '<path d="M368 -6l35 20v40l-35 20-35-20v-40z" stroke="#fff" stroke-width="2.5"/><circle cx="368" cy="34" r="20" stroke="#fff" stroke-width="2.5"/>' +
    '<path d="M318 34h100M368 -16v100" stroke="#fc983c" stroke-width="1.5" stroke-dasharray="10 4 2 4"/>' +
    // saw blade, bottom left
    '<circle cx="30" cy="232" r="62" fill="#0a2246" stroke="#0a2246" stroke-width="3"/>' +
    '<path d="' + (function () { var d = '', i, a, r1 = 50, r2 = 42; for (i = 0; i < 18; i++) { a = i * Math.PI / 9; d += (i ? 'L' : 'M') + (30 + r2 * Math.cos(a)).toFixed(1) + ' ' + (232 + r2 * Math.sin(a)).toFixed(1) + 'L' + (30 + r1 * Math.cos(a + 0.25)).toFixed(1) + ' ' + (232 + r1 * Math.sin(a + 0.25)).toFixed(1); } return d + 'Z'; })() + '" stroke="#fff" stroke-width="2.5"/>' +
    '<circle cx="30" cy="232" r="12" stroke="#fff" stroke-width="2.5"/><path d="M-20 232h100M30 182v100" stroke="#fc983c" stroke-width="1.5" stroke-dasharray="10 4 2 4"/>' +
    // paper ruler, bottom right
    '<g transform="rotate(-12 340 230)"><rect x="270" y="205" width="170" height="52" rx="14" fill="#eef3fb" stroke="#0a2246" stroke-width="3"/>' +
    '<path d="M286 205v14M300 205v9M314 205v14M328 205v9M342 205v14M356 205v9M370 205v14M384 205v9M398 205v14" stroke="#2c6db8" stroke-width="2.5"/></g>' +
    // dimension line, middle right
    '<path d="M300 130h80M300 124v12M380 124v12M308 126l-8 4 8 4M372 126l8 4-8 4" stroke="#cfdcf0" stroke-width="1.5"/>' +
    '</svg>';

  /* ---------- views ---------- */
  function home() {
    return {
      title: 'Shop Guide',
      html:
        '<div class="hero blueprint">' + HERO_ART +
        '<div class="plate" role="img" aria-label="Form in the Making: The Designer’s Shop Manual"><div class="plate-title">Form in the<br>Making</div><div class="plate-sub">The Designer’s Shop Manual</div></div>' +
        '<p class="hero-text">Checklists, practice quizzes, flashcards and speed tools for the shop. Your book has the full explanations.</p></div>' +
        installCard() +
        '<div class="tiles">' +
        '<a class="tile t-orange" href="#/checklists">' + ICON.list + '<b>Checklists</b><span>Tap through before you start a machine</span></a>' +
        '<a class="tile t-navy" href="#/quizzes">' + ICON.quiz + '<b>Quizzes</b><span>Chapter quizzes and safety-test practice</span></a>' +
        '<a class="tile t-blue" href="#/cards">' + ICON.cards + '<b>Flashcards</b><span>Key terms from each chapter</span></a>' +
        '<a class="tile t-paper" href="#/tools">' + ICON.tools + '<b>Tools</b><span>Blade picker and speed guides</span></a>' +
        '</div>' +
        '<p class="foot">This app does not replace your book, your instructor/monitor, or a machine sign-off. When in doubt, stop and ask. <a href="#/about">About this app</a></p>',
      mount: function (root) {
        var b = root.querySelector('#do-install');
        if (b) b.addEventListener('click', function () {
          deferredPrompt.prompt();
          deferredPrompt.userChoice.then(function () { deferredPrompt = null; render(); });
        });
        var x = root.querySelector('#dismiss-install');
        if (x) x.addEventListener('click', function () { store.set('installDismissed', true); render(); });
      }
    };
  }

  function about() {
    return {
      title: 'About', back: '#/',
      html:
        '<div class="card"><h2 style="margin-top:0">About this app</h2>' +
        '<p>This app goes with <i>Form in the Making: The Designer’s Shop Manual</i>. It holds the tools that work better on a phone than on paper. The book holds the explanations, so every answer points back to a section.</p>' +
        '<p>Safety rules follow the Gulfstream Shop Safety Manual. Speeds and settings are starting points from the book; your instructor/monitor may adjust them.</p>' +
        '<p>Your quiz scores and flashcard progress are saved only on this phone. Nothing is sent anywhere.</p>' +
        '<p class="muted small">This version covers ' + CH.length + ' chapters, ' + CH.reduce(function (n, c) { return n + (c.quiz ? c.quiz.length : 0); }, 0) + ' practice questions and ' + CH.reduce(function (n, c) { return n + (c.terms ? c.terms.length : 0); }, 0) + ' key terms.</p></div>'
    };
  }

  /* Certification check for advanced machines */
  var CERT = window.CERTIFICATION || { course: '', chapters: [], tools: [] };
  function chapterNeedsCert(num) { return CERT.course && CERT.chapters.indexOf(num) >= 0; }
  function toolNeedsCert(id) { return CERT.course && CERT.tools.indexOf(id) >= 0; }
  function certLabel() { return CERT.course + ' certification required'; }

  // Shows a check screen first; the real page appears only after the student confirms.
  function gated(view, machine, what, drawingNum) {
    var realHtml = view.html || '', realMount = view.mount;
    view.html =
      '<div class="card gate">' +
      '<div class="gate-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></div>' +
      '<h2>' + esc(certLabel()) + '</h2>' +
      (drawingNum ? drawingHtml(drawingNum, true) : '') +
      '<p>The <b style="display:inline">' + esc(machine.toLowerCase()) + '</b> may be used only by students who have completed <b style="display:inline">' + esc(CERT.course) + '</b>.</p>' +
      '<div class="note warn"><b>This app does not certify you</b>Completing this ' + esc(what) + ', or any quiz in this app, does not give you permission to use this machine. If you are not ' + esc(CERT.course) + ' certified, do not use it.</div>' +
      '<button class="btn primary block" id="cert-ok" type="button">I am ' + esc(CERT.course) + ' certified. Continue</button>' +
      '<a class="btn block" href="' + view.back + '" style="margin-top:10px">Go back</a>' +
      '</div>';
    view.mount = function (root) {
      root.querySelector('#cert-ok').addEventListener('click', function () {
        root.innerHTML = '<div class="note info cert-strip"><b>' + esc(certLabel()) + '</b>For ' + esc(CERT.course) + ' certified students only.</div>' + realHtml;
        if (realMount) realMount(root);
        window.scrollTo(0, 0);
      });
    };
    return view;
  }

  /* Machine drawings from the book */
  var DRAW = window.DRAWINGS || {};
  function drawingHtml(num, compact) {
    var d = DRAW[num];
    if (!d) return '';
    return '<figure class="drawing' + (compact ? ' compact' : '') + '">' +
      '<button type="button" class="drawing-btn" data-zoom="' + num + '" aria-label="Enlarge drawing: ' + esc(d.caption) + '">' +
      '<img src="' + esc(d.src) + '" width="' + d.w + '" height="' + d.h + '" alt="' + esc(d.alt) + '" decoding="async"></button>' +
      '<figcaption>' + esc(d.caption) + '<span> · Tap to enlarge</span></figcaption></figure>';
  }
  // Full-screen view so students can read the part labels
  var lightbox = null;
  function openDrawing(num) {
    var d = DRAW[num]; if (!d) return;
    closeDrawing();
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', d.caption);
    lightbox.innerHTML =
      '<div class="lb-bar"><b>' + esc(d.caption) + '</b>' +
      '<button type="button" class="lb-btn" id="lb-zoom" aria-pressed="false">Zoom in</button>' +
      '<button type="button" class="lb-btn lb-x" id="lb-close" aria-label="Close">×</button></div>' +
      '<div class="lb-scroll"><img src="' + esc(d.src) + '" width="' + d.w + '" height="' + d.h + '" alt="' + esc(d.alt) + '"></div>';
    document.body.appendChild(lightbox);
    document.body.style.overflow = 'hidden';
    var zoom = lightbox.querySelector('#lb-zoom');
    function toggleZoom() {
      var on = !lightbox.classList.contains('zoomed');
      lightbox.classList.toggle('zoomed', on);
      zoom.textContent = on ? 'Zoom out' : 'Zoom in';
      zoom.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    zoom.addEventListener('click', toggleZoom);
    lightbox.querySelector('.lb-scroll img').addEventListener('click', toggleZoom);
    lightbox.querySelector('#lb-close').addEventListener('click', closeDrawing);
    lightbox.querySelector('#lb-close').focus();
  }
  function closeDrawing() {
    if (lightbox) { lightbox.remove(); lightbox = null; document.body.style.overflow = ''; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-zoom]');
    if (b) openDrawing(+b.getAttribute('data-zoom'));
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawing(); });

  /* Checklists */
  function checklistList() {
    return {
      title: 'Checklists',
      html: '<p class="muted">Pick the machine or material you are about to work with. Check every item before you start.</p>' +
        '<ul class="list">' + CH.filter(function (c) { return c.checklist; }).map(function (c) {
          var n = (c.dressCheck === false ? 0 : window.GENERAL_CHECK.items.length) + c.checklist.reduce(function (a, g) { return a + g.items.length; }, 0);
          return row('#/checklist/' + c.num, c.num, c.machine, (chapterNeedsCert(c.num) ? certLabel() + ' · ' : '') + n + ' items');
        }).join('') + '</ul>'
    };
  }

  function checklist(num) {
    var c = chapter(num);
    if (!c) return notFound();
    var dress = c.dressCheck === false ? [] : [{ title: window.GENERAL_CHECK.title, items: window.GENERAL_CHECK.items.map(function (t) { return { text: t, ref: window.GENERAL_CHECK.ref }; }) }];
    var groups = dress.concat(c.checklist);
    var state = {}; // id -> 'done' | 'na'
    var ids = [];
    var html = drawingHtml(c.num) + '<div class="card" style="padding:12px 16px"><div class="q-meta"><span id="ck-count"></span><span>Ch. ' + c.num + '</span></div>' +
      '<div class="progress" id="ck-bar"><i></i></div></div>';
    groups.forEach(function (g, gi) {
      html += '<div class="check-group"><h3>' + esc(g.title) + '</h3>';
      g.items.forEach(function (it, ii) {
        var id = gi + '-' + ii; ids.push(id);
        var btn = '<button type="button" class="check" role="checkbox" aria-checked="false" data-id="' + id + '">' +
          '<span class="box">' + ICON.check + '</span><span class="t">' + esc(it.text) +
          (it.ref ? '<span class="ref">' + esc(it.ref) + '</span>' : '') + '</span></button>';
        html += it.optional
          ? '<div class="check-wrap">' + btn + '<button type="button" class="na-btn" data-na="' + id + '">N/A</button></div>'
          : btn;
      });
      html += '</div>';
    });
    html += '<div id="ck-done"></div>';
    if (c.stopNote) html += '<div class="note warn"><b>If something goes wrong</b>' + esc(c.stopNote) + '</div>';
    html += '<button class="btn block" id="ck-reset" type="button" style="margin-top:12px">Start over</button>';

    var view = {
      title: c.machine + ' checklist', back: '#/checklists', html: html,
      mount: function (root) {
        function update() {
          var done = ids.filter(function (id) { return state[id]; }).length;
          root.querySelector('#ck-count').textContent = done + ' of ' + ids.length + ' checked';
          var bar = root.querySelector('#ck-bar');
          bar.querySelector('i').style.width = (100 * done / ids.length) + '%';
          bar.classList.toggle('done', done === ids.length);
          root.querySelectorAll('.check').forEach(function (el) {
            var s = state[el.getAttribute('data-id')];
            el.setAttribute('aria-checked', s ? 'true' : 'false');
            el.classList.toggle('na', s === 'na');
          });
          root.querySelectorAll('.na-btn').forEach(function (el) {
            el.textContent = state[el.getAttribute('data-na')] === 'na' ? 'Undo N/A' : 'N/A';
          });
          root.querySelector('#ck-done').innerHTML = done === ids.length
            ? '<div class="note ok"><b>All items checked</b>If anything changes during the job, such as a new setup or a different blade, stop and check again.</div>'
            : '';
        }
        root.addEventListener('click', function (e) {
          var na = e.target.closest('.na-btn');
          if (na) { var nid = na.getAttribute('data-na'); state[nid] = state[nid] === 'na' ? null : 'na'; update(); return; }
          var ck = e.target.closest('.check');
          if (ck) { var id = ck.getAttribute('data-id'); state[id] = state[id] ? null : 'done'; update(); }
        });
        root.querySelector('#ck-reset').addEventListener('click', function () { state = {}; update(); window.scrollTo(0, 0); });
        update();
      }
    };
    return chapterNeedsCert(c.num) ? gated(view, c.machine, 'checklist', c.num) : view;
  }

  /* Quizzes */
  function quizList() {
    var pool = CH.reduce(function (a, c) { return a + (c.quiz ? c.quiz.length : 0); }, 0);
    var best = store.get('best:practice', null);
    return {
      title: 'Quizzes',
      html: '<ul class="list">' +
        row('#/practice', '★', 'Safety-test practice', 'Mixed questions from every chapter' + (best != null ? ' · Best ' + best + '%' : ''), true) +
        '</ul><h2>Chapter quizzes</h2><ul class="list">' +
        CH.filter(function (c) { return c.quiz && c.quiz.length; }).map(function (c) {
          var b = store.get('best:' + c.num, null);
          return row('#/quiz/' + c.num, c.num, c.title, c.quiz.length + ' questions' + (b != null ? ' · Best ' + b + '%' : ''));
        }).join('') + '</ul>' +
        '<p class="foot">Practice questions only. These are not the questions on your class safety test. ' + pool + ' questions available.</p>'
    };
  }

  function prepQuestion(q, chNum) {
    var order = shuffle(q.options.map(function (_, i) { return i; }));
    return {
      q: q.q, ref: q.ref, why: q.why, ch: chNum,
      options: order.map(function (i) { return q.options[i]; }),
      answer: order.indexOf(q.answer)
    };
  }

  function quiz(mode, num) {
    var c = mode === 'ch' ? chapter(num) : null;
    if (mode === 'ch' && !c) return notFound();
    var practice = mode === 'practice';
    var key = practice ? 'practice' : String(num);

    function build() {
      var qs;
      if (practice) {
        var all = [];
        CH.forEach(function (ch) { (ch.quiz || []).forEach(function (q) { all.push(prepQuestion(q, ch.num)); }); });
        qs = shuffle(all).slice(0, 20);
      } else {
        qs = shuffle(c.quiz).map(function (q) { return prepQuestion(q, c.num); });
      }
      return { qs: qs, i: 0, picked: [], answered: false };
    }
    var S = build();

    function refText(q) { return 'Ch. ' + q.ch + ', ' + q.ref; }

    function draw(root) {
      if (S.i >= S.qs.length) return drawEnd(root);
      var q = S.qs[S.i];
      var picked = S.picked[S.i];
      var html = '<div class="q-meta"><span>Question ' + (S.i + 1) + ' of ' + S.qs.length + '</span>' +
        '<span>' + (practice ? 'Practice test' : 'Ch. ' + c.num) + '</span></div>' +
        '<div class="progress"><i style="width:' + (100 * S.i / S.qs.length) + '%"></i></div>' +
        (S.i === 0 ? certQuizNote() + (practice ? '' : drawingHtml(c.num)) : '') +
        '<div class="q-text">' + esc(q.q) + '</div>';
      q.options.forEach(function (o, i) {
        var cls = 'opt';
        if (S.answered) {
          if (practice) { if (i === picked) cls += ' chosen'; }
          else {
            if (i === q.answer) cls += ' right';
            else if (i === picked) cls += ' wrong';
          }
        }
        html += '<button type="button" class="' + cls + '" data-i="' + i + '"' + (S.answered ? ' disabled' : '') + '>' + esc(o) + '</button>';
      });
      if (S.answered && !practice) {
        var ok = picked === q.answer;
        html += '<div class="note ' + (ok ? 'ok' : 'warn') + '"><b>' + (ok ? 'Correct.' : 'Not quite.') + '</b>' +
          esc(q.why) + ' <span class="ref">See ' + esc(refText(q)) + '</span></div>';
      }
      if (S.answered) html += '<button type="button" class="btn primary block" id="next">' + (S.i + 1 < S.qs.length ? 'Next question' : 'See results') + '</button>';
      root.innerHTML = html;
      root.querySelectorAll('.opt').forEach(function (b) {
        b.addEventListener('click', function () {
          if (S.answered) return;
          S.picked[S.i] = +b.getAttribute('data-i'); S.answered = true; draw(root);
          var n = root.querySelector('#next'); if (n) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
      });
      var nx = root.querySelector('#next');
      if (nx) nx.addEventListener('click', function () { S.i++; S.answered = false; draw(root); window.scrollTo(0, 0); });
    }

    function certQuizNote() {
      return !practice && chapterNeedsCert(c.num)
        ? '<div class="note info"><b>' + esc(certLabel()) + '</b>This quiz is practice only. Passing it does not certify you to use the ' + esc(c.machine.toLowerCase()) + '.</div>'
        : '';
    }

    function drawEnd(root) {
      var right = 0, missed = [];
      S.qs.forEach(function (q, i) { if (S.picked[i] === q.answer) right++; else missed.push({ q: q, p: S.picked[i] }); });
      var pct = Math.round(100 * right / S.qs.length);
      var best = store.get('best:' + key, null);
      if (best == null || pct > best) store.set('best:' + key, pct);
      var html = certQuizNote() + '<div class="card" style="text-align:center"><div class="muted">You got</div>' +
        '<div class="score-big">' + right + ' / ' + S.qs.length + '</div><div class="muted">' + pct + '%' +
        (best != null && pct <= best ? ' · Best ' + best + '%' : ' · New best') + '</div></div>';
      if (missed.length) {
        html += '<h2>Review these in your book</h2><div class="card">' + missed.map(function (m) {
          return '<div class="review-item"><b>' + esc(m.q.q) + '</b>' +
            '<div class="small yours">Your answer: ' + esc(m.q.options[m.p]) + '</div>' +
            '<div class="small right-a">Correct: ' + esc(m.q.options[m.q.answer]) + '</div>' +
            '<div class="ref">See ' + esc(refText(m.q)) + '</div></div>';
        }).join('') + '</div>';
      } else {
        html += '<div class="note ok"><b>Perfect score</b>Nice work. Keep reviewing before your sign-off.</div>';
      }
      html += '<div class="btn-row"><button class="btn primary" id="again" type="button">Try again</button>' +
        '<a class="btn" href="#/quizzes">All quizzes</a></div>';
      root.innerHTML = html;
      root.querySelector('#again').addEventListener('click', function () { S = build(); draw(root); window.scrollTo(0, 0); });
    }

    return {
      title: practice ? 'Safety-test practice' : 'Ch. ' + c.num + ' quiz',
      back: '#/quizzes',
      html: practice ? '' : '',
      mount: function (root) {
        if (practice && S.qs.length) {
          root.innerHTML = '<div class="card"><h2 style="margin-top:0">Safety-test practice</h2>' +
            '<p>' + S.qs.length + ' questions drawn from every chapter. You will see your answers at the end, like the real test.</p>' +
            '<button class="btn primary block" id="start" type="button">Start</button></div>';
          root.querySelector('#start').addEventListener('click', function () { draw(root); });
        } else {
          draw(root);
        }
      }
    };
  }

  /* Flashcards */
  function cardsList() {
    var total = 0;
    var rows = CH.filter(function (c) { return c.terms && c.terms.length; }).map(function (c) {
      total += c.terms.length;
      var learned = store.get('learned:' + c.num, []).length;
      return row('#/cards/' + c.num, c.num, c.title, Math.min(learned, c.terms.length) + ' of ' + c.terms.length + ' learned');
    });
    return {
      title: 'Flashcards',
      html: '<p class="muted">Tap a card to flip it. Mark it <b>Got it</b> or <b>Again</b>. Cards you miss come back until you know them.</p>' +
        '<ul class="list">' + (CH.length > 1 ? row('#/cards/all', '★', 'All chapters', total + ' terms', true) : '') + rows.join('') + '</ul>'
    };
  }

  function cards(which) {
    var deck = [];
    var chs = which === 'all' ? CH : [chapter(+which)];
    if (!chs[0]) return notFound();
    chs.forEach(function (c) { (c.terms || []).forEach(function (t) { deck.push({ term: t.term, def: t.def, ch: c.num }); }); });
    var reverse = store.get('cardsReverse', false);
    var queue, gotIt, flipped;
    function reset() { queue = shuffle(deck.map(function (_, i) { return i; })); gotIt = 0; flipped = false; }
    reset();
    function saveLearned(card) {
      var k = 'learned:' + card.ch, l = store.get(k, []);
      if (l.indexOf(card.term) < 0) { l.push(card.term); store.set(k, l); }
    }
    function forget(card) {
      var k = 'learned:' + card.ch, l = store.get(k, []);
      var i = l.indexOf(card.term); if (i >= 0) { l.splice(i, 1); store.set(k, l); }
    }

    function draw(root) {
      if (!queue.length) {
        root.innerHTML = '<div class="card" style="text-align:center"><div class="score-big">✓</div><h2 style="margin-top:6px">All ' + deck.length + ' cards done</h2>' +
          '<p class="muted">Come back before your next shop day to keep them fresh.</p></div>' +
          '<div class="btn-row"><button class="btn primary" id="restart" type="button">Go again</button><a class="btn" href="#/cards">All decks</a></div>';
        root.querySelector('#restart').addEventListener('click', function () { reset(); draw(root); });
        return;
      }
      var card = deck[queue[0]];
      var front = reverse ? '<div class="def">' + esc(card.def) + '</div>' : '<div class="big">' + esc(card.term) + '</div>';
      var back = reverse ? '<div class="big">' + esc(card.term) + '</div>' : '<div class="def">' + esc(card.def) + '</div>';
      root.innerHTML =
        drawingHtml(card.ch, true) +
        '<div class="q-meta"><span>' + gotIt + ' of ' + deck.length + ' done · ' + queue.length + ' left</span><span>Ch. ' + card.ch + '</span></div>' +
        '<div class="progress"><i style="width:' + (100 * gotIt / deck.length) + '%"></i></div>' +
        '<div class="flash' + (flipped ? ' flipped' : '') + '" id="flash" role="button" tabindex="0" aria-label="Flip card">' +
        '<div class="flash-inner"><div class="face front">' + front + '<span class="hint">Tap to flip</span></div>' +
        '<div class="face back">' + back + '<span class="hint">Ch. ' + card.ch + ' Key Terms</span></div></div></div>' +
        '<div class="btn-row" id="grade"' + (flipped ? '' : ' style="visibility:hidden"') + '>' +
        '<button class="btn" id="again" type="button">Again</button><button class="btn primary" id="got" type="button">Got it</button></div>' +
        '<label class="lbl" style="display:flex;align-items:center;gap:10px;font-weight:600;margin-top:22px">' +
        '<input type="checkbox" id="rev"' + (reverse ? ' checked' : '') + ' style="width:22px;height:22px"> Show the definition first</label>';
      var fl = root.querySelector('#flash');
      function flip() { flipped = !flipped; fl.classList.toggle('flipped', flipped); root.querySelector('#grade').style.visibility = flipped ? 'visible' : 'hidden'; }
      fl.addEventListener('click', flip);
      fl.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
      root.querySelector('#got').addEventListener('click', function () { saveLearned(card); queue.shift(); gotIt++; flipped = false; draw(root); });
      root.querySelector('#again').addEventListener('click', function () { forget(card); queue.push(queue.shift()); flipped = false; draw(root); });
      root.querySelector('#rev').addEventListener('change', function (e) { reverse = e.target.checked; store.set('cardsReverse', reverse); flipped = false; draw(root); });
    }
    return {
      title: which === 'all' ? 'All flashcards' : 'Ch. ' + chs[0].num + ' flashcards',
      back: '#/cards',
      mount: function (root) { draw(root); }
    };
  }

  /* Tools */
  function toolsList() {
    return {
      title: 'Tools',
      html: '<p class="muted">Starting points from the book. Your instructor/monitor may adjust them for a particular job.</p><ul class="list">' +
        row('#/tools/bandsaw', 'BS', 'Bandsaw blade picker', 'Which blade can cut your curve · Ch. 3') +
        row('#/tools/drill', 'DP', 'Drill press speeds', 'Bit size and material · Ch. 2') +
        row('#/tools/mill', 'VM', 'Mill spindle speeds', toolSub('mill', 'Cutter, material and range · Ch. 16')) +
        row('#/tools/metal-lathe', 'ML', 'Metal lathe speeds', toolSub('metal-lathe', 'Work size, material and lever setting · Ch. 17')) +
        row('#/tools/wood-lathe', 'WL', 'Wood lathe speed dial', toolSub('wood-lathe', 'Work type and tool · Ch. 15')) +
        '</ul>'
    };
  }

  function toolSub(id, sub) { return toolNeedsCert(id) ? certLabel() + ' · ' + sub : sub; }

  function footer(ref) {
    return '<p class="foot">From ' + esc(ref) + '. These are starting points; your instructor/monitor may adjust them. If you are unsure, ask before you start the machine.</p>';
  }

  function toolBandsaw() {
    var B = T.bandsaw;
    return {
      title: 'Bandsaw blade picker', back: '#/tools',
      html:
        '<p class="muted">Find the tightest curve in your design. The book’s rule: choose the widest blade that will still cut it.</p>' +
        '<label class="lbl">I’m measuring the curve’s</label>' + seg('mode', [['r', 'Radius'], ['d', 'Full circle diameter']], 'r') +
        '<label class="lbl" for="bs-in">Size in inches</label>' +
        '<input class="field" id="bs-in" inputmode="decimal" placeholder="e.g. 3 or 1-1/2" value="3">' +
        '<div id="bs-out"></div>' + footer('Ch. 3, §3.4'),
      mount: function (root) {
        var mode = 'r';
        function calc() {
          var v = parseSize(root.querySelector('#bs-in').value);
          var out = root.querySelector('#bs-out');
          if (!(v > 0)) { out.innerHTML = invalidSize(); return; }
          var r = mode === 'd' ? v / 2 : v;
          var fits = B.blades.filter(function (b) { return r >= b.radius; });
          var best = fits[0];
          var html = '<div class="result blueprint"><div class="label">Use this blade</div>' +
            (best ? '<div class="value">' + best.width + '</div><div class="sub">Widest blade that can cut a ' + fmt(+r.toFixed(3)) + '" radius curve. It cuts straighter and deflects less than a narrower blade.</div>'
                  : '<div class="value">None</div><div class="sub">A ' + fmt(+r.toFixed(3)) + '" radius is tighter than the 1/4" blade’s 1" minimum. No standard shop blade can cut it in one pass.</div>') +
            '</div><h3>All shop blades</h3>';
          B.blades.forEach(function (b) {
            var ok = r >= b.radius;
            html += '<div class="blade ' + (ok ? 'yes' : 'no') + (b === best ? ' best' : '') + '"><span class="mark">' + (ok ? '✓' : '✕') + '</span>' +
              '<div><div class="w">' + b.width + ' blade' + (b === best ? '<span class="tag">Best</span>' : '') + '</div>' +
              '<div class="d">Min. radius ' + b.radius + '" · smallest circle ' + (b.radius * 2) + '" across</div>' +
              '<div class="d">' + esc(b.use) + '</div></div></div>';
          });
          html += scaleSvg(r);
          if (!best) {
            html += '<div class="note warn"><b>Never force a blade around a tighter curve</b>It will twist, bind, overheat and may break. Instead:' +
              '<ul class="rules" style="margin-top:6px"><li>Make relief cuts to the layout line (§3.3.1)</li><li>Drill turning holes at tight inside corners (§3.3.2)</li>' +
              '<li>Ask an instructor/monitor whether a narrower blade is available</li><li>Use the scroll saw, or the oscillating spindle sander for inside curves</li></ul></div>';
          } else if (best.width !== '1/2"') {
            html += '<div class="note info"><b>Resawing?</b>Always use the 1/2" blade, and have an instructor/monitor approve the setup (§3.5).</div>';
          }
          html += '<div class="note info"><b>Blade changes</b>Only shop technicians, or others with instructor/monitor approval, may change blades (§3.4.5). Check which blade is installed before you plan your cuts.</div>';
          out.innerHTML = html;
        }
        bindSeg(root, 'mode', function (v) { mode = v; calc(); });
        root.querySelector('#bs-in').addEventListener('input', calc);
        calc();
      }
    };
  }

  // Your curve next to each blade's smallest circle, drawn to scale
  function scaleSvg(r) {
    var items = [{ r: r, label: 'Your curve', you: true }].concat(T.bandsaw.blades.map(function (b) { return { r: b.radius, label: b.width + ' blade' }; }));
    var shown = items.map(function (it) { return Math.min(it.r, 6); });
    var maxR = Math.max.apply(null, shown);
    var W = 340, H = 150, pad = 8, colW = (W - pad * 2) / items.length;
    var scale = Math.min((colW - 8) / 2, (H - 40) / 2) / maxR;
    var svg = '<svg class="scale" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Your curve compared with each blade’s smallest circle, to scale">';
    items.forEach(function (it, i) {
      var cx = pad + colW * i + colW / 2, cy = (H - 26) / 2 + 2, rr = Math.max(1.5, Math.min(it.r, 6) * scale);
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + (it.you ? '#fc983c' : 'currentColor') + '" stroke-width="' + (it.you ? 3 : 1.5) + '"' + (it.you ? '' : ' stroke-dasharray="4 3"') + '/>';
      svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">' + esc(it.label) + '</text>';
    });
    svg += '</svg>';
    return '<div class="card" style="margin-top:12px"><b>To scale</b><div class="small muted">A blade can cut your curve if its dashed circle is no larger than your yellow one.' +
      (r > 6 ? ' Your curve is drawn at the 6" limit of this picture.' : '') + '</div>' + svg + '</div>';
  }

  function toolDrill() {
    var D = T.drill;
    return {
      title: 'Drill press speeds', back: '#/tools',
      html:
        '<label class="lbl" for="dr-size">Bit size (HSS twist bit)</label>' + sizeSelect('dr-size', D.sizes, '1/4') +
        '<label class="lbl" for="dr-mat">Material</label><select class="field" id="dr-mat">' +
        D.materials.map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + '</option>'; }).join('') + '</select>' +
        '<div id="dr-out"></div>' +
        '<div class="note info"><b>Powermatic drill press</b>Adjust the spindle speed only while the machine is running. This is the opposite of most shop machines (Ch. 2, §2.3).</div>' +
        footer('Ch. 2, §2.8'),
      mount: function (root) {
        function calc() {
          var s = readSize(root, 'dr-size');
          var m = D.materials.filter(function (x) { return x.id === root.querySelector('#dr-mat').value; })[0];
          var out = root.querySelector('#dr-out');
          if (!(s.d > 0)) { out.innerHTML = invalidSize(); return; }
          var raw = m.sfm * 3.82 / s.d;
          var top = raw > D.top;
          var rpm = roundTo(raw, D.round);
          var html = '<div class="result blueprint"><div class="label">Set the drill press to</div>' +
            '<div class="value">' + (top ? fmt(D.top) + '+ RPM' : fmt(rpm) + ' RPM') + '</div>' +
            '<div class="sub">' + esc(s.label) + ' bit in ' + esc(m.name.toLowerCase()) + ' (' + m.sfm + ' SFM)' +
            (top ? '. Run the press at its top speed.' : '.') + (s.listed ? '' : ' Calculated with the book’s formula.') + '</div></div>';
          html += '<div class="note info"><b>' + esc(m.name) + '</b>' + esc(m.note) + '</div>';
          if (m.kind === 'wood' && s.d > 0.5) html += '<div class="note info"><b>Holes over 1/2" in wood</b>A Forstner bit gives a cleaner hole. Run it slower than this chart.</div>';
          if (m.kind === 'metal' && s.d > 0.375) html += '<div class="note info"><b>Holes over 3/8" in metal</b>Drill in steps, starting with a pilot bit.</div>';
          html += '<p class="small muted" style="margin-top:12px">If the speed is below your press’s lowest setting, use the lowest setting and a lighter feed. When in doubt, start slower. Cobalt bits can run about 25% faster in metal.</p>';
          out.innerHTML = html;
        }
        bindSize(root, 'dr-size', calc);
        root.querySelector('#dr-mat').addEventListener('change', calc);
        calc();
      }
    };
  }

  function millRpm(sfm, d) {
    var M = T.mill, raw = sfm * 3.82 / d;
    if (raw > M.max) return { top: true, raw: raw };
    if (raw < M.min) return { below: true, raw: raw };
    return { rpm: raw >= 1000 ? roundTo(raw, 100) : roundTo(raw, 50), raw: raw };
  }

  function toolMill() {
    var M = T.mill;
    return {
      title: 'Mill spindle speeds', back: '#/tools',
      html:
        '<label class="lbl" for="ml-size">Cutter diameter</label>' + sizeSelect('ml-size', M.sizes, '1/2') +
        '<label class="lbl">Material</label><select class="field" id="ml-mat">' +
        M.materials.map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + '</option>'; }).join('') + '</select>' +
        '<label class="lbl">Cutter</label>' + seg('cut', [['hss', 'HSS'], ['carbide', 'Carbide']], 'hss') +
        '<div id="ml-out"></div>' + footer('Ch. 16, §16.3'),
      mount: function (root) {
        var cut = 'hss';
        function calc() {
          var s = readSize(root, 'ml-size');
          var m = M.materials.filter(function (x) { return x.id === root.querySelector('#ml-mat').value; })[0];
          var out = root.querySelector('#ml-out');
          if (!(s.d > 0)) { out.innerHTML = invalidSize(); return; }
          var sfm = m.sfm[cut], r = millRpm(sfm, s.d);
          var html = '<div class="result blueprint"><div class="label">Starting spindle speed</div>';
          if (r.top) {
            html += '<div class="value">' + fmt(M.max) + ' RPM</div><div class="sub">The calculated speed (about ' + fmt(Math.round(r.raw)) + ') is higher than the mill can run. Run at ' + fmt(M.max) + ' RPM or slightly less, in the high range.</div>';
          } else if (r.below) {
            html += '<div class="value">Ask first</div><div class="sub">The calculated speed (about ' + fmt(Math.round(r.raw)) + ' RPM) is below the mill’s slowest speed of ' + M.min + ' RPM. Ask an instructor/monitor before making this cut.</div>';
          } else {
            var range = r.rpm < 500 ? 'Low range (about 60–500 RPM)' : r.rpm > 500 ? 'High range (about 500–4,200 RPM)' : 'Either range (500 RPM is where they meet)';
            html += '<div class="value">' + fmt(r.rpm) + ' RPM</div><div class="sub">' + esc(s.label) + ' ' + (cut === 'hss' ? 'HSS' : 'carbide') + ' cutter in ' + esc(m.name.toLowerCase()) + ' (' + sfm + ' SFM).' +
              (s.listed ? '' : ' Calculated with the book’s formula.') + '</div>' +
              '<table><tr><td>Gear range</td><td>' + esc(range) + '</td></tr></table>';
          }
          html += '</div>';
          html += '<div class="note warn"><b>Changing gear range or speed</b><ul class="rules" style="margin-top:6px">' +
            '<li>Change the gear range only with the machine OFF and completely stopped.</li>' +
            '<li>Set the variable speed only while the machine is ON and the spindle is turning.</li>' +
            '<li>In low gear the power switch directions are reversed. Check that the spindle turns clockwise, seen from above.</li></ul></div>';
          html += '<div class="note info"><b>' + esc(m.name) + '</b>' + esc(m.note) + '</div>';
          html += '<p class="small muted" style="margin-top:12px">If the cutter chatters or squeals, or the chips turn blue or brown, slow down. For drilling on the mill, use about the speed for a cutter of the same diameter, and back the drill out often.</p>';
          out.innerHTML = html;
        }
        bindSize(root, 'ml-size', calc);
        root.querySelector('#ml-mat').addEventListener('change', calc);
        bindSeg(root, 'cut', function (v) { cut = v; calc(); });
        calc();
      }
    };
  }

  function latheRpm(sfm, d) {
    var L = T.metalLathe, raw = sfm * 3.82 / d;
    var rpm = raw >= 1000 ? roundTo(raw, 50) : roundTo(raw, 10);
    return { raw: raw, rpm: rpm, top: raw > L.max, below: raw < L.min };
  }
  function pickSetting(speeds, target) {
    var pick = null;
    speeds.forEach(function (s) { if (s.rpm <= target && (!pick || s.rpm > pick.rpm)) pick = s; });
    return pick;
  }

  function toolMetalLathe() {
    var L = T.metalLathe;
    return {
      title: 'Metal lathe speeds', back: '#/tools',
      html:
        '<label class="lbl" for="lt-size">Work diameter</label>' + sizeSelect('lt-size', L.sizes, '1') +
        '<div class="small muted" style="margin-top:6px">For boring, use the hole diameter. For drilling, use the drill diameter.</div>' +
        '<label class="lbl">Material</label><select class="field" id="lt-mat">' +
        L.materials.map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + '</option>'; }).join('') + '</select>' +
        '<label class="lbl">Tool</label>' + seg('tool', [['carbide', 'Carbide insert or boring bar'], ['hss', 'HSS tool, drill or cutoff blade']], 'carbide') +
        '<label class="lbl">Operation</label>' + seg('op', [['turn', 'Turning, boring, drilling'], ['part', 'Parting'], ['thread', 'Threading']], 'turn') +
        '<div id="lt-out"></div>' + footer('Ch. 17, §17.6'),
      mount: function (root) {
        var tool = 'carbide', op = 'turn';
        function calc() {
          var s = readSize(root, 'lt-size');
          var m = L.materials.filter(function (x) { return x.id === root.querySelector('#lt-mat').value; })[0];
          var out = root.querySelector('#lt-out');
          if (op === 'thread') {
            out.innerHTML = '<div class="result blueprint"><div class="label">Threading</div><div class="value">Lowest speed</div>' +
              '<div class="sub">Use the lowest speeds for threading (§17.8).</div><table>' +
              L.ranges.map(function (g) { return '<tr><td>' + g.name + '</td><td>' + g.speeds[0].label + ' · ' + fmt(g.speeds[0].rpm) + ' RPM</td></tr>'; }).join('') +
              '</table></div>' + beltNote();
            return;
          }
          if (!(s.d > 0)) { out.innerHTML = invalidSize(); return; }
          var sfm = m.sfm[tool], r = latheRpm(sfm, s.d);
          var target = r.raw, shown = r.rpm;
          if (op === 'part') { target = r.raw / 2; shown = target >= 1000 ? roundTo(target, 50) : roundTo(target, 10); }
          var html = '<div class="result blueprint"><div class="label">' + (op === 'part' ? 'Parting speed (about half)' : 'Calculated speed') + '</div>';
          if (target > L.max) {
            html += '<div class="value">' + fmt(L.max) + '+ RPM</div><div class="sub">Higher than the lathe’s top speed of ' + fmt(L.max) + ' RPM. Run at or below the top speed for the installed belt range.</div>';
          } else if (target < L.min) {
            html += '<div class="value">About ' + fmt(shown) + ' RPM</div><div class="sub">Below the lathe’s slowest speed of ' + L.min + ' RPM. Ask an instructor/monitor before making this cut.</div>';
          } else {
            html += '<div class="value">' + fmt(shown) + ' RPM</div><div class="sub">' + esc(s.label) + ' ' + esc(m.name.toLowerCase()) + ', ' + (tool === 'hss' ? 'HSS' : 'carbide') + ' (' + sfm + ' SFM).' +
              (s.listed ? '' : ' Calculated with the book’s formula.') + '</div>';
          }
          if (target >= L.min) {
            var t = target > L.max ? L.max : shown;
            html += '<div class="label" style="margin-top:14px">Lever setting: nearest speed at or below</div><table>' +
              L.ranges.map(function (g) {
                var p = pickSetting(g.speeds, t);
                return '<tr><td>' + g.name + '</td><td>' + (p ? p.label + ' · ' + fmt(p.rpm) + ' RPM' : 'Below this range · ask') + '</td></tr>';
              }).join('') + '</table>';
          }
          html += '</div>' + beltNote();
          html += '<div class="note info"><b>' + esc(m.name) + '</b>' + esc(m.note) + '</div>';
          out.innerHTML = html;
        }
        function beltNote() {
          return '<div class="note info"><b>Which belt range is installed?</b>The belt range is changed only by staff. Read the speed for the range your lathe is set to, and ask an instructor/monitor if you are not sure.</div>';
        }
        bindSize(root, 'lt-size', calc);
        root.querySelector('#lt-mat').addEventListener('change', calc);
        bindSeg(root, 'tool', function (v) { tool = v; calc(); });
        bindSeg(root, 'op', function (v) { op = v; calc(); });
        calc();
      }
    };
  }

  function toolWoodLathe() {
    var W = T.woodLathe;
    return {
      title: 'Wood lathe speed dial', back: '#/tools',
      html:
        '<div class="note warn"><b>Always start at 1</b>Dial the speed down to the lowest setting before you turn the lathe on. Raise it one number at a time, standing out of the firing line.</div>' +
        '<label class="lbl" for="wl-work">Work</label><select class="field" id="wl-work">' +
        W.rows.map(function (r, i) { return '<option value="' + i + '">' + esc(r.work) + (r.dia !== 'Any' ? ' (' + esc(r.dia) + ')' : '') + '</option>'; }).join('') + '</select>' +
        '<label class="lbl">Tool</label>' + seg('tool', [['carbide', 'Carbide'], ['hss', 'HSS'], ['sand', 'Sandpaper']], 'carbide') +
        '<div id="wl-out"></div>' +
        '<h3>Rules for choosing a speed</h3><ul class="rules">' +
        '<li>The larger the diameter, the lower the speed.</li>' +
        '<li>Out-of-round, unbalanced or cracked-looking work gets the lowest speeds. Turn it round first.</li>' +
        '<li>If the lathe or the work vibrates, turn the speed down right away. If it doesn’t stop at a low setting, turn the lathe off and check the mounting.</li>' +
        '<li>Long, thin spindles can whip. Use a lower speed than the diameter alone suggests.</li>' +
        '<li>Carbide: stay at the middle to low end. If the tool chatters, turn the speed down, not up.</li>' +
        '<li>Sand one or two numbers lower than your final turning speed.</li></ul>' +
        footer('Ch. 15, §15.6'),
      mount: function (root) {
        var tool = 'carbide';
        function calc() {
          var r = W.rows[+root.querySelector('#wl-work').value];
          var drilling = /Drilling/.test(r.work);
          var v = drilling ? r.carbide : r[tool];
          var out = root.querySelector('#wl-out');
          out.innerHTML = '<div class="result blueprint"><div class="label">Speed dial setting (1–10)</div>' +
            '<div class="value">' + esc(v) + '</div><div class="sub">' +
            (drilling ? 'Drilling with the Morse taper drill chuck, regardless of work size.'
              : v === 'Do not sand' ? 'Don’t sand a blank that is still square or out of round.'
              : 'Start at the low end of the range.') + '</div></div>';
        }
        root.querySelector('#wl-work').addEventListener('change', calc);
        bindSeg(root, 'tool', function (v) { tool = v; calc(); });
        calc();
      }
    };
  }

  var TOOL_CHAPTER = { 'bandsaw': 3, 'drill': 2, 'mill': 16, 'metal-lathe': 17, 'wood-lathe': 15 };
  var TOOL_MACHINE = { 'bandsaw': 'Bandsaw', 'drill': 'Drill press', 'mill': 'Vertical mill', 'metal-lathe': 'Metal lathe', 'wood-lathe': 'Wood lathe' };
  function tool(id) {
    var view = ({ 'bandsaw': toolBandsaw, 'drill': toolDrill, 'mill': toolMill, 'metal-lathe': toolMetalLathe, 'wood-lathe': toolWoodLathe }[id] || notFound)();
    return toolNeedsCert(id) ? gated(view, TOOL_MACHINE[id], 'speed guide', TOOL_CHAPTER[id]) : view;
  }

  function notFound() {
    return { title: 'Not found', back: '#/', html: '<div class="card"><p>That page isn’t here.</p><a class="btn primary" href="#/">Go home</a></div>' };
  }

  /* ---------- router ---------- */
  var routes = [
    [/^#?\/?$/, home, 'home'],
    [/^#\/about$/, about, 'home'],
    [/^#\/checklists$/, checklistList, 'checklists'],
    [/^#\/checklist\/(\d+)$/, function (m) { return checklist(+m[1]); }, 'checklists'],
    [/^#\/quizzes$/, quizList, 'quizzes'],
    [/^#\/quiz\/(\d+)$/, function (m) { return quiz('ch', +m[1]); }, 'quizzes'],
    [/^#\/practice$/, function () { return quiz('practice'); }, 'quizzes'],
    [/^#\/cards$/, cardsList, 'cards'],
    [/^#\/cards\/(all|\d+)$/, function (m) { return cards(m[1]); }, 'cards'],
    [/^#\/tools$/, toolsList, 'tools'],
    [/^#\/tools\/([a-z-]+)$/, function (m) { return tool(m[1]); }, 'tools']
  ];

  function render() {
    closeDrawing();
    var h = location.hash || '#/';
    var view = null, tab = 'home';
    for (var i = 0; i < routes.length; i++) {
      var m = h.match(routes[i][0]);
      if (m) { view = routes[i][1](m); tab = routes[i][2]; break; }
    }
    if (!view) view = notFound();
    titleEl.textContent = view.title || 'Shop Guide';
    fitTitle();
    document.title = (view.title ? view.title + ' · ' : '') + 'Shop Guide';
    backBtn.hidden = !view.back;
    backBtn.onclick = function () { location.hash = view.back; };
    document.querySelectorAll('.tabs a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-tab') === tab); });
    // Replace the main element so old event listeners are dropped
    var fresh = app.cloneNode(false);
    app.parentNode.replaceChild(fresh, app);
    app = fresh;
    app.innerHTML = view.html || '';
    if (view.mount) view.mount(app);
    window.scrollTo(0, 0);
  }

  // The display font is used for the page title only when the whole title fits; otherwise the plain font is used.
  function fitTitle() {
    titleEl.classList.add('display');
    if (titleEl.scrollWidth > titleEl.clientWidth + 1) titleEl.classList.remove('display');
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);
  window.addEventListener('resize', fitTitle);

  window.addEventListener('hashchange', render);
  render();

  /* ---------- offline support ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode unavailable here */ });
    });
  }

  // Exposed for the build checks only
  window.__fitm = { parseSize: parseSize, millRpm: millRpm, latheRpm: latheRpm, pickSetting: pickSetting };
})();
