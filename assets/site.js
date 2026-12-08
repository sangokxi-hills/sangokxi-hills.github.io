/* ==========================================================================
   산곡역 자이 힐스테이트 하늘채 — main script
   ========================================================================== */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ------------------------------------------------------------------
     scroll lock (any overlay open -> body locked)
  ------------------------------------------------------------------ */
  var done = $("#done"), lightbox = $("#lightbox"), drawer = $("#drawer");
  function updateLock() {
    var open = [done, lightbox].some(function (el) { return el && el.classList.contains("open"); }) ||
               (drawer && drawer.classList.contains("open"));
    document.body.style.overflow = open ? "hidden" : "";
  }

  /* ------------------------------------------------------------------
     ticker: duplicate items for a seamless loop
  ------------------------------------------------------------------ */
  var track = $("#tickerTrack");
  if (track) {
    Array.prototype.slice.call(track.children).forEach(function (el) {
      var c = el.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      track.appendChild(c);
    });
  }

  /* ------------------------------------------------------------------
     header
  ------------------------------------------------------------------ */
  var header = $("#header");
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 20);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     drawer
  ------------------------------------------------------------------ */
  var toggle = $("#menuToggle");
  function setMenu(open) {
    if (!toggle || !drawer) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    updateLock();
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
  }
  $$("#drawer a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1024 && drawer && drawer.classList.contains("open")) setMenu(false);
  });

  /* ------------------------------------------------------------------
     nav active state
  ------------------------------------------------------------------ */
  var navLinks = $$(".hdr-nav a, .qbar a");
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ------------------------------------------------------------------
     reveal
  ------------------------------------------------------------------ */
  var revealEls = $$(".rv");
  if ("IntersectionObserver" in window) {
    var rvObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); rvObs.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    revealEls.forEach(function (el) { rvObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ------------------------------------------------------------------
     tabs
  ------------------------------------------------------------------ */
  function initTabs(tabSel, panelSel) {
    var tabs = $$(tabSel);
    if (!tabs.length) return;
    function activate(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var pane = document.getElementById(t.getAttribute("aria-controls"));
        if (pane) {
          pane.classList.toggle("active", on);
          if (on) pane.removeAttribute("hidden");
          else pane.setAttribute("hidden", "");
        }
      });
    }
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { activate(tab); });
      tab.addEventListener("keydown", function (e) {
        var i = tabs.indexOf(tab), n = tabs.length, next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % n];
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + n) % n];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[n - 1];
        if (next) { e.preventDefault(); next.focus(); activate(next); }
      });
    });
  }
  initTabs(".tab", ".panel");
  initTabs(".unit-tab", ".unit-panel");

  /* ------------------------------------------------------------------
     generic open / close for overlays
  ------------------------------------------------------------------ */
  var lastFocus = null;
  function openOverlay(el) {
    if (!el) return;
    lastFocus = document.activeElement;
    el.hidden = false;
    requestAnimationFrame(function () {
      el.classList.add("open");
      updateLock();
      var first = el === done ? $("[data-done-close]", el)
                : $("[data-lb-close]", el);
      var fine = !window.matchMedia || !window.matchMedia("(pointer: coarse)").matches;
      if (first && fine) window.setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 120);
    });
  }
  function closeOverlay(el) {
    if (!el) return;
    el.classList.remove("open");
    updateLock();
    window.setTimeout(function () { el.hidden = true; }, 320);
    if (lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  /* ------------------------------------------------------------------
     gallery lightbox
  ------------------------------------------------------------------ */
  var lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbSub = $("#lbSub");
  $$(".gal-item").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!lightbox) return;
      lbImg.src = btn.getAttribute("data-src");
      lbImg.alt = btn.getAttribute("data-cap") + " 유니트 이미지";
      lbCap.textContent = btn.getAttribute("data-cap");
      lbSub.textContent = btn.getAttribute("data-sub");
      openOverlay(lightbox);
    });
  });
  if (lightbox) {
    $$("[data-lb-close]", lightbox).forEach(function (el) {
      el.addEventListener("click", function () { closeOverlay(lightbox); });
    });
  }

  /* ------------------------------------------------------------------
     done modal
  ------------------------------------------------------------------ */
  if (done) {
    $$("[data-done-close]", done).forEach(function (el) {
      el.addEventListener("click", function () { closeOverlay(done); });
    });
  }

  /* ------------------------------------------------------------------
     escape + focus trap
  ------------------------------------------------------------------ */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (lightbox && lightbox.classList.contains("open")) { closeOverlay(lightbox); return; }
    if (done && done.classList.contains("open")) { closeOverlay(done); return; }
    if (drawer && drawer.classList.contains("open")) setMenu(false);
  });
  [done, lightbox].forEach(function (el) {
    if (!el) return;
    el.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = $$("a[href], button, input, select, textarea", el).filter(function (n) {
        return !n.disabled && n.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  });

  /* ------------------------------------------------------------------
     FAQ accordion
  ------------------------------------------------------------------ */
  $$(".faq-item").forEach(function (item) {
    var btn = $(".faq-q", item);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      item.classList.toggle("open", !open);
    });
  });

  /* ------------------------------------------------------------------
     방문예약 → 네이버폼 (https://naver.me/Gfrely0Z)
     섹션의 CTA 버튼이 네이버폼을 새 창으로 엽니다. 사이트 내 접수 폼은 없습니다.
  ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------
     reservation shortcuts (header / drawer / hero / quick bar)
  ------------------------------------------------------------------ */
  $$('a[href="#visit"]').forEach(function (a) {
    a.addEventListener("click", function (ev) {
      var target = document.getElementById("visit");
      if (!target) return;
      ev.preventDefault();
      if (drawer && drawer.classList.contains("open")) setMenu(false);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(function () { var n = $("#fName"); if (n) n.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ------------------------------------------------------------------
     to top
  ------------------------------------------------------------------ */
  var toTop = $("#toTop");
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------
     year
  ------------------------------------------------------------------ */
  var y = $("#year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
