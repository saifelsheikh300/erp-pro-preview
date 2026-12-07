/* منظومة shell: sidebar + top bar + hamburger. Skin only — screens stay in erp15.js */
(function () {
  'use strict';
  var E = window.ERP15 = window.ERP15 || {};
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var IC = {
    dash: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    sales: '<path d="M4 19V9m5 10V5m5 14v-7m5 7V8"/>',
    cart: '<circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/><path d="M3 4h2l2.2 9.2h10L20 7H6"/>',
    box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    asset: '<path d="M3 9 12 4l9 5"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 20h18"/>',
    pos: '<rect x="4" y="3" width="16" height="12" rx="2"/><path d="M8 21h8M12 15v6"/>',
    money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>',
    book: '<path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    users: '<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.6"/><path d="M17.5 19a5.5 5.5 0 0 0-3-4.9"/>',
    hr: '<circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>',
    factory: '<path d="M3 20h18V10l-5 3V10l-5 3V7L3 10z"/>',
    project: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>',
    quality: '<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8z"/>',
    store: '<path d="M4 9h16l-1.4 10H5.4z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
    support: '<path d="M12 3a8 8 0 0 1 8 8v4a3 3 0 0 1-3 3h-2"/><path d="M4 12a8 8 0 0 1 4-6.9"/><rect x="2.5" y="11" width="3.5" height="5" rx="1.4"/><rect x="18" y="11" width="3.5" height="5" rx="1.4"/>',
    report: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="10" width="3" height="7"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.5 2.4 2.5 13.6 0 16M12 4c-2.5 2.4-2.5 13.6 0 16"/>'
  };
  var GROUPS = [
    { k: 'desktop', n: 'لوحة التحكم', ic: IC.dash, kids: [] },
    { k: 'sales', n: 'المبيعات', ic: IC.sales, kids: [['invoices', 'فواتير المبيعات'], ['quotations', 'عروض الأسعار'], ['orders', 'أوامر البيع'], ['customerstatement', 'كشف حساب عميل'], ['pricelists', 'قوائم الأسعار'], ['salesanalytics', 'تحليل المبيعات']] },
    { k: 'purchasing', n: 'المشتريات', ic: IC.cart, kids: [['purchaseorders', 'أوامر الشراء'], ['purchaserequests', 'طلبات الشراء'], ['expenses', 'المصروفات'], ['suppliers', 'الموردون']] },
    { k: 'inventory', n: 'المخزون', ic: IC.box, kids: [['inventory', 'رصيد المخزون'], ['warehouses', 'المخازن'], ['recyclebin', 'سلة المحذوفات']] },
    { k: 'assets', n: 'إدارة الأصول', ic: IC.asset, kids: [] },
    { k: 'pos', n: 'نقاط البيع', ic: IC.pos, kids: [['pos', 'شاشة الكاشير']] },
    { k: 'accounting', n: 'المالية', ic: IC.money, kids: [['treasury', 'الخزنة والبنوك'], ['checks', 'الشيكات'], ['currencies', 'العملات وأسعار الصرف']] },
    { k: 'accounting', n: 'المحاسبة', ic: IC.book, kids: [['journal', 'قيود اليومية'], ['accounts', 'شجرة الحسابات'], ['costcenters', 'مراكز التكلفة'], ['trialbalance', 'ميزان المراجعة'], ['balancesheet', 'الميزانية العمومية'], ['openingbalances', 'أرصدة أول مدة'], ['periods', 'قفل الفترات'], ['capital', 'رأس المال والشركاء'], ['otherrevenue', 'الإيرادات الأخرى'], ['pettycash', 'العهدة'], ['advancesloans', 'قروض المحل']] },
    { k: 'sales', n: 'إدارة العملاء', ic: IC.users, kids: [['customers', 'العملاء']] },
    { k: 'hr', n: 'الموارد البشرية', ic: IC.hr, kids: [] },
    { k: 'more', n: 'التصنيع', ic: IC.factory, kids: [] },
    { k: 'more', n: 'المشاريع', ic: IC.project, kids: [] },
    { k: 'assets', n: 'الأصول', ic: IC.asset, kids: [] },
    { k: 'more', n: 'الجودة', ic: IC.quality, kids: [] },
    { k: 'more', n: 'الربط مع المتاجر', ic: IC.store, kids: [] },
    { k: 'more', n: 'الدعم', ic: IC.support, kids: [] },
    { k: 'reports', n: 'التقارير', ic: IC.report, kids: [] },
    { k: 'admin', n: 'بيانات رئيسية', ic: IC.data, kids: [] }
  ];
  var open = { 'المحاسبة': true };
  var active = 'journal';

  function render() {
    if (!document.body.classList.contains('mz')) return;
    var old = document.getElementById('mzSide');
    if (old) old.remove();
    var side = document.createElement('aside');
    side.id = 'mzSide';
    side.className = 'mz-side';
    var groups = GROUPS.map(function (g, i) {
      var isOpen = !!open[g.n];
      var kids = (g.kids || []).map(function (k) {
        return '<div class="mz-sub' + (active === k[0] ? ' on' : '') + '" data-nav="' + k[0] + '">' + k[1] + '</div>';
      }).join('');
      return '<div class="mz-grp' + (isOpen ? ' open' : '') + '" data-grp="' + i + '" data-mod="' + g.k + '">'
        + svg(g.ic) + '<span class="lab">' + g.n + '</span>'
        + ((g.kids && g.kids.length) ? '<span class="chev">' + svg('<path d="m9 6 6 6-6 6"/>') + '</span>' : '')
        + '</div>' + (isOpen ? kids : '');
    }).join('');
    side.innerHTML = '<div class="brand"><div class="logo">م</div><div><div class="t">منظومة</div><div class="s">MANZUMA</div></div></div>'
      + '<div class="company"><span>Elsharkwy</span><span class="av">E</span></div>'
      + '<div class="groups">' + groups + '</div>'
      + '<div class="foot"><div class="row">' + svg(IC.gear) + '<span>الإعدادات</span></div>'
      + '<div class="row">' + svg(IC.globe) + '<span>English</span></div></div>';
    document.body.appendChild(side);
    side.querySelectorAll('.mz-grp').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.getAttribute('data-grp');
        var g = GROUPS[i];
        if (g.kids && g.kids.length) { open[g.n] = !open[g.n]; render(); return; }
        open[g.n] = true; render();
        try { window.navigate ? window.navigate(g.k) : window.exOpenModule_(g.k); } catch (e) {}
      });
    });
    side.querySelectorAll('.mz-sub').forEach(function (el) {
      el.addEventListener('click', function () {
        active = el.getAttribute('data-nav');
        render();
        try { window.navigate(active); } catch (e) {}
      });
    });
  }

  function topbar() {
    var old = document.getElementById('mzTop');
    if (old) old.remove();
    var bar = document.createElement('div');
    bar.id = 'mzTop';
    bar.className = 'mz-top';
    bar.innerHTML = '<div class="right"><button class="mz-burger" id="mzBurger">' + svg('<path d="M4 7h16M4 12h16M4 17h16"/>') + '</button>'
      + '<div class="mz-crumb" id="mzCrumb"><b>لوحة التحكم</b></div></div>'
      + '<div class="left"><div class="mz-search"><span>' + svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>') + '</span>'
      + '<input placeholder="بحث…"><span class="kbd">⌘K</span></div>'
      + '<div class="mz-ai">' + svg('<path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/>') + 'مساعدك الذكي</div>'
      + '<button class="mz-icon-btn">' + svg('<path d="M12 3a6 6 0 0 0-6 6v4l-1.6 3h15.2L18 13V9a6 6 0 0 0-6-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>') + '</button>'
      + '<button class="mz-icon-btn">' + svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>') + '</button>'
      + '<button class="mz-icon-btn">' + svg('<circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>') + '</button>'
      + '</div>';
    var banner = document.getElementById('mzBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'mzBanner';
      banner.className = 'mz-banner';
      banner.innerHTML = '<span>أنت في الفترة التجريبية، متبقي ١٥ يوم · ستنتهي في ٣١ ديسمبر ٢٠٢٦</span><button class="btn">عرض الباقات</button>';
      document.body.insertBefore(banner, document.body.firstChild);
    }
    document.body.insertBefore(bar, banner.nextSibling);
    var burger = document.getElementById('mzBurger');
    if (burger) burger.addEventListener('click', function () { document.body.classList.toggle('side-collapsed'); });
  }

  function boot() {
    document.body.classList.add('mz');
    var app = document.getElementById('app');
    if (app && !app.classList.contains('mz-main')) app.classList.add('mz-main');
    var oldSide = document.querySelector('#sidebar, .sidebar, aside:not(#mzSide)');
    topbar();
    render();
    if (document.body.classList.contains('side-collapsed')) render();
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
          if (!document.getElementById('mzSide')) boot();
          var app = document.getElementById('app');
          if (app && !app.classList.contains('mz-main')) app.classList.add('mz-main');
        } catch (e) {}
      }, 250);
    }).observe(document.body, { childList: true });
  } catch (e) {}
  E.mzSetActive = function (k) { active = k; render(); };
})();
