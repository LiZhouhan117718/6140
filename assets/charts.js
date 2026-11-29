/* =========================================================
   INT6140 ePortfolio — charts & interactions
   All figures are hand-built SVG (no libraries, no network)
   ========================================================= */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function txt(parent, x, y, str, cls, extra) {
    var t = el('text', Object.assign({ x: x, y: y, 'class': cls || '' }, extra || {}), parent);
    t.textContent = str;
    return t;
  }
  /* white halo so labels stay legible over translucent polygons */
  var HALO = { 'paint-order': 'stroke', stroke: '#FCFAF6', 'stroke-width': '3.2', 'stroke-linejoin': 'round' };

  /* ---------------------------------------------------------
     RADAR — 本地化岗位技能图谱
     slot: 0=top 1=upper-right 2=lower-right 3=bottom 4=lower-left 5=upper-left
     --------------------------------------------------------- */
  var AXES = [
    { slot: 0, label: '提示工程', en: 'Prompt engineering', type: 'digital', now: 2.4, target: 4.3,
      note: '能为一类内容写出稳定的提示模板，并解释为什么这样写。' },
    { slot: 1, label: '术语与工具链', en: 'CAT / TM', type: 'digital', now: 3.0, target: 4.1,
      note: '术语库、翻译记忆与批量处理：把重复判断沉淀成可复用资产。' },
    { slot: 2, label: '品牌语调把控', en: 'Tone of voice', type: 'human', now: 3.3, target: 4.4,
      note: '同一品牌在不同市场，是否“像同一个品牌”。' },
    { slot: 3, label: '伦理与风险识别', en: 'Cultural risk', type: 'human', now: 3.4, target: 4.5,
      note: '宗教、性别、政治与品牌语气的红线判断。' },
    { slot: 4, label: '跨文化语用判断', en: 'Pragmatics', type: 'human', now: 4.0, target: 4.6,
      note: '幽默、敬语、含蓄拒绝——机器最容易“语法正确、语用失准”的地方。' },
    { slot: 5, label: '模型输出评估', en: 'AI LQA', type: 'digital', now: 1.9, target: 3.9,
      note: '抽样、打分、定位偏差。目前最弱的一环，也是“监督者”的底气。' }
  ].sort(function (a, b) { return a.slot - b.slot; });

  function buildRadar() {
    var host = document.getElementById('radarChart');
    if (!host) return;

    var W = 640, H = 560, cx = 320, cy = 288, maxR = 172;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': '本地化岗位技能雷达图：六项技能的现状与目标评分' }, host);
    svg.style.width = '100%';
    svg.style.height = 'auto';

    var defs = el('defs', {}, svg);
    var grad = el('radialGradient', { id: 'coreGrad', cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#2F7A6B', 'stop-opacity': '.16' }, grad);
    el('stop', { offset: '100%', 'stop-color': '#9DB9AC', 'stop-opacity': '.05' }, grad);

    function pt(i, v) {
      var a = (-90 + i * 60) * Math.PI / 180;
      var r = (v / 5) * maxR;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    }

    /* rings */
    for (var v = 1; v <= 5; v++) {
      var d = '';
      for (var i = 0; i < 6; i++) {
        var p = pt(i, v);
        d += (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' ';
      }
      el('path', { d: d + 'Z', 'class': 'tick', 'stroke-opacity': v === 5 ? '.95' : '.5',
        'stroke-dasharray': v === 5 ? 'none' : '2 4' }, svg);
    }
    /* spokes */
    for (var j = 0; j < 6; j++) {
      var q = pt(j, 5);
      el('line', { x1: cx, y1: cy, x2: q.x, y2: q.y, stroke: '#E8E2D8', 'stroke-width': 1 }, svg);
    }

    /* human core */
    var coreR = (2.35 / 5) * maxR;
    el('circle', { cx: cx, cy: cy, r: coreR, fill: 'url(#coreGrad)' }, svg);
    el('circle', { cx: cx, cy: cy, r: coreR, fill: 'none', stroke: '#4F9184',
      'stroke-opacity': '.42', 'stroke-dasharray': '3 5', 'stroke-width': 1 }, svg);
    el('rect', { x: cx - 46, y: cy - 12, width: 92, height: 20, rx: 10,
      fill: '#FCFAF6', 'fill-opacity': '.92' }, svg);
    txt(svg, cx, cy + 2, '人性化内核', 'ring-note', {
      'text-anchor': 'middle', 'font-size': '9.2', 'letter-spacing': '.12em',
      'font-weight': '600', style: 'fill:#1E6B5E' });

    /* axis labels */
    AXES.forEach(function (ax, i) {
      var a = (-90 + ax.slot * 60) * Math.PI / 180;
      var lr = maxR + 34;
      var x = cx + Math.cos(a) * lr;
      var y = cy + Math.sin(a) * lr;
      var anchor = Math.abs(Math.cos(a)) < 0.25 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
      var dy = Math.sin(a) < -0.5 ? -8 : (Math.sin(a) > 0.5 ? 14 : 3);
      txt(svg, x, y + dy, ax.label, 'axis-label ' + ax.type, Object.assign({
        'text-anchor': anchor, 'font-size': '12.6', 'font-weight': '600'
      }, HALO));
      txt(svg, x, y + dy + 14, ax.en, 'tick-label', Object.assign({
        'text-anchor': anchor, 'letter-spacing': '.07em'
      }, HALO));
    });

    function poly(key, opts) {
      var d = '';
      AXES.forEach(function (ax, i) {
        var p = pt(i, ax[key]);
        d += (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' ';
      });
      return el('path', Object.assign({ d: d + 'Z' }, opts), svg);
    }

    var targetPath = poly('target', {
      fill: 'rgba(30,107,94,.14)', stroke: '#1E6B5E', 'stroke-width': 2, 'stroke-linejoin': 'round'
    });
    var nowPath = poly('now', {
      fill: 'rgba(157,185,172,.26)', stroke: '#5E8C7E', 'stroke-width': 1.9,
      'stroke-dasharray': '5 4', 'stroke-linejoin': 'round'
    });

    /* nodes + hover */
    var tip = document.createElement('div');
    tip.className = 'tooltip';
    host.appendChild(tip);

    AXES.forEach(function (ax, i) {
      var pn = pt(i, ax.now), ptg = pt(i, ax.target);
      el('line', { x1: pn.x, y1: pn.y, x2: ptg.x, y2: ptg.y, stroke: '#B0763A',
        'stroke-opacity': '.5', 'stroke-width': 1, 'stroke-dasharray': '2 3' }, svg);
      el('circle', { cx: ptg.x, cy: ptg.y, r: 4.2, fill: '#fff', stroke: '#1E6B5E', 'stroke-width': 2 }, svg);
      el('circle', { cx: pn.x, cy: pn.y, r: 3.2, fill: '#7FA396' }, svg);

      var hit = el('circle', { cx: ptg.x, cy: ptg.y, r: 24, fill: 'transparent', style: 'cursor:pointer' }, svg);
      hit.addEventListener('mouseenter', function () {
        var rect = host.getBoundingClientRect();
        tip.innerHTML = '<b>' + ax.label + ' · ' + ax.en + '</b>' +
          '<span class="sc">' + ax.now.toFixed(1) + ' → ' + ax.target.toFixed(1) + ' / 5</span>' +
          '<div style="margin-top:5px;opacity:.9">' + ax.note + '</div>';
        tip.classList.add('on');
        var sx = (ptg.x / W) * rect.width, sy = (ptg.y / H) * rect.height;
        tip.style.left = Math.min(Math.max(sx - 95, 4), Math.max(rect.width - 210, 4)) + 'px';
        tip.style.top = Math.max(sy - 12, 4) + 'px';
      });
      hit.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
    });

    /* toggle */
    var buttons = document.querySelectorAll('[data-radar]');
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(buttons, function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var mode = b.getAttribute('data-radar');
        targetPath.style.transition = nowPath.style.transition = 'opacity .3s';
        targetPath.style.opacity = mode === 'now' ? 0.08 : 1;
        nowPath.style.opacity = mode === 'target' ? 0.08 : 1;
      });
    });
  }

  /* ---------------------------------------------------------
     PETALS — 五维福祉
     --------------------------------------------------------- */
  var PETALS = [
    { label: '防止伤害', lines: ['防止伤害'], en: 'Protection from Harm', color: '#B0488C',
      tags: ['置信度预警', '高风险上限'] },
    { label: '连接与社区', lines: ['连接与社区'], en: 'Connection & Community', color: '#2E6BA8',
      tags: ['无屏幕沙龙', '文化互助频道'] },
    { label: '工作与生活和谐', lines: ['工作与生活', '和谐'], en: 'Work-Life Harmony', color: '#C0672C',
      tags: ['异步审校', '可预测排班'] },
    { label: '被重视感', lines: ['被重视感'], en: 'Mattering at Work', color: '#7A4E9E',
      tags: ['KPI 重构', '审校者署名'] },
    { label: '成长机会', lines: ['成长机会'], en: 'Opportunity for Growth', color: '#6E8B3D',
      tags: ['人机互训', '双向师徒'] }
  ];

  /* ---------------------------------------------------------
     JUDGMENT LEDGER — 一条稿件的判断路径（本方案自绘）
     --------------------------------------------------------- */
  function buildLedger() {
    var host = document.getElementById('ledgerChart');
    if (!host) return;

    var W = 880, H = 404;
    var INK = '#1A211E', INK2 = '#4B544F', MUT = '#838B85', LINE = '#E3DCD0';
    var TEAL = '#0F3A34', TEAL2 = '#1E6B5E', AMBER = '#B0763A', SAGE = '#4F9184';
    var SER = 'Iowan Old Style, Palatino, Georgia, serif';

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': '一条稿件的判断路径：模型给三版候选，人在每日二十条的判断预算内取舍，放行、拦截、退回三条出口分别留下署名、原因码与退回记录，汇总为周账本' }, host);
    svg.style.width = '100%'; svg.style.height = 'auto';

    function arrow(x1, y1, x2, y2, color) {
      var mx = (x1 + x2) / 2;
      el('path', { d: 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + (x2 - 3) + ' ' + y2,
        fill: 'none', stroke: color, 'stroke-width': 1.15, 'stroke-opacity': '.5' }, svg);
      el('path', { d: 'M' + (x2 - 8) + ' ' + (y2 - 3.2) + ' L' + x2 + ' ' + y2 + ' L' + (x2 - 8) + ' ' + (y2 + 3.2),
        fill: 'none', stroke: color, 'stroke-width': 1.15, 'stroke-opacity': '.65',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    }

    /* ---- 1 · 模型产出 ---- */
    el('rect', { x: 18, y: 96, width: 148, height: 124, rx: 3, fill: '#FCFBF8', stroke: LINE }, svg);
    txt(svg, 32, 118, 'MODEL OUTPUT', '', { 'font-size': '6.4', 'letter-spacing': '.2em', fill: MUT, 'font-family': SER });
    txt(svg, 32, 141, '模型一次给', '', { 'font-size': '11.4', fill: INK });
    txt(svg, 32, 158, '三版候选', '', { 'font-size': '11.4', fill: INK });
    /* 三版候选：叠放的三张稿纸 */
    [0, 1, 2].forEach(function (k) {
      el('rect', { x: 26 + k * 6, y: 164 + k * 6, width: 106, height: 40, rx: 2,
        fill: '#FDFCF9', stroke: '#DCD5C7' }, svg);
    });
    el('line', { x1: 40, y1: 181, x2: 110, y2: 181, stroke: '#E7E1D4', 'stroke-width': 1.6 }, svg);
    el('line', { x1: 40, y1: 190, x2: 92, y2: 190, stroke: '#E7E1D4', 'stroke-width': 1.6 }, svg);

    arrow(170, 158, 228, 158, INK2);
    txt(svg, 199, 147, '取舍', '', { 'text-anchor': 'middle', 'font-size': '8.4', fill: MUT, 'letter-spacing': '.06em' });

    /* ---- 2 · 判断预算 ---- */
    el('rect', { x: 232, y: 58, width: 272, height: 200, rx: 3, fill: '#FBFCFA', stroke: '#D9D2C4' }, svg);
    txt(svg, 248, 84, '判断预算', '', { 'font-size': '13.4', 'font-weight': '600', fill: TEAL });
    txt(svg, 248, 100, 'JUDGMENT BUDGET', '', { 'font-size': '6.4', 'letter-spacing': '.18em', fill: TEAL2, 'font-family': SER });
    for (var i = 0; i < 20; i++) {
      var rr = Math.floor(i / 10), cc = i % 10;
      var bx = 248 + cc * 25, by = 112 + rr * 20;
      if (i < 12) {
        el('rect', { x: bx, y: by, width: 22, height: 14, rx: 1, fill: '#D2E4DB', stroke: TEAL2, 'stroke-opacity': '.38' }, svg);
      } else {
        el('rect', { x: bx + 0.5, y: by + 0.5, width: 21, height: 13, rx: 1, fill: 'none',
          stroke: LINE, 'stroke-dasharray': '2 2' }, svg);
      }
    }
    txt(svg, 248, 172, '已用 12 / 20 条 · 18 分钟', '', { 'font-size': '10.6', fill: INK2 });
    txt(svg, 248, 193, '额度用完 → 排到下一窗口', '', { 'font-size': '9.4', fill: INK2 });
    txt(svg, 248, 210, '单条最短判断 15 分钟', '', { 'font-size': '9.4', fill: INK2 });
    txt(svg, 248, 234, '定额 · 排期 · 不加班补', '', { 'font-size': '8.6', fill: MUT, 'letter-spacing': '.05em' });

    /* ---- 3 · 三条出口 ---- */
    var ROWS = [
      { y: 76,  color: TEAL2, t: '放行 → 终稿', s: '署名链：初判 / 终审 / 文化复核' },
      { y: 150, color: AMBER, t: '拦截 → 计为产出', s: '原因码：禁忌 · 语调 · 事实 · 术语' },
      { y: 224, color: SAGE,  t: '退回 → 补上下文', s: '不消耗预算额度，只记一次退回' }
    ];
    ROWS.forEach(function (r) {
      el('rect', { x: 556, y: r.y, width: 306, height: 58, rx: 3, fill: '#FFFDF9', stroke: LINE }, svg);
      el('rect', { x: 556, y: r.y, width: 2.5, height: 58, fill: r.color }, svg);
      txt(svg, 574, r.y + 24, r.t, '', { 'font-size': '11.6', 'font-weight': '600', fill: INK });
      txt(svg, 574, r.y + 42, r.s, '', { 'font-size': '9', fill: MUT });
      arrow(504, 158, 552, r.y + 29, r.color);
    });

    /* ---- 4 · 周账本 ---- */
    el('rect', { x: 18, y: 300, width: 844, height: 76, rx: 3, fill: '#F3EEE6' }, svg);
    txt(svg, 34, 325, 'WEEKLY LEDGER · 三条出口汇入同一本账', '', { 'font-size': '7.4', 'letter-spacing': '.16em', fill: '#6F7772', 'font-family': SER });
    txt(svg, 34, 351, '拦截 37 条　·　署名覆盖 100%　·　额度超支 0　·　非工作时段审校 0 小时', '', { 'font-size': '11.2', fill: '#2C3431' });
    txt(svg, 34, 369, '字段全部取自现有 LQA 工具与排班表，不需要新系统', '', { 'font-size': '8.8', fill: '#7C847E' });
  }

  /* ---------------------------------------------------------
     PAGE MECHANICS
     --------------------------------------------------------- */
  function wordCount() {
    var nodes = document.querySelectorAll('.countable');
    var n = 0;
    Array.prototype.forEach.call(nodes, function (nd) {
      var m = nd.textContent.replace(/\s/g, '').match(/[\u4e00-\u9fa5]/g);
      if (m) n += m.length;
    });
    var label = '约 ' + (Math.round(n / 50) * 50).toLocaleString('en-US') + ' 字';
    ['wordcount', 'wordcount2', 'wordcount3'].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.textContent = label;
    });
  }

  function scrollSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var bar = document.getElementById('progress');

    function onScroll() {
      var h = document.documentElement;
      var p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
      if (bar) bar.style.width = Math.min(100, Math.max(0, p * 100)) + '%';

      var y = window.scrollY + 130;
      var active = sections[0];
      sections.forEach(function (s) { if (s.offsetTop <= y) active = s; });
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + active.id;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function reveal() {
    var items = document.querySelectorAll('.reveal');
    function showAll() {
      Array.prototype.forEach.call(items, function (i) { i.classList.add('in'); });
    }
    if (!('IntersectionObserver' in window) || reduce) { showAll(); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(items, function (i) { io.observe(i); });

    /* safety net: never leave content invisible */
    setTimeout(showAll, 1600);
  }

  function init() {
    buildRadar();
    buildLedger();
    wordCount();
    scrollSpy();
    reveal();

    Array.prototype.forEach.call(document.querySelectorAll('.print-act'), function (btn) {
      btn.addEventListener('click', function () {
        Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (i) { i.classList.add('in'); });
        setTimeout(function () { window.print(); }, 150);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
