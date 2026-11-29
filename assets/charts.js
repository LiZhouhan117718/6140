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

  function buildPetals() {
    var host = document.getElementById('petalChart');
    if (!host) return;

    /* 版式参照 U.S. Surgeon General 五要素框架图：
       五枚彩色花瓣自中央枢纽向外展开，每瓣两侧各挂一枚机制标签 */
    var W = 780, H = 640, cx = 390, cy = 322, L = 238, PW = 62, R0 = 24, HUB = 50;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': '五维员工福祉花瓣模型：五枚花瓣各配两项落地机制，中心为审校者之声与公平' }, host);
    svg.style.width = '100%'; svg.style.height = 'auto';

    function petalPath() {
      var len = L - R0, sh = len - PW, wIn = PW * 0.58;
      return 'M' + (cx - wIn) + ' ' + (cy - R0) +
        ' C' + (cx - PW) + ' ' + (cy - R0 - len * 0.20) + ' ' + (cx - PW) + ' ' + (cy - R0 - len * 0.48) + ' ' + (cx - PW) + ' ' + (cy - R0 - sh) +
        ' A' + PW + ' ' + PW + ' 0 0 1 ' + (cx + PW) + ' ' + (cy - R0 - sh) +
        ' C' + (cx + PW) + ' ' + (cy - R0 - len * 0.48) + ' ' + (cx + PW) + ' ' + (cy - R0 - len * 0.20) + ' ' + (cx + wIn) + ' ' + (cy - R0) +
        ' Z';
    }

    for (var i = 0; i < PETALS.length; i++) {
      el('path', { d: petalPath(), fill: '#FDFBF7', stroke: PETALS[i].color, 'stroke-width': 4,
        'stroke-linejoin': 'round', transform: 'rotate(' + (i * 72) + ' ' + cx + ' ' + cy + ')' }, svg);
    }

    /* ---- 花瓣内：维度名 + 英文名 ---- */
    PETALS.forEach(function (p, i) {
      var rad = (-90 + i * 72) * Math.PI / 180;
      var rr = R0 + (L - R0) * 0.50;
      var nx = cx + Math.cos(rad) * rr, ny = cy + Math.sin(rad) * rr;
      var base = ny - (p.lines.length - 1) * 8 - 5;
      p.lines.forEach(function (ln, k) {
        txt(svg, nx, base + k * 18, ln, 'petal-name', { 'text-anchor': 'middle',
          'font-size': '15', 'font-weight': '600', style: 'fill:' + p.color });
      });
      txt(svg, nx, base + p.lines.length * 17 + 2, p.en, 'petal-en',
        { 'text-anchor': 'middle', 'font-size': '7.4', 'letter-spacing': '.03em',
          style: 'fill:' + p.color + ';opacity:.7' });
    });

    /* ---- 机制标签：挂在花瓣外侧，左右各一枚 ---- */
    PETALS.forEach(function (p, i) {
      var a = (-90 + i * 72) * Math.PI / 180;
      var ux = Math.cos(a), uy = Math.sin(a);
      var px = -uy, py = ux;
      var rT = L - 8;
      p.tags.forEach(function (t, k) {
        var hw = (t.length * 10.6 + 24) / 2;
        var side = k === 0 ? -1 : 1;
        var d0 = PW * 0.56 + 9 + hw;
        var gx = cx + ux * rT + px * d0 * side;
        var gy = cy + uy * rT + py * d0 * side;
        var ax = cx + ux * (rT - 6) + px * PW * 0.52 * side;
        var ay = cy + uy * (rT - 6) + py * PW * 0.52 * side;
        el('line', { x1: ax, y1: ay, x2: gx, y2: gy, stroke: p.color,
          'stroke-width': 1, 'stroke-opacity': '.3' }, svg);
        el('rect', { x: gx - hw, y: gy - 11.5, width: hw * 2, height: 23,
          rx: 11.5, fill: '#FFFDF9', stroke: p.color, 'stroke-width': 1, 'stroke-opacity': '.45' }, svg);
        txt(svg, gx, gy + 3.4, t, 'petal-tag', { 'text-anchor': 'middle',
          'font-size': '10.6', 'font-weight': '500', style: 'fill:' + p.color });
      });
    });

    /* ---- 中心枢纽 ---- */
    el('circle', { cx: cx, cy: cy, r: HUB + 6, fill: 'none', stroke: '#E2DACB',
      'stroke-width': 1, 'stroke-dasharray': '1 5' }, svg);
    el('circle', { cx: cx, cy: cy, r: HUB, fill: '#FFFDF9', stroke: '#D8D0C0', 'stroke-width': 1 }, svg);
    txt(svg, cx, cy - 12, 'CENTERED ON', '', { 'text-anchor': 'middle', 'font-size': '6.6',
      'letter-spacing': '.18em', style: 'fill:#8B948E' });
    txt(svg, cx, cy + 6, '审校者之声', '', { 'text-anchor': 'middle', 'font-size': '13.4',
      'font-weight': '600', style: 'fill:#0F3A34' });
    txt(svg, cx, cy + 23, '与公平', '', { 'text-anchor': 'middle', 'font-size': '13.4',
      'font-weight': '600', style: 'fill:#0F3A34' });
  }

  /* ---------------------------------------------------------
     OCAI — 文化象限
     --------------------------------------------------------- */
  function buildOCAI() {
    var host = document.getElementById('ocaiChart');
    if (!host) return;

    var W = 440, H = 440, cx = 220, cy = 220, q = 174;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': 'OCAI 组织文化象限图：现状位于层级型与市场型之间，目标指向宗族型与活力型' }, host);
    svg.style.width = '100%'; svg.style.height = 'auto';

    var defs = el('defs', {}, svg);
    var marker = el('marker', { id: 'arrowHead', markerWidth: 9, markerHeight: 9, refX: 7, refY: 3.2,
      orient: 'auto', markerUnits: 'strokeWidth' }, defs);
    el('path', { d: 'M0 0 L7 3.2 L0 6.4 Z', fill: '#B0763A' }, marker);

    var quads = [
      { x: 46, y: 46, fill: 'rgba(30,107,94,.13)', name: '宗族型', en: 'CLAN', sub: '协作 · 师徒 · 心理安全' },
      { x: 220, y: 46, fill: 'rgba(176,118,58,.10)', name: '活力型', en: 'ADHOCRACY', sub: '实验 · 试错 · 敏捷' },
      { x: 46, y: 220, fill: 'rgba(15,58,52,.05)', name: '层级型', en: 'HIERARCHY', sub: '流程 · 合规 · 签核' },
      { x: 220, y: 220, fill: 'rgba(15,58,52,.09)', name: '市场型', en: 'MARKET', sub: '交付 · KPI · 竞争' }
    ];
    quads.forEach(function (qd) {
      el('rect', { x: qd.x, y: qd.y, width: q, height: q, fill: qd.fill }, svg);
      txt(svg, qd.x + 13, qd.y + 24, qd.name, { 'font-size': '13', fill: '#1A211E', 'font-weight': '600' });
      txt(svg, qd.x + 13, qd.y + 39, qd.en, { 'font-size': '8.4', fill: '#838B85', 'letter-spacing': '.16em' });
      txt(svg, qd.x + 13, qd.y + 55, qd.sub, { 'font-size': '9.4', fill: '#838B85' });
    });

    /* axes */
    el('line', { x1: cx, y1: 40, x2: cx, y2: 400, stroke: '#B9B2A4', 'stroke-width': 1 }, svg);
    el('line', { x1: 40, y1: cy, x2: 400, y2: cy, stroke: '#B9B2A4', 'stroke-width': 1 }, svg);

    txt(svg, cx, 30, '灵活 · FLEXIBILITY', { 'text-anchor': 'middle', 'font-size': '8.6', fill: '#838B85', 'letter-spacing': '.16em' });
    txt(svg, cx, 418, '稳定 · STABILITY', { 'text-anchor': 'middle', 'font-size': '8.6', fill: '#838B85', 'letter-spacing': '.16em' });
    txt(svg, 30, cy, '内部', { 'text-anchor': 'middle', 'font-size': '8.6', fill: '#838B85',
      transform: 'rotate(-90 30 220)' });
    txt(svg, 412, cy, '外部', { 'text-anchor': 'middle', 'font-size': '8.6', fill: '#838B85',
      transform: 'rotate(90 412 220)' });

    /* markers */
    var from = { x: 196, y: 318 }, to = { x: 258, y: 136 };

    el('line', { x1: from.x, y1: from.y, x2: to.x, y2: to.y, stroke: '#B0763A',
      'stroke-width': 1.6, 'stroke-dasharray': '5 4', 'marker-end': 'url(#arrowHead)' }, svg);

    el('circle', { cx: from.x, cy: from.y, r: 6.5, fill: '#fff', stroke: '#4B544F', 'stroke-width': 2 }, svg);
    txt(svg, from.x - 14, from.y + 5, '现状 2026', { 'text-anchor': 'end', 'font-size': '10',
      fill: '#3B443F', 'letter-spacing': '.04em', 'font-weight': '500' }, Object.assign({}, HALO));

    el('circle', { cx: to.x, cy: to.y, r: 7.5, fill: '#0F3A34' }, svg);
    el('circle', { cx: to.x, cy: to.y, r: 13, fill: 'none', stroke: '#0F3A34', 'stroke-opacity': '.22' }, svg);
    txt(svg, to.x + 18, to.y + 4, '目标 2028', { 'text-anchor': 'start', 'font-size': '10',
      fill: '#0F3A34', 'letter-spacing': '.04em', 'font-weight': '600' }, Object.assign({}, HALO));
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
    buildPetals();
    buildOCAI();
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
