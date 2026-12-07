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
    dots: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.3-4.3"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M4 18h16"/></svg>',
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

  /* ---------------- browser-only store (localStorage, never the database) ---------------- */
  var KEY = 'erp15_store_v1';
  function seed_() {
    var mk = function (id, no, customer, company, date, due, status, items) {
      return { id: id, no: no, customer: customer, company: company, date: date, due: due, status: status,
               items: items, notes: 6, likes: 0, comments: 0, createdBy: 'سيف' };
    };
    return {
      invoices: [
        mk('d1', 'SINV-2026-00005', 'Grant Plastics Ltd', 'شركة النيل للتجارة', '2026-05-19', '2026-06-18', 'overdue',
           [{ n: 'Smartphone', q: 20, r: 1000 }, { n: 'Book', q: 10, r: 0 }]),
        mk('d2', 'SINV-2026-00004', 'West View Software Ltd', 'شركة النيل للتجارة', '2026-05-18', '2026-06-17', 'paid',
           [{ n: 'Laptop', q: 40, r: 800 }]),
        mk('d3', 'SINV-2026-00003', 'West View Software Ltd', 'شركة النيل للتجارة', '2026-05-17', '2026-06-16', 'overdue',
           [{ n: 'Television', q: 254, r: 900 }]),
        mk('d4', 'SINV-2026-00002', 'Palmer Productions Ltd', 'شركة النيل للتجارة', '2026-05-16', '2026-06-15', 'paid',
           [{ n: 'Coffee Mug', q: 17, r: 890 }]),
        mk('d5', 'SINV-2026-00001', 'Grant Plastics Ltd', 'شركة النيل للتجارة', '2026-05-15', '2026-06-14', 'overdue',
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
      out.push('<rect class="bar" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, bh).toFixed(1) + '" rx="1.5"><title>' + E.esc(d.l) + ': ' + nf_(d.v) + '</title></rect>');
      if (i % 2 === 0) out.push('<text class="axis" x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle">' + E.esc(d.l) + '</text>');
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

  /* ---------------- chrome ---------------- */
  var DEMO_TAG = '<span class="e15-demo-tag">وضع تجريبي — البيانات محلية</span>';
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
      + '<label class="fl-in"><span class="fl-ico">' + I.search + '</span>'
      + '<input id="e15Q" type="text" placeholder="بحث" value="' + E.esc(q || '') + '" oninput="ERP15.search(this.value)"></label>'
      + rows.map(function (r) { return '<div class="fl-in">' + I.filter + '<span>' + E.esc(r) + '</span></div>'; }).join('')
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
    var h = '<table class="e15-tbl"><thead><tr>'
      + '<th class="ck"><input type="checkbox" class="e15-cb" onclick="ERP15.all(this)"></th>'
      + th_('customer', 'العميل') + th_('no', 'رقم الفاتورة') + th_('date', 'التاريخ')
      + th_('status', 'الحالة') + th_('total', 'الإجمالي', 'num') + '<th class="acts"></th></tr></thead><tbody>';
    if (!rows.length) h += '<tr><td colspan="7"><div class="e15-empty">مفيش فواتير مطابقة</div></td></tr>';
    rows.forEach(function (r) {
      var tot = E.total(r);
      h += '<tr onclick="ERP15.openInvoice(\'' + r.id + '\')">'
        + '<td class="ck"><input type="checkbox" class="e15-cb" ' + (L.sel[r.id] ? 'checked' : '') + ' onclick="event.stopPropagation();ERP15.sel(\'' + r.id + '\',this.checked)"></td>'
        + '<td>' + E.esc(r.customer) + '</td><td>' + E.esc(r.no) + '</td><td class="num">' + E.date(r.date) + '</td>'
        + '<td>' + E.chip(r.status) + '</td><td class="num">' + E.money(tot) + '</td>'
        + '<td class="acts"><span class="rowico">' + I.heart + int_(r.likes || 0) + '</span>'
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
    var box = document.getElementById('content');
    if (!box) return;
    box.innerHTML = '<div class="e15-page">'
      + head_({
        title: 'فاتورة مبيعات', badge: DEMO_TAG,
        actions: '<button class="e15-btn" onclick="ERP15.exportCsv()">' + I.download + 'تصدير</button>'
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
  E.exportCsv = function () {
    var rows = rows_();
    var csv = '\ufeffرقم الفاتورة,العميل,التاريخ,الحالة,الإجمالي\n' + rows.map(function (r) {
      return [r.no, r.customer, E.date(r.date), (CHIP[r.status] || [r.status])[0], E.moneyPlain(E.total(r))].join(',');
    }).join('\n');
    var a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'sales-invoices.csv';
    document.body.appendChild(a); a.click(); a.remove();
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
      + field_('العملة', 'f_cur', 'EGP', { options: [['EGP', 'جنيه مصري (EGP)'], ['USD', 'دولار (USD)']] })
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
  E.printInvoice = function () { try { window.print(); } catch (e) {} };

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
        actions: '<button class="e15-btn">عرض منسدل ' + I.chevron + '</button>'
          + '<button class="e15-ib" onclick="ERP15.listCustomers()">' + I.refresh + '</button>'
          + '<button class="e15-btn primary">' + I.plus + 'إضافة عميل</button>' })
      + dash_({ label: 'إجمالي أرصدة العملاء', value: E.money(rows.reduce(function (s, c) { return s + c.balance; }, 0)), chartTitle: 'أرصدة العملاء — آخر ١٢ شهر' })
      + '<div class="e15-body">' + filters_(['المنطقة', 'أنشأه'], '')
      + '<div class="e15-main">' + body + pager_(1, rows.length, rows.length) + '</div></div></div>';
    E.bars(document.getElementById('e15Chart'), MONTHS_AR.map(function (m) { return { l: m, v: 0 }; }));
  };

  /* ---------------- hooks ---------------- */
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
    if (el) E.bars(el, monthly_(S.invoices));
  });
})();
