/* ==========================================================================
   poc.js — 운영 엔진(nyang-saju) → v1.3 화면 구조 렌더링
   --------------------------------------------------------------------------
   흐름: 출생 정보 → NyangDomain.chart() → NyangRules.core() → NyangRender.build*()
        → 이 파일이 그 결과만 DOM 에 넣는다. 창작 문장은 넣지 않는다.
   엔진이 만들지 못하는 장은 GAP 항목으로 남기고 화면에 그대로 표시한다.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var T = window.NyangTables, D = window.NyangDomain, A = window.NyangAnalysis;
  var PD = window.NyangPeriod, R = window.NyangRules, RD = window.NyangRender;
  var C = window.NyangCopy, PC = window.NyangPaidCopy, FREE = window.NyangContentFree;

  var ELEM_FACE = { 목: 'jia', 화: 'ding', 토: 'wu', 금: 'geng', 수: 'gui' };
  var PENTA = [
    { elem: '목', x: 140.0, y: 54.0 },
    { elem: '화', x: 223.7, y: 114.8 },
    { elem: '토', x: 191.7, y: 213.2 },
    { elem: '금', x: 88.3, y: 213.2 },
    { elem: '수', x: 56.3, y: 114.8 }
  ];
  var PENTA_LINES =
    '<line x1="147.1" y1="75.9" x2="184.6" y2="191.3" class="geuk"/>' +
    '<line x1="205.1" y1="128.3" x2="106.9" y2="199.7" class="geuk"/>' +
    '<line x1="173.1" y1="199.7" x2="74.9" y2="128.3" class="geuk"/>' +
    '<line x1="95.4" y1="191.3" x2="132.9" y2="75.9" class="geuk"/>' +
    '<line x1="79.3" y1="114.8" x2="200.7" y2="114.8" class="geuk"/>' +
    '<line x1="160.2" y1="68.7" x2="200.2" y2="97.8" class="saeng" marker-end="url(#arw)"/>' +
    '<line x1="216.0" y1="138.6" x2="200.7" y2="185.6" class="saeng" marker-end="url(#arw)"/>' +
    '<line x1="166.7" y1="213.2" x2="117.3" y2="213.2" class="saeng" marker-end="url(#arw)"/>' +
    '<line x1="80.5" y1="189.4" x2="65.3" y2="142.4" class="saeng" marker-end="url(#arw)"/>' +
    '<line x1="76.5" y1="100.1" x2="116.5" y2="71.0" class="saeng" marker-end="url(#arw)"/>';

  var ASOF = '2026-12-09T00:00:00+09:00';
  var ASOF_2027 = '2027-06-01T00:00:00+09:00';
  var state = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function dateParts(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
  }

  /* ---------------- 1. 입력 ---------------- */
  function readForm() {
    var dp = dateParts($('#f-date').value) || { y: 1991, m: 7, d: 21 };
    return {
      name: ($('#f-name').value || '').trim() || '손님',
      y: dp.y, m: dp.m, d: dp.d,
      hourIdx: $('#f-hour').value === '' ? null : Number($('#f-hour').value),
      gender: $('#f-gender').value
    };
  }

  /* ---------------- 2. 엔진 실행 ---------------- */
  function build(spec) {
    var chart = D.chart({
      year: spec.y, month: spec.m, day: spec.d, calendar: 'solar', isLeap: false,
      hourIdx: spec.hourIdx, ziSide: 'early', gender: spec.gender
    });
    var period = PD.period(chart, ASOF);
    var period2027 = PD.period(chart, ASOF_2027);
    var core = R.core(chart);
    var idx = RD.makeIndex(core);
    var vars = buildVars(chart);
    vars.name = spec.name;
    return {
      spec: spec, chart: chart, period: period, period2027: period2027,
      core: core, idx: idx, vars: vars,
      free: RD.buildFree(chart, spec.name),
      paid: RD.buildPaidTraits(chart, spec.name),
      themes: RD.buildThemes(chart, period, spec.name, 'love'),
      patterns: RD.buildPatterns(chart, period, spec.name),
      analysis: A.build(chart)
    };
  }

  function buildVars(chart) {
    var topTen = T.TEN_ORDER.map(function (t) { return { god: t, n: chart.tenCount[t] || 0 }; })
      .sort(function (a, b) { return b.n - a.n || T.TEN_ORDER.indexOf(a.god) - T.TEN_ORDER.indexOf(b.god); });
    var topGod = topTen[0].god;
    return {
      name: '{name}', chars: RD.charsWord(chart),
      strongKo: T.ELEM_KO[chart.tiedMax[0]], strongKoJ: RD.josa(T.ELEM_KO[chart.tiedMax[0]], '이가'),
      lackKo: chart.lacking.length ? T.ELEM_KO[chart.lacking[0]] : '',
      tieKo: chart.tiedMax.map(function (e) { return T.ELEM_KO[e]; }).join('·'),
      count: chart.elements.maxCount, pct: chart.share[chart.tiedMax[0]],
      god: topGod, godJ: RD.josa(topGod, '이가'), n: chart.tenCount[topGod] || 0,
      monthKo: T.ELEM_KO[chart.monthElem], dmKo: chart.dayMasterName
    };
  }

  /* ---------------- 3. 렌더 ---------------- */
  function renderOpening(s) {
    var c = s.chart, f = s.free;
    $('#poc-hanja').textContent = f.hanja;
    $('#poc-cat').textContent = f.name;
    $('#poc-cat-sub').textContent = f.hanja + ' · ' + f.short;
    $('#poc-core').textContent = f.core;
    var scene = '../assets/scene-wu-mountain.webp';
    var face = '../assets/face-' + (ELEM_FACE[c.dayMasterElem] || 'wu') + '.webp';
    $('#poc-scene').src = c.dayMasterElem === '토' ? scene : face;
    $('#poc-scene').alt = f.name + ' (' + f.hanja + ')';
    $('#poc-cap-left').textContent = '팔자 ' + ('0' + (c.dayMaster + 1)).slice(-2) + ' · ' + f.short;
    $('#poc-cap-right').textContent = (C.PALJA[c.dayMaster].tags[1] || C.PALJA[c.dayMaster].tags[0] || '').replace('#', '');
    var tail = f.def.indexOf(f.core + ', ') === 0 ? f.def.slice(f.core.length + 2) : f.def;
    $('#poc-lead').textContent = tail + '.';
    $('#poc-chips').innerHTML = f.facts.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('#poc-openproof').textContent = '문장 FREE.DEF · FREE.ESSAY / 판정 ' +
      ['DAY.MASTER.' + c.dayMaster, 'ELEM.MAX.' + c.tiedMax[0] + '.' + c.elements.maxCount].join(' · ');
  }

  function renderBomb(s) {
    var hook = RD.select(FREE, 'hook', s.idx, s.chart.chartId);
    var punch = RD.select(FREE, 'punch', s.idx, s.chart.chartId);
    $('#poc-bomb').textContent = s.free.bomb;
    var top = s.core.filter(function (fd) { return /^TEN\.(TOP|TIE|REPEAT)|^GOD\.GROUP/.test(fd.id); }).slice(0, 3);
    $('#poc-bomb-basis').textContent = top.length
      ? '이 팩폭이 걸린 판정: ' + top.map(function (fd) { return fd.display.long; }).join(' ')
      : '이 팩폭에 걸린 십성 판정이 따로 없어요.';
    var refs = [];
    if (hook) refs = refs.concat(RD.expandIds(hook.requires, s.idx));
    if (punch) refs = refs.concat(RD.expandIds(punch.requires, s.idx));
    $('#poc-bombproof').textContent = '문장 ' + [hook && hook.id, punch && punch.id].filter(Boolean).join(' + ') +
      (refs.length ? ' / 판정 ' + refs.join(' · ') : '');
  }

  function renderTraits(s) {
    $('#poc-traits').innerHTML = s.free.traits.map(function (t) {
      return '<article class="trait">' +
        '<p class="trait__top"><b>' + t.no + '</b><span>대표 성향</span><em>' + esc(t.basis.join(' · ')) + '</em></p>' +
        '<h3>' + esc(t.label) + '</h3>' +
        '<p>' + esc(t.text) + '</p>' +
        '<p class="proof"><span>근거</span> 문장 ' + esc(t.id) + ' / 판정 ' + esc(t.refs.join(' · ')) + '</p>' +
        '</article>';
    }).join('');
  }

  function renderChart(s) {
    var c = s.chart;
    $('#poc-chartline').innerHTML = '일간 <b>' + esc(c.dayMasterName) + '</b> · ' +
      c.list.map(function (p) { return p.hanja; }).join(' ') + ' · ' +
      T.ELEMS.map(function (e) { return T.ELEM_HANJA[e] + c.counts[e]; }).join(' ');

    var order = ['day', 'month', 'year', 'hour'];
    var names = { day: '일주', month: '월주', year: '년주', hour: '시주' };
    var rows = order.map(function (k) {
      var p = c.pillars[k];
      if (!p) {
        return '<div class="pillar" role="row"><span role="columnheader">시주</span><b role="cell">—</b><small>시간 모름</small><em>—</em></div>';
      }
      return '<div class="pillar' + (k === 'day' ? ' pillar--me' : '') + '" role="row">' +
        '<span role="columnheader">' + names[k] + '</span>' +
        '<b role="cell">' + p.hanja.charAt(0) + '</b><small>' + p.ten.stem + '</small>' +
        '<b role="cell">' + p.hanja.charAt(1) + '</b><small>' + p.ten.branch + '</small>' +
        '<em>' + p.stage + '</em></div>';
    }).join('');
    $('#poc-pillars').innerHTML = rows;
    $('#poc-chartcap').innerHTML = '일간(' + esc(c.pillars.day.hanja.charAt(0)) + ')이 이 사람이고, 나머지 ' +
      (c.list.length * 2 - 1) + '글자가 그 주변을 채워요. 십성은 천간과 지지 본기 기준이라, 지장간 안의 글자는 세지 않았어요.';

    $('#poc-obar').innerHTML = T.ELEMS.map(function (e) {
      return '<i style="flex:' + Math.max(c.counts[e], 0.0001) + ';background:' + T.ELEM_COLOR[e] + '"></i>';
    }).join('');
    $('#poc-obar').setAttribute('aria-label', T.ELEMS.map(function (e) {
      return T.ELEM_KO[e] + ' ' + c.counts[e] + '개 ' + c.share[e] + '퍼센트';
    }).join(', '));
    $('#poc-legend').innerHTML = T.ELEMS.map(function (e) {
      return '<li><i style="background:' + T.ELEM_COLOR[e] + '"></i>' + T.ELEM_HANJA[e] + ' ' + T.ELEM_KO[e] +
        ' <b>' + c.counts[e] + '개</b><span>' + c.share[e] + '%</span></li>';
    }).join('');

    var circles = PENTA.map(function (p) {
      var n = c.counts[p.elem], col = T.ELEM_COLOR[p.elem];
      var strong = c.tiedMax.indexOf(p.elem) >= 0;
      return '<g><circle cx="' + p.x + '" cy="' + p.y + '" r="21" fill="' + col + '" fill-opacity="' +
        (strong ? '0.2' : '0.1') + '" stroke="' + col + '" stroke-width="' + (strong ? '2.2' : '1.4') + '"/>' +
        '<text x="' + p.x + '" y="' + (p.y - 1) + '" text-anchor="middle" class="hn" style="fill:' + col + '">' + T.ELEM_HANJA[p.elem] + '</text>' +
        '<text x="' + p.x + '" y="' + (p.y + 15) + '" text-anchor="middle" class="cn" style="fill:' + col + '">' + n + '개</text></g>';
    }).join('');
    $('#poc-penta').innerHTML =
      '<defs><marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#A9865A"/></marker></defs>' +
      PENTA_LINES + circles +
      '<text x="140" y="139" text-anchor="middle" class="cl">일간</text>' +
      '<text x="140" y="159" text-anchor="middle" class="cl2">' + c.pillars.day.hanja.charAt(0) + T.ELEM_HANJA[c.dayMasterElem] + '</text>';
    $('#poc-pentanote').textContent = '실선은 상생(서로 낳아 주는 길), 점선은 상극(서로 누르는 길)이에요. ' +
      (c.tiedMax.length > 1
        ? T.ELEM_KO[c.tiedMax[0]] + '과 ' + T.ELEM_KO[c.tiedMax[1]] + '이 ' + c.elements.maxCount + '개로 같아요.'
        : T.ELEM_KO[c.tiedMax[0]] + '이 ' + c.elements.maxCount + '개로 가장 많아요.');

    $('#poc-weightnote').textContent = '지장간까지 무게를 주면 ' + T.ELEMS.map(function (e) {
      return T.ELEM_KO[e] + ' ' + c.weighted[e] + '%';
    }).join(' · ') + '예요. 이 가중치는 엔진 표(product/1)의 값이고, 표면 개수와 다른 별도 뷰예요.';

    var flags = c.flags;
    var notes = ['여덟 글자를 같은 무게로 세었어요(표면 개수).'];
    if (flags.hourUnknown) notes.push('출생 시각을 몰라 시주를 빼고 여섯 글자로 계산했어요.');
    if (flags.termEdge) notes.push('태어난 시진 안에 절입(' + (flags.termEdgeTerm || '') + ')이 있어 월주가 갈릴 수 있어요.');
    if (flags.dstApplied) notes.push('그 시기 법정 시계(서머타임·UTC+8:30)로 보정했어요.');
    notes.push('출생 정보: 양력 ' + c.solar.y + '.' + c.solar.m + '.' + c.solar.d +
      (c.birthTime ? ' ' + c.birthTime.label + ' ' + c.birthTime.h + ':' + ('0' + c.birthTime.m).slice(-2) : ' 시간 모름') +
      '. 엔진 규약 ' + c.chartVersion + '.');
    $('#poc-chartnote').textContent = notes.join(' ');
  }

  function cutText(t) {
    var rest = String(t).slice(firstSentence(t).length).trim();
    if (!rest) return '';
    return (rest.length > 70 ? rest.slice(0, 70).trim() + '…' : rest);
  }

  function firstSentence(t) {
    var i = String(t).indexOf('. ');
    return i > 0 ? String(t).slice(0, i + 1) : String(t);
  }

  function renderTeaser(s) {
    var p = s.period, dw = p.daewoon;
    $('#poc-yeartag').textContent = p.seun.year + ' ' + p.seun.ko + '년' + (dw ? ' · 대운 ' + dw.ko : ' · 대운 전');
    var flow = RD.flowNarration(p, s.spec.name).text;
    $('#poc-yearbody').textContent = flow + ' ' + (dw
      ? '지금 대운 ' + dw.hanja + ' ' + dw.ageRange[0] + '~' + dw.ageRange[1] + '세(' + dw.from + '~' + dw.to + ').'
      : '');
    $('#poc-yearproof').textContent = '문장 FLOW-01~06 / 대운 ' + (dw ? dw.hanja + ' · ' + dw.stemTen + '·' + dw.branchTen : '없음') +
      ' / 세운 ' + p.seun.hanja + ' · ' + p.seun.stemTen + '·' + p.seun.branchTen;

    $('#poc-previews').innerHTML = s.themes.map(function (t) {
      var body = String(t.body).replace(/\{name\}/g, s.spec.name + ' 님');
      return '<li><p class="previews__top"><b>' + esc(t.title) + '</b>' +
        '<span class="lock" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7.2 10.5V7.4a4.8 4.8 0 0 1 9.6 0v3.1" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="4.6" y="10.5" width="14.8" height="9.9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 14.2v2.6" stroke="currentColor" stroke-width="1.7"/></svg></span></p>' +
        '<p>' + esc(firstSentence(body)) + '</p>' +
        '<p class="cut">' + esc(cutText(body)) + '</p>' +
        '<p class="proof"><span>근거</span> ' + esc(t.basis.join(' · ')) + '</p></li>';
    }).join('');
  }

  function renderPaid(s) {
    var c = s.chart;
    var entries = [];
    var paid = s.paid;

    entries.push(chapter('01', '타고난 기질과 성향',
      '문장 ' + paid[0].id + ' / 판정 ' + paid[0].refs.join(' · '), [paid[0].text]));

    entries.push(chapter('02', '오행의 자리',
      '문장 ' + paid[1].id + ' / 판정 ' + paid[1].refs.join(' · '), [paid[1].text]));

    entries.push(chapter('03', '십성의 자리',
      '문장 ' + paid[2].id + ' / 판정 ' + paid[2].refs.join(' · '), [paid[2].text]));

    entries.push(chapter('04', '반복 패턴 셋', '문장 PATTERN / 십성 · 일주 · 대운',
      s.patterns.map(function (p) {
        return '<b>' + esc(p.label) + '</b> ' + esc(p.text.replace(/\{name\}/g, s.spec.name + ' 님')) +
          ' <span class="cut">' + esc(p.cut.replace(/\{name\}/g, s.spec.name + ' 님')) + '</span>' +
          '<br><small>근거: ' + esc(p.basis) + '</small>';
      })));

    entries.push(chapter('05', '연애 · 재물 · 직업', '문장 THEME / ' + c.dayMasterName + ' × ' +
      (s.free.rel) + ' × ' + s.free.group,
      s.themes.map(function (t) {
        return '<b>' + esc(t.title) + '</b> ' + esc(String(t.body).replace(/\{name\}/g, s.spec.name + ' 님')) +
          '<br><small>근거: ' + esc(t.basis.join(' · ')) + '</small>';
      })));

    entries.push(chapter('06', '올해와 내년 세운',
      '대운 ' + (s.period.daewoon ? s.period.daewoon.hanja : '없음') + ' / 세운 ' +
      s.period.seun.hanja + ' → ' + s.period2027.seun.hanja,
      [flowParagraph(s.period, 2026, s.spec.name), flowParagraph(s.period2027, 2027, s.spec.name)]));

    entries.push(gap('07', '질문에 대한 답 — 지금 자리를 옮겨도 될까',
      '엔진에 질문 입력과 영역별 판단 단계가 없어요. 명식 사실은 나오지만 “옮겨도 되는가”를 판정하는 규칙이 없습니다.',
      '필요한 단계: 영역별 판단(13개 영역) — 설계만 있고 실행은 보류 상태'));

    entries.push(gap('보너스 01', '사람들이 보는 나의 시선',
      '년주(바깥 자리)를 해석하는 궁위 규칙이 엔진에 없어요. 년주의 글자와 십성은 계산되지만, 그것을 “사람들이 보는 인상”으로 옮기는 판단은 없습니다.',
      '필요한 단계: 궁위 해석 · 성향 해석'));

    entries.push(gap('보너스 02', '가까워질 때 · 곁에 둘 기운과 피할 기운',
      '한 사람 명식만으로 “곁에 두면 좋은 오행”을 고르는 규칙이 엔진에 없어요. 엔진의 오행 관계 판정은 두 사람 명식이 있어야 성립합니다.',
      '필요한 단계: 희기(희신·기신) 판단 또는 관계 판정'));

    entries.push(chapter('보너스 03', '내 주변 인연 궤도',
      '아래 여덟 번째 장에서 상대를 올리면 계산돼요. 두 명식이 있어야 관계 판정이 나옵니다.',
      [s.partner
        ? '상대 ' + esc(s.partner.name) + ' · ' + esc(s.partner.type.name) + ' — ' + esc(s.partner.line)
        : '상대를 아직 올리지 않아 이 장은 비어 있어요.']));

    entries.push(chapter('별첨', '엔진 분석 사실 — 유료 풀이에 쓸 수 있는 재료',
      'analysis/1.0 · 판정 없음(사실만)', [analysisHtml(s.analysis)]));

    $('#poc-paid').innerHTML = entries.join('');
    $('#poc-seallist').innerHTML = [
      '01 타고난 기질과 성향', '02 오행의 자리', '03 십성의 자리',
      '04 반복 패턴 셋', '05 연애 · 재물 · 직업', '06 올해와 내년 세운',
      '07 미구현 — 질문에 대한 답 · 시선 · 곁에 둘 기운'
    ].map(function (t, i) {
      return '<li><b>' + ('0' + (i + 1)).slice(-2) + '</b> ' + esc(t.replace(/^\d\d\s/, '')) + '</li>';
    }).join('');
    $('#poc-modallist').innerHTML = [
      '엔진 조립 6장 — 기질 · 오행 · 십성 · 패턴 · 영역 3 · 세운',
      '비워 둔 장 3개 — 질문 판단 · 시선 · 곁에 둘 기운'
    ].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  function chapter(no, title, basis, paras) {
    return '<details class="entry"' + (no === '01' ? ' open' : '') + '>' +
      '<summary><b>' + esc(no) + '</b> ' + esc(title) + '<em>' + esc(basis) + '</em></summary>' +
      paras.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</details>';
  }
  function gap(no, title, why, need) {
    return '<details class="entry" open><summary><b>' + esc(no) + '</b> ' + esc(title) + '<em>엔진 미구현</em></summary>' +
      '<p>' + esc(why) + '</p><p class="cut">' + esc(need) + '</p></details>';
  }
  function analysisHtml(a) {
    var wx = T.ELEMS.map(function (e) { return T.ELEM_KO[e] + ' ' + a.monthCommand.wangXiang[e]; }).join(' · ');
    var dr = a.deukryeong, dj = a.deukji;
    var lines = [
      '월지 ' + a.monthCommand.branch + ' · ' + a.monthCommand.monthType + ' · 계절 ' + a.monthCommand.season +
        ' · 절입에서 ' + (a.monthCommand.daysFromTerm == null ? '—' : a.monthCommand.daysFromTerm + '일') + ' 지남(참고값)',
      '왕상휴수사: ' + wx,
      '득령 판독 4종: 오행 생조 ' + (dr.byElementCycle.supported ? 'O' : 'X') + ' / 계절 ' + dr.bySeasonRank.rank +
        ' / 12운성 ' + dr.byStage.stage + ' / 본기 십성 ' + dr.byMainQiTenGod.tenGod + ' — 합산하지 않음',
      '득지: 오행 생조 ' + (dj.byElementCycle.supported ? 'O' : 'X') + ' / 12운성 ' + dj.byStage.stage +
        ' / 일지 통근 ' + (dj.rootGrade.value || '없음'),
      '통근 ' + a.roots.length + '개' + (a.roots.length ? ' (' + a.roots.map(function (r) { return r.pillar + ' ' + r.stem + ' ' + r.rootGrade; }).join(', ') + ')' : ''),
      '합충: ' + ((a.hapchong || []).length ? a.hapchong.map(function (h) { return h.kind + ' ' + h.chars.join(''); }).join(' · ') : '없음'),
      '격 후보: ' + a.geokguk.candidates.map(function (c) { return c.god || c.id; }).join(' · ') +
        ' — 일치 ' + a.geokguk.agreement + ', 확정하지 않음(decided=false)'
    ];
    return lines.map(function (l) { return esc(l); }).join('<br>') +
      '<br><small>analysis.js lint 결과: ' + (A.lint(a).length ? A.lint(a).join(', ') : '금지 키 0건') + '</small>';
  }

  function flowParagraph(period, year, name) {
    var dw = period.daewoon;
    var txt = year + '년 기준 세운은 ' + period.seun.hanja + '(' + period.seun.ko + ')이고, 천간은 일간에게 ' +
      period.seun.stemTen + ', 지지는 ' + period.seun.branchTen + '이에요.';
    if (dw) txt += ' 그때 대운은 ' + dw.hanja + ' ' + dw.ageRange[0] + '~' + dw.ageRange[1] + '세 구간이에요.';
    else if (period.daewoonStart) txt += ' 아직 첫 대운 전이고, ' + period.daewoonStart.startDate + '부터 ' +
      period.daewoonStart.startAgeLabel + '에 첫 대운이 열려요.';
    txt += ' 세운이 바뀌는 기준은 ' + (period.seun.fromLabel || '입춘') + ' 입춘이에요.';
    return esc(txt) + ' <small>(해석 문장은 이 위에 붙지 않습니다 — 엔진은 간지와 십성까지만 냅니다)</small>';
  }

  function renderOrbit(s) {
    var me = s.chart;
    $('#poc-node-me').innerHTML = '<b>나</b><small>' + esc(me.pillars.day.hanja.charAt(0) + T.ELEM_HANJA[me.dayMasterElem]) + '</small>';
    if (s.partner) {
      $('#poc-orbit-stage').hidden = false;
      $('#poc-node-you').innerHTML = '<b>' + esc(s.partner.name) + '</b><small>' + esc(s.partner.type.name) + '</small>';
      $('#poc-orbit-line').textContent = s.partner.line;
      $('#poc-orbitproof').textContent = '관계 판정 = ' + s.partner.evidence.join(' · ') + ' (점수는 화면에 쓰지 않음)';
    } else {
      $('#poc-orbit-stage').hidden = true;
      $('#poc-orbit-line').textContent = '아직 상대를 올리지 않았어요. 엔진은 두 명식이 있어야 관계를 판정합니다.';
      $('#poc-orbitproof').textContent = '관계 판정 = 일간 오행 생극 + 일지 합·충 (제품 규약)';
    }
  }

  function partnerOf(s) {
    var dp = dateParts($('#p-date').value);
    if (!dp) return null;
    var name = ($('#p-name').value || '').trim() || '상대';
    var pc;
    try {
      pc = D.chart({
        year: dp.y, month: dp.m, day: dp.d, calendar: 'solar', isLeap: false,
        hourIdx: $('#p-hour').value === '' ? null : Number($('#p-hour').value),
        ziSide: 'early', gender: $('#p-gender').value
      });
    } catch (e) { return null; }
    var compat = PD.compatibility(s.chart, pc);
    var type = C.ORBIT_TYPE[compat.relation] || C.ORBIT_TYPE.same;
    var line = String(type.line)
      .replace(/\{f\}/g, name).replace(/\{name\}/g, s.spec.name)
      .replace(/\{fe\}/g, T.ELEM_KO[compat.youElem]).replace(/\{me\}/g, T.ELEM_KO[compat.meElem]);
    return { name: name, type: type, line: line, evidence: compat.evidence.map(function (e) { return e.text; }), compat: compat };
  }

  /* ---------------- 4. 카드 ---------------- */
  var canvas = $('#card'), ctx = canvas && canvas.getContext('2d');
  var scene = new Image();
  scene.addEventListener('load', function () {
    var on = $('#fmt .seg__btn.is-on');
    drawCard(on ? on.dataset.size : 1920);
  });
  var PAPER = '#F7F1E4', INK = '#1E1A17', RED = '#B5342A', INK3 = '#6F6254';
  var SANS = '"Paperlogy", -apple-system, "Apple SD Gothic Neo", sans-serif';
  var HANJA = '"Song Myung", "AppleMyeongjo", serif';

  function seedRand(seed) { var s = seed; return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
  function paper(w, h) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);
    var rnd = seedRand(7);
    for (var i = 0; i < 2600; i++) {
      ctx.fillStyle = 'rgba(70, 55, 35, ' + (0.012 + rnd() * 0.026).toFixed(3) + ')';
      ctx.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
    }
  }
  function cutRect(x, y, w, h, c) {
    ctx.beginPath(); ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c); ctx.lineTo(x + w - c, y + h); ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath();
  }
  function frame(w, h, inset, cut, lw) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = lw;
    cutRect(inset, inset, w - inset * 2, h - inset * 2, cut); ctx.stroke(); ctx.restore();
  }
  function drawCover(img, x, y, w, h, fx, fy) {
    var sr = img.width / img.height, dr = w / h, sw, sh, sx, sy;
    if (sr > dr) { sh = img.height; sw = sh * dr; sx = (img.width - sw) * fx; sy = 0; }
    else { sw = img.width; sh = sw / dr; sx = 0; sy = (img.height - sh) * fy; }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  function text(t, x, y, size, weight, family, color, align) {
    ctx.font = weight + ' ' + size + 'px ' + family; ctx.fillStyle = color;
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(t, x, y);
  }
  function fitText(t, maxW, size, weight, family, x, y, color) {
    var s = size; ctx.font = weight + ' ' + s + 'px ' + family;
    while (ctx.measureText(t).width > maxW && s > 10) { s -= 1; ctx.font = weight + ' ' + s + 'px ' + family; }
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(t, x, y);
  }
  function seal(x, y, size, label, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot == null ? -0.06 : rot);
    ctx.fillStyle = RED; ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = 'rgba(255,242,232,.6)'; ctx.lineWidth = 2;
    ctx.strokeRect(-size / 2 + 5, -size / 2 + 5, size - 10, size - 10);
    ctx.fillStyle = '#FFF2E8'; ctx.font = '400 ' + Math.round(size * 0.40) + 'px ' + HANJA;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label[0], 0, -size * 0.16); ctx.fillText(label[1], 0, size * 0.20);
    ctx.restore();
  }
  function plum(cx, cy, r, color) {
    ctx.save(); ctx.fillStyle = color || INK;
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.62, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(cx, cy, r * 0.30, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function rule(cx, y, w) {
    ctx.strokeStyle = 'rgba(30,26,23,.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.lineTo(cx - 40, y);
    ctx.moveTo(cx + 40, y); ctx.lineTo(cx + w / 2, y); ctx.stroke();
    plum(cx, y, 13, INK);
  }

  function drawCard(size) {
    if (!canvas || !ctx || !state.s) return;
    var s = state.s, f = s.free, c = s.chart;
    var head = [f.core, f.def.replace(f.core + ', ', '')];
    var tags = f.tags.join('  ');
    var counts = T.ELEMS.map(function (e) { return T.ELEM_HANJA[e] + ' ' + c.counts[e]; }).join(' · ');
    var bar = T.ELEMS.map(function (e) { return [c.counts[e], T.ELEM_COLOR[e]]; });
    var square = Number(size) === 1080;
    var w = 1080, h = square ? 1080 : 1920, cx = w / 2;
    canvas.width = w; canvas.height = h;
    paper(w, h);

    if (square) {
      if (scene.complete && scene.naturalWidth) drawCover(scene, 280, 146, 520, 416, 0.5, 0.6);
      text('냥도사의 천기누설', cx, 78, 28, '800', SANS, INK);
      rule(cx, 100, 250);
      seal(950, 88, 74, ['天', '機'], -0.07);
      fitText(f.name, 800, 76, '800', SANS, cx, 640, INK);
      text(f.hanja, cx, 684, 28, '400', HANJA, RED);
      fitText(head[0], 860, 40, '700', SANS, cx, 746, INK);
      fitText(head[1], 860, 34, '700', SANS, cx, 794, INK);
      ctx.strokeStyle = 'rgba(181,52,42,.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(160, 826); ctx.lineTo(920, 826); ctx.stroke();
      fitText('“' + f.bomb + '”', 780, 30, '700', SANS, cx, 868, RED);
      fitText(counts + '  ·  ' + s.free.topGod + ' ' + s.free.godCount, 820, 24, '500', SANS, cx, 908, INK3);
      text('냥도사의 천기누설 · 엔진 연동 확인', cx, 956, 22, '700', SANS, INK);
      text('시연용 가상 명식 · 실제 개인 풀이 아님', cx, 984, 20, '400', SANS, INK3);
      frame(w, h, 32, 30, 5); frame(w, h, 46, 24, 1.4);
    } else {
      if (scene.complete && scene.naturalWidth) drawCover(scene, 96, 200, 888, 812, 0.5, 0.55);
      text('냥도사의 천기누설', cx, 128, 34, '800', SANS, INK);
      rule(cx, 160, 300);
      seal(920, 128, 96, ['天', '機'], -0.07);
      fitText(f.name, 860, 100, '800', SANS, cx, 1140, INK);
      text(f.hanja + ' · ' + f.short, cx, 1196, 36, '400', HANJA, RED);
      fitText(head[0], 880, 54, '700', SANS, cx, 1292, INK);
      fitText(head[1], 880, 46, '700', SANS, cx, 1354, INK);
      var by = 1414, bh = 164;
      ctx.fillStyle = RED; ctx.fillRect(96, by, 888, bh);
      text('냥도사의 천기팩폭', cx, by + 46, 22, '500', SANS, 'rgba(255,244,234,.82)');
      fitText('“' + f.bomb + '”', 800, 40, '700', SANS, cx, by + 108, '#FFF4EA');
      fitText(tags, 820, 28, '500', SANS, cx, 1652, INK3);
      var bx = 186, bw = 708, total = 8, acc = bx;
      bar.forEach(function (seg) { var sw = bw * seg[0] / total; ctx.fillStyle = seg[1]; ctx.fillRect(acc, 1684, sw - 3, 18); acc += sw; });
      text(counts, cx, 1744, 26, '500', SANS, INK3);
      text('냥도사의 천기누설 · 엔진 연동 확인', cx, 1802, 24, '700', SANS, INK);
      text('시연용 가상 명식 · 실제 개인 풀이 아님', cx, 1832, 22, '400', SANS, INK3);
      frame(w, h, 40, 38, 6); frame(w, h, 58, 30, 1.6);
    }
    try {
      var data = canvas.toDataURL('image/png');
      var save = $('#save');
      save.href = data;
      save.download = f.name + '-' + (square ? '1x1' : '9x16') + '.png';
    } catch (e) { /* 캔버스를 못 읽는 브라우저는 길게 눌러 저장 */ }
  }

  /* ---------------- 5. 실행 ---------------- */
  function sync() {
    var spec = readForm();
    var s;
    try { s = build(spec); }
    catch (e) {
      $('#f-state').textContent = '이 생년월일로는 명식을 만들 수 없어요: ' + (e.message || e.code || e);
      return;
    }
    state.s = s;
    s.partner = partnerOf(s);

    renderOpening(s);
    scene.src = $('#poc-scene').src;
    renderBomb(s);
    renderTraits(s);
    renderChart(s);
    renderTeaser(s);
    renderPaid(s);
    renderOrbit(s);
    drawCard(($('#fmt .seg__btn.is-on') || {}).dataset ? $('#fmt .seg__btn.is-on').dataset.size : 1920);

    $('#f-state').textContent = '엔진 계산 완료 · ' + s.chart.chartId;
    $('#poc-footmeta').textContent = '명식 ' + s.chart.list.map(function (p) { return p.hanja; }).join(' ') +
      ' · 일간 ' + s.chart.dayMasterName +
      ' · 대운 ' + (s.chart.daewoon ? (s.chart.daewoon.forward ? '순행' : '역행') + ' ' + s.chart.daewoon.startAgeLabel + ' 시작(' + s.chart.daewoon.startDate + ')' : '없음') +
      ' · 조회 ' + ASOF.slice(0, 10);
    document.title = s.spec.name + ' · ' + s.chart.chartId + ' · 엔진 연동 확인';
  }

  $('#poc-form').addEventListener('submit', function (e) { e.preventDefault(); sync(); });
  $('#poc-partner').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!state.s) return;
    state.s.partner = partnerOf(state.s);
    renderOrbit(state.s);
    renderPaid(state.s);
  });
  var cardBtns = Array.prototype.slice.call(document.querySelectorAll('#fmt .seg__btn'));
  cardBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      cardBtns.forEach(function (x) {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      drawCard(b.dataset.size);
    });
  });

  /* 결제 시연 모달 + 인장 */
  var modal = $('#pay'), openBtn = $('#open-pay'), doPay = $('#do-pay'), unlocked = false;
  function openModal() { modal.hidden = false; document.body.style.overflow = 'hidden'; (doPay || modal).focus(); }
  function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }
  if (openBtn) openBtn.addEventListener('click', openModal);
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (el) { el.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  if (doPay) doPay.addEventListener('click', function () {
    unlocked = true; closeModal();
    $('#paid').hidden = false;
    document.body.classList.add('is-unlocked');
    if (openBtn) openBtn.remove();
    var lead = $('.sealbox__lead', $('#sealbox'));
    if (lead) lead.textContent = '일곱 장이 열렸어요';
    syncDock();
    var top = $('#paid').getBoundingClientRect().top + window.scrollY - 24;
    window.scrollTo({ top: top, behavior: 'smooth' });
  });

  /* 읽기 진행 + 독 */
  var bar = $('#readbar'), dock = $('#dock');
  function syncDock() {
    if (!dock) return;
    var near = unlocked || window.scrollY < 620;
    dock.hidden = false;
    if (near) dock.classList.add('is-out'); else dock.classList.remove('is-out');
  }
  window.addEventListener('scroll', function () {
    var doc = document.documentElement, max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    syncDock();
  }, { passive: true });
  syncDock();

  /* 인연 궤도 노드 선택 */
  Array.prototype.forEach.call(document.querySelectorAll('.node'), function (n) {
    n.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.node'), function (x) {
        x.classList.toggle('is-on', x === n);
        x.setAttribute('aria-pressed', x === n ? 'true' : 'false');
      });
    });
  });

  /* URL 입력값 (공유·재현용) */
  (function initFromUrl() {
    var q = new URLSearchParams(location.search);
    if (q.get('date')) $('#f-date').value = q.get('date');
    if (q.get('name')) $('#f-name').value = q.get('name');
    if (q.get('hour') !== null && q.get('hour') !== undefined) $('#f-hour').value = q.get('hour') || '';
    if (q.get('gender')) $('#f-gender').value = q.get('gender');
    sync();
  })();
})();
