/* ============================================================
   Liquid Glass UI · 底栏透镜引擎
   - 自动初始化 [data-glass-bar]
   - 参数来自 CSS：--lg-refraction-height / --lg-refraction-amount
   - data-mode="edge"（KernelSU 原版）| "lens"（整条都弯曲）
   ============================================================ */
(function () {
  'use strict';

  var supportsLens =
    typeof CSS !== 'undefined' && CSS.supports &&
    CSS.supports('backdrop-filter', 'url(#lg-lens)') &&
    /Chrome|Chromium/.test(navigator.userAgent) && !/Firefox/.test(navigator.userAgent);

  var shared = null;

  function ensureFilter() {
    if (shared) return shared;

    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';

    var filter = document.createElementNS(svgNS, 'filter');
    filter.setAttribute('id', 'lg-lens');
    filter.setAttribute('x', '-12%');
    filter.setAttribute('y', '-20%');
    filter.setAttribute('width', '124%');
    filter.setAttribute('height', '140%');
    filter.setAttribute('filterUnits', 'objectBoundingBox');
    filter.setAttribute('color-interpolation-filters', 'sRGB');

    var blur = document.createElementNS(svgNS, 'feGaussianBlur');
    blur.setAttribute('in', 'SourceGraphic');
    blur.setAttribute('stdDeviation', '0.4');
    blur.setAttribute('result', 'blur');

    var image = document.createElementNS(svgNS, 'feImage');
    image.setAttribute('id', 'lg-lens-map');
    image.setAttribute('result', 'map');
    image.setAttribute('preserveAspectRatio', 'none');

    var disp = document.createElementNS(svgNS, 'feDisplacementMap');
    disp.setAttribute('id', 'lg-lens-disp');
    disp.setAttribute('in', 'blur');
    disp.setAttribute('in2', 'map');
    disp.setAttribute('scale', '24');
    disp.setAttribute('xChannelSelector', 'R');
    disp.setAttribute('yChannelSelector', 'G');

    filter.appendChild(blur);
    filter.appendChild(image);
    filter.appendChild(disp);
    svg.appendChild(filter);
    document.body.appendChild(svg);

    var canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;
    canvas.style.display = 'none';
    document.body.appendChild(canvas);

    shared = {
      mapImage: image,
      disp: disp,
      canvas: canvas,
      ctx: canvas.getContext('2d', { willReadFrequently: true })
    };
    return shared;
  }

  function sdRoundedRect(px, py, hw, hh, r) {
    var qx = Math.abs(px) - hw + r;
    var qy = Math.abs(py) - hh + r;
    return Math.min(Math.max(qx, qy), 0) +
      Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
  }

  function init(bar) {
    var tabs = [].slice.call(bar.querySelectorAll('.lg-tab'));
    if (!tabs.length) return;

    var indicator = bar.querySelector('.lg-indicator');
    var pages = tabs.map(function (t) {
      return document.getElementById(t.getAttribute('aria-controls'));
    }).filter(Boolean);

    var cs = getComputedStyle(bar);
    var RH = parseFloat(cs.getPropertyValue('--lg-refraction-height')) || 24;
    var RA = parseFloat(cs.getPropertyValue('--lg-refraction-amount')) || 24;
    var PAD = parseFloat(cs.getPropertyValue('--lg-bar-pad')) || 4;
    var mode = bar.dataset.mode === 'lens' ? 'lens' : 'edge';

    var current = Math.max(0, tabs.findIndex(function (t) { return t.classList.contains('active'); }));
    var drag = null;
    var suppressUntil = 0;

    function tabWidth() {
      return Math.max(1, (bar.clientWidth - PAD * 2) / tabs.length);
    }

    function place(i, animate) {
      if (!indicator) return;
      var w = tabWidth();
      indicator.style.width = w + 'px';
      if (animate === false) indicator.style.transition = 'none';
      indicator.style.transform = 'translateX(' + (i * w) + 'px)';
      if (animate === false) requestAnimationFrame(function () { indicator.style.transition = ''; });
    }

    function select(i) {
      if (i < 0 || i >= tabs.length) return;
      current = i;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      pages.forEach(function (p) { p.classList.remove('active'); });
      var target = document.getElementById(tabs[i].getAttribute('aria-controls'));
      if (target) target.classList.add('active');
      place(i, true);
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        if (performance.now() < suppressUntil) return;
        select(i);
      });
    });

    if (indicator) {
      bar.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var w = tabWidth();
        drag = {
          startX: e.clientX, startY: e.clientY,
          base: current * w, tw: w, x: current * w, moved: false
        };
        bar.classList.add('pressing');
      });

      window.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var dx = e.clientX - drag.startX;
        var dy = e.clientY - drag.startY;
        if (!drag.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
          drag.moved = true;
          indicator.classList.add('dragging');
          bar.classList.remove('pressing');
        }
        if (!drag.moved) return;
        var max = (tabs.length - 1) * drag.tw;
        drag.x = Math.min(max, Math.max(0, drag.base + dx));
        indicator.style.transform = 'translateX(' + drag.x + 'px)';
        e.preventDefault();
      });

      function end() {
        bar.classList.remove('pressing');
        if (!drag) return;
        var d = drag;
        drag = null;
        indicator.classList.remove('dragging');
        if (!d.moved) return;
        suppressUntil = performance.now() + 350;
        select(Math.round(d.x / d.tw));
      }
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    }

    if (!supportsLens) {
      bar.classList.add('no-lens');
      place(current, false);
      return;
    }

    var f = ensureFilter();

    function rebuild() {
      var dpr = window.devicePixelRatio || 1;
      var w = Math.max(2, Math.round(bar.offsetWidth * dpr));
      var h = Math.max(2, Math.round(bar.offsetHeight * dpr));
      if (f.canvas.width !== w || f.canvas.height !== h) {
        f.canvas.width = w;
        f.canvas.height = h;
      }

      var hw = w / 2, hh = h / 2, r = hh;
      var R = RH * dpr;
      var amount = RA * dpr;

      var img = f.ctx.createImageData(w, h);
      var F = new Float32Array(w * h * 2);
      var maxMag = 1e-6;

      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          var cx = x - w / 2;
          var cy = y - h / 2;
          var ix = cx / w;
          var iy = cy / h;

          var sd = sdRoundedRect(cx, cy, hw, hh, r);
          var inside = -sd;
          var fx = 0, fy = 0;

          if (inside < R) {
            var t = 1 - inside / R;
            var cm = 1 - Math.sqrt(Math.max(0, 1 - t * t));
            var e = 0.75;
            var gx = sdRoundedRect(cx + e, cy, hw, hh, r) - sdRoundedRect(cx - e, cy, hw, hh, r);
            var gy = sdRoundedRect(cx, cy + e, hw, hh, r) - sdRoundedRect(cx, cy - e, hw, hh, r);
            var gl = Math.hypot(gx, gy) || 1;
            gx /= gl; gy /= gl;
            fx = -amount * cm * gx;
            fy = -amount * cm * gy;
          }

          if (mode === 'lens') {
            fx += amount * 0.8 * (0.25 - ix * ix);
            fy += amount * 0.5 * (0.25 - iy * iy);
          }

          var i = (y * w + x) * 2;
          F[i] = fx;
          F[i + 1] = fy;
          var m = Math.abs(fx) + Math.abs(fy);
          if (m > maxMag) maxMag = m;
        }
      }

      var M = maxMag;
      for (var p = 0; p < w * h; p++) {
        img.data[p * 4] = Math.round((F[p * 2] / (2 * M) + 0.5) * 255);
        img.data[p * 4 + 1] = Math.round((F[p * 2 + 1] / (2 * M) + 0.5) * 255);
        img.data[p * 4 + 2] = 128;
        img.data[p * 4 + 3] = 255;
      }
      f.ctx.putImageData(img, 0, 0);
      f.mapImage.setAttribute('href', f.canvas.toDataURL());
      f.mapImage.setAttribute('width', bar.offsetWidth);
      f.mapImage.setAttribute('height', bar.offsetHeight);
      f.disp.setAttribute('scale', 2 * M);
    }

    if (window.ResizeObserver) new ResizeObserver(rebuild).observe(bar);
    window.addEventListener('resize', rebuild);
    rebuild();
    place(current, false);
  }

  function boot() {
    [].slice.call(document.querySelectorAll('[data-glass-bar]')).forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.LiquidGlassBar = { init: init };
})();
