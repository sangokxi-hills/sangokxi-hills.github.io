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
  /* 안전 원칙: 본문을 숨기는 일은 이 스크립트가 살아 있을 때만 일어난다.
     CSS에는 .rv 를 숨기는 규칙이 없으므로 site.js 가 늦게/아예 로드되지 않아도
     모든 섹션이 처음부터 그대로 보인다. 여기서는 화면 아래(아직 안 보이는) 항목에만
     .rv--wait 를 붙여 스크롤 시 부드럽게 나타나게 하고, 4초 뒤에는 무조건 전부 표시한다. */
  var waitEls = [];
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var vh = window.innerHeight || document.documentElement.clientHeight || 700;
      waitEls = revealEls.filter(function (el) {
        /* 화면에 1px도 걸치지 않은 항목만 감춘다(스크롤 중 로드돼도 깜박임 없게) */
        return el.getBoundingClientRect().top >= vh;
      });
      waitEls.forEach(function (el) { el.classList.add("rv--wait"); });
      var rvObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.remove("rv--wait");
            en.target.classList.add("in");
            rvObs.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
      waitEls.forEach(function (el) { rvObs.observe(el); });
      /* 이중 안전장치: 관찰이 어떤 이유로든 동작하지 않아도 본문이 숨은 채 남지 않게 */
      setTimeout(function () {
        waitEls.forEach(function (el) { el.classList.remove("rv--wait"); el.classList.add("in"); });
      }, 4000);
    } else {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    }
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
     visit form -> Google Form
  ------------------------------------------------------------------ */
  var form = $("#visitForm");
  if (form) {
    var fName = $("#fName"), fPhone = $("#fPhone"), fDate = $("#fDate"),
        fTime = $("#fTime"), fAgree = $("#fAgree"), submitBtn = $("#fSubmit"),
        doneSummary = $("#doneSummary"), doneTitle = $("#doneTitle"), doneSub = $("#doneSub");
    var sending = false;

    var GF = {
      action: "https://docs.google.com/forms/d/e/1FAIpQLSdqUy4WBMFuWrciAhOCYx-BhXFupqbf_LggzlmqCD-ial2TWQ/formResponse",
      entry: {
        name: "entry.1323426107",
        phone: "entry.1738718895",
        when: "entry.1263458129",
        agree: "entry.78958199",
        /* 구글폼 [선택] 단문항 '유입경로(자동)' — UTM/Referrer로 판별한 값을 함께 기록 */
        utm: "entry.116777553"
      }
    };

    /* ── 유입경로 = 접속 도메인 + URL 파라미터 자동 기록 ──────────────
       구글폼 [선택] '유입경로(자동)'에 "도메인 | utm_source·medium=cpc·media=27758·keyword=…" 형식으로 전송합니다.
       예) https://home.eruda.kr/?utm_source=cafe_powerlink -> "home.eruda.kr | cafe_powerlink"
       파라미터 없이 들어오면 "home.eruda.kr | 직접(링크)"(또는 유입 도메인 추정값). 같은 사이트 안에서는 30일간 값이 유지됩니다. */
    var SRC = (function () {
      /* [파라미터, 표시 접두어] — utm_source는 값 그대로, 나머지는 뜻을 알 수 있게 접두어를 붙입니다. */
      var PARAM_KEYS = [["utm_source", ""], ["utm_medium", "medium="], ["utm_campaign", "campaign="],
                        ["utm_content", "content="], ["utm_term", "term="], ["n_media", "media="],
                        ["n_keyword", "keyword="], ["n_query", "query="]];
      var STORE = "sgxi_src_v2";
      function clean(v, max) {
        return String(v == null ? "" : v).trim().slice(0, max || 32).replace(/[^0-9A-Za-z\uAC00-\uD7A3._\-]/g, "");
      }
      var host = "";
      try { host = String(location.hostname || "").replace(/^www\./, "").slice(0, 40); } catch (e) {}

      var bits = [];
      try {
        var q = new URLSearchParams(location.search);
        PARAM_KEYS.forEach(function (kv) {
          var v = clean(q.get(kv[0]), 32);
          v = v ? kv[1] + v : "";
          if (v && bits.indexOf(v) < 0) bits.push(v);
        });
        /* 예전 링크 호환: utm_source가 없으면 ?c= 값을 채널로 씁니다. */
        if (!q.get("utm_source")) {
          var cv = clean(q.get("c"), 32);
          if (cv && bits.indexOf(cv) < 0) bits.unshift(cv);
        }
      } catch (e2) {}

      var stored = null;
      try { stored = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e3) { stored = null; }
      if (stored && (!stored.t || (Date.now() - stored.t) > 30 * 864e5)) stored = null;
      if (stored && stored.host && stored.host !== host) stored = null;

      function fromRef(r) {
        if (!r) return "";
        var h = "";
        try { h = new URL(r).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
        if (h === host) return "";
        if (/(^|\.)naver\.com$|naver\.me$/.test(h)) return h.indexOf("blog.") === 0 ? "네이버블로그" : "네이버";
        if (/(^|\.)google\./.test(h)) return "구글";
        if (/(^|\.)instagram\.com$|(^|\.)facebook\.com$|fb\.me$/.test(h)) return "인스타그램";
        if (/(^|\.)daangn\.com$|karrotmarket\.com$/.test(h)) return "당근";
        if (/(^|\.)kakao\.com$/.test(h)) return "카카오톡";
        if (/(^|\.)youtube\.com$|youtu\.be$/.test(h)) return "유튜브";
        if (/(^|\.)tistory\.com$/.test(h)) return "블로그";
        if (/(^|\.)daum\.net$|(^|\.)nate\.com$/.test(h)) return "다음";
        return h.slice(0, 24);
      }

      var detail = bits.length ? bits.join("·") : "";
      if (!detail) detail = (stored && stored.detail) ? stored.detail : (fromRef(document.referrer) || "직접(링크)");
      var value = (host ? host + " | " : "") + detail;
      value = value.slice(0, 90);
      try {
        if (bits.length || !stored) localStorage.setItem(STORE, JSON.stringify({ host: host, detail: detail, t: Date.now() }));
      } catch (e4) {}
      return { value: value, host: host, detail: detail };
    })();

    function formBody(p) {
      var parts = [];
      function add(k, v) { parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(v)); }
      add(GF.entry.name, p.name);
      add(GF.entry.phone, p.phone);
      add(GF.entry.when + "_year", p.year);
      add(GF.entry.when + "_month", p.month);
      add(GF.entry.when + "_day", p.day);
      add(GF.entry.when + "_hour", p.hour);
      add(GF.entry.when + "_minute", p.minute);
      add(GF.entry.agree, "동의합니다");
      if (GF.entry.utm && SRC.value) add(GF.entry.utm, SRC.value);
      add("fvv", "1");
      add("pageHistory", "0");
      return parts.join("&");
    }

    function sendReservation(p) {
      if (typeof fetch !== "function") return Promise.reject(new Error("fetch unsupported"));
      return fetch(GF.action, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: formBody(p)
      });
    }

    // 오늘부터 14일치 날짜를 드롭다운으로 채움 (달력 위젯 없이 한 번에 선택)
    (function () {
      var DAY = ["일", "월", "화", "수", "목", "금", "토"];
      var now = new Date();
      for (var i = 0; i < 14; i++) {
        var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        var y = d.getFullYear();
        var m = String(d.getMonth() + 1).padStart(2, "0");
        var dd = String(d.getDate()).padStart(2, "0");
        var opt = document.createElement("option");
        opt.value = y + "-" + m + "-" + dd;
        opt.textContent = y + "-" + m + "-" + dd + " (" + DAY[d.getDay()] + ")";
        fDate.appendChild(opt);
      }
    })();

    function setErr(input, errEl, msg) {
      if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
      if (errEl) errEl.textContent = msg || "";
      return !msg;
    }
    var validators = {
      name: function () {
        var v = fName.value.trim();
        if (!v) return setErr(fName, $("#eName"), "성함을 입력해 주세요.");
        if (v.length < 2) return setErr(fName, $("#eName"), "성함을 2자 이상 입력해 주세요.");
        return setErr(fName, $("#eName"), "");
      },
      phone: function () {
        var v = fPhone.value.trim();
        if (!v) return setErr(fPhone, $("#ePhone"), "연락처를 입력해 주세요.");
        if (!/^0\d{1,2}-\d{3,4}-\d{4}$/.test(v)) return setErr(fPhone, $("#ePhone"), "연락처 형식을 확인해 주세요. (예: 010-1234-5678)");
        return setErr(fPhone, $("#ePhone"), "");
      },
      date: function () {
        if (!fDate.value) return setErr(fDate, $("#eDate"), "방문 희망일을 선택해 주세요.");
        return setErr(fDate, $("#eDate"), "");
      },
      time: function () {
        if (!fTime.value) return setErr(fTime, $("#eTime"), "방문 시간대를 선택해 주세요.");
        return setErr(fTime, $("#eTime"), "");
      },
      agree: function () {
        if (!fAgree.checked) return setErr(null, $("#eAgree"), "개인정보 수집·이용에 동의해 주세요.");
        return setErr(null, $("#eAgree"), "");
      }
    };

    // phone auto format
    fPhone.addEventListener("input", function () {
      var d = fPhone.value.replace(/\D/g, "").slice(0, 11);
      var out = d;
      if (d.length > 7) out = d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4);
      else if (d.length > 3) out = d.slice(0, 3) + "-" + d.slice(3);
      fPhone.value = out;
    });

    [[fName, "name"], [fPhone, "phone"], [fDate, "date"]].forEach(function (p) {
      p[0].addEventListener("blur", validators[p[1]]);
    });
    fTime.addEventListener("change", validators.time);
    fAgree.addEventListener("change", validators.agree);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "phone", "date", "time", "agree"].forEach(function (k) { if (!validators[k]()) ok = false; });
      if (!ok) {
        var bad = $("[aria-invalid='true']", form) || $("#eAgree");
        if (bad) { bad.scrollIntoView({ behavior: "smooth", block: "center" }); if (bad.focus) bad.focus({ preventScroll: true }); }
        return;
      }
      if (sending) return;

      /* 같은 기기 중복 제출·폼 도배 차단 (실제 고객은 10분 뒤 다시 접수 가능) */
      var g = (window.SGXIGuard && SGXIGuard.gate) ? SGXIGuard.gate(fPhone.value) : { ok: true };
      if (!g.ok) {
        var gm = $("#eGuard");
        if (gm) {
          gm.textContent = g.msg || "";
          gm.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      var dp = fDate.value.split("-"), tp = fTime.value.split(":");
      var payload = {
        name: fName.value.trim(),
        phone: fPhone.value,
        year: Number(dp[0]), month: Number(dp[1]), day: Number(dp[2]),
        hour: Number(tp[0] || 0), minute: Number(tp[1] || 0)
      };

      doneSummary.innerHTML = [
        ["성함", payload.name],
        ["연락처", payload.phone],
        ["방문 희망", dp[0] + "년 " + Number(dp[1]) + "월 " + Number(dp[2]) + "일 " + fTime.value]
      ].map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");

      sending = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "접수 중…";

      sendReservation(payload).then(function () {
        if (window.SGXIGuard && SGXIGuard.lead) SGXIGuard.lead(payload.phone);
        if (window.SGXI_GA4 && SGXI_GA4.lead) SGXI_GA4.lead("visit_form");
        doneTitle.textContent = "방문예약이 접수되었습니다";
        doneSub.innerHTML = "담당자가 확인 후 순차적으로 연락드립니다.<br>급하신 경우 분양문의 <b class=\"num\">1800-8919</b>로 연락 주세요.";
        form.reset();
      }, function () {
        doneTitle.textContent = "접수하지 못했습니다";
        doneSub.innerHTML = "네트워크 상태를 확인하신 뒤 다시 한 번 신청해 주시거나,<br>분양문의 <b class=\"num\">1800-8919</b>로 연락 주세요.";
      }).then(function () {
        sending = false;
        submitBtn.disabled = false;
        submitBtn.innerHTML = '방문 예약 접수 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
        openOverlay(done);
      });
    });
  }

  /* ------------------------------------------------------------------
     reservation shortcuts (header / drawer / hero / quick bar)
     · 모바일(≤1024px)은 1열 배치라 #visit 섹션 상단에는 안내 블록만 보이고
       폼 카드는 1화면 아래에 있다 → .form-card를 고정 헤더+퀵바 아래로 바로 스크롤.
     · 데스크톱(2단 배치)은 기존처럼 #visit 섹션 상단으로 이동.
  ------------------------------------------------------------------ */
  var IS_MOBILE = "(max-width:1024px)";
  function topChromeHeight() {
    var h = 0;
    var hd = $(".hdr") || $("header");
    var qb = $(".qbar");
    if (hd && hd.getBoundingClientRect) h += hd.getBoundingClientRect().height;
    if (qb && window.getComputedStyle && window.getComputedStyle(qb).position === "sticky") {
      h += qb.getBoundingClientRect().height;
    }
    return h;
  }
  function visitOffset(el) {
    var off = 0, v;
    try { v = parseFloat(window.getComputedStyle(el).scrollMarginTop); if (v > 0) off = v; } catch (e) {}
    var chrome = topChromeHeight() + 10;
    return chrome > off ? chrome : off;
  }
  function jumpToY(y) {
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    root.style.scrollBehavior = prev;
  }
  function scrollToVisitForm(smooth) {
    var visit = document.getElementById("visit");
    if (!visit) return null;
    if (!window.matchMedia || !window.matchMedia(IS_MOBILE).matches) {
      visit.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      return visit;
    }
    var card = $(".form-card", visit) || $("#fName") || visit;
    var y = Math.max(0, card.getBoundingClientRect().top + window.pageYOffset - visitOffset(card));
    if (smooth) {
      try { window.scrollTo({ top: y, behavior: "smooth" }); } catch (e) { jumpToY(y); }
    } else {
      jumpToY(y);
    }
    return card;
  }
  var visitTimer = 0, visitTimer2 = 0;
  $$('a[href="#visit"]').forEach(function (a) {
    a.addEventListener("click", function (ev) {
      var visit = document.getElementById("visit");
      if (!visit) return;
      ev.preventDefault();
      if (drawer && drawer.classList.contains("open")) setMenu(false);
      scrollToVisitForm(true);

      function settle() {
        if (window.matchMedia && window.matchMedia(IS_MOBILE).matches) {
          var card = $(".form-card", visit);
          if (card) {
            /* 등장 애니메이션(translateY 20px)·이미지 로딩으로 위치가 바뀌면 한 번 더 보정 */
            var want = card.getBoundingClientRect().top + window.pageYOffset - visitOffset(card);
            if (Math.abs(want - window.pageYOffset) > 6) scrollToVisitForm(false);
          }
        }
      }
      window.clearTimeout(visitTimer);
      window.clearTimeout(visitTimer2);
      visitTimer = window.setTimeout(function () {
        settle();
        var n = $("#fName");
        if (n) n.focus({ preventScroll: true });
      }, 750);
      visitTimer2 = window.setTimeout(settle, 1400);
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
