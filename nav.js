// ============================================================
// LOKI, INSIDE OUT — Shared navigation + helpers
// Loaded on every page. Pure static, works on file:// protocol.
//
// Page contract:
//   <body data-chapter="N">           N = 0 (index) .. 10
//   <div id="site-nav"></div>         top navigation injected here
//   <div class="page-nav" data-page-nav></div>   prev/next (top AND bottom)
//   <div id="site-footer"></div>      footer injected here
//   <script src="./nav.js"></script>  loaded before chapter scripts
//
// Exposes window.LokiShared = { CHAPTERS, onVisible, rafLoop,
//   reducedMotion(), isMobile(), hexPath, COLORS }
// ============================================================

(function () {
  'use strict';

  var CHAPTERS = [
    { num: 0,  file: 'index.html',              title: 'Loki, Inside Out',                          short: 'Home',  time: null },
    { num: 1,  file: 'ch1-what-is-loki.html',   title: 'What is Loki?',                             short: 'Ch 1',  time: '~10 min' },
    { num: 2,  file: 'ch2-log-lifecycle.html',  title: 'The Log Lifecycle',                         short: 'Ch 2',  time: '~12 min' },
    { num: 3,  file: 'ch3-loki2-arch.html',     title: 'Loki 2.x Architecture — The BoltDB Era',    short: 'Ch 3',  time: '~18 min' },
    { num: 4,  file: 'ch4-boltdb-deep.html',    title: 'BoltDB Shipper & Chunk Format Deep Dive',   short: 'Ch 4',  time: '~20 min' },
    { num: 5,  file: 'ch5-why-tsdb.html',       title: "Why BoltDB Wasn't Enough",                  short: 'Ch 5',  time: '~14 min' },
    { num: 6,  file: 'ch6-tsdb-internals.html', title: 'TSDB Internals — The New Index Engine',     short: 'Ch 6',  time: '~16 min' },
    { num: 7,  file: 'ch7-loki3-arch.html',     title: 'Loki 3.x Architecture — The TSDB Era',      short: 'Ch 7',  time: '~16 min' },
    { num: 8,  file: 'ch8-new-features.html',   title: 'New in Loki 3.x',                           short: 'Ch 8',  time: '~18 min' },
    { num: 9,  file: 'ch9-logql.html',          title: 'LogQL — The Query Language',                short: 'Ch 9',  time: '~20 min' },
    { num: 10, file: 'ch10-deployment.html',    title: 'Deployment Modes',                          short: 'Ch 10', time: '~12 min' }
  ];

  var current = parseInt(document.body.getAttribute('data-chapter') || '0', 10);
  var TOTAL_CHAPTERS = CHAPTERS.length - 1; // 10 content chapters

  // ---------- visited-chapter tracking (localStorage) ----------
  var VISITED_KEY = 'loki-inside-out-visited';
  var visited = [];
  try { visited = JSON.parse(localStorage.getItem(VISITED_KEY) || '[]'); } catch (e) { visited = []; }
  if (current > 0 && visited.indexOf(current) === -1) {
    visited.push(current);
    try { localStorage.setItem(VISITED_KEY, JSON.stringify(visited)); } catch (e) { /* private mode */ }
  }

  // ---------- top navigation ----------
  var navRoot = document.getElementById('site-nav');
  if (navRoot) {
    var links = CHAPTERS.map(function (ch) {
      var cls = 'nav-link';
      if (ch.num === current) cls += ' active';
      if (ch.num > 0 && visited.indexOf(ch.num) !== -1) cls += ' visited';
      var label = ch.num === 0 ? 'Home' : ch.short;
      return '<a class="' + cls + '" href="./' + ch.file + '" aria-label="' + ch.title + '">' + label + '</a>';
    }).join('');

    navRoot.innerHTML =
      '<nav class="topnav" aria-label="Chapters">' +
      '  <div class="topnav-inner">' +
      '    <a class="brand" href="./index.html">Loki, <span class="brand-accent">Inside Out</span></a>' +
      '    <button class="hamburger" aria-label="Toggle chapter menu" aria-expanded="false">&#9776;</button>' +
      '    <div class="nav-links">' + links + '</div>' +
      '  </div>' +
      '</nav>';

    var burger = navRoot.querySelector('.hamburger');
    var linkBox = navRoot.querySelector('.nav-links');
    burger.addEventListener('click', function () {
      var open = linkBox.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
  }

  // ---------- prev / next page nav ----------
  var pageNavs = document.querySelectorAll('[data-page-nav]');
  if (current >= 0 && pageNavs.length) {
    var prev = CHAPTERS[current - 1] || null;        // index.html is "prev" of ch1
    var next = CHAPTERS[current + 1] || null;
    var progress = current > 0
      ? '<span class="chapter-progress">Chapter ' + current + ' of ' + TOTAL_CHAPTERS + '</span>'
      : '<span class="chapter-progress">' + TOTAL_CHAPTERS + ' chapters</span>';

    var prevHtml = prev
      ? '<a class="btn-nav" href="./' + prev.file + '">&larr; ' + (prev.num === 0 ? 'Home' : 'Ch ' + prev.num + ': ' + prev.title) + '</a>'
      : '<span class="btn-nav disabled" aria-hidden="true">&larr;</span>';
    var nextHtml = next
      ? '<a class="btn-nav" href="./' + next.file + '">Ch ' + next.num + ': ' + next.title + ' &rarr;</a>'
      : '<span class="btn-nav disabled" aria-hidden="true">&rarr;</span>';

    pageNavs.forEach(function (el) {
      el.innerHTML = prevHtml + progress + nextHtml;
    });
  }

  // ---------- footer ----------
  var footerRoot = document.getElementById('site-footer');
  if (footerRoot) {
    footerRoot.innerHTML =
      '<footer class="site-footer">' +
      '  <p>Loki, Inside Out — a visual journey through Grafana Loki’s internals.</p>' +
      '  <p>Built from Loki’s open-source code and <a href="https://grafana.com/docs/loki/latest/" rel="noopener">official documentation</a>. All simulations run locally in your browser.</p>' +
      '</footer>';
  }

  // ---------- shared helpers ----------

  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  /**
   * onVisible(elOrSelector, opts)
   * IntersectionObserver wrapper — the required gate for ALL animations.
   *   opts.enter(el)  called when element scrolls into view
   *   opts.exit(el)   called when it leaves view (pause animations here)
   *   opts.once       if true, unobserve after first enter
   *   opts.threshold  default 0.15
   */
  function onVisible(elOrSelector, opts) {
    opts = opts || {};
    var els = typeof elOrSelector === 'string'
      ? Array.prototype.slice.call(document.querySelectorAll(elOrSelector))
      : [elOrSelector];
    if (!els.length || !els[0]) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { if (opts.enter) opts.enter(el); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (opts.enter) opts.enter(entry.target);
          if (opts.once) io.unobserve(entry.target);
        } else if (opts.exit) {
          opts.exit(entry.target);
        }
      });
    }, { threshold: opts.threshold != null ? opts.threshold : 0.15 });
    els.forEach(function (el) { io.observe(el); });
  }

  /**
   * rafLoop(stepFn) -> { start, stop, running }
   * requestAnimationFrame loop capped at ~60fps that skips frames while the
   * tab is hidden. stepFn(dtMs) receives elapsed ms since previous frame.
   */
  function rafLoop(stepFn) {
    var handle = null, last = null;
    function frame(ts) {
      handle = requestAnimationFrame(frame);
      if (document.hidden) { last = null; return; }
      if (last == null) { last = ts; return; }
      var dt = ts - last;
      if (dt < 14) return; // ~60fps cap
      last = ts;
      stepFn(dt);
    }
    return {
      start: function () { if (handle == null) handle = requestAnimationFrame(frame); },
      stop: function () { if (handle != null) { cancelAnimationFrame(handle); handle = null; last = null; } },
      running: function () { return handle != null; }
    };
  }

  /** Flat-top hexagon SVG path string centered at (cx, cy) with "radius" r. */
  function hexPath(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var a = (Math.PI / 180) * (60 * i);
      pts.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2));
    }
    return 'M' + pts.join('L') + 'Z';
  }

  window.LokiShared = {
    CHAPTERS: CHAPTERS,
    onVisible: onVisible,
    rafLoop: rafLoop,
    hexPath: hexPath,
    reducedMotion: function () { return !!(motionQuery && motionQuery.matches); },
    isMobile: function () { return window.innerWidth < 768; },
    COLORS: {
      bg: '#0d1117', surface: '#161b22', surfaceRaised: '#21262d', border: '#30363d',
      orange: '#f97316', blue: '#38bdf8', purple: '#a78bfa', green: '#34d399',
      warn: '#fbbf24', error: '#f87171',
      textPrimary: '#e6edf3', textSecondary: '#8b949e', textMuted: '#484f58'
    }
  };

  // ---------- generic scroll-reveal for .reveal elements ----------
  onVisible('.reveal', {
    enter: function (el) { el.classList.add('visible'); },
    once: true,
    threshold: 0.1
  });
})();
