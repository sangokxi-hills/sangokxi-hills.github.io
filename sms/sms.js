/* 산곡역 자이 힐스테이트 하늘채 · 예약·홍보 문자 자동 생성기 (1총괄 1본부 1팀 내부용) */
(function () {
  'use strict';

  /* ============================================================
     팀원 명단 (팀 통합시트 '팀원_명단' 기준 · 2026-12-03)
     ============================================================ */
  var STAFF = [
    { t: '이사', n: '손창현', p: '010-5904-9289' },
    { t: '실장', n: '유수영', p: '010-6341-5308' },
    { t: '실장', n: '이경민', p: '010-3192-6477' },
    { t: '부장', n: '김건', p: '010-6483-4899' },
    { t: '부장', n: '김병기', p: '010-5327-4794' },
    { t: '팀장', n: '윤대용', p: '010-5239-0324' },
    { t: '팀장', n: '유현주', p: '010-5168-8849' },
    { t: '팀장', n: '이숙', p: '010-2281-4112' },
    { t: '팀장', n: '최윤정', p: '010-5388-0589' }
  ];
  var DEFAULT_STAFF = 1; // 유수영 실장
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var $ = function (id) { return document.getElementById(id); };

  var state = {
    staffIdx: DEFAULT_STAFF,
    custom: { t: '', n: '', p: '' },
    tab: 'promo',
    cust: '',
    tel: '',
    date: '',
    time: '11:00'
  };

  /* ============================================================
     문자 원문
     ============================================================ */
  function sName(s) { return (s.n || '').trim() || '○○○'; }
  function sTitle(s) { return (s.t || '').trim(); }
  function sLabel(s) { return (sName(s) + ' ' + sTitle(s)).trim(); }
  function sPhone(s) { return (s.p || '').trim() || '010-0000-0000'; }

  function promoText(s) {
    return [
      '🔷 산곡역 자이 힐스테이트 하늘채 🔷',
      '',
      '7호선 산곡역 6번 출구 바로 앞,',
      '2,706세대 대단지 계약 진행 중입니다.',
      '',
      '♥️홈페이지: https://sangokxi-hills.github.io/',
      '',
      '■ 분양 조건',
      '· 계약금 5% — 계약 시 1차 1,000만 원',
      '· 중도금 60% 6회 분납 (이자후불제)',
      '· 잔금 35% 입주 지정기간',
      '· 계약고객 무상옵션 6종 (약 1,200만 원 상당)',
      '· 비규제지역 · 실거주의무 없음',
      '',
      '■ 무상옵션 6종',
      '천장형 시스템에어컨 · 3구 인덕션 · 식기세척기',
      '현관 3연동 자동중문 · 붙박이장 · 비데일체형 양변기',
      '',
      '■ 현재 계약 진행 중 · 동·호수 상담 가능',
      '원하시는 동·층·향을 먼저 확인해 드립니다.',
      '',
      '■ 입지',
      '· 7호선 산곡역 5·6번 출구 앞 초역세권',
      '· 롯데마트 부평점 · CGV · 부평시장 상권',
      '· 단지 앞 초등학교 도보 통학권',
      '· 원적산 공원과 둘레길',
      '',
      '전용 50·59·75·84㎡ 9개 타입 / 20개동 최고 33층',
      '2029년 12월 입주 예정',
      '',
      '▶ 방문예약 ' + sLabel(s) + ' ' + sPhone(s),
      '',
      '방문예약 후 견본주택에 오시면 사은품 증정',
      '견본주택 인천시 부평구 산곡동 43-2',
      '(7호선 산곡역 6번 출구 앞)'
    ].join('\n');
  }

  function resvText(s, info) {
    var who = info.cust ? info.cust + ' 고객님' : '고객님';
    var dt = info.date
      ? ymdText(info.date) + ' (' + wdText(info.date) + ')\n' + timeText(info.time)
      : '예약 일시를 선택해 주세요';
    var greet = info.date ? wdText(info.date) + '요일에 반갑게 인사드리겠습니다 ^^'
                          : '반갑게 인사드리겠습니다 ^^';
    return [
      '✅️『예약 안내』',
      '',
      '안녕하세요, 🙂  ' + who,
      '산곡역 자이 힐스테이트 하늘채',
      '담당 ' + sLabel(s) + '입니다.',
      '고객님의 소중한 시간 내어 방문 예약해주셔서 진심으로 감사합니다.',
      '---',
      '✅️『모델하우스 예약 일시』',
      '',
      '🔹 예약 일시 : ' + dt,
      '🔹 담당자 : ' + sLabel(s),
      '🔹 연락처 : ' + sPhone(s),
      '---',
      '✅️『예약 유의사항』',
      '',
      '✔ 저희 모델하우스는 예약 담당제로 운영됩니다.',
      '✔ 지정된 담당자 없이 상담이 어렵고,',
      '예약하신 상담 시간을 꼭 준수 부탁드립니다.',
      '',
      '✅ 안내데스크에 본 문자 보여주시면, 불편 없이 바로 입장 가능하십니다 😊',
      '',
      '❤️ 모델하우스 오시는 길',
      '인천시 부평구 산곡동 43-2',
      '',
      '🍀 안전운전 하시고요,',
      greet
    ].join('\n');
  }

  function reportText(s, info) {
    var tail = digits(info.tel).slice(-6);
    var tel6 = tail.length === 6 ? tail.slice(0, 2) + '-' + tail.slice(2) : '(번호 미입력)';
    var d = info.date ? new Date(info.date + 'T00:00:00') : null;
    var t = info.time ? info.time.split(':') : ['', ''];
    return [
      '1총괄 1본부 1팀',
      sLabel(s),
      info.cust || '(고객명)',
      tel6,
      '방문 날짜 및 시간: ' + (d ? (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' : '') + (t[0] ? parseInt(t[0], 10) + '시' : '')
    ].join('\n');
  }

  /* ============================================================
     포맷 도우미
     ============================================================ */
  function digits(v) { return String(v || '').replace(/\D/g, ''); }

  function fmtTel(v) {
    var d = digits(v).slice(0, 11);
    if (d.length < 4) return d;
    if (d.length < 7) return d.slice(0, 3) + '-' + d.slice(3);
    if (d.length < 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    if (d.length < 11) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
  }

  function ymdText(iso) {
    var d = new Date(iso + 'T00:00:00');
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function wdText(iso) { return WD[new Date(iso + 'T00:00:00').getDay()]; }

  function timeText(hm) {
    var p = String(hm || '11:00').split(':');
    var h = parseInt(p[0], 10), m = parseInt(p[1] || '0', 10);
    var ampm = h < 12 ? '오전' : '오후';
    var hh = h === 0 ? 12 : (h > 12 ? h - 12 : h);
    return ampm + ' ' + hh + '시' + (m ? ' ' + m + '분' : '');
  }

  function byteLen(s) {
    var n = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      n += (c < 128) ? 1 : 2;
    }
    return n;
  }

  /* ============================================================
     담당자
     ============================================================ */
  function buildStaffSelect() {
    var sel = $('fStaff');
    var html = '';
    STAFF.forEach(function (s, i) {
      html += '<option value="' + i + '">' + s.t + ' ' + s.n + ' · ' + s.p + '</option>';
    });
    html += '<option value="custom">✏️ 직접 입력 (다른 팀원)</option>';
    sel.innerHTML = html;

    var saved = null;
    try { saved = localStorage.getItem('sangok.sms.staff'); } catch (e) { }
    if (saved !== null && saved !== 'custom' && STAFF[+saved]) {
      state.staffIdx = +saved;
    }
    sel.value = String(state.staffIdx);
    syncCustomBox();
  }

  function currentStaff() {
    if (state.staffIdx === 'custom') {
      return {
        t: (state.custom.t || '').trim(),
        n: (state.custom.n || '').trim(),
        p: (state.custom.p || '').trim()
      };
    }
    return STAFF[state.staffIdx] || STAFF[DEFAULT_STAFF];
  }

  function syncCustomBox() {
    $('customBox').hidden = state.staffIdx !== 'custom';
  }

  /* ============================================================
     예약 시간 옵션 (견본주택 운영 10:00 ~ 18:00, 30분 단위)
     ============================================================ */
  function buildTimeOptions() {
    var sel = $('fTime');
    var html = '';
    for (var h = 10; h <= 18; h++) {
      for (var m = 0; m < 60; m += 30) {
        if (h === 18 && m > 0) break;
        var v = (h < 10 ? '0' : '') + h + ':' + (m ? '30' : '00');
        html += '<option value="' + v + '">' + timeText(v) + '</option>';
      }
    }
    sel.innerHTML = html;
    sel.value = state.time;
  }

  function validDate(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return false;
    var y = parseInt(v.slice(0, 4), 10);
    if (y < 2000 || y > 2100) return false;
    return !isNaN(new Date(v + 'T00:00:00').getTime());
  }

  function setDate(iso) {
    state.date = iso || '';
    $('fDate').value = state.date;
    update();
  }

  function isoOf(d) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function chipDate(kind) {
    var d = new Date();
    if (kind === 'tomorrow') d.setDate(d.getDate() + 1);
    else if (kind === 'sat' || kind === 'sun') {
      var target = kind === 'sat' ? 6 : 0;
      var diff = (target - d.getDay() + 7) % 7;
      d.setDate(d.getDate() + diff);
    }
    return isoOf(d);
  }

  function todayISO() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  /* ============================================================
     화면 갱신
     ============================================================ */
  var lastText = '';

  function update() {
    var s = currentStaff();
    var info = { cust: state.cust.trim(), tel: state.tel, date: validDate(state.date) ? state.date : '', time: state.time };

    var promo = promoText(s);
    var resv = resvText(s, info);
    var text = state.tab === 'promo' ? promo : resv;

    var needMore = [];
    if (state.staffIdx === 'custom') {
      if (!s.n) needMore.push('이름');
      if (!s.p) needMore.push('연락처');
    }
    if (state.tab === 'resv') {
      if (!info.cust) needMore.push('고객명');
      if (!info.date) needMore.push('예약 날짜');
    }

    $('outBox').textContent = text;
    lastText = text;

    var b = byteLen(text);
    $('byteInfo').textContent = b.toLocaleString() + 'byte';
    var tEl = $('typeInfo');
    tEl.textContent = b <= 90 ? 'SMS' : (b <= 2000 ? 'LMS' : '2,000byte 초과');
    tEl.className = 'type' + (b > 90 && b <= 2000 ? ' lms' : '');

    var blocked = needMore.length > 0;
    $('btnCopy').disabled = blocked;
    $('btnSms').disabled = blocked;

    var hint = $('blkHint');
    if (blocked) {
      hint.className = 'hint warn';
      hint.innerHTML = '빈 칸을 채워 주세요 — <b>' + needMore.join(' · ') + '</b>';
    } else if (!digits(info.tel)) {
      hint.className = 'hint';
      hint.innerHTML = '고객 연락처를 넣으면 <b>문자 앱에 수신번호까지</b> 자동으로 채워집니다.';
    } else {
      hint.className = 'hint';
      hint.innerHTML = '버튼을 누르면 <b>' + fmtTel(info.tel) + '</b>(으)로 보내는 문자 앱이 열립니다.';
    }

    // 예약 일시 미리보기
    $('dateHint').innerHTML = info.date
      ? '📅 <b>' + ymdText(info.date) + ' (' + wdText(info.date) + ') ' + timeText(state.time) + '</b>'
      : '날짜를 고르면 <b>요일까지</b> 자동으로 들어갑니다.';

    // 날짜 빠른 선택 상태
    Array.prototype.forEach.call(document.querySelectorAll('#dateChips button'), function (b) {
      if (chipDate(b.dataset.d) === info.date) b.classList.add('on');
      else b.classList.remove('on');
    });

    // 당일 예방 보고
    $('reportBox').textContent = reportText(s, info);

    drawCard(s);
  }

  /* ============================================================
     복사 / 문자 앱
     ============================================================ */
  function toast(msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, ms || 2000);
  }

  function copyText(text, okMsg) {
    var done = function () { toast(okMsg || '복사했어요. 문자 앱에 붙여 넣으세요.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  function legacyCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { }
    document.body.removeChild(ta);
    if (ok) done();
    else toast('복사가 안 되면 문장을 길게 눌러 직접 복사해 주세요.', 2800);
  }

  function openSms() {
    var num = digits(state.tel);
    var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
    var url = 'sms:' + num + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(lastText);
    try { window.location.href = url; }
    catch (e) { toast('문자 앱을 열 수 없어요. 내용을 복사해 주세요.'); }
  }

  /* ============================================================
     방문예약증 명함 (캔버스로 담당자 이름·번호 덮어 그리기)
     ============================================================ */
  var baseImg = null;
  var cardReady = false;
  var lastCardStaff = null;
  var NAVY = '#001832';
  var YELLOW = '#F8E800';

  function loadBase() {
    var im = new Image();
    im.onload = function () { baseImg = im; finishReady(); };
    im.onerror = function () { finishReady(); };
    im.src = 'img/card-base.jpg';
  }

  function loadFonts() {
    if (!document.fonts || !document.fonts.load) { cardReady = true; return; }
    Promise.all([
      document.fonts.load('800 88px Pretendard'),
      document.fonts.load('700 32px Pretendard'),
      document.fonts.load('600 44px Pretendard')
    ]).then(function () {
      return document.fonts.ready;
    }).then(finishReady, finishReady);
  }

  var fontsDone = false;
  function finishReady() {
    if (!baseImg) return;
    if (document.fonts && document.fonts.status === 'loading') return;
    fontsDone = true;
    cardReady = true;
    drawCard(currentStaff());
  }

  function measureSpaced(ctx, text, size, spacing) {
    ctx.font = '800 ' + size + 'px Pretendard, "Malgun Gothic", sans-serif';
    var w = 0;
    for (var i = 0; i < text.length; i++) w += ctx.measureText(text[i]).width + (i < text.length - 1 ? spacing : 0);
    return w;
  }

  function drawSpaced(ctx, text, x, y, size, weight, color, spacing) {
    ctx.font = weight + ' ' + size + 'px Pretendard, "Malgun Gothic", sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    for (var i = 0; i < text.length; i++) {
      ctx.fillText(text[i], x, y);
      x += ctx.measureText(text[i]).width + spacing;
    }
    return x;
  }

  function drawCard(s) {
    if (!cardReady || !baseImg) return;
    if (lastCardStaff && lastCardStaff.t === s.t && lastCardStaff.n === s.n && lastCardStaff.p === s.p) return;
    lastCardStaff = { t: s.t, n: s.n, p: s.p };

    var cv = $('cv');
    var ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 1024, 1536);
    ctx.drawImage(baseImg, 0, 0, 1024, 1536);

    // 1) 이름 줄 지우기 (실장 + 이름 자리)
    ctx.fillStyle = NAVY;
    ctx.fillRect(40, 1112, 944, 146);

    // 2) 직함
    if (sTitle(s)) drawSpaced(ctx, sTitle(s), 70, 1160, 32, '700', '#FFFFFF', 2);

    // 3) 이름 (폭 274px 안에 맞추기)
    var size = 88, nm = sName(s);
    while (size > 40 && measureSpaced(ctx, nm, size, 8) > 274) size -= 2;
    drawSpaced(ctx, nm, 66, 1244, size, '800', '#FFFFFF', 8);

    // 4) 구분선
    ctx.fillStyle = '#1C3452';
    ctx.fillRect(351, 1150, 3, 92);

    // 5) Mobile
    drawSpaced(ctx, 'Mobile', 400, 1216, 44, '600', '#FFFFFF', 0);

    // 6) 연락처 (405px 안으로 가로 압축)
    var phone = (s.p || '').trim();
    if (phone) {
      ctx.save();
      ctx.font = '800 92px Pretendard, "Malgun Gothic", sans-serif';
      var w = ctx.measureText(phone).width;
      var k = Math.min(1, 405 / w);
      ctx.translate(575, 1240);
      ctx.scale(k, 1);
      ctx.fillStyle = YELLOW;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(phone, 0, 0);
      ctx.restore();
    }
  }

  function cardFileName() {
    var s = currentStaff();
    return '방문예약증_명함_' + (s.n || '담당자') + '_' + (s.t || '') + '.jpg';
  }

  function saveCard() {
    if (!cardReady) { toast('명함을 만드는 중이에요. 잠시 후 다시 눌러 주세요.'); return; }
    var cv = $('cv');
    var done = false;
    var fallback = function () {
      if (done) return;
      done = true;
      try {
        var url = cv.toDataURL('image/jpeg', 0.92);
        var a = document.createElement('a');
        a.href = url;
        a.download = cardFileName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast('명함 이미지를 저장했어요.');
      } catch (e) {
        toast('저장이 안 되면 [크게 보기]에서 길게 눌러 저장해 주세요.', 3000);
      }
    };
    if (cv.toBlob) {
      cv.toBlob(function (blob) {
        if (!blob) { fallback(); return; }
        done = true;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = cardFileName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('명함 이미지를 저장했어요.');
      }, 'image/jpeg', 0.92);
    } else {
      fallback();
    }
  }

  function openCard() {
    if (!cardReady) { toast('명함을 만드는 중이에요.'); return; }
    var cv = $('cv');
    var url = cv.toDataURL('image/jpeg', 0.92);
    var w = window.open('', '_blank');
    if (!w) { toast('새 창이 막혀 있어요. 저장 버튼을 눌러 주세요.'); return; }
    w.document.write('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>방문예약증 명함</title><body style="margin:0;background:#0B1B2C"><img src="' + url + '" style="display:block;width:100%;height:auto"></body>');
    w.document.close();
  }

  /* ============================================================
     이벤트 연결
     ============================================================ */
  function bind() {
    $('fStaff').addEventListener('change', function (e) {
      var v = e.target.value;
      state.staffIdx = v === 'custom' ? 'custom' : parseInt(v, 10);
      try {
        if (v === 'custom') localStorage.removeItem('sangok.sms.staff');
        else localStorage.setItem('sangok.sms.staff', v);
      } catch (err) { }
      syncCustomBox();
      update();
    });

    ['cTitle', 'cName'].forEach(function (id) {
      $(id).addEventListener('input', function (e) {
        if (id === 'cTitle') state.custom.t = e.target.value;
        else state.custom.n = e.target.value;
        update();
      });
    });

    $('cPhone').addEventListener('input', function (e) {
      var v = fmtTel(e.target.value);
      e.target.value = v;
      state.custom.p = v;
      update();
    });

    $('fCust').addEventListener('input', function (e) {
      state.cust = e.target.value;
      update();
    });

    $('fCustTel').addEventListener('input', function (e) {
      var v = fmtTel(e.target.value);
      e.target.value = v;
      state.tel = v;
      update();
    });

    $('fDate').addEventListener('input', function (e) {
      state.date = e.target.value;
      update();
    });

    Array.prototype.forEach.call(document.querySelectorAll('#dateChips button'), function (b) {
      b.addEventListener('click', function () {
        setDate(chipDate(b.dataset.d));
      });
    });

    $('fTime').addEventListener('change', function (e) {
      state.time = e.target.value;
      update();
    });

    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        state.tab = b.dataset.tab;
        update();
      });
    });

    $('btnCopy').addEventListener('click', function () { copyText(lastText); });
    $('btnSms').addEventListener('click', openSms);
    $('btnCard').addEventListener('click', saveCard);
    $('btnCardOpen').addEventListener('click', openCard);
    $('btnReport').addEventListener('click', function () {
      copyText($('reportBox').textContent, '당일 예방 양식을 복사했어요.');
    });
  }

  function init() {
    buildStaffSelect();
    buildTimeOptions();
    $('fDate').min = todayISO();
    bind();
    loadFonts();
    loadBase();
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
