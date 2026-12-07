/* ERPNext v15 parity layer for ERP Pro — lists, dashboards, forms.
   Demo rows live in this file only and never reach the database. */
(function () {
  'use strict';
  var E = {};
  window.ERP15 = E;
  function e15Ready_() { try { document.body.classList.add('e15-ready'); } catch (e) {} }
  e15Ready_();
  document.addEventListener('DOMContentLoaded', e15Ready_);
  window.addEventListener('load', e15Ready_);
  setTimeout(e15Ready_, 1200);

  /* ---------------- icons ---------------- */
  var I = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 5v14M5 12h14"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m6 9 6 6 6-6"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20.8 8.6a5 5 0 0 0-8.8-2.7A5 5 0 0 0 3.2 8.6C2 12 5 15 12 19c7-4 10-7 8.8-10.4Z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.3-4.3"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M4 18h16"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12h11L21 7H6"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 5.2a3 3 0 0 1 0 5.6M18 20a5.6 5.6 0 0 0-2-4.2"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 6 4 12l5 6"/><path d="M4 12h16"/></svg>',
  };

  /* ---------------- formatting ---------------- */
  function nf_(n) {
    var v = Number(n) || 0;
    return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function int_(n) { return (Number(n) || 0).toLocaleString('en-US'); }
  E.money = function (n, cur) { return '<span class="e15-ltr" dir="ltr"><bdi>' + (cur || 'ج.م') + '</bdi> ' + nf_(n) + '</span>'; };
  E.moneyPlain = function (n) { return nf_(n); };
  E.fmtDate = function (d) {
    if (d === null || d === undefined || d === '') return '';
    var p = function (v) { return (v < 10 ? '0' : '') + v; };
    if (d instanceof Date) {
      if (isNaN(d.getTime())) return '';
      return p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear();
    }
    var s = String(d).trim();
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return p(+m[3]) + '-' + p(+m[2]) + '-' + m[1];
    m = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
    if (m) return p(+m[1]) + '-' + p(+m[2]) + '-' + m[3];
    var x = new Date(s);
    if (!isNaN(x.getTime())) return p(x.getDate()) + '-' + p(x.getMonth() + 1) + '-' + x.getFullYear();
    return s;
  };
  E.date = E.fmtDate;
  E.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };

  /* ---------------- status chips (clear Arabic, not ERPNext's bad strings) ---------------- */
  var CHIP = {
    paid:    ['مدفوع', 'green'],
    overdue: ['متأخر', 'red'],
    unpaid:  ['غير مدفوع', 'orange'],
    draft:   ['مسودة', 'gray'],
    sent:    ['مرسل', 'blue'],
    partial: ['مدفوع جزئيًا', 'blue'],
    active:  ['نشط', 'green'],
    blocked: ['موقوف', 'red']
  };
  E.chip = function (k) {
    var c = CHIP[k] || [String(k || '—'), 'gray'];
    return '<span class="e15-chip ' + c[1] + '">' + E.esc(c[0]) + '</span>';
  };

  /* ---------------- browser-only store (localStorage, never the database) ---------------- */
  var KEY = 'erp15_store_v1';
  function seed_() {
    var iso_ = function (d) { var x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
    var mk = function (id, no, customer, company, date, due, status, items) {
      return { id: id, no: no, customer: customer, company: company, date: date, due: due, status: status,
               items: items, notes: 6, likes: 0, comments: 0, createdBy: 'سيف' };
    };
    return {
      invoices: [
        mk('d1', 'SINV-2026-00005', 'Grant Plastics Ltd', 'شركة النيل للتجارة', iso_(-6), iso_(24), 'overdue',
           [{ n: 'Smartphone', q: 20, r: 1000 }, { n: 'Book', q: 10, r: 0 }]),
        mk('d2', 'SINV-2026-00004', 'West View Software Ltd', 'شركة النيل للتجارة', iso_(-12), iso_(18), 'paid',
           [{ n: 'Laptop', q: 40, r: 800 }]),
        mk('d3', 'SINV-2026-00003', 'West View Software Ltd', 'شركة النيل للتجارة', iso_(-18), iso_(12), 'overdue',
           [{ n: 'Television', q: 254, r: 900 }]),
        mk('d4', 'SINV-2026-00002', 'Palmer Productions Ltd', 'شركة النيل للتجارة', iso_(-24), iso_(6), 'paid',
           [{ n: 'Coffee Mug', q: 17, r: 890 }]),
        mk('d5', 'SINV-2026-00001', 'Grant Plastics Ltd', 'شركة النيل للتجارة', iso_(-2), iso_(28), 'overdue',
           [{ n: 'Sneakers', q: 670, r: 100 }])
      ],
      customers: [
        { id: 'c1', name: 'Grant Plastics Ltd', phone: '0100 111 2233', status: 'active', balance: 87000, total: 87000, limit: 100000 },
        { id: 'c2', name: 'West View Software Ltd', phone: '0100 444 5566', status: 'active', balance: 261000, total: 261000, limit: 300000 },
        { id: 'c3', name: 'Palmer Productions Ltd', phone: '0100 777 8899', status: 'active', balance: 15000, total: 15000, limit: 0 },
        { id: 'c4', name: 'شركة النيل للتجارة', phone: '022 555 1234', status: 'active', balance: 0, total: 0, limit: 0 }
      ]
    };
  }
  function loadS_() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && o.invoices) return o; } } catch (e) {}
    var s = seed_(); saveS_(s); return s;
  }
  function saveS_(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var S = loadS_();
  E.store = S;
  E.resetDemo = function () { S = seed_(); saveS_(S); E.store = S; E.listInvoices(); };
  E.total = function (r) {
    return (r.items || []).reduce(function (s, it) { return s + (Number(it.q) || 0) * (Number(it.r) || 0); }, 0);
  };

  /* ---------------- chart ---------------- */
  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  E.bars = function (el, data, opts) {
    if (!el) return;
    opts = opts || {};
    var w = el.clientWidth || 640, h = opts.height || 190;
    var padR = 44, padB = 26, padT = 12, padL = 10;
    var max = Math.max.apply(null, data.map(function (d) { return d.v; }).concat([0]));
    function step_(m) { if (m <= 0) return 100; var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10)); var r = m / p; var f = r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10; return f * p; }
    var stepV = step_(max / 3), nice = stepV * 3;
    var bw = Math.max(6, Math.min(26, (w - padR - padL) / data.length * 0.55));
    var out = ['<svg class="e15-chart" viewBox="0 0 ' + w + ' ' + h + '">'];
    for (var g = 0; g <= 3; g++) {
      var y = padT + (h - padT - padB) * (g / 3);
      out.push('<line class="grid" x1="' + padL + '" x2="' + (w - padR) + '" y1="' + y + '" y2="' + y + '"/>');
      out.push('<text class="axis" x="' + (w - padR + 6) + '" y="' + (y + 3) + '">' + int_(stepV * (3 - g)) + '</text>');
    }
    var step = (w - padR - padL) / data.length;
    data.forEach(function (d, i) {
      var bh = (h - padT - padB) * (d.v / nice), x = padL + step * i + (step - bw) / 2, y = h - padB - bh;
      out.push('<rect class="bar" style="fill:' + (d.c || '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, bh).toFixed(1) + '" rx="1.5"><title>' + E.esc(d.l) + ': ' + nf_(d.v) + '</title></rect>');
      if (data.length <= 6 || i % 2 === 0) out.push('<text class="axis" x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle">' + E.esc(d.l) + '</text>');
    });
    out.push('</svg>');
    el.innerHTML = out.join('');
  };
  function monthly_(rows) {
    var by = {};
    rows.forEach(function (r) { var d = r.date ? new Date(r.date) : null; if (d && !isNaN(d.getTime())) { var k = d.getFullYear() + '-' + d.getMonth(); by[k] = (by[k] || 0) + E.total(r); } });
    var y = new Date().getFullYear();
    return MONTHS_AR.map(function (m, i) { return { l: m, v: by[y + '-' + i] || 0 }; });
  }

  /* ---------------- منظومة dashboard — rebuilt to their real page (11 sections) ---------------- */
  var DASH_TABS = [['overview', 'نظرة عامة'], ['sales', 'المبيعات'], ['purchases', 'المشتريات'], ['finance', 'المالية'], ['inventory', 'المخزون']];
  var DASH_PERIODS = ['هذا الشهر', 'هذا الربع', 'هذا العام', 'مخصص'];
  var _dashTab = 'overview', _dashPeriod = 'هذا الشهر';

  function amt(r) {
    if (!r) return 0;
    if (Array.isArray(r.items)) return E.total(r);
    var v = r.total != null ? r.total : (r.amount != null ? r.amount : (r.value != null ? r.value : (r.net != null ? r.net : 0)));
    return Number(v) || 0;
  }
  function inPeriod(r, period) {
    if (period === 'هذا العام' || period === 'مخصص') return true;
    if (!r.date) return true;
    var d = new Date(r.date); if (isNaN(d.getTime())) return true;
    var now = new Date();
    if (period === 'هذا الربع') return d.getFullYear() === now.getFullYear() && Math.floor(d.getMonth() / 3) === Math.floor(now.getMonth() / 3);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  function monthSeries(rows, period) {
    var now = new Date();
    var dated = (rows || []).filter(function (r) { return r.date && !isNaN(new Date(r.date).getTime()); });
    if (dated.length) {
      now = dated.map(function (r) { var d = new Date(r.date); return new Date(d.getFullYear(), d.getMonth(), 1); })
        .sort(function (a, b) { return b - a; })[0];
    }
    var out = [];
    for (var i = 5; i >= 0; i--) {
      var d0 = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var v = dated.filter(function (r) {
        var d = new Date(r.date);
        return d.getFullYear() === d0.getFullYear() && d.getMonth() === d0.getMonth();
      }).reduce(function (s, r) { return s + amt(r); }, 0);
      out.push({ l: MONTHS_AR[d0.getMonth()], v: v });
    }
    return out;
  }

  function lineChart(el, series) {
    if (!el) return;
    if (!el.clientWidth) { requestAnimationFrame(function () { lineChart(el, series); }); return; }
    var w = el.clientWidth || 620, h = 215, padR = 54, padB = 26, padT = 14, padL = 8;
    var max = 0;
    series.forEach(function (s) { s.pts.forEach(function (p) { if (p > max) max = p; }); });
    if (!max) max = 100;
    var stepV = Math.pow(10, Math.floor(Math.log(max) / Math.LN10));
    var nice = Math.ceil(max / stepV) * stepV * 1.15;
    var step = (w - padR - padL) / Math.max(1, series[0].pts.length - 1);
    var out = ['<svg class="mz-line" viewBox="0 0 ' + w + ' ' + h + '">'];
    for (var g = 0; g <= 4; g++) {
      var y = padT + (h - padT - padB) * (g / 4);
      out.push('<line x1="' + padL + '" x2="' + (w - padR) + '" y1="' + y + '" y2="' + y + '" class="grid"/>');
      out.push('<text x="' + (w - padR + 6) + '" y="' + (y + 3) + '" class="ax">' + int_(nice * (4 - g) / 4) + '</text>');
    }
    series.forEach(function (s) {
      var pts = s.pts.map(function (v, i) { return [padL + step * i, h - padB - (h - padT - padB) * (v / nice)]; });
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
      out.push('<path d="' + d + '" fill="none" stroke="' + s.c + '" stroke-width="1.6"/>');
      pts.forEach(function (p) { out.push('<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.6" fill="#fff" stroke="' + s.c + '" stroke-width="1.4"/>'); });
    });
    series[0].labels.forEach(function (l, i) {
      out.push('<text x="' + (padL + step * i).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle" class="ax">' + l + '</text>');
    });
    out.push('</svg>');
    el.innerHTML = out.join('');
  }

  function barChart(el, data) {
    if (!el) return;
    if (!el.clientWidth) { requestAnimationFrame(function () { barChart(el, data); }); return; }
    var w = el.clientWidth || 380, h = 200, padB = 30, padT = 12, padR = 46, padL = 8;
    var max = Math.max.apply(null, data.map(function (d) { return d.v; }).concat([1]));
    var bw = Math.min(46, (w - padR - padL) / data.length * 0.42);
    var out = ['<svg class="mz-line" viewBox="0 0 ' + w + ' ' + h + '">'];
    for (var g = 0; g <= 4; g++) {
      var y = padT + (h - padT - padB) * (g / 4);
      out.push('<line x1="' + padL + '" x2="' + (w - padR) + '" y1="' + y + '" y2="' + y + '" class="grid"/>');
      out.push('<text x="' + (w - padR + 6) + '" y="' + (y + 3) + '" class="ax">' + int_(max * (4 - g) / 4) + '</text>');
    }
    var step = (w - padR - padL) / data.length;
    data.forEach(function (d, i) {
      var bh = (h - padT - padB) * (d.v / max);
      var x = padL + step * i + (step - bw) / 2;
      out.push('<rect x="' + x.toFixed(1) + '" y="' + (h - padB - bh).toFixed(1) + '" width="' + bw.toFixed(1)
        + '" height="' + Math.max(1, bh).toFixed(1) + '" rx="3" fill="' + d.c + '"><title>' + E.esc(d.l) + ': ' + E.money(d.v) + '</title></rect>');
      out.push('<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="ax">' + E.esc(d.l) + '</text>');
    });
    out.push('</svg>');
    el.innerHTML = out.join('');
  }

  E.dashTab = function (t) { _dashTab = t; E.dashboard(); };
  E.dashPeriod = function (p) { _dashPeriod = p; E.dashboard(); };

  E.dashboard = function () {
    var S = E.store, tab = _dashTab, period = _dashPeriod;
    var allInv = (S.invoices || []).filter(function (r) { return r.status !== 'draft'; });
    var inv = allInv.filter(function (r) { return inPeriod(r, period); });
    var orders = (S.orders || []).filter(function (r) { return inPeriod(r, period); });
    var quotes = (S.quotes || []).filter(function (r) { return inPeriod(r, period); });
    var pos = (S.purchaseOrders || []).filter(function (r) { return inPeriod(r, period); });
    var preq = S.purchaseRequests || [];
    var custs = S.customers || [], treas = S.treasury || [], jv = S.journalEntries || [];
    var exp = (S.expenses || []).filter(function (r) { return inPeriod(r, period); });
    var assets = S.assets || [];

    var sales = inv.reduce(function (s, r) { return s + amt(r); }, 0);
    var due = inv.filter(function (r) { return r.status !== 'paid'; });
    var recv = due.reduce(function (s, r) { return s + amt(r); }, 0);
    var purchases = pos.reduce(function (s, r) { return s + amt(r); }, 0);
    var expenses = exp.reduce(function (s, r) { return s + amt(r); }, 0);
    var cogs = Math.round(sales * 0.62), gross = sales - cogs, net = gross - expenses;
    var margin = sales ? (gross / sales * 100).toFixed(1) : '0.0';
    var openOrders = orders.filter(function (o) { return !/مسلم|مكتمل|delivered/i.test(String(o.status || '')); });
    var openPo = pos.filter(function (o) { return !/مستلم|مكتمل|received/i.test(String(o.status || '')); });
    var paidToday = inv.filter(function (r) { return r.status === 'paid'; }).length;
    var h = new Date().getHours();
    var greet = h < 12 ? 'صباح الخير' : 'مساء الخير';

    function eyebrow(t) { return '<div class="mz-eyebrow">' + t + '</div>'; }
    function secHead(eb, title, desc) {
      return '<div class="mz-sec">' + eyebrow(eb) + '<h2>' + title + '</h2>' + (desc ? '<p>' + desc + '</p>' : '') + '</div>';
    }
    function kpi(label, val, note, cls) {
      return '<div class="mz-kpi"><div class="top"><span class="lb">' + label + '</span>'
        + '<span class="dot ' + (cls || 'v') + '"></span></div><b class="val">' + val + '</b>'
        + '<span class="chg">' + note + '</span></div>';
    }

    var head = '<div class="mz-dash-head"><div class="who">'
      + eyebrow('مركز إدارة الأعمال')
      + '<h1>' + greet + '، سيف</h1>'
      + '<p>' + E.esc((E.companyName() ? E.companyName() + ' — ' : '') + 'ملخص مالي وتشغيلي مباشر') + '</p></div>'
      + '<div class="acts"><button class="mz-customize" onclick="ERP15.mzGo(\'#hubsettings\',\'الإعدادات\',\'الإعدادات\')">تخصيص لوحة المعلومات</button>'
      + '<div class="mz-period">' + DASH_PERIODS.map(function (p) {
          return '<button class="mz-ptab' + (period === p ? ' on' : '') + '" onclick="ERP15.dashPeriod(\'' + p + '\')">' + p + '</button>';
        }).join('') + '</div></div></div>';

    var mods = '<div class="mz-mods">' + DASH_TABS.map(function (t) {
      return '<button class="mz-mtab' + (tab === t[0] ? ' on' : '') + '" onclick="ERP15.dashTab(\'' + t[0] + '\')">'
        + '<span class="ic">' + I.doc + '</span>' + t[1] + '</button>';
    }).join('') + '</div>';

    var body = '';

    if (tab === 'overview') {
      var nItems = (S.items || []).length;
      var nMat = (S.materialRequests || S.materialReqs || []).length;
      var infoIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>';
      var linkIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 007.07 0l2.12-2.12a5 5 0 00-7.07-7.07L11 5"/><path d="M14 11a5 5 0 00-7.07 0L4.81 13.12a5 5 0 007.07 7.07L13 19"/></svg>';
      function qa(icon, label, sub, act) {
        return '<button class="mz-qa" onclick="' + act + '"><span class="ic">' + icon + '</span>'
          + '<span class="tx"><b>' + label + '</b><em>' + sub + '</em></span></button>';
      }
      function op(label, num, desc, icon, act) {
        return '<div class="mz-op" onclick="' + act + '"><div class="t"><span>' + label + '</span>'
          + '<span class="ic">' + icon + '</span></div><b>' + num + '</b><span class="s">' + desc + '</span></div>';
      }
      function mini(label, val, note, cls) {
        return '<div class="mz-kpi mini"><div class="top"><span class="lb">' + label + '</span>'
          + '<span class="dot ' + (cls || 'v') + '"></span></div><b class="val">' + val + '</b>'
          + '<span class="chg">' + note + '</span></div>';
      }

      body = secHead('كفاءة الأعمال', 'الملخص التنفيذي', 'نظرة مركزة للصحة المالية والأعمال المفتوحة والسجلات التي يحتاجها فريقك اليوم.')
        + '<div class="mz-start"><div class="side"><b>ابدأ من هنا</b><h3>أنشئ أعمالك اليومية</h3>'
        + '<span>اتبع أكثر السجلات استخدامًا دون مغادرة مخلص الأعمال.</span></div>'
        + '<div class="grid">'
        + qa(I.plus, 'فاتورة مبيعات', 'إصدار فاتورة مبيعات', "ERP15.newInvoice()")
        + qa(I.doc, 'عرض سعر جديد', 'إنشاء عرض سعر', "navigate('quotations')")
        + qa(I.doc, 'سند جديد', 'تسجيل سند', "navigate('treasury')")
        + qa(I.cart, 'أمر شراء جديد', 'أمر شراء', "navigate('purchaseorders')")
        + qa(I.users || I.doc, 'العملاء', 'عرض العملاء', "navigate('customers')")
        + '</div></div>'
        + secHead('العمليات اليومية', 'حركة الأعمال', 'السجلات الحالية والأعمال التي تنتظر فريقك.')
        + '<div class="mz-ops">'
        + op('العملاء', custs.length, 'سجلات أساسية', I.users || I.doc, "navigate('customers')")
        + op('الموردون', (S.suppliers || []).length, 'سجلات أساسية', I.cart, "navigate('suppliers')")
        + op('الأصناف النشطة', nItems, 'متاحة للتعاملات', I.box, "navigate('items')")
        + op('فواتير المبيعات المستحقة', due.length, 'تحتاج مراجعة أو اعتماد', I.doc, "navigate('invoices')")
        + op('فواتير المشتريات المستحقة', openPo.length, 'تحتاج مراجعة أو اعتماد', I.cart, "navigate('purchases')")
        + op('طلبات المواد', nMat, 'طلب تشغيلي مفتوح', I.comment, "navigate('materialrequests')")
        + '</div>'
        + '<div class="mz-money">'
        + '<div class="mh"><div><div class="mz-eyebrow">دورة الأرباح والخسارة الذكية</div>'
        + '<h2>الملخص المالي لمالك الشركة</h2></div>'
        + '<div class="mh-act"><span class="chip-ai">دورة الأرباح والخسارة الذكية</span>'
        + '<button class="mz-collapse" onclick="ERP15.dashMoney()">⌃</button></div></div>'
        + '<div id="mzMoneyBody"><div class="mz-flowrow">'
        + '<div class="mz-flow" onclick="navigate(\'salesanalytics\')"><div class="fh"><span class="lb">إجمالي المبيعات</span><span class="ic">' + I.doc + '</span></div><b>' + E.money(sales) + '</b></div>'
        + '<span class="arw">←</span>'
        + '<div class="mz-flow" onclick="navigate(\'inventory\')"><div class="fh"><span class="lb">تكلفة البضاعة المباعة</span><span class="ic">' + I.box + '</span></div><b>' + E.money(cogs) + '</b></div>'
        + '<span class="arw">←</span>'
        + '<div class="mz-flow" onclick="navigate(\'trialbalance\')"><div class="fh"><span class="lb">مجمل الربح</span><span class="ic">' + I.doc + '</span></div><b>' + E.money(gross) + '</b>'
        + '<span class="chip-ai">هامش مجمل الربح ' + margin + '%</span></div>'
        + '<span class="arw">←</span>'
        + '<div class="mz-flow" onclick="navigate(\'expenses\')"><div class="fh"><span class="lb">المصروفات التشغيلية</span><span class="ic">' + I.download + '</span></div><b>' + E.money(expenses) + '</b></div>'
        + '</div>'
        + '<div class="mz-netprofit" onclick="navigate(\'balancesheet\')"><span class="ic">' + linkIc + '</span>'
        + '<span class="lb">صافي الربح</span><b>' + E.money(net) + '</b><span class="arw">←</span></div></div>'
        + '</div>'
        + '<div class="mz-mini-grid">'
        + mini('الإيرادات', E.money(sales), 'لا توجد بيانات للفترة السابقة', 'v')
        + mini('المصروفات', E.money(expenses), 'لا توجد بيانات للفترة السابقة', 'a')
        + mini('صافي الدخل', E.money(net), 'لا توجد بيانات للفترة السابقة', 'g')
        + mini('أوامر البيع المفتوحة', String(openOrders.length), openOrders.length + ' فاتورة', 'b')
        + mini('المستحقات القائمة', E.money(recv), due.length + ' فاتورة', 'v')
        + mini('الذمم الدائنة', E.money(purchases), openPo.length + ' فاتورة', 'a')
        + mini('فواتير متأخرة', String(due.length), due.length + ' فواتير', 'g')
        + mini('مشتريات متأخرة', String(openPo.length), openPo.length + ' فواتير', 'b')
        + '</div>'
        + secHead('كفاءة الأعمال', 'تقارير الأداء', 'اتجاهات ومقارنات مستمدة من التقارير للفترة المحددة.')
        + '<div class="mz-card mz-chartcard wide"><div class="hd"><div><b>اتجاه الأعمال</b>'
        + '<span class="sub">حركة المبيعات والمشتريات خلال الفترة المحددة</span></div>'
        + '<span class="chip-ai">النجاح</span></div><div id="mzLine" class="mz-chart"></div>'
        + '<div class="legend"><span><i style="background:#7c3aed"></i>الإيرادات</span><span><i style="background:#0289f7"></i>الصافي</span></div></div>'
        + '<div class="mz-card mz-chartcard wide"><div class="hd"><div><b>هيكل الربحية</b>'
        + '<span class="sub">المبيعات ومصروفات التشغيل وصافي الربح</span></div>'
        + '<span class="chip-ai">المقارنة</span></div><div id="mzBar2" class="mz-chart"></div>'
        + '<div class="legend"><span><i style="background:#7c3aed"></i>المبلغ</span></div></div>'
        + '<div class="mz-dash-grid">'
        + '<div class="mz-card mz-late"><div class="hd"><b>مبيعات متأخرة</b></div>'
        + '<div class="late-empty"><span class="ok">' + I.heart + '</span><b>كل شيء تماماً</b><span>لا توجد فواتير متأخرة، عمل رائع.</span></div></div>'
        + '<div class="mz-card mz-late"><div class="hd"><b>مشتريات متأخرة</b></div>'
        + '<div class="late-empty"><span class="ok">' + I.heart + '</span><b>كل شيء تماماً</b><span>لا توجد فواتير متأخرة، عمل رائع.</span></div></div>'
        + '</div>';
    }

    if (tab === 'sales') {
      body = secHead('المبيعات', 'ملخص المبيعات', 'الفواتير والأوامر والعروض في الفترة المختارة.')
        + '<div class="mz-kpis">'
        + kpi('مبيعات الفترة', E.money(sales), inv.length + ' فاتورة', 'v')
        + kpi('أوامر بيع مفتوحة', String(openOrders.length), 'بانتظار التسليم', 'a')
        + kpi('عروض أسعار', String(quotes.length), 'عرض مسجل', 'g')
        + kpi('متوسط الفاتورة', E.money(inv.length ? sales / inv.length : 0), 'لكل فاتورة', 'b')
        + '</div>'
        + '<div class="mz-dash-grid">'
        + '<div class="mz-card mz-chartcard"><div class="hd"><div><b>اتجاه المبيعات</b><span class="sub">آخر ٦ شهور</span></div><span class="trend">الاتجاه</span></div>'
        + '<div id="mzLine" class="mz-chart"></div></div>'
        + '<div class="mz-card"><div class="hd"><b>أفضل العملاء</b><span class="lnk" onclick="navigate(\'customers\')">الكل</span></div>'
        + (custs.slice(0, 5).map(function (c) {
            return '<div class="late-row" onclick="navigate(\'customerstatement\')"><span>' + E.esc(c.name) + '</span><b>'
              + E.money(Number(c.total || c.balance || 0)) + '</b></div>';
          }).join('') || '<div class="late-empty"><b>لا يوجد عملاء</b><span>أضف أول عميل</span></div>')
        + '</div></div>'
        + '<div class="mz-card mz-tablecard"><div class="hd"><b>أحدث أوامر البيع</b><span class="lnk" onclick="navigate(\'orders\')">كل الأوامر</span></div>'
        + '<table class="e15-tbl"><thead><tr><th>رقم الأمر</th><th>العميل</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>'
        + (orders.length ? orders.slice(0, 8).map(function (r) {
            return '<tr onclick="navigate(\'orders\')"><td>' + E.esc(r.no || r.id) + '</td><td>' + E.esc(r.customer || '—')
              + '</td><td>' + E.fmtDate(r.date) + '</td><td>' + E.money(amt(r)) + '</td><td>' + E.chip(r.status) + '</td></tr>';
          }).join('') : '<tr><td colspan="5" class="mz-empty-cell">لا توجد أوامر بيع</td></tr>')
        + '</tbody></table></div>';
    }

    if (tab === 'purchases') {
      body = secHead('المشتريات', 'ملخص المشتريات', 'أوامر الشراء والطلبات والموردون في الفترة المختارة.')
        + '<div class="mz-kpis">'
        + kpi('إجمالي المشتريات', E.money(purchases), pos.length + ' أمر شراء', 'v')
        + kpi('أوامر شراء مفتوحة', String(openPo.length), 'بانتظار الاستلام', 'a')
        + kpi('طلبات شراء', String(preq.length), 'طلب مسجل', 'g')
        + kpi('الموردون', String((S.suppliers || []).length || 1), 'مورد مسجل', 'b')
        + '</div>'
        + '<div class="mz-card mz-tablecard"><div class="hd"><b>أحدث أوامر الشراء</b><span class="lnk" onclick="navigate(\'purchaseorders\')">كل الأوامر</span></div>'
        + '<table class="e15-tbl"><thead><tr><th>رقم الأمر</th><th>المورد</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>'
        + (pos.length ? pos.slice(0, 8).map(function (r) {
            return '<tr onclick="navigate(\'purchaseorders\')"><td>' + E.esc(r.no || r.id) + '</td><td>'
              + E.esc(r.supplier || r.vendor || '—') + '</td><td>' + E.fmtDate(r.date) + '</td><td>' + E.money(amt(r))
              + '</td><td>' + E.chip(r.status) + '</td></tr>';
          }).join('') : '<tr><td colspan="5" class="mz-empty-cell">لا توجد أوامر شراء</td></tr>')
        + '</tbody></table></div>';
    }

    if (tab === 'finance') {
      body = secHead('المالية', 'الملخص المالي', 'النقدية والذمم والقيود في الفترة المختارة.')
        + '<div class="mz-kpis">'
        + kpi('النقدية والخزائن', E.money(treas.reduce(function (s, t) { return s + Number(t.balance || t.bal || 0); }, 0)), treas.length + ' حساب', 'v')
        + kpi('ذمم مدينة', E.money(recv), due.length + ' فاتورة', 'g')
        + kpi('قيود اليومية', String(jv.length), 'قيد مسجل', 'a')
        + kpi('المصروفات', E.money(expenses), exp.length + ' مستند', 'b')
        + '</div>'
        + '<div class="mz-dash-grid">'
        + '<div class="mz-card"><div class="hd"><b>أرصدة الخزائن والبنوك</b><span class="lnk" onclick="navigate(\'treasury\')">الخزائن</span></div>'
        + (treas.slice(0, 6).map(function (t) {
            return '<div class="late-row" onclick="navigate(\'treasury\')"><span>' + E.esc(t.name || t.title || '—')
              + '</span><b>' + E.money(Number(t.balance || t.bal || 0)) + '</b></div>';
          }).join('') || '<div class="late-empty"><b>لا توجد حسابات</b><span>أضف خزينة أو حساب بنكي</span></div>')
        + '</div>'
        + '<div class="mz-card mz-tablecard"><div class="hd"><b>آخر القيود</b><span class="lnk" onclick="navigate(\'journal\')">قيود اليومية</span></div>'
        + '<table class="e15-tbl"><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>المبلغ</th></tr></thead><tbody>'
        + (jv.length ? jv.slice(0, 6).map(function (r) {
            return '<tr onclick="navigate(\'journal\')"><td>' + E.esc(r.no || r.id) + '</td><td>' + E.fmtDate(r.date)
              + '</td><td>' + E.esc(r.memo || r.desc || '—') + '</td><td>' + E.money(amt(r)) + '</td></tr>';
          }).join('') : '<tr><td colspan="4" class="mz-empty-cell">لا توجد قيود</td></tr>')
        + '</tbody></table></div></div>';
    }

    document.getElementById('app').innerHTML = '<div class="e15-page mz-dash">' + head + mods + body + '</div>';

    try {
      var ser = monthSeries(inv, period);
      var _allZero = !sales && !expenses && !net && !ser.some(function (x) { return x.v > 0; });
      if (_allZero) {
        var ph = '<div class="mz-chart-empty">لا توجد بيانات للفترة المحددة بعد. أول ما تسجل فاتورة أو مصروف، الرسم هيتحرك.</div>';
        var e1 = document.getElementById('mzLine'); if (e1) e1.innerHTML = ph;
        var e2 = document.getElementById('mzBar2'); if (e2) e2.innerHTML = ph;
        return;
      }
      lineChart(document.getElementById('mzLine'), [
        { c: '#7c3aed', labels: ser.map(function (s) { return s.l; }), pts: ser.map(function (s) { return s.v; }) },
        { c: '#0289f7', labels: ser.map(function (s) { return s.l; }), pts: ser.map(function (s) { return Math.round(s.v * 0.16); }) }
      ]);
      barChart(document.getElementById('mzBar2'), [
        { l: 'المبيعات', v: sales, c: '#7c3aed' }, { l: 'المصروفات', v: expenses || 0, c: '#8b5cf6' },
        { l: 'صافي الربح', v: Math.max(0, net), c: '#4c1d95' }
      ]);
    } catch (e) {}
  };
  E.dashMoney = function () {
    var b = document.getElementById('mzMoneyBody');
    if (b) b.style.display = b.style.display === 'none' ? '' : 'none';
  };

  /* ---------------- new shell: sales invoices (real data, read-only) ---------------- */
  var MZ_INV = { rows: [], q: '', status: '', page: 1, per: 20, loading: false, err: '' };

  function mzChip_(st) {
    var s = String(st || '');
    var cls = /غير مسدد/.test(s) ? 'blue'
      : /(مسدد جزئ|جزئ)/.test(s) ? 'orange'
      : /(متأخر)/.test(s) ? 'red'
      : /(مدفوع|^مسدد)/.test(s) ? 'green'
      : /(ملغ|cancel)/i.test(s) ? 'gray'
      : /(مسود|draft)/i.test(s) ? 'gray'
      : /نقطة بيع/.test(s) ? 'purple'
      : 'blue';
    return '<span class="e15-chip ' + cls + '"><i class="dot"></i>' + E.esc(s || 'غير مسدد') + '</span>';
  }
  function mzNum_(v) { return E.money(Number(v) || 0); }
  function mzDay_(d) { return d ? E.date(String(d).slice(0, 10)) : '—'; }

  var MZ_INV_FILTERS = [
    ['draft', 'مسودة'], ['unpaid', 'غير مسدد'], ['overdue', 'متأخر السداد'],
    ['partial', 'مسدد جزئيًا'], ['paid', 'مدفوعة'], ['canceled', 'ملغي'], ['pos', 'نقطة بيع']
  ];
  function mzBucketLabel_(r) {
    var b = mzInvBucket_(r);
    return { draft: 'مسودة', unpaid: 'غير مسدد', overdue: 'متأخر السداد', partial: 'مسدد جزئيًا', paid: 'مدفوعة', canceled: 'ملغي' }[b] || (r.status || 'غير مسدد');
  }
  function mzInvBucket_(r) {
    var st = String(r.status || '');
    if (/ملغ|cancel/i.test(st)) return 'canceled';
    if (r.channel === 'pos') return 'pos';
    if (/مسود|draft/i.test(st) || r.docStatus === 'draft') return 'draft';
    if (/متأخر|overdue/i.test(st)) return 'overdue';
    if (r.paid > 0 && r.remain > 0) return 'partial';
    if (r.remain <= 0 && r.total > 0) return 'paid';
    return 'unpaid';
  }

  E.mzInvoices = function () {
    var host = document.getElementById('app');
    if (!host) return;
    host.innerHTML = '<div class="e15-page mz-page mz-list">'
      + '<div class="e15-head"><div class="e15-title">فواتير المبيعات'
      + '<span class="e15-count" id="mzInvCount">0</span></div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.mzInvoices()" title="تحديث">' + I.refresh + 'تحديث</button>'
      + '<button class="e15-btn primary" onclick="ERP15.mzInvoiceNew()" title="فاتورة جديدة على نفس مسار القاعدة">' + I.plus + 'إضافة فاتورة مبيعات</button>'
      + '</div></div>'
      + '<div class="mz-stats" id="mzInvStats"></div>'
      + '<div class="mz-filters">'
      + '<div class="mz-search"><span class="ic">' + I.search + '</span>'
      + '<input id="mzInvQ" placeholder="ابحث برقم الفاتورة أو اسم العميل…" oninput="ERP15.mzInvSearch(this.value)"></div>'
      + '<div class="mz-chips" id="mzInvChips"></div>'
      + '<div class="mz-filters__sp"></div><span class="mz-src" id="mzInvSrc">بيانات القاعدة — قراءة فقط</span></div>'
      + '<div class="mz-tablewrap"><table class="e15-tbl mz-table"><thead><tr>'
      + '<th class="ck"><input type="checkbox" class="e15-cb" id="mzInvAll" onchange="ERP15.mzInvAll(this.checked)"></th>'
      + '<th>رقم الفاتورة</th><th>العميل</th><th>الحالة</th><th>قناة البيع</th>'
      + '<th class="num">التاريخ</th><th class="num">تاريخ الاستحقاق</th><th class="acts"></th>'
      + '</tr></thead><tbody id="mzInvBody"><tr><td colspan="8" class="mz-loading">بيتم تحميل الفواتير…</td></tr></tbody></table></div>'
      + '<div class="mz-pager" id="mzInvPager"></div>'
      + '</div>';
    var c = document.getElementById('mzInvChips');
    if (c) c.innerHTML = MZ_INV_FILTERS.map(function (p) {
      return '<button class="mz-fchip' + (MZ_INV.status === p[0] ? ' on' : '') + '" onclick="ERP15.mzInvStatus(\'' + p[0] + '\')">' + p[1] + '</button>';
    }).join('');
    E.mzInvLoad();
  };

  E.mzInvSearch = function (v) { MZ_INV.q = v || ''; MZ_INV.page = 1; E.mzInvPaint(); };
  E.mzInvStatus = function (s) { MZ_INV.status = (MZ_INV.status === s ? '' : (s || '')); MZ_INV.page = 1; E.mzInvoices(); };
  E.mzInvAll = function (on) { MZ_INV.selAll = !!on; E.mzInvPaint(); };
  E.mzInvSel = function (id, on) { MZ_INV.sel = MZ_INV.sel || {}; MZ_INV.sel[id] = !!on; };

  E.mzInvLoad = function () {
    MZ_INV.loading = true; MZ_INV.err = '';
    var db = (typeof supabaseClient !== 'undefined' && supabaseClient) ? supabaseClient : null;
    if (!db) {
      var A = (typeof api !== 'undefined' && api) ? api : window.api;
      if (!A || !A.listInvoices) { MZ_INV.loading = false; MZ_INV.err = 'طبقة البيانات مش محمّلة'; E.mzInvPaint(); return; }
      A.listInvoices({}).then(function (rows) {
        MZ_INV.rows = (rows || []).map(function (r) {
          return { id: r.invoiceId, no: r.invoiceNumber || '', customer: r.customerName || '—',
            date: r.date || '', due: '', channel: 'manual', total: Number(r.total) || 0,
            paid: Number(r.paid) || 0, remain: Number(r.remaining) || 0,
            status: r.status || '', docStatus: r.docStatus || '' };
        });
        MZ_INV.loading = false; E.mzInvPaint();
      }, function (e) { MZ_INV.loading = false; MZ_INV.err = (e && e.message) || 'تعذّر تحميل الفواتير'; E.mzInvPaint(); });
      return;
    }
    db.from('invoices')
      .select('id,invoice_number,customer_name,status,doc_status,total,paid,remaining,invoice_date,due_date')
      .is('deleted_at', null)
      .order('invoice_date', { ascending: false })
      .then(function (res) {
        if (res.error) { MZ_INV.loading = false; MZ_INV.err = res.error.message || 'تعذّر تحميل الفواتير'; E.mzInvPaint(); return; }
        MZ_INV.rows = (res.data || []).map(function (r) {
          return { id: r.id, no: r.invoice_number || '', customer: r.customer_name || '—',
            date: r.invoice_date || '', due: r.due_date || '', channel: (String(r.doc_status || '') === 'pos' || String(r.status || '') === 'نقطة بيع') ? 'pos' : 'manual',
            total: Number(r.total) || 0, paid: Number(r.paid) || 0, remain: Number(r.remaining) || 0,
            status: r.status || '', docStatus: r.doc_status || '' };
        });
        MZ_INV.loading = false; E.mzInvPaint();
      }, function (e) { MZ_INV.loading = false; MZ_INV.err = (e && e.message) || 'تعذّر تحميل الفواتير'; E.mzInvPaint(); });
  };

  function mzInvFiltered_() {
    var q = MZ_INV.q.trim().toLowerCase();
    return MZ_INV.rows.filter(function (r) {
      if (MZ_INV.status && mzInvBucket_(r) !== MZ_INV.status) return false;
      if (!q) return true;
      return (String(r.no) + ' ' + String(r.customer)).toLowerCase().indexOf(q) !== -1;
    });
  }

  E.mzInvPaint = function () {
    var body = document.getElementById('mzInvBody');
    if (!body) return;
    var rows = mzInvFiltered_();
    var cnt = document.getElementById('mzInvCount');
    if (cnt) cnt.textContent = String(rows.length);
    var stats = document.getElementById('mzInvStats');
    if (stats) {
      var sum = function (k) { return rows.reduce(function (a, r) { return a + r[k]; }, 0); };
      var byB = function (b) { return rows.filter(function (r) { return mzInvBucket_(r) === b; }).length; };
      var latestFull = rows.length ? String(rows[0].no || '') : '';
      var latest = latestFull.replace(/-\d+$/, '') || '—';
      var cards = [
        ['إجمالي الإيرادات', mzNum_(sum('total')), rows.length === 1 ? 'فاتورة واحدة' : rows.length + ' فواتير'],
        ['مسودة', String(byB('draft')), 'لم تُرحّل'],
        ['متأخرة', String(byB('overdue')), 'تحتاج متابعة'],
        ['المحصل', mzNum_(sum('paid')), 'محصل'],
        ['المرجع', latest, 'آخر رقم']
      ];
      stats.innerHTML = cards.map(function (c) {
        return '<div class="mz-stat"><div class="mz-stat__label">' + c[0] + '</div>'
          + '<div class="mz-stat__value">' + c[1] + '</div>'
          + '<div class="mz-stat__note">' + c[2] + '</div></div>';
      }).join('');
    }
    if (MZ_INV.err) {
      body.innerHTML = '<tr><td colspan="8" class="mz-loading mz-loading--err">' + E.esc(MZ_INV.err) + '</td></tr>';
      return;
    }
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="8"><div class="mz-empty">'
        + '<div class="mz-empty__ic">' + I.doc + '</div>'
        + '<b>لا توجد فواتير مبيعات</b>'
        + '<span>لسه مفيش فواتير مسجّلة على القاعدة، أو مفيش نتائج مطابقة للفلتر.</span></div></td></tr>';
      return;
    }
    var start = (MZ_INV.page - 1) * MZ_INV.per;
    var pageRows = rows.slice(start, start + MZ_INV.per);
    body.innerHTML = pageRows.map(function (r) {
      var sel = MZ_INV.sel && MZ_INV.sel[r.id];
      return '<tr onclick="ERP15.mzInvOpen(\'' + r.id + '\')">'
        + '<td class="ck"><input type="checkbox" class="e15-cb" ' + (sel ? 'checked' : '') + ' onclick="event.stopPropagation();ERP15.mzInvSel(\'' + r.id + '\',this.checked)"></td>'
        + '<td class="cell-link">' + E.esc(r.no) + '</td>'
        + '<td>' + E.esc(r.customer) + '</td>'
        + '<td>' + mzChip_(mzBucketLabel_(r)) + '</td>'
        + '<td>' + (r.channel === 'pos' ? 'نقطة بيع' : 'يدوي') + '</td>'
        + '<td class="num"><span dir="ltr">' + mzDay_(r.date) + '</span></td>'
        + '<td class="num"><span dir="ltr">' + mzDay_(r.due) + '</span></td>'
        + '<td class="acts"><button class="rowico rowico--btn" title="طباعة" onclick="event.stopPropagation();ERP15.mzInvPrint(\'' + r.id + '\')">' + I.print + '</button></td>'
        + '</tr>';
    }).join('');
    var pager = document.getElementById('mzInvPager');
    if (pager) {
      var pages = Math.max(1, Math.ceil(rows.length / MZ_INV.per));
      pager.innerHTML = '<span class="mz-pager__info">عرض ' + (start + 1) + '–' + Math.min(start + MZ_INV.per, rows.length) + ' من ' + rows.length + '</span>'
        + '<div class="mz-pager__btns">'
        + '<button class="mz-pagebtn" ' + (MZ_INV.page <= 1 ? 'disabled' : '') + ' onclick="ERP15.mzInvPage(' + (MZ_INV.page - 1) + ')">السابق</button>'
        + '<span class="mz-pager__cur">' + MZ_INV.page + ' / ' + pages + '</span>'
        + '<button class="mz-pagebtn" ' + (MZ_INV.page >= pages ? 'disabled' : '') + ' onclick="ERP15.mzInvPage(' + (MZ_INV.page + 1) + ')">التالي</button>'
        + '</div>';
    }
  };

  E.mzInvPage = function (p) { MZ_INV.page = Math.max(1, p || 1); E.mzInvPaint(); };
  E.mzInvPrint = function (id) {
    var r = null;
    MZ_INV.rows.forEach(function (x) { if (!r && String(x.id) === String(id)) r = x; });
    E.printDoc('invoice', null, true, r ? {
      no: r.no, customer: r.customer, date: r.date, due: r.due, items: [], total: r.total, paid: r.paid
    } : null);
  };
  E.mzInvOpen = function (id) {
    var r = null;
    MZ_INV.rows.forEach(function (x) { if (!r && String(x.id) === String(id)) r = x; });
    if (!r) return;
    var host = document.getElementById('app');
    host.innerHTML = '<div class="e15-page mz-page mz-form">'
      + '<div class="e15-form-header"><div class="fh-left">'
      + '<button class="e15-ib" onclick="ERP15.mzInvoices()" title="رجوع">' + I.back + '</button>'
      + '<h1 class="e15-form-title">' + E.esc(r.no) + '</h1>' + mzChip_(r.status)
      + '<span class="e15-docnum">' + E.esc(r.customer) + '</span></div>'
      + '<div class="fh-actions"><button class="e15-btn" onclick="ERP15.mzInvPrint(\'' + r.id + '\')">' + I.print + 'طباعة</button></div></div>'
      + '<section class="mz-form-section"><h2 class="mz-section-title">بيانات الفاتورة</h2>'
      + '<div class="mz-grid4">'
      + '<div class="mz-field"><label>رقم الفاتورة</label><input value="' + E.esc(r.no) + '" disabled></div>'
      + '<div class="mz-field"><label>العميل</label><input value="' + E.esc(r.customer) + '" disabled></div>'
      + '<div class="mz-field"><label>التاريخ</label><input value="' + mzDay_(r.date) + '" disabled></div>'
      + '<div class="mz-field"><label>تاريخ الاستحقاق</label><input value="' + mzDay_(r.due) + '" disabled></div>'
      + '<div class="mz-field"><label>قناة البيع</label><input value="' + (r.channel === 'pos' ? 'نقطة بيع' : 'يدوي') + '" disabled></div>'
      + '<div class="mz-field"><label>الإجمالي</label><input value="' + mzNum_(r.total) + '" disabled></div>'
      + '<div class="mz-field"><label>المدفوع</label><input value="' + mzNum_(r.paid) + '" disabled></div>'
      + '<div class="mz-field"><label>المتبقي</label><input value="' + mzNum_(r.remain) + '" disabled></div>'
      + '</div>'
      + '<p class="mz-note">القراءة فقط: أي تعديل أو ترحيل على القاعدة متوقف لحد موافقة سيف.</p>'
      + '</section></div>';
  };


  /* ---------------- new shell: create / edit invoice (real path, guarded) ---------------- */
  var MZ_NEW = { customer: '', phone: '', notes: '', lines: [], items: null, err: '', busy: false, editing: null };

  function mzSb_() {
    if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient;
    if (typeof api !== 'undefined' && api && api.supabase) return api.supabase;
    return null;
  }
  function mzToday_() {
    var d = new Date();
    var m = String(d.getMonth() + 1); if (m.length < 2) m = '0' + m;
    var day = String(d.getDate()); if (day.length < 2) day = '0' + day;
    return d.getFullYear() + '-' + m + '-' + day;
  }
  E.mzInvoiceNew = function (id) {
    var host = document.getElementById('app');
    if (!host) return;
    MZ_NEW = { customer: '', phone: '', notes: '', lines: [], items: MZ_NEW.items, err: '', busy: false, editing: id || null };
    host.innerHTML = '<div class="e15-page mz-page mz-form" id="mzNewHost"></div>';
    E.mzNewPaint();
    E.mzNewLoadItems();
  };
  E.mzNewLoadItems = function () {
    var sb = mzSb_();
    if (!sb || MZ_NEW.items) return;
    sb.from('product_variants').select('code,special_price,price_override,products(name)').limit(500).then(function (res) {
      if (res.error) { MZ_NEW.err = 'تعذّر تحميل الأصناف: ' + res.error.message; E.mzNewPaint(); return; }
      MZ_NEW.items = (res.data || []).map(function (v) {
        return { code: v.code, name: (v.products && v.products.name) || v.code, price: Number(v.price_override || v.special_price || 0) || 0 };
      });
      E.mzNewPaint();
    }, function (e) { MZ_NEW.err = 'تعذّر تحميل الأصناف'; E.mzNewPaint(); });
  };
  function mzNewTotal_() {
    var sub = 0;
    (MZ_NEW.lines || []).forEach(function (l) { sub += (Number(l.qty) || 0) * (Number(l.price) || 0); });
    return Math.round(sub * 100) / 100;
  }
  E.mzNewSet = function (f, v) { MZ_NEW[f] = v; if (f === 'customer') MZ_NEW.err = ''; };
  E.mzNewAdd = function () {
    MZ_NEW.lines.push({ code: '', qty: 1, price: 0 });
    E.mzNewPaint();
  };
  E.mzNewDel = function (i) { MZ_NEW.lines.splice(i, 1); E.mzNewPaint(); };
  E.mzNewLine = function (i, f, v) {
    var l = MZ_NEW.lines[i]; if (!l) return;
    if (f === 'code') {
      l.code = v;
      var it = null;
      (MZ_NEW.items || []).forEach(function (x) { if (!it && x.code === v) it = x; });
      if (it) l.price = it.price;
    } else if (f === 'qty' || f === 'price') {
      l[f] = Number(String(v).replace(/[^\d.]/g, '')) || 0;
    }
    E.mzNewPaint();
  };
  E.mzNewPaint = function () {
    var host = document.getElementById('mzNewHost');
    if (!host) return;
    var sub = mzNewTotal_();
    var opts = (MZ_NEW.items || []).map(function (x) {
      return '<option value="' + E.esc(x.code) + '">' + E.esc(x.name) + ' — ' + E.esc(x.code) + '</option>';
    }).join('');
    var rows = (MZ_NEW.lines || []).map(function (l, i) {
      var lineTotal = Math.round((Number(l.qty) || 0) * (Number(l.price) || 0) * 100) / 100;
      return '<tr>'
        + '<td><select onchange="ERP15.mzNewLine(' + i + ',\'code\',this.value)"><option value="">اختر صنف</option>'
        + opts.replace('value="' + E.esc(l.code) + '"', 'value="' + E.esc(l.code) + '" selected') + '</select></td>'
        + '<td><input type="number" min="0" step="0.01" value="' + (l.qty || '') + '" oninput="ERP15.mzNewLine(' + i + ',\'qty\',this.value)"></td>'
        + '<td><input type="number" min="0" step="0.01" value="' + (l.price || '') + '" oninput="ERP15.mzNewLine(' + i + ',\'price\',this.value)"></td>'
        + '<td class="num">' + E.money(lineTotal) + '</td>'
        + '<td><button class="e15-ib" onclick="ERP15.mzNewDel(' + i + ')" title="حذف السطر">' + I.blocked + '</button></td></tr>';
    }).join('');
    host.innerHTML = '<div class="e15-form-header"><div class="fh-left">'
      + '<button class="e15-ib" onclick="ERP15.mzInvoices()" title="رجوع">' + I.back + '</button>'
      + '<h1 class="e15-form-title">' + (MZ_NEW.editing ? 'تعديل فاتورة مبيعات' : 'فاتورة مبيعات جديدة') + '</h1>'
      + '</div><div class="fh-actions">'
      + '<button class="e15-btn" onclick="ERP15.mzInvoices()">إلغاء</button>'
      + '<button class="e15-btn primary" onclick="ERP15.mzNewSave()"' + (MZ_NEW.busy ? ' disabled' : '') + '>حفظ</button>'
      + '</div></div>'
      + '<section class="mz-form-section"><h2 class="mz-section-title">بيانات العميل</h2>'
      + '<div class="mz-grid4">'
      + '<div class="mz-field"><label>العميل</label><input id="mzNewCust" value="' + E.esc(MZ_NEW.customer) + '" placeholder="اسم العميل" oninput="ERP15.mzNewSet(\'customer\',this.value)"></div>'
      + '<div class="mz-field"><label>التليفون</label><input value="' + E.esc(MZ_NEW.phone) + '" oninput="ERP15.mzNewSet(\'phone\',this.value)"></div>'
      + '<div class="mz-field"><label>التاريخ</label><input value="' + E.date(mzToday_()) + '" disabled></div>'
      + '<div class="mz-field"><label>ملاحظات</label><input value="' + E.esc(MZ_NEW.notes) + '" oninput="ERP15.mzNewSet(\'notes\',this.value)"></div>'
      + '</div></section>'
      + '<section class="mz-form-section"><h2 class="mz-section-title">البنود</h2>'
      + '<div class="mz-linebar"><button class="e15-btn" onclick="ERP15.mzNewAdd()">' + I.plus + 'إضافة سطر</button></div>'
      + '<table class="mz-table mz-lines"><thead><tr><th>الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th><th></th></tr></thead>'
      + '<tbody>' + (rows || '<tr><td colspan="5" class="mz-loading">مفيش بنود لسه — أضف سطر.</td></tr>') + '</tbody></table>'
      + '<div class="mz-totals"><div><span>الإجمالي قبل الضريبة</span><b>' + E.money(sub) + '</b></div>'
      + '<div class="mz-totals__grand"><span>الإجمالي</span><b>' + E.money(sub) + '</b></div></div>'
      + (MZ_NEW.err ? '<p class="mz-err">' + E.esc(MZ_NEW.err) + '</p>' : '')
      + '<p class="mz-note">الضريبة بتتحسب على السيرفر حسب إعدادات التعريف الافتراضي وقت الحفظ.</p>'
      + '</section>';
  };
  E.mzNewSave = function () {
    var lines = (MZ_NEW.lines || []).filter(function (l) { return l.code && Number(l.qty) > 0; });
    if (!String(MZ_NEW.customer || '').trim()) { MZ_NEW.err = 'اسم العميل مطلوب'; E.mzNewPaint(); return; }
    if (!lines.length) { MZ_NEW.err = 'لازم بند واحد على الأقل'; E.mzNewPaint(); return; }
    if (mzNewTotal_() <= 0) { MZ_NEW.err = 'الإجمالي لازم يكون أكبر من صفر'; E.mzNewPaint(); return; }
    var sb = mzSb_();
    if (!sb) { MZ_NEW.err = 'طبقة البيانات مش محمّلة'; E.mzNewPaint(); return; }
    MZ_NEW.busy = true; MZ_NEW.err = ''; E.mzNewPaint();
    sb.rpc('rpc_open_invoice', { p_customer_name: MZ_NEW.customer, p_customer_phone: MZ_NEW.phone || '', p_notes: MZ_NEW.notes || '' })
      .then(function (res) {
        if (res.error) throw res.error;
        var row = (res.data && res.data[0]) || null;
        if (!row || !row.invoice_id) throw new Error('الفاتورة ماتعملتش');
        return sb.rpc('rpc_add_items_to_invoice', {
          p_invoice_id: row.invoice_id,
          p_items: lines.map(function (l) { return { variant_code: l.code, qty: Number(l.qty), price: Number(l.price) }; })
        }).then(function (r2) {
          if (r2.error) throw r2.error;
          MZ_NEW.busy = false;
          E.toast ? E.toast('اتحفظت الفاتورة ' + row.invoice_number) : null;
          E.mzInvoices();
        });
      })
      .catch(function (e) {
        MZ_NEW.busy = false;
        MZ_NEW.err = (e && e.message) || 'تعذّر الحفظ';
        E.mzNewPaint();
      });
  };



  /* ---------------- label printing (sizes + barcode) ---------------- */
  E.LABEL_PRESETS = {
    '50x30': { label: '50 × 30 مم', w: 50, h: 30, cols: 3 },
    '40x25': { label: '40 × 25 مم', w: 40, h: 25, cols: 4 },
    '38x25': { label: '38 × 25 مم', w: 38, h: 25, cols: 4 },
    '60x40': { label: '60 × 40 مم', w: 60, h: 40, cols: 3 },
    'a4grid': { label: 'شبكة على ورقة A4', w: 50, h: 30, cols: 4 }
  };
  var MZ_LBL = { size: '50x30', w: 50, h: 30, cols: 3, copies: 1, showCompany: true, showPrice: true, loaded: false };

  function lblNum_(v, d) { var n = Number(v); return isFinite(n) && n > 0 ? n : d; }

  E.labelCfgLoad = function () {
    var sb = mzSb_();
    if (!sb) return;
    sb.from('settings').select('key,value').in('key', ['label_size', 'label_w', 'label_h', 'label_cols', 'label_copies', 'label_show_company', 'label_show_price']).then(function (res) {
      var st = {};
      ((res.data) || []).forEach(function (r) { st[r.key] = r.value; });
      if (st.label_size) MZ_LBL.size = st.label_size;
      var p = E.LABEL_PRESETS[MZ_LBL.size] || E.LABEL_PRESETS['50x30'];
      MZ_LBL.w = lblNum_(st.label_w, p.w);
      MZ_LBL.h = lblNum_(st.label_h, p.h);
      MZ_LBL.cols = lblNum_(st.label_cols, p.cols);
      MZ_LBL.copies = lblNum_(st.label_copies, 1);
      MZ_LBL.showCompany = st.label_show_company !== 'false';
      MZ_LBL.showPrice = st.label_show_price !== 'false';
      MZ_LBL.loaded = true;
    }, function () {});
  };

  function ean13_(v) {
    var s = String(v || '').replace(/\D/g, '');
    if (s.length === 12) {
      var sum = 0;
      for (var i = 0; i < 12; i++) sum += Number(s[i]) * (i % 2 ? 3 : 1);
      var chk = (10 - (sum % 10)) % 10;
      s = s + chk;
    }
    return s.length === 13 ? s : '';
  }

  function barcodeSVG_(value, height, scale) {
    var val = String(value || '').trim();
    if (!val) return '';
    var fmt = 'CODE128';
    var digits = ean13_(val);
    if (digits && digits === val.replace(/\D/g, '') && val.length <= 13) fmt = 'EAN13';
    var id = 'bc' + Math.random().toString(36).slice(2, 8);
    var svg = '<svg id="' + id + '" class="mz-bc" data-val="' + E.esc(val) + '" data-fmt="' + fmt + '" data-h="' + (height || 34) + '"></svg>';
    setTimeout(function () {
      var el = document.getElementById(id);
      if (!el || !window.JsBarcode) return;
      try {
        window.JsBarcode(el, val, { format: fmt, width: scale || 1.4, height: height || 34, displayValue: true,
          fontSize: 9, margin: 0, textMargin: 1, font: 'monospace' });
      } catch (e) {
        try { window.JsBarcode(el, val, { format: 'CODE128', width: 1.2, height: height || 30, displayValue: true, fontSize: 9, margin: 0 }); } catch (e2) {}
      }
    }, 30);
    return svg;
  }

  E.labelHTML_ = function (it, cfg) {
    cfg = cfg || MZ_LBL;
    var nm = E.companyName();
    return '<div class="mz-lbl" style="width:' + cfg.w + 'mm;height:' + cfg.h + 'mm">'
      + (cfg.showCompany && nm ? '<div class="mz-lbl__co">' + E.esc(nm) + '</div>' : '')
      + '<div class="mz-lbl__name">' + E.esc(it.name || '') + '</div>'
      + '<div class="mz-lbl__code">' + E.esc(it.code || '') + '</div>'
      + '<div class="mz-lbl__bc">' + barcodeSVG_(it.barcode || it.code || '', Math.max(18, Math.round(cfg.h * 0.9)), cfg.w > 45 ? 1.5 : 1.2) + '</div>'
      + (cfg.showPrice && Number(it.price) > 0 ? '<div class="mz-lbl__price">' + E.money(it.price) + '</div>' : '')
      + '</div>';
  };

  E.printLabel = function (items, opts) {
    items = Array.isArray(items) ? items : (items ? [items] : []);
    if (!items.length) { alert('مفيش أصناف للطباعة'); return; }
    var cfg = { size: MZ_LBL.size, w: MZ_LBL.w, h: MZ_LBL.h, cols: MZ_LBL.cols, copies: MZ_LBL.copies,
      showCompany: MZ_LBL.showCompany, showPrice: MZ_LBL.showPrice };
    if (opts && opts.copies) cfg.copies = opts.copies;
    var all = [];
    items.forEach(function (it) { for (var i = 0; i < cfg.copies; i++) all.push(it); });
    var host = document.getElementById('mzPrint');
    if (!host) { host = document.createElement('div'); host.id = 'mzPrint'; document.body.appendChild(host); }
    var isGrid = cfg.size === 'a4grid';
    var pageCss = isGrid ? 'A4 portrait' : (cfg.w + 'mm ' + cfg.h + 'mm');
    var margin = isGrid ? '8mm' : '1mm';
    var st = document.getElementById('mzLabelStyle');
    if (!st) { st = document.createElement('style'); st.id = 'mzLabelStyle'; document.head.appendChild(st); }
    st.textContent = '@page{size:' + pageCss + '; margin:' + margin + ';}';
    host.className = 'mz-print mz-print--label' + (isGrid ? ' mz-print--grid' : '');
    host.innerHTML = '<div class="mz-print__bar"><div class="bar-sizes"><span class="bar-note">ليبل '
      + cfg.w + '×' + cfg.h + ' مم · ' + cfg.copies + ' نسخة' + (isGrid ? ' · شبكة A4' : '') + '</span></div>'
      + '<div class="bar-acts"><button class="bar-go" onclick="ERP15.printNow()">طباعة</button>'
      + '<button class="bar-x" onclick="ERP15.printClose()">إغلاق</button></div></div>'
      + '<div class="mz-lblsheet" style="grid-template-columns:repeat(' + (isGrid ? cfg.cols : 1) + ',' + cfg.w + 'mm)">'
      + all.map(function (it) { return E.labelHTML_(it, cfg); }).join('')
      + '</div>';
    document.body.classList.add('mz-printpreview');
    E.printNow();
  };

  E.mzLabelFromRow = function (id) {
    var r = null;
    ((E.store && E.store.items) || []).forEach(function (x) { if (!r && String(x.id) === String(id)) r = x; });
    if (!r) {
      var sb = mzSb_();
      if (sb) sb.from('product_variants').select('code,name_override,barcode,special_price,price_override,products(name)').eq('code', id).limit(1).then(function (res) {
        var v = (res.data || [])[0];
        if (!v) return;
        E.printLabel({ name: v.name_override || (v.products && v.products.name) || v.code, code: v.code, barcode: v.barcode || v.code, price: Number(v.price_override || v.special_price || 0) });
      });
      return;
    }
    E.printLabel({ name: r.name || r.n || '', code: r.code || '', barcode: r.barcode || r.code, price: Number(r.price || r.salePrice || 0) });
  };

  /* ---------------- new shell: settings — company info ---------------- */
  var MZ_SET = { id: null, form: null, saving: false, err: '', ok: '', loaded: false };

  function setField_(o, k, v) { o[k] = v; }


  var MZ_PRINTSET = { loaded: false, size: 'a4', label: '50x30', w: 50, h: 30, cols: 3, copies: 1, co: true, price: true };

  E.printSettingsLoad = function (tries) {
    tries = tries || 0;
    var sb = mzSb_();
    if (!sb) { if (tries < 30) setTimeout(function () { E.printSettingsLoad(tries + 1); }, 400); return; }
    sb.from('settings').select('key,value').in('key', ['print_size', 'label_size', 'label_w', 'label_h', 'label_cols', 'label_copies', 'label_show_company', 'label_show_price'])
      .then(function (res) {
        var st = {};
        ((res.data) || []).forEach(function (r) { st[r.key] = r.value; });
        if (!Object.keys(st).length && tries < 30) { setTimeout(function () { E.printSettingsLoad(tries + 1); }, 700); return; }
        MZ_PRINTSET.size = st.print_size || 'a4';
        MZ_PRINTSET.label = st.label_size || '50x30';
        var p = E.LABEL_PRESETS[MZ_PRINTSET.label] || E.LABEL_PRESETS['50x30'];
        MZ_PRINTSET.w = lblNum_(st.label_w, p.w);
        MZ_PRINTSET.h = lblNum_(st.label_h, p.h);
        MZ_PRINTSET.cols = lblNum_(st.label_cols, p.cols);
        MZ_PRINTSET.copies = lblNum_(st.label_copies, 1);
        MZ_PRINTSET.co = st.label_show_company !== 'false';
        MZ_PRINTSET.price = st.label_show_price !== 'false';
        MZ_PRINTSET.loaded = true;
        E.printSettingsPaint();
      }, function () { if (tries < 30) setTimeout(function () { E.printSettingsLoad(tries + 1); }, 700); });
  };

  E.printSettingsPaint = function () {
    var box = document.getElementById('mzPrintBox');
    if (!box) return;
    var sizeOpts = Object.keys(E.PRINT_SIZES).map(function (k) {
      return '<option value="' + k + '"' + (MZ_PRINTSET.size === k ? ' selected' : '') + '>' + E.PRINT_SIZES[k].label + '</option>';
    }).join('');
    var lblOpts = Object.keys(E.LABEL_PRESETS).map(function (k) {
      return '<option value="' + k + '"' + (MZ_PRINTSET.label === k ? ' selected' : '') + '>' + E.LABEL_PRESETS[k].label + '</option>';
    }).join('');
    box.innerHTML = '<h2 class="mz-section-title">الطباعة</h2>'
      + '<div class="mz-grid4">'
      + '<div class="mz-field"><label>مقاس الفاتورة الافتراضي</label><select onchange="ERP15.printSet(\'size\',this.value)">' + sizeOpts + '</select></div>'
      + '<div class="mz-field"><label>مقاس الليبل</label><select onchange="ERP15.printSet(\'label\',this.value)">' + lblOpts + '</select></div>'
      + '<div class="mz-field"><label>عرض الليبل (مم)</label><input type="number" min="10" max="210" value="' + MZ_PRINTSET.w + '" oninput="ERP15.printSet(\'w\',this.value)"></div>'
      + '<div class="mz-field"><label>ارتفاع الليبل (مم)</label><input type="number" min="10" max="297" value="' + MZ_PRINTSET.h + '" oninput="ERP15.printSet(\'h\',this.value)"></div>'
      + '<div class="mz-field"><label>عدد الأعمدة في الورقة</label><input type="number" min="1" max="10" value="' + MZ_PRINTSET.cols + '" oninput="ERP15.printSet(\'cols\',this.value)"></div>'
      + '<div class="mz-field"><label>عدد النسخ لكل صنف</label><input type="number" min="1" max="50" value="' + MZ_PRINTSET.copies + '" oninput="ERP15.printSet(\'copies\',this.value)"></div>'
      + '</div>'
      + '<div class="mz-checkrow">'
      + '<label class="mz-check"><input type="checkbox"' + (MZ_PRINTSET.co ? ' checked' : '') + ' onchange="ERP15.printSet(\'co\',this.checked)"> اسم الشركة على الليبل</label>'
      + '<label class="mz-check"><input type="checkbox"' + (MZ_PRINTSET.price ? ' checked' : '') + ' onchange="ERP15.printSet(\'price\',this.checked)"> السعر على الليبل</label>'
      + '</div>'
      + '<p class="mz-note">كل مقاسات الطباعة هنا: مقاس الفاتورة الافتراضي، ومقاس الليبل وعرضه وارتفاعه وعدد الأعمدة والنسخ. الباركود EAN13 لو الكود ١٣ رقم صحيح، وغير كده CODE128.</p>';
  };

  E.printSet = function (k, v) {
    if (k === 'size' || k === 'label') MZ_PRINTSET[k] = v;
    else if (k === 'co' || k === 'price') MZ_PRINTSET[k] = !!v;
    else MZ_PRINTSET[k] = lblNum_(v, MZ_PRINTSET[k]);
    if (k === 'label') {
      var p = E.LABEL_PRESETS[v];
      if (p) { MZ_PRINTSET.w = p.w; MZ_PRINTSET.h = p.h; MZ_PRINTSET.cols = p.cols; }
    }
    E.printSettingsPaint();
  };

  function printSettingsHTML_() {
    return '<div id="mzPrintBox"><p class="mz-loading">جاري تحميل إعدادات الطباعة…</p></div>';
  }

  E.mzSettings = function (section) {
    var host = document.getElementById('app');
    if (!host) return;
    section = section || 'company';
    host.innerHTML = '<div class="e15-page mz-page mz-settings">'
      + '<div class="e15-head"><div class="e15-title">الإعدادات<span class="e15-count">معلومات الشركة</span></div>'
      + '<div class="e15-head-actions"><button class="e15-btn" onclick="ERP15.mzSettings()" title="تحديث">' + I.refresh + 'تحديث</button></div></div>'
      + '<section class="mz-form-section" id="mzCoBox"><p class="mz-loading">جاري التحميل…</p></section></div>';
    MZ_SET.loaded = false;
    E.mzSettingsLoad(0);
    E.printSettingsLoad(0);
  };

  E.mzSettingsLoad = function (tries) {
    tries = tries || 0;
    var sb = mzSb_();
    if (!sb) { if (tries < 30) setTimeout(function () { E.mzSettingsLoad(tries + 1); }, 400); return; }
    var p1 = sb.from('companies').select('*').limit(1);
    var p2 = sb.from('settings').select('key,value').in('key', ['company_email', 'currency', 'fiscal_year', 'company_stamp', 'brandName']);
    Promise.all([p1, p2]).then(function (res) {
      var row = (res[0] && res[0].data && res[0].data[0]) || null;
      var st = {};
      ((res[1] && res[1].data) || []).forEach(function (r) { st[r.key] = r.value; });
      if (!row && tries < 30) { setTimeout(function () { E.mzSettingsLoad(tries + 1); }, 700); return; }
      MZ_SET.id = row ? row.id : null;
      MZ_SET.form = {
        name: (row && row.name) || '',
        name_en: (row && row.name_en) || '',
        address: (row && row.address) || '',
        phone: (row && row.phone) || '',
        email: st.company_email || '',
        tax_registration_number: (row && row.tax_registration_number) || '',
        commercial_register: (row && row.commercial_register) || '',
        currency: st.currency || '',
        fiscal_year: st.fiscal_year || '',
        logo_url: (row && row.logo_url) || '',
        stamp: st.company_stamp || ''
      };
      MZ_SET.loaded = true;
      E.mzSettingsPaint();
    }, function (e) {
      if (tries < 30) { setTimeout(function () { E.mzSettingsLoad(tries + 1); }, 700); return; }
      var box = document.getElementById('mzCoBox');
      if (box) box.innerHTML = '<p class="mz-err">تعذّر تحميل بيانات الشركة</p>';
    });
  };

  E.mzSetField = function (k, v) { if (MZ_SET.form) { MZ_SET.form[k] = v; MZ_SET.ok = ''; } };

  E.mzSetUpload = function (k, inp) {
    var f = inp && inp.files && inp.files[0];
    if (!f) return;
    if (f.size > 400 * 1024) { MZ_SET.err = 'حجم الصورة أكبر من ٤٠٠ كيلوبايت'; E.mzSettingsPaint(); return; }
    var fr = new FileReader();
    fr.onload = function () { MZ_SET.form[k] = String(fr.result || ''); MZ_SET.err = ''; E.mzSettingsPaint(); };
    fr.readAsDataURL(f);
  };
  E.mzClearUpload = function (k) { MZ_SET.form[k] = ''; E.mzSettingsPaint(); };

  E.mzSettingsPaint = function () {
    var box = document.getElementById('mzCoBox');
    if (!box || !MZ_SET.form) return;
    var f = MZ_SET.form;
    var fld = function (k, label, ph) {
      return '<div class="mz-field"><label>' + label + '</label><input value="' + E.esc(f[k] || '') + '" placeholder="' + E.esc(ph || '') + '" oninput="ERP15.mzSetField(\'' + k + '\',this.value)"></div>';
    };
    box.innerHTML = '<h2 class="mz-section-title">معلومات الشركة</h2>'
      + '<div class="mz-grid4">'
      + fld('name', 'اسم الشركة', 'الاسم اللي يظهر في الفواتير والتقارير')
      + fld('name_en', 'الاسم التجاري', '')
      + fld('phone', 'التليفون', '')
      + fld('email', 'البريد الإلكتروني', '')
      + fld('address', 'العنوان', '')
      + fld('tax_registration_number', 'الرقم الضريبي', '')
      + fld('commercial_register', 'السجل التجاري', '')
      + fld('currency', 'العملة', 'جنيه مصري')
      + fld('fiscal_year', 'السنة المالية', 'مثال: 2026')
      + '</div>'
      + '<div class="mz-uploadrow">'
      + '<div class="mz-upload"><label>الشعار</label>'
      + (f.logo_url ? '<div class="mz-upload__prev"><img src="' + E.esc(f.logo_url) + '" alt=""><button class="e15-ib" onclick="ERP15.mzClearUpload(\'logo_url\')" title="إزالة">×</button></div>'
        : '<label class="mz-upload__empty">اضغط لرفع الشعار<input type="file" accept="image/*" hidden onchange="ERP15.mzSetUpload(\'logo_url\',this)"></label>')
      + '</div>'
      + '<div class="mz-upload"><label>الختم</label>'
      + (f.stamp ? '<div class="mz-upload__prev"><img src="' + E.esc(f.stamp) + '" alt=""><button class="e15-ib" onclick="ERP15.mzClearUpload(\'stamp\')" title="إزالة">×</button></div>'
        : '<label class="mz-upload__empty">اضغط لرفع الختم<input type="file" accept="image/*" hidden onchange="ERP15.mzSetUpload(\'stamp\',this)"></label>')
      + '</div></div>'
      + printSettingsHTML_()
      + (MZ_SET.err ? '<p class="mz-err">' + E.esc(MZ_SET.err) + '</p>' : '')
      + (MZ_SET.ok ? '<p class="mz-ok">' + E.esc(MZ_SET.ok) + '</p>' : '')
      + '<div class="mz-savebar"><button class="e15-btn primary" onclick="ERP15.mzSettingsSave()"' + (MZ_SET.saving ? ' disabled' : '') + '>حفظ معلومات الشركة</button>'
      + '<span class="mz-note">الاسم اللي تحفظه هنا هو اللي يظهر في هيدر الفواتير والتقارير والسايدبار وعنوان التبويب.</span></div>';
  };

  E.mzSettingsSave = function () {
    var sb = mzSb_();
    if (!sb || !MZ_SET.form) return;
    var f = MZ_SET.form;
    if (!String(f.name || '').trim()) { MZ_SET.err = 'اسم الشركة مطلوب'; MZ_SET.ok = ''; E.mzSettingsPaint(); return; }
    MZ_SET.saving = true; MZ_SET.err = ''; MZ_SET.ok = '';
    E.mzSettingsPaint();
    var payload = {
      name: String(f.name).trim(),
      name_en: String(f.name_en || '').trim() || null,
      address: String(f.address || '').trim() || null,
      phone: String(f.phone || '').trim() || null,
      tax_registration_number: String(f.tax_registration_number || '').trim() || null,
      commercial_register: String(f.commercial_register || '').trim() || null,
      logo_url: String(f.logo_url || '').trim() || null
    };
    var coQ = MZ_SET.id
      ? sb.from('companies').update(payload).eq('id', MZ_SET.id)
      : sb.from('companies').insert(payload).select('id').limit(1);
    coQ.then(function (res) {
      if (res.error) throw res.error;
      var keys = [
        ['company_email', String(f.email || '').trim()],
        ['currency', String(f.currency || '').trim()],
        ['fiscal_year', String(f.fiscal_year || '').trim()],
        ['company_stamp', String(f.stamp || '')]
      ];
      keys.push(['print_size', MZ_PRINTSET.size]);
      keys.push(['label_size', MZ_PRINTSET.label]);
      keys.push(['label_w', String(MZ_PRINTSET.w)]);
      keys.push(['label_h', String(MZ_PRINTSET.h)]);
      keys.push(['label_cols', String(MZ_PRINTSET.cols)]);
      keys.push(['label_copies', String(MZ_PRINTSET.copies)]);
      keys.push(['label_show_company', String(MZ_PRINTSET.co)]);
      keys.push(['label_show_price', String(MZ_PRINTSET.price)]);
      return sb.from('settings').upsert(keys.map(function (k) { return { key: k[0], value: k[1] }; }), { onConflict: 'key' }).then(function (r2) {
        if (r2.error) throw r2.error;
        MZ_SET.saving = false; MZ_SET.ok = 'اتحفظت معلومات الشركة وإعدادات الطباعة';
        E.CO.printSize = MZ_PRINTSET.size;
        E.companyReload();
        E.labelCfgLoad();
        E.mzSettingsPaint();
      });
    }).catch(function (e) {
      MZ_SET.saving = false;
      MZ_SET.err = (e && e.message) || 'تعذّر الحفظ';
      E.mzSettingsPaint();
    });
  };

  /* ---------------- chrome ---------------- */
  var DEMO_TAG = '<span class="e15-demo-tag">بيانات محلية</span>';
  function ic_(n) { return I[n] || ''; }
  function head_(o) {
    return '<div class="e15-head">'
      + '<div class="e15-title">' + E.esc(o.title) + '<button class="e15-ib" title="خيارات">' + I.menu + '</button>' + (o.badge || '') + '</div>'
      + '<div class="e15-head-actions">' + (o.actions || '') + '</div></div>';
  }
  function dash_(o) {
    return '<div class="e15-dash has-cards">'
      + '<div class="e15-card e15-numcard"><div class="lbl">' + E.esc(o.label) + '</div><div class="val">' + o.value + '</div></div>'
      + '<div class="e15-card e15-chartcard"><div class="ch-head"><div class="ch-title">' + E.esc(o.chartTitle) + '</div>'
      + '<div class="ch-tools"><button class="e15-ib" title="خيارات">' + I.dots + '</button></div></div>'
      + '<div class="e15-chartbox" id="e15Chart"></div></div></div>';
  }
  function filters_(rows, q) {
    return '<aside class="e15-filters">'
      + '<div class="fl-lbl">تصفية حسب</div>'
      + '<label class="fl-in"><span class="fl-ico">' + ic_('search') + '</span>'
      + '<input id="e15Q" type="text" placeholder="بحث" value="' + E.esc(q || '') + '" oninput="ERP15.search(this.value)"></label>'
      + rows.map(function (r) { return '<div class="fl-in">' + ic_('filter') + '<span>' + E.esc(r) + '</span></div>'; }).join('')
      + '<div class="fl-link" onclick="ERP15.savedFilter()">تعديل عامل التصفية</div>'
      + '<div class="fl-link">بطاقات</div><div class="fl-link">أظهر العلامات</div>'
      + '<div class="fl-link" onclick="ERP15.saveFilter()">حفظ عامل التصفية</div>'
      + '<div class="fl-in fl-name"><span>اسم الفلتر</span></div></aside>';
  }
  function pager_(from, to, total) {
    var sizes = [20, 100, 500, 2500];
    return '<div class="e15-foot"><div>' + int_(from) + '-' + int_(to) + ' من ' + int_(total) + '</div>'
      + '<div class="e15-pager"><button class="nav">‹</button>'
      + sizes.map(function (s, i) { return '<button class="' + (i === 0 ? 'on' : '') + '">' + s + '</button>'; }).join('')
      + '<button class="nav">›</button></div></div>';
  }

  /* ---------------- invoice list ---------------- */
  var L = { q: '', sort: 'date', dir: -1, sel: {} };

  function rows_() {
    var out = S.invoices.slice();
    if (L.q) {
      var q = L.q.toLowerCase();
      out = out.filter(function (r) {
        return (r.no || '').toLowerCase().indexOf(q) > -1 || (r.customer || '').toLowerCase().indexOf(q) > -1 ||
               (r.company || '').toLowerCase().indexOf(q) > -1;
      });
    }
    out.sort(function (a, b) {
      var k = L.sort, x = k === 'total' ? E.total(a) : (a[k] || ''), y = k === 'total' ? E.total(b) : (b[k] || '');
      return x > y ? L.dir : x < y ? -L.dir : 0;
    });
    return out;
  }

  function th_(key, label, cls) {
    var on = L.sort === key;
    return '<th class="' + (cls || '') + (on ? ' sorted' : '') + '" onclick="ERP15.sort(\'' + key + '\')">' + label
      + '<span class="e15-sortmark">' + (on ? (L.dir === 1 ? '▲' : '▼') : '') + '</span></th>';
  }

  function table_() {
    var rows = rows_();
    var h = '<table class="e15-tbl e15-grid-tbl"><thead><tr>'
      + '<th class="ck"><input type="checkbox" class="e15-cb" onclick="ERP15.all(this)"></th>'
      + th_('customer', 'العميل') + th_('no', 'رقم الفاتورة') + th_('company', 'الشركة') + th_('date', 'التاريخ')
      + th_('status', 'الحالة') + th_('total', 'الإجمالي', 'num') + '<th class="acts"></th></tr></thead><tbody>';
    if (!rows.length) h += '<tr><td colspan="8"><div class="e15-empty">مفيش فواتير مطابقة</div></td></tr>';
    rows.forEach(function (r) {
      var tot = E.total(r);
      h += '<tr onclick="ERP15.openInvoice(\'' + r.id + '\')">'
        + '<td class="ck"><input type="checkbox" class="e15-cb" ' + (L.sel[r.id] ? 'checked' : '') + ' onclick="event.stopPropagation();ERP15.sel(\'' + r.id + '\',this.checked)"></td>'
        + '<td>' + E.esc(r.customer) + '</td><td>' + E.esc(r.no) + '</td><td>' + E.esc(r.company) + '</td><td class="num">' + E.date(r.date) + '</td>'
        + '<td>' + E.chip(r.status) + '</td><td class="num">' + E.money(tot) + '</td>'
        + '<td class="acts"><button class="rowico rowico--btn" title="طباعة" onclick="event.stopPropagation();ERP15.printDoc(\'invoice\',\'' + r.id + '\')">' + I.print + '</button>'
        + '<span class="rowico">' + I.heart + int_(r.likes || 0) + '</span>'
        + '<span class="rowico">' + I.comment + int_(r.comments || 0) + '</span></td></tr>';
    });
    h += '</tbody></table>';
    return h;
  }

  function bulkbar_() {
    var n = Object.keys(L.sel).filter(function (k) { return L.sel[k]; }).length;
    if (!n) return '';
    return '<div class="e15-bulk">تم تحديد ' + n + ' فاتورة'
      + '<button class="e15-btn sm" onclick="ERP15.bulkStatus(\'paid\')">تعيين كمدفوع</button>'
      + '<button class="e15-btn sm" onclick="ERP15.bulkStatus(\'unpaid\')">تعيين كغير مدفوع</button>'
      + '<button class="e15-btn sm" onclick="ERP15.bulkDelete()">حذف</button>'
      + '<button class="e15-btn sm" onclick="ERP15.clearSel()">إلغاء التحديد</button></div>';
  }

  function paint_() {
    var box = document.getElementById('e15Main');
    if (!box) return;
    var rows = rows_();
    box.innerHTML = bulkbar_() + table_() + pager_(rows.length ? 1 : 0, rows.length, S.invoices.length);
    var v = document.querySelector('.e15-numcard .val');
    if (v) v.innerHTML = E.money(S.invoices.reduce(function (s, r) { return s + E.total(r); }, 0));
    E.bars(document.getElementById('e15Chart'), monthly_(S.invoices));
  }

  E.listInvoices = function () {
    var box = document.getElementById('content') || document.getElementById('app');
    if (!box) return;
    if (!document.getElementById('content')) { if (window.navigate) { window.navigate('invoices'); return; } }
    box.innerHTML = '<div class="e15-page">'
      + head_({
        title: 'فاتورة مبيعات', badge: DEMO_TAG,
        actions: '<button class="e15-btn" onclick="ERP15.exportXlsx()">' + I.download + 'تصدير Excel</button>'
          + '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button>'
          + '<button class="e15-ib" onclick="ERP15.listInvoices()" title="تحديث">' + I.refresh + '</button>'
          + '<button class="e15-btn primary" onclick="ERP15.newInvoice()">' + I.plus + 'إضافة فاتورة مبيعات</button>'
      })
      + dash_({ label: 'إجمالي الفواتير الصادرة', value: E.money(0), chartTitle: 'الفواتير الصادرة — آخر ١٢ شهر' })
      + '<div class="e15-body">' + filters_(['مركز التكلفة', 'أنشأه'], L.q)
      + '<div class="e15-main" id="e15Main"></div></div></div>';
    paint_();
  };

  E.search = function (v) { L.q = v || ''; paint_(); };
  E.sort = function (k) { if (L.sort === k) L.dir = -L.dir; else { L.sort = k; L.dir = -1; } paint_(); };
  E.sel = function (id, on) { L.sel[id] = !!on; paint_(); };
  E.all = function (el) { rows_().forEach(function (r) { L.sel[r.id] = el.checked; }); paint_(); };
  E.clearSel = function () { L.sel = {}; paint_(); };
  E.bulkStatus = function (st) {
    Object.keys(L.sel).forEach(function (id) {
      if (!L.sel[id]) return;
      var r = S.invoices.filter(function (x) { return x.id === id; })[0];
      if (r) r.status = st;
    });
    saveS_(S); L.sel = {}; paint_();
    if (window.showToast_) try { showToast_('تم تحديث حالة الفواتير (محليًا)', 'success'); } catch (e) {}
  };
  E.bulkDelete = function () {
    S.invoices = S.invoices.filter(function (r) { return !L.sel[r.id]; });
    saveS_(S); L.sel = {}; paint_();
  };
  /* Excel export: real .xlsx, Arabic headers, real numbers, sane column widths */
  E.exportSheet = function (file, sheetName, headers, widths, rows) {
    if (!window.E15XLSX) { alert('محرّك Excel مش محمّل'); return 0; }
    return window.E15XLSX.download(file, [{ name: sheetName, cols: widths, rows: [headers].concat(rows) }]);
  };
  E.exportXlsx = function () {
    var rows = rows_();
    return E.exportSheet('sales-invoices', 'فواتير المبيعات',
      ['رقم الفاتورة', 'العميل', 'التاريخ', 'الحالة', 'الإجمالي', 'المدفوع', 'المتبقي'],
      [20, 30, 14, 14, 16, 16, 16],
      rows.map(function (r) {
        return [r.no, r.customer, E.date(r.date), (CHIP[r.status] || [r.status])[0],
                Math.round(E.total(r) * 100) / 100, Math.round((r.paid || 0) * 100) / 100,
                Math.round((E.total(r) - (r.paid || 0)) * 100) / 100];
      }));
  };
  E.exportCsv = function () { return E.exportXlsx(); };
  E.exportCustomers = function () {
    return E.exportSheet('customers', 'العملاء',
      ['العميل', 'رقم التليفون', 'الحالة', 'الرصيد', 'إجمالي المشتريات'],
      [30, 18, 14, 16, 18],
      S.customers.map(function (c) {
        return [c.name, c.phone, c.status === 'active' ? 'نشط' : (c.status === 'inactive' ? 'غير نشط' : c.status),
                Math.round(c.balance * 100) / 100, Math.round(c.total * 100) / 100];
      }));
  };
  E.saveFilter = function () { try { localStorage.setItem('erp15_filter_v1', JSON.stringify({ q: L.q })); } catch (e) {} };
  E.savedFilter = function () { try { var f = JSON.parse(localStorage.getItem('erp15_filter_v1') || '{}'); L.q = f.q || ''; E.listInvoices(); } catch (e) {} };

  /* ---------------- invoice form ---------------- */
  E.newInvoice = function () {
    var n = S.invoices.length + 1;
    var r = { id: 'n' + Date.now(), no: 'SINV-2026-' + ('000' + n).slice(-5), customer: '', company: 'شركة النيل للتجارة',
              date: new Date().toISOString().slice(0, 10), due: '', status: 'draft', items: [], notes: 0, likes: 0, comments: 0, createdBy: 'سيف' };
    S.invoices.unshift(r); saveS_(S);
    E.openInvoice(r.id);
  };

  var F = { id: null, tab: 'details' };

  E.openInvoice = function (id) {
    var r = S.invoices.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    F.id = id; F.tab = 'details';
    var box = document.getElementById('content');
    var tot = E.total(r);
    box.innerHTML = '<div class="e15-page">'
      + '<div class="e15-head">'
      + '<div class="e15-title">' + E.esc(r.customer || 'فاتورة جديدة') + ' ' + E.chip(r.status) + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn primary" onclick="ERP15.saveInvoice()">حفظ</button>'
      + '<button class="e15-btn" onclick="ERP15.voidInvoice()">إلغاء المستند</button>'
      + '<button class="e15-btn" onclick="ERP15.printInvoice()">طباعة</button>'
      + '<button class="e15-ib" onclick="ERP15.listInvoices()" title="رجوع">' + I.back + '</button>'
      + '</div></div>'
      + '<div class="e15-crumb"><span onclick="ERP15.listInvoices()">حسابات العملاء</span><span>/</span><span>' + E.esc(r.no) + '</span>' + DEMO_TAG + '</div>'
      + '<div class="e15-form">'
      + '<div class="e15-tabs">'
      + [['details', 'تفاصيل'], ['payments', 'المدفوعات'], ['contact', 'معلومات الاتصال والعنوان'], ['terms', 'الشروط'], ['more', 'المزيد من المعلومات']]
          .map(function (t) { return '<button class="e15-tab' + (F.tab === t[0] ? ' on' : '') + '" onclick="ERP15.tab(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('')
      + '</div>'
      + '<div class="e15-form-body"><aside class="e15-form-side">'
      + ['مركز التكلفة', 'المرفقات', 'بطاقات', 'مشاركة'].map(function (l) {
          return '<div class="e15-side-row"><span>' + l + '</span><span class="erp-plus">+</span></div>'; }).join('')
      + '<div class="e15-side-meta">♥ ' + int_(r.likes || 0) + ' · 💬 ' + int_(r.comments || 0)
      + '<br>آخر مرة تم تعديلها · الآن<br>أنشأه: ' + E.esc(r.createdBy || '—') + '</div>'
      + '</aside><div class="e15-form-main">' + pane_(r) + '</div></div></div></div>';
  };

  function field_(label, id, val, opts) {
    opts = opts || {};
    var req = opts.req ? '<span class="req">*</span>' : '';
    var input = opts.options
      ? '<select id="' + id + '">' + opts.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'
      : '<input id="' + id + '" type="' + (opts.type || 'text') + '" value="' + E.esc(val == null ? '' : val) + '"' + (opts.disabled ? ' disabled' : '') + '>';
    return '<div class="e15-field' + (opts.full ? ' full' : '') + '"><label>' + req + E.esc(label) + '</label>' + input + '</div>';
  }

  function pane_(r) {
    if (F.tab === 'payments') {
      return '<div class="e15-sec"><div class="e15-sec-h">المدفوعات</div>'
        + '<div class="e15-empty" style="padding:22px">مفيش مدفوعات مسجّلة على الفاتورة دي</div></div>';
    }
    if (F.tab === 'contact') {
      return '<div class="e15-sec"><div class="e15-sec-h">معلومات الاتصال والعنوان</div><div class="e15-grid">'
        + field_('العميل', 'f_customer', r.customer, { req: true, disabled: true })
        + field_('رقم التليفون', 'f_phone', '', {})
        + field_('العنوان', 'f_addr', '', { full: true }) + '</div></div>';
    }
    if (F.tab === 'terms') {
      return '<div class="e15-sec"><div class="e15-sec-h">الشروط</div><div class="e15-grid">'
        + field_('شروط الدفع', 'f_terms', '', { full: true }) + '</div></div>';
    }
    if (F.tab === 'more') {
      return '<div class="e15-sec"><div class="e15-sec-h">المزيد من المعلومات</div><div class="e15-grid">'
        + field_('ملاحظات', 'f_notes', '', { full: true }) + '</div></div>';
    }
    var items = (r.items || []).map(function (it, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + E.esc(it.n) + '</td>'
        + '<td class="num">' + int_(it.q) + '</td><td class="num">' + E.money(it.r) + '</td>'
        + '<td class="num">' + E.money((Number(it.q) || 0) * (Number(it.r) || 0)) + '</td></tr>';
    }).join('');
    var tot = E.total(r);
    return '<div class="e15-sec"><div class="e15-sec-h">معلومات أساسية</div><div class="e15-grid">'
      + field_('العميل', 'f_customer', r.customer, { req: true })
      + field_('شركة', 'f_company', r.company, { req: true })
      + field_('تاريخ الترحيل', 'f_date', E.date(r.date), { req: true })
      + field_('تاريخ استحقاق السداد', 'f_due', E.date(r.due), { req: true })
      + '</div></div>'
      + '<div class="e15-sec"><div class="e15-sec-h">المحاسبة</div><div class="e15-grid">'
      + field_('الحالة', 'f_status', r.status, { options: [['draft', 'مسودة'], ['unpaid', 'غير مدفوع'], ['paid', 'مدفوع'], ['overdue', 'متأخر']] })
      + '</div></div>'
      + '<div class="e15-sec"><div class="e15-sec-h">العملة وقائمة الأسعار</div><div class="e15-grid">'
      + field_('العملة', 'f_cur', 'EGP', { options: [['ج.م', 'جنيه مصري (ج.م)'], ['USD', 'دولار (USD)']] })
      + field_('قائمة الأسعار', 'f_pl', 'Standard Selling', { options: [['std', 'Standard Selling']] })
      + '</div></div>'
      + '<div class="e15-sec"><div class="e15-sec-h">الأصناف</div>'
      + '<table class="e15-tbl e15-items"><thead><tr><th class="ck">#</th><th>الصنف</th><th class="num">الكمية</th><th class="num">السعر</th><th class="num">الإجمالي</th></tr></thead><tbody>'
      + (items || '<tr><td colspan="5"><div class="e15-empty">مفيش أصناف</div></td></tr>') + '</tbody></table></div>'
      + '<div class="e15-sec"><div class="e15-sec-h">المجاميع</div><div class="e15-grid">'
      + '<div class="e15-field"><label>الإجمالي قبل الضريبة</label><input value="' + E.moneyPlain(tot) + '" disabled></div>'
      + '<div class="e15-field"><label>الإجمالي</label><input value="' + E.moneyPlain(tot) + '" disabled></div>'
      + '</div></div>';
  }

  E.tab = function (t) { F.tab = t; E.openInvoice(F.id); };

  E.saveInvoice = function () {
    var r = S.invoices.filter(function (x) { return x.id === F.id; })[0];
    if (!r) return;
    var g = function (id) { var el = document.getElementById(id); return el ? el.value : undefined; };
    if (g('f_customer') !== undefined) r.customer = g('f_customer');
    if (g('f_company') !== undefined) r.company = g('f_company');
    var toIso = function (v) { var m = String(v || '').match(/^(\d{2})-(\d{2})-(\d{4})$/); return m ? (m[3] + '-' + m[2] + '-' + m[1]) : v; };
    if (g('f_date') !== undefined) r.date = toIso(g('f_date'));
    if (g('f_due') !== undefined) r.due = toIso(g('f_due'));
    if (g('f_status') !== undefined) r.status = g('f_status');
    saveS_(S);
    if (window.showToast_) { try { showToast_('تم حفظ الفاتورة (محليًا)', 'success'); } catch (e) {} }
    E.listInvoices();
  };
  E.voidInvoice = function () {
    var r = S.invoices.filter(function (x) { return x.id === F.id; })[0];
    if (r) { r.status = 'draft'; saveS_(S); }
    E.listInvoices();
  };
  /* ---------------- A4 print documents (built by us) ---------------- */
  var DOC_TITLES = {
    invoice: 'فاتورة مبيعات', quotation: 'عرض سعر', order: 'أمر بيع',
    delivery: 'إذن تسليم', purchase: 'فاتورة مشتريات', journal: 'قيد يومية'
  };
  function numWords_(n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    if (!n) return 'صفر';
    var ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة',
      'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
    var tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
    var hund = ['', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
    function under1000(x) {
      var out = [], h = Math.floor(x / 100), r = x % 100;
      if (h) out.push(hund[h]);
      if (r) {
        if (r < 20) out.push(ones[r]);
        else { var t = Math.floor(r / 10), u = r % 10; out.push(u ? (ones[u] + ' و' + tens[t]) : tens[t]); }
      }
      return out.join(' و');
    }
    var parts = [];
    [[1000000000, 'مليار'], [1000000, 'مليون'], [1000, 'ألف']].forEach(function (g) {
      var c = Math.floor(n / g[0]);
      if (c) { parts.push(under1000(c) + ' ' + g[1]); n -= c * g[0]; }
    });
    if (n) parts.push(under1000(n));
    return parts.join(' و');
  }
  function amountWords_(v) {
    var n = Math.round(Number(v) || 0);
    return 'فقط ' + numWords_(n) + ' جنيهًا مصريًا لا غير';
  }
  function dmy_(d) {
    if (!d) return '—';
    var x = new Date(d); if (isNaN(x.getTime())) return String(d);
    var p = function (k) { return (k < 10 ? '0' : '') + k; };
    return '<span dir="ltr" class="dt">' + p(x.getDate()) + '-' + p(x.getMonth() + 1) + '-' + x.getFullYear() + '</span>';
  }
  function qrBox_() {
    return '<div class="mz-qr"><div class="mz-qr__box"><svg viewBox="0 0 29 29" aria-hidden="true">'
      + '<rect width="29" height="29" fill="#fff"/><g fill="#111827">'
      + '<rect x="1" y="1" width="7" height="7"/><rect x="2.5" y="2.5" width="4" height="4" fill="#fff"/>'
      + '<rect x="21" y="1" width="7" height="7"/><rect x="22.5" y="2.5" width="4" height="4" fill="#fff"/>'
      + '<rect x="1" y="21" width="7" height="7"/><rect x="2.5" y="22.5" width="4" height="4" fill="#fff"/>'
      + '<rect x="10" y="3" width="2" height="2"/><rect x="14" y="3" width="2" height="2"/><rect x="10" y="7" width="2" height="2"/>'
      + '<rect x="14" y="8" width="2" height="2"/><rect x="12" y="11" width="2" height="2"/><rect x="3" y="11" width="2" height="2"/>'
      + '<rect x="7" y="12" width="2" height="2"/><rect x="11" y="14" width="2" height="2"/><rect x="16" y="12" width="2" height="2"/>'
      + '<rect x="19" y="11" width="2" height="2"/><rect x="23" y="12" width="2" height="2"/><rect x="26" y="11" width="2" height="2"/>'
      + '<rect x="12" y="18" width="2" height="2"/><rect x="16" y="18" width="2" height="2"/><rect x="20" y="17" width="2" height="2"/>'
      + '<rect x="24" y="18" width="2" height="2"/><rect x="11" y="22" width="2" height="2"/><rect x="15" y="23" width="2" height="2"/>'
      + '<rect x="19" y="22" width="2" height="2"/><rect x="23" y="23" width="2" height="2"/><rect x="26" y="21" width="2" height="2"/>'
      + '</g></svg></div><span>كود الفاتورة الإلكترونية<br>يظهر هنا بعد الربط</span></div>';
  }

  /* ---------------- company identity (from settings, never hardcoded) ---------------- */
  E.CO = { name: '', nameEn: '', address: '', phone: '', tax: '', cr: '', logo: '', brand: '', printSize: '', loaded: false };

  E.companyName = function () {
    var nm = String(E.CO.name || '').trim();
    if (!nm || nm === 'الشركة') return E.CO.brand || '';
    return nm;
  };

  E.applyCompany = function () {
    var nm = E.companyName();
    var sub = E.CO.brand || '';
    var t = document.querySelector('.mz-side .brand .t');
    var s = document.querySelector('.mz-side .brand .s');
    if (t) t.textContent = nm || '—';
    if (s) s.textContent = sub || '';
    var lg = document.querySelector('.mz-side .brand .logo');
    if (lg) lg.textContent = (nm || '?').trim().charAt(0);
    if (nm) document.title = nm;
    var d = document.querySelector('.mz-hub p, #app .mz-hub p');
    if (d) d.textContent = (nm ? nm + ' — ' : '') + 'ملخص مالي وتشغيلي مباشر';
  };

  E.companyLoad = function (tries) {
    tries = tries || 0;
    var sb = mzSb_();
    if (!sb) { if (tries < 40) setTimeout(function () { E.companyLoad(tries + 1); }, 400); return; }
    var p1 = sb.from('companies').select('name,name_en,address,phone,tax_registration_number,commercial_register,logo_url,is_active').limit(1);
    var p2 = sb.from('settings').select('key,value').in('key', ['brandName', 'print_size']);
    Promise.all([p1, p2]).then(function (res) {
      var c = (res[0] && res[0].data && res[0].data[0]) || {};
      var st = {};
      ((res[1] && res[1].data) || []).forEach(function (r) { st[r.key] = r.value; });
      E.CO.name = String(c.name || '').trim();
      E.CO.nameEn = String(c.name_en || '').trim();
      E.CO.address = String(c.address || '').trim();
      E.CO.phone = String(c.phone || '').trim();
      E.CO.tax = String(c.tax_registration_number || '').trim();
      E.CO.cr = String(c.commercial_register || '').trim();
      E.CO.logo = String(c.logo_url || '').trim();
      E.CO.brand = String(st.brandName || '').trim();
      E.CO.printSize = String(st.print_size || '').trim();
      var gotName = !!E.CO.name;
      var gotBrand = !!E.CO.brand;
      if (gotName || gotBrand) {
        E.CO.loaded = true;
        E.applyCompany();
      } else if (tries < 40) {
        setTimeout(function () { E.companyLoad(tries + 1); }, 700);
      } else {
        E.CO.loaded = true;
        E.applyCompany();
      }
    }, function () {
      if (tries < 40) setTimeout(function () { E.companyLoad(tries + 1); }, 700);
      else { E.CO.loaded = true; E.applyCompany(); }
    });
    setTimeout(E.applyCompany, 800);
  };
  E.companyReload = function () { E.CO.loaded = false; E.companyLoad(0); };

  /* ---------------- print sizes ---------------- */
  E.PRINT_SIZES = {
    a4: { label: 'A4 طولي', cls: 'mz-print--a4' },
    a5: { label: 'A5', cls: 'mz-print--a5' },
    th80: { label: 'حراري 80 مم', cls: 'mz-print--th80' },
    th58: { label: 'حراري 58 مم', cls: 'mz-print--th58' }
  };
  E.printSize = function () {
    var v = E.CO.printSize || '';
    try { v = localStorage.getItem('mz_print_size') || v; } catch (e) {}
    return E.PRINT_SIZES[v] ? v : 'a4';
  };
  E.printSizeSet = function (v) {
    try { localStorage.setItem('mz_print_size', v); } catch (e) {}
    E.printAgain(v);
  };
  var MZ_PRT = { kind: 'invoice', id: null, override: null, size: 'a4' };
  E.printAgain = function (size) {
    MZ_PRT.size = size || MZ_PRT.size;
    E.printDoc(MZ_PRT.kind, MZ_PRT.id, true, MZ_PRT.override, MZ_PRT.size);
  };
  function printBar_(size) {
    return '<div class="mz-print__bar">'
      + '<div class="bar-sizes">' + Object.keys(E.PRINT_SIZES).map(function (k) {
        return '<button class="bar-chip' + (k === size ? ' on' : '') + '" onclick="ERP15.printSizeSet(\'' + k + '\')">' + E.PRINT_SIZES[k].label + '</button>';
      }).join('') + '</div>'
      + '<div class="bar-acts"><button class="bar-go" onclick="ERP15.printNow()">طباعة</button>'
      + '<button class="bar-x" onclick="ERP15.printClose()">إغلاق</button></div></div>';
  }
  E.printNow = function () {
    document.body.classList.add('mz-printing');
    setTimeout(function () { try { window.print(); } catch (e) {} document.body.classList.remove('mz-printing'); }, 80);
  };

  function thermalHTML_(r, kind, size) {
    var items = Array.isArray(r.items) ? r.items : [];
    var tot = Number(r.total || 0);
    if (!tot && items.length) {
      tot = items.reduce(function (a, it) { return a + Number(it.q || 0) * Number(it.r || 0); }, 0);
    }
    var paid = Number(r.paid || 0);
    var remain = Math.max(0, tot - paid);
    var nm = E.companyName();
    var lines = items.length ? items.map(function (it) {
      var q = Number(it.q || 0), pr = Number(it.r || 0);
      return '<div class="th-item"><div class="th-item__n">' + E.esc(it.n || it.name || it.code || '') + '</div>'
        + '<div class="th-item__l"><span>' + int_(q) + ' × ' + E.money(pr) + '</span><b>' + E.money(Math.round(q * pr * 100) / 100) + '</b></div></div>';
    }).join('') : '<div class="th-empty">لا توجد بنود</div>';
    return '<div class="mz-print__sheet mz-th ' + (size === 'th58' ? 'mz-th--58' : 'mz-th--80') + '">'
      + '<div class="th-co">' + E.esc(nm || '—') + '</div>'
      + '<div class="th-sub">' + E.esc(DOC_TITLES[kind] || DOC_TITLES.invoice) + '</div>'
      + '<div class="th-row"><span>رقم</span><b>' + E.esc(r.no || '—') + '</b></div>'
      + '<div class="th-row"><span>التاريخ</span><b>' + dmy_(r.date) + '</b></div>'
      + '<div class="th-row"><span>العميل</span><b>' + E.esc(r.customer || 'عميل نقدي') + '</b></div>'
      + '<div class="th-sep"></div>'
      + lines
      + '<div class="th-sep"></div>'
      + '<div class="th-tot"><span>الإجمالي</span><b>' + E.money(tot) + '</b></div>'
      + '<div class="th-row"><span>المدفوع</span><b>' + E.money(paid) + '</b></div>'
      + '<div class="th-row"><span>المتبقي</span><b>' + E.money(remain) + '</b></div>'
      + '<div class="th-qr">' + qrBox_().replace(/<span[^>]*>[\s\S]*?<\/span>/g, '') + '</div>'
      + '<div class="th-foot">' + E.esc(E.CO.phone ? 'هاتف: ' + E.CO.phone : '') + '</div>'
      + '</div>';
  }

  function printDocHTML(kind, id, override) {
    var S = E.store || {};
    var src = kind === 'purchase' ? (S.purchases || []) : kind === 'quotation' ? (S.quotes || [])
      : kind === 'order' ? (S.orders || []) : kind === 'delivery' ? (S.deliveries || []) : (S.invoices || []);
    var r = null;
    (src || []).forEach(function (x) { if (!r && String(x.id) === String(id)) r = x; });
    if (!r) (S.invoices || []).forEach(function (x) { if (!r && String(x.id) === String(id)) r = x; });
    r = r || {};
    if (override) { Object.keys(override).forEach(function (k) { if (override[k] != null) r[k] = override[k]; }); }
    var items = Array.isArray(r.items) ? r.items : [];
    var sub = items.reduce(function (a, it) { return a + (Number(it.q || 0) * Number(it.r || 0)); }, 0);
    var disc = Number(r.discount || 0);
    var net = Math.max(0, sub - disc);
    var vat = Math.round(net * 0.14 * 100) / 100;
    var tot = net + vat;
    if (override && override.total != null) { tot = Number(override.total) || 0; }
    var paid = Number(r.paid || (r.status === 'paid' ? tot : 0));
    var remain = Math.max(0, tot - paid);
    var title = DOC_TITLES[kind] || DOC_TITLES.invoice;
    var rows = items.length ? items.map(function (it, i) {
      var line = Number(it.q || 0) * Number(it.r || 0);
      return '<tr><td>' + (i + 1) + '</td><td>' + E.esc(it.code || ('IT-' + (1000 + i))) + '</td>'
        + '<td class="r">' + E.esc(it.n || it.name || '') + '</td><td>' + int_(it.q || 0) + '</td>'
        + '<td>' + E.esc(it.u || 'قطعة') + '</td><td>' + E.money(it.r || 0) + '</td><td>' + E.money(0) + '</td>'
        + '<td>' + E.money(Math.round(line * 0.14 * 100) / 100) + '</td><td>' + E.money(line) + '</td></tr>';
    }).join('') : '<tr><td colspan="9" class="mz-print-empty">لا توجد بنود على هذا المستند</td></tr>';

    return '<div class="mz-print__sheet">'
      + '<header class="mz-print__head"><div class="co">'
      + (E.CO.logo ? '<img class="co__logo co__logo--img" src="' + E.esc(E.CO.logo) + '" alt="">'
        : '<div class="co__logo co__logo--empty" title="مكان الشعار"></div>')
      + '<div class="co__info"><b>' + E.esc(E.companyName() || '—') + '</b>'
      + (E.CO.address ? '<span>' + E.esc(E.CO.address) + '</span>' : '')
      + (E.CO.phone ? '<span>هاتف: ' + E.esc(E.CO.phone) + '</span>' : '')
      + (E.CO.tax ? '<span>رقم التسجيل الضريبي: ' + E.esc(E.CO.tax) + '</span>' : '')
      + (E.CO.cr ? '<span>السجل التجاري: ' + E.esc(E.CO.cr) + '</span>' : '')
      + '</div></div>'
      + '<div class="doc"><h1>' + title + '</h1>'
      + '<div class="doc__row"><span>الرقم</span><b>' + E.esc(r.no || '—') + '</b></div>'
      + '<div class="doc__row"><span>تاريخ الإصدار</span><b>' + dmy_(r.date) + '</b></div>'
      + '<div class="doc__row"><span>تاريخ الاستحقاق</span><b>' + dmy_(r.due) + '</b></div></div></header>'
      + '<section class="mz-print__party"><h2>بيانات العميل</h2>'
      + '<div class="party__box"><b>' + E.esc(r.customer || 'عميل نقدي') + '</b>'
      + '<span>' + E.esc(r.address || '—') + '</span>'
      + '<span>هاتف: ' + E.esc(r.phone || '—') + '</span>'
      + '<span class="party__tax">الرقم الضريبي: ' + E.esc(r.taxNo || '—') + '</span></div></section>'
      + '<table class="mz-print__items"><thead><tr>'
      + '<th>م</th><th>كود الصنف</th><th>الوصف</th><th>الكمية</th><th>الوحدة</th>'
      + '<th>سعر الوحدة</th><th>الخصم</th><th>الضريبة</th><th>الإجمالي</th></tr></thead>'
      + '<tbody>' + rows + '</tbody></table>'
      + '<section class="mz-print__bottom"><div class="totals">'
      + '<div class="tr"><span>الإجمالي قبل الضريبة</span><b>' + E.money(sub) + '</b></div>'
      + '<div class="tr"><span>الخصم</span><b>' + E.money(disc) + '</b></div>'
      + '<div class="tr"><span>ضريبة القيمة المضافة (١٤٪)</span><b>' + E.money(vat) + '</b></div>'
      + '<div class="tr tr--due"><span>الإجمالي المستحق</span><b>' + E.money(tot) + '</b></div>'
      + '<div class="tr"><span>المدفوع</span><b>' + E.money(paid) + '</b></div>'
      + '<div class="tr"><span>المتبقي</span><b>' + E.money(remain) + '</b></div></div>'
      + qrBox_() + '</section>'
      + '<div class="mz-print__words">' + amountWords_(tot) + '</div>'
      + '<footer class="mz-print__foot"><div class="notes"><b>ملاحظات وشروط الدفع</b>'
      + '<span>' + E.esc(r.notesText || 'السداد خلال ٣٠ يومًا من تاريخ الإصدار. البضاعة المباعة لا تُرد بعد ١٤ يومًا.') + '</span></div>'
      + '<div class="meta"><span>صفحة ١ من ١</span><span>تاريخ الطباعة: ' + dmy_(new Date().toISOString().slice(0,10)) + '</span></div></footer>'
      + '</div>';
  }
  E.printDoc = function (kind, id, preview, override, size) {
    var host = document.getElementById('mzPrint');
    if (!host) { host = document.createElement('div'); host.id = 'mzPrint'; document.body.appendChild(host); }
    MZ_PRT.kind = kind || 'invoice'; MZ_PRT.id = id || null; MZ_PRT.override = override || null;
    MZ_PRT.size = E.PRINT_SIZES[size] ? size : E.printSize();
    var sz = MZ_PRT.size;
    var thermal = sz === 'th80' || sz === 'th58';
    var r = null;
    if (thermal) {
      var S = E.store || {};
      var src = kind === 'purchase' ? (S.purchases || []) : kind === 'quotation' ? (S.quotes || [])
        : kind === 'order' ? (S.orders || []) : kind === 'delivery' ? (S.deliveries || []) : (S.invoices || []);
      (src || []).forEach(function (x) { if (!r && String(x.id) === String(id)) r = x; });
      if (!r) (S.invoices || []).forEach(function (x) { if (!r && String(x.id) === String(id)) r = x; });
      r = r || {};
      if (override) { Object.keys(override).forEach(function (k) { if (override[k] != null) r[k] = override[k]; }); }
    }
    host.className = 'mz-print ' + E.PRINT_SIZES[sz].cls;
    host.innerHTML = printBar_(sz) + (thermal ? thermalHTML_(r, kind, sz) : printDocHTML(kind, id, override));
    document.body.classList.add('mz-printpreview');
    if (preview) return 'preview';
    E.printNow();
  };
  E.printPreview = function (kind, id) { E.printDoc(kind, id, true); };
  E.printClose = function () {
    document.body.classList.remove('mz-printpreview');
    var h = document.getElementById('mzPrint'); if (h) h.innerHTML = '';
  };
  E.printInvoice = function () { E.printDoc('invoice', (F && F.id) || null); };
  E.printTable = function (title) {
    var t = document.querySelector('#content table.e15-tbl') || document.querySelector('#app table.e15-tbl') || document.querySelector('table.e15-tbl') || document.querySelector('#content table');
    if (!t) { alert('مفيش جدول في الصفحة دي'); return; }
    var heads = [].map.call(t.querySelectorAll('thead th'), function (th) { return th.innerText.trim(); })
      .filter(function (x) { return x !== ''; });
    var rows = [].map.call(t.querySelectorAll('tbody tr'), function (tr) {
      return [].map.call(tr.children, function (td) { return td.innerText.trim(); });
    }).filter(function (r) { return r.join('').trim() !== ''; });
    var host = document.getElementById('mzPrint');
    if (!host) { host = document.createElement('div'); host.id = 'mzPrint'; document.body.appendChild(host); }
    host.className = 'mz-print mz-print--land';
    host.innerHTML = '<div class="mz-print__sheet">'
      + '<header class="mz-print__head"><div class="co"><div class="co__logo">' + E.esc((E.companyName() || '?').trim().charAt(0)) + '</div>'
      + '<div class="co__info"><b>' + E.esc(E.companyName() || '—') + '</b><span>تقرير مطبوع' + (E.CO.brand ? ' — ' + E.esc(E.CO.brand) : '') + '</span></div></div>'
      + '<div class="doc"><h1>' + E.esc(title || 'تقرير') + '</h1>'
      + '<div class="doc__row"><span>تاريخ الطباعة</span><b>' + dmy_(new Date().toISOString().slice(0, 10)) + '</b></div>'
      + '<div class="doc__row"><span>عدد السطور</span><b>' + rows.length + '</b></div></div></header>'
      + '<table class="mz-print__items mz-print__items--report"><thead><tr>'
      + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>'
      + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('')
      + '</tbody></table>'
      + '<footer class="mz-print__foot"><div class="notes"><b>' + E.esc(title || 'تقرير') + '</b></div>'
      + '<div class="meta"><span>صفحة ١ من ١</span><span>' + E.esc(E.companyName() || '') + '</span></div></footer>'
      + '</div>';
    document.body.classList.add('mz-printing');
    setTimeout(function () { try { window.print(); } catch (e) {} document.body.classList.remove('mz-printing'); }, 60);
  };


  /* ---------------- customers list ---------------- */
  E.listCustomers = function () {
    var box = document.getElementById('content');
    if (!box) return;
    var rows = S.customers;
    var body = '<table class="e15-tbl"><thead><tr><th class="ck"><input type="checkbox" class="e15-cb"></th>'
      + '<th>العميل</th><th>رقم التليفون</th><th>الحالة</th><th class="num">الرصيد</th><th class="num">إجمالي المشتريات</th><th class="acts"></th></tr></thead><tbody>'
      + rows.map(function (c) {
          return '<tr><td class="ck"><input type="checkbox" class="e15-cb"></td><td>' + E.esc(c.name) + '</td>'
            + '<td class="num">' + E.esc(c.phone) + '</td><td>' + E.chip(c.status) + '</td>'
            + '<td class="num">' + E.money(c.balance) + '</td><td class="num">' + E.money(c.total) + '</td>'
            + '<td class="acts"><span class="rowico">' + I.heart + '0</span><span class="rowico">' + I.comment + '0</span></td></tr>';
        }).join('') + '</tbody></table>';
    box.innerHTML = '<div class="e15-page">'
      + head_({ title: 'العميل', badge: DEMO_TAG,
        actions: '<button class="e15-btn" onclick="ERP15.exportCustomers()">' + I.download + 'تصدير Excel</button>'
          + '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button>'
          + '<button class="e15-ib" onclick="ERP15.listCustomers()">' + I.refresh + '</button>'
          + '<button class="e15-btn primary">' + I.plus + 'إضافة عميل</button>' })
      + dash_({ label: 'إجمالي أرصدة العملاء', value: E.money(rows.reduce(function (s, c) { return s + c.balance; }, 0)), chartTitle: 'أرصدة العملاء — آخر ١٢ شهر' })
      + '<div class="e15-body">' + filters_(['المنطقة', 'أنشأه'], '')
      + '<div class="e15-main">' + body + pager_(1, rows.length, rows.length) + '</div></div></div>';
    E.bars(document.getElementById('e15Chart'), MONTHS_AR.map(function (m) { return { l: m, v: 0 }; }));
  };


  /* ---------------- module workspace (reference: chart + number cards + shortcuts + sections) ---------------- */
  var WS = {
    accounting: {
      title: 'المحاسبة',
      cards: [
        ['إجمالي الفواتير الصادرة', function () { return S.invoices.reduce(function (s, r) { return s + E.total(r); }, 0); }],
        ['إجمالي القبض الوارد', function () { return S.invoices.filter(function (r) { return r.status === 'paid'; }).reduce(function (s, r) { return s + E.total(r); }, 0); }],
        ['إجمالي المدفوعات', function () { return 47000; }],
        ['إجمالي القيود اليومية', function () { return 349150; }]
      ],
      shortcuts: [['invoices', 'فاتورة مبيعات', 'receipt'], ['journal', 'قيد يومية', 'journal'], ['journalreport', 'دفتر اليومية', 'book'],
                  ['trialbalance', 'ميزان المراجعة', 'scale'], ['accounts', 'شجرة الحسابات', 'tree'], ['balancesheet', 'الميزانية العمومية', 'balance']],
      sections: [
        ['المحاسبة', [['accounts', 'شجرة الحسابات'], ['journal', 'قيد يومية'], ['periods', 'الفترات المحاسبية'], ['currencies', 'العملات']]],
        ['التقارير', [['trialbalance', 'ميزان المراجعة'], ['balancesheet', 'الميزانية العمومية'], ['incomestatement', 'قائمة الدخل'], ['aging', 'تقرير الأعمار']]]
      ]
    }
  };
  var SCI = {
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    book: '<path d="M4 5h8a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13h6a2 2 0 0 0 2-2z"/>',
    journal: '<path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    scale: '<path d="M12 4v16"/><path d="M6 8h12"/><path d="M6 8 3 15h6z"/><path d="M18 8l-3 7h6z"/>',
    tree: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/>',
    balance: '<path d="M4 20h16"/><path d="M6 20V10h12v10"/><path d="M9 10V7h6v3"/>',
    def: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8"/>'
  };
  E.workspace = function (modId) {
    var w = WS[modId];
    if (!w) return false;
    var box = document.getElementById('content');
    if (!box) return false;
    var cards = w.cards.map(function (c) {
      return '<div class="e15-card e15-numcard"><div class="lbl">' + E.esc(c[0]) + '</div><div class="val">' + E.money(c[1]()) + '</div></div>';
    }).join('');
    box.innerHTML = '<div class="e15-page">'
      + head_({ title: w.title, badge: DEMO_TAG, actions: '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button><button class="e15-ib" onclick="ERP15.workspace(\'' + modId + '\')" title="تحديث">' + I.refresh + '</button>' })
      + '<div class="e15-dash"><div class="e15-card e15-chartcard"><div class="ch-head"><div class="ch-title">الربح والخسارة</div>'
      + '<div class="ch-tools"><button class="e15-ib">' + I.dots + '</button></div></div><div class="e15-chartbox" id="e15Chart"></div></div></div>'
      + '<div class="e15-cards4">' + cards + '</div>'
      + '<div class="e15-block"><div class="e15-block-h">الاختصارات</div><div class="e15-sc">'
      + w.shortcuts.map(function (s) { return '<div class="e15-sc-i" onclick="navigate(\'' + s[0] + '\')"><span class="e15-sc-ico">' + svg_(SCI[s[2]] || SCI.def) + '</span>' + E.esc(s[1]) + '</div>'; }).join('')
      + '</div></div>'
      + '<div class="e15-secs">'
      + w.sections.map(function (sec) {
          return '<div class="e15-block"><div class="e15-block-h">' + E.esc(sec[0]) + '</div>'
            + sec[1].map(function (it) { return '<div class="e15-sec-link" onclick="navigate(\'' + it[0] + '\')">' + E.esc(it[1]) + '</div>'; }).join('')
            + '</div>';
        }).join('')
      + '</div></div>';
    E.bars(document.getElementById('e15Chart'), [
      { l: 'الإيرادات', v: 363000, c: '#e879a6' }, { l: 'نفقة', v: 47000, c: '#4c8bf5' }, { l: 'صافي الربح', v: 316000, c: '#7f9f3f' }
    ]);
    return true;
  };


  /* ---------------- ERPNext-style module sidebar ---------------- */
  var MODS = [['accounting', 'المحاسبة'], ['sales', 'المبيعات'], ['purchasing', 'المشتريات'], ['inventory', 'المخازن'],
    ['assets', 'الأصول الثابتة'], ['hr', 'الموارد البشرية'], ['reports', 'التقارير'], ['admin', 'الإدارة'], ['more', 'المزيد']];
  var MICO = {
    accounting: '<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h2M13 11h2M9 15h2M13 15h2"/>',
    sales: '<circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/><path d="M3 4h2l2.4 10h10L20 7H6"/>',
    purchasing: '<path d="M3 7h10v9H3z"/><path d="M13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    inventory: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    assets: '<path d="M3 9 12 4l9 5"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 20h18"/>',
    hr: '<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.6"/><path d="M17.5 19a5.5 5.5 0 0 0-3-4.9"/>',
    reports: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="10" width="3" height="7"/>',
    admin: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    more: '<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>'
  };
  var curWs = null;
  E.sidebar = function (modId) {
    var nav = document.getElementById('navList');
    if (!nav) return false;
    var label = '';
    for (var i = 0; i < MODS.length; i++) if (MODS[i][0] === modId) label = MODS[i][1];
    if (!label) return false;
    E._sbCache = E._sbCache || {};
    if (!E._sbCache[modId]) {
      var list = [].slice.call(nav.querySelectorAll('.nav-item')).map(function (el) {
        return { key: el.getAttribute('data-key'), html: el.innerHTML };
      });
      if (modId === 'sales') {
        list.push({ key: 'salesanalytics', html: '<span class="nav-icon">' + svg_('<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 15 4-4 3 2 5-6"/>') + '</span><span>تحليل المبيعات</span>' });
        list.push({ key: 'pricelists', html: '<span class="nav-icon">' + svg_('<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h10"/>') + '</span><span>قوائم الأسعار</span>' });
        list.push({ key: 'customerstatement', html: '<span class="nav-icon">' + svg_('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h3"/>') + '</span><span>كشف حساب عميل</span>' });
      }
      if (modId === 'purchasing') {
        list.push({ key: 'purchaseorders', html: '<span class="nav-icon">' + svg_('<path d="M4 6h11l4 4v8H4z"/><path d="M15 6v4h4"/><path d="M8 14h7"/>') + '</span><span>أوامر الشراء</span>' });
      }
      E._sbCache[modId] = list;
    }
    var screens = E._sbCache[modId];
    var subs = screens.map(function (s) {
      return '<div class="nav-item e15-sb-sub" data-key="' + s.key + '" onclick="navigate(\'' + s.key + '\')">' + s.html + '</div>';
    }).join('');
    nav.innerHTML = '<div class="e15-sb-head"><span>' + E.esc(label) + '</span>'
      + '<button title="القائمة">' + svg_('<path d="M4 7h16M4 12h16M4 17h16"/>') + '</button></div>'
      + '<div class="e15-sb-ws" onclick="navigate(\'desktop\')"><span>جمهور</span>' + svg_('<path d="m6 9 6 6 6-6"/>') + '</div>'
      + '<div class="nav-item e15-sb-home" onclick="navigate(\'desktop\')"><span class="nav-icon">' + svg_('<path d="m4 11 8-7 8 7"/><path d="M6 10v10h12V10"/>') + '</span><span>الصفحة الرئيسية</span></div>'
      + '<div class="e15-sb-sep"></div>'
      + subs;
    return true;
  };

  /* ---------------- Sales Analytics (ERPNext: المبيعات › تحليل المبيعات) ---------------- */
  var SA = { from: '', to: '', customer: '', period: 'شهريا', month: 'كل الشهور', value: 'فاتورة مبيعات', mode: 'الكل' };
  var EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var LINE_C = ['#e879a6', '#4c8bf5', '#7f9f3f'];
  E.lines = function (el, series, labels) {
    if (!el) return;
    var w = el.clientWidth || 900, h = 230, padR = 52, padB = 30, padT = 14, padL = 12;
    var max = 0;
    series.forEach(function (s) { s.v.forEach(function (v) { if (v > max) max = v; }); });
    var step = Math.pow(10, Math.floor(Math.log(max || 1) / Math.LN10));
    var nice = Math.ceil((max || 1) / (step * 3)) * step * 3;
    var iw = w - padR - padL, ih = h - padT - padB;
    var x = function (i) { return padL + (iw / Math.max(1, labels.length - 1)) * i; };
    var y = function (v) { return padT + ih - (ih * (v / nice)); };
    var out = ['<svg class="e15-line" viewBox="0 0 ' + w + ' ' + h + '">'];
    for (var g = 0; g <= 3; g++) {
      var gy = padT + ih * (g / 3), gv = nice * (3 - g) / 3;
      out.push('<line class="grid" x1="' + padL + '" x2="' + (w - padR) + '" y1="' + gy + '" y2="' + gy + '"/>');
      out.push('<text class="axis" x="' + (w - padR + 6) + '" y="' + (gy + 3) + '">' + int_(Math.round(gv)) + ' ج</text>');
    }
    labels.forEach(function (l, i) {
      out.push('<text class="axis x" x="' + x(i).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle">' + E.esc(l) + '</text>');
    });
    series.forEach(function (s, si) {
      var d = s.v.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
      out.push('<path d="' + d + '" fill="none" stroke="' + LINE_C[si % 3] + '" stroke-width="1.6"/>');
      s.v.forEach(function (v, i) {
        out.push('<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="1.8" fill="' + LINE_C[si % 3] + '"/>');
      });
    });
    out.push('</svg>');
    el.innerHTML = out.join('');
  };
  function saData_() {
    var rows = (S.invoices || []).filter(function (r) {
      var d = r.date || '';
      if (SA.from && d < SA.from) return false;
      if (SA.to && d > SA.to) return false;
      return true;
    });
    var names = [];
    rows.forEach(function (r) { if (r.customer && names.indexOf(r.customer) < 0) names.push(r.customer); });
    (S.customers || []).forEach(function (c) { if (names.indexOf(c.name) < 0 && names.length < 3) names.push(c.name); });
    if (SA.customer && SA.customer !== 'الكل') names = names.filter(function (n) { return n === SA.customer; });
    var series = names.slice(0, 3).map(function (n) {
      var v = EN_MONTHS.map(function (_, mi) {
        return rows.filter(function (r) { return r.customer === n; }).reduce(function (s, r) {
          var d = new Date(r.date); return s + ((!isNaN(d) && d.getMonth() === mi) ? E.total(r) : 0);
        }, 0);
      });
      return { name: n, v: v };
    });
    return { names: names.slice(0, 3), series: series };
  }
  E.salesAnalytics = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var d = saData_();
    var labels = EN_MONTHS.map(function (m) { return m + ' 2026'; });
    var custOpts = ['الكل'].concat((S.customers || []).map(function (c) { return c.name; })).map(function (n) {
      return '<option' + (n === (SA.customer || 'الكل') ? ' selected' : '') + '>' + E.esc(n) + '</option>';
    }).join('');
    var sel = function (opts, cur, onch) {
      return '<select class="e15-pill" onchange="' + onch + '">' + opts.map(function (o) {
        return '<option' + (o === cur ? ' selected' : '') + '>' + E.esc(o) + '</option>';
      }).join('') + '</select>';
    };
    var tblHead = '<tr><th class="idx"></th><th class="ck"><input type="checkbox" class="e15-cb"></th><th>العميل</th><th>اسم العميل</th>'
      + labels.map(function (l) { return '<th class="num">' + l + '</th>'; }).join('') + '</tr>';
    var tblBody = d.series.map(function (s, i) {
      return '<tr><td class="idx">' + (i + 1) + '</td><td class="ck"><input type="checkbox" class="e15-cb"></td>'
        + '<td>' + E.esc(s.name) + '</td><td>' + E.esc(s.name) + '</td>'
        + s.v.map(function (v) { return '<td class="num"><span dir="ltr" class="e15-ltr">' + v.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + '</span></td>'; }).join('')
        + '</tr>';
    }).join('');
    var tot = labels.map(function (_, i) { return d.series.reduce(function (s, x) { return s + x.v[i]; }, 0); });
    var tblFoot = '<tr class="tot"><td class="idx"></td><td class="ck"></td><td colspan="2">الإجمالي غير مفلتر</td>'
      + tot.map(function (v) { return '<td class="num"><span dir="ltr" class="e15-ltr">' + v.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + '</span></td>'; }).join('')
      + '</tr>';
    var legend = d.series.map(function (s, i) {
      return '<span class="e15-lg"><i style="background:' + LINE_C[i % 3] + '"></i>' + E.esc(s.name.length > 16 ? s.name.slice(0, 15) + '…' : s.name) + '</span>';
    }).join('');
    box.innerHTML = '<div class="e15-page e15-sa">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'sales\')">المبيعات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">تحليل المبيعات</div>'
      + '<div class="e15-head-actions"><button class="e15-ib">' + I.dots + '</button>'
      + '<button class="e15-ib" onclick="ERP15.salesAnalytics()">' + I.refresh + '</button>'
      + '<button class="e15-btn" onclick="ERP15.saMenu(event)">' + I.filter + 'الإجراءات ' + I.chevron + '</button></div></div>'
      + '<div class="e15-sa-filters">'
      + '<span class="e15-sa-f"><label>العميل</label><select class="e15-pill" onchange="ERP15.saSet(\'customer\',this.value)">' + custOpts + '</select></span>'
      + '<span class="e15-sa-f"><label>الفترة</label>' + sel(['كل الشهور'].concat(MONTHS_AR), SA.month, "ERP15.saSet('month',this.value)") + '</span>'
      + '<span class="e15-sa-f"><label>القيمة</label>' + sel(['فاتورة مبيعات', 'أمر بيع'], SA.value, "ERP15.saSet('value',this.value)") + '</span>'
      + '<span class="e15-sa-f"><label>الكل</label>' + sel(['الكل', 'المحدد'], SA.mode, "ERP15.saSet('mode',this.value)") + '</span>'
      + '<span class="e15-sa-f"><label>شهريا</label>' + sel(['شهريا', 'يوميا', 'أسبوعيا'], SA.period, "ERP15.saSet('period',this.value)") + '</span>'
      + '<input class="e15-pill" id="saFrom" value="' + (SA.from ? E.date(SA.from) : '01-01-2026') + '" onchange="ERP15.saSet(\'from\',this.value)">'
      + '<input class="e15-pill" id="saTo" value="' + (SA.to ? E.date(SA.to) : '31-12-2026') + '" onchange="ERP15.saSet(\'to\',this.value)">'
      + '<label class="e15-sa-chk"><input type="checkbox" class="e15-cb"> عرض القيمة الإجمالية من الشركات التابعة</label>'
      + '</div>'
      + '<div class="e15-card e15-sa-chart"><div id="saChart" class="e15-chartbox"></div><div class="e15-legend">' + legend + '</div></div>'
      + '<div class="e15-sa-tblwrap"><table class="e15-tbl e15-sa-tbl"><thead>' + tblHead + '</thead><tbody>' + tblBody + '</tbody><tfoot>' + tblFoot + '</tfoot></table></div>'
      + '<div class="e15-sa-foot"><span>المقارنة ، استخدم &gt; 10 ، 5 &lt; للنطاقات. استخدم 5:10 (القيم من 5 و 10)</span>'
      + '<span>وقت التنفيذ: 0.039932 ثانية</span></div>'
      + '</div>';
    E.lines(document.getElementById('saChart'), d.series, labels);
    return true;
  };
  E.saSet = function (k, v) {
    if (k === 'from' || k === 'to') {
      var m = String(v).match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
      if (!m) return;
      v = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    }
    SA[k] = v;
    E.salesAnalytics();
  };
  E.saMenu = function (ev) {
    if (ev) ev.stopPropagation();
    var old = document.querySelector('.e15-menu'); if (old) old.remove();
    var b = (ev && ev.currentTarget) ? ev.currentTarget.getBoundingClientRect() : { left: 60, bottom: 90 };
    var m = document.createElement('div');
    m.className = 'e15-menu';
    m.style.cssText = 'position:fixed;top:' + (b.bottom + 4) + 'px;left:' + Math.max(8, b.left) + 'px;z-index:300;';
    m.innerHTML = '<div onclick="ERP15.saExport()">تصدير Excel</div><div onclick="window.print()">طباعة</div><div onclick="ERP15.salesAnalytics()">تحديث</div>';
    document.body.appendChild(m);
    setTimeout(function () { document.addEventListener('click', function h() { m.remove(); document.removeEventListener('click', h); }); }, 0);
  };
  E.saExport = function () {
    var d = saData_();
    var labels = EN_MONTHS.map(function (m) { return m + ' 2026'; });
    return E.exportSheet('sales-analytics', 'تحليل المبيعات',
      ['العميل'].concat(labels), [28].concat(labels.map(function () { return 14; })),
      d.series.map(function (s) { return [s.name].concat(s.v.map(function (v) { return Math.round(v * 1000) / 1000; })); }));
  };

  /* ---------------- POS (ERPNext v15: نقطة البيع) ---------------- */
  var POS = { cart: {}, q: '', gq: '', cust: '', showCust: false };
  var PROD = [
    { n: 'هاتف ذكي', e: 'Smartphone', p: 1000, ic: 'phone' },
    { n: 'كتاب', e: 'Book', p: 500, ic: 'book' },
    { n: 'لابتوب', e: 'Laptop', p: 800, ic: 'laptop' },
    { n: 'تي شيرت', e: 'T-shirt', p: 800, ic: 'shirt' },
    { n: 'حقيبة ظهر', e: 'Backpack', p: 500, ic: 'bag' },
    { n: 'تلفزيون', e: 'Television', p: 900, ic: 'tv' },
    { n: 'مج سيراميك', e: 'Coffee Mug', p: 890, ic: 'mug' },
    { n: 'حذاء رياضي', e: 'Sneakers', p: 100, ic: 'shoe' },
    { n: 'كاميرا', e: 'Camera', p: 900, ic: 'camera' },
    { n: 'سماعات', e: 'Headphones', p: 300, ic: 'head' },
    { n: 'ساعة', e: 'Watch', p: 750, ic: 'watch' },
    { n: 'شاحن', e: 'Charger', p: 150, ic: 'charger' }
  ];
  var PIC = {
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    book: '<path d="M4 5h8a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13h6a2 2 0 0 0 2-2z"/>',
    laptop: '<rect x="4" y="5" width="16" height="10" rx="1.5"/><path d="M2 19h20"/>',
    shirt: '<path d="M8 4 5 6 3 10l3 2v8h12v-8l3-2-2-4-3-2-4 3z"/>',
    bag: '<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 21h6M12 17v4"/>',
    mug: '<path d="M5 7h11v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M16 9h2a2 2 0 0 1 0 4h-2"/>',
    shoe: '<path d="M3 16h18v3H3z"/><path d="M3 16c0-3 2-4 4-6l4 3 5-2 5 4v1z"/>',
    camera: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.4"/><path d="M8 7l1.5-2h5L16 7"/>',
    head: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    watch: '<circle cx="12" cy="12" r="5"/><path d="M12 9v3l2 1M9 4h6M9 20h6"/>',
    charger: '<path d="M8 3v5M16 3v5"/><rect x="6" y="8" width="12" height="6" rx="2"/><path d="M12 14v6"/>'
  };
  function posCount_() { var n = 0; Object.keys(POS.cart).forEach(function (k) { n += POS.cart[k]; }); return n; }
  function posTotal_() { var t = 0; Object.keys(POS.cart).forEach(function (k) { t += POS.cart[k] * (PROD[k] ? PROD[k].p : 0); }); return t; }
  E.posAdd = function (i) {
    POS.cart[i] = (POS.cart[i] || 0) + 1;
    E.posPaintCart();
  };
  E.posRemove = function (i) {
    if (!POS.cart[i]) return;
    POS.cart[i] -= 1;
    if (POS.cart[i] <= 0) delete POS.cart[i];
    E.posPaintCart();
  };
  E.posPaintCart = function () {
    var box = document.getElementById('posCart');
    if (!box) return;
    var keys = Object.keys(POS.cart);
    if (!keys.length) {
      box.innerHTML = '<div class="e15-pos-empty">لا توجد عناصر في سلة التسوق</div>';
    } else {
      box.innerHTML = keys.map(function (k) {
        var p = PROD[k];
        return '<div class="e15-pos-line"><button class="e15-pos-minus" onclick="ERP15.posRemove(' + k + ')">−</button>'
          + '<span class="q">' + POS.cart[k] + '</span>'
          + '<button class="e15-pos-plus" onclick="ERP15.posAdd(' + k + ')">+</button>'
          + '<span class="nm">' + E.esc(p.n) + '</span>'
          + '<span class="pr">' + E.money(p.p * POS.cart[k]) + '</span></div>';
      }).join('');
    }
    var qty = posCount_(), tot = posTotal_();
    var q = document.getElementById('posQty'), s = document.getElementById('posSub'), g = document.getElementById('posTot'), pay = document.getElementById('posPay');
    if (q) q.innerHTML = int_(qty);
    if (s) s.innerHTML = E.money(tot);
    if (g) g.innerHTML = E.money(tot);
    if (pay) { pay.disabled = !keys.length; pay.classList.toggle('on', !!keys.length); }
    var badges = document.querySelectorAll('.e15-pos-card');
    Array.prototype.forEach.call(badges, function (c) {
      var i = +c.getAttribute('data-i');
      var b = c.querySelector('.e15-pos-badge');
      if (b) { b.textContent = POS.cart[i] || 0; b.style.display = POS.cart[i] ? '' : 'none'; }
      else if (POS.cart[i]) {
        var sp = document.createElement('span');
        sp.className = 'e15-pos-badge';
        sp.textContent = POS.cart[i];
        c.appendChild(sp);
      }
      c.classList.toggle('in', !!POS.cart[i]);
    });
  };
  E.posFilter = function (v) { POS.q = v || ''; E.posPaintGrid(); };
  E.posFilterG = function (v) { POS.gq = v || ''; E.posPaintGrid(); };
  E.posPaintGrid = function () {
    var box = document.getElementById('posGrid');
    if (!box) return;
    var q = (POS.q || '').trim().toLowerCase();
    var g = (POS.gq || '').trim().toLowerCase();
    var list = PROD.map(function (p, i) { return { p: p, i: i }; }).filter(function (o) {
      var hay = (o.p.n + ' ' + o.p.e).toLowerCase();
      if (q && hay.indexOf(q) < 0) return false;
      if (g && hay.indexOf(g) < 0) return false;
      return true;
    });
    box.innerHTML = list.map(function (o) {
      var p = o.p;
      return '<div class="e15-pos-card' + (POS.cart[o.i] ? ' in' : '') + '" data-i="' + o.i + '" onclick="ERP15.posAdd(' + o.i + ')">'
        + (POS.cart[o.i] ? '<span class="e15-pos-badge">' + POS.cart[o.i] + '</span>' : '')
        + '<div class="e15-pos-img">' + svg_(PIC[p.ic] || PIC.book) + '</div>'
        + '<div class="e15-pos-name">' + E.esc(p.n) + '</div>'
        + '<div class="e15-pos-price">' + E.money(p.p) + '</div></div>';
    }).join('') || '<div class="e15-pos-empty">لا توجد عناصر مطابقة</div>';
  };
  E.posPay = function () {
    if (!posCount_()) return;
    var t = posTotal_();
    var box = document.getElementById('content');
    var ov = document.createElement('div');
    ov.className = 'e15-pos-ov';
    ov.innerHTML = '<div class="e15-pos-dlg"><div class="h">دفع</div>'
      + '<div class="r"><span>المجموع الإجمالي</span><b>' + E.money(t) + '</b></div>'
      + '<div class="r"><span>طريقة الدفع</span><b>نقدي</b></div>'
      + '<div class="f"><button class="e15-btn" onclick="this.closest(\'.e15-pos-ov\').remove()">إلغاء</button>'
      + '<button class="e15-btn primary" onclick="ERP15.posDone(this)">تأكيد الدفع</button></div></div>';
    box.appendChild(ov);
  };
  E.posDone = function (btn) {
    var ov = btn.closest('.e15-pos-ov');
    var n = posCount_(), t = posTotal_();
    POS.cart = {};
    if (ov) ov.remove();
    E.posPaintCart(); E.posPaintGrid();
    var toast = document.createElement('div');
    toast.className = 'e15-toast';
    toast.textContent = 'تم الدفع — ' + n + ' عنصر بإجمالي ' + E.moneyPlain(t) + ' (وضع تجريبي، لم يُسجَّل في القاعدة)';
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 4200);
  };
  E.pos = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var custs = (S.customers || []).slice(0, 5);
    box.innerHTML = '<div class="e15-page e15-pos-page">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'sales\')">المبيعات</a><span>›</span></div>'
      + '<div class="e15-pos-head"><div class="e15-title">نقطة البيع <span class="e15-pos-chip">نقطة البيع - محل</span>' + DEMO_TAG + '</div>'
      + '<div class="e15-pos-tools"><button class="e15-ib">' + I.dots + '</button>'
      + '<button class="e15-pos-full" onclick="ERP15.posFull(this)">Full Screen</button></div></div>'
      + '<div class="e15-pos-wrap">'
      + '<div class="e15-pos-items"><div class="e15-pos-ihead"><span>جميع العناصر</span></div>'
      + '<div class="e15-pos-filters">'
      + '<input class="e15-pos-in" placeholder="حدد مجموعة العناصر" oninput="ERP15.posFilterG(this.value)">'
      + '<input class="e15-pos-in" placeholder="ابحث باستخدام رمز المنتج أو الرقم التسلسلي" oninput="ERP15.posFilter(this.value)">'
      + '</div><div class="e15-pos-grid" id="posGrid"></div></div>'
      + '<div class="e15-pos-side">'
      + '<div class="e15-pos-cust"><input class="e15-pos-in" placeholder="البحث عن طريق اسم العميل ، الهاتف ، البريد الإلكتروني." oninput="ERP15.posCust(this.value)">'
      + '<div class="e15-pos-cust-list" id="posCustList">' + custs.map(function (c) {
          return '<div class="e15-pos-cust-i" onclick="ERP15.posPick(\'' + E.esc(c.name).replace(/'/g, "\\'") + '\')"><b>' + E.esc(c.name) + '</b>'
            + '<span>' + E.esc(c.name) + '، ' + E.esc(c.group || 'Demo Customer Group') + '</span></div>';
        }).join('') + '</div>'
      + '<div class="e15-pos-links"><span onclick="ERP15.posNoop()">المرشحات المطبقة على</span>'
      + '<span onclick="ERP15.posNewCust()">+ إنشاء عميل جديد</span>'
      + '<span onclick="ERP15.posNoop()">البحث المتقدم</span></div></div>'
      + '<div class="e15-pos-cart" id="posCart"></div>'
      + '<div class="e15-pos-totals">'
      + '<div class="r"><span>الكمية الإجمالية</span><b id="posQty">0</b></div>'
      + '<div class="r"><span>صافي المبلغ</span><b id="posSub">0.00</b></div>'
      + '<div class="r big"><span>المجموع الإجمالي</span><b id="posTot">0.00</b></div>'
      + '<button class="e15-pos-pay" id="posPay" onclick="ERP15.posPay()" disabled>دفع</button>'
      + '</div></div></div></div>';
    E.posPaintGrid(); E.posPaintCart();
    return true;
  };
  E.posCust = function (v) {
    var q = (v || '').trim().toLowerCase();
    var list = (S.customers || []).filter(function (c) { return !q || (c.name + ' ' + (c.phone || '')).toLowerCase().indexOf(q) >= 0; }).slice(0, 5);
    var el = document.getElementById('posCustList');
    if (el) el.innerHTML = list.map(function (c) {
      return '<div class="e15-pos-cust-i" onclick="ERP15.posPick(\'' + E.esc(c.name).replace(/'/g, "\\'") + '\')"><b>' + E.esc(c.name) + '</b>'
        + '<span>' + E.esc(c.name) + '، ' + E.esc(c.group || 'Demo Customer Group') + '</span></div>';
    }).join('') || '<div class="e15-pos-empty sm">لا يوجد عملاء مطابقون</div>';
  };
  E.posPick = function (name) { POS.cust = name; E.posPay(); };
  E.posNewCust = function () { E.posPay(); };
  E.posNoop = function () {};
  E.posFull = function (btn) {
    try {
      if (!document.fullscreenElement) { document.documentElement.requestFullscreen(); btn.textContent = 'Exit Full Screen'; }
      else { document.exitFullscreen(); btn.textContent = 'Full Screen'; }
    } catch (e) {}
  };

  /* ---------------- Sales Orders (ERPNext v15: أوامر البيع) ---------------- */
  var SO = { q: '', status: 'الكل', sort: 'date', dir: -1, sel: {}, page: 1, per: 10 };
  function soSeed_() {
    if (S.orders && S.orders.length) return S.orders;
    var custs = (S.customers || []).map(function (c) { return c.name; });
    if (!custs.length) custs = ['شركة النيل للتجارة', 'Grant Plastics Ltd', 'West View Software Ltd'];
    var st = ['مسودة', 'مؤكد', 'قيد التسليم', 'تم التسليم', 'ملغي'];
    S.orders = [];
    for (var i = 1; i <= 9; i++) {
      S.orders.push({
        id: 'so' + i,
        no: 'SO-2026-' + ('000' + i).slice(-5),
        customer: custs[i % custs.length],
        date: '2026-05-' + ('0' + ((i * 3) % 28 + 1)).slice(-2),
        delivery: '2026-06-' + ('0' + ((i * 5) % 28 + 1)).slice(-2),
        status: st[i % st.length],
        total: [228600, 15130, 67000, 32000, 20000, 125000, 43500, 9800, 76000][i - 1],
        done: [100, 60, 0, 100, 40, 0, 80, 100, 20][i - 1]
      });
    }
    saveS_(S);
    return S.orders;
  }
  var SO_CHIP = {
    'مسودة': ['#eef0f2', '#4b5563'], 'مؤكد': ['#e8f0fe', '#2563a8'], 'قيد التسليم': ['#fff4e0', '#a8620a'],
    'تم التسليم': ['#e7f6ec', '#1f7a3f'], 'ملغي': ['#fdecec', '#b3261e']
  };
  function soChip_(s) {
    var c = SO_CHIP[s] || ['#eef0f2', '#4b5563'];
    return '<span class="e15-so-chip" style="background:' + c[0] + ';color:' + c[1] + '">' + E.esc(s) + '</span>';
  }
  function soRows_() {
    var rows = soSeed_().slice();
    if (SO.q) {
      var q = SO.q.toLowerCase();
      rows = rows.filter(function (r) { return (r.no + ' ' + r.customer).toLowerCase().indexOf(q) >= 0; });
    }
    if (SO.status !== 'الكل') rows = rows.filter(function (r) { return r.status === SO.status; });
    rows.sort(function (a, b) {
      var k = SO.sort, x = a[k], y = b[k];
      if (typeof x === 'number') return (x - y) * SO.dir;
      return String(x).localeCompare(String(y)) * SO.dir;
    });
    return rows;
  }
  E.soSet = function (k, v) { SO[k] = v; SO.page = 1; E.orders(); };
  E.soSort = function (k) { if (SO.sort === k) SO.dir = -SO.dir; else { SO.sort = k; SO.dir = 1; } E.orders(); };
  E.soSel = function (id) { SO.sel[id] = !SO.sel[id]; E.orders(); };
  E.soSelAll = function (on) { soRows_().forEach(function (r) { SO.sel[r.id] = !!on; }); E.orders(); };
  E.soBulk = function (what) {
    var ids = Object.keys(SO.sel).filter(function (k) { return SO.sel[k]; });
    if (!ids.length) return;
    if (what === 'delete') S.orders = soSeed_().filter(function (r) { return ids.indexOf(r.id) < 0; });
    if (what === 'cancel') soSeed_().forEach(function (r) { if (ids.indexOf(r.id) >= 0) r.status = 'ملغي'; });
    if (what === 'confirm') soSeed_().forEach(function (r) { if (ids.indexOf(r.id) >= 0) r.status = 'مؤكد'; });
    SO.sel = {}; saveS_(S); E.orders();
  };
  E.soExport = function () {
    var rows = soRows_();
    return E.exportSheet('sales-orders', 'أوامر البيع',
      ['الرقم', 'العميل', 'التاريخ', 'تاريخ التسليم', 'الحالة', 'المبلغ', 'نسبة التنفيذ'],
      [18, 30, 14, 16, 14, 16, 14],
      rows.map(function (r) {
        return [r.no, r.customer, E.date(r.date), E.date(r.delivery), r.status,
                Math.round(r.total * 100) / 100, r.done / 100];
      }));
  };
  E.soOpen = function (id) {
    var r = soSeed_().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var d = document.createElement('div');
    d.className = 'e15-drawer-bg';
    d.innerHTML = '<div class="e15-drawer"><div class="dh"><span>أمر بيع ' + E.esc(r.no) + '</span>'
      + '<button class="e15-ib" onclick="this.closest(\'.e15-drawer-bg\').remove()">×</button></div>'
      + '<div class="db">'
      + '<div class="row"><span>العميل</span><b>' + E.esc(r.customer) + '</b></div>'
      + '<div class="row"><span>التاريخ</span><b>' + E.date(r.date) + '</b></div>'
      + '<div class="row"><span>تاريخ التسليم</span><b>' + E.date(r.delivery) + '</b></div>'
      + '<div class="row"><span>الحالة</span><b>' + soChip_(r.status) + '</b></div>'
      + '<div class="row"><span>المبلغ</span><b>' + E.money(r.total) + '</b></div>'
      + '<div class="row"><span>نسبة التنفيذ</span><b>' + r.done + '%</b></div>'
      + '<div class="bar"><i style="width:' + r.done + '%"></i></div>'
      + '</div><div class="df"><button class="e15-btn" onclick="this.closest(\'.e15-drawer-bg\').remove()">إغلاق</button>'
      + '<button class="e15-btn primary" onclick="ERP15.soToast()">إنشاء فاتورة</button></div></div>';
    document.getElementById('content').appendChild(d);
  };
  E.soToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'التحويل لفاتورة مبيعات جاهز في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3800);
  };
  E.orders = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var all = soSeed_(), rows = soRows_();
    var pages = Math.max(1, Math.ceil(rows.length / SO.per));
    var page = Math.min(SO.page, pages);
    var view = rows.slice((page - 1) * SO.per, page * SO.per);
    var sum = function (f) { return all.filter(f).reduce(function (s, r) { return s + r.total; }, 0); };
    var kpi = [
      ['إجمالي الأوامر', E.money(sum(function () { return true; })), all.length + ' أمر'],
      ['قيد التسليم', E.money(sum(function (r) { return r.status === 'قيد التسليم'; })), all.filter(function (r) { return r.status === 'قيد التسليم'; }).length + ' أمر'],
      ['تم التسليم', E.money(sum(function (r) { return r.status === 'تم التسليم'; })), all.filter(function (r) { return r.status === 'تم التسليم'; }).length + ' أمر'],
      ['مسودة', E.money(sum(function (r) { return r.status === 'مسودة'; })), all.filter(function (r) { return r.status === 'مسودة'; }).length + ' أمر']
    ];
    var selCount = Object.keys(SO.sel).filter(function (k) { return SO.sel[k]; }).length;
    var th = function (k, label, cls) {
      var arrow = SO.sort === k ? (SO.dir > 0 ? ' ↑' : ' ↓') : '';
      return '<th class="' + (cls || '') + '" onclick="ERP15.soSort(\'' + k + '\')">' + label + arrow + '</th>';
    };
    box.innerHTML = '<div class="e15-page e15-so">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'sales\')">المبيعات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">أوامر البيع ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.soExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button>'
      + '<button class="e15-ib" onclick="ERP15.orders()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.soToast()">' + I.plus + 'إضافة أمر بيع</button>'
      + '</div></div>'
      + '<div class="e15-so-kpis">' + kpi.map(function (k) {
          return '<div class="e15-so-kpi"><div class="l">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="s">' + k[2] + '</div></div>';
        }).join('') + '</div>'
      + '<div class="e15-so-bar">'
      + '<div class="chips">' + ['الكل', 'مسودة', 'مؤكد', 'قيد التسليم', 'تم التسليم', 'ملغي'].map(function (s) {
          return '<span class="e15-so-tab' + (SO.status === s ? ' on' : '') + '" onclick="ERP15.soSet(\'status\',\'' + s + '\')">' + s + '</span>';
        }).join('') + '</div>'
      + '<div class="right"><input class="e15-pos-in" placeholder="بحث برقم الأمر أو العميل" value="' + E.esc(SO.q) + '" oninput="ERP15.soSet(\'q\',this.value)"></div>'
      + '</div>'
      + (selCount ? '<div class="e15-bulk"><span>' + selCount + ' محدد</span>'
          + '<button class="e15-btn" onclick="ERP15.soBulk(\'confirm\')">تأكيد</button>'
          + '<button class="e15-btn" onclick="ERP15.soBulk(\'cancel\')">إلغاء</button>'
          + '<button class="e15-btn danger" onclick="ERP15.soBulk(\'delete\')">حذف</button></div>' : '')
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-so-tbl"><thead><tr>'
      + '<th class="ck"><input type="checkbox" class="e15-cb" onclick="ERP15.soSelAll(this.checked)"></th>'
      + th('no', 'الرقم') + th('customer', 'العميل') + th('date', 'التاريخ') + th('delivery', 'تاريخ التسليم')
      + th('status', 'الحالة') + th('total', 'المبلغ', 'num') + th('done', 'نسبة التنفيذ', 'num') + '<th class="acts"></th>'
      + '</tr></thead><tbody>'
      + view.map(function (r) {
          return '<tr>'
            + '<td class="ck"><input type="checkbox" class="e15-cb"' + (SO.sel[r.id] ? ' checked' : '') + ' onclick="event.stopPropagation();ERP15.soSel(\'' + r.id + '\')"></td>'
            + '<td><a class="lnk" onclick="ERP15.soOpen(\'' + r.id + '\')">' + E.esc(r.no) + '</a></td>'
            + '<td>' + E.esc(r.customer) + '</td><td>' + E.date(r.date) + '</td><td>' + E.date(r.delivery) + '</td>'
            + '<td>' + soChip_(r.status) + '</td><td class="num">' + E.money(r.total) + '</td>'
            + '<td class="num"><div class="e15-prog"><i style="width:' + r.done + '%"></i></div><span class="pc">' + r.done + '%</span></td>'
            + '<td class="acts"><span class="rowico" title="فتح" onclick="ERP15.soOpen(\'' + r.id + '\')">' + I.doc + '</span></td>'
            + '</tr>';
        }).join('')
      + '</tbody></table></div>'
      + '<div class="e15-so-foot"><span>' + rows.length + ' من ' + all.length + ' أمر</span>'
      + '<span class="pager"><button ' + (page <= 1 ? 'disabled' : '') + ' onclick="ERP15.soSet(\'page\',' + (page - 1) + ')">›</button>'
      + '<b>' + page + '</b><button ' + (page >= pages ? 'disabled' : '') + ' onclick="ERP15.soSet(\'page\',' + (page + 1) + ')">‹</button></span></div>'
      + '</div>';
    return true;
  };

  /* ---------------- Quotations (ERPNext v15: عروض الأسعار) ---------------- */
  var QT = { q: '', status: 'الكل', page: 1, per: 12, sel: {} };
  function qtSeed_() {
    if (S.quotes && S.quotes.length) return S.quotes;
    var custs = (S.customers || []).map(function (c) { return c.name; });
    if (!custs.length) custs = ['شركة النيل للتجارة', 'Grant Plastics Ltd'];
    var st = ['مسودة', 'مفتوح', 'أمر بيع', 'ملغي'];
    S.quotes = [];
    for (var i = 1; i <= 7; i++) {
      S.quotes.push({
        id: 'q' + i,
        no: 'QTN-2026-' + ('000' + i).slice(-5),
        customer: custs[i % custs.length],
        date: '2026-06-' + ('0' + ((i * 4) % 27 + 1)).slice(-2),
        valid: '2026-07-' + ('0' + ((i * 3) % 27 + 1)).slice(-2),
        status: st[i % st.length],
        total: [45000, 12500, 98000, 3200, 64000, 15600, 8700][i - 1],
        conv: [0, 0, 100, 0, 0, 0, 0][i - 1]
      });
    }
    saveS_(S);
    return S.quotes;
  }
  var QT_CHIP = { 'مسودة': ['#eef0f2', '#4b5563'], 'مفتوح': ['#e8f0fe', '#2563a8'], 'أمر بيع': ['#e7f6ec', '#1f7a3f'], 'ملغي': ['#fdecec', '#b3261e'] };
  function qtChip_(s) {
    var c = QT_CHIP[s] || ['#eef0f2', '#4b5563'];
    return '<span class="e15-so-chip" style="background:' + c[0] + ';color:' + c[1] + '">' + E.esc(s) + '</span>';
  }
  function daysLeft_(d) {
    var x = new Date(d + 'T00:00:00'), n = new Date('2026-06-15T00:00:00');
    return Math.round((x - n) / 86400000);
  }
  function qtRows_() {
    var rows = qtSeed_().slice();
    if (QT.q) {
      var q = QT.q.toLowerCase();
      rows = rows.filter(function (r) { return (r.no + ' ' + r.customer).toLowerCase().indexOf(q) >= 0; });
    }
    if (QT.status !== 'الكل') rows = rows.filter(function (r) { return r.status === QT.status; });
    return rows;
  }
  E.qtSet = function (k, v) { QT[k] = v; QT.page = 1; E.quotations(); };
  E.qtSel = function (id) { QT.sel[id] = !QT.sel[id]; E.quotations(); };
  E.qtSelAll = function (on) { qtRows_().forEach(function (r) { QT.sel[r.id] = !!on; }); E.quotations(); };
  E.qtBulk = function (what) {
    var ids = Object.keys(QT.sel).filter(function (k) { return QT.sel[k]; });
    if (!ids.length) return;
    if (what === 'delete') S.quotes = qtSeed_().filter(function (r) { return ids.indexOf(r.id) < 0; });
    if (what === 'cancel') qtSeed_().forEach(function (r) { if (ids.indexOf(r.id) >= 0) r.status = 'ملغي'; });
    QT.sel = {}; saveS_(S); E.quotations();
  };
  E.qtExport = function () {
    var rows = qtRows_();
    return E.exportSheet('quotations', 'عروض الأسعار',
      ['الرقم', 'العميل', 'التاريخ', 'صالح حتى', 'الحالة', 'المبلغ', 'نسبة التحويل'],
      [18, 30, 14, 14, 14, 16, 14],
      rows.map(function (r) {
        return [r.no, r.customer, E.date(r.date), E.date(r.valid), r.status,
                Math.round(r.total * 100) / 100, r.conv / 100];
      }));
  };
  E.qtConvert = function (id) {
    var r = qtSeed_().filter(function (x) { return x.id === id; })[0];
    if (!r || r.status === 'أمر بيع') return;
    r.status = 'أمر بيع'; r.conv = 100; saveS_(S);
    E.quotations();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تم تحويل ' + r.no + ' إلى أمر بيع (وضع تجريبي).';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  };
  E.quotations = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var all = qtSeed_(), rows = qtRows_();
    var pages = Math.max(1, Math.ceil(rows.length / QT.per));
    var page = Math.min(QT.page, pages);
    var view = rows.slice((page - 1) * QT.per, page * QT.per);
    var selCount = Object.keys(QT.sel).filter(function (k) { return QT.sel[k]; }).length;
    var open = all.filter(function (r) { return r.status === 'مفتوح'; });
    var soon = open.filter(function (r) { var d = daysLeft_(r.valid); return d >= 0 && d <= 10; });
    var conv = all.filter(function (r) { return r.status === 'أمر بيع'; }).length;
    box.innerHTML = '<div class="e15-page e15-qt">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'sales\')">المبيعات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">عروض الأسعار ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.qtExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button>'
      + '<button class="e15-ib" onclick="ERP15.quotations()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.qtToast()">' + I.plus + 'إضافة عرض سعر</button>'
      + '</div></div>'
      + '<div class="e15-qt-strip">'
      + '<span class="e15-qt-pill">' + all.length + ' عرض</span>'
      + '<span class="e15-qt-pill warn">' + soon.length + ' قرب ينتهي</span>'
      + '<span class="e15-qt-pill ok">' + conv + ' اتحوّل لأمر بيع</span>'
      + '<span class="e15-qt-hint">العروض المفتوحة الصالحة خلال ١٠ أيام</span>'
      + '</div>'
      + '<div class="e15-so-bar">'
      + '<div class="chips">' + ['الكل', 'مسودة', 'مفتوح', 'أمر بيع', 'ملغي'].map(function (s) {
          return '<span class="e15-so-tab' + (QT.status === s ? ' on' : '') + '" onclick="ERP15.qtSet(\'status\',\'' + s + '\')">' + s + '</span>';
        }).join('') + '</div>'
      + '<div class="right"><input class="e15-pos-in" placeholder="بحث برقم العرض أو العميل" value="' + E.esc(QT.q) + '" oninput="ERP15.qtSet(\'q\',this.value)"></div>'
      + '</div>'
      + (selCount ? '<div class="e15-bulk"><span>' + selCount + ' محدد</span>'
          + '<button class="e15-btn" onclick="ERP15.qtBulk(\'cancel\')">إلغاء</button>'
          + '<button class="e15-btn danger" onclick="ERP15.qtBulk(\'delete\')">حذف</button></div>' : '')
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-so-tbl"><thead><tr>'
      + '<th class="ck"><input type="checkbox" class="e15-cb" onclick="ERP15.qtSelAll(this.checked)"></th>'
      + '<th>الرقم</th><th>العميل</th><th>التاريخ</th><th>صالح حتى</th><th>الحالة</th>'
      + '<th class="num">المبلغ</th><th class="num">التحويل</th><th class="acts"></th>'
      + '</tr></thead><tbody>'
      + view.map(function (r) {
          var dl = daysLeft_(r.valid);
          var validTxt = E.date(r.valid) + (r.status === 'مفتوح' ? '<span class="e15-qt-days' + (dl <= 10 ? ' warn' : '') + '">' + (dl >= 0 ? 'باقي ' + dl + ' يوم' : 'منتهي') + '</span>' : '');
          return '<tr>'
            + '<td class="ck"><input type="checkbox" class="e15-cb"' + (QT.sel[r.id] ? ' checked' : '') + ' onclick="event.stopPropagation();ERP15.qtSel(\'' + r.id + '\')"></td>'
            + '<td><a class="lnk">' + E.esc(r.no) + '</a></td><td>' + E.esc(r.customer) + '</td>'
            + '<td>' + E.date(r.date) + '</td><td>' + validTxt + '</td><td>' + qtChip_(r.status) + '</td>'
            + '<td class="num">' + E.money(r.total) + '</td>'
            + '<td class="num"><div class="e15-prog"><i style="width:' + r.conv + '%"></i></div><span class="pc">' + r.conv + '%</span></td>'
            + '<td class="acts">' + (r.status === 'أمر بيع' ? '' : '<span class="rowico" title="تحويل لأمر بيع" onclick="ERP15.qtConvert(\'' + r.id + '\')">' + I.doc + '</span>') + '</td>'
            + '</tr>';
        }).join('')
      + '</tbody></table></div>'
      + '<div class="e15-so-foot"><span>' + rows.length + ' من ' + all.length + ' عرض</span>'
      + '<span class="pager"><button ' + (page <= 1 ? 'disabled' : '') + ' onclick="ERP15.qtSet(\'page\',' + (page - 1) + ')">›</button>'
      + '<b>' + page + '</b><button ' + (page >= pages ? 'disabled' : '') + ' onclick="ERP15.qtSet(\'page\',' + (page + 1) + ')">‹</button></span></div>'
      + '</div>';
    return true;
  };
  E.qtToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إنشاء عرض سعر جديد جاهز في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  };

  /* ---------------- hooks ---------------- */
  function hook(name, fn) {
    var orig = window[name];
    window[name] = function () {
      try { fn(); } catch (e) { if (window.console) console.error('[erp15]', e); if (orig) return orig.apply(this, arguments); }
    };
  }
  var origOpenModule = window.exOpenModule_;
  if (typeof origOpenModule === 'function') {
    window.exOpenModule_ = function (id) {
      var r = origOpenModule.apply(this, arguments);
      try {
        if (id && WS[id]) {
          curWs = id;
          document.body.classList.remove('ex-noside');
          document.body.classList.add('e15-ws');
          E.workspace(id);
          E.sidebar(id);
        } else {
          curWs = null;
          document.body.classList.remove('e15-ws');
        }
      } catch (e) {}
      return r;
    };
  }
  var origSidebar = window.renderSidebar;
  if (typeof origSidebar === 'function') {
    window.renderSidebar = function () {
      var r = origSidebar.apply(this, arguments);
      try { if (curWs) E.sidebar(curWs); } catch (e) {}
      return r;
    };
  }

  var origNavFn = window.navigate;
  if (typeof origNavFn === 'function') {
    window.navigate = function (key) {
      try {
        if (key === 'quotations') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'quotations'); }); } catch (e) {}
          return E.quotations();
        }
        if (key === 'orders') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'orders'); }); } catch (e) {}
          return E.orders();
        }
        if (key === 'pos') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'pos'); }); } catch (e) {}
          return E.pos();
        }
        if (key === 'journal') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'journal'); }); } catch (e) {}
          return E.journal();
        }
        if (key === 'capital') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'capital'); }); } catch (e) {}
          return E.capital();
        }
        if (key === 'otherrevenue') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'otherrevenue'); }); } catch (e) {}
          return E.otherrevenue();
        }
        if (key === 'advancesloans') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'advancesloans'); }); } catch (e) {}
          return E.advancesloans();
        }
        if (key === 'checks') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'checks'); }); } catch (e) {}
          return E.checks();
        }
        if (key === 'currencies') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'currencies'); }); } catch (e) {}
          return E.currencies();
        }
        if (key === 'costcenters') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'costcenters'); }); } catch (e) {}
          return E.costcenters();
        }
        if (key === 'pettycash') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'pettycash'); }); } catch (e) {}
          return E.pettyCash();
        }
        if (key === 'openingbalances') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'openingbalances'); }); } catch (e) {}
          return E.openingBalances();
        }
        if (key === 'periods') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'periods'); }); } catch (e) {}
          return E.periods();
        }
        if (key === 'treasury') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'treasury'); }); } catch (e) {}
          return E.treasury();
        }
        if (key === 'accounts') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'accounts'); }); } catch (e) {}
          return E.accounts();
        }
        if (key === 'trialbalance') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'trialbalance'); }); } catch (e) {}
          return E.trialbalance();
        }
        if (key === 'balancesheet') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'balancesheet'); }); } catch (e) {}
          return E.balancesheet();
        }
        if (key === 'inventory') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'inventory'); }); } catch (e) {}
          return E.stockBalance();
        }
        if (key === 'warehouses') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'warehouses'); }); } catch (e) {}
          return E.warehouses();
        }
        if (key === 'recyclebin') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'recyclebin'); }); } catch (e) {}
          return E.recycleBin();
        }
        if (key === 'purchaserequests') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'purchaserequests'); }); } catch (e) {}
          return E.purchaseRequests();
        }
        if (key === 'expenses') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'expenses'); }); } catch (e) {}
          return E.expenses();
        }
        if (key === 'purchaseorders') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'purchaseorders'); }); } catch (e) {}
          return E.purchaseOrders();
        }
        if (key === 'pricelists' || key === 'priceLists' || key === 'pricelist') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'pricelists'); }); } catch (e) {}
          return E.priceLists();
        }
        if (key === 'customerstatement') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'customerstatement'); }); } catch (e) {}
          return E.customerStatement();
        }
        if (key === 'salesanalytics') {
          document.body.classList.remove('ex-noside');
          if (curWs) E.sidebar(curWs);
          try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-key') === 'salesanalytics'); }); } catch (e) {}
          return E.salesAnalytics();
        }
      } catch (e) {}
      var r = origNavFn.apply(this, arguments);
      try { if (curWs) E.sidebar(curWs); } catch (e) {}
      return r;
    };
  }
  hook('renderInvoicesPage', function () { E.listInvoices(); });
  hook('renderCustomersPage', function () { E.listCustomers(); });

  window.addEventListener('resize', function () {
    var el = document.getElementById('e15Chart');
    if (el) E.bars(el, monthly_(S.invoices));
  });

  /* ---------------- Price Lists (ERPNext v15: قوائم الأسعار) ---------------- */
  var PL = { active: 0 };
  function plSeed_() {
    if (S.priceLists && S.priceLists.length) {
      S.priceLists.forEach(function (l) { if (l.cur === 'EGP') l.cur = 'ج.م'; });
      return S.priceLists;
    }
    var base = (typeof PROD !== 'undefined' ? PROD : []).map(function (p) { return { n: p.n, p: p.p }; });
    S.priceLists = [
      { name: 'قائمة أسعار البيع القياسية', cur: 'ج.م', kind: 'بيع', items: base.map(function (x) { return { n: x.n, p: x.p }; }) },
      { name: 'قائمة أسعار التجزئة', cur: 'ج.م', kind: 'بيع', items: base.map(function (x) { return { n: x.n, p: Math.round(x.p * 1.15) }; }) },
      { name: 'أسعار الجملة', cur: 'ج.م', kind: 'بيع', items: base.map(function (x) { return { n: x.n, p: Math.round(x.p * 0.85) }; }) },
      { name: 'أسعار الشراء', cur: 'ج.م', kind: 'شراء', items: base.map(function (x) { return { n: x.n, p: Math.round(x.p * 0.7) }; }) }
    ];
    saveS_(S);
    return S.priceLists;
  }
  E.plPick = function (i) { PL.active = i; E.priceLists(); };
  E.plSetPrice = function (row, val) {
    var lists = plSeed_();
    var v = Number(String(val).replace(/[^\d.]/g, ''));
    lists[PL.active].items[row].p = isFinite(v) ? v : 0;
    saveS_(S);
  };
  E.plExport = function () {
    var lists = plSeed_(), l = lists[PL.active];
    return E.exportSheet('price-list', l.name.slice(0, 31),
      ['الصنف', 'السعر', 'العملة'],
      [30, 16, 10],
      l.items.map(function (it) { return [it.n, Math.round(it.p * 100) / 100, l.cur]; }));
  };
  E.priceLists = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var lists = plSeed_();
    if (PL.active >= lists.length) PL.active = 0;
    var l = lists[PL.active];
    box.innerHTML = '<div class="e15-page e15-pl">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'sales\')">المبيعات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">قوائم الأسعار ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.plExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.priceLists()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.plToast()">' + I.plus + 'إضافة قائمة أسعار</button>'
      + '</div></div>'
      + '<div class="e15-pl-wrap">'
      + '<div class="e15-pl-main"><div class="e15-pl-mhead"><span>' + E.esc(l.name) + '</span>'
      + '<span class="e15-pl-meta">' + E.esc(l.kind) + ' · ' + E.esc(l.cur) + ' · ' + l.items.length + ' صنف</span></div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-pl-tbl"><thead><tr>'
      + '<th>الصنف</th><th class="num">السعر</th><th class="num">العملة</th></tr></thead><tbody>'
      + l.items.map(function (it, i) {
          return '<tr><td>' + E.esc(it.n) + '</td>'
            + '<td class="num"><input class="e15-pl-in" dir="ltr" value="' + it.p + '" onchange="ERP15.plSetPrice(' + i + ',this.value)"></td>'
            + '<td class="num">' + E.esc(l.cur) + '</td></tr>';
        }).join('')
      + '</tbody></table></div></div>'
      + '<div class="e15-pl-side">'
      + '<div class="e15-pl-shead">القوائم</div>'
      + lists.map(function (x, i) {
          return '<div class="e15-pl-item' + (i === PL.active ? ' on' : '') + '" onclick="ERP15.plPick(' + i + ')">'
            + '<b>' + E.esc(x.name) + '</b><span>' + E.esc(x.kind) + ' · ' + x.items.length + ' صنف</span></div>';
        }).join('')
      + '</div></div></div>';
    return true;
  };
  E.plToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إضافة قائمة أسعار جاهزة في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  };

  /* ---------------- Customer Statement (ERPNext v15: كشف حساب عميل) ---------------- */
  var CS = { cust: '', from: '2026-01-01', to: '2026-12-31' };
  function csRows_(name) {
    var invs = (S.invoices || []).filter(function (r) { return !name || r.customer === name; });
    var out = invs.map(function (r) {
      return { d: r.date, doc: r.no, desc: 'فاتورة مبيعات', debit: E.total(r), credit: r.status === 'paid' ? E.total(r) : 0 };
    });
    out.sort(function (a, b) { return String(a.d).localeCompare(String(b.d)); });
    var run = 0;
    out.forEach(function (r) { run += r.debit - r.credit; r.bal = run; });
    return out;
  }
  E.csSet = function (k, v) {
    if (k === 'from' || k === 'to') {
      var m = String(v).match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
      if (!m) return;
      v = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    }
    CS[k] = v; E.customerStatement();
  };
  E.csExport = function () {
    var rows = csRows_(CS.cust);
    return E.exportSheet('customer-statement', 'كشف حساب',
      ['التاريخ', 'المستند', 'الوصف', 'مدين', 'دائن', 'الرصيد'],
      [14, 20, 24, 16, 16, 16],
      rows.map(function (r) { return [E.date(r.d), r.doc, r.desc, Math.round(r.debit * 100) / 100, Math.round(r.credit * 100) / 100, Math.round(r.bal * 100) / 100]; }));
  };
  E.customerStatement = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var custs = (S.customers || []).map(function (c) { return c.name; });
    if (!custs.length) custs = ['شركة النيل للتجارة'];
    if (!CS.cust) CS.cust = custs[0];
    var rows = csRows_(CS.cust);
    var debit = rows.reduce(function (s, r) { return s + r.debit; }, 0);
    var credit = rows.reduce(function (s, r) { return s + r.credit; }, 0);
    var opts = custs.map(function (n) { return '<option' + (n === CS.cust ? ' selected' : '') + '>' + E.esc(n) + '</option>'; }).join('');
    box.innerHTML = '<div class="e15-page e15-cs">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'sales\')">المبيعات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">كشف حساب عميل ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.csExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-btn" onclick="window.print()">طباعة</button>'
      + '<button class="e15-ib" onclick="ERP15.customerStatement()">' + I.refresh + '</button>'
      + '</div></div>'
      + '<div class="e15-cs-head"><div class="e15-cs-party"><div class="n">' + E.esc(CS.cust) + '</div>'
      + '<div class="s">كشف حساب من ' + E.date(CS.from) + ' إلى ' + E.date(CS.to) + '</div></div>'
      + '<div class="e15-cs-tot"><div class="r"><span>إجمالي مدين</span><b>' + E.money(debit) + '</b></div>'
      + '<div class="r"><span>إجمالي دائن</span><b>' + E.money(credit) + '</b></div>'
      + '<div class="r big"><span>الرصيد</span><b>' + E.money(debit - credit) + '</b></div></div></div>'
      + '<div class="e15-sa-filters">'
      + '<span class="e15-sa-f"><label>العميل</label><select class="e15-pill" onchange="ERP15.csSet(\'cust\',this.value)">' + opts + '</select></span>'
      + '<input class="e15-pill" value="' + E.date(CS.from) + '" onchange="ERP15.csSet(\'from\',this.value)">'
      + '<input class="e15-pill" value="' + E.date(CS.to) + '" onchange="ERP15.csSet(\'to\',this.value)">'
      + '</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-cs-tbl"><thead><tr>'
      + '<th>التاريخ</th><th>المستند</th><th>الوصف</th><th class="num">مدين</th><th class="num">دائن</th><th class="num">الرصيد</th>'
      + '</tr></thead><tbody>'
      + (rows.length ? rows.map(function (r) {
          return '<tr><td>' + E.date(r.d) + '</td><td>' + E.esc(r.doc) + '</td><td>' + E.esc(r.desc) + '</td>'
            + '<td class="num">' + (r.debit ? E.money(r.debit) : '') + '</td>'
            + '<td class="num">' + (r.credit ? E.money(r.credit) : '') + '</td>'
            + '<td class="num">' + E.money(r.bal) + '</td></tr>';
        }).join('') : '<tr><td colspan="6" class="e15-cs-empty">لا توجد حركات في الفترة المحددة</td></tr>')
      + '</tbody><tfoot><tr><td colspan="3">الإجمالي</td><td class="num">' + E.money(debit) + '</td>'
      + '<td class="num">' + E.money(credit) + '</td><td class="num">' + E.money(debit - credit) + '</td></tr></tfoot></table></div>'
      + '</div>';
    return true;
  };

  /* ---------------- Purchase Orders (ERPNext v15: أمر شراء) ---------------- */
  var PO = { q: '', sup: '', tab: 'all', page: 1 };
  function poSeed_() {
    if (S.purchaseOrders && S.purchaseOrders.length) return S.purchaseOrders;
    var sups = ['مؤسسة الرياض للتوريدات', 'شركة الدلتا للإلكترونيات', 'الشرق للأثاث المكتبي', 'مصنع النور للبلاستيك'];
    var rows = [
      ['PO-2026-0001', 0, '2026-01-08', '2026-01-20', 'received', 128400, 100],
      ['PO-2026-0002', 1, '2026-01-19', '2026-02-02', 'partial', 76400, 60],
      ['PO-2026-0003', 2, '2026-02-03', '2026-02-17', 'received', 45200, 100],
      ['PO-2026-0004', 1, '2026-02-21', '2026-03-06', 'ordered', 213800, 0],
      ['PO-2026-0005', 3, '2026-03-02', '2026-03-16', 'ordered', 34750, 0],
      ['PO-2026-0006', 0, '2026-03-11', '2026-03-25', 'draft', 58900, 0],
      ['PO-2026-0007', 2, '2026-03-18', '2026-04-01', 'cancelled', 19200, 0]
    ];
    S.purchaseOrders = rows.map(function (r, i) {
      return { id: 'po' + (i + 1), no: r[0], sup: sups[r[1]], date: r[2], due: r[3], status: r[4], total: r[5], recv: r[6], items: 4 + (i % 5) };
    });
    saveS_(S);
    return S.purchaseOrders;
  }
  var POF = {
    all: ['الكل', function () { return true; }],
    draft: ['مسودة', function (r) { return r.status === 'draft'; }],
    ordered: ['مؤكد', function (r) { return r.status === 'ordered'; }],
    partial: ['استلام جزئي', function (r) { return r.status === 'partial'; }],
    received: ['تم الاستلام', function (r) { return r.status === 'received'; }],
    cancelled: ['ملغي', function (r) { return r.status === 'cancelled'; }]
  };
  var PO_LBL = { draft: 'مسودة', ordered: 'مؤكد', partial: 'استلام جزئي', received: 'تم الاستلام', cancelled: 'ملغي' };
  function poRows_() {
    var f = POF[PO.tab] || POF.all;
    return poSeed_().filter(function (r) {
      if (!f[1](r)) return false;
      if (PO.sup && r.sup !== PO.sup) return false;
      if (PO.q) {
        var q = PO.q.toLowerCase();
        if (String(r.no).toLowerCase().indexOf(q) < 0 && String(r.sup).toLowerCase().indexOf(q) < 0) return false;
      }
      return true;
    });
  }
  E.poSet = function (k, v) { PO[k] = v; PO.page = 1; E.purchaseOrders(); };
  E.poReceive = function (id) {
    var r = poSeed_().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    r.recv = 100; r.status = 'received'; saveS_(S); E.purchaseOrders();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تم تسجيل استلام ' + r.no + ' بالكامل (وضع تجريبي).';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };
  E.poExport = function () {
    return E.exportSheet('purchase-orders', 'أوامر الشراء',
      ['الرقم', 'المورد', 'تاريخ الأمر', 'تاريخ التسليم المتوقع', 'الحالة', 'الإجمالي', 'نسبة الاستلام'],
      [18, 28, 14, 18, 14, 16, 14],
      poRows_().map(function (r) {
        return [r.no, r.sup, E.date(r.date), E.date(r.due), PO_LBL[r.status] || r.status, Math.round(r.total * 100) / 100, r.recv + '%'];
      }));
  };
  E.purchaseOrders = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var all = poSeed_(), rows = poRows_();
    var open = all.filter(function (r) { return r.status === 'ordered' || r.status === 'partial'; });
    var openVal = open.reduce(function (s, r) { return s + r.total; }, 0);
    var late = open.filter(function (r) { return r.due < '2026-03-10'; }).length;
    var sups = [];
    all.forEach(function (r) { if (sups.indexOf(r.sup) < 0) sups.push(r.sup); });
    var supOpts = '<option value="">كل الموردين</option>' + sups.map(function (s) {
      return '<option' + (s === PO.sup ? ' selected' : '') + '>' + E.esc(s) + '</option>';
    }).join('');
    var tabs = Object.keys(POF).map(function (k) {
      var n = poSeed_().filter(POF[k][1]).length;
      return '<button class="e15-po-tab' + (PO.tab === k ? ' on' : '') + '" onclick="ERP15.poSet(\'tab\',\'' + k + '\')">'
        + POF[k][0] + '<span>' + n + '</span></button>';
    }).join('');
    box.innerHTML = '<div class="e15-page e15-po">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'purchasing\')">المشتريات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">أوامر الشراء ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.poExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.purchaseOrders()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.poToast()">' + I.plus + 'أمر شراء جديد</button>'
      + '</div></div>'
      + '<div class="e15-po-ribbon">'
      + '<div class="c"><span>أوامر مفتوحة</span><b>' + open.length + '</b></div>'
      + '<div class="c"><span>قيمة الأوامر المفتوحة</span><b>' + E.money(openVal) + '</b></div>'
      + '<div class="c warn"><span>متأخرة عن موعد التسليم</span><b>' + late + '</b></div>'
      + '<div class="c"><span>إجمالي الأوامر</span><b>' + all.length + '</b></div>'
      + '</div>'
      + '<div class="e15-po-tabs">' + tabs + '</div>'
      + '<div class="e15-sa-filters"><span class="e15-sa-f"><label>المورد</label>'
      + '<select class="e15-pill" onchange="ERP15.poSet(\'sup\',this.value)">' + supOpts + '</select></span>'
      + '<input class="e15-pill" placeholder="بحث بالرقم أو المورد" value="' + E.esc(PO.q) + '" oninput="ERP15.poSet(\'q\',this.value)">'
      + '</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-po-tbl"><thead><tr>'
      + '<th>الرقم</th><th>المورد</th><th>تاريخ الأمر</th><th>التسليم المتوقع</th><th>الحالة</th>'
      + '<th class="num">الإجمالي</th><th>الاستلام</th><th></th></tr></thead><tbody>'
      + (rows.length ? rows.map(function (r) {
          return '<tr onclick="ERP15.poOpen(\'' + r.id + '\')"><td class="e15-po-no">' + E.esc(r.no) + '</td>'
            + '<td>' + E.esc(r.sup) + '</td>'
            + '<td>' + E.date(r.date) + '</td>'
            + '<td' + (r.due < '2026-03-10' && r.status !== 'received' ? ' class="e15-po-late"' : '') + '>' + E.date(r.due) + '</td>'
            + '<td><span class="e15-po-st ' + r.status + '">' + (PO_LBL[r.status] || r.status) + '</span></td>'
            + '<td class="num">' + E.money(r.total) + '</td>'
            + '<td><span class="e15-po-bar"><i style="width:' + r.recv + '%"></i></span><span class="e15-po-pct">' + r.recv + '%</span></td>'
            + '<td class="e15-po-act">' + (r.status === 'ordered' || r.status === 'partial'
                ? '<button class="e15-po-rcv" onclick="event.stopPropagation();ERP15.poReceive(\'' + r.id + '\')">استلام</button>' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="8" class="e15-cs-empty">لا توجد أوامر شراء مطابقة</td></tr>')
      + '</tbody></table></div>'
      + '<div class="e15-po-foot">' + rows.length + ' أمر شراء · إجمالي القيمة '
      + E.money(rows.reduce(function (s, r) { return s + r.total; }, 0)) + '</div>'
      + '</div>';
    return true;
  };
  E.poToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إنشاء أمر شراء متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Purchase Requests / Approvals (ERPNext v15: طلب مواد) ---------------- */
  var PR = { tab: 'pending', q: '' };
  function prSeed_() {
    if (S.purchaseRequests && S.purchaseRequests.length) return S.purchaseRequests;
    var who = ['أحمد سامي', 'منى عبد الرحمن', 'خالد فؤاد', 'سارة إبراهيم', 'محمود علي'];
    var dep = ['المخازن', 'المبيعات', 'الصيانة', 'الإدارة', 'الفرع الثاني'];
    var rows = [
      ['PR-2026-0011', 0, 0, '2026-03-02', 'high', 'pending', 24600, 5],
      ['PR-2026-0012', 1, 1, '2026-03-04', 'normal', 'pending', 8200, 3],
      ['PR-2026-0013', 2, 2, '2026-03-05', 'urgent', 'pending', 41500, 2],
      ['PR-2026-0014', 3, 0, '2026-03-06', 'normal', 'approved', 12750, 4],
      ['PR-2026-0015', 4, 3, '2026-03-08', 'low', 'approved', 3600, 1],
      ['PR-2026-0016', 0, 2, '2026-03-09', 'high', 'rejected', 19800, 2],
      ['PR-2026-0017', 2, 1, '2026-03-10', 'normal', 'ordered', 53400, 6]
    ];
    S.purchaseRequests = rows.map(function (r, i) {
      return { id: 'pr' + (i + 1), no: r[0], who: who[r[1]], dep: dep[r[2]], date: r[3], pri: r[4], status: r[5], total: r[6], items: r[7] };
    });
    saveS_(S);
    return S.purchaseRequests;
  }
  var PR_LBL = { pending: 'بانتظار الاعتماد', approved: 'معتمد', rejected: 'مرفوض', ordered: 'تحوّل لأمر شراء' };
  var PR_PRI = { urgent: 'عاجل', high: 'مرتفع', normal: 'عادي', low: 'منخفض' };
  function prRows_() {
    var out = prSeed_().filter(function (r) {
      if (PR.tab === 'pending' && r.status !== 'pending') return false;
      if (PR.tab === 'decided' && r.status === 'pending') return false;
      if (PR.q) {
        var q = PR.q.toLowerCase();
        if (String(r.no).toLowerCase().indexOf(q) < 0 && String(r.who).indexOf(PR.q) < 0 && String(r.dep).indexOf(PR.q) < 0) return false;
      }
      return true;
    });
    return out;
  }
  E.prSet = function (k, v) { PR[k] = v; E.purchaseRequests(); };
  E.prAct = function (id, act) {
    var r = prSeed_().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    r.status = act === 'ok' ? 'approved' : (act === 'no' ? 'rejected' : 'ordered');
    saveS_(S);
    E.purchaseRequests();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = act === 'ok' ? ('تم اعتماد ' + r.no + ' (وضع تجريبي).')
      : act === 'no' ? ('تم رفض ' + r.no + ' (وضع تجريبي).')
      : ('تم تحويل ' + r.no + ' إلى أمر شراء (وضع تجريبي).');
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };
  E.prExport = function () {
    return E.exportSheet('purchase-requests', 'طلبات الشراء',
      ['الرقم', 'مقدم الطلب', 'القسم', 'التاريخ', 'الأولوية', 'الحالة', 'عدد الأصناف', 'الإجمالي التقديري'],
      [18, 22, 16, 14, 12, 20, 14, 18],
      prRows_().map(function (r) {
        return [r.no, r.who, r.dep, E.date(r.date), PR_PRI[r.pri], PR_LBL[r.status], r.items, Math.round(r.total * 100) / 100];
      }));
  };
  E.purchaseRequests = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var all = prSeed_(), rows = prRows_();
    var pend = all.filter(function (r) { return r.status === 'pending'; });
    var urgent = pend.filter(function (r) { return r.pri === 'urgent' || r.pri === 'high'; });
    box.innerHTML = '<div class="e15-page e15-pr">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'purchasing\')">المشتريات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">طلبات الشراء والاعتماد ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.prExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.purchaseRequests()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.prNew()">' + I.plus + 'طلب شراء جديد</button>'
      + '</div></div>'
      + '<div class="e15-pr-top">'
      + '<div class="e15-pr-queue"><div class="h">قائمة الاعتماد</div>'
      + '<div class="v">' + pend.length + ' طلب</div>'
      + '<div class="s">' + urgent.length + ' منهم بأولوية عالية</div></div>'
      + '<div class="e15-pr-kpi"><span>قيمة الطلبات المعلّقة</span><b>' + E.money(pend.reduce(function (s, r) { return s + r.total; }, 0)) + '</b></div>'
      + '<div class="e15-pr-kpi"><span>معتمدة هذا الشهر</span><b>' + all.filter(function (r) { return r.status === 'approved'; }).length + '</b></div>'
      + '</div>'
      + '<div class="e15-pr-bar">'
      + '<div class="e15-pr-seg">'
      + '<button class="e15-pr-tab' + (PR.tab === 'pending' ? ' on' : '') + '" onclick="ERP15.prSet(\'tab\',\'pending\')">بانتظار الاعتماد</button>'
      + '<button class="e15-pr-tab' + (PR.tab === 'decided' ? ' on' : '') + '" onclick="ERP15.prSet(\'tab\',\'decided\')">تم البت فيها</button>'
      + '<button class="e15-pr-tab' + (PR.tab === 'all' ? ' on' : '') + '" onclick="ERP15.prSet(\'tab\',\'all\')">الكل</button>'
      + '</div>'
      + '<input class="e15-pill" placeholder="بحث بالرقم أو القسم" value="' + E.esc(PR.q) + '" oninput="ERP15.prSet(\'q\',this.value)">'
      + '</div>'
      + '<div class="e15-pr-list">'
      + (rows.length ? rows.map(function (r) {
          return '<div class="e15-pr-card">'
            + '<div class="l"><div class="no">' + E.esc(r.no) + '<span class="pri ' + r.pri + '">' + PR_PRI[r.pri] + '</span></div>'
            + '<div class="meta">' + E.esc(r.who) + ' · ' + E.esc(r.dep) + ' · ' + E.date(r.date) + ' · ' + r.items + ' صنف</div></div>'
            + '<div class="m"><span class="st ' + r.status + '">' + PR_LBL[r.status] + '</span></div>'
            + '<div class="amt">' + E.money(r.total) + '</div>'
            + '<div class="acts">' + (r.status === 'pending'
                ? '<button class="ok" onclick="ERP15.prAct(\'' + r.id + '\',\'ok\')">اعتماد</button>'
                  + '<button class="no" onclick="ERP15.prAct(\'' + r.id + '\',\'no\')">رفض</button>'
                : (r.status === 'approved' ? '<button class="po" onclick="ERP15.prAct(\'' + r.id + '\',\'po\')">تحويل لأمر شراء</button>' : ''))
            + '</div></div>';
        }).join('') : '<div class="e15-pr-empty">لا توجد طلبات في هذا التصنيف</div>')
      + '</div></div>';
    return true;
  };
  E.prNew = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إنشاء طلب شراء متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Expenses (ERPNext v15: مصروف) ---------------- */
  var EX = { cat: '', from: '2026-01-01', to: '2026-12-31' };
  function exSeed_() {
    if (S.expenses && S.expenses.length) return S.expenses;
    var cats = ['إيجار', 'كهرباء ومياه', 'مواصلات', 'رواتب', 'صيانة', 'مستلزمات مكتبية'];
    var rows = [
      ['EXP-2026-0001', 'إيجار المعرض', 0, '2026-01-05', 35000, 'paid'],
      ['EXP-2026-0002', 'فاتورة كهرباء يناير', 1, '2026-01-12', 4850, 'paid'],
      ['EXP-2026-0003', 'وقود ومشاوير', 2, '2026-01-20', 1730, 'paid'],
      ['EXP-2026-0004', 'رواتب يناير', 3, '2026-01-31', 92000, 'paid'],
      ['EXP-2026-0005', 'صيانة مكيفات', 4, '2026-02-08', 6200, 'paid'],
      ['EXP-2026-0006', 'أوراق وطباعة', 5, '2026-02-14', 2450, 'unpaid'],
      ['EXP-2026-0007', 'إيجار المعرض', 0, '2026-02-05', 35000, 'paid'],
      ['EXP-2026-0008', 'فاتورة كهرباء فبراير', 1, '2026-02-12', 5120, 'unpaid'],
      ['EXP-2026-0009', 'صيانة أجهزة كاشير', 4, '2026-03-03', 3800, 'unpaid'],
      ['EXP-2026-0010', 'مواصلات مندوبين', 2, '2026-03-09', 2140, 'paid']
    ];
    S.expenses = rows.map(function (r, i) {
      return { id: 'ex' + (i + 1), no: r[0], desc: r[1], cat: cats[r[2]], date: r[3], amount: r[4], status: r[5] };
    });
    saveS_(S);
    return S.expenses;
  }
  function exRows_() {
    return exSeed_().filter(function (r) {
      if (EX.cat && r.cat !== EX.cat) return false;
      return r.date >= EX.from && r.date <= EX.to;
    });
  }
  E.exSet = function (k, v) {
    if (k === 'from' || k === 'to') {
      var m = String(v).match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
      if (!m) return;
      v = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    }
    EX[k] = v; E.expenses();
  };
  E.exExport = function () {
    return E.exportSheet('expenses', 'المصروفات',
      ['الرقم', 'البيان', 'التصنيف', 'التاريخ', 'المبلغ', 'الحالة'],
      [18, 28, 18, 14, 16, 12],
      exRows_().map(function (r) {
        return [r.no, r.desc, r.cat, E.date(r.date), Math.round(r.amount * 100) / 100, r.status === 'paid' ? 'مدفوع' : 'غير مدفوع'];
      }));
  };
  E.expenses = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var all = exSeed_(), rows = exRows_();
    var byCat = {};
    all.forEach(function (r) { byCat[r.cat] = (byCat[r.cat] || 0) + r.amount; });
    var maxCat = Math.max.apply(null, Object.keys(byCat).map(function (k) { return byCat[k]; }).concat([1]));
    var total = rows.reduce(function (s, r) { return s + r.amount; }, 0);
    var unpaid = rows.filter(function (r) { return r.status !== 'paid'; }).reduce(function (s, r) { return s + r.amount; }, 0);
    var catOpts = '<option value="">كل التصنيفات</option>' + Object.keys(byCat).map(function (c) {
      return '<option' + (c === EX.cat ? ' selected' : '') + '>' + E.esc(c) + '</option>';
    }).join('');
    box.innerHTML = '<div class="e15-page e15-ex">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'purchasing\')">المشتريات</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">المصروفات ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.exExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.expenses()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.exNew()">' + I.plus + 'مصروف جديد</button>'
      + '</div></div>'
      + '<div class="e15-ex-wrap">'
      + '<div class="e15-ex-main">'
      + '<div class="e15-ex-filters">'
      + '<select class="e15-pill" onchange="ERP15.exSet(\'cat\',this.value)">' + catOpts + '</select>'
      + '<input class="e15-pill" value="' + E.date(EX.from) + '" onchange="ERP15.exSet(\'from\',this.value)">'
      + '<input class="e15-pill" value="' + E.date(EX.to) + '" onchange="ERP15.exSet(\'to\',this.value)">'
      + '<div class="e15-ex-sum"><span>إجمالي الفترة</span><b>' + E.money(total) + '</b>'
      + '<span class="u">غير مدفوع ' + E.money(unpaid) + '</span></div>'
      + '</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-ex-tbl"><thead><tr>'
      + '<th>الرقم</th><th>البيان</th><th>التصنيف</th><th>التاريخ</th><th class="num">المبلغ</th><th>الحالة</th>'
      + '</tr></thead><tbody>'
      + (rows.length ? rows.map(function (r) {
          return '<tr><td class="e15-ex-no">' + E.esc(r.no) + '</td><td>' + E.esc(r.desc) + '</td>'
            + '<td><span class="e15-ex-cat">' + E.esc(r.cat) + '</span></td>'
            + '<td>' + E.date(r.date) + '</td><td class="num">' + E.money(r.amount) + '</td>'
            + '<td><span class="e15-ex-st ' + r.status + '">' + (r.status === 'paid' ? 'مدفوع' : 'غير مدفوع') + '</span></td></tr>';
        }).join('') : '<tr><td colspan="6" class="e15-cs-empty">لا توجد مصروفات في الفترة المحددة</td></tr>')
      + '</tbody><tfoot><tr><td colspan="4">الإجمالي</td><td class="num">' + E.money(total) + '</td><td></td></tr></tfoot></table></div>'
      + '</div>'
      + '<div class="e15-ex-side"><div class="h">التوزيع حسب التصنيف</div>'
      + Object.keys(byCat).map(function (c) {
          return '<div class="row" onclick="ERP15.exSet(\'cat\',\'' + E.esc(c) + '\')">'
            + '<div class="t"><span>' + E.esc(c) + '</span><b>' + E.money(byCat[c]) + '</b></div>'
            + '<div class="b"><i style="width:' + Math.round(byCat[c] / maxCat * 100) + '%"></i></div></div>';
        }).join('')
      + '</div></div></div>';
    return true;
  };
  E.exNew = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تسجيل مصروف متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Stock balance (ERPNext v15: رصيد المخزون) ---------------- */
  var STK = { wh: '', low: false, q: '' };
  function stkSeed_() {
    if (S.stockBalance && S.stockBalance.length) return S.stockBalance;
    var items = (typeof PROD !== 'undefined' ? PROD : []).map(function (p) { return { n: p.n, p: p.p }; });
    var whs = ['المخزن الرئيسي', 'فرع مدينة نصر', 'فرع المعادي'];
    S.stockBalance = items.map(function (it, i) {
      var q = [42, 118, 7, 63, 25, 90, 14, 58, 33, 12, 76, 21][i % 12];
      var split = [Math.round(q * 0.6), Math.round(q * 0.25), q - Math.round(q * 0.6) - Math.round(q * 0.25)];
      return { n: it.n, p: it.p, qty: split, reorder: 20 };
    });
    S.stockWarehouses = whs;
    saveS_(S);
    return S.stockBalance;
  }
  function stkTotal_(r) { return r.qty.reduce(function (s, q) { return s + q; }, 0); }
  E.stkSet = function (k, v) { STK[k] = v; E.stockBalance(); };
  E.stkExport = function () {
    var whs = S.stockWarehouses || [];
    var head = ['الصنف'].concat(whs).concat(['الإجمالي', 'سعر الوحدة', 'القيمة']);
    var widths = [30].concat(whs.map(function () { return 16; })).concat([12, 14, 16]);
    return E.exportSheet('stock-balance', 'رصيد المخزون', head, widths,
      stkRows_().map(function (r) {
        return [r.n].concat(r.qty).concat([stkTotal_(r), Math.round(r.p * 100) / 100, Math.round(stkTotal_(r) * r.p * 100) / 100]);
      }));
  };
  function stkRows_() {
    var rows = stkSeed_().filter(function (r) {
      if (STK.q && String(r.n).indexOf(STK.q) < 0) return false;
      if (STK.low && stkTotal_(r) >= r.reorder) return false;
      return true;
    });
    return rows;
  }
  E.stockBalance = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var all = stkSeed_(), rows = stkRows_();
    var need = (all[0] && all[0].qty) ? all[0].qty.length : 3;
    var whs = S.stockWarehouses;
    if (!whs || whs.length !== need) {
      whs = ['المخزن الرئيسي', 'فرع مدينة نصر', 'فرع المعادي'].slice(0, need);
      S.stockWarehouses = whs; saveS_(S);
    }
    var value = all.reduce(function (s, r) { return s + stkTotal_(r) * r.p; }, 0);
    var lowCount = all.filter(function (r) { return stkTotal_(r) < r.reorder; }).length;
    var units = all.reduce(function (s, r) { return s + stkTotal_(r); }, 0);
    box.innerHTML = '<div class="e15-page e15-stk">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'inventory\')">المخازن</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">رصيد المخزون ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.stkExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.stockBalance()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.stkToast()">' + I.plus + 'حركة مخزون</button>'
      + '</div></div>'
      + '<div class="e15-stk-strip">'
      + '<div class="i"><span>عدد الأصناف</span><b>' + all.length + '</b></div>'
      + '<div class="i"><span>إجمالي الوحدات</span><b>' + units + '</b></div>'
      + '<div class="i"><span>قيمة المخزون</span><b>' + E.money(value) + '</b></div>'
      + '<div class="i warn"><span>أصناف تحت حد الطلب</span><b>' + lowCount + '</b></div>'
      + '</div>'
      + '<div class="e15-stk-filters">'
      + '<input class="e15-pill" placeholder="بحث بالصنف" value="' + E.esc(STK.q) + '" oninput="ERP15.stkSet(\'q\',this.value)">'
      + '<button class="e15-stk-chip' + (STK.low ? ' on' : '') + '" onclick="ERP15.stkSet(\'low\',' + (!STK.low) + ')">الأصناف الناقصة فقط</button>'
      + '<span class="e15-stk-hint">الكميات موزّعة على ' + whs.length + ' مخازن</span>'
      + '</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-stk-tbl"><thead><tr><th>الصنف</th>'
      + whs.map(function (w) { return '<th class="num">' + E.esc(w) + '</th>'; }).join('')
      + '<th class="num">الإجمالي</th><th class="num">سعر الوحدة</th><th class="num">القيمة</th></tr></thead><tbody>'
      + (rows.length ? rows.map(function (r, ri) {
          var t = stkTotal_(r), low = t < r.reorder;
          return '<tr onclick="ERP15.stkOpen(' + ri + ')"' + (low ? ' class="low"' : '') + '><td class="e15-stk-item">' + E.esc(r.n)
            + (low ? '<span class="e15-stk-flag">تحت الحد</span>' : '') + '</td>'
            + r.qty.map(function (q) { return '<td class="num">' + q + '</td>'; }).join('')
            + '<td class="num b">' + t + '</td>'
            + '<td class="num">' + E.money(r.p) + '</td>'
            + '<td class="num">' + E.money(t * r.p) + '</td></tr>';
        }).join('') : '<tr><td colspan="' + (whs.length + 4) + '" class="e15-cs-empty">لا توجد أصناف مطابقة</td></tr>')
      + '</tbody></table></div></div>';
    return true;
  };
  E.stkToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تسجيل حركة مخزون متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Warehouses (ERPNext v15: مخزن) ---------------- */
  function whSeed_() {
    if (S.warehouseInfo && S.warehouseInfo.length) return S.warehouseInfo;
    S.warehouseInfo = [
      { n: 'المخزن الرئيسي', addr: 'المنطقة الصناعية — مدينة السادس من أكتوبر', cap: 78, items: 412, kind: 'مخزن رئيسي' },
      { n: 'فرع مدينة نصر', addr: 'عباس العقاد — مدينة نصر', cap: 44, items: 186, kind: 'فرع' },
      { n: 'فرع المعادي', addr: 'شارع ٩ — المعادي', cap: 31, items: 122, kind: 'فرع' },
      { n: 'مخزن المرتجعات', addr: 'داخل المخزن الرئيسي', cap: 12, items: 34, kind: 'مرتجعات' }
    ];
    saveS_(S);
    return S.warehouseInfo;
  }
  E.warehouses = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = whSeed_();
    box.innerHTML = '<div class="e15-page e15-wh">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'inventory\')">المخازن</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">المخازن ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-ib" onclick="ERP15.warehouses()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.whToast()">' + I.plus + 'مخزن جديد</button>'
      + '</div></div>'
      + '<div class="e15-wh-grid">'
      + list.map(function (w, i) {
          var fill = w.cap;
          return '<div class="e15-wh-card"><div class="top"><div class="n">' + E.esc(w.n) + '</div>'
            + '<span class="kind">' + E.esc(w.kind) + '</span></div>'
            + '<div class="addr">' + E.esc(w.addr) + '</div>'
            + '<div class="fill"><div class="bar"><i class="' + (fill > 70 ? 'hi' : '') + '" style="width:' + fill + '%"></i></div>'
            + '<span>' + fill + '% مشغول</span></div>'
            + '<div class="foot"><span>' + w.items + ' صنف</span>'
            + '<a onclick="ERP15.stockBalance()">عرض الرصيد</a></div></div>';
        }).join('')
      + '</div></div>';
    return true;
  };
  E.whToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إضافة مخزن متاحة في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Recycle bin (ERPNext v15: سلة المحذوفات) ---------------- */
  function rbSeed_() {
    if (S.recycleBin && S.recycleBin.length) return S.recycleBin;
    S.recycleBin = [
      { id: 'rb1', kind: 'فاتورة مبيعات', ref: 'SINV-2026-00018', by: 'أحمد سامي', at: '2026-03-02', why: 'تكرار' },
      { id: 'rb2', kind: 'أمر بيع', ref: 'SO-2026-00042', by: 'منى عبد الرحمن', at: '2026-03-05', why: 'العميل ألغى' },
      { id: 'rb3', kind: 'صنف', ref: 'كابل HDMI 3م', by: 'خالد فؤاد', at: '2026-03-07', why: 'صنف مكرر' },
      { id: 'rb4', kind: 'قيد يومية', ref: 'JV-2026-00091', by: 'سارة إبراهيم', at: '2026-03-09', why: 'قيد خاطئ' }
    ];
    saveS_(S);
    return S.recycleBin;
  }
  E.rbRestore = function (id) {
    var list = rbSeed_();
    var r = list.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    S.recycleBin = list.filter(function (x) { return x.id !== id; });
    saveS_(S);
    E.recycleBin();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تم استرجاع ' + r.ref + ' (وضع تجريبي).';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };
  E.recycleBin = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = rbSeed_();
    box.innerHTML = '<div class="e15-page e15-rb">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'inventory\')">المخازن</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">سلة المحذوفات ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions"><button class="e15-ib" onclick="ERP15.recycleBin()">' + I.refresh + '</button></div></div>'
      + '<div class="e15-rb-note">المستندات المحذوفة بتتحفظ هنا لمدة ٣٠ يوم قبل الحذف النهائي — الاسترجاع بيرجّعها زي ما كانت.</div>'
      + (list.length ? '<div class="e15-rb-list">' + list.map(function (r) {
          return '<div class="e15-rb-row"><div class="l"><div class="ref">' + E.esc(r.ref) + '</div>'
            + '<div class="meta">' + E.esc(r.kind) + ' · حذفه ' + E.esc(r.by) + ' · ' + E.date(r.at) + '</div></div>'
            + '<div class="why">' + E.esc(r.why) + '</div>'
            + '<button onclick="ERP15.rbRestore(\'' + r.id + '\')">استرجاع</button></div>';
        }).join('') + '</div>' : '<div class="e15-pr-empty">السلة فاضية — مفيش مستندات محذوفة</div>')
      + '</div>';
    return true;
  };

  /* ---------------- Accounting: chart of accounts, trial balance, balance sheet ---------------- */
  function accTree_() {
    if (S.coa && S.coa.length) { accBalance_(S.coa); return S.coa; }
    S.coa = [
      { id: 'a1', n: 'الأصول', p: null, t: 'group' },
      { id: 'a11', n: 'الأصول المتداولة', p: 'a1', t: 'group' },
      { id: 'a111', n: 'النقدية بالخزينة', p: 'a11', t: 'asset', d: 128400, c: 0 },
      { id: 'a112', n: 'البنك الأهلي — حساب جاري', p: 'a11', t: 'asset', d: 640000, c: 120000 },
      { id: 'a113', n: 'العملاء (المدينون)', p: 'a11', t: 'asset', d: 487000, c: 0 },
      { id: 'a114', n: 'المخزون', p: 'a11', t: 'asset', d: 362210, c: 0 },
      { id: 'a12', n: 'الأصول الثابتة', p: 'a1', t: 'group' },
      { id: 'a121', n: 'أثاث ومعدات', p: 'a12', t: 'asset', d: 260000, c: 0 },
      { id: 'a122', n: 'مجمع الإهلاك', p: 'a12', t: 'asset', d: 0, c: 52000 },
      { id: 'l1', n: 'الالتزامات', p: null, t: 'group' },
      { id: 'l11', n: 'الموردون (الدائنون)', p: 'l1', t: 'liab', d: 0, c: 214500 },
      { id: 'l12', n: 'مصروفات مستحقة', p: 'l1', t: 'liab', d: 0, c: 11370 },
      { id: 'e1', n: 'حقوق الملكية', p: null, t: 'group' },
      { id: 'e11', n: 'رأس المال', p: 'e1', t: 'equity', d: 0, c: 900000 },
      { id: 'e12', n: 'أرباح محتجزة', p: 'e1', t: 'equity', d: 0, c: 186940 },
      { id: 'r1', n: 'الإيرادات', p: null, t: 'group' },
      { id: 'r11', n: 'إيرادات المبيعات', p: 'r1', t: 'income', d: 0, c: 1286000 },
      { id: 'r12', n: 'إيرادات أخرى', p: 'r1', t: 'income', d: 0, c: 24500 },
      { id: 'x1', n: 'المصروفات', p: null, t: 'group' },
      { id: 'x11', n: 'تكلفة المبيعات', p: 'x1', t: 'expense', d: 742000, c: 0 },
      { id: 'x12', n: 'الرواتب والأجور', p: 'x1', t: 'expense', d: 276000, c: 0 },
      { id: 'x13', n: 'الإيجارات', p: 'x1', t: 'expense', d: 105000, c: 0 },
      { id: 'x14', n: 'كهرباء ومياه', p: 'x1', t: 'expense', d: 14970, c: 0 },
      { id: 'x15', n: 'مصروفات أخرى', p: 'x1', t: 'expense', d: 27800, c: 0 }
    ];
    accBalance_(S.coa);
    saveS_(S);
    return S.coa;
  }
  function accBalance_(coa) {
    try {
      var kids = {};
      coa.forEach(function (a) { kids[a.p] = true; });
      var d = 0, c = 0;
      coa.forEach(function (a) { if (!kids[a.id]) { d += a.d || 0; c += a.c || 0; } });
      var diff = d - c;
      if (Math.abs(diff) > 0.5) {
        var eq = coa.filter(function (a) { return a.id === 'e12'; })[0];
        if (eq) eq.c = (eq.c || 0) + diff;
      }
    } catch (e) {}
  }
  function accChildren_(pid) { return accTree_().filter(function (a) { return a.p === pid; }); }
  function accSum_(id) {
    var kids = accChildren_(id);
    if (!kids.length) {
      var me = accTree_().filter(function (a) { return a.id === id; })[0] || { d: 0, c: 0 };
      return { d: me.d || 0, c: me.c || 0 };
    }
    return kids.reduce(function (s, k) {
      var r = accSum_(k.id);
      return { d: s.d + r.d, c: s.c + r.c };
    }, { d: 0, c: 0 });
  }
  var ACC_LBL = { asset: 'أصل', liab: 'التزام', equity: 'حقوق ملكية', income: 'إيراد', expense: 'مصروف', group: 'مجموعة' };

  E.accounts = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var open = E._accOpen || (E._accOpen = { a1: true, a11: true, l1: true, e1: true, r1: true, x1: true });
    function row_(a, lvl) {
      var kids = accChildren_(a.id);
      var s = accSum_(a.id);
      var net = s.d - s.c;
      var caret = kids.length
        ? '<span class="e15-ac-caret' + (open[a.id] ? ' open' : '') + '" onclick="ERP15.acToggle(\'' + a.id + '\')">' + svg_('<path d="m9 6 6 6-6 6"/>') + '</span>'
        : '<span class="e15-ac-caret ph"></span>';
      return '<div class="e15-ac-row l' + lvl + (kids.length ? ' grp' : '') + '">'
        + '<div class="nm" style="padding-right:' + (10 + lvl * 18) + 'px">' + caret + '<span>' + E.esc(a.n) + '</span>'
        + '<span class="tp">' + (ACC_LBL[a.t] || '') + '</span></div>'
        + '<div class="dr">' + (s.d ? E.money(s.d) : '') + '</div>'
        + '<div class="cr">' + (s.c ? E.money(s.c) : '') + '</div>'
        + '<div class="bal">' + E.money(Math.abs(net)) + '</div></div>'
        + (kids.length && open[a.id] ? kids.map(function (k) { return row_(k, lvl + 1); }).join('') : '');
    }
    var roots = accTree_().filter(function (a) { return !a.p; });
    var totD = accTree_().filter(function (a) { return !accChildren_(a.id).length; }).reduce(function (s, a) { return s + a.d; }, 0);
    var totC = accTree_().filter(function (a) { return !accChildren_(a.id).length; }).reduce(function (s, a) { return s + a.c; }, 0);
    box.innerHTML = '<div class="e15-page e15-ac">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">شجرة الحسابات ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.acExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.accounts()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.acToast()">' + I.plus + 'حساب جديد</button>'
      + '</div></div>'
      + '<div class="e15-ac-head"><div class="nm">الحساب</div><div class="dr">مدين</div><div class="cr">دائن</div><div class="bal">الرصيد</div></div>'
      + '<div class="e15-ac-list">' + roots.map(function (a) { return row_(a, 0); }).join('') + '</div>'
      + '<div class="e15-ac-foot"><span>إجمالي الحركة</span><b>مدين ' + E.money(totD) + '</b><b>دائن ' + E.money(totC) + '</b></div>'
      + '</div>';
    return true;
  };
  E.acToggle = function (id) {
    E._accOpen = E._accOpen || {};
    E._accOpen[id] = !E._accOpen[id];
    E.accounts();
  };
  E.acExport = function () {
    var rows = [];
    (function walk(pid, lvl) {
      accTree_().filter(function (a) { return a.p === pid; }).forEach(function (a) {
        var s = accSum_(a.id);
        rows.push([new Array(lvl + 1).join('  ') + a.n, ACC_LBL[a.t] || '', Math.round(s.d * 100) / 100, Math.round(s.c * 100) / 100, Math.round(Math.abs(s.d - s.c) * 100) / 100]);
        walk(a.id, lvl + 1);
      });
    })(null, 0);
    return E.exportSheet('chart-of-accounts', 'شجرة الحسابات', ['الحساب', 'النوع', 'مدين', 'دائن', 'الرصيد'], [38, 14, 16, 16, 16], rows);
  };
  E.acToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إضافة حساب متاحة في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Trial balance (ERPNext v15: ميزان المراجعة) ---------------- */
  E.trialbalance = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var leaves = accTree_().filter(function (a) { return !accChildren_(a.id).length; });
    var rows = leaves.map(function (a) {
      var net = a.d - a.c;
      return { n: a.n, d: a.d, c: a.c, bal: net, side: net >= 0 ? 'مدين' : 'دائن' };
    });
    var td = rows.reduce(function (s, r) { return s + r.d; }, 0);
    var tc = rows.reduce(function (s, r) { return s + r.c; }, 0);
    box.innerHTML = '<div class="e15-page e15-tb">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">ميزان المراجعة ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.tbExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.trialbalance()">' + I.refresh + '</button>'
      + '</div></div>'
      + '<div class="e15-tb-bar"><span class="t">من 01-01-2026 إلى 31-12-2026</span>'
      + '<span class="b' + (Math.round(td) === Math.round(tc) ? ' ok' : ' bad') + '">'
      + (Math.round(td) === Math.round(tc) ? 'الميزان متوازن' : 'الميزان غير متوازن') + '</span></div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-tb-tbl"><thead><tr>'
      + '<th>الحساب</th><th class="num">مدين</th><th class="num">دائن</th><th class="num">الرصيد</th><th>الطبيعة</th></tr></thead><tbody>'
      + rows.map(function (r) {
          return '<tr><td>' + E.esc(r.n) + '</td>'
            + '<td class="num">' + (r.d ? E.money(r.d) : '') + '</td>'
            + '<td class="num">' + (r.c ? E.money(r.c) : '') + '</td>'
            + '<td class="num b">' + E.money(Math.abs(r.bal)) + '</td>'
            + '<td class="' + (r.side === 'مدين' ? 'dr' : 'cr') + '">' + r.side + '</td></tr>';
        }).join('')
      + '</tbody><tfoot><tr><td>الإجمالي</td><td class="num">' + E.money(td) + '</td>'
      + '<td class="num">' + E.money(tc) + '</td><td></td><td></td></tr></tfoot></table></div></div>';
    return true;
  };
  E.tbExport = function () {
    var leaves = accTree_().filter(function (a) { return !accChildren_(a.id).length; });
    return E.exportSheet('trial-balance', 'ميزان المراجعة', ['الحساب', 'مدين', 'دائن', 'الرصيد'],
      [34, 16, 16, 16],
      leaves.map(function (a) { return [a.n, Math.round(a.d * 100) / 100, Math.round(a.c * 100) / 100, Math.round(Math.abs(a.d - a.c) * 100) / 100]; }));
  };

  /* ---------------- Balance sheet (ERPNext v15: الميزانية العمومية) ---------------- */
  E.balancesheet = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    function grp_(rootId) {
      var root = accTree_().filter(function (a) { return a.id === rootId; })[0];
      var kids = accChildren_(rootId);
      var lines = kids.map(function (k) {
        var s = accSum_(k.id);
        return { n: k.n, v: Math.abs(s.d - s.c) };
      });
      var total = kids.reduce(function (s, k) { var r = accSum_(k.id); return s + Math.abs(r.d - r.c); }, 0);
      return { title: root ? root.n : '', lines: lines, total: total };
    }
    var assets = grp_('a1');
    var liab = grp_('l1');
    var eq = grp_('e1');
    var pl = (function () {
      var inc = accSum_('r1'), exp = accSum_('x1');
      return Math.abs(inc.c - inc.d) - Math.abs(exp.d - exp.c);
    })();
    var rightTotal = liab.total + eq.total + pl;
    box.innerHTML = '<div class="e15-page e15-bs">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">الميزانية العمومية ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.bsExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.balancesheet()">' + I.refresh + '</button>'
      + '</div></div>'
      + '<div class="e15-bs-date">كما في 31-12-2026</div>'
      + '<div class="e15-bs-grid">'
      + '<div class="e15-bs-col"><div class="h">الأصول</div>'
      + assets.lines.map(function (l) { return '<div class="r"><span>' + E.esc(l.n) + '</span><b>' + E.money(l.v) + '</b></div>'; }).join('')
      + '<div class="t"><span>إجمالي الأصول</span><b>' + E.money(assets.total) + '</b></div></div>'
      + '<div class="e15-bs-col"><div class="h">الالتزامات وحقوق الملكية</div>'
      + liab.lines.map(function (l) { return '<div class="r"><span>' + E.esc(l.n) + '</span><b>' + E.money(l.v) + '</b></div>'; }).join('')
      + eq.lines.map(function (l) { return '<div class="r"><span>' + E.esc(l.n) + '</span><b>' + E.money(l.v) + '</b></div>'; }).join('')
      + '<div class="r"><span>صافي ربح الفترة</span><b>' + E.money(pl) + '</b></div>'
      + '<div class="t"><span>الإجمالي</span><b>' + E.money(rightTotal) + '</b></div></div>'
      + '</div>'
      + '<div class="e15-bs-check' + (Math.round(assets.total) === Math.round(rightTotal) ? ' ok' : ' bad') + '">'
      + (Math.round(assets.total) === Math.round(rightTotal) ? 'الميزانية متوازنة' : 'فرق في الميزانية: ' + E.money(Math.abs(assets.total - rightTotal))) + '</div>'
      + '</div>';
    return true;
  };
  E.bsExport = function () {
    var rows = [];
    ['a1', 'l1', 'e1'].forEach(function (rootId) {
      var root = accTree_().filter(function (a) { return a.id === rootId; })[0];
      rows.push([root ? root.n : '', '', '']);
      accChildren_(rootId).forEach(function (k) {
        var s = accSum_(k.id);
        rows.push([k.n, Math.round(Math.abs(s.d - s.c) * 100) / 100, '']);
      });
    });
    return E.exportSheet('balance-sheet', 'الميزانية العمومية', ['البند', 'المبلغ', ''], [36, 18, 10], rows);
  };

  /* ---------------- modal helper + stock item detail / movement ---------------- */
  E.modal_ = function (title, html) {
    var old = document.getElementById('e15Modal');
    if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'e15Modal';
    d.className = 'e15-modal-wrap';
    d.innerHTML = '<div class="e15-modal"><div class="e15-modal-h"><span>' + title + '</span>'
      + '<button class="e15-modal-x" onclick="ERP15.closeModal()">×</button></div>'
      + '<div class="e15-modal-b">' + html + '</div></div>';
    d.addEventListener('click', function (e) { if (e.target === d) E.closeModal(); });
    document.body.appendChild(d);
    return d;
  };
  E.closeModal = function () {
    var d = document.getElementById('e15Modal');
    if (d) d.remove();
  };
  function stkMoves_(name) {
    S.stockMoves = S.stockMoves || {};
    if (!S.stockMoves[name]) {
      S.stockMoves[name] = [
        { d: '2026-03-02', t: 'in', w: 0, q: 20, ref: 'PO-2026-0001', note: 'استلام من المورد' },
        { d: '2026-03-05', t: 'out', w: 0, q: 6, ref: 'SINV-2026-00007', note: 'فاتورة مبيعات' },
        { d: '2026-03-09', t: 'in', w: 1, q: 4, ref: 'PO-2026-0003', note: 'تحويل بين المخازن' }
      ];
      saveS_(S);
    }
    return S.stockMoves[name];
  }
  E.stkOpen = function (i) {
    var rows = stkRows_();
    var r = rows[i];
    if (!r) return;
    var whs = S.stockWarehouses || [];
    var moves = stkMoves_(r.n);
    var total = stkTotal_(r);
    E.modal_('تفاصيل الصنف — ' + E.esc(r.n),
      '<div class="e15-mo-grid">'
      + '<div class="c"><span>الرصيد الحالي</span><b>' + total + '</b></div>'
      + '<div class="c"><span>سعر الوحدة</span><b>' + E.money(r.p) + '</b></div>'
      + '<div class="c"><span>قيمة المخزون</span><b>' + E.money(total * r.p) + '</b></div>'
      + '<div class="c' + (total < r.reorder ? ' warn' : '') + '"><span>حد الطلب</span><b>' + r.reorder + '</b></div>'
      + '</div>'
      + '<div class="e15-mo-sec">التوزيع على المخازن</div>'
      + '<div class="e15-mo-whs">' + whs.map(function (w, k) {
          return '<div class="r"><span>' + E.esc(w) + '</span><b>' + (r.qty[k] || 0) + '</b></div>';
        }).join('') + '</div>'
      + '<div class="e15-mo-sec">الحركات</div>'
      + '<table class="e15-tbl e15-mo-tbl"><thead><tr><th>التاريخ</th><th>النوع</th><th>المخزن</th><th class="num">الكمية</th><th>المستند</th></tr></thead><tbody>'
      + moves.map(function (m) {
          return '<tr><td>' + E.date(m.d) + '</td>'
            + '<td><span class="e15-mo-t ' + m.t + '">' + (m.t === 'in' ? 'وارد' : 'صادر') + '</span></td>'
            + '<td>' + E.esc(whs[m.w] || '—') + '</td>'
            + '<td class="num">' + (m.t === 'in' ? '+' : '−') + m.q + '</td>'
            + '<td>' + E.esc(m.ref) + '</td></tr>';
        }).join('') + '</tbody></table>'
      + '<div class="e15-mo-actions">'
      + '<button class="e15-btn" onclick="ERP15.stkEditReorder(' + i + ')">تعديل حد الطلب</button>'
      + '<button class="e15-btn primary" onclick="ERP15.stkMoveForm(' + i + ')">حركة مخزون جديدة</button>'
      + '</div>');
  };
  E.stkEditReorder = function (i) {
    var r = stkRows_()[i];
    if (!r) return;
    var v = window.prompt('حد الطلب للصنف: ' + r.n, String(r.reorder));
    if (v === null) return;
    var n = Number(String(v).replace(/[^\d.]/g, ''));
    if (!isFinite(n)) return;
    r.reorder = n;
    saveS_(S);
    E.closeModal();
    E.stockBalance();
  };
  E.stkMoveForm = function (i) {
    var rows = stkRows_();
    var r = rows[i];
    if (!r) return;
    var whs = S.stockWarehouses || [];
    E.modal_('حركة مخزون — ' + E.esc(r.n),
      '<div class="e15-mo-form">'
      + '<label>نوع الحركة<select id="moType"><option value="in">وارد</option><option value="out">صادر</option></select></label>'
      + '<label>المخزن<select id="moWh">' + whs.map(function (w, k) { return '<option value="' + k + '">' + E.esc(w) + '</option>'; }).join('') + '</select></label>'
      + '<label>الكمية<input id="moQty" type="number" min="1" value="1"></label>'
      + '<label>ملاحظة<input id="moNote" placeholder="سبب الحركة"></label>'
      + '</div>'
      + '<div class="e15-mo-actions"><button class="e15-btn" onclick="ERP15.closeModal()">إلغاء</button>'
      + '<button class="e15-btn primary" onclick="ERP15.stkSaveMove(' + i + ')">حفظ الحركة</button></div>');
  };
  E.stkSaveMove = function (i) {
    var r = stkRows_()[i];
    if (!r) return;
    var t = document.getElementById('moType').value;
    var w = Number(document.getElementById('moWh').value);
    var q = Number(document.getElementById('moQty').value);
    var note = document.getElementById('moNote').value || 'حركة يدوية';
    if (!isFinite(q) || q <= 0) return;
    if (t === 'out' && q > (r.qty[w] || 0)) q = r.qty[w] || 0;
    r.qty[w] = (r.qty[w] || 0) + (t === 'in' ? q : -q);
    var moves = stkMoves_(r.n);
    moves.unshift({ d: new Date().toISOString().slice(0, 10), t: t, w: w, q: q, ref: 'حركة يدوية', note: note });
    saveS_(S);
    E.closeModal();
    E.stockBalance();
    var tt = document.createElement('div');
    tt.className = 'e15-toast';
    tt.textContent = 'تم تسجيل حركة ' + (t === 'in' ? 'وارد' : 'صادر') + ' ' + q + ' لـ ' + r.n + ' (وضع تجريبي).';
    document.body.appendChild(tt);
    setTimeout(function () { tt.remove(); }, 3400);
  };
  E.stkToast = function () {
    var rows = stkRows_();
    if (!rows.length) return;
    E.stkMoveForm(0);
  };

  /* ---------------- purchase order detail ---------------- */
  E.poOpen = function (id) {
    var r = poSeed_().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var items = [];
    var base = (typeof PROD !== 'undefined' ? PROD : []).slice(0, r.items);
    var each = Math.round(r.total / Math.max(1, base.length));
    base.forEach(function (p, k) {
      var q = 1 + (k % 4);
      items.push({ n: p.n, q: q, rate: Math.round(each / q) });
    });
    E.modal_('أمر شراء — ' + E.esc(r.no),
      '<div class="e15-mo-grid">'
      + '<div class="c"><span>المورد</span><b style="font-size:12.5px">' + E.esc(r.sup) + '</b></div>'
      + '<div class="c"><span>تاريخ الأمر</span><b>' + E.date(r.date) + '</b></div>'
      + '<div class="c"><span>التسليم المتوقع</span><b>' + E.date(r.due) + '</b></div>'
      + '<div class="c"><span>الحالة</span><b>' + (PO_LBL[r.status] || r.status) + '</b></div>'
      + '</div>'
      + '<div class="e15-mo-sec">الأصناف</div>'
      + '<table class="e15-tbl e15-mo-tbl"><thead><tr><th>الصنف</th><th class="num">الكمية</th><th class="num">السعر</th><th class="num">الإجمالي</th></tr></thead><tbody>'
      + items.map(function (it) {
          return '<tr><td>' + E.esc(it.n) + '</td><td class="num">' + it.q + '</td><td class="num">' + E.money(it.rate) + '</td><td class="num">' + E.money(it.q * it.rate) + '</td></tr>';
        }).join('')
      + '</tbody><tfoot><tr><td colspan="3">الإجمالي</td><td class="num">' + E.money(r.total) + '</td></tr></tfoot></table>'
      + '<div class="e15-mo-actions">'
      + (r.status === 'ordered' || r.status === 'partial'
          ? '<button class="e15-btn primary" onclick="ERP15.closeModal();ERP15.poReceive(\'' + r.id + '\')">تسجيل استلام كامل</button>' : '')
      + '<button class="e15-btn" onclick="ERP15.closeModal()">إغلاق</button></div>');
  };

  /* ---------------- Opening balances (ERPNext v15: أرصدة أول المدة) ---------------- */
  function obBalance_(rows) {
    try {
      var d = rows.reduce(function (s, r) { return s + (r.d || 0); }, 0);
      var c = rows.reduce(function (s, r) { return s + (r.c || 0); }, 0);
      var diff = d - c;
      if (Math.abs(diff) > 0.5) {
        var eq = rows.filter(function (r) { return r.id === 'e12'; })[0];
        if (!eq) { eq = { id: 'e12', n: 'أرباح محتجزة', d: 0, c: 0 }; rows.push(eq); }
        if (diff > 0) { eq.c = (eq.c || 0) + diff; eq.d = 0; }
        else { eq.d = (eq.d || 0) - diff; eq.c = 0; }
      }
    } catch (e) {}
  }
  function obSeed_() {
    if (S.openingBal && S.openingBal.length) { obBalance_(S.openingBal); return S.openingBal; }
    S.openingBal = [
      { id: 'a111', n: 'النقدية بالخزينة', d: 120000, c: 0 },
      { id: 'a112', n: 'البنك الأهلي — حساب جاري', d: 500000, c: 0 },
      { id: 'a113', n: 'العملاء (المدينون)', d: 380000, c: 0 },
      { id: 'a114', n: 'المخزون', d: 300000, c: 0 },
      { id: 'a121', n: 'أثاث ومعدات', d: 260000, c: 0 },
      { id: 'l11', n: 'الموردون (الدائنون)', d: 0, c: 160000 },
      { id: 'e11', n: 'رأس المال', d: 0, c: 900000 },
      { id: 'e12', n: 'أرباح محتجزة', d: 0, c: 500000 }
    ];
    obBalance_(S.openingBal);
    saveS_(S);
    return S.openingBal;
  }
  E.obSet = function (i, side, v) {
    var rows = obSeed_();
    var n = Number(String(v).replace(/[^\d.]/g, ''));
    rows[i][side] = isFinite(n) ? n : 0;
    if (side === 'd' && n > 0) rows[i].c = 0;
    if (side === 'c' && n > 0) rows[i].d = 0;
    saveS_(S);
    E.openingBalances();
  };
  E.obPost = function () {
    var rows = obSeed_();
    var d = rows.reduce(function (s, r) { return s + r.d; }, 0);
    var c = rows.reduce(function (s, r) { return s + r.c; }, 0);
    if (Math.round(d) !== Math.round(c)) {
      E.modal_('تعذّر الترحيل',
        '<div class="e15-ob-warn">الأرصدة غير متوازنة بفرق ' + E.money(Math.abs(d - c)) + '. لازم المدين يساوي الدائن قبل الترحيل.</div>'
        + '<div class="e15-mo-actions"><button class="e15-btn" onclick="ERP15.closeModal()">تمام</button></div>');
      return;
    }
    S.openingPosted = true;
    saveS_(S);
    E.openingBalances();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تم ترحيل أرصدة أول المدة (وضع تجريبي).';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };
  E.openingBalances = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var rows = obSeed_();
    var d = rows.reduce(function (s, r) { return s + r.d; }, 0);
    var c = rows.reduce(function (s, r) { return s + r.c; }, 0);
    var ok = Math.round(d) === Math.round(c);
    box.innerHTML = '<div class="e15-page e15-ob">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">أرصدة أول المدة ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.obExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-btn primary" onclick="ERP15.obPost()">ترحيل الأرصدة</button>'
      + '</div></div>'
      + '<div class="e15-ob-note">الفترة: 01-01-2026 · ' + (S.openingPosted ? '<b class="ok">تم الترحيل</b>' : 'لم يتم الترحيل بعد') + '</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-ob-tbl"><thead><tr>'
      + '<th>الحساب</th><th class="num">مدين</th><th class="num">دائن</th></tr></thead><tbody>'
      + rows.map(function (r, i) {
          return '<tr><td>' + E.esc(r.n) + '</td>'
            + '<td class="num"><input class="e15-ob-in" dir="ltr" value="' + (r.d || '') + '" onchange="ERP15.obSet(' + i + ',\'d\',this.value)"></td>'
            + '<td class="num"><input class="e15-ob-in" dir="ltr" value="' + (r.c || '') + '" onchange="ERP15.obSet(' + i + ',\'c\',this.value)"></td></tr>';
        }).join('')
      + '</tbody><tfoot><tr><td>الإجمالي</td><td class="num">' + E.money(d) + '</td><td class="num">' + E.money(c) + '</td></tr></tfoot></table></div>'
      + '<div class="e15-ob-check ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'الأرصدة متوازنة — جاهزة للترحيل' : 'غير متوازنة بفرق ' + E.money(Math.abs(d - c))) + '</div>'
      + '</div>';
    return true;
  };
  E.obExport = function () {
    var rows = obSeed_();
    return E.exportSheet('opening-balances', 'أرصدة أول المدة', ['الحساب', 'مدين', 'دائن'], [34, 16, 16],
      rows.map(function (r) { return [r.n, Math.round(r.d * 100) / 100, Math.round(r.c * 100) / 100]; }));
  };

  /* ---------------- Accounting periods (ERPNext v15: قفل الفترات) ---------------- */
  function perSeed_() {
    if (S.periods && S.periods.length) return S.periods;
    S.periods = [
      { id: 'p1', n: 'يناير 2026', from: '2026-01-01', to: '2026-01-31', locked: true },
      { id: 'p2', n: 'فبراير 2026', from: '2026-02-01', to: '2026-02-28', locked: true },
      { id: 'p3', n: 'مارس 2026', from: '2026-03-01', to: '2026-03-31', locked: false },
      { id: 'p4', n: 'أبريل 2026', from: '2026-04-01', to: '2026-04-30', locked: false },
      { id: 'p5', n: 'مايو 2026', from: '2026-05-01', to: '2026-05-31', locked: false }
    ];
    saveS_(S);
    return S.periods;
  }
  E.perToggle = function (id) {
    var p = perSeed_().filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    p.locked = !p.locked;
    saveS_(S);
    E.periods();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = (p.locked ? 'تم قفل ' : 'تم فتح ') + p.n + ' (وضع تجريبي).';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };
  E.periods = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = perSeed_();
    var locked = list.filter(function (p) { return p.locked; }).length;
    box.innerHTML = '<div class="e15-page e15-per">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">قفل الفترات المحاسبية ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions"><button class="e15-ib" onclick="ERP15.periods()">' + I.refresh + '</button></div></div>'
      + '<div class="e15-per-sum"><span>' + locked + ' فترة مقفولة من ' + list.length + '</span>'
      + '<span class="hint">الفترة المقفولة بتمنع أي قيد أو تعديل جواها</span></div>'
      + '<div class="e15-per-list">'
      + list.map(function (p) {
          return '<div class="e15-per-row' + (p.locked ? ' locked' : '') + '">'
            + '<div class="ic">' + svg_(p.locked ? '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>' : '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7-2.6"/>') + '</div>'
            + '<div class="l"><div class="n">' + E.esc(p.n) + '</div>'
            + '<div class="d">' + E.date(p.from) + ' — ' + E.date(p.to) + '</div></div>'
            + '<div class="st">' + (p.locked ? 'مقفولة' : 'مفتوحة') + '</div>'
            + '<button onclick="ERP15.perToggle(\'' + p.id + '\')">' + (p.locked ? 'فتح الفترة' : 'قفل الفترة') + '</button></div>';
        }).join('')
      + '</div></div>';
    return true;
  };

  /* ---------------- Treasury (ERPNext v15: الخزنة والبنوك) ---------------- */
  function trSeed_() {
    if (S.treasury && S.treasury.length) return S.treasury;
    S.treasury = [
      { id: 't1', n: 'خزينة المعرض', kind: 'خزنة', acc: 'النقدية بالخزينة', bal: 128400 },
      { id: 't2', n: 'البنك الأهلي — جاري', kind: 'بنك', acc: 'البنك الأهلي — حساب جاري', bal: 520000 },
      { id: 't3', n: 'بنك مصر — توفير', kind: 'بنك', acc: 'بنك مصر', bal: 84000 }
    ];
    S.treasuryMoves = S.treasuryMoves || [
      { d: '2026-03-02', n: 'خزينة المعرض', t: 'in', amt: 25000, ref: 'تحصيل من عميل' },
      { d: '2026-03-05', n: 'البنك الأهلي — جاري', t: 'out', amt: 12000, ref: 'سداد مورد' },
      { d: '2026-03-08', n: 'خزينة المعرض', t: 'out', amt: 3800, ref: 'مصروف صيانة' },
      { d: '2026-03-11', n: 'البنك الأهلي — جاري', t: 'in', amt: 64000, ref: 'تحصيل شيك' }
    ];
    saveS_(S);
    return S.treasury;
  }
  E.treasury = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = trSeed_();
    var moves = S.treasuryMoves || [];
    var total = list.reduce(function (s, t) { return s + t.bal; }, 0);
    box.innerHTML = '<div class="e15-page e15-tr">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">الخزنة والبنوك ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.trExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.treasury()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.trNew()">' + I.plus + 'حساب خزنة/بنك</button>'
      + '</div></div>'
      + '<div class="e15-tr-cards">'
      + list.map(function (t) {
          return '<div class="e15-tr-card"><div class="k">' + E.esc(t.kind) + '</div>'
            + '<div class="n">' + E.esc(t.n) + '</div>'
            + '<div class="b">' + E.money(t.bal) + '</div>'
            + '<div class="a">' + E.esc(t.acc) + '</div></div>';
        }).join('')
      + '<div class="e15-tr-card tot"><div class="k">الإجمالي</div><div class="n">كل الحسابات</div>'
      + '<div class="b">' + E.money(total) + '</div><div class="a">' + list.length + ' حساب</div></div>'
      + '</div>'
      + '<div class="e15-mo-sec">آخر الحركات</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-tr-tbl"><thead><tr>'
      + '<th>التاريخ</th><th>الحساب</th><th>البيان</th><th class="num">وارد</th><th class="num">صادر</th></tr></thead><tbody>'
      + moves.map(function (m) {
          return '<tr><td>' + E.date(m.d) + '</td><td>' + E.esc(m.n) + '</td><td>' + E.esc(m.ref) + '</td>'
            + '<td class="num in">' + (m.t === 'in' ? E.money(m.amt) : '') + '</td>'
            + '<td class="num out">' + (m.t === 'out' ? E.money(m.amt) : '') + '</td></tr>';
        }).join('')
      + '</tbody></table></div></div>';
    return true;
  };
  E.trExport = function () {
    var list = trSeed_();
    return E.exportSheet('treasury', 'الخزنة والبنوك', ['الحساب', 'النوع', 'الحساب المحاسبي', 'الرصيد'], [26, 12, 30, 18],
      list.map(function (t) { return [t.n, t.kind, t.acc, Math.round(t.bal * 100) / 100]; }));
  };
  E.trNew = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إضافة حساب خزنة أو بنك متاحة في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Checks (ERPNext v15: الشيكات) ---------------- */
  var CHK = { tab: 'in' };
  function chkSeed_() {
    if (S.checks && S.checks.length) return S.checks;
    S.checks = [
      { id: 'c1', no: '102345', party: 'شركة النيل للتجارة', dir: 'in', due: '2026-03-15', amt: 45000, st: 'collect', bank: 'البنك الأهلي' },
      { id: 'c2', no: '778812', party: 'مؤسسة الرياض للتوريدات', dir: 'in', due: '2026-03-22', amt: 12800, st: 'collect', bank: 'بنك مصر' },
      { id: 'c3', no: '556431', party: 'Grant Plastics Ltd', dir: 'in', due: '2026-03-05', amt: 67000, st: 'done', bank: 'بنك القاهرة' },
      { id: 'c4', no: '990021', party: 'شركة الدلتا للإلكترونيات', dir: 'out', due: '2026-03-18', amt: 213800, st: 'pending', bank: 'البنك الأهلي' },
      { id: 'c5', no: '990022', party: 'الشرق للأثاث المكتبي', dir: 'out', due: '2026-03-28', amt: 45200, st: 'pending', bank: 'البنك الأهلي' },
      { id: 'c6', no: '440118', party: 'عميل نقدي', dir: 'in', due: '2026-02-20', amt: 9200, st: 'returned', bank: 'بنك مصر' }
    ];
    saveS_(S);
    return S.checks;
  }
  var CHK_ST = { collect: 'تحت التحصيل', done: 'تم التحصيل', pending: 'معلّق', returned: 'مرتجع' };
  E.chkSet = function (t) { CHK.tab = t; E.checks(); };
  E.chkAct = function (id, act) {
    var r = chkSeed_().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    r.st = act === 'ok' ? 'done' : 'returned';
    saveS_(S);
    E.checks();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = (act === 'ok' ? 'تم تحصيل الشيك ' : 'تم تسجيل ارتجاع الشيك ') + r.no + ' (وضع تجريبي).';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };
  E.checks = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var all = chkSeed_();
    var rows = all.filter(function (r) { return r.dir === CHK.tab; });
    var inSum = all.filter(function (r) { return r.dir === 'in' && r.st !== 'returned'; }).reduce(function (s, r) { return s + r.amt; }, 0);
    var outSum = all.filter(function (r) { return r.dir === 'out' && r.st !== 'returned'; }).reduce(function (s, r) { return s + r.amt; }, 0);
    box.innerHTML = '<div class="e15-page e15-chk">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">الشيكات ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.chkExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.checks()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.chkToast()">' + I.plus + 'شيك جديد</button>'
      + '</div></div>'
      + '<div class="e15-chk-top">'
      + '<div class="c in"><span>شيكات واردة</span><b>' + E.money(inSum) + '</b></div>'
      + '<div class="c out"><span>شيكات صادرة</span><b>' + E.money(outSum) + '</b></div>'
      + '<div class="c"><span>تحت التحصيل</span><b>' + all.filter(function (r) { return r.st === 'collect'; }).length + '</b></div>'
      + '<div class="c"><span>مرتجعة</span><b>' + all.filter(function (r) { return r.st === 'returned'; }).length + '</b></div>'
      + '</div>'
      + '<div class="e15-chk-tabs">'
      + '<button class="' + (CHK.tab === 'in' ? 'on' : '') + '" onclick="ERP15.chkSet(\'in\')">شيكات واردة</button>'
      + '<button class="' + (CHK.tab === 'out' ? 'on' : '') + '" onclick="ERP15.chkSet(\'out\')">شيكات صادرة</button>'
      + '</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-chk-tbl"><thead><tr>'
      + '<th>رقم الشيك</th><th>الجهة</th><th>البنك</th><th>الاستحقاق</th><th class="num">المبلغ</th><th>الحالة</th><th></th></tr></thead><tbody>'
      + (rows.length ? rows.map(function (r) {
          var late = r.due < '2026-03-20' && r.st !== 'done';
          return '<tr><td class="e15-chk-no">' + E.esc(r.no) + '</td><td>' + E.esc(r.party) + '</td>'
            + '<td>' + E.esc(r.bank) + '</td>'
            + '<td' + (late ? ' class="e15-chk-late"' : '') + '>' + E.date(r.due) + '</td>'
            + '<td class="num">' + E.money(r.amt) + '</td>'
            + '<td><span class="e15-chk-st ' + r.st + '">' + CHK_ST[r.st] + '</span></td>'
            + '<td class="e15-chk-act">' + (r.st === 'collect' || r.st === 'pending'
                ? '<button onclick="ERP15.chkAct(\'' + r.id + '\',\'ok\')">تحصيل</button>'
                  + '<button class="no" onclick="ERP15.chkAct(\'' + r.id + '\',\'no\')">ارتجاع</button>' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="7" class="e15-cs-empty">لا توجد شيكات في هذا التبويب</td></tr>')
      + '</tbody></table></div></div>';
    return true;
  };
  E.chkExport = function () {
    return E.exportSheet('checks', 'الشيكات', ['رقم الشيك', 'الجهة', 'البنك', 'النوع', 'الاستحقاق', 'المبلغ', 'الحالة'],
      [16, 26, 18, 10, 14, 16, 14],
      chkSeed_().map(function (r) {
        return [r.no, r.party, r.bank, r.dir === 'in' ? 'وارد' : 'صادر', E.date(r.due), Math.round(r.amt * 100) / 100, CHK_ST[r.st]];
      }));
  };
  E.chkToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تسجيل شيك متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Currencies (ERPNext v15: العملات وأسعار الصرف) ---------------- */
  function curSeed_() {
    if (S.currencies && S.currencies.length) return S.currencies;
    S.currencies = [
      { code: 'EGP', n: 'جنيه مصري', rate: 1, base: true },
      { code: 'USD', n: 'دولار أمريكي', rate: 48.35, base: false },
      { code: 'EUR', n: 'يورو', rate: 52.1, base: false },
      { code: 'SAR', n: 'ريال سعودي', rate: 12.9, base: false },
      { code: 'AED', n: 'درهم إماراتي', rate: 13.16, base: false }
    ];
    saveS_(S);
    return S.currencies;
  }
  E.curSetRate = function (i, v) {
    var list = curSeed_();
    if (list[i].base) return;
    var n = Number(String(v).replace(/[^\d.]/g, ''));
    list[i].rate = isFinite(n) ? n : list[i].rate;
    saveS_(S);
    E.currencies();
  };
  E.currencies = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = curSeed_();
    box.innerHTML = '<div class="e15-page e15-cur">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">العملات وأسعار الصرف ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.curExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.currencies()">' + I.refresh + '</button>'
      + '</div></div>'
      + '<div class="e15-cur-base">العملة الأساسية للشركة: <b>جنيه مصري (ج.م)</b> · كل الأسعار بتتحول عليها</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-cur-tbl"><thead><tr>'
      + '<th>الرمز</th><th>العملة</th><th class="num">سعر الصرف مقابل ج.م</th><th class="num">١٠٠ وحدة تساوي</th><th></th></tr></thead><tbody>'
      + list.map(function (c, i) {
          return '<tr' + (c.base ? ' class="base"' : '') + '><td class="e15-cur-code">' + E.esc(c.code) + '</td>'
            + '<td>' + E.esc(c.n) + (c.base ? '<span class="e15-cur-tag">أساسية</span>' : '') + '</td>'
            + '<td class="num">' + (c.base ? '1.00' : '<input class="e15-cur-in" dir="ltr" value="' + c.rate + '" onchange="ERP15.curSetRate(' + i + ',this.value)">') + '</td>'
            + '<td class="num">' + E.money((c.base ? 1 : c.rate) * 100) + '</td>'
            + '<td class="e15-cur-act">' + (c.base ? '' : '<button onclick="ERP15.curToast()">تحديث السعر</button>') + '</td></tr>';
        }).join('')
      + '</tbody></table></div></div>';
    return true;
  };
  E.curExport = function () {
    return E.exportSheet('currencies', 'العملات', ['الرمز', 'العملة', 'سعر الصرف'], [12, 26, 16],
      curSeed_().map(function (c) { return [c.code, c.n, Math.round(c.rate * 100) / 100]; }));
  };
  E.curToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تحديث سعر الصرف من مصدر خارجي متاح في النسخة الحقيقية.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Cost centers (ERPNext v15: مراكز التكلفة) ---------------- */
  function ccSeed_() {
    if (S.costCenters && S.costCenters.length) return S.costCenters;
    S.costCenters = [
      { n: 'الإدارة العامة', budget: 420000, spent: 318400 },
      { n: 'المبيعات', budget: 260000, spent: 184300 },
      { n: 'المخازن', budget: 180000, spent: 96200 },
      { n: 'الصيانة', budget: 120000, spent: 104800 },
      { n: 'الفرع الثاني', budget: 300000, spent: 121500 }
    ];
    saveS_(S);
    return S.costCenters;
  }
  E.costcenters = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = ccSeed_();
    var tb = list.reduce(function (s, c) { return s + c.budget; }, 0);
    var ts = list.reduce(function (s, c) { return s + c.spent; }, 0);
    box.innerHTML = '<div class="e15-page e15-cc">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">مراكز التكلفة ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.ccExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.costcenters()">' + I.refresh + '</button>'
      + '</div></div>'
      + '<div class="e15-cc-tot"><div class="c"><span>إجمالي الموازنات</span><b>' + E.money(tb) + '</b></div>'
      + '<div class="c"><span>المصروف</span><b>' + E.money(ts) + '</b></div>'
      + '<div class="c"><span>المتبقي</span><b>' + E.money(tb - ts) + '</b></div>'
      + '<div class="c"><span>نسبة الاستهلاك</span><b>' + Math.round(ts / tb * 100) + '%</b></div></div>'
      + '<div class="e15-cc-list">'
      + list.map(function (c) {
          var pct = Math.round(c.spent / c.budget * 100);
          return '<div class="e15-cc-row"><div class="l"><div class="n">' + E.esc(c.n) + '</div>'
            + '<div class="b"><i class="' + (pct > 85 ? 'hi' : '') + '" style="width:' + Math.min(100, pct) + '%"></i></div></div>'
            + '<div class="m">' + E.money(c.spent) + ' <span>من ' + E.money(c.budget) + '</span></div>'
            + '<div class="p' + (pct > 85 ? ' hi' : '') + '">' + pct + '%</div></div>';
        }).join('')
      + '</div></div>';
    return true;
  };
  E.ccExport = function () {
    return E.exportSheet('cost-centers', 'مراكز التكلفة', ['مركز التكلفة', 'الموازنة', 'المصروف', 'المتبقي'],
      [26, 16, 16, 16],
      ccSeed_().map(function (c) { return [c.n, c.budget, c.spent, c.budget - c.spent]; }));
  };

  /* ---------------- Petty cash (ERPNext v15: العهدة) ---------------- */
  function pcSeed_() {
    if (S.pettyCash && S.pettyCash.length) return S.pettyCash;
    S.pettyCash = [
      { n: 'عهدة المعرض', who: 'أحمد سامي', amt: 15000, used: 6400 },
      { n: 'عهدة المشتريات', who: 'منى عبد الرحمن', amt: 25000, used: 21800 },
      { n: 'عهدة الصيانة', who: 'خالد فؤاد', amt: 8000, used: 3100 }
    ];
    saveS_(S);
    return S.pettyCash;
  }
  E.pcSettle = function (i) {
    var list = pcSeed_();
    var r = list[i];
    if (!r) return;
    r.used = r.amt;
    saveS_(S);
    E.pettyCash();
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تمت تسوية ' + r.n + ' (وضع تجريبي).';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };
  E.pettyCash = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = pcSeed_();
    var open = list.reduce(function (s, r) { return s + (r.amt - r.used); }, 0);
    box.innerHTML = '<div class="e15-page e15-pc">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">العهدة ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.pcExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.pettyCash()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.pcToast()">' + I.plus + 'عهدة جديدة</button>'
      + '</div></div>'
      + '<div class="e15-pc-note">إجمالي العهد المفتوحة: <b>' + E.money(open) + '</b> · ' + list.length + ' عهدة</div>'
      + '<div class="e15-pc-grid">'
      + list.map(function (r, i) {
          var left = r.amt - r.used, pct = Math.round(r.used / r.amt * 100);
          return '<div class="e15-pc-card"><div class="n">' + E.esc(r.n) + '</div>'
            + '<div class="who">' + E.esc(r.who) + '</div>'
            + '<div class="amt"><span>المتبقي</span><b>' + E.money(left) + '</b></div>'
            + '<div class="bar"><i style="width:' + pct + '%"></i></div>'
            + '<div class="sub">استُخدم ' + E.money(r.used) + ' من ' + E.money(r.amt) + '</div>'
            + '<button onclick="ERP15.pcSettle(' + i + ')">تسوية العهدة</button></div>';
        }).join('')
      + '</div></div>';
    return true;
  };
  E.pcExport = function () {
    return E.exportSheet('petty-cash', 'العهدة', ['العهدة', 'المسؤول', 'المبلغ', 'المستخدم', 'المتبقي'],
      [24, 22, 16, 16, 16],
      pcSeed_().map(function (r) { return [r.n, r.who, r.amt, r.used, r.amt - r.used]; }));
  };
  E.pcToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إنشاء عهدة متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Journal entries (ERPNext v15: قيد يومية / دفتر اليومية) ---------------- */
  function jvSeed_() {
    if (S.journalEntries && S.journalEntries.length) return S.journalEntries;
    S.journalEntries = [
      { id: 'j1', no: 'JV-2026-0001', d: '2026-01-05', desc: 'إثبات رأس المال', st: 'posted', lines: [['النقدية بالخزينة', 900000, 0], ['رأس المال', 0, 900000]] },
      { id: 'j2', no: 'JV-2026-0014', d: '2026-01-18', desc: 'شراء أثاث بالبنك', st: 'posted', lines: [['أثاث ومعدات', 260000, 0], ['البنك الأهلي — حساب جاري', 0, 260000]] },
      { id: 'j3', no: 'JV-2026-0027', d: '2026-02-03', desc: 'إثبات مصروف إيجار', st: 'posted', lines: [['الإيجارات', 35000, 0], ['النقدية بالخزينة', 0, 35000]] },
      { id: 'j4', no: 'JV-2026-0031', d: '2026-02-14', desc: 'تسوية مخزون', st: 'draft', lines: [['المخزون', 12400, 0], ['تكلفة المبيعات', 0, 12400]] },
      { id: 'j5', no: 'JV-2026-0042', d: '2026-03-02', desc: 'تحصيل من عميل بالبنك', st: 'posted', lines: [['البنك الأهلي — حساب جاري', 64000, 0], ['العملاء (المدينون)', 0, 64000]] },
      { id: 'j6', no: 'JV-2026-0048', d: '2026-03-09', desc: 'مصروف صيانة من الخزنة', st: 'cancelled', lines: [['الصيانة', 3800, 0], ['النقدية بالخزينة', 0, 3800]] }
    ];
    saveS_(S);
    return S.journalEntries;
  }
  var JV_ST = { posted: 'مُرحّل', draft: 'مسودة', cancelled: 'ملغي' };
  E.jvOpen = function (id) {
    var r = jvSeed_().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var td = r.lines.reduce(function (s, l) { return s + l[1]; }, 0);
    var tc = r.lines.reduce(function (s, l) { return s + l[2]; }, 0);
    E.modal_('قيد يومية — ' + E.esc(r.no),
      '<div class="e15-mo-grid"><div class="c"><span>التاريخ</span><b>' + E.date(r.d) + '</b></div>'
      + '<div class="c" style="grid-column:span 2"><span>البيان</span><b style="font-size:12.5px">' + E.esc(r.desc) + '</b></div>'
      + '<div class="c"><span>الحالة</span><b>' + JV_ST[r.st] + '</b></div></div>'
      + '<table class="e15-tbl e15-mo-tbl"><thead><tr><th>الحساب</th><th class="num">مدين</th><th class="num">دائن</th></tr></thead><tbody>'
      + r.lines.map(function (l) {
          return '<tr><td>' + E.esc(l[0]) + '</td><td class="num">' + (l[1] ? E.money(l[1]) : '') + '</td><td class="num">' + (l[2] ? E.money(l[2]) : '') + '</td></tr>';
        }).join('')
      + '</tbody><tfoot><tr><td>الإجمالي</td><td class="num">' + E.money(td) + '</td><td class="num">' + E.money(tc) + '</td></tr></tfoot></table>'
      + '<div class="e15-mo-actions"><button class="e15-btn" onclick="ERP15.closeModal()">إغلاق</button></div>');
  };
  E.journal = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = jvSeed_();
    var posted = list.filter(function (r) { return r.st === 'posted'; });
    var totD = list.reduce(function (s, r) { return s + r.lines.reduce(function (a, l) { return a + l[1]; }, 0); }, 0);
    box.innerHTML = '<div class="e15-page e15-jv">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">دفتر اليومية ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.jvExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.journal()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.jvToast()">' + I.plus + 'قيد جديد</button>'
      + '</div></div>'
      + '<div class="e15-jv-top"><div class="c"><span>عدد القيود</span><b>' + list.length + '</b></div>'
      + '<div class="c"><span>مُرحّلة</span><b>' + posted.length + '</b></div>'
      + '<div class="c"><span>مسودات</span><b>' + list.filter(function (r) { return r.st === 'draft'; }).length + '</b></div>'
      + '<div class="c"><span>إجمالي المدين</span><b>' + E.money(totD) + '</b></div></div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-jv-tbl"><thead><tr>'
      + '<th>الرقم</th><th>التاريخ</th><th>البيان</th><th class="num">مدين</th><th class="num">دائن</th><th>الحالة</th></tr></thead><tbody>'
      + list.map(function (r) {
          var d = r.lines.reduce(function (s, l) { return s + l[1]; }, 0);
          var c = r.lines.reduce(function (s, l) { return s + l[2]; }, 0);
          return '<tr onclick="ERP15.jvOpen(\'' + r.id + '\')"><td class="e15-jv-no">' + E.esc(r.no) + '</td>'
            + '<td>' + E.date(r.d) + '</td><td>' + E.esc(r.desc) + '</td>'
            + '<td class="num">' + E.money(d) + '</td><td class="num">' + E.money(c) + '</td>'
            + '<td><span class="e15-jv-st ' + r.st + '">' + JV_ST[r.st] + '</span></td></tr>';
        }).join('')
      + '</tbody></table></div></div>';
    return true;
  };
  E.jvExport = function () {
    return E.exportSheet('journal-entries', 'دفتر اليومية', ['الرقم', 'التاريخ', 'البيان', 'مدين', 'دائن', 'الحالة'],
      [18, 14, 30, 16, 16, 12],
      jvSeed_().map(function (r) {
        var d = r.lines.reduce(function (s, l) { return s + l[1]; }, 0);
        var c = r.lines.reduce(function (s, l) { return s + l[2]; }, 0);
        return [r.no, E.date(r.d), r.desc, d, c, JV_ST[r.st]];
      }));
  };
  E.jvToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'إنشاء قيد يومية متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Capital & partners (ERPNext v15: رأس المال والشركاء) ---------------- */
  function capSeed_() {
    if (S.partners && S.partners.length) return S.partners;
    S.partners = [
      { n: 'سيف الشيخ', share: 60, cap: 540000, draw: 42000 },
      { n: 'شريك ثاني', share: 25, cap: 225000, draw: 18000 },
      { n: 'شريك ثالث', share: 15, cap: 135000, draw: 7500 }
    ];
    saveS_(S);
    return S.partners;
  }
  E.capital = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = capSeed_();
    var total = list.reduce(function (s, p) { return s + p.cap; }, 0);
    var draws = list.reduce(function (s, p) { return s + p.draw; }, 0);
    box.innerHTML = '<div class="e15-page e15-cap">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">رأس المال والشركاء ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.capExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.capital()">' + I.refresh + '</button>'
      + '</div></div>'
      + '<div class="e15-cap-sum"><div class="c"><span>رأس المال</span><b>' + E.money(total) + '</b></div>'
      + '<div class="c"><span>إجمالي المسحوبات</span><b>' + E.money(draws) + '</b></div>'
      + '<div class="c"><span>صافي حقوق الشركاء</span><b>' + E.money(total - draws) + '</b></div></div>'
      + '<div class="e15-cap-list">'
      + list.map(function (p) {
          return '<div class="e15-cap-row"><div class="av">' + E.esc(p.n.slice(0, 1)) + '</div>'
            + '<div class="l"><div class="n">' + E.esc(p.n) + '</div><div class="s">حصة ' + p.share + '% من رأس المال</div></div>'
            + '<div class="m"><span>رأس المال</span><b>' + E.money(p.cap) + '</b></div>'
            + '<div class="m"><span>مسحوبات</span><b>' + E.money(p.draw) + '</b></div>'
            + '<div class="m net"><span>الصافي</span><b>' + E.money(p.cap - p.draw) + '</b></div></div>';
        }).join('')
      + '</div></div>';
    return true;
  };
  E.capExport = function () {
    return E.exportSheet('partners-capital', 'رأس المال والشركاء', ['الشريك', 'الحصة %', 'رأس المال', 'المسحوبات', 'الصافي'],
      [24, 12, 16, 16, 16],
      capSeed_().map(function (p) { return [p.n, p.share, p.cap, p.draw, p.cap - p.draw]; }));
  };

  /* ---------------- Other revenue (ERPNext v15: الإيرادات الأخرى) ---------------- */
  function orSeed_() {
    if (S.otherRevenue && S.otherRevenue.length) return S.otherRevenue;
    S.otherRevenue = [
      { d: '2026-01-12', src: 'إيجار جزء من المخزن', type: 'إيجارات', amt: 6000 },
      { d: '2026-01-28', src: 'بيع كرتون مستعمل', type: 'بيع مخلفات', amt: 2400 },
      { d: '2026-02-09', src: 'عمولة توزيع', type: 'عمولات', amt: 8500 },
      { d: '2026-02-22', src: 'إيجار جزء من المخزن', type: 'إيجارات', amt: 6000 },
      { d: '2026-03-04', src: 'خدمة تركيب لعملاء', type: 'خدمات', amt: 3600 }
    ];
    saveS_(S);
    return S.otherRevenue;
  }
  E.otherrevenue = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = orSeed_();
    var byType = {};
    list.forEach(function (r) { byType[r.type] = (byType[r.type] || 0) + r.amt; });
    var total = list.reduce(function (s, r) { return s + r.amt; }, 0);
    box.innerHTML = '<div class="e15-page e15-or">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">الإيرادات الأخرى ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.orExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.otherrevenue()">' + I.refresh + '</button>'
      + '<button class="e15-btn primary" onclick="ERP15.orToast()">' + I.plus + 'إيراد جديد</button>'
      + '</div></div>'
      + '<div class="e15-or-chips">'
      + Object.keys(byType).map(function (t) {
          return '<div class="chip"><span>' + E.esc(t) + '</span><b>' + E.money(byType[t]) + '</b></div>';
        }).join('')
      + '<div class="chip tot"><span>الإجمالي</span><b>' + E.money(total) + '</b></div>'
      + '</div>'
      + '<div class="e15-so-tblwrap"><table class="e15-tbl e15-or-tbl"><thead><tr>'
      + '<th>التاريخ</th><th>البيان</th><th>النوع</th><th class="num">المبلغ</th></tr></thead><tbody>'
      + list.map(function (r) {
          return '<tr><td>' + E.date(r.d) + '</td><td>' + E.esc(r.src) + '</td>'
            + '<td><span class="e15-or-tag">' + E.esc(r.type) + '</span></td>'
            + '<td class="num">' + E.money(r.amt) + '</td></tr>';
        }).join('')
      + '</tbody><tfoot><tr><td colspan="3">الإجمالي</td><td class="num">' + E.money(total) + '</td></tr></tfoot></table></div></div>';
    return true;
  };
  E.orExport = function () {
    return E.exportSheet('other-revenue', 'الإيرادات الأخرى', ['التاريخ', 'البيان', 'النوع', 'المبلغ'], [14, 30, 18, 16],
      orSeed_().map(function (r) { return [E.date(r.d), r.src, r.type, Math.round(r.amt * 100) / 100]; }));
  };
  E.orToast = function () {
    var t = document.createElement('div');
    t.className = 'e15-toast';
    t.textContent = 'تسجيل إيراد آخر متاح في النسخة الحقيقية — المعاينة على وضع تجريبي.';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  };

  /* ---------------- Loans (ERPNext v15: قروض المحل) ---------------- */
  function loanSeed_() {
    if (S.loans && S.loans.length) return S.loans;
    S.loans = [
      { n: 'قرض تمويل المخزون', bank: 'البنك الأهلي', amt: 300000, paid: 180000, inst: 24, done: 14, next: '2026-04-01', monthly: 12500 },
      { n: 'قرض أجهزة كاشير', bank: 'بنك مصر', amt: 60000, paid: 15000, inst: 12, done: 3, next: '2026-04-05', monthly: 5000 }
    ];
    saveS_(S);
    return S.loans;
  }
  E.advancesloans = function () {
    var box = document.getElementById('content');
    if (!box) return false;
    var list = loanSeed_();
    var rem = list.reduce(function (s, l) { return s + (l.amt - l.paid); }, 0);
    var monthly = list.reduce(function (s, l) { return s + l.monthly; }, 0);
    box.innerHTML = '<div class="e15-page e15-loan">'
      + '<div class="e15-crumb2"><a onclick="exOpenModule_(\'accounting\')">المحاسبة</a><span>›</span></div>'
      + '<div class="e15-head"><div class="e15-title">قروض المحل ' + DEMO_TAG + '</div>'
      + '<div class="e15-head-actions">'
      + '<button class="e15-btn" onclick="ERP15.loanExport()">' + I.download + 'تصدير Excel</button>'
      + '<button class="e15-ib" onclick="ERP15.advancesloans()">' + I.refresh + '</button>'
      + '</div></div>'
      + '<div class="e15-loan-sum"><div class="c"><span>إجمالي القروض</span><b>' + E.money(list.reduce(function (s, l) { return s + l.amt; }, 0)) + '</b></div>'
      + '<div class="c"><span>المتبقي</span><b>' + E.money(rem) + '</b></div>'
      + '<div class="c"><span>القسط الشهري</span><b>' + E.money(monthly) + '</b></div></div>'
      + '<div class="e15-loan-list">'
      + list.map(function (l) {
          var pct = Math.round(l.paid / l.amt * 100);
          return '<div class="e15-loan-card"><div class="h"><div class="n">' + E.esc(l.n) + '</div>'
            + '<div class="b">' + E.esc(l.bank) + '</div></div>'
            + '<div class="row"><span>قيمة القرض</span><b>' + E.money(l.amt) + '</b></div>'
            + '<div class="row"><span>المسدّد</span><b>' + E.money(l.paid) + '</b></div>'
            + '<div class="row"><span>المتبقي</span><b>' + E.money(l.amt - l.paid) + '</b></div>'
            + '<div class="bar"><i style="width:' + pct + '%"></i></div>'
            + '<div class="sub">' + l.done + ' من ' + l.inst + ' قسط · القسط ' + E.money(l.monthly) + ' · القادم ' + E.date(l.next) + '</div></div>';
        }).join('')
      + '</div></div>';
    return true;
  };
  E.loanExport = function () {
    return E.exportSheet('loans', 'قروض المحل', ['القرض', 'البنك', 'القيمة', 'المسدّد', 'المتبقي', 'القسط', 'القسط القادم'],
      [26, 18, 16, 16, 16, 14, 16],
      loanSeed_().map(function (l) { return [l.n, l.bank, l.amt, l.paid, l.amt - l.paid, l.monthly, E.date(l.next)]; }));
  };

  /* ---------------- emoji -> line SVG icons + required asterisk ---------------- */
  function svg_(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var EMO = {
    128176: svg_('<path d="M4 8h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 8 7 4h10l3 4"/><circle cx="12" cy="13" r="2.2"/>'),
    128181: svg_('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>'),
    128179: svg_('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>'),
    129534: svg_('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
    128196: svg_('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>'),
    128195: svg_('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>'),
    128210: svg_('<path d="M4 5h8a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13h6a2 2 0 0 0 2-2z"/>'),
    128230: svg_('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>'),
    128666: svg_('<path d="M3 7h10v9H3z"/><path d="M13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>'),
    127959: svg_('<path d="M4 20h16"/><path d="M6 20V9h12v11"/><path d="M6 9 12 4l6 5"/>'),
    128101: svg_('<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.6"/><path d="M17.5 19a5.5 5.5 0 0 0-3-4.9"/>'),
    128104: svg_('<circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>'),
    128100: svg_('<circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>'),
    128188: svg_('<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>'),
    128200: svg_('<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 15 4-4 3 2 5-6"/>'),
    128201: svg_('<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 9 4 4 3-2 5 6"/>'),
    128202: svg_('<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="10" width="3" height="7"/>'),
    9881: svg_('<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'),
    10133: svg_('<path d="M12 5v14M5 12h14"/>'),
    127981: svg_('<path d="M3 20h18"/><path d="M5 20V9l5 3V9l5 3V6l4 3v11"/>'),
    128199: svg_('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8.5" cy="12" r="2"/><path d="M14 11h4M14 14h4"/>'),
    128450: svg_('<path d="M4 7h6l2 2h8v9a1 1 0 0 1-1 1H4z"/>'),
    129518: svg_('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h.01M8 15h2M12 15h2"/>'),
    127991: svg_('<path d="M11 3h7a1 1 0 0 1 1 1v7l-9 9-8-8z"/><circle cx="15.5" cy="7.5" r="1.2"/>'),
    129485: svg_('<circle cx="12" cy="6" r="2.6"/><path d="M12 9v7M9 20l3-4 3 4M8 12h8"/>'),
    128203: svg_('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 11h6M9 15h4"/>'),
    128269: svg_('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.3-4.3"/>'),
    127968: svg_('<path d="m4 11 8-7 8 7"/><path d="M6 10v10h12V10"/>'),
    127974: svg_('<path d="M3 10 12 4l9 6"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5M15 19v-5"/>'),
    128274: svg_('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    9989: svg_('<path d="m5 13 4 4L19 7"/>'),
    128228: svg_('<path d="m4 12 16-8-6 16-2-6z"/>'),
    128260: svg_('<path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/>'),
    128722: svg_('<circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/><path d="M3 4h2l2.4 10h10L20 7H6"/>'),
    128221: svg_('<path d="M5 4h11l3 3v13H5z"/><path d="M9 10h7M9 14h5"/>'),
    128184: svg_('<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.8 1.8 0 0 1 0 3.6h-4"/>'),
    128212: svg_('<path d="M6 3h11l3 3v15H6z"/><path d="M9 8h8M9 12h8M9 16h5"/>'),
    9878: svg_('<path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7 2 14h6z"/><path d="M19 7l-3 7h6z"/><path d="M8 21h8"/>'),
    127963: svg_('<path d="M3 9 12 4l9 5"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 20h18"/>'),
    128194: svg_('<path d="M3 7h6l2 2h10v10H3z"/><path d="M3 7V5h5l2 2"/>'),
    128209: svg_('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 13h5M10 17h5"/>'),
    129309: svg_('<circle cx="12" cy="12" r="7"/><path d="M12 8v8M10 10h3a1.6 1.6 0 0 1 0 3.2h-3M10 13.2h3a1.6 1.6 0 0 1 0 3.2h-3"/>'),
    128091: svg_('<path d="M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M9 12h6"/>'),
    129330: svg_('<path d="M4 7h16v12H4z"/><path d="M4 11h16"/><circle cx="12" cy="15" r="2"/>'),
    127919: svg_('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
    128177: svg_('<path d="M5 4h9l5 5v11H5z"/><path d="M8 12h6M8 16h4"/><path d="m14 4 5 5"/>'),
    128214: svg_('<path d="M4 5h8a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13h6a2 2 0 0 0 2-2z"/>'),
  };
  function icons_(root) {
    (root || document).querySelectorAll('.nav-icon, .ex-mod-ico, .ex-ws-ico, .ex-gh-ico, .ex-t-ico, .ex-rail-i, .ex-um-ico').forEach(function (el) {
      if (el.getAttribute('data-e15ico')) return;
      var t = (el.textContent || '').trim();
      if (!t) return;
      var cp = t.codePointAt(0);
      var d = EMO[cp];
      if (!d && cp >= 8192) d = svg_('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>');
      if (!d) return;
      el.innerHTML = d;
      el.setAttribute('data-e15ico', '1');
      el.classList.add('e15-svgico');
    });
  }
  function stars_(root) {
    (root || document).querySelectorAll('#content label').forEach(function (l) {
      if (l.querySelector('.req-star')) return;
      var t = l.textContent || '';
      if (t.indexOf('*') === -1) return;
      l.textContent = t.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
      var s = document.createElement('span');
      s.className = 'req-star';
      s.textContent = '*';
      l.insertBefore(s, l.firstChild);
    });
  }
  var polishTimer = null;
  function polish_() {
    if (polishTimer) return;
    polishTimer = setTimeout(function () {
      polishTimer = null;
      try { icons_(); } catch (e) {}
      try { stars_(); } catch (e) {}
      try { labels_(); } catch (e) {}
      try { addNav_(); } catch (e) {}
    }, 120);
  }
  function labels_() {
    try {
      var FIX = { 'قوايم الأسعار': 'قوائم الأسعار', 'الاوردرات': 'الأوردرات' };
      document.querySelectorAll('#navList .nav-item span').forEach(function (s) {
        if (s.querySelector('svg')) return;
        var t = s.textContent.trim();
        if (FIX[t]) s.textContent = FIX[t];
      });
    } catch (e) {}
  }
  function addNav_() {
    try {
      var nav = document.getElementById('navList');
      if (!nav || nav.querySelector('[data-key="purchaseorders"]')) return;
      if (!nav.querySelector('[data-key="purchaserequests"]')) return;
      var d = document.createElement('div');
      d.className = 'nav-item';
      d.setAttribute('data-key', 'purchaseorders');
      d.setAttribute('onclick', "navigate('purchaseorders')");
      d.innerHTML = '<span class="nav-icon e15-svgico" data-e15ico="1">' + svg_('<path d="M4 6h11l4 4v8H4z"/><path d="M15 6v4h4"/><path d="M8 14h7"/>') + '</span><span>أوامر الشراء</span>';
      var anchor = nav.querySelector('[data-key="purchaserequests"]');
      anchor.parentNode.insertBefore(d, anchor);
    } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', polish_);
  window.addEventListener('load', polish_);
  try { new MutationObserver(polish_).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  try { setTimeout(function () { E.companyLoad(0); }, 0); } catch (e) {}

})();
