/* منظومة shell: full sidebar tree + top bar + hamburger + navigation hubs.
   Skin/navigation only — every screen function stays in erp15.js. */
(function () {
  'use strict';
  var E = window.ERP15 = window.ERP15 || {};
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var IC = {
    dash: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    sales: '<path d="M4 19V9m5 10V5m5 14v-7m5 7V8"/>',
    cart: '<circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/><path d="M3 4h2l2.2 9.2h10L20 7H6"/>',
    box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    truck: '<path d="M3 7h10v9H3z"/><path d="M13 11h4l3 3v2h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    pos: '<rect x="4" y="3" width="16" height="12" rx="2"/><path d="M8 21h8M12 15v6"/>',
    money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>',
    book: '<path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    users: '<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.6"/><path d="M17.5 19a5.5 5.5 0 0 0-3-4.9"/>',
    hr: '<circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>',
    factory: '<path d="M3 20h18V10l-5 3V10l-5 3V7L3 10z"/>',
    project: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>',
    asset: '<path d="M3 9 12 4l9 5"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 20h18"/>',
    quality: '<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8z"/>',
    store: '<path d="M4 9h16l-1.4 10H5.4z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
    support: '<path d="M12 3a8 8 0 0 1 8 8v4a3 3 0 0 1-3 3h-2"/><path d="M4 12a8 8 0 0 1 4-6.9"/><rect x="2.5" y="11" width="3.5" height="5" rx="1.4"/><rect x="18" y="11" width="3.5" height="5" rx="1.4"/>',
    report: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="10" width="3" height="7"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.5 2.4 2.5 13.6 0 16M12 4c-2.5 2.4-2.5 13.6 0 16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chev: '<path d="m9 6 6 6-6 6"/>'
  };
  /* k = screen key in erp15.js;  k:'#hub' → navigation hub;  k:null → under construction */
  function I(k, n) { return { k: k, n: n }; }
  function S(n, sub) { return { n: n, sub: sub }; }

  var GROUPS = [
    { n: 'لوحة التحكم', ic: IC.dash, k: 'desktop', kids: [] },
    { n: 'المبيعات', ic: IC.sales, kids: [
      I('customers', 'العملاء'), I('quotations', 'عروض الأسعار'), I('orders', 'أوامر البيع'),
      I(null, 'إذونات التسليم'), I('invoices', 'فواتير المبيعات'), I(null, 'إشعارات دائنة'),
      I(null, 'فاتورة نقدية'), I(null, 'مناديب المبيعات'), I(null, 'فرق المبيعات'),
      I(null, 'مصروفات المناديب'), I('#hubsales', 'إعدادات المبيعات')] },
    { n: 'المشتريات', ic: IC.cart, kids: [
      I('suppliers', 'الموردون'), I('purchaseorders', 'أوامر الشراء'), I(null, 'إذونات الاستلام'),
      I(null, 'فواتير المشتريات'), I(null, 'إشعارات مدينة'), I('expenses', 'مصروفات نقدية'),
      I('#hubproc', 'إعدادات المشتريات')] },
    { n: 'المخزون', ic: IC.box, kids: [
      I('inventory', 'الأصناف'), I(null, 'طلبات المواد'), I(null, 'الأذون المخزنية'), I(null, 'الجرد'),
      I(null, 'تحميل المندوب'), I(null, 'تسوية عهدة المندوبين'), I(null, 'تسوية المخزون'),
      I('warehouses', 'المستودعات'), I(null, 'السيريالات'), I(null, 'التشغيلات'),
      I(null, 'تنبيهات المخزون'), I(null, 'إعدادات المخزون')] },
    { n: 'إدارة الأسطول', ic: IC.truck, kids: [
      I(null, 'السائقين'), I(null, 'المركبات'), I(null, 'رحلات التوصيل'), I(null, 'تحميل مخزون المركبة'),
      I(null, 'تسوية الرحلات'), I(null, 'تسوية الناقل'), I(null, 'إعدادات الأسطول')] },
    { n: 'نقاط البيع', ic: IC.pos, kids: [
      I('pos', 'شاشة البيع'), I(null, 'فتح نقطة البيع'), I(null, 'إقفال نقطة البيع'),
      I(null, 'فواتير نقاط البيع'), I(null, 'سجل دمج الفواتير'), I(null, 'إعدادات نقاط البيع')] },
    { n: 'المالية', ic: IC.money, kids: [
      I(null, 'سندات القبض والصرف'), I('treasury', 'الحسابات البنكية والخزائن'), I(null, 'المستفيدون'),
      I(null, 'أوامر الدفع'), I('pettycash', 'عهد الموظفين'), I(null, 'تسليم نقدية المناديب'),
      I(null, 'التسوية البنكية'), I(null, 'تسوية المدفوعات'), I(null, 'إلغاء التسوية'),
      I('capital', 'حقوق الملكية وتوزيع الأرباح'), I('#hubfin', 'إعدادات المالية')] },
    { n: 'المحاسبة', ic: IC.book, kids: [
      I('journal', 'قيود اليومية'), I('accounts', 'شجرة الحسابات'), I('costcenters', 'مراكز التكلفة'),
      I(null, 'خطابات المطالبة'), I('#hubacc', 'إعدادات المحاسبة')] },
    { n: 'إدارة العملاء', ic: IC.users, kids: [
      I(null, 'لوحة التحكم'), I(null, 'العملاء المحتملون'), I(null, 'الصفقات'),
      I(null, 'المنتجات والخدمات'), I(null, 'جهات الاتصال'), I(null, 'أعضاء الفريق'),
      I(null, 'الحسابات'),
      S('الأنشطة', [I(null, 'المهام'), I(null, 'الملاحظات'), I(null, 'سجل المكالمات'), I(null, 'التقويم')]),
      S('الأدوات', [I(null, 'مسار المبيعات'), I(null, 'عملاء الويب'), I(null, 'استيراد'),
        I(null, 'تصدير'), I(null, 'إعدادات إدارة العملاء')])] },
    { n: 'الموارد البشرية', ic: IC.hr, kids: [
      I(null, 'الموظفون'), I(null, 'الإجازات والحضور'), I(null, 'مسيرات الرواتب'),
      I(null, 'صرف الرواتب'), I(null, 'الخصومات والجزاءات'), I(null, 'طلبات الموظفين'),
      S('إعدادات الرواتب', [I(null, 'قسائم الرواتب'), I(null, 'مكافأة نهاية الخدمة')]),
      S('دورة حياة الموظف', [I(null, 'الوظائف المتاحة'), I(null, 'المتقدمون'), I(null, 'عروض العمل'),
        I(null, 'التعيين'), I(null, 'قوالب تهيئة الموظفين'), I(null, 'التنقلات'), I(null, 'الترقيات'),
        I(null, 'إنهاء الخدمة'), I(null, 'التقييمات'), I(null, 'الدورات التدريبية'),
        I(null, 'إعدادات الموارد البشرية')])] },
    { n: 'التصنيع', ic: IC.factory, kids: [
      I(null, 'تكلفة الصنف'), I(null, 'بدء التشغيل'), I(null, 'أوامر التشغيل المرحلية'),
      I(null, 'أوامر التشغيل'), I(null, 'منصة ورشة العمل'),
      S('إعدادات التصنيع المتقدمة', [I(null, 'قائمة المواد'), I(null, 'خطط الإنتاج'),
        I(null, 'بطاقات العمل'), I(null, 'جداول الصيانة'), I(null, 'سجلات الصيانة'),
        I(null, 'أوامر إعادة التصنيع'), I(null, 'سجلات التوقف'), I(null, 'إعدادات التصنيع')])] },
    { n: 'المشاريع', ic: IC.project, kids: [
      I(null, 'المشاريع'), I(null, 'المهام'), I(null, 'سجلات الوقت'), I(null, 'الميزانيات'),
      I(null, 'إعدادات المشاريع')] },
    { n: 'الأصول', ic: IC.asset, kids: [
      I(null, 'الأصول'), I(null, 'حركة الأصول'), I(null, 'إصلاحات الأصول'),
      I(null, 'تعديل قيمة الأصول'), I(null, 'رسملة الأصول'),
      S('الصيانة', [I(null, 'صيانة الأصول'), I(null, 'سجلات الصيانة'), I(null, 'إعدادات الأصول')])] },
    { n: 'الجودة', ic: IC.quality, soon: true, kids: [] },
    { n: 'الربط مع المتاجر', ic: IC.store, kids: [I(null, 'الربط مع المتاجر')] },
    { n: 'الدعم', ic: IC.support, soon: true, kids: [] },
    { n: 'التقارير', ic: IC.report, kids: [I('#hubreports', 'التقارير')] },
    { n: 'بيانات رئيسية', ic: IC.data, kids: [I(null, 'العناوين'), I(null, 'الدول والمدن')] }
  ];

  /* navigation hubs — pure links, no business logic */
  var HUBS = {
    '#hubreports': { t: 'التقارير', s: 'كل تقارير النظام في مكان واحد', items: [
      ['trialbalance', 'ميزان المراجعة'], ['balancesheet', 'الميزانية العمومية'],
      ['customerstatement', 'كشف حساب عميل'], ['salesanalytics', 'تحليل المبيعات'],
      ['inventory', 'رصيد المخزون']] },
    '#hubacc': { t: 'إعدادات المحاسبة', s: 'أرصدة أول المدة والفترات والعملات', items: [
      ['openingbalances', 'أرصدة أول مدة'], ['periods', 'قفل الفترات'], ['currencies', 'العملات وأسعار الصرف']] },
    '#hubfin': { t: 'إعدادات المالية', s: 'الشيكات والقروض والإيرادات الأخرى', items: [
      ['checks', 'الشيكات'], ['otherrevenue', 'الإيرادات الأخرى'], ['advancesloans', 'القروض والسلف'],
      ['recyclebin', 'سلة المحذوفات']] },
    '#hubsales': { t: 'إعدادات المبيعات', s: 'قوائم الأسعار وسلة المحذوفات', items: [
      ['pricelists', 'قوائم الأسعار'], ['recyclebin', 'سلة المحذوفات']] },
    '#hubsettings': { t: 'الإعدادات', s: 'بيانات الشركة والضرائب والمستخدمين', items: [
      ['#company', 'معلومات الشركة'], ['#hubsales', 'إعدادات المبيعات'], ['#hubproc', 'إعدادات المشتريات'],
      ['#hubacc', 'إعدادات المحاسبة'], ['#hubfin', 'إعدادات المالية']] },
    '#hubproc': { t: 'إعدادات المشتريات', s: 'طلبات الشراء والموافقات', items: [
      ['purchaserequests', 'طلبات الشراء والموافقات']] }
  };

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var open = LS.get('mz_open', { 'المحاسبة': true });
  var active = LS.get('mz_active', 'journal');
  var crumbs = LS.get('mz_crumb', { g: 'المحاسبة', n: 'قيود اليومية' });

  function row(it, gi, depth) {
    if (it.sub) {
      var openKey = gi + '|' + it.n;
      var isOpen = !!open[openKey];
      return '<div class="mz-subgrp' + (isOpen ? ' open' : '') + '" data-sub="' + openKey + '">'
        + '<span class="lab">' + it.n + '</span><span class="chev">' + svg(IC.chev) + '</span></div>'
        + (isOpen ? it.sub.map(function (c) { return row(c, gi, depth + 1); }).join('') : '');
    }
    return '<div class="mz-it' + (active === (it.k || ('soon:' + it.n)) ? ' on' : '') + '" data-k="' + (it.k || '') + '" data-n="' + it.n + '" data-g="' + gi + '" style="--d:' + depth + '">'
      + '<span class="tx">' + it.n + '</span>'
      + '<button class="mz-plus" title="سجل جديد">' + svg(IC.plus) + '</button></div>';
  }

  function render() {
    if (!document.body.classList.contains('mz')) return;
    var old = document.getElementById('mzSide');
    if (old) old.remove();
    var side = document.createElement('aside');
    side.id = 'mzSide';
    side.className = 'mz-side';
    var collapsed = document.body.classList.contains('side-collapsed');
    if (collapsed) {
      side.innerHTML = '<div class="brand"><div class="logo">م</div></div>'
        + '<div class="company"><span class="av">E</span></div>'
        + '<div class="groups">' + GROUPS.map(function (g, i) {
            return '<div class="mz-grp ico' + (g.k && active === g.k ? ' on' : '') + '" data-grp="' + i + '" title="' + g.n + '">' + svg(g.ic) + '</div>';
          }).join('') + '</div>'
        + '<div class="foot"><div class="row" data-foot="settings" title="الإعدادات">' + svg(IC.gear) + '</div>'
        + '<div class="row mz-collapse-row" data-foot="collapse" title="توسيع القائمة الجانبية">'
        + svg('<path d="M9 6l6 6-6 6"/><path d="M4 4v16"/>') + '</div></div>';
      document.body.appendChild(side);
      side.querySelectorAll('.mz-grp').forEach(function (el) {
        el.addEventListener('click', function () {
          var g = GROUPS[+el.getAttribute('data-grp')];
          if (g.k) { go(g.k, g.n, g.n); return; }
          var first = null;
          (function find(kids) { (kids || []).forEach(function (k) { if (!first && k.k) first = k; if (k.sub) find(k.sub); }); })(g.kids);
          if (first) go(first.k, first.n, g.n); else go(null, g.n, g.n);
        });
      });
      side.querySelectorAll('[data-foot]').forEach(function (el) {
        el.addEventListener('click', function () {
          var f = el.getAttribute('data-foot');
          if (f === 'settings') go('#hubsettings', 'الإعدادات', 'الإعدادات');
          else { document.body.classList.remove('side-collapsed'); LS.set('mz_collapsed', false); render(); }
        });
      });
      return;
    }
    var groups = GROUPS.map(function (g, i) {
      var isOpen = !!open[g.n];
      var kids = isOpen ? (g.kids || []).map(function (k) { return row(k, i, 0); }).join('') : '';
      return '<div class="mz-grp' + (isOpen ? ' open' : '') + (g.k && active === g.k ? ' on' : '') + '" data-grp="' + i + '">'
        + svg(g.ic) + '<span class="lab">' + g.n + '</span>'
        + (g.soon ? '<span class="mz-soonchip">قريباً</span>' : '')
        + ((g.kids && g.kids.length) ? '<span class="chev">' + svg(IC.chev) + '</span>' : '')
        + '</div>' + kids;
    }).join('');
    side.innerHTML = '<div class="brand"><div class="logo">م</div><div><div class="t">منظومة</div><div class="s">MANZUMA</div></div></div>'
      + '<div class="company"><span>Elsharkawy</span><span class="av">E</span></div>'
      + '<div class="groups">' + groups + '</div>'
      + '<div class="foot"><div class="row" data-foot="settings">' + svg(IC.gear) + '<span>الإعدادات</span></div>'
      + '<div class="row" data-foot="lang">' + svg(IC.globe) + '<span>English</span></div>'
      + '<div class="row mz-collapse-row" data-foot="collapse" title="طي القائمة الجانبية">'
      + svg('<path d="M15 6l-6 6 6 6"/><path d="M20 4v16"/>') + '<span>طي القائمة</span></div></div>';
    document.body.appendChild(side);

    side.querySelectorAll('.mz-grp').forEach(function (el) {
      el.addEventListener('click', function () {
        var g = GROUPS[+el.getAttribute('data-grp')];
        if (g.k) { go(g.k, g.n, g.n); return; }
        if (!g.kids || !g.kids.length) { open[g.n] = !open[g.n]; LS.set('mz_open', open); go(null, g.n, g.n); return; }
        open[g.n] = !open[g.n]; LS.set('mz_open', open); render();
      });
    });
    side.querySelectorAll('.mz-subgrp').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var k = el.getAttribute('data-sub');
        open[k] = !open[k]; LS.set('mz_open', open); render();
      });
    });
    side.querySelectorAll('.mz-it').forEach(function (el) {
      el.addEventListener('click', function () { go(el.getAttribute('data-k') || null, el.getAttribute('data-n'), GROUPS[+el.getAttribute('data-g')].n); });
      var plus = el.querySelector('.mz-plus');
      if (plus) plus.addEventListener('click', function (e) {
        e.stopPropagation();
        var k = el.getAttribute('data-k');
        go(k || null, el.getAttribute('data-n'), GROUPS[+el.getAttribute('data-g')].n);
        if (k && k.charAt(0) !== '#') setTimeout(function () { clickNew(); }, 300);
      });
    });
    side.querySelectorAll('[data-foot]').forEach(function (el) {
      el.addEventListener('click', function () {
        var f = el.getAttribute('data-foot');
        if (f === 'settings') go('#hubsettings', 'الإعدادات', 'الإعدادات');
        else if (f === 'collapse') {
          document.body.classList.toggle('side-collapsed');
          LS.set('mz_collapsed', document.body.classList.contains('side-collapsed'));
          render();
        }
        else toast('واجهة English هتتفعّل مع ملفات الترجمة');
      });
    });
    setCrumb(crumbs.g, crumbs.n);
  }

  function setCrumb(g, n) {
    var c = document.getElementById('mzCrumb');
    if (c) c.innerHTML = '<span>' + g + '</span><i>/</i><b>' + n + '</b>';
  }

  function clickNew() {
    try {
      var btns = [].slice.call(document.querySelectorAll('#app button, #app .e15-btn, #app .e15-ib'));
      var b = btns.filter(function (x) { return x.offsetParent && /جديد|إضافة|إنشاء|قيد جديد|فاتورة جديدة/.test(x.textContent || ''); })[0];
      if (b) b.click(); else toast('الشاشة دي ملهاش زر إنشاء بعد');
    } catch (e) {}
  }

  function toast(msg) {
    try {
      if (E.acToast) return E.acToast(msg);
      var t = document.createElement('div');
      t.className = 'e15-toast';
      t.textContent = msg;
      document.body.appendChild(t);
      setTimeout(function () { t.remove(); }, 2600);
    } catch (e) {}
  }

  function go(k, label, group) {
    active = k || ('soon:' + label);
    crumbs = { g: group, n: label };
    LS.set('mz_active', active); LS.set('mz_crumb', crumbs);
    render();
    try {
      if (k && HUBS[k]) return hub(k);
      if (k === 'desktop' && E.dashboard) { E.dashboard(); return; }
      if (k && k.charAt(0) !== '#') { window.navigate(k); return; }
      if (!k) return soon(label, group);
      hub(k);
    } catch (e) { soon(label, group); }
  }

  function app() { return document.getElementById('app'); }

  function hub(k) {
    var h = HUBS[k];
    if (!h) return soon('الإعدادات', 'الإعدادات');
    var cards = h.items.map(function (it) {
      return '<div class="mz-hubcard" onclick="ERP15.mzGo(\'' + it[0] + '\',\'' + it[1] + '\',\'' + h.t + '\')"><div class="ic">' + svg(IC.report) + '</div>'
        + '<div class="tx"><b>' + it[1] + '</b><span>اضغط للفتح</span></div>' + svg(IC.chev) + '</div>';
    }).join('');
    app().innerHTML = '<div class="e15-page mz-page"><div class="mz-hub"><h1>' + h.t + '</h1><p>' + h.s + '</p>'
      + '<div class="mz-hubgrid">' + cards + '</div></div></div>';
    document.body.classList.remove('ex-noside');
  }

  function soon(label, group) {
    app().innerHTML = '<div class="e15-page mz-page"><div class="mz-soonpage">'
      + '<div class="ic">' + svg(IC.box) + '</div>'
      + '<span class="chip">قيد الإنشاء</span>'
      + '<h1>' + label + '</h1>'
      + '<p>شاشة «' + label + '» من <b>' + group + '</b> لسه بتتبني. البنية والتنقل جاهزين، وهنفتحها بالأولوية اللي تحددها.</p>'
      + '<div class="acts"><button class="e15-btn primary" onclick="navigate(\'desktop\')">رجوع للوحة التحكم</button>'
      + '<button class="e15-btn" id="mzPrio">أضفها للأولوية</button></div></div></div>';
    var p = document.getElementById('mzPrio');
    if (p) p.addEventListener('click', function () {
      var list = LS.get('mz_priorities', []);
      if (list.indexOf(label) < 0) list.push(label);
      LS.set('mz_priorities', list);
      p.textContent = 'اتضافت للأولوية ✓';
    });
  }


  /* real system alerts — nothing to say means no bar at all */
  function sysAlerts() {
    var out = [];
    try {
      var st = JSON.parse(localStorage.getItem('erp15_store_v1') || '{}');
      var drafts = 0, pending = 0, checksDue = 0;
      Object.keys(st || {}).forEach(function (k) {
        var v = st[k];
        if (!v || !v.length || !v[0] || typeof v[0] !== 'object') return;
        v.forEach(function (r) {
          var s = String(r.status || r.state || '');
          if (/مسودة|draft/i.test(s)) drafts++;
          else if (/معلق|بانتظار|pending/i.test(s)) pending++;
        });
      });
      if (st && st.checks && st.checks.length) {
        st.checks.forEach(function (c) {
          var s = String(c.status || '');
          if (!/مدفوع|محصل|paid/i.test(s) && c.due) checksDue++;
        });
      }
      if (checksDue) out.push({ t: checksDue + ' شيك مستحق غير محصّل', s: 'bad' });
      if (drafts) out.push({ t: drafts + ' مستند مسودة محتاج ترحيل', s: 'warn' });
      if (pending) out.push({ t: pending + ' مستند معلّق محتاج اعتماد', s: 'info' });
    } catch (e) {}
    return out;
  }

  function topbar() {
    var old = document.getElementById('mzTop');
    if (old) old.remove();
    var bar = document.createElement('div');
    bar.id = 'mzTop';
    bar.className = 'mz-top';
    bar.innerHTML = '<div class="right">'
      + '<div class="mz-crumb" id="mzCrumb"><b>لوحة التحكم</b></div></div>'
      + '<div class="left"><div class="mz-search" id="mzSearchBox"><span>' + svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>') + '</span>'
      + '<input id="mzSearch" placeholder="ابحث في الصفحات، الإجراءات، الإعدادات…" readonly><span class="kbd">⌘K</span></div>'
      + '<div class="mz-ai" id="mzAI">' + svg('<path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/>') + 'مساعدك الذكي</div>'
      + '<button class="mz-icon-btn" id="mzBell" title="الإشعارات">' + svg('<path d="M12 3a6 6 0 0 0-6 6v4l-1.6 3h15.2L18 13V9a6 6 0 0 0-6-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>') + '</button>'
      + '<button class="mz-icon-btn" id="mzDark" title="الوضع الداكن">' + svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>') + '</button>'
      + '<button class="mz-icon-btn" id="mzAcct" title="حساب الشركة">' + svg('<circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>') + '</button>'
      + '</div>';
    var banner = document.getElementById('mzBanner');
    var alerts = sysAlerts();
    if (!alerts.length) {
      if (banner) banner.remove();
      document.body.insertBefore(bar, document.body.firstChild);
    } else {
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'mzBanner';
        banner.className = 'mz-banner';
        document.body.insertBefore(banner, document.body.firstChild);
      }
      banner.innerHTML = alerts.map(function (a) {
        return '<span class="al al-' + (a.s || 'warn') + '">' + a.t + '</span>';
      }).join('') + '<button class="btn" onclick="ERP15.mzGo(\'#hubacc\',\'إعدادات المحاسبة\',\'الإعدادات\')">مراجعة</button>';
      if (banner.nextSibling !== bar) document.body.insertBefore(bar, banner.nextSibling);
    }

    var box = document.getElementById('mzSearchBox');
    if (box) box.addEventListener('click', openCmd);
    var ai = document.getElementById('mzAI');
    if (ai) ai.addEventListener('click', function () { toast('المساعد الذكي هيفتح مع باقة منجز'); });
    var bell = document.getElementById('mzBell');
    if (bell) bell.addEventListener('click', function () { toast('مفيش إشعارات جديدة'); });
    var dark = document.getElementById('mzDark');
    if (dark) dark.addEventListener('click', toggleDark);
    var acct = document.getElementById('mzAcct');
    if (acct) acct.addEventListener('click', function () { go('#hubsettings', 'الإعدادات', 'الإعدادات'); });
  }

  function findScreen(q) {
    var hit = null;
    GROUPS.forEach(function (g) { (g.kids || []).forEach(function (k) {
      if (!hit && k.k && k.n.indexOf(q) > -1) hit = k;
      (k.sub || []).forEach(function (c) { if (!hit && c.k && c.n.indexOf(q) > -1) hit = c; });
    }); });
    if (hit) { open[GROUPS.filter(function (g) { return (g.kids || []).indexOf(hit) > -1; })[0].n] = true; go(hit.k, hit.n, ''); }
    else toast('مفيش شاشة بالاسم ده');
  }


  /* ---------- ⌘K command palette ---------- */
  var cmdOpen = false, cmdTab = 'pages', cmdIdx = 0, cmdRows = [];

  function allPages() {
    var out = [];
    GROUPS.forEach(function (g) {
      (g.kids || []).forEach(function (k) {
        if (k.sub) { k.sub.forEach(function (c) { out.push({ n: c.n, sec: g.n + ' · ' + k.n, k: c.k, ic: g.ic }); }); }
        else out.push({ n: k.n, sec: g.n, k: k.k, ic: g.ic });
      });
    });
    return out;
  }
  var ACTIONS = [
    { n: 'إضافة قيد يومي', sec: 'المحاسبة', k: 'journal', new: true },
    { n: 'إضافة فاتورة مبيعات', sec: 'المبيعات', k: 'invoices', new: true },
    { n: 'إضافة عرض سعر', sec: 'المبيعات', k: 'quotations', new: true },
    { n: 'إضافة أمر بيع', sec: 'المبيعات', k: 'orders', new: true },
    { n: 'إضافة عميل', sec: 'المبيعات', k: 'customers', new: true },
    { n: 'إضافة أمر شراء', sec: 'المشتريات', k: 'purchaseorders', new: true },
    { n: 'فتح شاشة البيع', sec: 'نقاط البيع', k: 'pos' },
    { n: 'إعدادات الشركة', sec: 'الإعدادات', k: '#hubsettings' }
  ];

  function openCmd() {
    if (cmdOpen) return;
    cmdOpen = true; cmdTab = 'pages'; cmdIdx = 0;
    var ov = document.createElement('div');
    ov.className = 'mz-cmd-overlay';
    ov.id = 'mzCmd';
    ov.innerHTML = '<div class="mz-cmd">'
      + '<div class="mz-cmd-top"><span class="esc">ESC</span>'
      + '<input id="mzCmdInput" placeholder="ابحث في الصفحات، الإجراءات، الإعدادات…" autocomplete="off">'
      + '<span class="sic">' + svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>') + '</span></div>'
      + '<div class="mz-cmd-tabs"><span data-tab="pages" class="on">الصفحات</span><span data-tab="actions">الإجراءات</span></div>'
      + '<div class="mz-cmd-list" id="mzCmdList"></div>'
      + '<div class="mz-cmd-foot"><span>تنقّل<kbd>↑</kbd><kbd>↓</kbd></span><span>إجراء<kbd>⏎</kbd></span><span>إغلاق<kbd>Esc</kbd></span></div>'
      + '</div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov) closeCmd(); });
    var inp = document.getElementById('mzCmdInput');
    inp.addEventListener('input', function () { cmdIdx = 0; paintCmd(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeCmd(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); cmdIdx = Math.min(cmdIdx + 1, cmdRows.length - 1); paintCmd(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cmdIdx = Math.max(cmdIdx - 1, 0); paintCmd(); }
      else if (e.key === 'Enter') { e.preventDefault(); runCmd(); }
    });
    ov.querySelectorAll('.mz-cmd-tabs span').forEach(function (t) {
      t.addEventListener('click', function () {
        cmdTab = t.getAttribute('data-tab'); cmdIdx = 0;
        ov.querySelectorAll('.mz-cmd-tabs span').forEach(function (x) { x.classList.toggle('on', x === t); });
        paintCmd();
      });
    });
    paintCmd();
    setTimeout(function () { inp.focus(); }, 30);
  }

  function closeCmd() {
    var ov = document.getElementById('mzCmd');
    if (ov) ov.remove();
    cmdOpen = false;
  }

  function paintCmd() {
    var q = (document.getElementById('mzCmdInput') || {}).value || '';
    q = q.trim();
    var src = cmdTab === 'pages' ? allPages() : ACTIONS;
    cmdRows = src.filter(function (r) { return !q || r.n.indexOf(q) > -1 || r.sec.indexOf(q) > -1; });
    var list = document.getElementById('mzCmdList');
    if (!list) return;
    if (!cmdRows.length) { list.innerHTML = '<div class="mz-cmd-empty">مفيش نتائج لـ «' + q + '»</div>'; return; }
    var lastSec = '';
    var html = '';
    cmdRows.forEach(function (r, i) {
      if (r.sec !== lastSec) { html += '<div class="mz-cmd-sec">' + r.sec + '</div>'; lastSec = r.sec; }
      html += '<div class="mz-cmd-row' + (i === cmdIdx ? ' on' : '') + '" data-i="' + i + '">'
        + svg(r.ic || IC.report) + '<span class="tx">' + r.n + '</span>'
        + '<span class="sec">' + r.sec + '</span></div>';
    });
    list.innerHTML = html;
    list.querySelectorAll('.mz-cmd-row').forEach(function (el) {
      el.addEventListener('click', function () { cmdIdx = +el.getAttribute('data-i'); runCmd(); });
    });
  }

  function runCmd() {
    var r = cmdRows[cmdIdx];
    if (!r) return;
    closeCmd();
    go(r.k || null, r.n, r.sec);
    if (r.new) setTimeout(clickNew, 320);
  }

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); openCmd(); }
    else if (e.key === 'Escape' && cmdOpen) closeCmd();
  });

  /* ---------- dark mode ---------- */
  function applyDark(on) {
    document.body.classList.toggle('dark', !!on);
    LS.set('mz_dark', !!on);
    var d = document.getElementById('mzDark');
    if (d) d.innerHTML = svg(on ? '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>' : '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>');
  }
  function toggleDark() { applyDark(!document.body.classList.contains('dark')); }

  function boot() {
    document.body.classList.add('mz');
    if (LS.get('mz_dark', false)) document.body.classList.add('dark');
    if (LS.get('mz_collapsed', false)) document.body.classList.add('side-collapsed');
    var a = app();
    if (a && !a.classList.contains('mz-main')) a.classList.add('mz-main');
    topbar();
    render();
    setTimeout(function () {
      try {
        if (!E.dashboard) return;
        if (document.querySelector('.mz-dash')) return;
        var t = (document.getElementById('pageTitle') || {}).textContent || '';
        if (/سطح المكتب|Desktop|الرئيسية/.test(t) || !document.querySelector('#app .e15-page')) {
          active = 'desktop'; open['لوحة التحكم'] = true; crumbs = { g: 'لوحة التحكم', n: 'لوحة التحكم' };
          LS.set('mz_active', 'desktop'); LS.set('mz_crumb', crumbs);
          E.dashboard(); render();
        }
      } catch (e) {}
    }, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
  var t = null;
  try {
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () {
        t = null;
        try {
          if (!document.getElementById('mzSide') || !document.getElementById('mzTop')) boot();
          var a = app();
          if (a && !a.classList.contains('mz-main')) a.classList.add('mz-main');
        } catch (e) {}
      }, 250);
    }).observe(document.body, { childList: true });
  } catch (e) {}
  E.mzGo = go;
  E.mzSoon = soon;
  E.mzSetActive = function (k) { active = k; render(); };
})();
