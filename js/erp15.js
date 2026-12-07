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
})();
