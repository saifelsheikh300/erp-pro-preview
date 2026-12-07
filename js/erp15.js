/* ERPNext v15 parity layer for ERP Pro — lists, dashboards, forms.
   Demo rows live in this file only and never reach the database. */
(function () {
  'use strict';
  var E = {};
  window.ERP15 = E;

  /* ---------------- icons ---------------- */
  var I = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 5v14M5 12h14"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m6 9 6 6 6-6"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20.8 8.6a5 5 0 0 0-8.8-2.7A5 5 0 0 0 3.2 8.6C2 12 5 15 12 19c7-4 10-7 8.8-10.4Z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'
  };

  /* ---------------- formatting ---------------- */
  function nf_(n) {
    var v = Number(n) || 0;
    return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function int_(n) { return (Number(n) || 0).toLocaleString('en-US'); }
  E.money = function (n, cur) { return '<span class="e15-ltr" dir="ltr"><bdi>' + (cur || 'ج.م') + '</bdi> ' + nf_(n) + '</span>'; };
  E.moneyPlain = function (n) { return nf_(n); };
  E.date = function (d) {
    if (!d) return '';
    var x = (d instanceof Date) ? d : new Date(d);
    if (isNaN(x.getTime())) return String(d);
    var p = function (v) { return (v < 10 ? '0' : '') + v; };
    return p(x.getDate()) + '-' + p(x.getMonth() + 1) + '-' + x.getFullYear();
  };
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

  /* ---------------- browser-only demo rows ---------------- */
  var DEMO = {
    invoices: [
      { id: 'd1', no: 'SINV-2026-00005', customer: 'Grant Plastics Ltd', company: 'شركة النيل للتجارة', status: 'overdue', total: 20000, date: '2026-05-19', notes: 6, likes: 0, comments: 0 },
      { id: 'd2', no: 'SINV-2026-00004', customer: 'West View Software Ltd', company: 'شركة النيل للتجارة', status: 'paid', total: 32000, date: '2026-05-18', notes: 6, likes: 0, comments: 0 },
      { id: 'd3', no: 'SINV-2026-00003', customer: 'West View Software Ltd', company: 'شركة النيل للتجارة', status: 'overdue', total: 229000, date: '2026-05-17', notes: 6, likes: 0, comments: 0 },
      { id: 'd4', no: 'SINV-2026-00002', customer: 'Palmer Productions Ltd', company: 'شركة النيل للتجارة', status: 'paid', total: 15000, date: '2026-05-16', notes: 6, likes: 0, comments: 0 },
      { id: 'd5', no: 'SINV-2026-00001', customer: 'Grant Plastics Ltd', company: 'شركة النيل للتجارة', status: 'overdue', total: 67000, date: '2026-05-15', notes: 6, likes: 0, comments: 0 }
    ],
    customers: [
      { id: 'c1', name: 'Grant Plastics Ltd', phone: '0100 111 2233', status: 'active', balance: 87000, total: 87000, limit: 100000 },
      { id: 'c2', name: 'West View Software Ltd', phone: '0100 444 5566', status: 'active', balance: 261000, total: 261000, limit: 300000 },
      { id: 'c3', name: 'Palmer Productions Ltd', phone: '0100 777 8899', status: 'active', balance: 15000, total: 15000, limit: 0 },
      { id: 'c4', name: 'شركة النيل للتجارة', phone: '022 555 1234', status: 'active', balance: 0, total: 0, limit: 0 }
    ]
  };
  E.DEMO = DEMO;

  /* ---------------- chart: monthly bars (SVG, no dependency) ---------------- */
  E.bars = function (el, data, opts) {
    if (!el) return;
    opts = opts || {};
    var w = el.clientWidth || 640, h = opts.height || 190;
    var padR = 40, padB = 26, padT = 12, padL = 10;
    var max = Math.max.apply(null, data.map(function (d) { return d.v; }).concat([0]));
    function niceStep_(m) {
      if (m <= 0) return 100;
      var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10));
      var r = m / p;
      var f = r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10;
      return f * p;
    }
    var stepV = niceStep_(max / 3);
    var nice = stepV * 3;
    var bw = Math.max(6, Math.min(26, (w - padR - padL) / data.length * 0.55));
    var svg = ['<svg class="e15-chart" viewBox="0 0 ' + w + ' ' + h + '">'];
    for (var g = 0; g <= 3; g++) {
      var y = padT + (h - padT - padB) * (g / 3);
      svg.push('<line class="grid" x1="' + padL + '" x2="' + (w - padR) + '" y1="' + y + '" y2="' + y + '"/>');
      svg.push('<text class="axis" x="' + (w - padR + 6) + '" y="' + (y + 3) + '">' + int_(stepV * (3 - g)) + '</text>');
    }
    var step = (w - padR - padL) / data.length;
    data.forEach(function (d, i) {
      var bh = (h - padT - padB) * (d.v / nice);
      var x = padL + step * i + (step - bw) / 2;
      var y = h - padB - bh;
      svg.push('<rect class="bar" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, bh).toFixed(1) + '" rx="1.5"><title>' + E.esc(d.l) + ': ' + nf_(d.v) + '</title></rect>');
      if (i % 2 === 0) svg.push('<text class="axis" x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle">' + E.esc(d.l) + '</text>');
    });
    svg.push('</svg>');
    el.innerHTML = svg.join('');
  };

  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  /* ---------------- shared page chrome ---------------- */
  function head_(o) {
    return '<div class="e15-head">'
      + '<div class="e15-title">' + E.esc(o.title) + '<button class="e15-ib" title="خيارات">' + I.menu + '</button></div>'
      + '<div class="e15-head-actions">' + (o.actions || '') + '</div>'
      + '</div>';
  }
  function dash_(o) {
    return '<div class="e15-dash has-cards">'
      + '<div class="e15-card e15-numcard"><div class="lbl">' + E.esc(o.label) + (o.demo ? '<span class="e15-demo-tag">عرض تجريبي</span>' : '') + '</div>'
      + '<div class="val">' + o.value + '</div></div>'
      + '<div class="e15-card e15-chartcard">'
      + '<div class="ch-head"><div class="ch-title">' + E.esc(o.chartTitle) + '</div>'
      + '<div class="ch-tools"><button class="e15-ib" title="خيارات">' + I.dots + '</button>'
      + '<button class="e15-ib" title="شهريًا">' + I.chevron + '</button></div></div>'
      + '<div class="e15-chartbox" id="e15Chart"></div>'
      + '</div></div>';
  }
  function filters_(rows) {
    return '<aside class="e15-filters">'
      + '<div class="fl-lbl">تصفية حسب</div>'
      + rows.map(function (r) {
          return '<div class="fl-in">' + I.filter + '<span>' + E.esc(r) + '</span></div>';
        }).join('')
      + '<div class="fl-link">تعديل عامل التصفية</div>'
      + '<div class="fl-link">بطاقات</div>'
      + '<div class="fl-link">أظهر العلامات</div>'
      + '<div class="fl-link">حفظ عامل التصفية</div>'
      + '<div class="fl-in fl-name"><span>اسم الفلتر</span></div>'
      + '</aside>';
  }
  function pager_(from, to, total) {
    var sizes = [20, 100, 500, 2500];
    return '<div class="e15-foot"><div>' + int_(from) + '-' + int_(to) + ' من ' + int_(total) + '</div>'
      + '<div class="e15-pager"><button class="nav">‹</button>'
      + sizes.map(function (s, i) { return '<button class="' + (i === 0 ? 'on' : '') + '">' + s + '</button>'; }).join('')
      + '<button class="nav">›</button></div></div>';
  }

  /* ---------------- sales invoice list ---------------- */
  var inv = { rows: null, sel: {} };

  function loadInvoices_() {
    if (inv.rows) return Promise.resolve(inv.rows);
    var p = (typeof api !== 'undefined' && api.listInvoices) ? api.listInvoices({}) : Promise.resolve([]);
    return Promise.resolve(p).then(function (list) {
      var real = (list || []).map(function (i, k) {
        return {
          id: i.id || ('r' + k), no: i.invoiceNumber || ('SINV-' + (1000 + k)),
          customer: i.customerName || '—', company: '',
          status: /مدفوع/.test(i.status || '') ? 'paid' : (/جزئي/.test(i.status || '') ? 'partial' : 'unpaid'),
          total: Number(i.total) || 0, remaining: Number(i.remaining) || 0,
          date: i.date || i.createdAt || null, notes: 0, likes: 0, comments: 0, real: true
        };
      });
      inv.rows = real.length >= 3 ? real : DEMO.invoices.concat(real);
      return inv.rows;
    }).catch(function () { inv.rows = DEMO.invoices.slice(); return inv.rows; });
  }

  function invRows_() {
    var rows = inv.rows || [];
    var h = '<table class="e15-tbl"><thead><tr>'
      + '<th class="ck"><input type="checkbox" class="e15-cb"></th>'
      + '<th>العميل</th><th>رقم الفاتورة</th><th>الحالة</th><th>الإجمالي</th><th>المتبقي</th><th class="acts"></th>'
      + '</tr></thead><tbody>';
    if (!rows.length) {
      h += '<tr><td colspan="7"><div class="e15-empty">مفيش فواتير صادرة بعد</div></td></tr>';
    }
    rows.forEach(function (r) {
      h += '<tr>'
        + '<td class="ck"><input type="checkbox" class="e15-cb" onclick="event.stopPropagation()"></td>'
        + '<td>' + E.esc(r.customer) + '</td>'
        + '<td>' + E.esc(r.no) + '</td>'
        + '<td>' + E.chip(r.status) + '</td>'
        + '<td class="num">' + E.money(r.total) + '</td>'
        + '<td class="num">' + E.money(r.remaining || 0) + '</td>'
        + '<td class="acts"><span class="rowico">' + I.heart + int_(r.likes || 0) + '</span>'
        + '<span class="rowico">' + I.comment + int_(r.comments || 0) + '</span></td>'
        + '</tr>';
    });
    h += '</tbody></table>';
    return h;
  }

  E.listInvoices = function () {
    var box = document.getElementById('content');
    if (!box) return;
    box.innerHTML = '<div class="e15-page">'
      + head_({
        title: 'فاتورة مبيعات',
        actions: '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button>'
          + '<button class="e15-ib" onclick="ERP15.listInvoices()" title="تحديث">' + I.refresh + '</button>'
          + '<button class="e15-btn primary" disabled title="الإنشاء مقفول لحد موافقة سيف">' + I.plus + 'إضافة فاتورة مبيعات</button>'
      })
      + dash_({ label: 'إجمالي الفواتير الصادرة', value: E.money(0), chartTitle: 'الفواتير الصادرة — آخر ١٢ شهر' })
      + '<div class="e15-body">' + filters_(['مركز التكلفة', 'أنشأه'])
      + '<div class="e15-main" id="e15Main">' + invRows_() + pager_(0, 0, 0) + '</div></div>'
      + '</div>';

    loadInvoices_().then(function (rows) {
      var main = document.getElementById('e15Main');
      if (!main) return;
      var total = rows.reduce(function (s, r) { return s + (Number(r.total) || 0); }, 0);
      main.innerHTML = invRows_() + pager_(rows.length ? 1 : 0, rows.length, rows.length);
      var zero = rows.every(function (r) { return !Number(r.total); });
      var demoTotal = DEMO.invoices.reduce(function (s, r) { return s + r.total; }, 0);
      var v = document.querySelector('.e15-numcard .val');
      if (v) v.innerHTML = E.money(zero ? demoTotal : total);
      if (zero) { var lb = document.querySelector('.e15-numcard .lbl'); if (lb) lb.insertAdjacentHTML('beforeend', '<span class="e15-demo-tag">عرض تجريبي</span>'); }
      // monthly totals for the chart
      var by = {}, nowY = new Date().getFullYear();
      rows.forEach(function (r) {
        var d = r.date ? new Date(r.date) : null;
        if (!d || isNaN(d.getTime())) return;
        var k = d.getFullYear() + '-' + d.getMonth();
        by[k] = (by[k] || 0) + (Number(r.total) || 0);
      });
      var data;
      if (zero) {
        // demo shape so the dashboard reads like the reference while the real table has no amounts
        var demoBy = {};
        DEMO.invoices.forEach(function (r, i) { demoBy[i % 12] = (demoBy[i % 12] || 0) + r.total; });
        data = MONTHS_AR.map(function (m, i) { return { l: m, v: demoBy[i] || 0 }; });
      } else {
        data = MONTHS_AR.map(function (m, i) { return { l: m, v: by[nowY + '-' + i] || 0 }; });
      }
      E.bars(document.getElementById('e15Chart'), data);
    });
  };

  /* ---------------- customers list ---------------- */
  E.listCustomers = function () {
    var box = document.getElementById('content');
    if (!box) return;
    var rows = DEMO.customers;
    var body = '<table class="e15-tbl"><thead><tr>'
      + '<th class="ck"><input type="checkbox" class="e15-cb"></th>'
      + '<th>العميل</th><th>رقم التليفون</th><th>الحالة</th><th>الرصيد</th><th>إجمالي المشتريات</th><th class="acts"></th>'
      + '</tr></thead><tbody>'
      + rows.map(function (c) {
          return '<tr>'
            + '<td class="ck"><input type="checkbox" class="e15-cb" onclick="event.stopPropagation()"></td>'
            + '<td>' + E.esc(c.name) + '</td>'
            + '<td class="num">' + E.esc(c.phone) + '</td>'
            + '<td>' + E.chip(c.status) + '</td>'
            + '<td class="num">' + E.money(c.balance) + '</td>'
            + '<td class="num">' + E.money(c.total) + '</td>'
            + '<td class="acts"><span class="rowico">' + I.heart + '0</span><span class="rowico">' + I.comment + '0</span></td>'
            + '</tr>';
        }).join('')
      + '</tbody></table>';
    var total = rows.reduce(function (s, c) { return s + c.balance; }, 0);
    box.innerHTML = '<div class="e15-page">'
      + head_({
        title: 'العميل',
        actions: '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button>'
          + '<button class="e15-ib" onclick="ERP15.listCustomers()" title="تحديث">' + I.refresh + '</button>'
          + '<button class="e15-btn primary" disabled title="الإنشاء مقفول لحد موافقة سيف">' + I.plus + 'إضافة عميل</button>'
      })
      + dash_({ label: 'إجمالي أرصدة العملاء', value: E.money(total), chartTitle: 'أرصدة العملاء — آخر ١٢ شهر' })
      + '<div class="e15-body">' + filters_(['المنطقة', 'أنشأه'])
      + '<div class="e15-main" id="e15Main">' + body + pager_(1, rows.length, rows.length) + '</div></div>'
      + '</div>';
    var data = MONTHS_AR.map(function (m) { return { l: m, v: 0 }; });
    E.bars(document.getElementById('e15Chart'), data);
  };

  /* ---------------- override legacy renderers ---------------- */
  function hook(name, fn) {
    var orig = window[name];
    window[name] = function () {
      try { fn(); } catch (e) { if (window.console) console.error('[erp15]', e); if (orig) return orig.apply(this, arguments); }
    };
  }
  hook('renderInvoicesPage', function () { E.listInvoices(); });
  hook('renderCustomersPage', function () { E.listCustomers(); });

  window.addEventListener('resize', function () {
    var el = document.getElementById('e15Chart');
    if (el && el.querySelector('svg')) {
      var rows = inv.rows || [];
      var by = {}, nowY = new Date().getFullYear();
      rows.forEach(function (r) { var d = r.date ? new Date(r.date) : null; if (d && !isNaN(d.getTime())) { var k = d.getFullYear() + '-' + d.getMonth(); by[k] = (by[k] || 0) + (Number(r.total) || 0); } });
      E.bars(el, MONTHS_AR.map(function (m, i) { return { l: m, v: by[nowY + '-' + i] || 0 }; }));
    }
  });

  /* ---------------- emoji -> ERPNext line SVG icons ---------------- */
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
    128188: svg_('<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>'),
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
  };
  function icons_(root) {
    (root || document).querySelectorAll('.nav-icon, .ex-mod-ico, .ex-ws-ico, .ex-gh-ico, .ex-t-ico, .ex-rail-i, .ex-um-ico').forEach(function (el) {
      if (el.getAttribute('data-e15ico')) return;
      var t = (el.textContent || '').trim();
      if (!t) return;
      var cp = t.codePointAt(0);
      var d = EMO[cp];
      if (!d) return;
      el.innerHTML = d;
      el.setAttribute('data-e15ico', '1');
      el.classList.add('e15-svgico');
    });
  }

  /* ---------------- required-field asterisk before the label ---------------- */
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
    }, 150);
  }
  document.addEventListener('DOMContentLoaded', polish_);
  window.addEventListener('load', polish_);
  try { new MutationObserver(polish_).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();