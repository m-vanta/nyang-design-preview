/* ==========================================================================
   냥도사의 천기누설 · 프리뷰 1.3
   읽기 진행 · 인장 · 카드 저장 · 결제 시연 · 인연 궤도
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 읽기 진행 ---------------- */
  var bar = $('#readbar');
  var dock = $('#dock');
  var sealed = $('#sealed');
  var unlocked = false;
  var sealedVisible = false;

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    syncDock();
  }

  function syncDock() {
    if (!dock) return;
    var near = sealedVisible || unlocked || window.scrollY < 620;
    dock.hidden = false;
    if (near) dock.classList.add('is-out');
    else dock.classList.remove('is-out');
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { sealedVisible = e.isIntersecting; });
      syncDock();
    }, { threshold: 0.08 }).observe(sealed);
  }

  /* ---------------- 스크롤 등장 ---------------- */
  if ('IntersectionObserver' in window) {
    var reveal = $$('.sect, .trait, .previews li, .orbit__stage');
    if (!reduce) {
      reveal.forEach(function (el) { el.classList.add('reveal'); });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      reveal.forEach(function (el) { io.observe(el); });
    }

    /* 핵심 문장 강조 */
    var marks = $$('.inkmark');
    marks.forEach(function (el) { el.classList.add('inkmark'); });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-on'); io2.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    marks.forEach(function (el) { io2.observe(el); });
  }

  /* ---------------- 결과 카드 (Canvas) ---------------- */
  var canvas = $('#card');
  var ctx = canvas && canvas.getContext('2d');
  var scene = new Image();
  scene.src = 'assets/scene-wu-mountain.webp';

  var CARD = {
    name: useName('태산냥'),
    hanja: '戊土 · 큰 산',
    h1: ['남의 말은 담아도,', '제 길은 스스로 정해요'],
    bomb: '끄덕인 건 귀였지, 마음은 아니었구나.',
    tags: '#무토  #비견3  #말보다행동  #느린확답',
    counts: '木 1 · 火 1 · 土 4 · 金 1 · 水 1',
    bar: [[1, '#26694E'], [1, '#C93B2B'], [4, '#C98821'], [1, '#8C867C'], [1, '#1D2228']]
  };
  function useName(n) { return n; }

  var PAPER = '#F7F1E4', INK = '#1E1A17', RED = '#B5342A', INK3 = '#6F6254';
  var SANS = '"Paperlogy", -apple-system, "Apple SD Gothic Neo", sans-serif';
  var HANJA = '"Song Myung", "AppleMyungjo", serif';

  function seedRand(seed) {
    var s = seed;
    return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  }

  function paper(w, h) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    var rnd = seedRand(7);
    ctx.save();
    for (var i = 0; i < 2600; i++) {
      var x = rnd() * w, y = rnd() * h;
      ctx.fillStyle = 'rgba(70, 55, 35, ' + (0.012 + rnd() * 0.026).toFixed(3) + ')';
      ctx.fillRect(x, y, 1.6, 1.6);
    }
    ctx.restore();
  }

  function cutRect(x, y, w, h, c) {
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  }

  function frame(w, h, inset, cut, lw) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    cutRect(inset, inset, w - inset * 2, h - inset * 2, cut);
    ctx.stroke();
    ctx.restore();
  }

  function drawCover(img, x, y, w, h, fx, fy) {
    var sr = img.width / img.height, dr = w / h, sw, sh, sx, sy;
    if (sr > dr) { sh = img.height; sw = sh * dr; sx = (img.width - sw) * fx; sy = 0; }
    else { sw = img.width; sh = sw / dr; sx = 0; sy = (img.height - sh) * fy; }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function text(t, x, y, size, weight, family, color, align) {
    ctx.font = weight + ' ' + size + 'px ' + family;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(t, x, y);
  }

  function fitText(t, maxW, size, weight, family, x, y, color) {
    var s = size;
    ctx.font = weight + ' ' + s + 'px ' + family;
    while (ctx.measureText(t).width > maxW && s > 10) {
      s -= 1;
      ctx.font = weight + ' ' + s + 'px ' + family;
    }
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(t, x, y);
    return s;
  }

  function seal(x, y, size, label, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot == null ? -0.06 : rot);
    ctx.fillStyle = RED;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = 'rgba(255,242,232,.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-size / 2 + 5, -size / 2 + 5, size - 10, size - 10);
    ctx.fillStyle = '#FFF2E8';
    ctx.font = '400 ' + Math.round(size * 0.40) + 'px ' + HANJA;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label[0], 0, -size * 0.16);
    ctx.fillText(label[1], 0, size * 0.20);
    ctx.restore();
  }

  function plum(cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color || INK;
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.30, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function rule(cx, y, w) {
    ctx.strokeStyle = 'rgba(30,26,23,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y);
    ctx.lineTo(cx - 40, y);
    ctx.moveTo(cx + 40, y);
    ctx.lineTo(cx + w / 2, y);
    ctx.stroke();
    plum(cx, y, 13, INK);
  }

  function drawStory() {
    var w = 1080, h = 1920, cx = w / 2;
    canvas.width = w; canvas.height = h;
    paper(w, h);

    // 삽화
    if (scene.complete && scene.naturalWidth) drawCover(scene, 96, 200, 888, 812, 0.5, 0.55);

    // 머리
    text('냥도사의 천기누설', cx, 128, 34, '800', SANS, INK);
    rule(cx, 160, 300);
    seal(920, 128, 96, ['天', '機'], -0.07);

    // 이름
    text(CARD.name, cx, 1140, 100, '800', SANS, INK);
    text(CARD.hanja, cx, 1196, 36, '400', HANJA, RED);

    // 제목
    text(CARD.h1[0], cx, 1292, 54, '700', SANS, INK);
    text(CARD.h1[1], cx, 1354, 54, '700', SANS, INK);

    // 천기팩폭 띠
    var by = 1414, bh = 164;
    ctx.fillStyle = RED;
    ctx.fillRect(96, by, 888, bh);
    text('냥도사의 천기팩폭', cx, by + 46, 22, '500', SANS, 'rgba(255,244,234,.82)');
    fitText('“' + CARD.bomb + '”', 800, 40, '700', SANS, cx, by + 108, '#FFF4EA');

    // 꼬리표 · 오행
    fitText(CARD.tags, 800, 28, '500', SANS, cx, 1652, INK3);
    var bx = 186, bw = 708, total = 8;
    var acc = bx;
    CARD.bar.forEach(function (seg) {
      var sw = bw * seg[0] / total;
      ctx.fillStyle = seg[1];
      ctx.fillRect(acc, 1684, sw - 3, 18);
      acc += sw;
    });
    text(CARD.counts, cx, 1744, 26, '500', SANS, INK3);

    text('냥도사의 천기누설 · 시연용 예시', cx, 1802, 24, '700', SANS, INK);
    text('실제 개인 사주 풀이가 아닙니다', cx, 1832, 22, '400', SANS, INK3);

    frame(w, h, 40, 38, 6);
    frame(w, h, 56, 30, 1.6);
  }

  function drawSquare() {
    var w = 1080, h = 1080, cx = w / 2;
    canvas.width = w; canvas.height = h;
    paper(w, h);

    if (scene.complete && scene.naturalWidth) drawCover(scene, 280, 146, 520, 416, 0.5, 0.6);

    text('냥도사의 천기누설', cx, 78, 28, '800', SANS, INK);
    rule(cx, 100, 250);
    seal(950, 88, 74, ['天', '機'], -0.07);

    text(CARD.name, cx, 640, 76, '800', SANS, INK);
    text(CARD.hanja, cx, 684, 28, '400', HANJA, RED);

    text(CARD.h1[0], cx, 746, 40, '700', SANS, INK);
    text(CARD.h1[1], cx, 794, 40, '700', SANS, INK);

    ctx.strokeStyle = 'rgba(181,52,42,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(160, 826);
    ctx.lineTo(920, 826);
    ctx.stroke();
    fitText('“' + CARD.bomb + '”', 780, 30, '700', SANS, cx, 868, RED);

    fitText(CARD.counts + '  ·  비견 3 · 편관 1 · 식신 1', 800, 24, '500', SANS, cx, 908, INK3);

    text('냥도사의 천기누설 · 시연용 예시', cx, 956, 22, '700', SANS, INK);
    text('실제 개인 사주 풀이가 아닙니다', cx, 984, 20, '400', SANS, INK3);

    frame(w, h, 32, 30, 5);
    frame(w, h, 46, 24, 1.4);
  }

  var saveLink = $('#save');
  function renderCard(size) {
    if (!canvas || !ctx) return;
    if (Number(size) === 1080) drawSquare(); else drawStory();
    try {
      var data = canvas.toDataURL('image/png');
      saveLink.href = data;
      saveLink.download = '태산냥-냥도사의천기누설-' + (Number(size) === 1080 ? '1x1' : '9x16') + '.png';
    } catch (e) { /* 캔버스를 못 읽는 브라우저는 길게 눌러 저장 */ }
  }

  function bootCards() {
    if (!canvas) return;
    var done = function () { renderCard(1920); };
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('800 100px Paperlogy'),
        document.fonts.load('700 54px Paperlogy'),
        document.fonts.load('500 28px Paperlogy'),
        document.fonts.load('400 36px "Song Myung"')
      ]).then(function () {
        if (scene.complete) done();
        else scene.addEventListener('load', done, { once: true });
      }).catch(function () {
        if (scene.complete) done(); else scene.addEventListener('load', done, { once: true });
      });
    } else {
      if (scene.complete) done(); else scene.addEventListener('load', done, { once: true });
    }
  }
  bootCards();

  $$('.seg__btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.seg__btn').forEach(function (x) {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      renderCard(b.dataset.size);
    });
  });

  if (saveLink) {
    saveLink.addEventListener('click', function (e) {
      if (!saveLink.getAttribute('href') || saveLink.getAttribute('href') === '#') {
        e.preventDefault();
        renderCard($('.seg__btn.is-on').dataset.size);
        return;
      }
      // iOS 사파리는 download 대신 새 창에서 열어 길게 눌러 저장하는 편이 확실하다.
      if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
        e.preventDefault();
        window.open(saveLink.href, '_blank');
      }
    });
  }

  /* ---------------- 결제 시연 모달 ---------------- */
  var modal = $('#pay');
  var openBtn = $('#open-pay');
  var doPay = $('#do-pay');
  var lastFocus = null;

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    (doPay || modal).focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (openBtn) openBtn.addEventListener('click', openModal);
  $$('[data-close]', modal).forEach(function (el) { el.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
    if (e.key === 'Tab' && !modal.hidden) {
      var f = $$('button, a[href]', modal).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  if (doPay) {
    doPay.addEventListener('click', function () {
      unlocked = true;
      closeModal();
      var paid = $('#paid');
      paid.hidden = false;
      document.body.classList.add('is-unlocked');
      var box = $('#sealbox');
      var lead = $('.sealbox__lead', box);
      if (lead) lead.textContent = '일곱 장이 열렸어요';
      if (openBtn) openBtn.remove();
      var note = $('.sealbox__note', box);
      if (note) note.textContent = '아래로 이어서 읽어 주세요. 접힌 장은 눌러서 펼칠 수 있어요.';
      syncDock();
      var top = paid.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- 인연 궤도 ---------------- */
  var line = $('#orbit-line');
  var nodes = $$('.node');
  function pick(btn) {
    nodes.forEach(function (n) {
      n.classList.toggle('is-on', n === btn);
      n.setAttribute('aria-pressed', n === btn ? 'true' : 'false');
    });
    line.textContent = btn.dataset.line;
  }
  nodes.forEach(function (n) {
    n.setAttribute('aria-pressed', 'false');
    n.addEventListener('click', function () { pick(n); });
  });
  // 처음에는 유진을 골라 둔 상태로 보여 준다.
  var first = nodes.filter(function (n) { return n.dataset.name === '유진'; })[0];
  if (first) first.classList.add('is-on');
})();
