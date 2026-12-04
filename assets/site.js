/* ==========================================================================
   산곡역 자이 힐스테이트 하늘채 — main script
   ========================================================================== */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------
     scroll lock (any overlay open -> body locked)
  ------------------------------------------------------------------ */
  var welcome = $("#welcome"), done = $("#done"), lightbox = $("#lightbox"), drawer = $("#drawer");
  function updateLock() {
    var open = [welcome, done, lightbox].some(function (el) { return el && el.classList.contains("open"); }) ||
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
      var first = el === welcome ? $(".pop-card[role=dialog]", el)
                : el === done ? $("[data-done-close]", el)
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
     welcome popup (once per visit / hidden for today)
  ------------------------------------------------------------------ */
  var HIDE_KEY = "sxh_popup_hide_date";
  var SEEN_KEY = "sxh_popup_shown";
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function store(kind, key, val) {
    try { (kind === "local" ? window.localStorage : window.sessionStorage)[key === null ? "removeItem" : "setItem"](key, val); } catch (e) {}
  }
  function readStore(kind, key) {
    try { return (kind === "local" ? window.localStorage : window.sessionStorage).getItem(key); } catch (e) { return null; }
  }
  function maybeWelcome() {
    if (!welcome) return;
    if (readStore("local", HIDE_KEY) === dateKey()) return;
    if (readStore("session", SEEN_KEY) === "1") return;
    store("session", SEEN_KEY, "1");
    window.setTimeout(function () { openOverlay(welcome); }, 800);
  }
  if (welcome) {
    $$("[data-pop-close]", welcome).forEach(function (el) {
      el.addEventListener("click", function () { closeOverlay(welcome); });
    });
    var todayBtn = $("#popToday");
    if (todayBtn) {
      todayBtn.addEventListener("click", function () {
        store("local", HIDE_KEY, dateKey());
        closeOverlay(welcome);
      });
    }
    function gotoVisitFromPopup(e) {
      e.preventDefault();
      closeOverlay(welcome);
      var target = document.getElementById("visit");
      window.setTimeout(function () {
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.setTimeout(function () { var n = $("#fName"); if (n) n.focus({ preventScroll: true }); }, 620);
      }, 180);
    }
    var popCta = $("#popCta");
    if (popCta) popCta.addEventListener("click", gotoVisitFromPopup);
    $$("[data-pop-goto]", welcome).forEach(function (el) {
      el.addEventListener("click", gotoVisitFromPopup);
    });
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
    if (welcome && welcome.classList.contains("open")) { closeOverlay(welcome); return; }
    if (drawer && drawer.classList.contains("open")) setMenu(false);
  });
  [welcome, done, lightbox].forEach(function (el) {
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

    /* ── 유입경로(UTM·Referrer) 자동 판별 ────────────────────────
       분양스타 벤치마킹: 광고 최종 URL의 utm_source를 우선 쓰고, 없으면
       document.referrer로 채널을 추정해 네이버/구글/인스타그램/당근/QR/언론사/
       직접(링크) 등으로 분류합니다. 결과는 30일간 localStorage에 보관되어
       페이지를 옮겨 다녀도 같은 값이 구글폼 '유입경로(자동)' 문항으로 전달됩니다.
       값은 영문·숫자·한글·일부 기호만 남깁니다(주입 방지). */
    var SRC = (function () {
      var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "c"];
      var STORE = "sgxi_src_v1";
      function clean(v) {
        return String(v || "").trim().slice(0, 48).replace(/[^0-9A-Za-z\uAC00-\uD7A3._\-]/g, "");
      }
      var utm = {};
      try {
        var q = new URLSearchParams(location.search);
        UTM_KEYS.forEach(function (k) {
          var v = clean(q.get(k));
          if (v) utm[k] = v;
        });
      } catch (e) { utm = {}; }

      var stored = null;
      try { stored = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e2) { stored = null; }
      if (stored && (!stored.t || (Date.now() - stored.t) > 30 * 864e5)) stored = null;

      var LABEL = {
        naver: "네이버", google: "구글", instagram: "인스타그램", ig: "인스타그램",
        fb: "인스타그램", facebook: "인스타그램", meta: "인스타그램",
        daangn: "당근", karrot: "당근", kakao: "카카오톡", kakaotalk: "카카오톡",
        qr: "QR", offline: "QR", youtube: "유튜브", yt: "유튜브",
        blog: "블로그", press: "언론사", news: "언론사", sms: "문자", mms: "문자"
      };
      function fromSource(s) {
        var k = String(s || "").toLowerCase();
        return LABEL[k] || clean(s);
      }
      function fromRef(r) {
        if (!r) return "";
        var h = "";
        try { h = new URL(r).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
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

      var label = "", detail = "";
      if (utm.utm_source) {
        label = fromSource(utm.utm_source);
        var bits = [];
          ["utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) { if (utm[k]) bits.push(utm[k]); });
        detail = bits.join("·");
      } else if (stored && stored.label) {
        label = stored.label;
        detail = stored.detail || "";
      } else {
        label = fromRef(document.referrer) || "직접(링크)";
      }
      var value = (label + (detail ? "·" + detail : "")).slice(0, 40);
      try {
        if (utm.utm_source || !stored) {
          localStorage.setItem(STORE, JSON.stringify({ label: label, detail: detail, utm: utm, t: Date.now() }));
        }
      } catch (e3) {}
      return { value: value, label: label, utm: utm };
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

    // earliest visit date = today
    (function () {
      var now = new Date();
      fDate.min = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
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
        if (!fDate.value) return setErr(fDate, $("#eDate"), "희망 방문일을 선택해 주세요.");
        if (fDate.min && fDate.value < fDate.min) return setErr(fDate, $("#eDate"), "오늘 이후 날짜를 선택해 주세요.");
        return setErr(fDate, $("#eDate"), "");
      },
      time: function () {
        if (!fTime.value) return setErr(fTime, $("#eTime"), "희망 시간을 선택해 주세요.");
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
        doneTitle.textContent = "방문예약이 접수되었습니다";
        doneSub.innerHTML = "담당자가 확인 후 순차적으로 연락드립니다.<br>급하신 경우 분양문의 <b class=\"num\">1800-8919</b>로 연락 주세요.";
        form.reset();
      }, function () {
        doneTitle.textContent = "접수하지 못했습니다";
        doneSub.innerHTML = "네트워크 상태를 확인하신 뒤 다시 한 번 신청해 주시거나,<br>분양문의 <b class=\"num\">1800-8919</b>로 연락 주세요.";
      }).then(function () {
        sending = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "방문예약 신청하기";
        openOverlay(done);
      });
    });
  }

  /* ------------------------------------------------------------------
     reservation shortcuts (header / drawer / hero / quick bar)
  ------------------------------------------------------------------ */
  $$('a[href="#visit"]').forEach(function (a) {
    if (a.id === "popCta" || a.hasAttribute("data-pop-goto")) return;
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

  /* ------------------------------------------------------------------
     start
  ------------------------------------------------------------------ */
  maybeWelcome();
})();
