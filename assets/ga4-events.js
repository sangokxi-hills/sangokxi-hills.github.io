/* ==========================================================================
   산곡역 자이 힐스테이트 하늘채 — GA4 이벤트 수집 (sangokxi.eruda.kr)
   · 페이지 조회·스크롤·이탈 클릭·양식 상호작용은 GA4 향상된 측정이 자동 수집
   · 여기서 추가로 보내는 이벤트
       phone_click       전화번호(tel:) 탭
       reservation_click 방문예약·관심고객 등록 버튼/링크 탭
       generate_lead     방문예약 접수 성공 (각 페이지 스크립트에서 SGXI_GA4.lead() 호출)
   ========================================================================== */
(function () {
  "use strict";

  function send(name, params) {
    if (typeof window.gtag === "function") window.gtag("event", name, params || {});
  }

  function clean(v, max) {
    return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max || 60);
  }

  /* 방문예약·관심고객 등록 폼으로 이동시키는 버튼·링크 */
  var RESERVE_SEL = [
    'a[href="#visit"]',
    'a[href="#reserve"]',
    'a[href="#contact"]',
    '[data-xi-cta]',
    'a.cta--primary'
  ].join(',');

  document.addEventListener("click", function (ev) {
    var node = ev.target;
    var el = node && node.closest ? node.closest("a, button") : null;
    if (!el) return;

    var href = el.getAttribute("href") || "";
    var text = clean(el.getAttribute("aria-label") || el.textContent, 50);
    var cls = typeof el.className === "string" ? el.className : "";
    var placement = clean(cls.split(/\s+/)[0] || "", 30);

    if (href.indexOf("tel:") === 0) {
      send("phone_click", { link_url: href, link_text: text, placement: placement });
      return;
    }
    if (el.matches && el.matches(RESERVE_SEL)) {
      send("reservation_click", {
        link_url: href || ("#" + (el.id || "button")),
        link_text: text,
        placement: placement
      });
    }
  }, false);

  /* 방문예약 접수 성공 시 각 페이지의 접수 완료 처리에서 호출 */
  window.SGXI_GA4 = {
    lead: function (method) {
      send("generate_lead", { method: method || "visit_form", page_path: location.pathname });
    }
  };
})();
