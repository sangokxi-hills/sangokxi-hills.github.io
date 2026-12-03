/* =========================================================
   산곡역 자이 힐스테이트 하늘채 · 팀 전단지/명함 생성기
   - 모든 도안은 캔버스에 직접 그립니다 (해상도 자유 / 폰트 선명)
   - 개인정보는 서버로 전송되지 않습니다 (100% 브라우저 내 처리)
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- 기본 상수 ---------------- */
  var W = 1240, H = 1754;                 // A4 비율(210×297) 기준 좌표계
  var NAVY = '#0F2947';
  var NAVY_DEEP = '#04162E';
  var GOLD = '#C9A24E';
  var GOLD_L = '#E7C97F';
  var CREAM = '#FFFDF7';
  var CREAM2 = '#FBF3E2';
  var GREEN = '#1E6B33';
  var FONT = 'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

  /* ---------------- 현장 정보 (검증된 조건만) ---------------- */
  var D = {
    brand: 'Xi · HILLSTATE · 하늘채',
    name: '산곡역 자이 힐스테이트 하늘채',
    makers: 'GS건설 · 현대건설 · 코오롱글로벌',
    scale: '총 2,706세대 (일반분양 1,289세대)',
    moveIn: '2029년 12월 입주 예정',
    addr: '인천광역시 부평구 산곡동 43-2',
    addr2: '인천광역시 부평구 산곡동 10번지 일원',
    transit: '7호선 산곡역 6번출구 바로 앞 초역세권',
    gift: '방문 예약 후 견본주택 방문 시 사은품 증정',
    options: [
      ['천장형 시스템에어컨', 'ac'],
      ['3구 인덕션', 'induction'],
      ['식기세척기', 'dishwasher'],
      ['현관 3연동 자동중문', 'door'],
      ['비데일체형 양변기', 'bidet'],
      ['붙박이장(59㎡ 이상)', 'closet']
    ]
  };

  /* ---------------- 캔버스 헬퍼 ---------------- */
  function fs(size, weight) { return weight + ' ' + size + 'px ' + FONT; }

  function tw(ctx, s, size, weight, ls) {
    ctx.font = fs(size, weight);
    var w = ctx.measureText(s).width;
    if (ls) w += ls * Math.max(0, Array.from(s).length - 1);
    return w;
  }

  function ts(ctx, s, x, y, o) {
    o = o || {};
    var size = o.size || 32;
    var weight = o.weight || 700;
    var ls = o.ls || 0;
    if (o.maxW) {
      var min = o.minSize || 12;
      while (size > min && tw(ctx, s, size, weight, ls) > o.maxW) size -= 1;
    }
    ctx.font = fs(size, weight);
    ctx.fillStyle = o.color || NAVY;
    ctx.textBaseline = o.baseline || 'alphabetic';
    var chars = Array.from(s);
    if (!ls) {
      ctx.textAlign = o.align || 'left';
      ctx.fillText(s, x, y);
    } else {
      var widths = chars.map(function (c) { return ctx.measureText(c).width; });
      var total = widths.reduce(function (a, b) { return a + b; }, 0) + ls * Math.max(0, chars.length - 1);
      var cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
      ctx.textAlign = 'left';
      chars.forEach(function (c, i) { ctx.fillText(c, cx, y); cx += widths[i] + ls; });
    }
    return size;
  }

  function names(ctx, s, x, y, o) {
    var size = o.size, ls = o.ls || 0;
    var min = o.minSize || 24;
    while (size > min && tw(ctx, s, size, o.weight || 800, ls) > o.maxW) size -= 1;
    ts(ctx, s, x, y, { size: size, weight: o.weight || 800, color: o.color, ls: ls, align: o.align });
  }

  function runs(ctx, parts, x, y, align) {
    var total = 0;
    parts.forEach(function (p) { p._w = tw(ctx, p.t, p.size, p.weight || 800, p.ls || 0); total += p._w; });
    var cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    parts.forEach(function (p) {
      ts(ctx, p.t, cx, y, { size: p.size, weight: p.weight || 800, color: p.color || NAVY, ls: p.ls || 0 });
      cx += p._w;
    });
    return total;
  }

  function rrPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }
  function fillRR(ctx, x, y, w, h, r, fill) { rrPath(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
  function strokeRR(ctx, x, y, w, h, r, color, lw) { rrPath(ctx, x, y, w, h, r); ctx.strokeStyle = color; ctx.lineWidth = lw || 2; ctx.stroke(); }

  function cover(ctx, img, x, y, w, h, fy, zoom) {
    if (!img) return;
    var s = Math.max(w / img.width, h / img.height) * (zoom || 1);
    var dw = img.width * s, dh = img.height * s;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) * (fy == null ? 0.5 : fy), dw, dh);
    ctx.restore();
  }

  function contain(ctx, img, x, y, w, h) {
    if (!img) return;
    var s = Math.min(w / img.width, h / img.height);
    var dw = img.width * s, dh = img.height * s;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function goldGrad(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#F7E6B4');
    g.addColorStop(0.35, '#E4C377');
    g.addColorStop(0.55, '#B98F3C');
    g.addColorStop(0.75, '#E9CE8C');
    g.addColorStop(1, '#F7E6B4');
    return g;
  }

  function diamond(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }

  function carIcon(ctx, x, y, w, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.24, y + 14);
    ctx.lineTo(x + w * 0.33, y);
    ctx.lineTo(x + w * 0.67, y);
    ctx.lineTo(x + w * 0.76, y + 14);
    ctx.closePath(); ctx.fill();
    fillRR(ctx, x, y + 11, w, 17, 6, c);
    ctx.beginPath(); ctx.arc(x + w * 0.27, y + 31, 6.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.73, y + 31, 6.5, 0, 7); ctx.fill();
  }

  /* =========================================================
     도안 1 · 에메랄드 그린 (그린 & 골드 고급 전단지)
     ========================================================= */
  function design1(ctx, d) {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);

    /* --- 헤더 --- */
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, 150);
    ctx.fillStyle = '#0E5A38'; ctx.fillRect(0, 0, W, 10);
    ts(ctx, D.brand, 64, 66, { size: 23, weight: 700, color: '#A8842F', ls: 2.4 });
    ts(ctx, D.name, 64, 124, { size: 57, weight: 800, color: NAVY, maxW: 880, minSize: 40 });
    ts(ctx, D.scale.replace(' (일반분양 1,289세대)', ''), 1176, 62, { size: 21, weight: 600, color: '#7C8798', align: 'right' });
    ts(ctx, '일반분양 1,289세대', 1176, 94, { size: 21, weight: 600, color: '#7C8798', align: 'right' });
    ctx.fillStyle = goldGrad(ctx, 0, 0, W, 0); ctx.fillRect(0, 148, W, 3);

    /* --- 조감도 --- */
    cover(ctx, IMG.hero, 0, 151, W, 606, 0.72, 1.32);
    var g1 = ctx.createLinearGradient(0, 640, 0, 757);
    g1.addColorStop(0, 'rgba(255,253,247,0)');
    g1.addColorStop(1, 'rgba(255,253,247,1)');
    ctx.fillStyle = g1; ctx.fillRect(0, 640, W, 117);

    /* --- 초역세권 배지 --- */
    var btxt = D.transit;
    var bw = tw(ctx, btxt, 26, 700, 0) + 68;
    ctx.save();
    ctx.shadowColor = 'rgba(6,22,42,.20)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    fillRR(ctx, 64, 662, bw, 64, 32, '#FFFFFF');
    ctx.restore();
    ts(ctx, btxt, 64 + bw / 2, 704, { size: 26, weight: 700, color: GREEN, align: 'center' });

    /* --- 계약금 패널 --- */
    fillRR(ctx, 64, 776, 1112, 284, 22, CREAM2);
    strokeRR(ctx, 64, 776, 1112, 284, 22, '#EFDCB4', 2);
    ts(ctx, '분양 계약금', 620, 852, { size: 32, weight: 700, color: '#8A6B2B', align: 'center', ls: 3 });
    ts(ctx, '5%', 620, 1000, { size: 132, weight: 800, color: goldGrad(ctx, 0, 900, 0, 1010), align: 'center' });
    ts(ctx, '1차 계약금 1,000만 원 정액제', 620, 1044, { size: 30, weight: 700, color: '#1B3A63', align: 'center', maxW: 900, minSize: 20 });

    /* --- 비규제 / 거주의무 --- */
    var c1 = '비규제지역', c2 = '거주의무 없음';
    var w1 = tw(ctx, c1, 26, 700, 0) + 56, w2 = tw(ctx, c2, 26, 700, 0) + 56;
    var totalW = w1 + 20 + w2, startX = 620 - totalW / 2;
    fillRR(ctx, startX, 1072, w1, 56, 28, '#EAF4E9');
    ts(ctx, c1, startX + w1 / 2, 1110, { size: 26, weight: 700, color: GREEN, align: 'center' });
    fillRR(ctx, startX + w1 + 20, 1072, w2, 56, 28, '#EAF4E9');
    ts(ctx, c2, startX + w1 + 20 + w2 / 2, 1110, { size: 26, weight: 700, color: GREEN, align: 'center' });

    /* --- 무상옵션 6종 --- */
    ctx.fillStyle = GREEN; ctx.fillRect(64, 1158, 10, 34);
    ts(ctx, '무상옵션 6종', 88, 1188, { size: 38, weight: 800, color: NAVY });
    ts(ctx, '발코니 확장은 별도 유상', 1176, 1186, { size: 20, weight: 600, color: '#8A94A3', align: 'right' });

    var cw = (1112 - 40) / 3, ch = 122;
    for (var i = 0; i < 6; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      var x = 64 + col * (cw + 20), y = 1200 + row * (ch + 16);
      fillRR(ctx, x, y, cw, ch, 14, '#FFFFFF');
      strokeRR(ctx, x, y, cw, ch, 14, '#EFE3CB', 1.5);
      rrPath(ctx, x + 13, y + 11, 100, 100, 16);
      ctx.save(); ctx.clip(); cover(ctx, IMG[D.options[i][1]], x + 13, y + 11, 100, 100, 0.5); ctx.restore();
      ts(ctx, D.options[i][0], x + 125, y + 62, { size: 19, weight: 700, color: NAVY, maxW: cw - 140, minSize: 13 });
      ts(ctx, '무상', x + 125, y + 90, { size: 15, weight: 700, color: GREEN });
    }

    /* --- 단지 정보 --- */
    ts(ctx, D.scale + ' · ' + D.moveIn, 620, 1492, { size: 22, weight: 600, color: '#4A5A70', align: 'center', maxW: 1080, minSize: 15 });

    /* --- 사은품 --- */
    var gr = ctx.createLinearGradient(64, 0, 1176, 0);
    gr.addColorStop(0, '#EBD3A0'); gr.addColorStop(0.5, '#F3E1B6'); gr.addColorStop(1, '#EBD3A0');
    fillRR(ctx, 64, 1510, 1112, 54, 12, gr);
    ts(ctx, D.gift, 620, 1546, { size: 25, weight: 800, color: '#3A2A0C', align: 'center', maxW: 1040, minSize: 16 });

    /* --- 푸터 --- */
    ctx.fillStyle = NAVY_DEEP; ctx.fillRect(0, 1572, W, 182);
    ctx.fillStyle = goldGrad(ctx, 0, 0, W, 0); ctx.fillRect(0, 1572, W, 3);

    ts(ctx, '상담문의', 64, 1622, { size: 21, weight: 700, color: GOLD, ls: 3 });
    var phone = d.phone || '010-0000-0000';
    var label = d.kind === 'mobile' ? 'Mobile' : d.kind === 'rep' ? '대표번호' : 'Tel';
    var lw = tw(ctx, label, 22, 600, 0);
    ts(ctx, label, 64, 1686, { size: 22, weight: 600, color: '#8FA3BC' });
    ts(ctx, phone, 64 + lw + 18, 1688, {
      size: 62, weight: 800, color: goldGrad(ctx, 0, 1630, 0, 1690), maxW: 620 - lw - 30, minSize: 30
    });

    ts(ctx, d.title || '팀장', 1176, 1642, { size: 24, weight: 700, color: '#A9BCD2', align: 'right' });
    names(ctx, d.name || '홍길동', 1176, 1700, { size: 46, weight: 800, color: '#FFFFFF', align: 'right', ls: 3, maxW: 420, minSize: 28 });

    ts(ctx, '견본주택 ' + D.addr, 64, 1740, { size: 20, weight: 600, color: '#7E93AE' });
    ts(ctx, D.makers, 1176, 1740, { size: 18, weight: 600, color: '#6E7F99', align: 'right' });
  }

  /* =========================================================
     도안 2 · 프리미엄 네이비 (네이비 & 골드 야경 전단지)
     ========================================================= */
  function design2(ctx, d) {
    ctx.fillStyle = NAVY_DEEP; ctx.fillRect(0, 0, W, H);

    /* --- 야경 조감도 --- */
    cover(ctx, IMG.overview, 0, 0, W, 770, 0.45);
    var gt = ctx.createLinearGradient(0, 0, 0, 300);
    gt.addColorStop(0, 'rgba(4,22,46,.94)');
    gt.addColorStop(1, 'rgba(4,22,46,0)');
    ctx.fillStyle = gt; ctx.fillRect(0, 0, W, 300);
    var gb = ctx.createLinearGradient(0, 600, 0, 770);
    gb.addColorStop(0, 'rgba(4,22,46,0)');
    gb.addColorStop(1, 'rgba(4,22,46,1)');
    ctx.fillStyle = gb; ctx.fillRect(0, 600, W, 170);

    ts(ctx, D.brand, 64, 96, { size: 22, weight: 700, color: GOLD_L, ls: 2.6 });
    ts(ctx, D.name, 64, 174, { size: 56, weight: 800, color: '#FFFFFF', maxW: 1112, minSize: 40 });
    ts(ctx, D.transit, 64, 218, { size: 25, weight: 600, color: '#D9C08B' });

    ts(ctx, D.moveIn, 64, 730, { size: 23, weight: 600, color: '#CBD6E4' });
    ts(ctx, D.scale, 1176, 730, { size: 23, weight: 600, color: '#CBD6E4', align: 'right' });

    /* --- 계약금 --- */
    ts(ctx, '분양 계약금', 620, 846, { size: 29, weight: 700, color: GOLD, align: 'center', ls: 6 });
    ts(ctx, '5%', 620, 1008, { size: 186, weight: 800, color: goldGrad(ctx, 0, 880, 0, 1008), align: 'center' });
    ts(ctx, '1차 계약금 1,000만 원 정액제', 620, 1062, { size: 30, weight: 600, color: '#E9DFC8', align: 'center', maxW: 900, minSize: 20 });

    /* --- 조건 칩 --- */
    var c1 = '비규제지역', c2 = '거주의무 없음';
    var w1 = tw(ctx, c1, 26, 700, 0) + 60, w2 = tw(ctx, c2, 26, 700, 0) + 60;
    var totalW = w1 + 20 + w2, sx = 620 - totalW / 2;
    strokeRR(ctx, sx, 1090, w1, 54, 27, 'rgba(201,162,78,.75)', 1.6);
    ts(ctx, c1, sx + w1 / 2, 1127, { size: 26, weight: 700, color: '#E7D6AE', align: 'center' });
    strokeRR(ctx, sx + w1 + 20, 1090, w2, 54, 27, 'rgba(201,162,78,.75)', 1.6);
    ts(ctx, c2, sx + w1 + 20 + w2 / 2, 1127, { size: 26, weight: 700, color: '#E7D6AE', align: 'center' });

    /* --- 구분선 --- */
    ctx.strokeStyle = 'rgba(201,162,78,.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(380, 1190); ctx.lineTo(560, 1190); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(680, 1190); ctx.lineTo(860, 1190); ctx.stroke();
    diamond(ctx, 620, 1190, 9, GOLD);

    /* --- 무상옵션 --- */
    ts(ctx, '무상옵션 6종', 620, 1258, { size: 32, weight: 700, color: GOLD, align: 'center', ls: 5 });
    var cols = [188, 672];
    for (var i = 0; i < 6; i++) {
      var cx = cols[i % 2], cy = 1320 + Math.floor(i / 2) * 54;
      diamond(ctx, cx, cy - 8, 6, GOLD);
      ts(ctx, D.options[i][0], cx + 22, cy, { size: 24, weight: 600, color: '#DCE4EF' });
    }

    /* --- 사은품 --- */
    ctx.strokeStyle = 'rgba(201,162,78,.3)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(240, 1438); ctx.lineTo(1000, 1438); ctx.stroke();
    ts(ctx, D.gift, 620, 1492, { size: 25, weight: 600, color: '#D9C08B', align: 'center', maxW: 1040, minSize: 16 });

    /* --- 푸터 --- */
    ctx.fillStyle = goldGrad(ctx, 0, 0, W, 0); ctx.fillRect(0, 1540, W, 3);

    var phone = d.phone || '010-0000-0000';
    ts(ctx, '상담문의', 620, 1584, { size: 22, weight: 700, color: '#94A6BE', align: 'center', ls: 4 });
    ts(ctx, phone, 620, 1648, {
      size: 70, weight: 800, color: goldGrad(ctx, 0, 1588, 0, 1648), align: 'center', maxW: 900, minSize: 34
    });

    var nm = (d.title || '팀장') + '  ' + (d.name || '홍길동');
    ts(ctx, nm, 620, 1694, { size: 33, weight: 700, color: '#FFFFFF', align: 'center', maxW: 900, minSize: 22 });

    ts(ctx, '견본주택 ' + D.addr + '   |   ' + D.makers, 620, 1730, { size: 18, weight: 600, color: '#7C8CA3', align: 'center', maxW: 1100, minSize: 13 });
  }

  /* =========================================================
     도안 3 · 방문예약증 명함 (약도 그대로 + 하단 정보 합성)
     ========================================================= */
  function drawMap(ctx, px, py, pw, ph) {
    var ix = px + 8, iy = py + 8, iw = pw - 16, ih = ph - 16;
    var roadY = iy + ih * 0.555;

    /* 마장로 */
    ctx.fillStyle = '#CFE8F8';
    ctx.fillRect(ix + 108, iy, 56, ih);
    ctx.save();
    ctx.translate(ix + 136, iy + ih * 0.30);
    ctx.rotate(-Math.PI / 2);
    ts(ctx, '마장로', 0, 0, { size: 26, weight: 700, color: '#2C6E9B', align: 'center', ls: 3 });
    ctx.restore();

    /* 길주로 */
    ctx.fillStyle = NAVY_DEEP;
    ctx.fillRect(ix, roadY - 4, iw, 8);

    /* 오른쪽 구분선 */
    ctx.fillRect(ix + iw * 0.685, iy, 5, roadY - iy);

    /* 견본주택 말풍선 */
    fillRR(ctx, ix + 232, iy + 34, 370, 132, 18, NAVY_DEEP);
    ts(ctx, '산곡역 자이 힐스테이트 하늘채', ix + 417, iy + 78, { size: 21, weight: 600, color: '#BFD2E4', align: 'center' });
    ts(ctx, '견본주택', ix + 417, iy + 132, { size: 48, weight: 800, color: '#FFFFFF', align: 'center' });
    ctx.fillStyle = NAVY_DEEP;
    ctx.beginPath();
    ctx.moveTo(ix + 600, iy + 160);
    ctx.lineTo(ix + 630, iy + 214);
    ctx.lineTo(ix + 560, iy + 166);
    ctx.closePath(); ctx.fill();

    /* 현장(견본주택) 위치 */
    fillRR(ctx, ix + 640, iy + 226, 58, 50, 6, NAVY_DEEP);

    /* 5·6번 출구 */
    fillRR(ctx, ix + 424, roadY - 88, 108, 38, 19, '#2E7D32');
    ts(ctx, '5번출구', ix + 478, roadY - 62, { size: 20, weight: 700, color: '#FFFFFF', align: 'center' });
    fillRR(ctx, ix + 544, roadY - 88, 108, 38, 19, '#2E7D32');
    ts(ctx, '6번출구', ix + 598, roadY - 62, { size: 20, weight: 700, color: '#FFFFFF', align: 'center' });

    /* 길주로 */
    ts(ctx, '길주로', ix + 246, roadY - 22, { size: 26, weight: 700, color: NAVY_DEEP });

    /* 7호선 산곡역 6번출구 바로 앞 */
    var gx = ix + iw * 0.685 + 20, gw = iw * 0.315 - 32;
    fillRR(ctx, gx, iy + 26, gw, 212, 18, '#1F7A33');
    ctx.beginPath(); ctx.arc(gx + 46, iy + 74, 23, 0, 7); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ts(ctx, '7', gx + 46, iy + 83, { size: 26, weight: 800, color: '#1F7A33', align: 'center' });
    ts(ctx, '호선 산곡역', gx + 80, iy + 82, { size: 24, weight: 700, color: '#FFFFFF' });
    ts(ctx, '6번출구', gx + 32, iy + 158, { size: 54, weight: 800, color: '#F5E85C' });
    ts(ctx, '바로 앞', gx + 32, iy + 220, { size: 54, weight: 800, color: '#FFFFFF' });

    /* 산곡역 */
    var cx = ix + 740, cy = roadY;
    ctx.beginPath(); ctx.arc(cx, cy, 58, 0, 7); ctx.fillStyle = '#2E7D32'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 47, 0, 7); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ts(ctx, '7', cx, cy + 18, { size: 50, weight: 800, color: '#2E7D32', align: 'center' });
    ts(ctx, '산곡역', cx, cy + 104, { size: 30, weight: 800, color: NAVY_DEEP, align: 'center' });
    ts(ctx, '(7호선)', cx, cy + 136, { size: 21, weight: 600, color: '#3F556E', align: 'center' });

    /* 방면 */
    ts(ctx, '← 석남역', ix + 150, cy + 92, { size: 26, weight: 600, color: '#26374D' });
    ts(ctx, '부평구청역 →', ix + iw - 60, cy + 34, { size: 26, weight: 600, color: '#26374D', align: 'right' });

    /* 롯데마트 */
    ctx.beginPath(); ctx.arc(ix + iw * 0.78, cy + 82, 7, 0, 7); ctx.fillStyle = '#26374D'; ctx.fill();
    ts(ctx, '롯데마트', ix + iw * 0.78 + 18, cy + 96, { size: 23, weight: 600, color: '#26374D' });
    ts(ctx, '부평점', ix + iw * 0.78 + 18, cy + 128, { size: 23, weight: 600, color: '#26374D' });

    /* 주변 시설 */
    var marks = [
      ['산곡초등학교', 0.13],
      ['산곡남중학교', 0.34],
      ['산곡시장', 0.86]
    ];
    marks.forEach(function (m) {
      var mx = ix + iw * m[1];
      ctx.beginPath(); ctx.arc(mx, cy + 176, 7, 0, 7); ctx.fillStyle = '#26374D'; ctx.fill();
      ts(ctx, m[0], mx, cy + 222, { size: 22, weight: 600, color: '#26374D', align: 'center' });
    });
  }

  function design3(ctx, d) {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    fillRR(ctx, 6, 6, W - 12, H - 12, 26, NAVY_DEEP);

    /* --- 헤더 --- */
    fillRR(ctx, 40, 40, 1160, 138, 16, '#FFFFFF');
    ts(ctx, D.brand, 76, 88, { size: 22, weight: 700, color: '#16324F', ls: 1.6 });
    ts(ctx, D.name, 76, 144, { size: 34, weight: 800, color: NAVY_DEEP, maxW: 610, minSize: 24 });
    ctx.fillStyle = NAVY_DEEP; ctx.fillRect(716, 66, 2.5, 86);
    ts(ctx, '방문 예약증', 756, 152, { size: 62, weight: 800, color: NAVY_DEEP, maxW: 430, minSize: 40 });

    /* --- 약도 --- */
    fillRR(ctx, 40, 194, 1160, 700, 16, '#FFFFFF');
    strokeRR(ctx, 40, 194, 1160, 700, 16, NAVY_DEEP, 4);
    ctx.save();
    rrPath(ctx, 42, 196, 1156, 696, 14); ctx.clip();
    drawMap(ctx, 40, 194, 1160, 700);
    ctx.restore();

    /* --- 견본주택 · 주차 --- */
    fillRR(ctx, 40, 908, 1160, 76, 14, NAVY_DEEP);
    carIcon(ctx, 76, 922, 52, GOLD);
    ts(ctx, '견본주택 · 주차', 146, 956, { size: 29, weight: 800, color: GOLD });
    ctx.fillStyle = 'rgba(201,162,78,.5)'; ctx.fillRect(412, 930, 2, 32);
    ts(ctx, D.addr, 436, 956, { size: 27, weight: 600, color: '#FFFFFF' });

    /* --- 사은품 --- */
    fillRR(ctx, 40, 1004, 1160, 300, 16, '#FEFEFD');
    strokeRR(ctx, 40, 1004, 1160, 300, 16, GOLD, 2.5);
    contain(ctx, IMG.gift, 56, 1014, 430, 280);

    fillRR(ctx, 726, 1040, 250, 58, 29, goldGrad(ctx, 726, 0, 976, 0));
    ts(ctx, '방문 시', 851, 1079, { size: 28, weight: 800, color: '#FFFFFF', align: 'center' });
    ts(ctx, '사은품 증정', 726, 1186, { size: 76, weight: 800, color: NAVY_DEEP, maxW: 460, minSize: 50 });
    ts(ctx, '방문 예약 후 견본주택을 방문하시면', 726, 1236, { size: 23, weight: 600, color: '#2A3F5F', maxW: 470, minSize: 16 });
    ts(ctx, '소정의 사은품을 드립니다.', 726, 1272, { size: 23, weight: 600, color: '#2A3F5F', maxW: 470, minSize: 16 });

    /* --- 푸터 --- */
    fillRR(ctx, 40, 1322, 1160, 392, 16, NAVY_DEEP);
    strokeRR(ctx, 40, 1322, 1160, 392, 16, GOLD, 2);

    ts(ctx, D.name, 620, 1382, { size: 33, weight: 800, color: GOLD, align: 'center', maxW: 1040, minSize: 22 });

    ts(ctx, d.title || '팀장', 80, 1434, { size: 24, weight: 700, color: '#C9B27A' });
    names(ctx, d.name || '홍길동', 80, 1504, { size: 78, weight: 800, color: '#FFFFFF', ls: 8, maxW: 900, minSize: 40 });

    var phone = d.phone || '010-0000-0000';
    var label = d.kind === 'mobile' ? 'Mobile' : d.kind === 'rep' ? '대표번호' : 'Tel';
    var lw = tw(ctx, label, 28, 600, 0);
    ts(ctx, label, 80, 1562, { size: 28, weight: 600, color: '#D5E0EF' });
    ctx.fillStyle = GOLD; ctx.fillRect(80 + lw + 16, 1536, 2.5, 30);
    ts(ctx, phone, 80 + lw + 38, 1564, {
      size: 56, weight: 800, color: goldGrad(ctx, 0, 1516, 0, 1564), maxW: 1080 - lw, minSize: 28
    });

    ctx.fillStyle = 'rgba(201,162,78,.42)'; ctx.fillRect(80, 1596, 1080, 1.6);

    ts(ctx, '견본주택', 80, 1638, { size: 23, weight: 700, color: '#93A5BE' });
    ts(ctx, D.addr, 232, 1638, { size: 25, weight: 600, color: '#DCE5F0' });
    ts(ctx, '현장주소', 80, 1676, { size: 23, weight: 700, color: '#93A5BE' });
    ts(ctx, D.addr2, 232, 1676, { size: 25, weight: 600, color: '#DCE5F0' });

    ts(ctx, D.makers, 620, 1698, { size: 23, weight: 600, color: '#7E93AE', align: 'center' });
  }

  /* ---------------- 도안 목록 ---------------- */
  var DESIGNS = [
    { id: 1, name: '1번 · 에메랄드 그린', sub: '그린 & 골드 고급 전단지', draw: design1 },
    { id: 2, name: '2번 · 프리미엄 네이비', sub: '네이비 & 골드 야경 전단지', draw: design2 },
    { id: 3, name: '3번 · 방문예약증 명함', sub: '산곡역 약도 그대로 · 하단만 합성', draw: design3 }
  ];

  function paint(ctx, d) {
    var dsg = DESIGNS.filter(function (x) { return x.id === d.design; })[0] || DESIGNS[0];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.scale(ctx.canvas.width / W, ctx.canvas.height / H);
    dsg.draw(ctx, d);
    ctx.restore();
  }

  /* ---------------- 상태 ---------------- */
  var state = { design: 1, title: '팀장', name: '', phone: '', kind: 'mobile' };

  var IMG = {};
  var SOURCES = {
    hero: '../assets/img/hero-ao.webp',
    overview: '../assets/img/overview-ao.webp',
    ac: '../assets/img/bn-ac.webp',
    induction: '../assets/img/bn-induction.webp',
    dishwasher: '../assets/img/bn-dishwasher.webp',
    door: '../assets/img/bn-door.webp',
    bidet: '../assets/img/bn-bidet.webp',
    closet: '../assets/img/bn-closet.webp',
    gift: 'img/gift-box.png'
  };

  function loadImages() {
    return Promise.all(Object.keys(SOURCES).map(function (k) {
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () { IMG[k] = im; res(); };
        im.onerror = function () { IMG[k] = null; res(); };
        im.src = SOURCES[k];
      });
    }));
  }

  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var list = ['400 30px Pretendard', '600 30px Pretendard', '700 30px Pretendard', '800 30px Pretendard'];
    return Promise.all(list.map(function (src) {
      try { return document.fonts.load(src, '가나다라마바사 ABC 0123'); } catch (e) { return Promise.resolve(); }
    })).then(function () { return document.fonts.ready; }).catch(function () { });
  }

  /* ---------------- 화면 ---------------- */
  var $ = function (id) { return document.getElementById(id); };

  function buildDesignCards() {
    var box = $('designs');
    box.innerHTML = '';
    DESIGNS.forEach(function (dsg) {
      var el = document.createElement('div');
      el.className = 'design' + (dsg.id === state.design ? ' on' : '') + (dsg.id === 3 ? ' wide' : '');
      el.dataset.id = dsg.id;
      var cv = document.createElement('canvas');
      cv.width = 300;
      cv.height = Math.round(300 * H / W);
      var lab = document.createElement('div');
      lab.innerHTML = '<b>' + dsg.name.replace(' · ', '</b><small>') + '</small>';
      el.appendChild(cv);
      el.appendChild(lab);
      el.addEventListener('click', function () {
        state.design = dsg.id;
        Array.prototype.forEach.call(box.children, function (c) { c.classList.remove('on'); });
        el.classList.add('on');
        $('pvTag').textContent = dsg.name;
        renderPreview();
        el.scrollIntoView({ block: 'nearest' });
      });
      box.appendChild(el);
      var ctx = cv.getContext('2d');
      ctx.scale(cv.width / W, cv.height / H);
      dsg.draw(ctx, { design: dsg.id, title: state.title, name: '홍길동', phone: '010-1234-5678', kind: 'mobile' });
    });
  }

  var previewRaf = null;
  function renderPreview() {
    if (previewRaf) cancelAnimationFrame(previewRaf);
    previewRaf = requestAnimationFrame(function () {
      var cv = $('preview');
      var cssW = cv.parentElement.clientWidth;
      var dpr = Math.min(2.5, window.devicePixelRatio || 1);
      var w = Math.min(1240, Math.round(cssW * dpr));
      cv.width = w;
      cv.height = Math.round(w * H / W);
      cv.style.width = '100%';
      paint(cv.getContext('2d'), state);
    });
  }

  /* ---------------- 입력 ---------------- */
  function fmtPhone(raw, kind) {
    var dd = (raw || '').replace(/\D/g, '');
    if (!dd) return '';
    if (kind === 'mobile') {
      if (dd.length <= 3) return dd;
      if (dd.length <= 7) return dd.slice(0, 3) + '-' + dd.slice(3);
      return dd.slice(0, 3) + '-' + dd.slice(3, dd.length - 4) + '-' + dd.slice(-4);
    }
    if (kind === 'rep') {
      if (dd.length <= 4) return dd;
      if (dd.length <= 8) return dd.slice(0, 4) + '-' + dd.slice(4);
      return dd.slice(0, 4) + '-' + dd.slice(4, 7) + '-' + dd.slice(7);
    }
    var area = dd.indexOf('02') === 0 ? 2 : 3;
    if (dd.length <= area) return dd;
    var rest = dd.slice(area);
    if (rest.length <= 4) return dd.slice(0, area) + '-' + rest;
    return dd.slice(0, area) + '-' + rest.slice(0, rest.length - 4) + '-' + rest.slice(-4);
  }

  var HINT = {
    mobile: '예) 010-1234-5678 · 11자리',
    rep: '예) 1800-8919 · 대표번호',
    local: '예) 032-123-4567 · 지역번호'
  };

  function setKind(kind) {
    state.kind = kind;
    Array.prototype.forEach.call($('fKind').children, function (b) {
      b.classList.toggle('on', b.dataset.kind === kind);
    });
    var inp = $('fPhone');
    inp.placeholder = kind === 'mobile' ? '010-0000-0000' : kind === 'rep' ? '1800-0000' : '032-000-0000';
    inp.value = fmtPhone(inp.value, kind);
    $('phoneHint').textContent = HINT[kind] + ' · 번호 길이에 맞춰 글자 크기가 자동 조정됩니다.';
    state.phone = inp.value;
    renderPreview();
  }

  function bindInputs() {
    $('fTitle').addEventListener('change', function (e) { state.title = e.target.value; renderPreview(); });
    $('fName').addEventListener('input', function (e) {
      var v = e.target.value.replace(/\s+/g, '');
      if (v !== e.target.value) e.target.value = v;
      state.name = v;
      renderPreview();
    });
    $('fPhone').addEventListener('input', function (e) {
      var pos = e.target.selectionStart;
      var before = e.target.value;
      var f = fmtPhone(before, state.kind);
      e.target.value = f;
      state.phone = f;
      try {
        var atEnd = pos === before.length;
        e.target.setSelectionRange(atEnd ? f.length : Math.min(pos, f.length), atEnd ? f.length : Math.min(pos, f.length));
      } catch (err) { }
      renderPreview();
    });
    Array.prototype.forEach.call($('fKind').children, function (b) {
      b.addEventListener('click', function () { setKind(b.dataset.kind); });
    });
  }

  /* ---------------- 저장 / 인쇄 ---------------- */
  function toast(msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, ms || 2200);
  }
  function busy(on, msg) {
    $('busyText').textContent = msg || '만드는 중…';
    $('busy').hidden = !on;
  }

  function buildCanvas(width) {
    var c = document.createElement('canvas');
    c.width = width;
    c.height = Math.round(width * H / W);
    paint(c.getContext('2d'), state);
    return c;
  }

  function fileName(ext) {
    var dsg = DESIGNS.filter(function (x) { return x.id === state.design; })[0];
    var nm = (state.name || '전단지').trim();
    return '산곡역자이힐스_' + dsg.name.split(' · ')[0] + '_' + nm + '.' + ext;
  }

  function showImageModal(dataUrl, name, title) {
    $('modalTitle').textContent = title || '이미지가 완성됐어요';
    $('modalImg').src = dataUrl;
    var a = $('modalDl');
    a.href = dataUrl;
    a.download = name;
    $('modal').hidden = false;
  }

  function saveImage(type) {
    busy(true, type === 'png' ? '고화질 PNG 만드는 중…' : 'JPG 만드는 중…');
    setTimeout(function () {
      try {
        var width = type === 'png' ? 2480 : 2000;   // A4 300dpi급 / 2000px
        var cv = buildCanvas(width);
        var mime = type === 'png' ? 'image/png' : 'image/jpeg';
        var q = type === 'png' ? 1 : 0.95;
        var dataUrl = cv.toDataURL(mime, q);
        var name = fileName(type === 'png' ? 'png' : 'jpg');
        showImageModal(dataUrl, name, type === 'png' ? 'PNG 이미지가 완성됐어요' : 'JPG 이미지가 완성됐어요');
        // 자동 다운로드(가능한 브라우저에서만)
        if (cv.toBlob) {
          cv.toBlob(function (blob) {
            if (!blob) return;
            try {
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url; a.download = name;
              document.body.appendChild(a); a.click(); a.remove();
              setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
            } catch (e) { }
          }, mime, q);
        }
      } catch (err) {
        toast('이미지를 만들지 못했어요. 다시 시도해 주세요.');
        console.error(err);
      } finally {
        busy(false);
      }
    }, 60);
  }

  function makePdf(size) {
    var jsPDF = window.jspdf && window.jspdf.jsPDF;
    if (!jsPDF) {
      // 폴백: 인쇄 미리보기 (A4)
      var cvF = buildCanvas(2000);
      var img = document.createElement('img');
      img.src = cvF.toDataURL('image/jpeg', 0.95);
      var area = $('printArea');
      area.innerHTML = '';
      area.appendChild(img);
      toast('PDF 모듈을 못 불러와 인쇄 창으로 대신할게요');
      setTimeout(function () { window.print(); }, 400);
      return;
    }
    busy(true, size === 'a4' ? 'A4 PDF 만드는 중…' : 'A3 PDF 만드는 중…');
    setTimeout(function () {
      try {
        var cv = buildCanvas(2480);
        var data = cv.toDataURL('image/jpeg', 0.94);
        var doc = size === 'a4'
          ? new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
          : new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a3' });
        var wmm = size === 'a4' ? 210 : 297;
        var hmm = size === 'a4' ? 297 : 420;
        doc.addImage(data, 'JPEG', 0, 0, wmm, hmm, undefined, 'FAST');
        doc.save(fileName(size === 'a4' ? 'A4.pdf' : 'A3.pdf'));
        toast(size.toUpperCase() + ' PDF를 저장했어요');
      } catch (err) {
        console.error(err);
        toast('PDF를 만들지 못했어요. 이미지 저장으로 다시 시도해 주세요.');
      } finally {
        busy(false);
      }
    }, 60);
  }

  function bindButtons() {
    $('btnPng').addEventListener('click', function () { saveImage('png'); });
    $('btnJpg').addEventListener('click', function () { saveImage('jpg'); });
    $('btnA4').addEventListener('click', function () { makePdf('a4'); });
    $('btnA3').addEventListener('click', function () { makePdf('a3'); });
    $('modalClose').addEventListener('click', function () { $('modal').hidden = true; });
    $('modal').addEventListener('click', function (e) {
      if (e.target === $('modal')) $('modal').hidden = true;
    });
    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(renderPreview, 200);
    });
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    bindInputs();
    bindButtons();
    setKind('mobile');
    renderPreview();
    Promise.all([loadFonts(), loadImages()]).then(function () {
      buildDesignCards();
      renderPreview();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
