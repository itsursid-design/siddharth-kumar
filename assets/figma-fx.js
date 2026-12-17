/* ==========================================================================
   Shared Figma FX + UI3 Dev Mode + Mobile Touch Canvas Engine
   Zero dependencies, deferred, lazy-initialized DOM overlays, 60fps rAF loop.
   - Design Mode:
       * Desktop: 4-sided Figma Blue (#2F6BFF) hover frame + W x H pill,
         Hold Option / Alt (#F24822) redlines, Option+Click 2-layer pinning
       * Phone / Touch: Virtual [⌥ Inspect] touch-latch button for 1-tap &
         2-tap redline distance inspection without a physical keyboard
   - Figma Layout Grids & Rulers ([⊞ Guides] or Shift + G):
       * Authentic 4-col mobile / 8-col tablet / 12-col desktop coral column
         grid aligned to .wrap + top pixel ruler with active frame spec badge
   - Figma UI3 Dev Mode ([</> Dev Mode] or Shift + D):
       * Desktop (>= 1060px): Split-workspace docked Right Inspect Sidebar
       * Mobile (<= 1059px): Unified flush native bottom sheet with drag handle
         (peek / half / expanded), auto-scroll into upper canvas, zero overlap
   ========================================================================== */
(function () {
  "use strict";

  var SVGNS = "http://www.w3.org/2000/svg";
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  var CARD_SELECTOR = [
    ".work-cell", ".card", ".stat-cell", ".spec-cell", ".step-cell",
    ".laurel-cell", ".exp-row", ".continent-cell", ".mini-stat",
    ".book-cell", ".watch-cell", ".media-plate", ".poster-card",
    ".glyph-tile", ".ds-plate", ".explore-tile", ".quote-cell",
    ".impact-cell", ".showcase-cell", ".persona-pane", ".install-pane",
    ".schematic-card", ".sh-cell", ".email-card", ".story-quote-box",
    ".portrait-card", ".fx-email-card", ".fx-link-card"
  ].join(", ");

  var ATOMIC_SELECTOR = [
    "h1", "h2", "h3", "h4", "p", "blockquote", "figcaption", "li",
    "button", "input", "a.figma-btn", ".figma-btn", ".section-more-link",
    ".tab-btn", ".style-tab", ".style-pill-btn", ".pillar-tab", ".chip-btn",
    ".tester-chip", ".tester-swatch", ".tester-icon-btn", ".tester-slider-cell",
    ".copy-btn", ".preview-toggle", ".scenario-chip", ".token-pill",
    ".c-top", ".c-tag", ".c-media", ".c-foot",
    ".wc-top", ".wc-tag", ".wc-media", ".wc-title", ".wc-desc", ".wc-foot",
    ".lookaway-glass-tile", ".m-val", ".m-lbl",
    ".stat-num", ".stat-copy", ".spec-kicker",
    ".step-num", ".step-illus", ".step-text",
    ".book-cover-stage", ".book-title", ".book-author", ".book-num",
    ".watch-logo-stage", ".watch-title", ".watch-sub", ".watch-num",
    ".laurel-branch", ".laurel-title", ".laurel-org", ".laurel-date",
    ".exp-logo", ".exp-role", ".exp-desc", ".exp-year", ".ledger-row",
    ".portrait-card", ".portrait-caption", ".hero-eyebrow", ".hero-lead",
    ".project-lead", ".editorial-body", ".editorial-left",
    ".kicker", ".sec-kicker", ".sec-title", ".sec-sub",
    ".badge-free", ".badge-nda", ".nda-banner",
    ".callig-cell", ".life-photo",
    ".v2-video-frame", ".v2-media-bar", ".style-stage", ".widget-stage",
    ".standby-frame", ".standby-bar", ".quote-avatar", ".quote-text", ".quote-author",
    ".pillar-stage", ".schematic-row", ".schematic-pill",
    ".map-frame", ".map-pin", ".stakeholder-bar", ".summary-row",
    ".tester-toolbar", ".tester-stage", ".waterfall-row", ".glyph-loupe",
    ".glyph-loupe-char", ".glyph-loupe-foot", ".glyph-cell",
    ".hero-cover", ".hero-cover-media", ".jira-hero-cover",
    ".ds-banner-frame", ".flush-media-frame",
    ".specimen-stage-shell", ".specimen-controls", ".dist-control", ".motion-pane",
    ".nav-brand", ".brand", ".nav-brand-scroll", ".nav-tagline-top",
    ".top-nav a", ".masthead-name", ".masthead-subbar",
    ".design-at-google", ".subbar-craft",
    ".footer-h2", ".footer-email", ".fx-email-card", ".fx-email-copy",
    ".fx-link-card", ".footer-icon-grid a", ".footer-icon-grid",
    ".meta-item", ".meta-strip", ".tab-bar"
  ].join(", ");

  var MEDIA_FRAME_SELECTOR = [
    ".c-media", ".wc-media", ".book-cover-stage", ".watch-logo-stage",
    ".v2-video-frame", ".hero-cover", ".hero-cover-media",
    ".jira-hero-cover", ".ds-banner-frame", ".flush-media-frame",
    ".standby-frame", ".callig-cell", ".life-photo", ".quote-avatar",
    ".poster-card-img", ".glyph-tile-img", ".lookaway-glass-tile"
  ].join(", ");

  var PROJECT_ROUTES = {
    lookaway: "/siddharth-kumar/play/lookaway/",
    deadly: "/siddharth-kumar/play/deadly-sins/",
    widgets: "/siddharth-kumar/work/jira-widgets/",
    monitoring: "/siddharth-kumar/work/monitoring-command-center/",
    opsgenie: "/siddharth-kumar/work/opsgenie-migration/",
    stakeholder: "/siddharth-kumar/work/stakeholder-updates/"
  };

  var DECORATIVE_SKIP = ".figma-node, .btn-node, .guide-node, .masthead-fx, .m-char, .m-glyph, .fx-ready-badge";
  var FX_UI_SKIP = ".fx-inspect, .fx-float-dock, .fx-touch-pill, .fx-footer-tools, .fx-toast, .fx-measure, .fx-dim, .fx-guides-layer";

  /* ---------- State ---------- */
  var devMode = false;
  var altHeld = false;
  var touchAltLatched = false; /* Virtual Option latch for mobile/touch */
  var guidesOn = false;        /* Figma Layout Grid + Top Ruler (Shift + G) */
  var shiftHeld = false;
  var px = -1, py = -1;
  var dimTarget = null;
  var dimRaf = 0;
  var mRaf = 0;

  var anchorEl = null;
  var secondEl = null;         /* 2nd tapped target in touch 2-layer measure */
  var hoverEl = null;
  var highlightZone = "";
  var codeUnit = "px";
  var codeLang = "css";
  var panelCollapsed = false;
  var sheetExpanded = false;   /* Mobile bottom sheet half (40vh) vs expanded (66vh) */

  function isMobileSheetMode() {
    return window.innerWidth <= 1059;
  }

  function isMeasureActive() {
    return altHeld || touchAltLatched || devMode;
  }

  /* ---------- Toast + Copy Helper ---------- */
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
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2100);
  }

  function copyText(str, label) {
    if (!str || !navigator.clipboard) return;
    navigator.clipboard.writeText(str).then(function () {
      toast("Copied " + (label || str));
    }).catch(function () {});
  }

  var COPY_EMAIL_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7"/></svg>';
  var CHECK_EMAIL_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>';

  function flashEmailCopied(card, email) {
    copyText(email, email + " to clipboard");
    if (!card) return;
    var btn = card.querySelector(".fx-email-copy");
    if (!btn) return;
    btn.classList.add("is-copied");
    btn.innerHTML = CHECK_EMAIL_SVG;
    btn.setAttribute("data-fx-tip", "Copied!");
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(function () {
      btn.classList.remove("is-copied");
      btn.innerHTML = COPY_EMAIL_SVG;
      btn.setAttribute("data-fx-tip", "Copy email");
    }, 2000);
  }

  document.addEventListener("click", function (e) {
    if (devMode || touchAltLatched || altHeld) return;
    var copyBtn = e.target && e.target.closest && e.target.closest(".fx-email-copy");
    if (copyBtn) {
      e.preventDefault();
      var em = copyBtn.getAttribute("data-copy-email") || "uxd.siddharth@gmail.com";
      flashEmailCopied(copyBtn.closest(".fx-email-card"), em);
      return;
    }
    var a = e.target && e.target.closest && e.target.closest(".footer-email");
    if (!a) return;
    var email = (a.getAttribute("href") || "").replace(/^mailto:/, "").split("?")[0];
    if (email) copyText(email, email + " to clipboard");
  });

  /* ---------- Pixel-Exact Anchor Box & ::before Frame Calibration ---------- */
  function alignAllAnchorNodes() {
    var frames = document.querySelectorAll(".figma-frame");
    var cache = new Map();
    for (var f = 0; f < frames.length; f++) {
      var fr = frames[f];
      var fcs = window.getComputedStyle(fr);
      var fb = {
        t: Math.round(parseFloat(fcs.borderTopWidth) || 0),
        r: Math.round(parseFloat(fcs.borderRightWidth) || 0),
        b: Math.round(parseFloat(fcs.borderBottomWidth) || 0),
        l: Math.round(parseFloat(fcs.borderLeftWidth) || 0)
      };
      cache.set(fr, fb);
      fr.style.setProperty("--fx-bt", fb.t + "px");
      fr.style.setProperty("--fx-br", fb.r + "px");
      fr.style.setProperty("--fx-bb", fb.b + "px");
      fr.style.setProperty("--fx-bl", fb.l + "px");
    }

    var nodes = document.querySelectorAll(".figma-node, .guide-node, .btn-node");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var host = n.parentElement;
      if (!host) continue;
      var b = cache.get(host);
      if (!b) {
        var cs = window.getComputedStyle(host);
        b = {
          t: Math.round(parseFloat(cs.borderTopWidth) || 0),
          r: Math.round(parseFloat(cs.borderRightWidth) || 0),
          b: Math.round(parseFloat(cs.borderBottomWidth) || 0),
          l: Math.round(parseFloat(cs.borderLeftWidth) || 0)
        };
        cache.set(host, b);
      }
      var cl = n.classList;
      if (cl.contains("tl")) {
        n.style.setProperty("top", -(3 + b.t) + "px", "important");
        n.style.setProperty("left", -(3 + b.l) + "px", "important");
      } else if (cl.contains("tr")) {
        n.style.setProperty("top", -(3 + b.t) + "px", "important");
        n.style.setProperty("right", -(3 + b.r) + "px", "important");
      } else if (cl.contains("bl")) {
        n.style.setProperty("bottom", -(3 + b.b) + "px", "important");
        n.style.setProperty("left", -(3 + b.l) + "px", "important");
      } else if (cl.contains("br")) {
        n.style.setProperty("bottom", -(3 + b.b) + "px", "important");
        n.style.setProperty("right", -(3 + b.r) + "px", "important");
      }
    }
  }
  alignAllAnchorNodes();

  function isEditable(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName.toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
  }

  function canvasRightBound() {
    if (devMode && !panelCollapsed && window.innerWidth >= 1060) {
      return window.innerWidth - 312;
    }
    return window.innerWidth;
  }

  function canvasBottomBound() {
    if (devMode && isMobileSheetMode() && inspectEl) {
      var ir = inspectEl.getBoundingClientRect();
      if (ir.height > 0 && ir.top < window.innerHeight) {
        return Math.max(120, ir.top);
      }
    }
    return window.innerHeight;
  }

  /* ---------- W x H Dimension Pill (Design Mode Desktop Hover) ---------- */
  var dim = null;
  if (finePointer) {
    dim = document.createElement("div");
    dim.className = "fx-dim";
    dim.setAttribute("aria-hidden", "true");
    document.body.appendChild(dim);
  }

  function placeDim() {
    dimRaf = 0;
    if (!dim || !dimTarget || isMeasureActive()) {
      if (dim) dim.classList.remove("is-on");
      return;
    }
    var r = dimTarget.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > window.innerHeight) {
      dim.classList.remove("is-on");
      return;
    }
    var y = r.bottom + 8;
    if (y + 22 > window.innerHeight) y = r.bottom - 26;
    dim.textContent = Math.round(r.width) + " \u00d7 " + Math.round(r.height);
    dim.style.setProperty("--x", Math.round(r.left + r.width / 2) + "px");
    dim.style.setProperty("--y", Math.round(y) + "px");
    dim.classList.add("is-on");
  }
  function schedDim() {
    if (dim && !dimRaf) dimRaf = requestAnimationFrame(placeDim);
  }

  /* ---------- Authentic Figma Layout Grid & Top Ruler (Shift + G) ---------- */
  var guidesEl = null;
  var rulerMetaEl = null;

  function ensureGuidesLayer() {
    if (guidesEl) return;
    guidesEl = document.createElement("div");
    guidesEl.className = "fx-guides-layer";
    guidesEl.setAttribute("aria-hidden", "true");

    var colsHtml = "";
    for (var i = 0; i < 12; i++) colsHtml += '<div class="fx-grid-col"></div>';

    guidesEl.innerHTML =
      '<div class="fx-ruler-top">' +
        '<div class="fx-ruler-ticks"></div>' +
        '<span class="fx-ruler-meta"></span>' +
      '</div>' +
      '<div class="fx-grid-wrap">' + colsHtml + '</div>';

    rulerMetaEl = guidesEl.querySelector(".fx-ruler-meta");
    document.body.appendChild(guidesEl);
    updateRulerMeta();
  }

  function updateRulerMeta() {
    if (!rulerMetaEl) return;
    var w = Math.round(canvasRightBound());
    var h = Math.round(window.innerHeight);
    if (window.innerWidth <= 640) {
      rulerMetaEl.textContent = "Mobile \u00b7 4 col \u00b7 " + w + "\u00d7" + h;
    } else if (window.innerWidth <= 1059) {
      rulerMetaEl.textContent = "Tablet \u00b7 8 col \u00b7 " + w + "\u00d7" + h;
    } else {
      rulerMetaEl.textContent = "Desktop \u00b7 12 col \u00b7 " + w + "\u00d7" + h;
    }
  }

  function setGuides(on, silent) {
    if (guidesOn === on) return;
    guidesOn = on;
    if (guidesOn) {
      ensureGuidesLayer();
      updateRulerMeta();
      document.body.classList.add("fx-guides-on");
      if (!silent) {
        var cols = window.innerWidth <= 640 ? "4-column mobile" : (window.innerWidth <= 1059 ? "8-column tablet" : "12-column");
        toast("Layout Grid ON (" + cols + ")");
      }
    } else {
      document.body.classList.remove("fx-guides-on");
      if (!silent) toast("Layout Grid OFF");
    }
    syncModeUI();
  }

  /* ---------- Virtual Touch Option Latch (Phone / Touch Spacing Inspector) ---------- */
  function setTouchAlt(on, silent) {
    if (touchAltLatched === on) return;
    touchAltLatched = on;
    if (touchAltLatched) {
      if (devMode) setDevMode(false, true);
      ensureTouchPill();
      document.body.classList.add("fx-measuring", "fx-touch-alt");
      if (dim) dim.classList.remove("is-on");
      anchorEl = null;
      secondEl = null;
      schedCanvas();
      if (!silent) toast("\u2325 Inspect ON \u00b7 Tap 1st layer, then 2nd layer");
    } else {
      document.body.classList.remove("fx-measuring", "fx-touch-alt");
      anchorEl = null;
      secondEl = null;
      schedCanvas();
      if (!silent) toast("\u2325 Inspect OFF");
    }
    syncModeUI();
  }

  function findFirstVisibleCardOrHeading() {
    var pool = document.querySelectorAll(CARD_SELECTOR + ", h1, h2");
    for (var i = 0; i < pool.length; i++) {
      var r = pool[i].getBoundingClientRect();
      if (r.top >= 52 && r.bottom <= window.innerHeight - 60 && r.width > 20 && r.height > 16) {
        return pool[i];
      }
    }
    return pool[0] || null;
  }

  /* ---------- SVG Canvas Overlay ---------- */
  var svg = null;
  var svgLayer = null;
  var placedPills = [];

  function ensureSvg() {
    if (svg) return;
    svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "fx-measure");
    svg.setAttribute("aria-hidden", "true");

    var defs = document.createElementNS(SVGNS, "defs");
    var pat = document.createElementNS(SVGNS, "pattern");
    pat.setAttribute("id", "fxPadHatch");
    pat.setAttribute("width", "6");
    pat.setAttribute("height", "6");
    pat.setAttribute("patternUnits", "userSpaceOnUse");
    pat.setAttribute("patternTransform", "rotate(45)");
    var pRect = document.createElementNS(SVGNS, "rect");
    pRect.setAttribute("width", "6");
    pRect.setAttribute("height", "6");
    pRect.setAttribute("fill", "rgba(20, 174, 92, 0.06)");
    var pLine = document.createElementNS(SVGNS, "line");
    pLine.setAttribute("x1", "0");
    pLine.setAttribute("y1", "0");
    pLine.setAttribute("x2", "0");
    pLine.setAttribute("y2", "6");
    pLine.setAttribute("stroke", "rgba(20, 174, 92, 0.24)");
    pLine.setAttribute("stroke-width", "1.5");
    pat.appendChild(pRect);
    pat.appendChild(pLine);
    defs.appendChild(pat);
    svg.appendChild(defs);

    svgLayer = document.createElementNS(SVGNS, "g");
    svg.appendChild(svgLayer);
    document.body.appendChild(svg);
  }

  function clearSvg() {
    placedPills = [];
    if (devMode) {
      var badges = document.querySelectorAll(".fx-ready-badge");
      for (var i = 0; i < badges.length; i++) {
        var br = badges[i].getBoundingClientRect();
        if (br.width > 0 && br.height > 0 && br.bottom > 0 && br.top < window.innerHeight) {
          placedPills.push({ l: br.left, r: br.right, t: br.top, b: br.bottom });
        }
      }
    }
    if (!svgLayer) return;
    while (svgLayer.firstChild) svgLayer.removeChild(svgLayer.firstChild);
  }

  function sEl(name, attrs) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    svgLayer.appendChild(n);
    return n;
  }

  function rectVisible(r) {
    var maxX = canvasRightBound();
    return r.width >= 3 && r.height >= 3 &&
      r.bottom > -20 && r.top < window.innerHeight + 20 &&
      r.right > -20 && r.left < maxX + 20;
  }

  function sameRect(a, b, tol) {
    var t = tol || 1.5;
    return Math.abs(a.left - b.left) <= t &&
           Math.abs(a.top - b.top) <= t &&
           Math.abs(a.width - b.width) <= t &&
           Math.abs(a.height - b.height) <= t;
  }

  /* ---------- Universal Smart Layer Resolver ---------- */
  function isPageShell(el, r) {
    if (!el || el === document.body || el === document.documentElement) return true;
    var tag = el.tagName.toLowerCase();
    if (tag === "main") return true;
    var maxW = canvasRightBound();
    if (el.classList && el.classList.contains("wrap") && r.height > window.innerHeight * 0.85) return true;
    if (r.width >= maxW * 0.95 && r.height >= window.innerHeight * 1.35) return true;
    return false;
  }

  function resolveLayer(rawHit, preferCard) {
    if (!rawHit || !rawHit.tagName) return null;
    if (rawHit.closest && rawHit.closest(FX_UI_SKIP)) return null;

    var cur = rawHit;
    var dec = cur.closest && cur.closest(DECORATIVE_SKIP);
    if (dec && dec.parentElement) cur = dec.parentElement;

    if (cur.namespaceURI === SVGNS || (cur.closest && cur.closest("svg"))) {
      var svgRoot = cur.tagName.toLowerCase() === "svg" ? cur : cur.closest("svg");
      if (svgRoot) {
        var pBtn = svgRoot.parentElement;
        if (pBtn) {
          var pr = pBtn.getBoundingClientRect();
          if (pr.width <= 84 && pr.height <= 84) cur = pBtn;
          else cur = svgRoot;
        } else {
          cur = svgRoot;
        }
      }
    }

    if (preferCard && cur.closest) {
      var card = cur.closest(CARD_SELECTOR);
      if (card) return card;
    }

    var tag = cur.tagName.toLowerCase();
    if ((tag === "img" || tag === "video" || tag === "canvas") && cur.closest) {
      var mf = cur.closest(MEDIA_FRAME_SELECTOR);
      if (mf) {
        var mr = mf.getBoundingClientRect();
        var cr = cur.getBoundingClientRect();
        if (Math.abs(cr.width - mr.width) <= mr.width * 0.12 &&
            Math.abs(cr.height - mr.height) <= mr.height * 0.12) {
          cur = mf;
        }
      } else if (cur.parentElement && cur.parentElement.classList && cur.parentElement.classList.contains("portrait-card")) {
        cur = cur.parentElement;
      }
    }

    while (cur && cur !== document.body) {
      var tName = cur.tagName.toLowerCase();
      if (tName === "em" || tName === "i" || tName === "b" || tName === "br" || tName === "wbr") {
        cur = cur.parentElement;
        continue;
      }
      if (tName === "span" && !cur.matches(ATOMIC_SELECTOR)) {
        var p = cur.parentElement;
        if (p) {
          var pcs = window.getComputedStyle(p);
          var ccs = window.getComputedStyle(cur);
          var isFlexItem = pcs.display.indexOf("flex") !== -1 || pcs.display.indexOf("grid") !== -1;
          var hasPillBox = (parseFloat(ccs.borderTopWidth) > 0 && ccs.borderTopStyle !== "none") ||
                           (ccs.backgroundColor && ccs.backgroundColor !== "rgba(0, 0, 0, 0)" && ccs.backgroundColor !== "transparent");
          if (!isFlexItem && !hasPillBox) {
            cur = p;
            continue;
          }
        }
      }
      break;
    }

    if (!cur || cur === document.body || cur === document.documentElement) return null;

    var rect = cur.getBoundingClientRect();
    while (cur.parentElement && cur.parentElement !== document.body) {
      if (cur.classList && cur.classList.contains("figma-frame")) break;
      if (cur.matches && cur.matches(CARD_SELECTOR)) break;
      var par = cur.parentElement;
      var pRect = par.getBoundingClientRect();
      if (sameRect(rect, pRect, 1.5) && !isPageShell(par, pRect)) {
        cur = par;
        rect = pRect;
      } else {
        break;
      }
    }

    if (rect.width < 4 || rect.height < 4 || isPageShell(cur, rect)) return null;
    return cur;
  }

  /* ---------- Scope-Aware Hierarchy & Sibling Collector ---------- */
  function getVisibleChildren(container, excludeEl) {
    var out = [];
    if (!container || !container.children) return out;
    var kids = container.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === excludeEl) continue;
      if (k.matches && (k.matches(DECORATIVE_SKIP) || k.matches(FX_UI_SKIP))) continue;
      var cs = window.getComputedStyle(k);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      if (cs.display === "contents") {
        var sub = getVisibleChildren(k, excludeEl);
        for (var j = 0; j < sub.length; j++) out.push(sub[j]);
        continue;
      }
      var r = k.getBoundingClientRect();
      if (r.width < 3 || r.height < 3) continue;
      out.push({ el: k, r: r });
    }
    return out;
  }

  function containsRect(outer, inner, tol) {
    var t = tol || 2;
    return outer.left <= inner.left + t &&
           outer.right >= inner.right - t &&
           outer.top <= inner.top + t &&
           outer.bottom >= inner.bottom - t;
  }

  /* ---------- Multi-Directional Collision-Free SVG Drawing Primitives ---------- */
  function pillsOverlap(a, b) {
    return !(a.r + 3 < b.l || a.l - 3 > b.r || a.b + 3 < b.t || a.t - 3 > b.b);
  }

  function hasAnyPillCollision(box) {
    for (var i = 0; i < placedPills.length; i++) {
      if (pillsOverlap(box, placedPills[i])) return true;
    }
    return false;
  }

  function drawPill(x, y, text, bgClass, isMono) {
    var charW = isMono ? 6.1 : 5.9;
    var w = Math.max(20, Math.round(text.length * charW + 10));
    var h = 16;
    var maxX = canvasRightBound();
    var maxY = canvasBottomBound();
    var minY = guidesOn ? 72 : 54;

    function clampCenter(px0, py0) {
      return {
        cx: Math.max(w / 2 + 3, Math.min(maxX - w / 2 - 3, px0)),
        cy: Math.max(minY + h / 2, Math.min(maxY - h / 2 - 4, py0))
      };
    }

    var base = clampCenter(x, y);
    var candidates = [
      [base.cx, base.cy],
      [base.cx + w + 6, base.cy],
      [base.cx - w - 6, base.cy],
      [base.cx, base.cy - h - 5],
      [base.cx, base.cy + h + 5],
      [base.cx + w + 6, base.cy - h - 5],
      [base.cx + w + 6, base.cy + h + 5]
    ];

    var chosen = clampCenter(x, y);
    var chosenBox = { l: chosen.cx - w / 2, r: chosen.cx + w / 2, t: chosen.cy - h / 2, b: chosen.cy + h / 2 };

    for (var c = 0; c < candidates.length; c++) {
      var pt = clampCenter(candidates[c][0], candidates[c][1]);
      var box = { l: pt.cx - w / 2, r: pt.cx + w / 2, t: pt.cy - h / 2, b: pt.cy + h / 2 };
      if (!hasAnyPillCollision(box)) {
        chosen = pt;
        chosenBox = box;
        break;
      }
    }
    placedPills.push(chosenBox);

    sEl("rect", {
      x: (chosen.cx - w / 2).toFixed(1),
      y: (chosen.cy - h / 2).toFixed(1),
      width: w,
      height: h,
      rx: 3,
      class: bgClass || "fx-tag-bg"
    });
    var t = sEl("text", {
      x: chosen.cx.toFixed(1),
      y: (chosen.cy + 3.5).toFixed(1),
      "text-anchor": "middle",
      class: isMono ? "fx-layer-pill-text" : "fx-tag"
    });
    t.textContent = text;
  }

  function fmtVal(pxVal) {
    var v = Math.round(pxVal);
    if (devMode && codeUnit === "rem") {
      var rem = +(v / 15).toFixed(2);
      return rem + "rem";
    }
    return v + "";
  }

  function drawVLine(x, y1, y2, label, preferOutside) {
    var top = Math.min(y1, y2);
    var bot = Math.max(y1, y2);
    var gap = bot - top;
    if (gap < 1) return;
    var rx = Math.round(x) + 0.5;
    sEl("line", { x1: rx, y1: top, x2: rx, y2: bot, class: "fx-line" });
    sEl("line", { x1: rx - 3.5, y1: top + 0.5, x2: rx + 3.5, y2: top + 0.5, class: "fx-cap" });
    sEl("line", { x1: rx - 3.5, y1: bot - 0.5, x2: rx + 3.5, y2: bot - 0.5, class: "fx-cap" });

    var midY = (top + bot) / 2;
    var pillX = rx;
    var pillY = midY;
    if (gap < 18) {
      if (preferOutside === "above") pillY = top - 11;
      else if (preferOutside === "below") pillY = bot + 11;
      else pillX = rx + 22;
    }
    drawPill(pillX, pillY, label, "fx-tag-bg", false);
  }

  function drawHLine(x1, x2, y, label) {
    var left = Math.min(x1, x2);
    var right = Math.max(x1, x2);
    var gap = right - left;
    if (gap < 1) return;
    var ry = Math.round(y) + 0.5;
    sEl("line", { x1: left, y1: ry, x2: right, y2: ry, class: "fx-line" });
    sEl("line", { x1: left + 0.5, y1: ry - 3.5, x2: left + 0.5, y2: ry + 3.5, class: "fx-cap" });
    sEl("line", { x1: right - 0.5, y1: ry - 3.5, x2: right - 0.5, y2: ry + 3.5, class: "fx-cap" });
    var midX = (left + right) / 2;
    var pillY = gap < 28 ? ry - 13 : ry;
    drawPill(midX, pillY, label, "fx-tag-bg", false);
  }

  function drawSelectionHandles(r, isGreen) {
    var cls = isGreen ? "fx-handle-green" : "fx-handle-blue";
    var l = Math.round(r.left);
    var t = Math.round(r.top);
    var rr = Math.round(r.right);
    var bb = Math.round(r.bottom);
    var pts = [
      [l - 3, t - 3], [rr - 5, t - 3],
      [l - 3, bb - 5], [rr - 5, bb - 5]
    ];
    for (var i = 0; i < pts.length; i++) {
      sEl("rect", {
        x: pts[i][0],
        y: pts[i][1],
        width: 8,
        height: 8,
        class: cls
      });
    }
  }

  function drawPaddingBands(el, r, mode) {
    var cs = window.getComputedStyle(el);
    var pt = parseFloat(cs.paddingTop) || 0;
    var pr = parseFloat(cs.paddingRight) || 0;
    var pb = parseFloat(cs.paddingBottom) || 0;
    var pl = parseFloat(cs.paddingLeft) || 0;
    var cls = mode === "hi" ? "fx-pad-zone-hi" : "fx-pad-zone";
    if (pt >= 2) sEl("rect", { x: r.left, y: r.top, width: r.width, height: Math.min(pt, r.height), class: cls });
    if (pb >= 2) sEl("rect", { x: r.left, y: Math.max(r.top, r.bottom - pb), width: r.width, height: Math.min(pb, r.height), class: cls });
    var midH = Math.max(0, r.height - pt - pb);
    if (pl >= 2 && midH > 0) sEl("rect", { x: r.left, y: r.top + pt, width: Math.min(pl, r.width), height: midH, class: cls });
    if (pr >= 2 && midH > 0) sEl("rect", { x: Math.max(r.left, r.right - pr), y: r.top + pt, width: Math.min(pr, r.width), height: midH, class: cls });
  }

  function drawMarginBands(el, r) {
    var cs = window.getComputedStyle(el);
    var mt = Math.max(0, parseFloat(cs.marginTop) || 0);
    var mr = Math.max(0, parseFloat(cs.marginRight) || 0);
    var mb = Math.max(0, parseFloat(cs.marginBottom) || 0);
    var ml = Math.max(0, parseFloat(cs.marginLeft) || 0);
    if (mt >= 1) sEl("rect", { x: r.left, y: r.top - mt, width: r.width, height: mt, class: "fx-margin-zone-hi" });
    if (mb >= 1) sEl("rect", { x: r.left, y: r.bottom, width: r.width, height: mb, class: "fx-margin-zone-hi" });
    if (ml >= 1) sEl("rect", { x: r.left - ml, y: r.top, width: ml, height: r.height, class: "fx-margin-zone-hi" });
    if (mr >= 1) sEl("rect", { x: r.right, y: r.top, width: mr, height: r.height, class: "fx-margin-zone-hi" });
  }

  /* ---------- Two-Object Measurement (Anchor -> Hovered / 2nd Tapped) ---------- */
  function drawTwoLayerMeasure(anchor, target) {
    var a = anchor.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    if (!rectVisible(a) || !rectVisible(b)) return;

    sEl("rect", {
      x: Math.round(a.left) + 0.5,
      y: Math.round(a.top) + 0.5,
      width: Math.max(1, Math.round(a.width) - 1),
      height: Math.max(1, Math.round(a.height) - 1),
      class: devMode ? "fx-box-sel-green" : "fx-box-sel-blue"
    });
    drawSelectionHandles(a, devMode);

    sEl("rect", {
      x: Math.round(b.left) + 0.5,
      y: Math.round(b.top) + 0.5,
      width: Math.max(1, Math.round(b.width) - 1),
      height: Math.max(1, Math.round(b.height) - 1),
      class: "fx-box"
    });

    var aInB = anchor !== target && (target.contains(anchor) || (containsRect(b, a, 2) && b.width * b.height > a.width * a.height));
    var bInA = anchor !== target && (anchor.contains(target) || (containsRect(a, b, 2) && a.width * a.height > b.width * b.height));
    if (aInB || bInA) {
      var inner = aInB ? a : b;
      var outer = aInB ? b : a;
      var cx = inner.left + inner.width / 2;
      var cy = inner.top + inner.height / 2;
      if (inner.top - outer.top >= 1) drawVLine(cx, outer.top, inner.top, fmtVal(inner.top - outer.top), "above");
      if (outer.bottom - inner.bottom >= 1) drawVLine(cx, inner.bottom, outer.bottom, fmtVal(outer.bottom - inner.bottom), "below");
      if (inner.left - outer.left >= 1) drawHLine(outer.left, inner.left, cy, fmtVal(inner.left - outer.left));
      if (outer.right - inner.right >= 1) drawHLine(inner.right, outer.right, cy, fmtVal(outer.right - inner.right));
      return;
    }

    var hOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    var vOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);

    if (hOverlap > 0) {
      var xMid = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2;
      if (b.top >= a.bottom - 0.5) drawVLine(xMid, a.bottom, b.top, fmtVal(b.top - a.bottom));
      else if (a.top >= b.bottom - 0.5) drawVLine(xMid, b.bottom, a.top, fmtVal(a.top - b.bottom));
    }
    if (vOverlap > 0) {
      var yMid = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2;
      if (b.left >= a.right - 0.5) drawHLine(a.right, b.left, yMid, fmtVal(b.left - a.right));
      else if (a.left >= b.right - 0.5) drawHLine(b.right, a.left, yMid, fmtVal(a.left - b.right));
    }

    if (hOverlap <= 0 && vOverlap <= 0) {
      var bRight = b.left >= a.right;
      var bBelow = b.top >= a.bottom;
      var xAEdge = bRight ? a.right : a.left;
      var xBEdge = bRight ? b.left : b.right;
      var yAEdge = bBelow ? a.bottom : a.top;
      var yBEdge = bBelow ? b.top : b.bottom;
      var aMidY = a.top + a.height / 2;
      var bMidX = b.left + b.width / 2;

      sEl("line", { x1: xBEdge, y1: aMidY, x2: xBEdge, y2: bBelow ? b.top : b.bottom, class: "fx-proj" });
      drawHLine(xAEdge, xBEdge, aMidY, fmtVal(Math.abs(xBEdge - xAEdge)));

      sEl("line", { x1: bRight ? a.right : a.left, y1: yAEdge, x2: bMidX, y2: yAEdge, class: "fx-proj" });
      drawVLine(bMidX, yAEdge, yBEdge, fmtVal(Math.abs(yBEdge - yAEdge)));
    }
  }

  /* ---------- Single-Layer Smart 4-Way Inspector ---------- */
  function shortLayerLabel(el, r) {
    var tag = el.tagName.toLowerCase();
    var cls = "";
    if (el.classList && el.classList.length) {
      for (var i = 0; i < el.classList.length; i++) {
        var c = el.classList[i];
        if (c !== "active" && c !== "is-active" && c !== "is-wide" && c !== "figma-frame") {
          cls = "." + c;
          break;
        }
      }
    }
    return tag + cls + " \u00b7 " + Math.round(r.width) + "\u00d7" + Math.round(r.height);
  }

  function drawSingleLayerMeasure(target, isPinnedSelf) {
    var a = target.getBoundingClientRect();
    if (!rectVisible(a)) return;

    if (devMode && highlightZone && anchorEl === target) {
      if (highlightZone === "padding") drawPaddingBands(target, a, "hi");
      if (highlightZone === "margin") drawMarginBands(target, a);
    } else if (devMode) {
      drawPaddingBands(target, a, "soft");
    }

    var boxClass = isPinnedSelf
      ? (devMode ? "fx-box-sel-green" : "fx-box-sel-blue")
      : (devMode ? "fx-box-dev" : "fx-box");
    sEl("rect", {
      x: Math.round(a.left) + 0.5,
      y: Math.round(a.top) + 0.5,
      width: Math.max(1, Math.round(a.width) - 1),
      height: Math.max(1, Math.round(a.height) - 1),
      class: boxClass
    });
    if (isPinnedSelf) drawSelectionHandles(a, devMode);

    var pillTxt = devMode
      ? shortLayerLabel(target, a)
      : (Math.round(a.width) + " \u00d7 " + Math.round(a.height));
    var estW = pillTxt.length * (devMode ? 6.1 : 5.9) + 10;
    var pyTop = a.top >= 74 ? a.top - 11 : (a.bottom + 12 < canvasBottomBound() - 8 ? a.bottom + 11 : a.top + 11);
    var pillBg = devMode ? "fx-tag-bg-green" : (isPinnedSelf ? "fx-tag-bg-blue" : "fx-tag-bg-dark");
    drawPill(a.left + estW / 2, pyTop, pillTxt, pillBg, devMode);

    var best = { up: null, down: null, left: null, right: null };
    var flushBlocked = { up: false, down: false, left: false, right: false };
    var parentOutlines = [];

    var childNode = target;
    var anc = target.parentElement;
    var depth = 0;

    while (anc && anc !== document.documentElement && depth < 9) {
      var ancCs = window.getComputedStyle(anc);
      if (ancCs.display === "contents") {
        anc = anc.parentElement;
        continue;
      }

      var peers = getVisibleChildren(anc, childNode);
      for (var i = 0; i < peers.length; i++) {
        var b = peers[i].r;
        if (!rectVisible(b)) continue;
        var hOv = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var vOv = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);

        if (hOv > 3) {
          if (!best.up && !flushBlocked.up && b.bottom <= a.top + 2) {
            var gUp = a.top - b.bottom;
            if (gUp < 2.2) flushBlocked.up = true;
            else best.up = { kind: "sibling", g: gUp, r: b, x: (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2 };
          } else if (best.up && best.up.kind === "sibling" && b.bottom <= a.top + 2) {
            var gUp2 = a.top - b.bottom;
            if (gUp2 < 2.2) { best.up = null; flushBlocked.up = true; }
            else if (gUp2 < best.up.g) best.up = { kind: "sibling", g: gUp2, r: b, x: (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2 };
          }

          if (!best.down && !flushBlocked.down && b.top >= a.bottom - 2) {
            var gDn = b.top - a.bottom;
            if (gDn < 2.2) flushBlocked.down = true;
            else best.down = { kind: "sibling", g: gDn, r: b, x: (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2 };
          } else if (best.down && best.down.kind === "sibling" && b.top >= a.bottom - 2) {
            var gDn2 = b.top - a.bottom;
            if (gDn2 < 2.2) { best.down = null; flushBlocked.down = true; }
            else if (gDn2 < best.down.g) best.down = { kind: "sibling", g: gDn2, r: b, x: (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2 };
          }
        }

        if (vOv > 3) {
          if (!best.left && !flushBlocked.left && b.right <= a.left + 2) {
            var gLt = a.left - b.right;
            if (gLt < 2.2) flushBlocked.left = true;
            else best.left = { kind: "sibling", g: gLt, r: b, y: (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2 };
          } else if (best.left && best.left.kind === "sibling" && b.right <= a.left + 2) {
            var gLt2 = a.left - b.right;
            if (gLt2 < 2.2) { best.left = null; flushBlocked.left = true; }
            else if (gLt2 < best.left.g) best.left = { kind: "sibling", g: gLt2, r: b, y: (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2 };
          }

          if (!best.right && !flushBlocked.right && b.left >= a.right - 2) {
            var gRt = b.left - a.right;
            if (gRt < 2.2) flushBlocked.right = true;
            else best.right = { kind: "sibling", g: gRt, r: b, y: (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2 };
          } else if (best.right && best.right.kind === "sibling" && b.left >= a.right - 2) {
            var gRt2 = b.left - a.right;
            if (gRt2 < 2.2) { best.right = null; flushBlocked.right = true; }
            else if (gRt2 < best.right.g) best.right = { kind: "sibling", g: gRt2, r: b, y: (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2 };
          }
        }
      }

      var ar = anc.getBoundingClientRect();
      var isBody = anc === document.body;
      var bt = parseFloat(ancCs.borderTopWidth) || 0;
      var br = parseFloat(ancCs.borderRightWidth) || 0;
      var bb = parseFloat(ancCs.borderBottomWidth) || 0;
      var bl = parseFloat(ancCs.borderLeftWidth) || 0;
      var innerTop = ar.top + bt;
      var innerRight = isBody ? canvasRightBound() : (ar.right - br);
      var innerBot = ar.bottom - bb;
      var innerLeft = ar.left + bl;

      if (!best.up && !flushBlocked.up && !isBody && (a.top - innerTop) >= 3 && (a.top - innerTop) < 260) {
        best.up = { kind: "parent", g: a.top - innerTop, edge: innerTop };
        parentOutlines.push(ar);
      }
      if (!best.down && !flushBlocked.down && !isBody && (innerBot - a.bottom) >= 3 && (innerBot - a.bottom) < 260) {
        best.down = { kind: "parent", g: innerBot - a.bottom, edge: innerBot };
        parentOutlines.push(ar);
      }
      if (!best.left && !flushBlocked.left && (a.left - innerLeft) >= 3 && (a.left - innerLeft) < 360) {
        best.left = { kind: "parent", g: a.left - innerLeft, edge: innerLeft };
        if (!isBody) parentOutlines.push(ar);
      }
      if (!best.right && !flushBlocked.right && (innerRight - a.right) >= 3 && (innerRight - a.right) < 360) {
        best.right = { kind: "parent", g: innerRight - a.right, edge: innerRight };
        if (!isBody) parentOutlines.push(ar);
      }

      if ((best.up || flushBlocked.up) && (best.down || flushBlocked.down) &&
          (best.left || flushBlocked.left) && (best.right || flushBlocked.right)) {
        break;
      }

      childNode = anc;
      anc = anc.parentElement;
      depth++;
    }

    var kids = getVisibleChildren(target, null);
    if (kids.length > 0) {
      var uLeft = Infinity, uTop = Infinity, uRight = -Infinity, uBot = -Infinity;
      for (var k = 0; k < kids.length; k++) {
        var kr = kids[k].r;
        if (kr.left < uLeft) uLeft = kr.left;
        if (kr.top < uTop) uTop = kr.top;
        if (kr.right > uRight) uRight = kr.right;
        if (kr.bottom > uBot) uBot = kr.bottom;
      }
      if (uRight > uLeft && uBot > uTop) {
        var drawnInnerBox = false;
        var ensureInner = function () {
          if (drawnInnerBox) return;
          drawnInnerBox = true;
          sEl("rect", {
            x: Math.round(uLeft) + 0.5,
            y: Math.round(uTop) + 0.5,
            width: Math.max(1, Math.round(uRight - uLeft) - 1),
            height: Math.max(1, Math.round(uBot - uTop) - 1),
            class: "fx-box-n"
          });
        };
        var uMidX = (uLeft + uRight) / 2;
        var uMidY = (uTop + uBot) / 2;
        if (!best.up && (uTop - a.top) >= 3) {
          ensureInner();
          drawVLine(uMidX, a.top, uTop, fmtVal(uTop - a.top));
        }
        if (!best.down && (a.bottom - uBot) >= 3) {
          ensureInner();
          drawVLine(uMidX, uBot, a.bottom, fmtVal(a.bottom - uBot));
        }
        if (!best.left && (uLeft - a.left) >= 3) {
          ensureInner();
          drawHLine(a.left, uLeft, uMidY, fmtVal(uLeft - a.left));
        }
        if (!best.right && (a.right - uRight) >= 3) {
          ensureInner();
          drawHLine(uRight, a.right, uMidY, fmtVal(a.right - uRight));
        }
      }
    }

    if (parentOutlines.length > 0) {
      var pr0 = parentOutlines[0];
      if (rectVisible(pr0) && pr0.height < window.innerHeight * 1.4) {
        sEl("rect", {
          x: Math.round(pr0.left) + 0.5,
          y: Math.round(pr0.top) + 0.5,
          width: Math.max(1, Math.round(pr0.width) - 1),
          height: Math.max(1, Math.round(pr0.height) - 1),
          class: "fx-box-parent"
        });
      }
    }

    var cxA = a.left + a.width / 2;
    var cyA = a.top + a.height / 2;

    if (best.up) {
      if (best.up.kind === "sibling") {
        sEl("rect", { x: best.up.r.left + 0.5, y: best.up.r.top + 0.5, width: Math.max(1, best.up.r.width - 1), height: Math.max(1, best.up.r.height - 1), class: "fx-box-n" });
        drawVLine(best.up.x, best.up.r.bottom, a.top, fmtVal(best.up.g), "above");
      } else {
        drawVLine(cxA, best.up.edge, a.top, fmtVal(best.up.g), "above");
      }
    }
    if (best.down) {
      if (best.down.kind === "sibling") {
        sEl("rect", { x: best.down.r.left + 0.5, y: best.down.r.top + 0.5, width: Math.max(1, best.down.r.width - 1), height: Math.max(1, best.down.r.height - 1), class: "fx-box-n" });
        drawVLine(best.down.x, a.bottom, best.down.r.top, fmtVal(best.down.g), "below");
      } else {
        drawVLine(cxA, a.bottom, best.down.edge, fmtVal(best.down.g), "below");
      }
    }
    if (best.left) {
      if (best.left.kind === "sibling") {
        sEl("rect", { x: best.left.r.left + 0.5, y: best.left.r.top + 0.5, width: Math.max(1, best.left.r.width - 1), height: Math.max(1, best.left.r.height - 1), class: "fx-box-n" });
        drawHLine(best.left.r.right, a.left, best.left.y, fmtVal(best.left.g));
      } else {
        drawHLine(best.left.edge, a.left, cyA, fmtVal(best.left.g));
      }
    }
    if (best.right) {
      if (best.right.kind === "sibling") {
        sEl("rect", { x: best.right.r.left + 0.5, y: best.right.r.top + 0.5, width: Math.max(1, best.right.r.width - 1), height: Math.max(1, best.right.r.height - 1), class: "fx-box-n" });
        drawHLine(a.right, best.right.r.left, best.right.y, fmtVal(best.right.g));
      } else {
        drawHLine(a.right, best.right.edge, cyA, fmtVal(best.right.g));
      }
    }
  }

  /* ---------- Main Canvas Render Loop ---------- */
  function renderCanvas() {
    mRaf = 0;
    if (!isMeasureActive()) {
      if (svg) {
        svg.classList.remove("is-on");
        clearSvg();
      }
      return;
    }

    ensureSvg();
    svg.classList.add("is-on");
    clearSvg();

    if (anchorEl && !document.body.contains(anchorEl)) anchorEl = null;
    if (secondEl && !document.body.contains(secondEl)) secondEl = null;

    /* Touch Virtual Option mode uses tap-selected anchorEl & optional secondEl */
    if (touchAltLatched && !altHeld && !devMode) {
      if (anchorEl && secondEl && anchorEl !== secondEl) {
        drawTwoLayerMeasure(anchorEl, secondEl);
      } else if (anchorEl) {
        drawSingleLayerMeasure(anchorEl, true);
      }
      return;
    }

    var raw = (px >= 0 && py >= 0) ? document.elementFromPoint(px, py) : null;
    hoverEl = raw ? resolveLayer(raw, shiftHeld && !devMode) : null;

    var secondary = hoverEl || secondEl;
    if (anchorEl && secondary && anchorEl !== secondary) {
      drawTwoLayerMeasure(anchorEl, secondary);
    } else if (hoverEl) {
      drawSingleLayerMeasure(hoverEl, anchorEl === hoverEl);
    } else if (anchorEl) {
      drawSingleLayerMeasure(anchorEl, true);
    }

    if (devMode && !anchorEl && hoverEl && hoverEl !== lastInspectTarget) {
      updateInspectPanel(hoverEl);
    }
  }

  function schedCanvas() {
    if (!mRaf) mRaf = requestAnimationFrame(renderCanvas);
  }

  /* ---------- Design Token Reverse-Lookup Table ---------- */
  var tokenMap = null;
  var TOKEN_NAMES = [
    "--ink-pure", "--ink", "--muted", "--dim",
    "--bg", "--bg-paper", "--bg-hover", "--bg-deep",
    "--figma-blue", "--figma-purple", "--accent-green", "--accent-amber",
    "--grid-line", "--rule", "--rule-strong"
  ];

  function parseColorInfo(cssColor) {
    if (!cssColor || cssColor === "transparent" || cssColor === "rgba(0, 0, 0, 0)") return null;
    var m = cssColor.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
    if (!m) return null;
    var r = +m[1], g = +m[2], b = +m[3];
    var a = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (a <= 0.01) return null;
    var hex = "#" + [r, g, b].map(function (v) {
      var s = v.toString(16);
      return s.length === 1 ? "0" + s : s;
    }).join("").toUpperCase();
    var alphaPct = Math.round(a * 100);
    var key = r + "," + g + "," + b + "," + alphaPct;
    return { r: r, g: g, b: b, a: a, alphaPct: alphaPct, hex: hex, key: key, raw: cssColor };
  }

  function ensureTokenMap() {
    if (tokenMap) return tokenMap;
    tokenMap = {};
    var rootCs = window.getComputedStyle(document.documentElement);
    var probe = document.createElement("div");
    probe.style.display = "none";
    document.body.appendChild(probe);
    for (var i = 0; i < TOKEN_NAMES.length; i++) {
      var name = TOKEN_NAMES[i];
      var val = rootCs.getPropertyValue(name).trim();
      if (!val) continue;
      probe.style.color = "";
      probe.style.color = val;
      var resolved = window.getComputedStyle(probe).color;
      var info = parseColorInfo(resolved);
      if (info && !tokenMap[info.key]) {
        tokenMap[info.key] = name;
      }
    }
    document.body.removeChild(probe);
    return tokenMap;
  }

  function resolveProtoRoute(el) {
    if (!el) return null;
    var linkEl = el.tagName.toLowerCase() === "a" ? el : (el.closest && el.closest("a[href]"));
    if (linkEl) {
      var href = linkEl.getAttribute("href");
      if (href && href.indexOf("javascript:") !== 0) {
        return { href: href, ext: linkEl.target === "_blank" };
      }
    }
    var projEl = el.hasAttribute("data-project") ? el : (el.closest && el.closest("[data-project]"));
    if (projEl) {
      var key = projEl.getAttribute("data-project");
      if (key && PROJECT_ROUTES[key]) {
        return { href: PROJECT_ROUTES[key], ext: false };
      }
    }
    return null;
  }

  /* ---------- Figma UI3 Inspect Panel (Desktop Right Dock / Mobile Bottom Sheet) ---------- */
  var inspectEl = null;
  var inspectBody = null;
  var inspectGridBtn = null;
  var lastInspectTarget = null;
  var lastGeneratedCode = "";

  var GRID_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="2.5" width="3" height="11" rx="0.5"/><rect x="6.5" y="2.5" width="3" height="11" rx="0.5"/><rect x="11" y="2.5" width="3" height="11" rx="0.5"/></svg>';
  var OPT_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5h3.4l4.8 7H14M10.2 4.5H14"/></svg>';

  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function uVal(n) {
    var v = Math.round(parseFloat(n) || 0);
    if (codeUnit === "rem") {
      if (v === 0) return "0";
      return +(v / 15).toFixed(3) + "rem";
    }
    return v + "px";
  }

  function cycleMobileSheetSize() {
    if (!inspectEl) return;
    /* Cycle: half -> expanded -> collapsed -> half */
    if (panelCollapsed) {
      panelCollapsed = false;
      sheetExpanded = false;
    } else if (!sheetExpanded) {
      sheetExpanded = true;
    } else {
      sheetExpanded = false;
      panelCollapsed = true;
    }
    inspectEl.classList.toggle("is-expanded", sheetExpanded);
    inspectEl.classList.toggle("is-collapsed", panelCollapsed);
    document.body.classList.toggle("fx-ins-collapsed", panelCollapsed);
    schedCanvas();
  }

  function ensureInspectPanel() {
    if (inspectEl) return;
    inspectEl = document.createElement("aside");
    inspectEl.className = "fx-inspect";
    inspectEl.setAttribute("aria-label", "Figma Dev Mode Inspect Panel");
    inspectEl.innerHTML =
      '<div class="fx-sheet-handle" data-act="sheet-size" title="Tap to resize or collapse sheet"><span></span></div>' +
      '<div class="fx-ins-topbar">' +
        '<div class="fx-ins-tabs">' +
          '<span class="fx-ins-tab">Inspect</span>' +
          '<span class="fx-ins-dev-pill">Dev</span>' +
        '</div>' +
        '<div class="fx-ins-controls">' +
          '<button type="button" class="fx-icon-btn" data-act="toggle-guides" title="Toggle Layout Grid (Shift+G)" aria-label="Toggle Layout Grid">' +
            GRID_SVG +
          '</button>' +
          '<div class="fx-unit-toggle" role="group" aria-label="Units">' +
            '<button type="button" class="fx-unit-btn is-active" data-unit="px">px</button>' +
            '<button type="button" class="fx-unit-btn" data-unit="rem">rem</button>' +
          '</div>' +
          '<button type="button" class="fx-icon-btn" data-act="collapse" title="Collapse / expand panel" aria-label="Collapse panel">' +
            '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3.5 8h9"/></svg>' +
          '</button>' +
          '<button type="button" class="fx-icon-btn" data-act="close" title="Exit Dev Mode" aria-label="Exit Dev Mode">' +
            '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4l8 8M12 4l-8 8"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="fx-ins-body"></div>';

    inspectBody = inspectEl.querySelector(".fx-ins-body");
    inspectGridBtn = inspectEl.querySelector('[data-act="toggle-guides"]');

    inspectEl.addEventListener("click", function (e) {
      var uBtn = e.target.closest("[data-unit]");
      if (uBtn) {
        codeUnit = uBtn.getAttribute("data-unit");
        var uBtns = inspectEl.querySelectorAll("[data-unit]");
        for (var i = 0; i < uBtns.length; i++) uBtns[i].classList.toggle("is-active", uBtns[i] === uBtn);
        lastInspectTarget = null;
        updateInspectPanel(anchorEl || hoverEl);
        schedCanvas();
        return;
      }
      var cTab = e.target.closest("[data-lang]");
      if (cTab) {
        codeLang = cTab.getAttribute("data-lang");
        lastInspectTarget = null;
        updateInspectPanel(anchorEl || hoverEl);
        return;
      }
      var actBtn = e.target.closest("[data-act]");
      if (actBtn) {
        var act = actBtn.getAttribute("data-act");
        if (act === "close") setDevMode(false);
        if (act === "toggle-guides") setGuides(!guidesOn);
        if (act === "sheet-size") cycleMobileSheetSize();
        if (act === "collapse") {
          panelCollapsed = !panelCollapsed;
          sheetExpanded = false;
          inspectEl.classList.remove("is-expanded");
          inspectEl.classList.toggle("is-collapsed", panelCollapsed);
          document.body.classList.toggle("fx-ins-collapsed", panelCollapsed);
          window.dispatchEvent(new Event("resize"));
          schedCanvas();
        }
        if (act === "copy-code") copyText(lastGeneratedCode, (codeLang === "tw" ? "Tailwind" : "CSS") + " snippet");
        return;
      }
      var copyRow = e.target.closest("[data-copy]");
      if (copyRow) {
        copyText(copyRow.getAttribute("data-copy"), copyRow.getAttribute("data-copy"));
      }
    });

    inspectEl.addEventListener("pointerover", function (e) {
      var padHit = e.target.closest(".fx-bm-pad");
      var marHit = e.target.closest(".fx-boxmodel");
      var nextZone = padHit ? "padding" : (marHit ? "margin" : "");
      if (nextZone !== highlightZone) {
        highlightZone = nextZone;
        schedCanvas();
      }
    });
    inspectEl.addEventListener("pointerleave", function () {
      if (highlightZone) {
        highlightZone = "";
        schedCanvas();
      }
    });

    document.body.appendChild(inspectEl);
  }

  function friendlyLayerInfo(el) {
    var tag = el.tagName.toLowerCase();
    var isComp = el.matches && (el.matches(CARD_SELECTOR) || el.classList.contains("figma-frame"));
    var cs = window.getComputedStyle(el);
    var disp = cs.display || "";
    var ico = "\u25a1";
    if (isComp) ico = "\u2756";
    else if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4" || tag === "p" || tag === "span" || tag === "blockquote") ico = "T";
    else if (tag === "img" || tag === "video" || el.matches(MEDIA_FRAME_SELECTOR)) ico = "\u25a3";
    else if (disp.indexOf("grid") !== -1) ico = "\u229e";
    else if (disp.indexOf("flex") !== -1) ico = cs.flexDirection === "column" ? "\u2aff" : "\u2afe";

    var firstCls = "";
    if (el.classList && el.classList.length) {
      for (var i = 0; i < el.classList.length; i++) {
        var c = el.classList[i];
        if (c !== "active" && c !== "is-active" && c !== "figma-frame") {
          firstCls = c;
          break;
        }
      }
    }
    var heading = el.querySelector && el.querySelector("h1, h2, h3, .portrait-caption span");
    var txtHint = "";
    if (heading && heading.textContent) txtHint = heading.textContent.trim().slice(0, 24);
    else if (el.children.length === 0 && el.textContent) txtHint = el.textContent.trim().slice(0, 24);

    var name = firstCls ? firstCls : tag;
    if (txtHint) name = txtHint + (firstCls ? " \u00b7 " + firstCls : "");
    var selector = tag + (el.id ? "#" + el.id : (firstCls ? "." + firstCls : ""));
    return { ico: ico, isComp: isComp, name: name, selector: selector };
  }

  function hasDirectOrShortText(el) {
    var tag = el.tagName.toLowerCase();
    if (/^(h1|h2|h3|h4|p|a|button|span|blockquote|li|figcaption)$/.test(tag) && el.textContent.trim().length > 0 && el.children.length <= 4) {
      return true;
    }
    for (var i = 0; i < el.childNodes.length; i++) {
      if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim().length > 0) return true;
    }
    return false;
  }

  function buildCodeOutput(cs, r, tokens) {
    var disp = cs.display;
    var pt = Math.round(parseFloat(cs.paddingTop) || 0);
    var pr = Math.round(parseFloat(cs.paddingRight) || 0);
    var pb = Math.round(parseFloat(cs.paddingBottom) || 0);
    var pl = Math.round(parseFloat(cs.paddingLeft) || 0);
    var rad = Math.round(parseFloat(cs.borderTopLeftRadius) || 0);
    var hasBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none";
    var bw = hasBorder ? Math.round(parseFloat(cs.borderTopWidth)) : 0;
    var gap = parseFloat(cs.gap || cs.rowGap) || 0;

    if (codeLang === "tw") {
      var tw = [];
      if (disp === "flex" || disp === "inline-flex") {
        tw.push(disp === "inline-flex" ? "inline-flex" : "flex");
        if (cs.flexDirection === "column") tw.push("flex-col");
        if (cs.alignItems && cs.alignItems !== "normal" && cs.alignItems !== "stretch") tw.push("items-" + cs.alignItems.replace("flex-", ""));
        if (cs.justifyContent && cs.justifyContent !== "normal" && cs.justifyContent !== "flex-start") tw.push("justify-" + cs.justifyContent.replace("space-", ""));
      } else if (disp === "grid") {
        tw.push("grid");
      }
      if (gap >= 1) tw.push("gap-[" + uVal(gap) + "]");
      if (pt || pr || pb || pl) {
        if (pt === pr && pr === pb && pb === pl) tw.push("p-[" + uVal(pt) + "]");
        else if (pt === pb && pl === pr) tw.push("px-[" + uVal(pl) + "] py-[" + uVal(pt) + "]");
        else tw.push("pt-[" + uVal(pt) + "] pr-[" + uVal(pr) + "] pb-[" + uVal(pb) + "] pl-[" + uVal(pl) + "]");
      }
      if (rad >= 1) tw.push(rad >= 999 ? "rounded-full" : "rounded-[" + uVal(rad) + "]");
      if (bw >= 1) tw.push("border-[" + bw + "px]");
      if (tokens.bg) tw.push("bg-[" + (tokens.bg.token ? "var(" + tokens.bg.token + ")" : tokens.bg.hex) + "]");
      if (tokens.fg) tw.push("text-[" + (tokens.fg.token ? "var(" + tokens.fg.token + ")" : tokens.fg.hex) + "]");
      tw.push("text-[" + uVal(parseFloat(cs.fontSize)) + "]");
      var plainTw = 'class="' + tw.join(" ") + '"';
      var htmlTw = '<span class="ck">class</span>=<span class="cv">"' + escHtml(tw.join(" ")) + '"</span>';
      return { plain: plainTw, html: htmlTw };
    }

    var lines = [];
    var htmlLines = [];
    function addRule(k, v, isToken) {
      lines.push(k + ": " + v + ";");
      htmlLines.push('<span class="ck">' + escHtml(k) + '</span>: <span class="' + (isToken ? "ct" : "cv") + '">' + escHtml(v) + "</span>;");
    }

    addRule("width", uVal(r.width), false);
    addRule("height", uVal(r.height), false);
    if (disp === "flex" || disp === "inline-flex" || disp === "grid") {
      addRule("display", disp, false);
      if (disp.indexOf("flex") !== -1 && cs.flexDirection !== "row") addRule("flex-direction", cs.flexDirection, false);
      if (gap >= 1) addRule("gap", uVal(gap), false);
    }
    if (pt || pr || pb || pl) {
      var padStr = (pt === pr && pr === pb && pb === pl)
        ? uVal(pt)
        : ((pt === pb && pl === pr) ? uVal(pt) + " " + uVal(pl) : uVal(pt) + " " + uVal(pr) + " " + uVal(pb) + " " + uVal(pl));
      addRule("padding", padStr, false);
    }
    if (rad >= 1) addRule("border-radius", uVal(rad), false);
    if (tokens.bg) {
      var bgVal = tokens.bg.token ? "var(" + tokens.bg.token + ")" : (tokens.bg.alphaPct < 100 ? tokens.bg.raw : tokens.bg.hex);
      addRule("background", bgVal, !!tokens.bg.token);
    }
    if (bw >= 1 && tokens.border) {
      var bCol = tokens.border.token ? "var(" + tokens.border.token + ")" : (tokens.border.alphaPct < 100 ? tokens.border.raw : tokens.border.hex);
      addRule("border", bw + "px " + cs.borderTopStyle + " " + bCol, !!tokens.border.token);
    }
    if (tokens.fg) {
      var fgVal = tokens.fg.token ? "var(" + tokens.fg.token + ")" : tokens.fg.hex;
      addRule("color", fgVal, !!tokens.fg.token);
    }
    var fam = (cs.fontFamily || "").split(",")[0].replace(/['"]/g, "").trim();
    if (fam) addRule("font-family", '"' + fam + '", sans-serif', false);
    addRule("font-size", uVal(parseFloat(cs.fontSize)), false);

    return { plain: lines.join("\n"), html: htmlLines.join("\n") };
  }

  function updateInspectPanel(el) {
    ensureInspectPanel();
    if (!el) {
      lastInspectTarget = null;
      inspectBody.innerHTML =
        '<div class="fx-empty-state">' +
          '<strong>' + (isMobileSheetMode() ? "Tap any layer on canvas" : "Hover or click any layer") + '</strong>' +
          'Inspect live box model spacing, layout rules, typography, design tokens, and production CSS.' +
        '</div>';
      return;
    }
    if (el === lastInspectTarget) return;
    lastInspectTarget = el;

    var r = el.getBoundingClientRect();
    var cs = window.getComputedStyle(el);
    var info = friendlyLayerInfo(el);
    var tMap = ensureTokenMap();

    var proto = resolveProtoRoute(el);
    var protoHtml = "";
    if (proto) {
      protoHtml =
        '<a class="fx-proto-link" href="' + escHtml(proto.href) + '"' + (proto.ext ? ' target="_blank" rel="noopener"' : "") + '>' +
          '<span>\u21aa Prototype \u00b7 ' + escHtml(proto.href) + '</span>' +
          '<strong>Open \u2197</strong>' +
        '</a>';
    }

    var mt = Math.round(parseFloat(cs.marginTop) || 0);
    var mr = Math.round(parseFloat(cs.marginRight) || 0);
    var mb = Math.round(parseFloat(cs.marginBottom) || 0);
    var ml = Math.round(parseFloat(cs.marginLeft) || 0);
    var pt = Math.round(parseFloat(cs.paddingTop) || 0);
    var pr = Math.round(parseFloat(cs.paddingRight) || 0);
    var pb = Math.round(parseFloat(cs.paddingBottom) || 0);
    var pl = Math.round(parseFloat(cs.paddingLeft) || 0);

    var disp = cs.display;
    var gap = Math.round(parseFloat(cs.gap || cs.rowGap) || 0);
    var rad = Math.round(parseFloat(cs.borderTopLeftRadius) || 0);
    var layoutRows = [
      ["Dimensions", uVal(r.width) + " \u00d7 " + uVal(r.height)],
      ["Display", disp + (disp.indexOf("flex") !== -1 ? " (" + cs.flexDirection + ")" : "")]
    ];
    if (disp === "grid" && cs.gridTemplateColumns && cs.gridTemplateColumns !== "none") {
      var colCount = cs.gridTemplateColumns.trim().split(/\s+/).length;
      layoutRows.push(["Columns", colCount + " cols"]);
    }
    if (gap > 0) layoutRows.push(["Gap", uVal(gap)]);
    if (pt || pr || pb || pl) {
      var pSummary = (pt === pr && pr === pb && pb === pl) ? uVal(pt) : (uVal(pt) + " " + uVal(pr) + " " + uVal(pb) + " " + uVal(pl));
      layoutRows.push(["Padding", pSummary]);
    }
    if (rad > 0) layoutRows.push(["Radius", uVal(rad)]);

    var layoutHtml = layoutRows.map(function (pair) {
      return '<div class="fx-prop-row" data-copy="' + escHtml(pair[1]) + '" title="Click to copy">' +
        '<span class="fx-prop-k">' + escHtml(pair[0]) + '</span>' +
        '<span class="fx-prop-v">' + escHtml(pair[1]) + '</span>' +
      '</div>';
    }).join("");

    var typeSecHtml = "";
    if (hasDirectOrShortText(el)) {
      var fam = (cs.fontFamily || "").split(",")[0].replace(/['"]/g, "").trim();
      var fSize = parseFloat(cs.fontSize) || 15;
      var lhRaw = parseFloat(cs.lineHeight);
      var lhStr = isNaN(lhRaw) ? "normal" : (uVal(lhRaw) + " (" + Math.round((lhRaw / fSize) * 100) + "%)");
      var lsRaw = parseFloat(cs.letterSpacing);
      var lsStr = isNaN(lsRaw) || Math.abs(lsRaw) < 0.05 ? "0" : +(lsRaw / fSize).toFixed(3) + "em";
      var typeRows = [
        ["Font", fam],
        ["Weight", cs.fontWeight + (cs.fontStyle === "italic" ? " italic" : "")],
        ["Size", uVal(fSize)],
        ["Line height", lhStr],
        ["Tracking", lsStr]
      ];
      typeSecHtml =
        '<div class="fx-ins-sec">' +
          '<div class="fx-ins-sec-head"><span>Typography</span></div>' +
          '<div class="fx-prop-grid">' +
            typeRows.map(function (pair) {
              return '<div class="fx-prop-row" data-copy="' + escHtml(pair[1]) + '" title="Click to copy">' +
                '<span class="fx-prop-k">' + escHtml(pair[0]) + '</span>' +
                '<span class="fx-prop-v">' + escHtml(pair[1]) + '</span>' +
              '</div>';
            }).join("") +
          '</div>' +
        '</div>';
    }

    var fgInfo = parseColorInfo(cs.color);
    var bgInfo = parseColorInfo(cs.backgroundColor);
    var hasVisibleBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none";
    var hasVisibleOutline = parseFloat(cs.outlineWidth) > 0 && cs.outlineStyle !== "none";
    var bdInfo = hasVisibleBorder
      ? parseColorInfo(cs.borderTopColor)
      : (hasVisibleOutline ? parseColorInfo(cs.outlineColor) : null);

    if (fgInfo) fgInfo.token = tMap[fgInfo.key] || "";
    if (bgInfo) bgInfo.token = tMap[bgInfo.key] || "";
    if (bdInfo) bdInfo.token = tMap[bdInfo.key] || "";

    var colorEntries = [];
    if (bgInfo) colorEntries.push({ role: "Fill", c: bgInfo });
    if (fgInfo && hasDirectOrShortText(el)) colorEntries.push({ role: "Text", c: fgInfo });
    if (bdInfo) colorEntries.push({ role: "Stroke", c: bdInfo });

    var colorsHtml = "";
    if (colorEntries.length > 0) {
      colorsHtml =
        '<div class="fx-ins-sec">' +
          '<div class="fx-ins-sec-head"><span>Colors &amp; Variables</span></div>' +
          '<div class="fx-prop-grid">' +
            colorEntries.map(function (entry) {
              var c = entry.c;
              var copyVal = c.token ? "var(" + c.token + ")" : c.hex;
              var tokenLabel = c.token ? (c.token + " \u00b7 " + entry.role) : entry.role;
              var hexLabel = c.hex + (c.alphaPct < 100 ? " \u00b7 " + c.alphaPct + "%" : "");
              return '<div class="fx-color-row" data-copy="' + escHtml(copyVal) + '" title="Click to copy ' + escHtml(copyVal) + '">' +
                '<span class="fx-color-left">' +
                  '<span class="fx-swatch" style="background:' + escHtml(c.raw) + '"></span>' +
                  '<span class="fx-token-pill">' + escHtml(tokenLabel) + '</span>' +
                '</span>' +
                '<span class="fx-hex">' + escHtml(hexLabel) + '</span>' +
              '</div>';
            }).join("") +
          '</div>' +
        '</div>';
    }

    var codeObj = buildCodeOutput(cs, r, { fg: fgInfo, bg: bgInfo, border: bdInfo });
    lastGeneratedCode = codeObj.plain;

    var pinState = anchorEl === el ? '<span class="fx-ins-dev-pill">Pinned</span>' : "";

    inspectBody.innerHTML =
      '<div class="fx-ins-sec">' +
        '<div class="fx-layer-row">' +
          '<div class="fx-layer-title">' +
            '<span class="fx-layer-ico' + (info.isComp ? " is-comp" : "") + '">' + escHtml(info.ico) + '</span>' +
            '<span>' + escHtml(info.name) + '</span>' +
          '</div>' +
          pinState +
        '</div>' +
        '<div class="fx-layer-sel">' +
          '<code class="fx-sel-code">' + escHtml(info.selector) + '</code>' +
        '</div>' +
        protoHtml +
      '</div>' +

      '<div class="fx-ins-sec">' +
        '<div class="fx-ins-sec-head"><span>Box Model</span><span>' + Math.round(r.width) + " \u00d7 " + Math.round(r.height) + '</span></div>' +
        '<div class="fx-boxmodel" title="Hover to highlight margin on canvas">' +
          '<span class="fx-bm-lbl">margin</span>' +
          '<span class="fx-bm-v t">' + (mt || "-") + '</span>' +
          '<span class="fx-bm-v r">' + (mr || "-") + '</span>' +
          '<span class="fx-bm-v b">' + (mb || "-") + '</span>' +
          '<span class="fx-bm-v l">' + (ml || "-") + '</span>' +
          '<div class="fx-bm-pad" title="Hover to highlight padding on canvas">' +
            '<span class="fx-bm-lbl">padding</span>' +
            '<span class="fx-bm-v t">' + (pt || "0") + '</span>' +
            '<span class="fx-bm-v r">' + (pr || "0") + '</span>' +
            '<span class="fx-bm-v b">' + (pb || "0") + '</span>' +
            '<span class="fx-bm-v l">' + (pl || "0") + '</span>' +
            '<div class="fx-bm-core">' + Math.round(r.width - pl - pr) + " \u00d7 " + Math.round(r.height - pt - pb) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="fx-ins-sec">' +
        '<div class="fx-ins-sec-head"><span>Layout</span></div>' +
        '<div class="fx-prop-grid">' + layoutHtml + '</div>' +
      '</div>' +

      typeSecHtml +
      colorsHtml +

      '<div class="fx-ins-sec">' +
        '<div class="fx-ins-sec-head">' +
          '<div class="fx-code-tabs">' +
            '<button type="button" class="fx-code-tab' + (codeLang === "css" ? " is-active" : "") + '" data-lang="css">CSS</button>' +
            '<button type="button" class="fx-code-tab' + (codeLang === "tw" ? " is-active" : "") + '" data-lang="tw">Tailwind</button>' +
          '</div>' +
          '<button type="button" class="fx-copy-code-btn" data-act="copy-code">Copy</button>' +
        '</div>' +
        '<pre class="fx-code-pre">' + codeObj.html + '</pre>' +
      '</div>';
  }

  /* ---------- Ready-for-Dev Component Frame Badges (Top-Right) ---------- */
  var readyBadgesInit = false;
  function ensureReadyBadges() {
    if (readyBadgesInit) return;
    readyBadgesInit = true;
    var frames = document.querySelectorAll(".figma-frame");
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i];
      var cs = window.getComputedStyle(f);
      var clips = cs.overflow === "hidden" || cs.overflow === "clip" || cs.overflowY === "hidden";
      var badge = document.createElement("span");
      badge.className = "fx-ready-badge";
      badge.setAttribute("aria-hidden", "true");
      if (clips) {
        badge.style.top = "8px";
        badge.style.right = "8px";
      }
      var label = f.id ? f.id : (f.classList.contains("footer-icon-grid") ? "social-links" : (f.classList.contains("portrait-card") ? "portrait" : "component"));
      badge.innerHTML =
        '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 6.3l2.4 2.4 5.2-5.4"/></svg>' +
        '<span>Ready for dev \u00b7 ' + escHtml(label) + '</span>';
      f.appendChild(badge);
    }
  }

  /* ---------- Footer UI3 Mode Switch, Guides, & Mobile Touch Modifier Pill ---------- */
  var segButtons = [];
  var guideButtons = [];
  var touchAltButtons = [];
  var hintEl = null;
  var floatDock = null;
  var touchPill = null;
  var touchPillLabel = null;
  var touchPillGridBtn = null;
  var footerEl = document.querySelector("footer");
  var footerBase = document.querySelector(".footer-base");
  var footerVisible = false;

  var DESIGN_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 2.4l9.6 4.4-4.2 1.4-1.6 4.4-3.8-10.2z"/></svg>';
  var DEV_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 4.5L1.8 8l3.4 3.5M10.8 4.5L14.2 8l-3.4 3.5M9.1 3.2L6.9 12.8"/></svg>';

  function checkFooterVisibility() {
    if (!footerEl) { footerVisible = false; return; }
    var fr = footerEl.getBoundingClientRect();
    footerVisible = fr.top < window.innerHeight - 12 && fr.bottom > 0;
    if (floatDock) {
      floatDock.classList.toggle("is-visible", devMode && !footerVisible && !isMobileSheetMode());
    }
    if (touchPill) {
      touchPill.classList.toggle("is-visible", !devMode && (touchAltLatched || (guidesOn && isMobileSheetMode())) && !footerVisible);
    }
  }

  function createGuidesButton() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fx-tool-pill is-guides";
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Layout guides (Shift + G)");
    btn.setAttribute("data-fx-tip", "Layout guides \u00b7 \u21e7G");
    btn.innerHTML = GRID_SVG;
    btn.addEventListener("click", function () { setGuides(!guidesOn); });
    guideButtons.push(btn);
    return btn;
  }

  function createTouchAltButton() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fx-tool-pill is-alt-touch";
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Inspect spacing");
    btn.setAttribute("data-fx-tip", "Inspect spacing");
    btn.innerHTML = OPT_SVG;
    btn.addEventListener("click", function () { setTouchAlt(!touchAltLatched); });
    touchAltButtons.push(btn);
    return btn;
  }

  function createSegmentedControl() {
    var wrap = document.createElement("div");
    wrap.className = "fx-seg";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "Figma workspace mode");

    var btnDesign = document.createElement("button");
    btnDesign.type = "button";
    btnDesign.className = "fx-seg-btn is-design is-active";
    btnDesign.setAttribute("aria-pressed", "true");
    btnDesign.setAttribute("aria-label", "Design mode");
    btnDesign.setAttribute("data-fx-tip", "Design mode");
    btnDesign.innerHTML = DESIGN_SVG;

    var btnDev = document.createElement("button");
    btnDev.type = "button";
    btnDev.className = "fx-seg-btn is-dev";
    btnDev.setAttribute("aria-pressed", "false");
    btnDev.setAttribute("aria-label", "Dev Mode (Shift + D)");
    btnDev.setAttribute("data-fx-tip", "Dev Mode \u00b7 \u21e7D");
    btnDev.innerHTML = DEV_SVG;

    btnDesign.addEventListener("click", function () {
      if (touchAltLatched) setTouchAlt(false, true);
      setDevMode(false);
    });
    btnDev.addEventListener("click", function () { setDevMode(!devMode); });

    wrap.appendChild(btnDesign);
    wrap.appendChild(btnDev);
    segButtons.push({ design: btnDesign, dev: btnDev });
    return wrap;
  }

  function ensureTouchPill() {
    if (touchPill) return;
    touchPill = document.createElement("div");
    touchPill.className = "fx-touch-pill";
    touchPill.innerHTML =
      '<span class="fx-tp-dot"></span>' +
      '<span class="fx-tp-label">\u2325 Tap layer</span>' +
      '<button type="button" class="fx-tp-btn" data-tp="guides" aria-label="Toggle 4-column layout grid">' + GRID_SVG + '<span>Grid</span></button>' +
      '<button type="button" class="fx-tp-btn" data-tp="done" aria-label="Exit inspect">\u2715</button>';

    touchPillLabel = touchPill.querySelector(".fx-tp-label");
    touchPillGridBtn = touchPill.querySelector('[data-tp="guides"]');

    touchPill.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tp]");
      if (!b) return;
      var act = b.getAttribute("data-tp");
      if (act === "guides") setGuides(!guidesOn);
      if (act === "done") {
        if (touchAltLatched) setTouchAlt(false);
        else if (guidesOn) setGuides(false);
      }
    });
    document.body.appendChild(touchPill);
  }

  function syncModeUI() {
    for (var i = 0; i < segButtons.length; i++) {
      var pair = segButtons[i];
      pair.design.classList.toggle("is-active", !devMode);
      pair.design.setAttribute("aria-pressed", String(!devMode));
      pair.dev.classList.toggle("is-active", devMode);
      pair.dev.setAttribute("aria-pressed", String(devMode));
    }
    for (var g = 0; g < guideButtons.length; g++) {
      guideButtons[g].classList.toggle("is-active", guidesOn);
      guideButtons[g].setAttribute("aria-pressed", String(guidesOn));
    }
    if (inspectGridBtn) {
      inspectGridBtn.classList.toggle("is-active", guidesOn);
    }
    for (var t = 0; t < touchAltButtons.length; t++) {
      touchAltButtons[t].classList.toggle("is-active", touchAltLatched);
      touchAltButtons[t].setAttribute("aria-pressed", String(touchAltLatched));
    }
    if (touchPill) {
      if (touchPillGridBtn) touchPillGridBtn.classList.toggle("is-on", guidesOn);
      if (touchPillLabel) {
        if (touchAltLatched) {
          touchPillLabel.textContent = secondEl ? "\u2325 Measuring 2 layers" : (anchorEl ? "\u2325 Tap 2nd layer" : "\u2325 Tap 1st layer");
        } else {
          touchPillLabel.textContent = "4-Col Grid ON";
        }
      }
    }
    if (hintEl) {
      if (devMode) {
        hintEl.innerHTML = "<kbd>Esc</kbd> Exit";
      } else {
        hintEl.innerHTML = "<kbd>" + (isMac ? "\u2325" : "Alt") + "</kbd> Inspect";
      }
    }
    checkFooterVisibility();
  }

  function ensureFloatDock() {
    if (floatDock) return;
    floatDock = document.createElement("div");
    floatDock.className = "fx-float-dock";
    var status = document.createElement("div");
    status.className = "fx-dock-status";
    status.innerHTML = '<span class="fx-dock-dot"></span><span>Dev Mode</span>';
    floatDock.appendChild(status);
    floatDock.appendChild(createSegmentedControl());
    floatDock.appendChild(createGuidesButton());
    document.body.appendChild(floatDock);
  }

  function scrollIntoVisibleCanvas(el) {
    if (!el || !isMobileSheetMode()) return;
    requestAnimationFrame(function () {
      var r = el.getBoundingClientRect();
      var botLimit = canvasBottomBound() - 18;
      var topLimit = guidesOn ? 78 : 62;
      if (r.bottom > botLimit && r.top > topLimit + 24) {
        var delta = Math.min(r.top - topLimit - 16, r.bottom - botLimit + 18);
        if (delta > 8) window.scrollBy({ top: delta, behavior: "smooth" });
      } else if (r.top < topLimit) {
        window.scrollBy({ top: r.top - topLimit - 14, behavior: "smooth" });
      }
    });
  }

  function setDevMode(on, silent) {
    if (devMode === on) return;
    if (on && touchAltLatched) setTouchAlt(false, true);
    devMode = on;
    highlightZone = "";
    secondEl = null;

    if (devMode) {
      ensureReadyBadges();
      alignAllAnchorNodes();
      ensureInspectPanel();
      ensureFloatDock();
      document.body.classList.add("fx-dev-mode");
      document.body.classList.toggle("fx-ins-collapsed", panelCollapsed);
      if (dim) dim.classList.remove("is-on");

      window.dispatchEvent(new Event("resize"));
      var seed = hoverEl || findFirstVisibleCardOrHeading();
      if (isMobileSheetMode() && seed) anchorEl = seed;
      lastInspectTarget = null;
      updateInspectPanel(seed);
      schedCanvas();
      try { sessionStorage.setItem("fx-dev-mode", "1"); } catch (err) {}
      if (!silent) {
        toast(isMobileSheetMode()
          ? "Dev Mode \u00b7 Tap any layer to inspect"
          : "Switched to Figma Dev Mode \u00b7 Click any layer to inspect");
      }
    } else {
      document.body.classList.remove("fx-dev-mode");
      document.body.classList.remove("fx-ins-collapsed");
      anchorEl = null;
      secondEl = null;
      lastInspectTarget = null;
      window.dispatchEvent(new Event("resize"));
      schedCanvas();
      try { sessionStorage.removeItem("fx-dev-mode"); } catch (err) {}
      if (!silent) toast("Switched to Design Mode");
    }
    updateRulerMeta();
    syncModeUI();
  }

  /* Mount Footer Controls inside .footer-base across all 13 pages
     Sequence: 1. Inspect -> 2. Toggles (Design / Dev Mode) -> 3. Guides */
  if (footerBase) {
    var toolsWrap = document.createElement("div");
    toolsWrap.className = "fx-footer-tools";

    hintEl = document.createElement("span");
    hintEl.className = "fx-hint";
    toolsWrap.appendChild(hintEl);
    toolsWrap.appendChild(createTouchAltButton());
    toolsWrap.appendChild(createSegmentedControl());
    toolsWrap.appendChild(createGuidesButton());

    footerBase.insertBefore(toolsWrap, footerBase.lastElementChild);

    if ("IntersectionObserver" in window && footerEl) {
      var io = new IntersectionObserver(function () {
        checkFooterVisibility();
      }, { rootMargin: "0px 0px 32px 0px", threshold: [0, 0.05] });
      io.observe(footerEl);
    }
    ensureTouchPill();
    syncModeUI();
  }

  try {
    if (sessionStorage.getItem("fx-dev-mode") === "1") {
      setDevMode(true, true);
    }
  } catch (err) {}

  /* ---------- Event Listeners (Pointer, Touch, Keyboard, Click Pinning) ---------- */
  function syncAltState(nextAlt, nextShift) {
    shiftHeld = !!nextShift;
    if (nextAlt === altHeld) return;
    altHeld = nextAlt;
    if (altHeld) {
      document.body.classList.add("fx-measuring");
      if (dim) dim.classList.remove("is-on");
    } else {
      if (!touchAltLatched) document.body.classList.remove("fx-measuring");
      if (!devMode && !touchAltLatched) {
        anchorEl = null;
        secondEl = null;
      }
    }
    schedCanvas();
  }

  document.addEventListener("pointermove", function (e) {
    px = e.clientX;
    py = e.clientY;
    if (finePointer && e.pointerType !== "touch") {
      if (e.altKey !== altHeld || e.shiftKey !== shiftHeld) {
        syncAltState(e.altKey, e.shiftKey);
      }
    }
    if (altHeld || devMode) schedCanvas();
  }, { passive: true });

  document.addEventListener("pointerover", function (e) {
    if (!finePointer || e.pointerType === "touch") return;
    px = e.clientX;
    py = e.clientY;
    if (e.altKey !== altHeld) syncAltState(e.altKey, e.shiftKey);
    if (isMeasureActive()) {
      schedCanvas();
      return;
    }
    var t = e.target && e.target.closest && e.target.closest(CARD_SELECTOR);
    if (t === dimTarget) return;
    dimTarget = t;
    if (!t) { if (dim) dim.classList.remove("is-on"); return; }
    schedDim();
  }, { passive: true });

  document.addEventListener("pointerleave", function () {
    dimTarget = null;
    if (dim) dim.classList.remove("is-on");
  });

  window.addEventListener("scroll", function () {
    if (devMode || touchAltLatched || guidesOn) checkFooterVisibility();
    if (dimTarget && !isMeasureActive()) schedDim();
    if (isMeasureActive()) schedCanvas();
  }, { passive: true });

  window.addEventListener("resize", function () {
    updateRulerMeta();
    checkFooterVisibility();
    if (isMeasureActive()) schedCanvas();
  }, { passive: true });

  /* Click / Tap handling for Desktop Option+Click, Touch Virtual Option, and Dev Mode */
  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest(FX_UI_SKIP)) return;

    /* 1. Touch / Mobile Virtual Option Mode: 1st tap = 4-way redlines, 2nd tap = 2-layer redlines */
    if (touchAltLatched && !devMode) {
      var tPicked = resolveLayer(e.target, false);
      if (!tPicked) return;
      e.preventDefault();
      e.stopPropagation();
      if (anchorEl && !rectVisible(anchorEl.getBoundingClientRect())) {
        anchorEl = null;
        secondEl = null;
      }
      if (!anchorEl) {
        anchorEl = tPicked;
        secondEl = null;
      } else if (anchorEl === tPicked) {
        if (secondEl) secondEl = null;
        else anchorEl = null;
      } else if (!secondEl) {
        secondEl = tPicked;
      } else if (secondEl === tPicked) {
        secondEl = null;
      } else {
        anchorEl = secondEl;
        secondEl = tPicked;
      }
      syncModeUI();
      schedCanvas();
      return;
    }

    /* 2. Desktop physical Option + Click pins / unpins anchor layer */
    if (altHeld && !devMode) {
      var picked = resolveLayer(e.target, e.shiftKey);
      if (picked) {
        e.preventDefault();
        e.stopPropagation();
        anchorEl = (anchorEl === picked) ? null : picked;
        toast(anchorEl ? "Pinned layer \u00b7 Hover another element to measure" : "Cleared pinned layer");
        schedCanvas();
      }
      return;
    }

    /* 3. Dev Mode click / tap selects layer in Inspect Sidebar / Mobile Bottom Sheet */
    if (devMode) {
      if (e.metaKey || e.ctrlKey) return;
      if (isEditable(e.target)) return;
      var devPicked = resolveLayer(e.target, e.shiftKey);
      e.preventDefault();
      e.stopPropagation();
      if (!devPicked) {
        anchorEl = null;
        schedCanvas();
        return;
      }
      if (isMobileSheetMode()) {
        /* On mobile touch, tapping an element selects it for 4-way redlines & scrolls into upper canvas */
        anchorEl = devPicked;
        hoverEl = null;
        px = -1;
        py = -1;
        lastInspectTarget = null;
        updateInspectPanel(devPicked);
        scrollIntoVisibleCanvas(devPicked);
      } else {
        anchorEl = (anchorEl === devPicked) ? null : devPicked;
        lastInspectTarget = null;
        updateInspectPanel(anchorEl || devPicked);
      }
      schedCanvas();
    }
  }, true);

  document.addEventListener("dblclick", function (e) {
    if (!devMode) return;
    if (e.target && e.target.closest && e.target.closest(FX_UI_SKIP)) return;
    var proto = resolveProtoRoute(e.target);
    if (!proto) return;
    if (proto.ext) window.open(proto.href, "_blank", "noopener");
    else window.location.href = proto.href;
  });

  /* Keyboard Shortcuts: Option/Alt, Shift+D (Dev Mode), Shift+G (Layout Grids), Escape */
  window.addEventListener("keydown", function (e) {
    if (e.key === "Shift") {
      shiftHeld = true;
      if (altHeld) schedCanvas();
    }
    if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
      if (!isEditable(e.target)) e.preventDefault();
      syncAltState(true, e.shiftKey);
      return;
    }
    if ((e.key === "D" || e.key === "d") && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (isEditable(e.target)) return;
      e.preventDefault();
      setDevMode(!devMode);
      return;
    }
    if ((e.key === "G" || e.key === "g") && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (isEditable(e.target)) return;
      e.preventDefault();
      setGuides(!guidesOn);
      return;
    }
    if (e.key === "Escape") {
      if (secondEl) {
        secondEl = null;
        syncModeUI();
        schedCanvas();
      } else if (anchorEl && !touchAltLatched) {
        anchorEl = null;
        lastInspectTarget = null;
        if (devMode) updateInspectPanel(hoverEl);
        schedCanvas();
      } else if (touchAltLatched) {
        setTouchAlt(false);
      } else if (devMode) {
        setDevMode(false);
      } else if (guidesOn) {
        setGuides(false);
      }
    }
  });

  window.addEventListener("keyup", function (e) {
    if (e.key === "Shift") {
      shiftHeld = false;
      if (altHeld) schedCanvas();
    }
    if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
      syncAltState(false, e.shiftKey);
    }
  });

  window.addEventListener("blur", function () {
    if (altHeld) syncAltState(false, false);
  });
})();
