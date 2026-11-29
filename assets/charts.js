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
     DUAL-SPEED WORKPLACE — 快轨、慢轨与回流带（本方案自绘）
     --------------------------------------------------------- */
  function buildDualSpeed() {
    var host = document.getElementById('dualChart');
    if (!host) return;

    var W = 880, H = 430;
    var INK = '#1A211E', INK2 = '#4B544F', MUT = '#838B85', LINE = '#E3DCD0';
    var TEAL = '#0F3A34', TEAL2 = '#1E6B5E', AMBER = '#B0763A', SAGE = '#4F9184';
    var SER = 'Iowan Old Style, Palatino, Georgia, serif';

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': '双速工作场所结构图：任务按后果分流——低后果可逆内容走快轨，由机器生产加抽查；高后果不可逆内容走慢轨，享有独立时段、静音判断区与暂停发布权；判断完成后进入回流带，员工得到缓冲，问题回到术语库与排班' }, host);
    svg.style.width = '100%'; svg.style.height = 'auto';

    function arrow(x1, y1, x2, y2, color) {
      var mx = (x1 + x2) / 2;
      el('path', { d: 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + (x2 - 3) + ' ' + y2,
        fill: 'none', stroke: color, 'stroke-width': 1.15, 'stroke-opacity': '.5' }, svg);
      el('path', { d: 'M' + (x2 - 8) + ' ' + (y2 - 3.2) + ' L' + x2 + ' ' + y2 + ' L' + (x2 - 8) + ' ' + (y2 + 3.2),
        fill: 'none', stroke: color, 'stroke-width': 1.15, 'stroke-opacity': '.65',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    }

    /* ---- 标题 ---- */
    txt(svg, 20, 30, 'DUAL-SPEED WORKPLACE', '', { 'font-size': '7.4', 'letter-spacing': '.2em', fill: MUT, 'font-family': SER });
    txt(svg, 20, 404, '生成速度由机器决定，交付速度由后果决定', '', { 'font-size': '10.2', fill: INK2 });

    /* ---- 1 · 任务入口 ---- */
    el('rect', { x: 20, y: 128, width: 156, height: 180, rx: 3, fill: '#FCFBF8', stroke: LINE }, svg);
    txt(svg, 36, 152, 'TASK INTAKE', '', { 'font-size': '6.4', 'letter-spacing': '.2em', fill: MUT, 'font-family': SER });
    txt(svg, 36, 174, '任务进入', '', { 'font-size': '12.4', fill: INK });
    txt(svg, 36, 200, '影响谁？', '', { 'font-size': '10.2', fill: INK2 });
    txt(svg, 36, 218, '错了会怎样？', '', { 'font-size': '10.2', fill: INK2 });
    txt(svg, 36, 236, '需要什么判断？', '', { 'font-size': '10.2', fill: INK2 });
    txt(svg, 36, 264, '按后果分流', '', { 'font-size': '8.6', fill: MUT, 'letter-spacing': '.05em' });

    /* ---- 2 · 快轨 ---- */
    el('rect', { x: 208, y: 62, width: 476, height: 76, rx: 3, fill: '#FBFCFA', stroke: LINE }, svg);
    el('rect', { x: 208, y: 62, width: 3, height: 76, fill: AMBER }, svg);
    txt(svg, 224, 86, '快轨 · FAST LANE', '', { 'font-size': '12.6', 'font-weight': '600', fill: AMBER });
    txt(svg, 224, 106, '机器生产 + 抽查', '', { 'font-size': '11.2', fill: INK });
    txt(svg, 224, 124, '低后果 · 可逆 · 可批量', '', { 'font-size': '9.4', fill: MUT });

    /* ---- 3 · 慢轨 ---- */
    el('rect', { x: 208, y: 164, width: 476, height: 104, rx: 3, fill: '#FBFCFA', stroke: LINE }, svg);
    el('rect', { x: 208, y: 164, width: 3, height: 104, fill: TEAL }, svg);
    txt(svg, 224, 188, '慢轨 · SLOW LANE', '', { 'font-size': '12.6', 'font-weight': '600', fill: TEAL });
    txt(svg, 224, 208, '独立时段 · 静音判断区 · 暂停发布权', '', { 'font-size': '11.2', fill: INK });
    txt(svg, 224, 226, '高后果 · 不可逆 · 不被打断', '', { 'font-size': '9.4', fill: MUT });
    txt(svg, 224, 246, '文化守门人不按拦截效率考核', '', { 'font-size': '9.4', fill: INK2 });

    /* ---- 4 · 回流带 ---- */
    el('rect', { x: 208, y: 296, width: 476, height: 72, rx: 3, fill: '#FBFCFA', stroke: LINE }, svg);
    el('rect', { x: 208, y: 296, width: 3, height: 72, fill: SAGE }, svg);
    txt(svg, 224, 320, '回流带 · RETURN BELT', '', { 'font-size': '12.6', 'font-weight': '600', fill: SAGE });
    txt(svg, 224, 340, '判断后缓冲 · 问题回术语库与排班', '', { 'font-size': '11.2', fill: INK });
    txt(svg, 224, 358, '不靠个人请假', '', { 'font-size': '9.4', fill: MUT });

    /* ---- 5 · 右侧出口 ---- */
    el('rect', { x: 706, y: 66, width: 154, height: 58, rx: 3, fill: '#FFFDF9', stroke: LINE }, svg);
    txt(svg, 720, 90, '批量交付', '', { 'font-size': '11.4', 'font-weight': '600', fill: INK });
    txt(svg, 720, 108, 'DELIVERY', '', { 'font-size': '6.2', 'letter-spacing': '.18em', fill: MUT, 'font-family': SER });

    el('rect', { x: 706, y: 164, width: 154, height: 104, rx: 3, fill: '#FFFDF9', stroke: LINE }, svg);
    el('rect', { x: 706, y: 164, width: 2.5, height: 104, fill: TEAL2 }, svg);
    txt(svg, 720, 188, '慢轨出口', '', { 'font-size': '11.4', 'font-weight': '600', fill: INK });
    txt(svg, 720, 210, '放行 → 署名', '', { 'font-size': '9.8', fill: INK2 });
    txt(svg, 720, 230, '拦截 → 复核', '', { 'font-size': '9.8', fill: INK2 });
    txt(svg, 720, 250, '退回 → 补简报', '', { 'font-size': '9.8', fill: INK2 });

    /* ---- 6 · 连接箭头 ---- */
    arrow(176, 100, 208, 100, AMBER);
    txt(svg, 192, 91, '低风险', '', { 'text-anchor': 'middle', 'font-size': '8.2', fill: MUT });
    arrow(176, 216, 208, 216, TEAL);
    txt(svg, 192, 207, '高风险', '', { 'text-anchor': 'middle', 'font-size': '8.2', fill: MUT });
    arrow(684, 100, 706, 100, INK2);
    arrow(684, 216, 706, 216, TEAL2);
    arrow(446, 268, 446, 296, SAGE);
    txt(svg, 458, 285, '判断完成', '', { 'font-size': '8.2', fill: MUT });
    arrow(208, 332, 100, 310, SAGE);
    txt(svg, 120, 322, '回流', '', { 'font-size': '8.2', fill: MUT });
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
    buildDualSpeed();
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
