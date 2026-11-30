/* Shared Figma FX layer. Tiny, dependency-free, deferred.
   Desktop-only effects are gated on (hover: hover) and (pointer: fine),
   so touch devices never pay for them. */
(function () {
  "use strict";

  var SELECTABLE = ".work-cell, .card, .stat-cell, .spec-cell, .step-cell, .laurel-cell, .exp-row, .continent-cell, .mini-stat, .book-cell, .watch-cell, .media-plate, .poster-card, .glyph-tile";
  var MEASURABLE = SELECTABLE + ", main h1, main h2, header h1, .figma-btn, .section-more-link, .masthead-subbar, .masthead-name-shell, .footer-icon-grid, .tab-bar, .meta-strip";
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  /* ---------- Toast + copy email (all devices) ---------- */
  var toastEl = null;
  var toastTimer = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "fx-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    requestAnimationFrame(function () { toastEl.classList.add("is-on"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2200);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".footer-email");
    if (!a || !navigator.clipboard) return;
    var email = (a.getAttribute("href") || "").replace(/^mailto:/, "").split("?")[0];
    if (!email) return;
    navigator.clipboard.writeText(email).then(function () {
      toast("Copied " + email + " to clipboard");
    }).catch(function () {});
  });

  if (!finePointer) return;

  /* ---------- W x H dimension pill ---------- */
  var dim = document.createElement("div");
  dim.className = "fx-dim";
  dim.setAttribute("aria-hidden", "true");
  document.body.appendChild(dim);
  var dimTarget = null;
  var dimRaf = 0;

  function placeDim() {
    dimRaf = 0;
    if (!dimTarget) return;
    var r = dimTarget.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) { dim.classList.remove("is-on"); return; }
    var y = r.bottom + 8;
    if (y + 22 > window.innerHeight) y = r.bottom - 28;
    dim.textContent = Math.round(r.width) + " \u00d7 " + Math.round(r.height);
    dim.style.setProperty("--x", Math.round(r.left + r.width / 2) + "px");
    dim.style.setProperty("--y", Math.round(y) + "px");
    dim.classList.add("is-on");
  }
  function schedDim() { if (!dimRaf) dimRaf = requestAnimationFrame(placeDim); }

  document.addEventListener("pointerover", function (e) {
    if (measuring) return;
    var t = e.target.closest && e.target.closest(SELECTABLE);
    if (t === dimTarget) return;
    dimTarget = t;
    if (!t) { dim.classList.remove("is-on"); return; }
    schedDim();
  }, { passive: true });
  document.addEventListener("pointerleave", function () {
    dimTarget = null; dim.classList.remove("is-on");
  });
  window.addEventListener("scroll", function () {
    if (dimTarget) schedDim();
    if (measuring) schedMeasure();
  }, { passive: true });

  /* ---------- Option / Alt red-line spacing inspector ---------- */
  var SVGNS = "http://www.w3.org/2000/svg";
  var svg = null;
  var measuring = false;
  var candidates = [];
  var px = 0, py = 0, mRaf = 0;

  function ensureSvg() {
    if (svg) return;
    svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "fx-measure");
    svg.setAttribute("aria-hidden", "true");
    document.body.appendChild(svg);
  }
  function el(name, attrs) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    svg.appendChild(n);
    return n;
  }
  function tag(x, y, text) {
    var w = text.length * 6.2 + 10;
    el("rect", { x: x - w / 2, y: y - 8, width: w, height: 16, rx: 2, class: "fx-tag-bg" });
    var t = el("text", { x: x, y: y + 3.5, "text-anchor": "middle", class: "fx-tag" });
    t.textContent = text;
  }
  function visible(r) {
    return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  }

  function drawMeasure() {
    mRaf = 0;
    if (!measuring || !svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var hit = document.elementFromPoint(px, py);
    var t = hit && hit.closest && hit.closest(MEASURABLE);
    if (!t) return;
    var a = t.getBoundingClientRect();
    el("rect", { x: a.left + 0.5, y: a.top + 0.5, width: a.width - 1, height: a.height - 1, class: "fx-box" });

    var best = { up: null, down: null, left: null, right: null };
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (c === t || c.contains(t) || t.contains(c)) continue;
      var b = c.getBoundingClientRect();
      if (!visible(b)) continue;
      var hOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      var vOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (hOverlap > 0) {
        if (b.bottom <= a.top) { var g = a.top - b.bottom; if (!best.up || g < best.up.g) best.up = { g: g, b: b }; }
        if (b.top >= a.bottom) { var g2 = b.top - a.bottom; if (!best.down || g2 < best.down.g) best.down = { g: g2, b: b }; }
      }
      if (vOverlap > 0) {
        if (b.right <= a.left) { var g3 = a.left - b.right; if (!best.left || g3 < best.left.g) best.left = { g: g3, b: b }; }
        if (b.left >= a.right) { var g4 = b.left - a.right; if (!best.right || g4 < best.right.g) best.right = { g: g4, b: b }; }
      }
    }
    ["up", "down", "left", "right"].forEach(function (dir) {
      var m = best[dir];
      if (!m || m.g < 1) return;
      var b = m.b;
      el("rect", { x: b.left + 0.5, y: b.top + 0.5, width: b.width - 1, height: b.height - 1, class: "fx-box-n" });
      var label = Math.round(m.g) + "";
      if (dir === "up" || dir === "down") {
        var x = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2;
        var y1 = dir === "up" ? b.bottom : a.bottom;
        var y2 = dir === "up" ? a.top : b.top;
        el("line", { x1: x, y1: y1, x2: x, y2: y2, class: "fx-line" });
        tag(x, (y1 + y2) / 2, label);
      } else {
        var y = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2;
        var x1 = dir === "left" ? b.right : a.right;
        var x2 = dir === "left" ? a.left : b.left;
        el("line", { x1: x1, y1: y, x2: x2, y2: y, class: "fx-line" });
        tag((x1 + x2) / 2, y, label);
      }
    });
  }
  function schedMeasure() { if (!mRaf) mRaf = requestAnimationFrame(drawMeasure); }

  function startMeasure() {
    if (measuring) return;
    measuring = true;
    ensureSvg();
    candidates = Array.prototype.slice.call(document.querySelectorAll(MEASURABLE));
    svg.classList.add("is-on");
    document.body.classList.add("fx-measuring");
    dim.classList.remove("is-on");
    schedMeasure();
  }
  function stopMeasure() {
    if (!measuring) return;
    measuring = false;
    candidates = [];
    if (svg) { svg.classList.remove("is-on"); while (svg.firstChild) svg.removeChild(svg.firstChild); }
    document.body.classList.remove("fx-measuring");
  }

  document.addEventListener("pointermove", function (e) {
    px = e.clientX; py = e.clientY;
    if (measuring) schedMeasure();
  }, { passive: true });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Alt") { e.preventDefault(); startMeasure(); }
  });
  window.addEventListener("keyup", function (e) { if (e.key === "Alt") stopMeasure(); });
  window.addEventListener("blur", stopMeasure);

  /* Footer hint so people discover the inspector */
  var base = document.querySelector(".footer-base");
  if (base) {
    var hint = document.createElement("span");
    hint.className = "fx-hint";
    hint.innerHTML = "Hold <kbd>" + (isMac ? "\u2325 Option" : "Alt") + "</kbd> to inspect spacing";
    base.insertBefore(hint, base.lastElementChild);
  }
})();
