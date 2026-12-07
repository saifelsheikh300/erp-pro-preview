// ============================================================
// app.js
// منطق الواجهة الكامل — نفس الشاشات والتصميم، لكن بيتكلم مع
// Supabase عن طريق api.js بدل google.script.run
// ============================================================

const state = {
  user: null,
  settings: null,
  currentPage: 'dashboard',
  treasuryRevealed: { total: false, cash: false, bank: false }
};

const NAV_GROUPS = [
  { label: 'نظرة عامة', items: [
    { key: 'dashboard', label: 'الداشبورد', icon: '📊', module: 'Dashboard' },
    { key: 'pos', label: 'شاشة الكاشير', icon: '🧾', module: 'POS' }
  ]},
  { label: 'العمليات', items: [
    { key: 'sales', label: 'المبيعات', icon: '💰', module: 'Sales' },
    { key: 'inventory', label: 'المخزون', icon: '📦', module: 'Inventory' },
    { key: 'warehouses', label: 'المخازن', icon: '🏬', module: 'Inventory' },
    { key: 'expenses', label: 'المصروفات', icon: '💸', module: 'Expenses' },
    { key: 'suppliers', label: 'الموردون والمشتريات', icon: '🚚', module: 'Suppliers' },
    { key: 'purchaserequests', label: 'طلبات الشراء والاعتماد', icon: '📝', module: 'Suppliers' },
    { key: 'orders', label: 'الأوردرات والعملاء', icon: '🧍', module: 'Orders' },
    { key: 'invoices', label: 'حسابات العملاء', icon: '📄', module: 'Invoices' }
  ]},
  { label: 'المالية', items: [
    { key: 'capital', label: 'رأس المال والشركاء', icon: '🤝', module: 'Capital' },
    { key: 'otherrevenue', label: 'الإيرادات الأخرى', icon: '💵', module: 'Reports' },
    { key: 'pettycash', label: 'العهدة', icon: '👛', module: 'PettyCash' },
    { key: 'advancesloans', label: 'قروض المحل', icon: '🤲', module: 'Reports' },
    { key: 'treasury', label: 'الخزنة والبنوك', icon: '🏦', module: 'Reports' },
    { key: 'accounts', label: 'شجرة الحسابات', icon: '🗂️', module: 'Reports' },
    { key: 'costcenters', label: 'مراكز التكلفة', icon: '🎯', module: 'Expenses' },
    { key: 'checks', label: 'الشيكات', icon: '📑', module: 'Reports' },
    { key: 'currencies', label: 'العملات وأسعار الصرف', icon: '💱', module: 'Settings' },
    { key: 'reports', label: 'التقارير', icon: '📈', module: 'Reports' },
    { key: 'trialbalance', label: 'ميزان المراجعة', icon: '⚖️', module: 'Reports' },
    { key: 'journal', label: 'دفتر اليومية', icon: '📔', module: 'Reports' },
    { key: 'balancesheet', label: 'الميزانية العمومية', icon: '🏛️', module: 'Reports' },
    { key: 'periods', label: 'قفل الفترات المحاسبية', icon: '🔒', module: 'Reports' },
    { key: 'fixedassets', label: 'الأصول الثابتة', icon: '🏗️', module: 'Reports' },
    { key: 'openingbalances', label: 'أرصدة أول مدة', icon: '📂', module: 'Reports' }
  ]},
  { label: 'الإدارة', items: [
    { key: 'hr', label: 'الموارد البشرية', icon: '👥', module: 'HR' },
    { key: 'users', label: 'المستخدمون والصلاحيات', icon: '🔐', module: 'Users' },
    { key: 'auditlog', label: 'سجل النشاطات', icon: '🕵️', module: 'Users' },
    { key: 'recyclebin', label: 'سلة المحذوفات', icon: '🗑️', module: 'Inventory' },
    { key: 'settings', label: 'الإعدادات', icon: '⚙️', module: 'Settings' }
  ]}
];

const PAGE_META = {
  dashboard: ['الداشبورد', 'نظرة سريعة وشاملة على أداء البيزنس'],
  pos: ['شاشة الكاشير', 'بيع سريع في المحل'],
  sales: ['المبيعات', 'تسجيل ومتابعة عمليات البيع'],
  inventory: ['المخزون', 'الفئات، المنتجات، المتغيرات، والكميات'],
  warehouses: ['المخازن', 'إدارة الفروع/المخازن المتعددة'],
  expenses: ['المصروفات', 'تسجيل وتصنيف كل المصروفات'],
  suppliers: ['الموردون والمشتريات', 'تسجيل مشتريات جديدة ومتابعة الموردين'],
  purchaserequests: ['طلبات الشراء والاعتماد', 'مرحلة الطلب قبل تحويله لأمر شراء فعلي'],
  orders: ['الأوردرات والعملاء', 'طلبات الأونلاين وسجل العملاء'],
  invoices: ['حسابات العملاء', 'الفواتير ومتابعة حالة التحصيل'],
  capital: ['رأس المال والشركاء', 'نسب الملكية والأرباح'],
  otherrevenue: ['الإيرادات الأخرى', 'أي إيراد مش من المبيعات العادية'],
  pettycash: ['العهدة', 'حركة الكاش اليومي بالمحل'],
  advancesloans: ['قروض المحل', 'استلام وسداد قروض المحل'],
  reports: ['التقارير', 'قائمة الدخل، الضريبة، المواسم'],
  hr: ['الموارد البشرية', 'الموظفون، المرتبات، الحضور، السلف'],
  users: ['المستخدمون والصلاحيات', 'إدارة اليوزرات وصلاحيات كل قسم'],
  settings: ['الإعدادات', 'إعدادات البراند والنظام'],
  treasury: ['الخزنة والبنوك', 'حسابات كاش وبنوك متعددة والتحويل بينها'],
  accounts: ['شجرة الحسابات', 'الهيكل المحاسبي الكامل للبراند'],
  costcenters: ['مراكز التكلفة', 'ربط المصروفات والمبيعات بمركز تكلفة'],
  checks: ['الشيكات', 'متابعة الشيكات الواردة والصادرة وحالتها'],
  currencies: ['العملات وأسعار الصرف', 'إدارة العملات الإضافية وسعر الصرف اليومي'],
  recyclebin: ['سلة المحذوفات', 'استرجاع أي عنصر اتحذف بالغلط'],
  trialbalance: ['ميزان المراجعة', 'كل الحسابات ومجاميعها المدينة والدائنة من دفتر اليومية'],
  journal: ['دفتر اليومية', 'كل القيود المحاسبية — تقدري تمسحي أي قيد غلط من هنا'],
  balancesheet: ['الميزانية العمومية', 'الأصول والخصوم وحقوق الملكية حتى تاريخ معيّن'],
  periods: ['قفل الفترات المحاسبية', 'منع التعديل على شهر اتقفل خلاص بعد مراجعته'],
  fixedassets: ['الأصول الثابتة', 'متابعة الأصول والإهلاك الشهري المتراكم'],
  openingbalances: ['أرصدة أول مدة', 'رصيد بداية التشغيل لكل حساب، وترحيله لدفتر اليومية'],
  auditlog: ['سجل النشاطات', 'كل عملية مهمة حصلت في النظام، مين عملها وإمتى']
};

// ------------------------------------------------------------
// نظام المودال العام
// ------------------------------------------------------------
// ============================================================
// قايمة كليك يمين / ضغطة مطولة (Context Menu)
// ============================================================
let __ctxMenuEl = null;
function showContextMenu_(x, y, items) {
  hideContextMenu_();
  const menu = document.createElement('div');
  menu.id = 'globalContextMenu';
  menu.style.cssText = 'position:fixed; z-index:9999; background:var(--card-bg,#1e1e1e); border:1px solid var(--border); border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,.35); overflow:hidden; min-width:150px;';
  menu.innerHTML = items.map(function (it) {
    return '<div style="padding:12px 16px; cursor:pointer; color:' + (it.danger ? 'var(--danger)' : 'inherit') + '; font-size:14px;" class="ctx-menu-item">' + it.label + '</div>';
  }).join('');
  document.body.appendChild(menu);
  const rect = menu.getBoundingClientRect();
  const vw = window.innerWidth, vh = window.innerHeight;
  menu.style.left = Math.min(x, vw - rect.width - 8) + 'px';
  menu.style.top = Math.min(y, vh - rect.height - 8) + 'px';
  Array.prototype.forEach.call(menu.querySelectorAll('.ctx-menu-item'), function (el, i) {
    el.addEventListener('click', function () { hideContextMenu_(); items[i].onClick(); });
  });
  __ctxMenuEl = menu;
  setTimeout(function () {
    document.addEventListener('click', hideContextMenu_, { once: true });
    document.addEventListener('touchstart', hideContextMenu_, { once: true });
  }, 50);
}
function hideContextMenu_() {
  if (__ctxMenuEl) { __ctxMenuEl.remove(); __ctxMenuEl = null; }
}

// بتضاف لأي عنصر: كليك يمين على الديسكتوب، ضغطة مطولة (500ms) على اللمس
function attachContextMenu_(el, itemsFn) {
  if (!el || el.__ctxAttached) return;
  el.__ctxAttached = true;
  el.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    showContextMenu_(e.clientX, e.clientY, itemsFn());
  });
  let pressTimer = null, longPressed = false;
  el.addEventListener('touchstart', function (e) {
    longPressed = false;
    const touch = e.touches[0];
    pressTimer = setTimeout(function () {
      longPressed = true;
      if (navigator.vibrate) navigator.vibrate(15);
      showContextMenu_(touch.clientX, touch.clientY, itemsFn());
    }, 500);
  }, { passive: true });
  el.addEventListener('touchend', function () { clearTimeout(pressTimer); });
  el.addEventListener('touchmove', function () { clearTimeout(pressTimer); });
}

function openModal(title, desc, bodyHtml, actionsHtml, wide) {
  const box = document.getElementById('modalBox');
  box.classList.toggle('wide', !!wide);
  box.innerHTML =
    '<div class="modal-close-x" onclick="closeModal()">✕</div>' +
    '<div class="modal-title">' + title + '</div>' +
    (desc ? '<div class="modal-desc">' + desc + '</div>' : '') +
    '<div id="modalBody">' + (bodyHtml || '') + '</div>' +
    '<div class="modal-actions">' + (actionsHtml || '') + '</div>';
  var __ht = document.getElementById('modalOverlay'); if (__ht) __ht.style.display = 'flex';
  enhanceSelects_(box);
}
function closeModal() { var __ht = document.getElementById('modalOverlay'); if (__ht) __ht.style.display = 'none'; }

function openConfirmModal(title, desc, onConfirm) {
  openModal(title, desc, '', '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn" onclick="window.__modalConfirmCb()">تأكيد</button>');
  window.__modalConfirmCb = function () { closeModal(); onConfirm(); };
}

// ------------------------------------------------------------
// تسجيل الدخول
// ------------------------------------------------------------
async function handleLogin() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errorEl = document.getElementById('loginError');
  const btn = document.getElementById('loginBtn');

  if (!username || !password) { errorEl.textContent = 'اكتب اليوزرنيم وكلمة المرور'; return; }

  btn.innerHTML = '<span class="dots-loader"><span></span><span></span><span></span><span></span></span>';
  btn.disabled = true;
  errorEl.textContent = '';

  try {
    const res = await api.login(username, password);
    btn.textContent = 'دخول'; btn.disabled = false;
    if (!res.success) { errorEl.textContent = '⚠️ ' + res.error; return; }
    await bootApp();
  } catch (err) {
    btn.textContent = 'دخول'; btn.disabled = false;
    errorEl.textContent = '⚠️ حصل خطأ: ' + err.message;
  }
}

async function handleLogout() { await api.logout(); location.reload(); }

// ------------------------------------------------------------
// براند شاشة تسجيل الدخول + التاب (اسم/لوجو/لون) — بيتطبق من غير
// تسجيل دخول عشان يبان صح من أول ما الصفحة تفتح
// ------------------------------------------------------------
async function applyPublicBranding() {
  // تطبيق فوري من آخر نسخة محفوظة محليًا (لو موجودة) — من غير أي تأخير شبكة
  try {
    const cached = JSON.parse(localStorage.getItem('cachedBranding') || 'null');
    if (cached) applyBrandingValues_(cached);
  } catch (e) {}

  const s = await api.getPublicBranding();
  applyBrandingValues_(s);
  try { localStorage.setItem('cachedBranding', JSON.stringify(s)); } catch (e) {}
}

function applyBrandingValues_(s) {
  // لون الهوية بقى ثابت ومش قابل للتغيير من الإعدادات
  if (s.brandName) {
    const el = document.getElementById('loginBrandName');
    if (el) el.textContent = s.brandName;
  }
  if (s.logoUrl) {
    const loginLogo = document.getElementById('loginLogo');
    if (loginLogo) { loginLogo.classList.add('has-img'); loginLogo.innerHTML = '<img src="' + s.logoUrl + '" alt="logo">'; }
    // ملحوظة: الفيفيكون (أيقونة تبويب المتصفح) وأيقونة التثبيت بتفضل ثابتة على شعار البرنامج الأصلي دايمًا،
    // اللوجو المخصص بيظهر بس في تسجيل الدخول والسايدبار
  }
}

function setCircularFavicon_(url) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function () {
    try {
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, 0, 0, size, size);
      ctx.restore();
      const link = document.getElementById('faviconLink');
      if (link) link.href = canvas.toDataURL('image/png');
    } catch (e) {
      const link = document.getElementById('faviconLink');
      if (link) link.href = url; // لو المصدر مانع CORS، نستخدم الرابط زي ما هو من غير قص دائري
    }
  };
  img.onerror = function () {};
  img.src = url;
}

// ------------------------------------------------------------
// بداية تشغيل التطبيق
// ------------------------------------------------------------
async function bootApp() {
  try {
    const shell = await api.getAppShellData();
    state.user = shell.user;
    state.settings = shell.settings;
    applySettingsToUI();
    renderSidebar();
    populateUserChip_();

    var __ht = document.getElementById('loginScreen'); if (__ht) __ht.style.display = 'none';
    var __ht = document.getElementById('app'); if (__ht) __ht.style.display = 'flex';

    const lastPage = !state.user.isCashier ? (sessionStorage.getItem('lastPage_') || 'dashboard') : 'pos';
    navigate(lastPage);
    refreshNotifications();
  } catch (err) {
    var __ht = document.getElementById('loginScreen'); if (__ht) __ht.style.display = 'flex';
    var __ht = document.getElementById('app'); if (__ht) __ht.style.display = 'none';
  }
}

function applySettingsToUI() {
  const s = state.settings;
  document.body.setAttribute('data-theme', s.darkMode ? 'dark' : 'light');
  var __ht = document.getElementById('themeToggleBtn'); if (__ht) __ht.textContent = s.darkMode ? '🌙' : '☀️';
  // لون الهوية ثابت من CSS، مش قابل للتخصيص
  var __ht = document.getElementById('sidebarBrandName'); if (__ht) __ht.textContent = s.brandName || 'ERP Pro';
  refreshHeaderMeta_(true);
  if (s.logoUrl) {
    const logo = document.getElementById('sidebarLogo');
    logo.src = s.logoUrl; logo.style.display = 'block';
    var __ht = document.getElementById('sidebarLogoFallback'); if (__ht) __ht.style.display = 'none';
  }
}

function populateUserChip_() {
  var __ht = document.getElementById('userNameChip'); if (__ht) __ht.textContent = state.user.fullName || state.user.username;
  var __ht = document.getElementById('userRoleChip'); if (__ht) __ht.textContent = state.user.role;
  var __ht = document.getElementById('userAvatar'); if (__ht) __ht.textContent = (state.user.fullName || state.user.username).charAt(0);
}

// ------------------------------------------------------------
// القائمة الجانبية
// ------------------------------------------------------------
function renderSidebar() {
  const nav = document.getElementById('navList');
  if (state.user.isCashier) {
    nav.innerHTML = '<div class="nav-item active" data-key="pos" onclick="navigate(\'pos\')"><span class="nav-icon">🧾</span><span>شاشة الكاشير</span></div>' +
      '<div class="nav-item" onclick="handleLogout()"><span class="nav-icon">🚪</span><span>تسجيل الخروج</span></div>';
    return;
  }

  let html = '';
  NAV_GROUPS.forEach(function (group) {
    const visibleItems = group.items.filter(function (item) {
      const perm = state.user.role === 'أدمن' ? 'تعديل' : (state.user.permissions[item.module] || (state.user.role === 'شريك' ? 'عرض' : 'مخفي'));
      return perm !== 'مخفي';
    });
    if (visibleItems.length === 0) return;
    html += '<div class="nav-section-label">' + group.label + '</div>';
    visibleItems.forEach(function (item) {
      html += '<div class="nav-item' + (state.currentPage === item.key ? ' active' : '') + '" data-key="' + item.key + '" onclick="navigate(\'' + item.key + '\')">' +
        '<span class="nav-icon">' + item.icon + '</span><span>' + item.label + '</span></div>';
    });
  });
  html += '<div class="nav-section-label">الحساب</div><div class="nav-item" onclick="handleLogout()"><span class="nav-icon">🚪</span><span>تسجيل الخروج</span></div>';
  nav.innerHTML = html;
}

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('collapsed'); }

async function toggleTheme() {
  const isDark = document.body.getAttribute('data-theme') === 'dark';
  document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
  var __ht = document.getElementById('themeToggleBtn'); if (__ht) __ht.textContent = isDark ? '☀️' : '🌙';
  await api.updateSetting(null, 'darkMode', String(!isDark));
}

// ------------------------------------------------------------
// الهيدر الموحّد: اسم الشركة + الفترة المحاسبية الحالية
// ------------------------------------------------------------
let headerPeriodsCache_ = null;
async function refreshHeaderMeta_(force) {
  const s = state.settings || {};
  const brandEl = document.getElementById('hdrBrandText');
  if (brandEl) brandEl.textContent = s.brandName || 'ERP Pro';
  const d = new Date();
  const label = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  let closed = false;
  try {
    if (force || headerPeriodsCache_ === null) headerPeriodsCache_ = await api.listAccountingPeriods();
    const row = (headerPeriodsCache_ || []).filter(function (p) { return p.periodLabel === label; })[0];
    closed = !!(row && row.closed);
  } catch (e) { /* الهيدر مش حرج لو الاستعلام فشل */ }
  const perEl = document.getElementById('hdrPeriodText');
  if (perEl) perEl.textContent = label;
  const chip = document.getElementById('hdrPeriod');
  if (chip) {
    chip.classList.toggle('locked', closed);
    chip.title = closed ? 'الفترة الحالية مقفولة — مينفعش تسجّل حركة بتاريخ فيها' : 'الفترة المحاسبية الحالية';
  }
}

// ------------------------------------------------------------
// التنقل بين الصفحات
// ------------------------------------------------------------
function navigate(pageKey) {
  if (pageKey !== 'inventory') { invLowStockOnly = false; invCategoryFilter = ''; invStatusFilter = ''; invFiltersOpen = false; }
  state.currentPage = pageKey;
  try { sessionStorage.setItem('lastPage_', pageKey); } catch (e) { /* تجاهل لو التخزين المحلي مقفول */ }
  document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.dataset.key === pageKey); });

  // على الموبايل الدرج بيتقفل تلقائيًا بعد ما تختار صفحة (سلوك الدروار المعتاد)
  if (window.innerWidth <= 860) { document.getElementById('sidebar').classList.remove('collapsed'); }

  const meta = PAGE_META[pageKey] || ['', ''];
  var __ht = document.getElementById('pageTitle'); if (__ht) __ht.textContent = meta[0];
  var __ht = document.getElementById('pageSubtitle'); if (__ht) __ht.textContent = meta[1];
  refreshHeaderMeta_();

  var __ht = document.getElementById('content'); if (__ht) __ht.innerHTML = renderSkeleton_();

  const renderers = {
    dashboard: renderDashboardPage, pos: renderPosPage, sales: renderSalesPage,
    inventory: renderInventoryPage, warehouses: renderWarehousesPage, expenses: renderExpensesPage, suppliers: renderSuppliersPage,
    purchaserequests: renderPurchaseRequestsPage,
    orders: renderOrdersPage, invoices: renderInvoicesPage, capital: renderCapitalPage, otherrevenue: renderOtherRevenuePage,
    pettycash: renderPettyCashPage, advancesloans: renderAdvancesLoansPage, reports: renderReportsPage, hr: renderHrPage,
    users: renderUsersPage, settings: renderSettingsPage,
    treasury: renderTreasuryPage, accounts: renderAccountsPage,
    costcenters: renderCostCentersPage, recyclebin: renderRecycleBinPage,
    checks: renderChecksPage, currencies: renderCurrenciesPage,
    trialbalance: renderTrialBalancePage, balancesheet: renderBalanceSheetPage, journal: renderJournalPage,
    periods: renderPeriodsPage, fixedassets: renderFixedAssetsPage,
    openingbalances: renderOpeningBalancesPage, auditlog: renderAuditLogPage
  };
  (renderers[pageKey] || renderComingSoon_)();
}

function renderSkeleton_() { return '<div class="grid grid-4">' + '<div class="loading-skeleton" style="height:110px; border-radius:16px;"></div>'.repeat(4) + '</div>'; }
function renderComingSoon_() { var __ht = document.getElementById('content'); if (__ht) __ht.innerHTML = '<div class="card"><div class="empty-state"><span class="emoji">🚧</span><div class="msg">الشاشة دي هتُبنى قريبًا</div></div></div>'; }

// ------------------------------------------------------------
// حفظ واسترجاع بيانات أي فورم تلقائيًا (لو رحت صفحة تانية أو عملت
// ريفرش من غير ما تكمل تسجيل حاجة، البيانات بتفضل موجودة لما ترجع)
// ------------------------------------------------------------
let formDrafts_ = {};
try { formDrafts_ = JSON.parse(localStorage.getItem('formDrafts_') || '{}'); } catch (e) { formDrafts_ = {}; }
if (formDrafts_.settings) { delete formDrafts_.settings; try { localStorage.setItem('formDrafts_', JSON.stringify(formDrafts_)); } catch (e) {} }
let saveDraftsTimer_ = null;
function persistDraftsSoon_() {
  clearTimeout(saveDraftsTimer_);
  saveDraftsTimer_ = setTimeout(function () {
    try { localStorage.setItem('formDrafts_', JSON.stringify(formDrafts_)); } catch (e) { /* تجاهل */ }
  }, 400);
}

function saveDraftField_(e) {
  const el = e.target;
  if (!el.id || !document.getElementById('content').contains(el)) return;
  if (el.type === 'password' || el.type === 'file') return; // بيانات حساسة/غير قابلة للتخزين، متتحفظش
  const page = state.currentPage; if (!page || page === 'settings') return; // صفحة الإعدادات بتعرض القيم الحقيقية المحفوظة دايمًا، مش محتاجة مسودة فوقها
  if (!formDrafts_[page]) formDrafts_[page] = {};
  formDrafts_[page][el.id] = (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value;
  persistDraftsSoon_();
}
document.addEventListener('input', saveDraftField_);
document.addEventListener('change', saveDraftField_);

function restoreDraftsForCurrentPage_() {
  const page = state.currentPage; const draft = formDrafts_[page];
  if (!draft || page === 'settings') return;
  Object.keys(draft).forEach(function (id) {
    const el = document.getElementById(id);
    if (!el || !document.getElementById('content').contains(el)) return;
    if (el.type === 'checkbox' || el.type === 'radio') el.checked = !!draft[id];
    else el.value = draft[id];
  });
}

// لما أي عملية تنجح (توست نجاح)، الفورم بتاع الصفحة دي خلاص خلص غرضه، فبنمسح المسودة بتاعتها
function clearDraftsForCurrentPage_() {
  const page = state.currentPage;
  if (formDrafts_[page]) { delete formDrafts_[page]; persistDraftsSoon_(); }
}

function setContent_(html) {
  var __ht = document.getElementById('content'); if (__ht) __ht.innerHTML = '<div class="page-fade">' + html + '</div>';
  restoreDraftsForCurrentPage_();
  enhanceSelects_(document.getElementById('content'));
}

// ============================================================
// هيلبر مشترك: حسابات الخزنة/البنوك — تُستخدم في أي شاشة بتحرك
// فلوس (بيع/مصروف/شراء/تحصيل/عهدة/شيكات) عشان تحدد منين بالظبط
// ============================================================
let treasuryAccountsCache_ = null;

async function getTreasuryAccountsCached_(forceRefresh) {
  if (!treasuryAccountsCache_ || forceRefresh) treasuryAccountsCache_ = await api.listTreasuryAccounts();
  return treasuryAccountsCache_;
}

function treasuryAccountOptionsHtml_(accounts) {
  if (!accounts || accounts.length === 0) return '<option value="">لا يوجد حسابات — ضيفي من صفحة "الخزنة والبنوك"</option>';
  const defaultId = state.settings && state.settings.defaultTreasuryAccountId;
  return accounts.map(function (t) {
    return '<option value="' + t.id + '"' + (t.id === defaultId ? ' selected' : '') + '>' + t.name + ' (' + t.type + ')</option>';
  }).join('');
}

// ============================================================
// محرّك القوائم المنسدلة المخصصة (Custom Select) — بيحوّل أي
// <select> عادي لقائمة بشكل البرنامج، مع الحفاظ الكامل على
// قيمته وأحداث onchange بتاعته (شفاف تمامًا لباقي الكود)
// ============================================================
function enhanceSelects_(container) {
  if (!container) return;
  container.querySelectorAll('select').forEach(function (select) {
    const existingWrap = select.previousElementSibling;
    if (existingWrap && existingWrap.classList && existingWrap.classList.contains('cs-wrap')) existingWrap.remove();

    const wrap = document.createElement('div');
    wrap.className = 'cs-wrap';
    const trigger = document.createElement('div');
    trigger.className = 'cs-trigger';
    trigger.tabIndex = 0;
    const labelSpan = document.createElement('span');
    labelSpan.className = 'cs-label';
    const arrowSpan = document.createElement('span');
    arrowSpan.className = 'cs-arrow';
    arrowSpan.textContent = '▾';
    trigger.appendChild(labelSpan);
    trigger.appendChild(arrowSpan);

    const panel = document.createElement('div');
    panel.className = 'cs-panel';

    function syncLabel() {
      const opt = select.options[select.selectedIndex];
      labelSpan.textContent = opt ? opt.textContent : '';
    }
    function buildOptions() {
      panel.innerHTML = '';
      Array.from(select.options).forEach(function (opt, idx) {
        const optEl = document.createElement('div');
        optEl.className = 'cs-option' + (idx === select.selectedIndex ? ' selected' : '') + (opt.disabled ? ' disabled' : '');
        optEl.textContent = opt.textContent;
        optEl.onclick = function (e) {
          e.stopPropagation();
          if (opt.disabled) return;
          select.selectedIndex = idx;
          syncLabel();
          closePanel();
          select.dispatchEvent(new Event('change', { bubbles: true }));
        };
        panel.appendChild(optEl);
      });
    }
    function openPanel() {
      document.querySelectorAll('.cs-panel.open').forEach(function (p) { p.classList.remove('open'); });
      document.querySelectorAll('.cs-trigger.open').forEach(function (t) { t.classList.remove('open'); });
      buildOptions();
      panel.classList.add('open');
      trigger.classList.add('open');
    }
    function closePanel() { panel.classList.remove('open'); trigger.classList.remove('open'); }

    trigger.onclick = function (e) { e.stopPropagation(); panel.classList.contains('open') ? closePanel() : openPanel(); };

    wrap.appendChild(trigger);
    wrap.appendChild(panel);
    select.insertAdjacentElement('beforebegin', wrap);
    syncLabel();

    select.__csRefresh = function () { syncLabel(); };
  });
}

document.addEventListener('click', function (e) {
  if (!e.target.closest('.cs-wrap')) {
    document.querySelectorAll('.cs-panel.open').forEach(function (p) { p.classList.remove('open'); });
    document.querySelectorAll('.cs-trigger.open').forEach(function (t) { t.classList.remove('open'); });
  }
});

// تُستدعى بعد أي تحديث ديناميكي لمحتوى select (زي الفئة الفرعية بعد تغيير الرئيسية)
function refreshSelect_(selectId) {
  const select = document.getElementById(selectId);
  if (select) enhanceSelects_(select.parentElement);
}

// ============================================================
// الداشبورد
// ============================================================
async function renderDashboardPage() {
  try {
    const data = await api.getDashboardData();
    window.__dashboardData = data;
    setContent_(buildDashboardHtml_(data));
  } catch (err) { showErrorToast_(err); }
}

function buildDashboardHtml_(d) {
  const cur = state.settings.currency || 'جنيه';
  let html = '';

  html += '<div class="grid grid-4">';
  html += statCard_('💰', 'إجمالي المبيعات (الشهر)', formatMoney_(d.sales.total, cur), 'أونلاين ' + formatMoney_(d.sales.online, cur) + ' · محل ' + formatMoney_(d.sales.store, cur), true);
  html += statCard_('💸', 'المصروفات (الشهر)', formatMoney_(d.expenses.total, cur), '', false);
  html += statCard_('⚠️', 'منتجات منخفضة', d.lowStockCount, '', false, 'goToLowStockInventory_()');
  html += statCard_('⚖️', 'مستحقات (عملاء/موردين)', formatMoney_(d.receivables, cur) + ' / ' + formatMoney_(d.payables, cur), 'لينا / علينا', false);
  html += '</div>';

  html += '<div class="section-title">الخزنة <span class="count-chip">خصوصية 👁</span></div>';
  html += '<div class="grid grid-4">';
  html += unifiedTreasuryCardHtml_(d.treasury, cur);
  html += statCard_('👛', 'العهدة', formatMoney_(d.pettyCash, cur), '', false);
  html += '</div>';

  if (d.partnersShares && d.partnersShares.length > 0) {
    let totShare = 0, totPct = 0;
    d.partnersShares.forEach(function (p) { totShare += Number(p.share || 0); totPct += Number(p.ownershipPercent || 0); });
    html += '<div class="section-title">حصص الشركاء</div><div class="card">' +
      '<div class="table-wrap"><table><thead><tr><th>الشريك</th><th class="num">نسبة الملكية</th><th class="num">الحصة</th></tr></thead><tbody>';
    html += d.partnersShares.map(function (p) {
      return '<tr><td><b>' + escapeHtml_(p.name) + '</b></td>' +
        '<td class="num">' + roundPct_(p.ownershipPercent || 0) + '%</td>' +
        '<td class="num">' + formatMoney_(p.share, cur) + '</td></tr>';
    }).join('');
    html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(d.partnersShares.length) + ' شريك</td>' +
      '<td class="num">' + roundPct_(totPct) + '%</td><td class="num">' + formatMoney_(totShare, cur) + '</td></tr></tfoot></table></div></div>';
  }

  html += '<div class="section-title">مؤشرات الربحية</div><div class="grid grid-4">';
  html += statCard_('📈', 'صافي الربح', '<span class="' + (d.profit.netProfit >= 0 ? 'money-positive' : 'money-negative') + '">' + formatMoney_(d.profit.netProfit, cur) + '</span>', 'هامش ' + roundPct_(d.profit.npMargin) + '%', true);
  html += statCard_('🧾', 'عدد عمليات البيع', d.sales.count, '', false);
  html += statCard_('📐', 'GP / Sales', roundPct_(d.profit.gpMargin) + '%', '', false);
  html += statCard_('📐', 'NP / Sales', roundPct_(d.profit.npMargin) + '%', '', false);
  html += '</div>';

  html += '<div class="section-title">تنبيهات مخزون منخفض <span class="count-chip">' + d.lowStockCount + '</span></div><div class="card" style="cursor:pointer;" onclick="goToLowStockInventory_()">';
  if (!d.lowStockAlerts || d.lowStockAlerts.length === 0) {
    html += emptyRow_('✅', 'لا يوجد تنبيهات حاليًا');
  } else {
    let totQty = 0;
    d.lowStockAlerts.forEach(function (a) { totQty += Number(a.quantity || 0); });
    html += '<div class="table-wrap"><table><thead><tr><th>الصنف</th><th>اللون</th><th>المقاس</th><th class="num">الكمية</th></tr></thead><tbody>';
    html += d.lowStockAlerts.map(function (a) {
      return '<tr><td><b>' + escapeHtml_(a.productName) + '</b></td><td>' + escapeHtml_(a.color || '—') + '</td>' +
        '<td>' + escapeHtml_(a.size || '—') + '</td><td class="num"><span class="pill warning">' + fmtNum_(a.quantity) + '</span></td></tr>';
    }).join('');
    html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(d.lowStockAlerts.length) + ' صنف</td><td></td><td></td>' +
      '<td class="num">' + fmtNum_(totQty) + '</td></tr></tfoot></table></div>';
  }
  html += '</div>';

  html += '<div class="section-title">أحدث العمليات</div><div class="card">';
  if (!d.recentOperations || d.recentOperations.length === 0) {
    html += emptyRow_('🕊️', 'لا يوجد عمليات بعد');
  } else {
    html += '<div class="table-wrap"><table><thead><tr><th>المستخدم</th><th>العملية</th><th>الوقت</th></tr></thead><tbody>';
    html += d.recentOperations.slice(0, 8).map(function (op) {
      return '<tr><td><b>' + escapeHtml_(op.username) + '</b></td><td>' + escapeHtml_(op.operation) + '</td>' +
        '<td>' + formatDateTime_(op.time) + '</td></tr>';
    }).join('');
    html += '</tbody><tfoot><tr><td>الإجمالي · آخر ' + fmtNum_(Math.min(d.recentOperations.length, 8)) + ' عملية</td><td></td><td></td></tr></tfoot></table></div>';
  }
  html += '</div>';

  return html;
}

function statCard_(icon, label, value, sub, accent, onclick) {
  return '<div class="card stat-card' + (accent ? ' accent' : '') + '"' + (onclick ? ' style="cursor:pointer;" onclick="' + onclick + '"' : '') + '>' +
    '<div class="stat-icon">' + icon + '</div><div class="card-label">' + label + '</div><div class="card-value">' + value + '</div>' +
    (sub ? '<div class="card-sub">' + sub + '</div>' : '') + '</div>';
}
function emptyRow_(icon, msg) { return '<div class="empty-state" style="padding:26px;"><span class="emoji" style="font-size:24px;">' + icon + '</span><div class="msg" style="font-size:12.5px;">' + msg + '</div></div>'; }

// بتحول أي نص مستخدم (اسم منتج، اسم عميل، إلخ) لنص آمن قبل حقنه في الـ HTML
// عشان تمنع XSS لو النص فيه علامات زي < > " ' لكسر الـ HTML أو تنفيذ كود
function escapeHtml_(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function unifiedTreasuryCardHtml_(treasury, currency) {
  const totalRevealed = state.treasuryRevealed.total;
  const cashRevealed = state.treasuryRevealed.cash;
  const bankRevealed = state.treasuryRevealed.bank;

  return '<div class="card stat-card" style="grid-column: span 2;">' +
    '<div class="card-row">' +
      '<div class="stat-icon">🔒</div>' +
      '<button class="eye-btn" onclick="toggleTreasuryEye_(\'total\')">' + (totalRevealed ? '🙈' : '👁') + '</button>' +
    '</div>' +
    '<div class="card-label" style="margin-top:10px;">إجمالي الخزنة</div>' +
    '<div class="card-value big ' + (totalRevealed ? '' : 'hidden-value') + '">' + (totalRevealed ? formatMoney_(treasury.total, currency) : '••••••') + '</div>' +
    '<div style="display:flex; gap:22px; margin-top:14px; padding-top:14px; border-top:1px solid var(--border);">' +
      '<div style="flex:1;"><div class="card-row"><span class="card-label" style="margin:0;">💵 كاش</span>' +
        '<button class="eye-btn" style="padding:3px 7px; font-size:11px;" onclick="toggleTreasuryEye_(\'cash\')">' + (cashRevealed ? '🙈' : '👁') + '</button></div>' +
        '<div style="font-size:15px; font-weight:800; margin-top:4px;" class="' + (cashRevealed ? '' : 'hidden-value') + '">' + (cashRevealed ? formatMoney_(treasury.cash, currency) : '••••') + '</div></div>' +
      '<div style="flex:1;"><div class="card-row"><span class="card-label" style="margin:0;">🏦 بنك</span>' +
        '<button class="eye-btn" style="padding:3px 7px; font-size:11px;" onclick="toggleTreasuryEye_(\'bank\')">' + (bankRevealed ? '🙈' : '👁') + '</button></div>' +
        '<div style="font-size:15px; font-weight:800; margin-top:4px;" class="' + (bankRevealed ? '' : 'hidden-value') + '">' + (bankRevealed ? formatMoney_(treasury.bank, currency) : '••••') + '</div></div>' +
    '</div></div>';
}
function toggleTreasuryEye_(key) { state.treasuryRevealed[key] = !state.treasuryRevealed[key]; setContent_(buildDashboardHtml_(window.__dashboardData)); }

// ============================================================
// شاشة الكاشير (POS)
// ============================================================
let posCart = [];
try { posCart = JSON.parse(localStorage.getItem('posCart_') || '[]'); } catch (e) { posCart = []; }
function persistPosCart_() { try { localStorage.setItem('posCart_', JSON.stringify(posCart)); } catch (e) { /* تجاهل */ } }

let posAllProducts = [];

function renderPosPage() {
  setContent_(
    '<div class="grid grid-2">' +
      '<div class="card">' +
        '<div class="card-heading">🛍️ المنتجات</div>' +
        '<div class="card-desc">دوسي على أي منتج عشان تضيفيه للسلة، أو دوري لو عايزة تفلتري</div>' +
        '<div class="field"><input type="text" id="posSearchInput" oninput="posSearch_(this.value)" placeholder="فلترة (اختياري) أو سكان باركود..."></div>' +
        '<div id="posSearchResults" style="margin-top:14px;"></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-heading">🛒 السلة الحالية</div>' +
        '<div id="posCartList" style="margin:14px 0;"></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label>اسم العميل (اختياري)</label><input type="text" id="posCustomerName" placeholder="مثلاً: أحمد محمد"></div>' +
          '<div class="field"><label>رقم التليفون (اختياري)</label><input type="text" id="posCustomerPhone" placeholder="01xxxxxxxxx"></div>' +
        '</div>' +
        '<div class="form-grid" style="margin-top:10px;">' +
          '<div class="field"><label>الخصم</label><input type="number" id="posDiscount" value="0"></div>' +
          '<div class="field"><label>طريقة الدفع</label><select id="posPaymentMethod" onchange="onPosPaymentMethodChange_()"><option>كاش</option><option>فودافون كاش</option><option>بطاقة</option><option>انستاباي</option><option value="آجل">آجل - فاتورة عميل</option></select></div>' +
        '</div>' +
        '<div class="field" id="posTreasuryFieldWrap"><label>هتضاف لحساب</label><select id="posTreasuryAccount"><option value="">جاري التحميل...</option></select></div>' +
        '<div id="posInvoiceSection" style="display:none;"></div>' +
        '<button class="btn success block" style="margin-top:16px;" onclick="submitPosSale_()">✅ إتمام البيع</button>' +
        '<button class="btn danger block" style="margin-top:10px;" onclick="openStandaloneReturnModal_()">↩️ مرتجع منتج</button>' +
      '</div>' +
    '</div>' +
    '<div class="section-title">ملخص اليوم</div><div id="posTodaySummary" class="grid grid-3"></div>'
  );
  renderPosCart_();
  loadPosSummary_();
  loadPosProductGrid_();
  loadPosTreasuryOptions_();
}

async function loadPosTreasuryOptions_() {
  try {
    const accounts = await getTreasuryAccountsCached_();
    var __ht = document.getElementById('posTreasuryAccount'); if (__ht) __ht.innerHTML = treasuryAccountOptionsHtml_(accounts);
    refreshSelect_('posTreasuryAccount');
  } catch (err) { /* صامت — مش بيمنع إتمام البيع لو فشل التحميل */ }
}

async function loadPosProductGrid_() {
  var __ht = document.getElementById('posSearchResults'); if (__ht) __ht.innerHTML = emptyRow_('⏳', 'جاري التحميل...');
  try {
    const idx = await api.getInventoryIndex();
    posAllProducts = Object.values(idx.products)
      .filter(function (p) { return p.status === 'نشط'; })
      .map(function (p) { return { code: p.code, name: p.name, basePrice: p.basePrice, variants: p.variants.filter(function (v) { return v.status === 'نشط'; }) }; })
      .sort(function (a, b) { return a.code.localeCompare(b.code); });
    renderPosProductGrid_(posAllProducts);
  } catch (err) { showErrorToast_(err); }
}

function renderPosProductGrid_(list) {
  var __ht = document.getElementById('posSearchResults'); if (__ht) __ht.innerHTML = list.length === 0 ? emptyRow_('📦', 'لا يوجد منتجات') : buildProductResultsHtml_(list, 'addToPosCart_');
}

function posSearchKeydown_(event) {
  if (event.key !== 'Enter') return;
  const code = event.target.value.trim();
  if (!code) return;
  let matchProduct = null, matchVariant = null;
  for (const p of posAllProducts) {
    const v = p.variants.find(function (v) { return v.code === code; });
    if (v) { matchProduct = p; matchVariant = v; break; }
  }
  if (matchVariant) {
    const label = matchProduct.name + (matchVariant.color || matchVariant.size ? ' — ' + (matchVariant.color || '') + ' ' + (matchVariant.size || '') : '');
    addToPosCart_(matchVariant.code, label, matchVariant.specialPrice || matchProduct.basePrice);
    event.target.value = '';
    posSearch_('');
  }
}

function posSearch_(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) { renderPosProductGrid_(posAllProducts); return; }
  const filtered = posAllProducts.filter(function (p) {
    if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) return true;
    return p.variants.some(function (v) { return v.code.toLowerCase().includes(q) || (v.color || '').toLowerCase().includes(q) || (v.size || '').toLowerCase().includes(q); });
  });
  renderPosProductGrid_(filtered);
}

// ------------------------------------------------------------
// مرتجع منتج مباشر — بحث عن المنتج زي البيع بالظبط، من غير أي
// حاجة برقم فاتورة قديمة. بيزوّد المخزون ويقلل الإيراد فورًا
// ------------------------------------------------------------
let returnCart = [];
let returnLinkedSale = null;

async function openStandaloneReturnModal_() {
  returnCart = [];
  returnLinkedSale = null;
  const body = '<div class="field"><label>ربط المرتجع بفاتورة؟ (اختياري)</label><input type="text" id="returnInvoiceSearch" oninput="returnInvoiceSearch_(this.value)" placeholder="دوري برقم الفاتورة أو اسم العميل..."></div>' +
    '<div id="returnInvoiceResults"></div>' +
    '<div id="returnLinkedSaleBadge" style="display:none; margin-bottom:14px;"></div>' +
    '<div class="field"><input type="text" id="returnSearchInput" oninput="returnProductSearch_(this.value)" placeholder="🔍 دوري عن المنتج..."></div>' +
    '<div id="returnSearchResults" style="margin-top:12px; max-height:220px; overflow-y:auto;"></div>' +
    '<div class="section-title" style="margin-top:14px;">الأصناف المرتجعة</div>' +
    '<div id="returnCartList"></div>' +
    '<div class="field" style="margin-top:12px;"><label>طريقة الدفع الأصلية</label><select id="returnPaymentMethod" onchange="onReturnPaymentMethodChange_()"><option>كاش</option><option>فودافون كاش</option><option>بطاقة</option><option>انستاباي</option><option value="آجل">آجل</option></select></div>' +
    '<div class="field" id="returnTreasuryFieldWrap"><label>هيتخصم من حساب</label><select id="returnTreasuryAccount"><option value="">جاري التحميل...</option></select></div>';

  openModal('↩️ مرتجع منتج', 'دوري عن المنتج، حددي الكمية، وسجّلي المرتجع', body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="submitStandaloneReturn_()">✅ تسجيل المرتجع</button>');

  renderReturnCart_();
  if (!posAllProducts || posAllProducts.length === 0) { await loadPosProductGrid_(); }
  renderReturnProductGrid_(posAllProducts || []);
  getTreasuryAccountsCached_().then(function (accounts) {
    var __ht = document.getElementById('returnTreasuryAccount'); if (__ht) __ht.innerHTML = treasuryAccountOptionsHtml_(accounts);
    refreshSelect_('returnTreasuryAccount');
  }).catch(function () { /* صامت */ });
}

async function returnInvoiceSearch_(query) {
  const el = document.getElementById('returnInvoiceResults');
  if (!query || query.length < 2) { el.innerHTML = ''; return; }
  try {
    const results = await api.posSearchSaleForReturn(query);
    const cur = state.settings.currency || 'جنيه';
    el.innerHTML = results.length === 0 ? emptyRow_('🔎', 'لا يوجد نتائج') :
      results.map(function (r) {
        return '<div class="list-item" style="cursor:pointer;" onclick="linkReturnToSale_(\'' + r.saleId.replace(/'/g, "\\'") + '\', \'' + (r.customerName || '').replace(/'/g, "\\'") + '\')">' +
          '<span>' + r.saleId + ' — ' + (r.customerName || 'بدون اسم') + '</span><span>' + formatMoney_(r.total, cur) + '</span></div>';
      }).join('');
  } catch (err) { showErrorToast_(err); }
}

function linkReturnToSale_(saleId, customerName) {
  returnLinkedSale = saleId;
  var __ht = document.getElementById('returnInvoiceSearch'); if (__ht) __ht.value = '';
  var __ht = document.getElementById('returnInvoiceResults'); if (__ht) __ht.innerHTML = '';
  const badge = document.getElementById('returnLinkedSaleBadge');
  badge.style.display = 'block';
  badge.innerHTML = '<div class="list-item"><span class="pill success">🔗 مرتبط بفاتورة ' + saleId + (customerName ? ' — ' + customerName : '') + '</span>' +
    '<span style="cursor:pointer; color:var(--danger);" onclick="unlinkReturnSale_()">✕ إلغاء الربط</span></div>';
}

function unlinkReturnSale_() {
  returnLinkedSale = null;
  var __ht = document.getElementById('returnLinkedSaleBadge'); if (__ht) __ht.style.display = 'none';
  var __ht = document.getElementById('returnLinkedSaleBadge'); if (__ht) __ht.innerHTML = '';
}

function renderReturnProductGrid_(list) {
  const el = document.getElementById('returnSearchResults');
  if (!el) return;
  el.innerHTML = list.length === 0 ? emptyRow_('📦', 'لا يوجد منتجات') : buildProductResultsHtml_(list, 'addToReturnCart_');
}

function returnProductSearch_(query) {
  const q = (query || '').trim().toLowerCase();
  const source = posAllProducts || [];
  if (!q) { renderReturnProductGrid_(source); return; }
  const filtered = source.filter(function (p) {
    if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) return true;
    return p.variants.some(function (v) { return v.code.toLowerCase().includes(q) || (v.color || '').toLowerCase().includes(q) || (v.size || '').toLowerCase().includes(q); });
  });
  renderReturnProductGrid_(filtered);
}

function addToReturnCart_(variantCode, label, price) {
  const existing = returnCart.find(function (i) { return i.variantCode === variantCode; });
  if (existing) existing.qty += 1; else returnCart.push({ variantCode: variantCode, label: label, price: price, qty: 1 });
  renderReturnCart_();
}

function renderReturnCart_() {
  const el = document.getElementById('returnCartList');
  if (!el) return;
  if (returnCart.length === 0) { el.innerHTML = emptyRow_('↩️', 'لسه محددتش أي صنف'); return; }
  let total = 0;
  el.innerHTML = returnCart.map(function (i, idx) {
    total += i.price * i.qty;
    return '<div class="list-item"><span>' + i.label + '</span><span>سعر <input type="number" value="' + i.price + '" style="width:65px; padding:5px;" onchange="updateReturnItemPrice_(' + idx + ', this.value)"> ' +
      'كمية <input type="number" value="' + i.qty + '" style="width:50px; padding:5px;" onchange="updateReturnItemQty_(' + idx + ', this.value)"> ' +
      '<span class="del-x" onclick="removeFromReturnCart_(' + idx + ')" style="cursor:pointer;">✕</span></span></div>';
  }).join('') + '<div class="list-item"><b>الإجمالي</b><b>' + total + '</b></div>';
}
function updateReturnItemPrice_(idx, val) { returnCart[idx].price = Number(val); renderReturnCart_(); }
function updateReturnItemQty_(idx, val) { returnCart[idx].qty = Number(val); renderReturnCart_(); }
function removeFromReturnCart_(idx) { returnCart.splice(idx, 1); renderReturnCart_(); }

function onReturnPaymentMethodChange_() {
  const val = document.getElementById('returnPaymentMethod').value;
  var __ht = document.getElementById('returnTreasuryFieldWrap'); if (__ht) __ht.style.display = val === 'آجل' ? 'none' : 'block';
}

async function submitStandaloneReturn_() {
  if (returnCart.length === 0) { showToast_('حددي صنف واحد على الأقل', 'error'); return; }
  const paymentMethod = document.getElementById('returnPaymentMethod').value;
  const treasuryAccountId = document.getElementById('returnTreasuryAccount').value || null;
  const items = returnCart.map(function (i) { return { variantCode: i.variantCode, qty: i.qty, price: i.price }; });
  const saleReference = returnLinkedSale;
  closeModal();
  try {
    await api.recordStandaloneReturn({ username: state.user.username }, items, paymentMethod, treasuryAccountId, '', saleReference);
    showToast_('تم تسجيل المرتجع ✅ اتزود في المخزون واتقل من الإيراد', 'success');
    loadPosSummary_(); loadPosProductGrid_();
  } catch (err) { showErrorToast_(err); }
}

// ------------------------------------------------------------
// مودال مرتجع جزئي مشترك — تحديد الكمية المرتجعة من كل صنف
// (يُستخدم من شاشة المبيعات عند الإرجاع مقابل فاتورة محددة)
// ------------------------------------------------------------
let pendingReturnItems = [];
let pendingReturnSaleId = '';
let pendingReturnRefreshFn = null;

async function openReturnModal_(saleId, items, refreshFn) {
  const openItems = (items || []).filter(function (it) { return remainingOfReturnItem_(it) > 0; });
  if (openItems.length === 0) { showToast_('كل أصناف البيعة دي اترجعت بالفعل', 'error'); return; }
  pendingReturnItems = openItems;
  pendingReturnSaleId = saleId;
  pendingReturnRefreshFn = refreshFn;
  const accounts = await getTreasuryAccountsCached_().catch(function () { return []; });
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  const fmt = fmtNum_;

  const body = '<div class="hint" style="margin-bottom:10px;">حددي الكمية اللي فعلاً رجعتلك من كل صنف — سيبي 0 لأي صنف مترجعش. المتبقي لكل صنف هو أقصى كمية ممكن ترجع.</div>' +
    '<div>' + openItems.map(function (it, idx) {
      const rem = remainingOfReturnItem_(it);
      const ret = Number(it.returnedQty || 0);
      return '<div class="card" style="background:var(--surface-2); padding:10px; margin-bottom:8px;">' +
        '<div class="card-row"><b>' + escapeHtml_(it.variantCode) + '</b><span class="hint">اتباع: ' + fmt(it.qty) + ' · اترجع قبل كده: ' + fmt(ret) + '</span></div>' +
        '<div class="card-row" style="margin-top:4px;"><span class="hint">المتبقي القابل للإرجاع: <b>' + fmt(rem) + '</b></span><span class="hint">سعر الوحدة: ' + formatMoney_(it.price, cur) + '</span></div>' +
        '<div class="field" style="margin-top:8px; margin-bottom:0;"><label>الكمية المرتجعة</label>' +
        '<input type="number" id="retQty_' + idx + '" value="0" min="0" max="' + rem + '" oninput="updateReturnPreview_()"></div></div>';
    }).join('') + '</div>' +
    '<div class="card" style="background:var(--surface-2); padding:10px;"><div class="card-row"><b>إجمالي المبلغ المرتجع</b><b id="returnPreviewTotal">' + formatMoney_(0, cur) + '</b></div></div>' +
    '<div class="field"><label>هتتخصم من حساب (لو كانت البيعة كاش)</label><select id="returnTreasuryAccount">' + treasuryAccountOptionsHtml_(accounts) + '</select></div>';

  openModal('↩️ مرتجع بيعة ' + saleId, '', body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="submitPartialReturn_()">✅ تسجيل المرتجع</button>');
  updateReturnPreview_();
}

function remainingOfReturnItem_(it) {
  const total = Number(it.qty || 0);
  if (it.remaining !== undefined && it.remaining !== null) return Math.max(0, Number(it.remaining));
  return Math.max(0, total - Number(it.returnedQty || 0));
}

function updateReturnPreview_() {
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  let total = 0;
  pendingReturnItems.forEach(function (it, idx) {
    const input = document.getElementById('retQty_' + idx);
    if (!input) return;
    const qty = Math.min(Math.max(Number(input.value) || 0, 0), remainingOfReturnItem_(it));
    total += qty * Number(it.price || 0);
  });
  const el = document.getElementById('returnPreviewTotal');
  if (el) el.textContent = formatMoney_(total, cur);
}

async function submitPartialReturn_() {
  const treasuryAccountId = document.getElementById('returnTreasuryAccount').value || null;
  const returnItems = [];
  let isFull = true;
  pendingReturnItems.forEach(function (it, idx) {
    const input = document.getElementById('retQty_' + idx);
    if (!input) return;
    const rem = remainingOfReturnItem_(it);
    const qty = Math.min(Math.max(Number(input.value) || 0, 0), rem);
    if (qty < rem) isFull = false;
    if (qty > 0) returnItems.push({ variantCode: it.variantCode, qty: qty, price: it.price });
  });
  if (returnItems.length === 0) { showToast_('حددي كمية مرتجعة لصنف واحد على الأقل', 'error'); return; }
  closeModal();
  try {
    const res = await api.recordPartialReturn({ username: state.user.username }, pendingReturnSaleId, returnItems, isFull, treasuryAccountId);
    const cur = (state.settings && state.settings.currency) || 'جنيه';
    showToast_('تم تسجيل المرتجع ✅ — المبلغ المرتجع ' + formatMoney_((res && res.refund) || 0, cur), 'success');
    if (pendingReturnRefreshFn) pendingReturnRefreshFn();
  } catch (err) { showErrorToast_(err); }
}

function buildProductResultsHtml_(results, addFnName) {
  if (results.length === 0) return emptyRow_('🔎', 'لا يوجد نتائج');
  const tilesHtml = results.map(function (p) {
    return p.variants.map(function (v) {
      const rawLabel = variantLabel_(p.name, v.color, v.size).replace(/'/g, '');
      const label = escapeHtml_(rawLabel);
      const price = v.specialPrice || p.basePrice;
      return '<div class="product-tile" onclick="' + addFnName + '(\'' + escapeHtml_(v.code) + '\', \'' + label + '\', ' + price + ')">' +
        '<div class="product-thumb">' + ((state.settings && state.settings.productIcon) || '📦') + '</div>' +
        '<div class="product-tile-info"><div class="product-tile-name">' + escapeHtml_(p.name) + '</div>' +
        '<div class="product-tile-meta">' + escapeHtml_(v.color) + ' · ' + escapeHtml_(v.size) + ' · متاح: ' + v.quantity + '</div></div>' +
        '<b>' + price + '</b></div>';
    }).join('');
  }).join('');
  // حاوية بارتفاع ثابت (بتوري حوالي 8 نتايج قبل ما يبدأ السكرول) والسكرول بيبقى جواها بس، مش في الصفحة كلها
  return '<div style="max-height:620px; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch;">' + tilesHtml + '</div>';
}

function addToPosCart_(variantCode, label, price) {
  const existing = posCart.find(function (i) { return i.variantCode === variantCode; });
  if (existing) existing.qty += 1; else posCart.push({ variantCode: variantCode, label: label, price: price, qty: 1 });
  renderPosCart_();
  showToast_('تمت الإضافة للسلة', 'success');
}

function renderPosCart_() {
  persistPosCart_();
  const el = document.getElementById('posCartList');
  if (posCart.length === 0) { el.innerHTML = emptyRow_('🛒', 'السلة فاضية'); return; }
  let total = 0;
  el.innerHTML = posCart.map(function (i, idx) {
    total += i.price * i.qty;
    return '<div class="variant-chip" style="width:100%; justify-content:space-between; box-sizing:border-box;">' +
      '<span>' + i.label + ' <span style="color:var(--text-faint);">— ' + (i.price * i.qty) + '</span></span>' +
      '<span style="display:flex; align-items:center; gap:6px;">' +
        '<button class="qty-btn" onclick="changeCartQty_(' + idx + ', -1)">−</button>' +
        '<input type="number" class="qty-input" value="' + i.qty + '" min="0" onchange="setCartQty_(' + idx + ', this.value)">' +
        '<button class="qty-btn" onclick="changeCartQty_(' + idx + ', 1)">+</button>' +
        '<span class="del-x" onclick="removeFromCart_(' + idx + ')">✕</span>' +
      '</span></div>';
  }).join('') + '<div class="list-item" style="margin-top:10px;"><b>الإجمالي</b><b style="font-size:17px;">' + total + '</b></div>';
}

function changeCartQty_(idx, delta) {
  const item = posCart[idx];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) posCart.splice(idx, 1);
  renderPosCart_();
}

function setCartQty_(idx, value) {
  const item = posCart[idx];
  if (!item) return;
  const qty = Math.floor(Number(value)) || 0;
  if (qty <= 0) posCart.splice(idx, 1); else item.qty = qty;
  renderPosCart_();
}

function removeFromCart_(idx) { posCart.splice(idx, 1); renderPosCart_(); }

async function submitPosSale_() {
  if (posCart.length === 0) { showToast_('السلة فاضية', 'error'); return; }
  const discount = Number(document.getElementById('posDiscount').value) || 0;
  const paymentMethod = document.getElementById('posPaymentMethod').value;
  const customerName = document.getElementById('posCustomerName').value.trim();
  const customerPhone = document.getElementById('posCustomerPhone').value.trim();

  if (paymentMethod === 'آجل') { await submitPosSaleOnInvoice_(discount); return; }

  const treasuryAccountId = document.getElementById('posTreasuryAccount').value || null;
  const cartSnapshot = posCart.map(function (i) { return { label: i.label, qty: i.qty, price: i.price }; });
  try {
    const res = await api.posSale({ username: state.user.username }, posCart.map(function (i) { return { variantCode: i.variantCode, qty: i.qty, price: i.price }; }), discount, paymentMethod, treasuryAccountId, customerName, customerPhone);
    posCart = []; renderPosCart_();
    var __ht = document.getElementById('posSearchInput'); if (__ht) __ht.value = '';
    var __ht = document.getElementById('posCustomerName'); if (__ht) __ht.value = '';
    var __ht = document.getElementById('posCustomerPhone'); if (__ht) __ht.value = '';
    loadPosSummary_();
    loadPosProductGrid_();
    offerReceiptPrint_(res, cartSnapshot, discount, paymentMethod, customerName, customerPhone);
  } catch (err) { api.logRefused('post_sale', Object.assign({ error: String((err && err.message) || err) }, { items: posCart.length, discount: discount, paymentMethod: paymentMethod })); showErrorToast_(err); }
}

// ------------------------------------------------------------
// سؤال عن طباعة الفاتورة بعد إتمام البيعة + الطباعة الفعلية عن طريق
// نافذة مخفية (iframe) بتستخدم طابعة الجهاز المثبتة (بما فيها طابعات
// الفواتير الحرارية لو متظبطة كطابعة عادية في نظام التشغيل)
// ------------------------------------------------------------
function offerReceiptPrint_(saleResult, items, discount, paymentMethod, customerName, customerPhone) {
  openModal('✅ تمت البيعة بنجاح', 'الإجمالي: ' + saleResult.total + ' — عايزة تطبعي فاتورة؟', '',
    '<button class="btn secondary" onclick="closeModal()">لأ، شكرًا</button>' +
    '<button class="btn success" onclick=\'printReceipt_(' + JSON.stringify(saleResult) + ',' + JSON.stringify(items) + ',' + discount + ',' + JSON.stringify(paymentMethod) + ',' + JSON.stringify(customerName) + ',' + JSON.stringify(customerPhone) + '); closeModal();\'>🖨️ طباعة</button>');
}

function printReceipt_(saleResult, items, discount, paymentMethod, customerName, customerPhone) {
  const cur = (state.settings && state.settings.currency) || '';
  const brand = (state.settings && state.settings.brandName) || 'ERP Pro';
  const subtotal = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  const now = new Date();

  const rows = items.map(function (i) {
    return '<tr><td>' + i.label + '</td><td style="text-align:center;">' + i.qty + '</td><td style="text-align:left;">' + (i.price * i.qty) + '</td></tr>';
  }).join('');

  const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة</title><style>' +
    'body{font-family:Tajawal,Arial,sans-serif; width:280px; margin:0 auto; padding:10px; font-size:12px; color:#000;}' +
    'h2{text-align:center; margin:0 0 4px;} .c{text-align:center;} hr{border:none; border-top:1px dashed #000; margin:8px 0;}' +
    'table{width:100%; border-collapse:collapse;} td{padding:3px 0; font-size:11.5px;}' +
    '.tot{font-size:14px; font-weight:bold; display:flex; justify-content:space-between; margin-top:6px;}' +
    '.row{display:flex; justify-content:space-between; font-size:11px; margin:2px 0;}' +
    '</style></head><body>' +
    '<h2>' + brand + '</h2>' +
    '<div class="c">فاتورة بيع</div>' +
    '<div class="row"><span>رقم البيعة</span><span>' + saleResult.saleNumber + '</span></div>' +
    '<div class="row"><span>التاريخ</span><span>' + formatDateTime_(now) + '</span></div>' +
    (customerName ? '<div class="row"><span>العميل</span><span>' + customerName + '</span></div>' : '') +
    (customerPhone ? '<div class="row"><span>التليفون</span><span>' + customerPhone + '</span></div>' : '') +
    '<hr><table><thead><tr><td><b>الصنف</b></td><td style="text-align:center;"><b>الكمية</b></td><td style="text-align:left;"><b>الإجمالي</b></td></tr></thead><tbody>' + rows + '</tbody></table><hr>' +
    '<div class="row"><span>الإجمالي الفرعي</span><span>' + subtotal + ' ' + cur + '</span></div>' +
    (discount > 0 ? '<div class="row"><span>الخصم</span><span>-' + discount + ' ' + cur + '</span></div>' : '') +
    '<div class="tot"><span>الإجمالي</span><span>' + saleResult.total + ' ' + cur + '</span></div>' +
    '<div class="row" style="margin-top:6px;"><span>طريقة الدفع</span><span>' + paymentMethod + '</span></div>' +
    '<hr><div class="c">شكرًا لتعاملكم معنا 🌸</div>' +
    '</body></html>';

  let iframe = document.getElementById('receiptPrintFrame');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'receiptPrintFrame';
    iframe.style.position = 'fixed'; iframe.style.right = '-9999px'; iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = 'none';
    document.body.appendChild(iframe);
  }
  const doc = iframe.contentWindow.document;
  doc.open(); doc.write(html); doc.close();
  iframe.contentWindow.focus();
  setTimeout(function () { iframe.contentWindow.print(); }, 200);
}

// ------------------------------------------------------------
// البيع "آجل" من الكاشير مباشرة — إما فتح فاتورة عميل جديدة أو
// الإضافة على فاتورة مفتوحة موجودة، بدل الدفع الفوري
// ------------------------------------------------------------
function onPosPaymentMethodChange_() {
  const val = document.getElementById('posPaymentMethod').value;
  const section = document.getElementById('posInvoiceSection');
  var __ht = document.getElementById('posTreasuryFieldWrap'); if (__ht) __ht.style.display = val === 'آجل' ? 'none' : 'block';
  if (val === 'آجل') {
    section.style.display = 'block';
    section.innerHTML =
      '<div class="section-title" style="margin-top:6px;">فاتورة العميل</div>' +
      '<div class="field"><select id="posInvoiceMode" onchange="onPosInvoiceModeChange_()"><option value="new">فتح فاتورة جديدة</option><option value="existing">إضافة على فاتورة مفتوحة</option></select></div>' +
      '<div id="posInvoiceModeFields"></div>';
    onPosInvoiceModeChange_();
    enhanceSelects_(section);
  } else { section.style.display = 'none'; section.innerHTML = ''; }
}

function onPosInvoiceModeChange_() {
  const mode = document.getElementById('posInvoiceMode').value;
  const el = document.getElementById('posInvoiceModeFields');
  if (mode === 'new') {
    el.innerHTML = '<div class="form-grid"><div class="field"><label>اسم العميل <span class="req">*</span></label><input type="text" id="posInvCustomerName"></div>' +
      '<div class="field"><label>تليفون (اختياري)</label><input type="text" id="posInvCustomerPhone"></div></div>';
  } else {
    el.innerHTML = '<div class="field"><label>ابحثي عن الفاتورة (اسم العميل)</label><input type="text" id="posInvSearchInput" oninput="posInvoiceSearch_(this.value)"></div>' +
      '<div id="posInvSearchResults"></div><input type="hidden" id="posSelectedInvoiceId">';
  }
}

async function posInvoiceSearch_(query) {
  if (!query || query.length < 2) { var __ht = document.getElementById('posInvSearchResults'); if (__ht) __ht.innerHTML = ''; return; }
  try {
    const invoices = await api.listInvoices({});
    const matched = invoices.filter(function (i) { return i.status !== 'مدفوعة بالكامل' && i.customerName.toLowerCase().includes(query.toLowerCase()); });
    var __ht = document.getElementById('posInvSearchResults'); if (__ht) __ht.innerHTML = matched.length === 0 ? emptyRow_('🔎', 'لا يوجد فواتير مفتوحة بهذا الاسم') :
      matched.map(function (i) {
        const safeName = escapeHtml_(i.customerName.replace(/'/g, ''));
        return '<div class="list-item" style="cursor:pointer;" onclick="selectPosInvoice_(\'' + escapeHtml_(i.invoiceId) + '\', \'' + safeName + '\')"><span>' + escapeHtml_(i.customerName) + ' — ' + escapeHtml_(i.invoiceNumber) + '</span><span class="pill warning">متبقي ' + i.remaining + '</span></div>';
      }).join('');
  } catch (err) { showErrorToast_(err); }
}

function selectPosInvoice_(id, name) {
  var __ht = document.getElementById('posSelectedInvoiceId'); if (__ht) __ht.value = id;
  var __ht = document.getElementById('posInvSearchResults'); if (__ht) __ht.innerHTML = '<div class="hint">✅ هيتضاف على فاتورة: ' + escapeHtml_(name) + '</div>';
}

async function submitPosSaleOnInvoice_(discount) {
  const mode = document.getElementById('posInvoiceMode').value;
  const subtotal = posCart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  const ratio = discount > 0 && subtotal > 0 ? Math.max(0, (subtotal - discount) / subtotal) : 1;
  const items = posCart.map(function (i) { return { variantCode: i.variantCode, qty: i.qty, price: Math.round(i.price * ratio * 100) / 100 }; });

  try {
    let invoiceId;
    if (mode === 'new') {
      const name = document.getElementById('posInvCustomerName').value.trim();
      const phone = document.getElementById('posInvCustomerPhone').value.trim();
      if (!name) { showToast_('اسم العميل مطلوب', 'error'); return; }
      const opened = await api.openInvoice({ username: state.user.username }, { customerName: name, customerPhone: phone });
      invoiceId = opened.invoiceId;
    } else {
      invoiceId = document.getElementById('posSelectedInvoiceId').value;
      if (!invoiceId) { showToast_('اختاري فاتورة الأول', 'error'); return; }
    }

    await api.addItemsToInvoice({ username: state.user.username }, invoiceId, items);
    showToast_('تم تسجيل الأصناف على الفاتورة ✅', 'success');
    posCart = []; renderPosCart_();
    var __ht = document.getElementById('posSearchInput'); if (__ht) __ht.value = '';
    var __ht = document.getElementById('posPaymentMethod'); if (__ht) __ht.value = 'كاش';
    onPosPaymentMethodChange_();
    loadPosSummary_();
    loadPosProductGrid_();
  } catch (err) { showErrorToast_(err); }
}

async function loadPosSummary_() {
  try {
    const s = await api.getPosTodaySummary();
    const cur = state.settings.currency || 'جنيه';
    document.getElementById('posTodaySummary').innerHTML =
      statCard_('🧾', 'عدد البيعات', s.count, '', false) +
      statCard_('💰', 'إجمالي المبيعات', formatMoney_(s.totalSales, cur), '', true) +
      statCard_('💵', 'إجمالي الكاش', formatMoney_(s.totalCash, cur), '', false);
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// شاشة المخزون — جدول المنتجات هو الأساس + كل الإضافة عن طريق مودالز
// ============================================================
let invTreeCache = null;
let invProductsCache = null;
let invWarehousesCache = null;

let invLowStockOnly = false;
let invCategoryFilter = '';
let invStatusFilter = 'نشط';
let invSupplierFilter = '';
let invFiltersOpen = false;

// ---- قائمة الأصناف من السيرفر (rpc_items_list) ----
// الشبكة بتترسم من رد السيرفر: صف لكل متغير، والفلترة والترتيب والعدّ على السيرفر.
// لو الدالة وقعت لأي سبب، بنرجع فورًا للعرض القديم من invProductsCache.
let invSrv = { enabled: true, data: null, sig: '', loading: false, dirty: true, error: '', timer: null, retry: false, hasSupplier: false };

function invSrvSig_() {
  return [invSearchTerm, invCategoryFilter, invSupplierFilter, invStatusFilter, invLowStockOnly ? 1 : 0,
    invListSort.field, invListSort.dir, invListPage, invListPageSize].join('|');
}

function invSrvParams_() {
  const sortMap = { code: 'code', name: 'name', qty: 'quantity', quantity: 'quantity', price: 'price', value: 'value' };
  return {
    search: invSearchTerm || null,
    categoryCode: invCategoryFilter || null,
    supplierId: invSupplierFilter || null,
    status: invStatusFilter === 'متوقف' ? 'inactive' : 'active',
    lowStock: !!invLowStockOnly,
    sort: sortMap[invListSort.field] || 'code',
    dir: invListSort.dir === 'desc' ? 'desc' : 'asc',
    page: invListPage,
    size: invListPageSize
  };
}

function invSrvTotal_() {
  const d = invSrv.data;
  if (!d) return 0;
  if (invLowStockOnly) return Number((d.totals && d.totals.low_stock_count) || 0);
  return Number(d.total || 0);
}
function invSrvPageSize_() { return Number((invSrv.data && invSrv.data.size) || invListPageSize) || invListPageSize; }
function invSrvPages_() { return Math.max(1, Math.ceil(invSrvTotal_() / invSrvPageSize_())); }

function invCatLabel_(code) {
  if (!code) return '';
  const m = ((invTreeCache && invTreeCache.mainCategories) || []).filter(function (c) { return c.code === code; })[0];
  if (m) return m.name;
  const s2 = ((invTreeCache && invTreeCache.subCategories) || []).filter(function (c) { return c.code === code; })[0];
  if (s2) {
    const pm = ((invTreeCache && invTreeCache.mainCategories) || []).filter(function (c) { return c.code === s2.parent; })[0];
    return (pm ? pm.name + ' ← ' : '') + s2.name;
  }
  return code;
}

function invSrvEnsure_() {
  if (!invSrv.enabled) return;
  const sig = invSrvSig_();
  if (sig === invSrv.sig && !invSrv.dirty) return;
  if (invSrv.timer) clearTimeout(invSrv.timer);
  invSrv.timer = setTimeout(function () {
    invSrv.timer = null;
    if (invSrv.loading) { invSrv.retry = true; return; }
    invSrvLoad_(sig);
  }, 180);
}

async function invSrvLoad_(sig, quiet) {
  invSrv.loading = true;
  try {
    let d = await api.getItemsList(invSrvParams_());
    const realTotal = invLowStockOnly ? Number((d.totals && d.totals.low_stock_count) || 0) : Number(d.total || 0);
    const size = Number(d.size || invListPageSize) || invListPageSize;
    if ((!d.rows || d.rows.length === 0) && realTotal > 0 && Number(d.page || 1) > 1) {
      invListPage = Math.max(1, Math.ceil(realTotal / size));
      d = await api.getItemsList(invSrvParams_());
    }
    if ((d.rows || []).some(function (r) { return r && r.supplier_name !== undefined && r.supplier_name !== null; })) invSrv.hasSupplier = true;
    invSrv.data = d; invSrv.sig = sig; invSrv.dirty = false; invSrv.error = '';
  } catch (err) {
    invSrv.enabled = false; invSrv.data = null;
    invSrv.error = String((err && err.message) || err);
    try { console.warn('inventory server list failed — falling back to the local render:', invSrv.error); } catch (e) {}
  } finally {
    invSrv.loading = false;
  }
  if (!quiet && document.getElementById('invCardsWrap')) setContent_(buildInventoryMainHtml_());
  if (invSrv.retry) { invSrv.retry = false; invSrvEnsure_(); }
}

async function goToLowStockInventory_() {
  invLowStockOnly = true;
  invFiltersOpen = true;
  await navigate('inventory');
}

async function renderInventoryPage() {
  setContent_(renderSkeleton_());
  await loadInventoryBaseData_();
  if (!invSrv.enabled && !invSrv.data) invSrv.enabled = true;
  if (invSrv.enabled && (invSrv.dirty || invSrv.sig !== invSrvSig_())) await invSrvLoad_(invSrvSig_(), true);
  setContent_(buildInventoryMainHtml_());
}

async function loadInventoryBaseData_() {
  try {
    invTreeCache = await api.getProductTree();
    const idx = await api.getInventoryIndex();
    invProductsCache = idx.products;
    invWarehousesCache = await api.getWarehouses();
    await getSuppliersCached_();
    invSrv.dirty = true;
  } catch (err) { showErrorToast_(err); }
}

function isLowStock_(p) { return p.variants.some(function (v) { return v.quantity <= v.lowStockThreshold; }); }

function applyInvFilters_(products) {
  let list = products;
  if (invLowStockOnly) list = list.filter(isLowStock_);
  if (invCategoryFilter) list = list.filter(function (p) { return p.mainCategoryCode === invCategoryFilter || p.subCategoryCode === invCategoryFilter; });
  if (invStatusFilter) list = list.filter(function (p) { return p.status === invStatusFilter; });
  if (invSupplierFilter) list = list.filter(function (p) { return p.supplierId === invSupplierFilter; });
  return list;
}

function buildInventoryMainHtml_() {
  if (invSrv.enabled) invSrvEnsure_();
  const allProducts = Object.values(invProductsCache || {});
  const shownProducts = applyInvSearch_(applyInvFilters_(allProducts), invSearchTerm);
  const catOptions = invTreeCache.mainCategories.map(function (c) {
    const subs = (invTreeCache.subCategories || []).filter(function (s2) { return s2.parent === c.code; });
    return '<optgroup label="' + escapeHtml_(c.name) + '">' +
      '<option value="' + escapeHtml_(c.code) + '"' + (invCategoryFilter === c.code ? ' selected' : '') + '>كل ' + escapeHtml_(c.name) + '</option>' +
      subs.map(function (s2) { return '<option value="' + escapeHtml_(s2.code) + '"' + (invCategoryFilter === s2.code ? ' selected' : '') + '>' + escapeHtml_(s2.name) + '</option>'; }).join('') +
      '</optgroup>';
  }).join('');
  const supplierOptions = (suppliersCache_ || []).map(function (s) {
    return '<option value="' + s.id + '"' + (invSupplierFilter === s.id ? ' selected' : '') + '>' + s.name + '</option>';
  }).join('');

  let html = '';
  if (invLowStockOnly) {
    html += '<div class="card" style="background:rgba(231,76,60,.12); border:1px solid var(--danger); margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; padding:12px 14px;">' +
      '<span style="font-size:13px;">⚠️ عرض المنتجات منخفضة المخزون فقط</span>' +
      '<span style="font-size:12px; color:var(--accent); cursor:pointer; white-space:nowrap;" onclick="invLowStockOnly=false; setContent_(buildInventoryMainHtml_());">إلغاء ✕</span></div>';
  }

  html += '<div class="erp-toolbar">' +
    '<div class="field"><label>بحث</label><input type="text" id="invSearchInput" value="' + escapeHtml_(invSearchTerm) + '" oninput="invSearch_(this.value)" placeholder="اسم المنتج أو الكود..."></div>' +
    '<div class="field"><label>الفئة</label><select id="invFilterCategory" onchange="invApplyFilters_()"><option value="">كل الفئات</option>' + catOptions + '</select></div>' +
    '<div class="field"><label>المورد</label><select id="invFilterSupplier" onchange="invApplyFilters_()"><option value="">كل الموردين</option>' + supplierOptions + '</select></div>' +
    '<div class="field"><label>الحالة</label><select id="invFilterStatus" onchange="invApplyFilters_()">' +
      '<option value="نشط"' + (invStatusFilter !== 'متوقف' ? ' selected' : '') + '>نشط</option>' +
      '<option value="متوقف"' + (invStatusFilter === 'متوقف' ? ' selected' : '') + '>متوقف</option>' +
    '</select></div>' +
    '<label class="field" style="flex-direction:row; align-items:center; gap:6px; flex:0 0 auto;"><input type="checkbox" id="invFilterLowStock" onchange="invApplyFilters_()"' + (invLowStockOnly ? ' checked' : '') + '><span style="font-size:12px; white-space:nowrap;">مخزون منخفض</span></label>' +
    '<div class="spacer"></div><div class="hint">' + (invSrv.data
      ? fmtNum_(invSrvTotal_()) + ' متغير' + (invSrv.loading ? ' · بتحمّل…' : '')
      : fmtNum_(shownProducts.length) + ' من ' + fmtNum_(allProducts.length) + ' منتج') + '</div></div>';

  html += '<div class="card-row" style="margin-top:10px; gap:8px; flex-wrap:wrap;">' +
      '<button class="btn success" style="flex:1;" onclick="openAddProductModal_()">➕ منتج جديد</button>' +
      '<button class="btn secondary" style="flex:1;" onclick="openStockMovementModal_(\'receipt\')">🔄 حركات المخزون</button>' +
      '<button class="btn secondary" style="flex:1;" onclick="openInventoryValuationModal_(null)">📊 تقييم المخزون</button>' +
    '</div>' +
    '<div class="card-row" style="margin-top:8px; gap:8px; flex-wrap:wrap;">' +
      '<button class="btn secondary" style="flex:1;" onclick="openStockLedgerModal_(null)">📜 دفتر المخزون</button>' +
      '<button class="btn secondary" style="flex:1;" onclick="openInventoryBatchesModal_(null)">🧾 الدفعات (FIFO)</button>' +
      '<button class="btn secondary" style="flex:1;" onclick="openStockAdjustModal_(\'\')">⚖️ تسوية جرد</button>' +
      '<button class="btn secondary" style="flex:1;" onclick="openBarcodePrintModal_()">🏷️ طباعة كل الباركود</button>' +
    '</div>' +
    '<div class="hint" style="cursor:pointer; margin-top:8px; text-align:center;" onclick="openCategoriesModal_()">🗂️ إدارة الفئات (' + invTreeCache.mainCategories.length + ')</div>';

  html += '<div id="invCardsWrap" style="margin-top:12px;">' + (invSrv.data ? buildInvSrvCards_(invSrv.data) : buildInventoryCards_(shownProducts)) + '</div>';
  return html;
}

function invApplyFilters_() {
  const c = document.getElementById('invFilterCategory');
  const s = document.getElementById('invFilterSupplier');
  const st = document.getElementById('invFilterStatus');
  const lo = document.getElementById('invFilterLowStock');
  invCategoryFilter = c ? c.value : '';
  invSupplierFilter = s ? s.value : '';
  invStatusFilter = st ? st.value : '';
  invLowStockOnly = lo ? lo.checked : false;
  invResetPaging_();
  setContent_(buildInventoryMainHtml_());
}

function buildInvFiltersPanel_(suppliers) {
  invSuppliersCache = suppliers || [];
  const catOptions = invTreeCache.mainCategories.map(function (c) {
    return '<option value="' + c.name + '"' + (invCategoryFilter === c.name ? ' selected' : '') + '>' + c.name + '</option>';
  }).join('');
  const supplierOptions = (suppliers || []).map(function (s) {
    return '<option value="' + s.id + '"' + (invSupplierFilter === s.id ? ' selected' : '') + '>' + s.name + '</option>';
  }).join('');
  return '<div class="card" style="margin-top:6px;">' +
    '<div class="field"><label>الفئة الرئيسية</label><select id="invFilterCategory"><option value="">كل الفئات</option>' + catOptions + '</select></div>' +
    '<div class="field" style="margin-top:10px;"><label>المورد</label><select id="invFilterSupplier"><option value="">كل الموردين</option>' + supplierOptions + '</select></div>' +
    '<div class="field" style="margin-top:10px;"><label>الحالة</label><select id="invFilterStatus">' +
      '<option value=""' + (invStatusFilter === '' ? ' selected' : '') + '>الكل</option>' +
      '<option value="نشط"' + (invStatusFilter === 'نشط' ? ' selected' : '') + '>نشط</option>' +
      '<option value="متوقف"' + (invStatusFilter === 'متوقف' ? ' selected' : '') + '>متوقف</option>' +
    '</select></div>' +
    '<label class="field-row" style="margin-top:10px; display:flex; align-items:center; gap:8px;"><input type="checkbox" id="invFilterLowStock"' + (invLowStockOnly ? ' checked' : '') + '> مخزون منخفض بس</label>' +
    '<div class="card-row" style="margin-top:12px; gap:8px;">' +
      '<button class="btn secondary" style="flex:1;" onclick="clearInvFilters_()">مسح الفلاتر</button>' +
      '<button class="btn success" style="flex:1;" onclick="applyInvFiltersFromPanel_()">تطبيق ✅</button>' +
    '</div></div>';
}

function toggleInvFilters_() { invFiltersOpen = !invFiltersOpen; setContent_(buildInventoryMainHtml_()); }

function applyInvFiltersFromPanel_() {
  invCategoryFilter = document.getElementById('invFilterCategory').value;
  invSupplierFilter = document.getElementById('invFilterSupplier').value;
  invStatusFilter = document.getElementById('invFilterStatus').value;
  invLowStockOnly = document.getElementById('invFilterLowStock').checked;
  invFiltersOpen = true;
  setContent_(buildInventoryMainHtml_());
}

function clearInvFilters_() {
  invCategoryFilter = ''; invStatusFilter = ''; invSupplierFilter = ''; invLowStockOnly = false;
  setContent_(buildInventoryMainHtml_());
}

let invListSort = { field: 'name', dir: 'asc' };
let invListPageSize = 50;
let invListPage = 1;
let invSearchTerm = '';
let invListSelected = {};
let invSuppliersCache = [];

function erpIcon_(name) {
  const paths = {
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    barcode: '<path d="M3 5v14M7 5v14M11 5v9M15 5v14M19 5v14"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    play: '<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor" stroke="none"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    minus: '<path d="M6 12h12"/>'
  };
  return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
}

function invResetPaging_() { invListPage = 1; }

function clearInvFiltersAll_() {
  invSearchTerm = ''; invCategoryFilter = ''; invSupplierFilter = ''; invStatusFilter = ''; invLowStockOnly = false;
  invResetPaging_();
  setContent_(buildInventoryMainHtml_());
}

function openInvFilterModal_() {
  const catOptions = invTreeCache.mainCategories.map(function (c) {
    return '<option value="' + escapeHtml_(c.name) + '"' + (invCategoryFilter === c.name ? ' selected' : '') + '>' + escapeHtml_(c.name) + '</option>';
  }).join('');
  const supOptions = (invSuppliersCache || suppliersCache_ || []).map(function (s) {
    return '<option value="' + escapeHtml_(s.id) + '"' + (invSupplierFilter === s.id ? ' selected' : '') + '>' + escapeHtml_(s.name) + '</option>';
  }).join('');
  const body = '<div class="field"><label>الفئة الرئيسية</label><select id="invModalCategory"><option value="">كل الفئات</option>' + catOptions + '</select></div>' +
    '<div class="field" style="margin-top:10px;"><label>المورد</label><select id="invModalSupplier"><option value="">كل الموردين</option>' + supOptions + '</select></div>' +
    '<div class="field" style="margin-top:10px;"><label>الحالة</label><select id="invModalStatus">' +
      '<option value="نشط"' + (invStatusFilter !== 'متوقف' ? ' selected' : '') + '>نشط</option>' +
      '<option value="متوقف"' + (invStatusFilter === 'متوقف' ? ' selected' : '') + '>متوقف</option>' +
    '</select></div>' +
    '<label class="field-row" style="margin-top:12px; display:flex; align-items:center; gap:8px;"><input type="checkbox" id="invModalLowStock"' + (invLowStockOnly ? ' checked' : '') + '> مخزون منخفض بس</label>';
  openModal('إضافة فلتر', 'اختاري الفلتر ودوسي تطبيق', body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="applyInvFiltersFromModal_()">تطبيق</button>');
}

function applyInvFiltersFromModal_() {
  invCategoryFilter = document.getElementById('invModalCategory').value;
  invSupplierFilter = document.getElementById('invModalSupplier').value;
  invStatusFilter = document.getElementById('invModalStatus').value;
  invLowStockOnly = document.getElementById('invModalLowStock').checked;
  invResetPaging_();
  closeModal();
  setContent_(buildInventoryMainHtml_());
}

function rowDblClick_(ev, code) {
  const t = ev.target;
  if (t && t.closest && t.closest('button, a, input, label, select')) return;
  openEditProductModal_(code);
}

function applyInvSearch_(list, term) {
  const q = (term || '').trim().toLowerCase();
  if (!q) return list;
  return list.filter(function (p) {
    if ((p.name || '').toLowerCase().indexOf(q) > -1 || (p.code || '').toLowerCase().indexOf(q) > -1) return true;
    if ((p.subCategoryName || '').toLowerCase().indexOf(q) > -1) return true;
    if ((p.supplierName || '').toLowerCase().indexOf(q) > -1) return true;
    return (p.variants || []).some(function (v) {
      return (v.code || '').toLowerCase().indexOf(q) > -1 || (v.barcode || '').toLowerCase().indexOf(q) > -1;
    });
  });
}

function sortInvList_(field) {
  if (invListSort.field === field) invListSort.dir = invListSort.dir === 'asc' ? 'desc' : 'asc';
  else { invListSort.field = field; invListSort.dir = 'asc'; }
  invResetPaging_();
  setContent_(buildInventoryMainHtml_());
}

function setInvPageSize_(n) { invListPageSize = n; invListPage = 1; setContent_(buildInventoryMainHtml_()); }
function gotoInvPage_(delta) {
  const total = invSrv.data ? invSrvTotal_() : (typeof invFilteredCount_ === 'function' ? invFilteredCount_() : 0);
  const pageSize = invSrv.data ? invSrvPageSize_() : invListPageSize;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const next = Math.min(pages, Math.max(1, invListPage + delta));
  if (next === invListPage) return;
  invListPage = next;
  setContent_(buildInventoryMainHtml_());
}
function toggleInvRow_(id) { if (invListSelected[id]) delete invListSelected[id]; else invListSelected[id] = true; setContent_(buildInventoryMainHtml_()); }
function clearInvSelection_() { invListSelected = {}; setContent_(buildInventoryMainHtml_()); }
function toggleInvAll_(checked, ids) { invListSelected = {}; if (checked) ids.forEach(function (id) { invListSelected[id] = true; }); setContent_(buildInventoryMainHtml_()); }

function buildInventoryCards_(products) {
  if (!products || products.length === 0) {
    return emptyRow_('📦', 'لسه مفيش منتجات — دوسي "منتج جديد" فوق عشان تبدئي');
  }
  const cur = state.settings.currency || 'جنيه';
  let totQty = 0, totVal = 0, totVar = 0;
  products.forEach(function (p) {
    totQty += p.variants.reduce(function (s2, v) { return s2 + Number(v.quantity || 0); }, 0);
    totVal += p.variants.reduce(function (s2, v) { return s2 + Number(v.quantity || 0) * Number(v.cost || 0); }, 0);
    totVar += p.variants.length;
  });

  const chips = [];
  if (invSearchTerm) chips.push({ label: 'بحث', value: invSearchTerm, clear: "invSearchTerm=''" });
  if (invCategoryFilter) chips.push({ label: 'الفئة', value: invCatLabel_(invCategoryFilter), clear: "invCategoryFilter=''" });
  if (invSupplierFilter) {
    const sup = (invSuppliersCache || []).filter(function (s) { return s.id === invSupplierFilter; })[0];
    chips.push({ label: 'المورد', value: sup ? sup.name : invSupplierFilter, clear: "invSupplierFilter=''" });
  }
  if (invStatusFilter && invStatusFilter !== 'نشط') chips.push({ label: 'الحالة', value: invStatusFilter, clear: "invStatusFilter='نشط'" });
  if (invLowStockOnly) chips.push({ label: 'مخزون', value: 'منخفض بس', clear: 'invLowStockOnly=false' });

  let html = '<div class="erp-list">';
  html += '<div class="erp-chips">';
  chips.forEach(function (c) {
    html += '<span class="erp-chip"><b>' + escapeHtml_(c.label) + ':</b> ' + escapeHtml_(c.value) +
      '<button title="شيل الفلتر" onclick="' + c.clear + '; invResetPaging_(); setContent_(buildInventoryMainHtml_())">✕</button></span>';
  });
  html += '<button class="erp-add-filter" onclick="openInvFilterModal_()">+ إضافة فلتر</button>';
  if (chips.length) html += '<button class="erp-add-filter" onclick="clearInvFiltersAll_()">مسح الكل</button>';
  html += '</div>';

  const f = invListSort.field, dir = invListSort.dir === 'asc' ? 1 : -1;
  const sorted = f === '' ? products.slice() : products.slice().sort(function (a, b) {
    const qa = a.variants.reduce(function (x, v) { return x + Number(v.quantity || 0); }, 0);
    const qb = b.variants.reduce(function (x, v) { return x + Number(v.quantity || 0); }, 0);
    const va = a.variants.reduce(function (x, v) { return x + Number(v.quantity || 0) * Number(v.cost || 0); }, 0);
    const vb = b.variants.reduce(function (x, v) { return x + Number(v.quantity || 0) * Number(v.cost || 0); }, 0);
    let x, y;
    if (f === 'qty') { x = qa; y = qb; }
    else if (f === 'value') { x = va; y = vb; }
    else if (f === 'price') { x = Number(a.basePrice || 0); y = Number(b.basePrice || 0); }
    else if (f === 'category') { x = a.mainCategoryName || ''; y = b.mainCategoryName || ''; }
    else if (f === 'supplier') { x = a.supplierName || ''; y = b.supplierName || ''; }
    else if (f === 'status') { x = a.status || ''; y = b.status || ''; }
    else { x = a.name || ''; y = b.name || ''; }
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
    return String(x).localeCompare(String(y), 'ar') * dir;
  });

  const total = sorted.length;
  const pages = Math.max(1, Math.ceil(total / invListPageSize));
  if (invListPage > pages) invListPage = pages;
  if (invListPage < 1) invListPage = 1;
  const startIdx = (invListPage - 1) * invListPageSize;
  const pageRows = sorted.slice(startIdx, startIdx + invListPageSize);
  const fromNo = total === 0 ? 0 : startIdx + 1;
  const toNo = Math.min(total, startIdx + invListPageSize);

  function th(field, label, isNum) {
    const arrow = f === field ? (dir === 1 ? ' ▲' : ' ▼') : ' ⇅';
    return '<th class="' + (isNum ? 'erp-num' : '') + (f === field ? ' erp-sorted' : '') + '" onclick="sortInvList_(\'' + field + '\')">' + label + '<span class="erp-sort">' + arrow + '</span></th>';
  }

  const allIds = pageRows.map(function (p) { return p.id; });
  const allChecked = pageRows.length > 0 && pageRows.every(function (p) { return invListSelected[p.id]; });
  const someChecked = pageRows.some(function (p) { return invListSelected[p.id]; });
  const partialSel = someChecked && !allChecked;
  const selCount = sorted.filter(function (p) { return invListSelected[p.id]; }).length;

  html += '<table class="erp-grid"><thead><tr>' +
    '<th class="erp-check"><label class="erp-cbx' + (partialSel ? ' erp-cbx-partial' : '') + '"><input type="checkbox" ' + (allChecked ? 'checked' : '') + ' onchange="toggleInvAll_(this.checked, ' + JSON.stringify(allIds).replace(/"/g, '&quot;') + ')"><span class="erp-cbx-box">' + erpIcon_(partialSel ? 'minus' : 'check') + '</span></label></th>' +
    th('name', 'المنتج') + th('category', 'الفئة') + th('supplier', 'المورد') +
    th('qty', 'الكمية', true) +
    th('value', 'قيمة المخزون', true) + th('price', 'سعر البيع', true) +
    th('status', 'الحالة') + '<th class="erp-actions"></th>' +
    '</tr></thead><tbody>';

  html += pageRows.map(function (p) {
    const totalQty = p.variants.reduce(function (s2, v) { return s2 + Number(v.quantity || 0); }, 0);
    const totalVal = p.variants.reduce(function (s2, v) { return s2 + Number(v.quantity || 0) * Number(v.cost || 0); }, 0);
    const anyLow = p.variants.some(function (v) { return Number(v.quantity) <= Number(v.lowStockThreshold); });
    const cat = (p.mainCategoryName ? p.mainCategoryName + ' ← ' : '') + (p.subCategoryName || 'بدون فئة');
    const minThr = p.variants.length ? Math.min.apply(null, p.variants.map(function (v) { return Number(v.lowStockThreshold || 0); })) : 0;
    const qtyCell = (anyLow ? '<span class="erp-qty low" title="الكمية تحت حد التنبيه">' + fmtNum_(totalQty) + '</span>' : '<span class="erp-qty ok" title="الكمية فوق حد التنبيه">' + fmtNum_(totalQty) + '</span>') + '<span class="erp-min">حد ' + fmtNum_(minThr) + '</span>';
    const v0 = p.variants[0] || {};
    const multi = p.variants.length > 1;
    const minTxt = multi ? '—' : fmtNum_(Number(v0.lowStockThreshold || 0));
    const bcTxt = multi ? '—' : (v0.barcode || '');
    const k = escapeHtml_(p.code);
    const jsCode = JSON.stringify(p.code).replace(/"/g, '&quot;');
    return '<tr class="' + (invListSelected[p.id] ? 'erp-selected' : '') + '" ondblclick="rowDblClick_(event, ' + JSON.stringify(p.code).replace(/"/g, '&quot;') + ')" title="دبل كليك لتعديل المنتج">' +
      '<td class="erp-check"><label class="erp-cbx"><input type="checkbox" ' + (invListSelected[p.id] ? 'checked' : '') + ' onchange="toggleInvRow_(' + JSON.stringify(p.id).replace(/"/g, '&quot;') + ')"><span class="erp-cbx-box">' + erpIcon_('check') + '</span></label></td>' +
      '<td><b>' + escapeHtml_(p.name) + '</b><span class="erp-sub">' + escapeHtml_(p.code) + (multi ? ' · ' + fmtNum_(p.variants.length) + ' متغير' : '') + '</span></td>' +
      '<td>' + escapeHtml_(cat) + '</td>' +
      '<td>' + escapeHtml_(p.supplierName || '—') + '</td>' +
      '<td class="erp-num" title="الكمية بتتحرك من حركات المخزون بس">' + qtyCell + '</td>' +
      '<td class="erp-num">' + formatMoney_(totalVal, cur) + '</td>' +
      '<td class="erp-num">' + formatMoney_(p.basePrice, cur) + '</td>' +
      '<td><button class="pill status-toggle ' + (p.status === 'نشط' ? 'success' : 'danger') + '" data-code="' + escapeHtml_(p.code) + '" data-name="' + escapeHtml_(p.name) + '" data-status="' + escapeHtml_(p.status) + '" title="اضغط لتغيير الحالة" onclick="askProductStatus_(this.dataset.code, this.dataset.status === \'نشط\' ? \'متوقف\' : \'نشط\', this.dataset.name)">' + escapeHtml_(p.status) + '</button></td>' +
      '<td class="erp-actions">' +
        '<button class="erp-act" data-code="' + escapeHtml_(p.code) + '" title="باركود المنتج" onclick="openBarcodeModal_(this.dataset.code)">' + erpIcon_('barcode') + '<span>باركود</span></button>' +
        '<button class="erp-act danger" data-id="' + escapeHtml_(p.id) + '" data-name="' + escapeHtml_(p.name) + '" title="حذف المنتج" onclick="confirmDeleteProduct_(this.dataset.id, this.dataset.name)">' + erpIcon_('trash') + '<span>حذف</span></button>' +
      '</td></tr>';
  }).join('');

  html += '</tbody><tfoot><tr><td class="erp-check"></td><td colspan="3">الإجمالي · ' + fmtNum_(products.length) + ' منتج · ' + fmtNum_(totVar) + ' متغير</td>' +
    '<td class="erp-num">' + fmtNum_(totQty) + '</td>' +
    '<td class="erp-num">' + formatMoney_(totVal, cur) + '</td><td colspan="3"></td></tr></tfoot></table>';

  html += '<div class="erp-footer">' +
    '<span class="erp-foot-left">' +
      '<button class="erp-nav" onclick="gotoInvPage_(-1)"' + (invListPage <= 1 ? ' disabled' : '') + ' title="السابق">\u2039</button>' +
      '<span class="erp-count">عرض \u2066' + fmtNum_(fromNo) + '–' + fmtNum_(toNo) + '\u2069' + ' من ' + fmtNum_(total) + '</span>' +
      '<button class="erp-nav" onclick="gotoInvPage_(1)"' + (invListPage >= pages ? ' disabled' : '') + ' title="التالي">\u203A</button>' +
    '</span>' +
    '<span class="erp-foot-right">' +
      '<span class="erp-selected-count">محدد: ' + fmtNum_(selCount) + ' من ' + fmtNum_(total) + '</span>' +
      (selCount > 0 ? '<button class="erp-clearsel" onclick="clearInvSelection_()">إلغاء التحديد</button>' : '') +
    '</span>' +
    '</div>';
  html += '</div>';
  return html;
}

function invSrvArabicStatus_(st) {
  if (st === 'inactive') return 'متوقف';
  if (st === 'deleted') return 'محذوف';
  return 'نشط';
}

// شبكة الأصناف من رد السيرفر: صف لكل متغير، ومجموعة كل منتج جوه الصفحة.
function buildInvSrvCards_(d) {
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  const rows = d.rows || [];
  const total = invSrvTotal_();
  const size = invSrvPageSize_();
  const page = Number(d.page || invListPage);
  const pages = Math.max(1, Math.ceil(total / size));
  const startIdx = (page - 1) * size;
  const fromNo = total === 0 ? 0 : startIdx + 1;
  const toNo = Math.min(total, startIdx + rows.length);

  // عمود المورد بيظهر بس لما السيرفر يرجّع اسم المورد في الصف
  const showSup = invSrv.hasSupplier || rows.some(function (r) { return r && r.supplier_name !== undefined && r.supplier_name !== null; });
  const colCount = 9 + (showSup ? 1 : 0);

  const chips = [];
  if (invSearchTerm) chips.push({ label: 'بحث', value: invSearchTerm, clear: "invSearchTerm=''" });
  if (invCategoryFilter) chips.push({ label: 'الفئة', value: invCatLabel_(invCategoryFilter), clear: "invCategoryFilter=''" });
  if (invSupplierFilter) {
    const sup = (invSuppliersCache || suppliersCache_ || []).filter(function (s2) { return s2.id === invSupplierFilter; })[0];
    chips.push({ label: 'المورد', value: sup ? sup.name : invSupplierFilter, clear: "invSupplierFilter=''" });
  }
  if (invStatusFilter && invStatusFilter !== 'نشط') chips.push({ label: 'الحالة', value: invStatusFilter, clear: "invStatusFilter='نشط'" });
  if (invLowStockOnly) chips.push({ label: 'مخزون', value: 'منخفض بس', clear: 'invLowStockOnly=false' });

  let html = '<div class="erp-list">';
  html += '<div class="erp-chips">';
  chips.forEach(function (c) {
    html += '<span class="erp-chip"><b>' + escapeHtml_(c.label) + ':</b> ' + escapeHtml_(c.value) +
      '<button title="شيل الفلتر" onclick="' + c.clear + '; invResetPaging_(); setContent_(buildInventoryMainHtml_())">✕</button></span>';
  });
  html += '<button class="erp-add-filter" onclick="openInvFilterModal_()">+ إضافة فلتر</button>';
  if (chips.length) html += '<button class="erp-add-filter" onclick="clearInvFiltersAll_()">مسح الكل</button>';
  html += '</div>';

  const f = invListSort.field, dir = invListSort.dir === 'asc' ? 1 : -1;
  function th(field, label, isNum) {
    const arrow = f === field ? (dir === 1 ? ' ▲' : ' ▼') : ' ⇅';
    return '<th class="' + (isNum ? 'erp-num' : '') + (f === field ? ' erp-sorted' : '') + '" onclick="sortInvList_(\'' + field + '\')">' + label + '<span class="erp-sort">' + arrow + '</span></th>';
  }

  const groupCount = {};
  rows.forEach(function (r) { if (r && r.product_code) groupCount[r.product_code] = (groupCount[r.product_code] || 0) + 1; });

  const allCodes = rows.map(function (r) { return r.variant_code; });
  const allChecked = rows.length > 0 && rows.every(function (r) { return invListSelected[r.variant_code]; });
  const someChecked = rows.some(function (r) { return invListSelected[r.variant_code]; });
  const partialSel = someChecked && !allChecked;
  const selCount = rows.filter(function (r) { return invListSelected[r.variant_code]; }).length;

  html += '<table class="erp-grid"><thead><tr>' +
    '<th class="erp-check"><label class="erp-cbx' + (partialSel ? ' erp-cbx-partial' : '') + '"><input type="checkbox" ' + (allChecked ? 'checked' : '') + ' onchange="toggleInvAll_(this.checked, ' + JSON.stringify(allCodes).replace(/"/g, '&quot;') + ')"><span class="erp-cbx-box">' + erpIcon_(partialSel ? 'minus' : 'check') + '</span></label></th>' +
    th('name', 'المنتج') + th('code', 'كود الصنف') + '<th>الفئة</th>' + (showSup ? '<th>المورد</th>' : '') +
    th('qty', 'الكمية', true) + th('value', 'قيمة المخزون', true) + th('price', 'سعر البيع', true) +
    '<th>الحالة</th><th class="erp-actions"></th>' +
    '</tr></thead><tbody>';

  if (!rows.length) {
    html += '<tr><td colspan="' + colCount + '" style="text-align:center; padding:22px 10px; color:var(--text-dim);">' +
      (invLowStockOnly ? 'مفيش أصناف تحت حد الطلب في الفلتر الحالي' : 'مفيش أصناف مطابقة للفلتر الحالي') + '</td></tr>';
  } else {
    let lastProduct = null;
    rows.forEach(function (r) {
      const cont = r.product_code === lastProduct;
      lastProduct = r.product_code;
      const prodCell = cont
        ? '<span class="erp-sub" style="margin:0;">↳ ' + escapeHtml_(r.product_code || '') + '</span>'
        : '<b>' + escapeHtml_(r.product_name || '') + '</b><span class="erp-sub">' + escapeHtml_(r.product_code || '') +
          (groupCount[r.product_code] > 1 ? ' · ' + fmtNum_(groupCount[r.product_code]) + ' متغير' : '') + '</span>';
      const variantCell = '<span>' + escapeHtml_(r.variant_code || '') + '</span>' +
        (r.variant_label ? '<span class="erp-sub">' + escapeHtml_(r.variant_label) + '</span>' : '');
      const catCell = (r.category_name ? escapeHtml_(r.category_name) + ' ← ' : '') + escapeHtml_(r.sub_category_name || 'بدون فئة');
      const qty = Number(r.quantity || 0), thr = Number(r.low_stock_threshold || 0);
      const qtyCell = '<span class="erp-qty ' + (r.is_low_stock ? 'low' : 'ok') + '" title="' + (r.is_low_stock ? 'الكمية تحت حد التنبيه' : 'الكمية فوق حد التنبيه') + '">' + fmtNum_(qty) + '</span>' +
        '<span class="erp-min">حد ' + fmtNum_(thr) + '</span>';
      const arStatus = invSrvArabicStatus_(r.status);
      const cacheP = (invProductsCache || {})[r.product_code];
      const pid = cacheP ? cacheP.id : '';
      const jsCode = JSON.stringify(r.product_code || '').replace(/"/g, '&quot;');
      const jsVar = JSON.stringify(r.variant_code || '').replace(/"/g, '&quot;');
      html += '<tr class="' + (invListSelected[r.variant_code] ? 'erp-selected' : '') + '" ondblclick="rowDblClick_(event, ' + jsCode + ')" title="دبل كليك لتعديل المنتج">' +
        '<td class="erp-check"><label class="erp-cbx"><input type="checkbox" ' + (invListSelected[r.variant_code] ? 'checked' : '') + ' onchange="toggleInvRow_(' + jsVar + ')"><span class="erp-cbx-box">' + erpIcon_('check') + '</span></label></td>' +
        '<td>' + prodCell + '</td>' +
        '<td>' + variantCell + '</td>' +
        '<td>' + catCell + '</td>' +
        (showSup ? '<td>' + escapeHtml_(r.supplier_name || '—') + '</td>' : '') +
        '<td class="erp-num">' + qtyCell + '</td>' +
        '<td class="erp-num">' + formatMoney_(r.stock_value, cur) + '</td>' +
        '<td class="erp-num">' + formatMoney_(r.price, cur) + '</td>' +
        '<td><button class="pill status-toggle ' + (arStatus === 'نشط' ? 'success' : 'danger') + '" data-code="' + escapeHtml_(r.product_code || '') + '" data-name="' + escapeHtml_(r.product_name || '') + '" data-status="' + arStatus + '" title="اضغط لتغيير الحالة" onclick="askProductStatus_(this.dataset.code, this.dataset.status === \'نشط\' ? \'متوقف\' : \'نشط\', this.dataset.name)">' + arStatus + '</button></td>' +
        '<td class="erp-actions">' +
          '<button class="erp-act" data-code="' + escapeHtml_(r.product_code || '') + '" title="باركود الصنف" onclick="openBarcodeModal_(this.dataset.code)">' + erpIcon_('barcode') + '<span>باركود</span></button>' +
          '<button class="erp-act" data-vcode="' + escapeHtml_(r.variant_code || '') + '" title="تسوية جرد للمتغير" onclick="openStockAdjustModal_(this.dataset.vcode)">⚖️<span>تسوية</span></button>' +
          (pid ? '<button class="erp-act danger" data-id="' + escapeHtml_(pid) + '" data-name="' + escapeHtml_(r.product_name || '') + '" title="حذف المنتج" onclick="confirmDeleteProduct_(this.dataset.id, this.dataset.name)">' + erpIcon_('trash') + '<span>حذف</span></button>' : '') +
        '</td></tr>';
    });
  }

  const tq = Number((d.totals && d.totals.quantity) || 0);
  const tv = Number((d.totals && d.totals.stock_value) || 0);
  const tl = Number((d.totals && d.totals.low_stock_count) || 0);
  html += '</tbody><tfoot><tr><td class="erp-check"></td><td colspan="' + (3 + (showSup ? 1 : 0)) + '">الإجمالي · ' + fmtNum_(total) + ' متغير · ' + fmtNum_(tl) + ' تحت حد الطلب</td>' +
    '<td class="erp-num">' + fmtNum_(tq) + '</td>' +
    '<td class="erp-num">' + formatMoney_(tv, cur) + '</td>' +
    '<td class="erp-num"></td><td colspan="2"></td></tr></tfoot></table>';

  html += '<div class="erp-footer">' +
    '<span class="erp-foot-left">' +
      '<button class="erp-nav" onclick="gotoInvPage_(-1)"' + (page <= 1 ? ' disabled' : '') + ' title="السابق">\u2039</button>' +
      '<span class="erp-count">عرض \u2066' + fmtNum_(fromNo) + '–' + fmtNum_(toNo) + '\u2069 من ' + fmtNum_(total) + ' · صفحة ' + fmtNum_(page) + ' / ' + fmtNum_(pages) + '</span>' +
      '<button class="erp-nav" onclick="gotoInvPage_(1)"' + (page >= pages ? ' disabled' : '') + ' title="التالي">\u203A</button>' +
    '</span>' +
    '<span class="erp-foot-right">' +
      '<select onchange="setInvPageSize_(Number(this.value))" style="height:26px; padding:0 6px; border-radius:6px; border:1px solid var(--border); background:var(--surface-2); color:var(--text); font-size:11.5px;">' +
        [25, 50, 100, 200].map(function (n) { return '<option value="' + n + '"' + (Number(size) === n ? ' selected' : '') + '>' + n + ' في الصفحة</option>'; }).join('') +
      '</select>' +
      '<span class="erp-selected-count">محدد: ' + fmtNum_(selCount) + '</span>' +
      (selCount > 0 ? '<button class="erp-clearsel" onclick="clearInvSelection_()">إلغاء التحديد</button>' : '') +
    '</span></div>';
  html += '</div>';
  return html;
}
const BC_LABEL_SIZES = { '40x30': [40, 30], '50x30': [50, 30], '50x25': [50, 25] };

function bcCfg_() {
  const s = (state.settings && state.settings.barcodeLabel) || {};
  return { size: s.size || '40x30', w: Number(s.w) || 40, h: Number(s.h) || 30, copies: Number(s.copies) || 1 };
}

function bcDim_(cfg) {
  if (cfg.size === 'custom') {
    return [Math.min(120, Math.max(20, Number(cfg.w) || 40)), Math.min(120, Math.max(15, Number(cfg.h) || 30))];
  }
  const d = BC_LABEL_SIZES[cfg.size] || BC_LABEL_SIZES['40x30'];
  return [d[0], d[1]];
}

function bcLabelList_() {
  const all = Object.values(invProductsCache || {});
  const list = applyInvSearch_(applyInvFilters_(all), invSearchTerm);
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  const out = [];
  list.forEach(function (p) {
    p.variants.forEach(function (v) {
      const vn = [v.color, v.size].filter(Boolean).join(' ');
      out.push({
        name: p.name + (vn ? ' — ' + vn : ''),
        code: v.barcode || v.code,
        price: formatMoney_(v.specialPrice || p.basePrice, cur)
      });
    });
  });
  return out;
}

function openBarcodePrintModal_() {
  const cfg = bcCfg_();
  const dim = bcDim_(cfg);
  const n = bcLabelList_().length * cfg.copies;
  const opts = ['40x30', '50x30', '50x25'].map(function (k) {
    return '<option value="' + k + '"' + (cfg.size === k ? ' selected' : '') + '>' + k.replace('x', ' × ') + ' مم</option>';
  }).join('') + '<option value="custom"' + (cfg.size === 'custom' ? ' selected' : '') + '>مقاس مخصص</option>';
  const body = '<div class="form-grid">' +
      '<div class="field"><label>مقاس الليبل</label><select id="bcSizeSel" onchange="bcSizeChanged_()">' + opts + '</select></div>' +
      '<div class="field"><label>العرض (مم)</label><input type="number" id="bcW" min="20" max="120" value="' + dim[0] + '"></div>' +
      '<div class="field"><label>الارتفاع (مم)</label><input type="number" id="bcH" min="15" max="120" value="' + dim[1] + '"></div>' +
      '<div class="field"><label>نسخ لكل منتج</label><input type="number" id="bcCopiesPer" min="1" value="' + cfg.copies + '"></div>' +
    '</div>' +
    '<div class="hint">هيتطبع ' + fmtNum_(n) + ' ليبل، كل ليبل صفحة لوحده على الرول. لو مش عارف مقاس الماكينة، اطبع ليبل تجريبي وقيسه بالمليمتر.</div>';
  openModal('🏷️ طباعة الباركود', 'مقاس الليبل وعدد النسخ', body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button>' +
    '<button class="btn secondary" onclick="bcPrint_(true)">ليبل تجريبي</button>' +
    '<button class="btn success" onclick="bcPrint_(false)">🖨️ طباعة</button>');
}

function bcSizeChanged_() {
  const k = document.getElementById('bcSizeSel').value;
  const d = BC_LABEL_SIZES[k];
  if (d) {
    document.getElementById('bcW').value = d[0];
    document.getElementById('bcH').value = d[1];
  }
}

async function bcPrint_(testOnly) {
  const cfg = {
    size: document.getElementById('bcSizeSel').value,
    w: Number(document.getElementById('bcW').value) || 40,
    h: Number(document.getElementById('bcH').value) || 30,
    copies: Math.max(1, parseInt(document.getElementById('bcCopiesPer').value, 10) || 1)
  };
  state.settings.barcodeLabel = cfg;
  try {
    await api.updateSettingsBulk({ username: state.user.username }, { barcodeLabel: cfg });
  } catch (e) {
    showErrorToast_(e);
  }
  printAllBarcodes_(testOnly, cfg);
}

function printAllBarcodes_(testOnly, cfgIn) {
  const cfg = cfgIn || bcCfg_();
  const all = bcLabelList_();
  if (!all.length) { showToast_('مفيش منتجات في العرض الحالي', 'error'); return; }
  const dim = bcDim_(cfg);
  const W = dim[0], H = dim[1];
  const copies = testOnly ? 1 : Math.max(1, Number(cfg.copies) || 1);
  const labels = testOnly ? all.slice(0, 1) : all;
  const compact = H <= 25;

  let body = '';
  labels.forEach(function (l) {
    for (let c = 0; c < copies; c++) {
      body += '<div class="lbl"><div class="nm">' + escapeHtml_(l.name) + '</div>' +
        '<svg class="bc" jsbarcode-value="' + escapeHtml_(l.code) + '"></svg>' +
        '<div class="pr">' + l.price + '</div></div>';
    }
  });

  const nmSize = compact ? '7pt' : '8pt';
  const bcH = compact ? '7.5mm' : '10mm';
  const prSize = compact ? '7.5pt' : '8.5pt';

  const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>باركود المنتجات</title>' +
    '<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"><\/script>' +
    '<style>' +
    '@page{size:' + W + 'mm ' + H + 'mm; margin:0;}' +
    'html,body{margin:0;padding:0;background:#fff;color:#000;font-family:Tajawal,Arial,sans-serif;}' +
    '.lbl{width:' + W + 'mm;height:' + H + 'mm;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;' +
    'justify-content:center;gap:0.5mm;padding:1mm 1.2mm;overflow:hidden;page-break-after:always;break-after:page;}' +
    '.lbl:last-child{page-break-after:auto;break-after:auto;}' +
    '.nm{font-size:' + nmSize + ';font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;line-height:1.2;}' +
    '.bc{height:' + bcH + ';max-width:100%;}' +
    '.pr{font-size:' + prSize + ';font-weight:700;line-height:1.1;}' +
    '</style></head><body>' + body +
    '<script>window.onload=function(){ JsBarcode(".bc",{width:1.5,height:40,fontSize:0,margin:0,displayValue:false}); setTimeout(function(){window.print();},600); };<\/script>' +
    '</body></html>';

  let iframe = document.getElementById('barcodePrintFrame');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'barcodePrintFrame';
    iframe.style.position = 'fixed'; iframe.style.right = '-9999px'; iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = 'none';
    document.body.appendChild(iframe);
  }
  const doc = iframe.contentWindow.document;
  doc.open(); doc.write(html); doc.close();
  if (typeof closeModal === 'function') closeModal();
  showToast_((testOnly ? 'ليبل تجريبي ' : 'تم تجهيز ') + fmtNum_(labels.length * copies) + ' ليبل (' + W + ' × ' + H + ' مم)');
}


function openBarcodeModal_(productCode) {
  const p = invProductsCache[productCode];
  if (!p) return;
  const body = p.variants.map(function (v, idx) {
    const label = v.color || v.size ? (v.color || '') + ' ' + (v.size || '') : 'بدون تفاصيل';
    return '<div class="list-item" style="flex-wrap:wrap; gap:8px;">' +
      '<span><b>' + p.name + '</b> — ' + label + '<br><span style="font-size:11px; color:var(--text-faint);">' + v.code + '</span></span>' +
      '<span style="display:flex; align-items:center; gap:6px;"><input type="number" id="bcCopies_' + idx + '" value="1" min="1" style="width:50px; text-align:center;"><button class="btn sm secondary" onclick=\'printBarcodeLabels_([{code:' + JSON.stringify(v.barcode || v.code) + ',name:' + JSON.stringify(p.name + " " + label) + ',price:' + (v.specialPrice || p.basePrice) + ',copies:document.getElementById("bcCopies_' + idx + '").value}])\'>🖨️ طباعة</button></span></div>';
  }).join('');
  openModal('🏷️ باركود — ' + p.name, 'حددي عدد النسخ لكل متغير واطبعي', body, '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
}

function printBarcodeLabels_(labels) {
  let labelsHtml = '';
  labels.forEach(function (l) {
    const copies = Math.max(1, parseInt(l.copies, 10) || 1);
    for (let i = 0; i < copies; i++) {
      labelsHtml += '<div class="label"><div class="pname">' + l.name + '</div><svg class="bc" jsbarcode-value="' + l.code + '"></svg><div class="price">' + l.price + '</div></div>';
    }
  });

  const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>باركود</title>' +
    '<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"><\/script>' +
    '<style>' +
    'body{font-family:Tajawal,Arial,sans-serif; margin:0; padding:6px;}' +
    '.label{display:inline-block; width:150px; text-align:center; padding:6px; border:1px dashed #999; margin:3px; page-break-inside:avoid;}' +
    '.pname{font-size:10px; margin-bottom:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}' +
    '.price{font-size:12px; font-weight:bold; margin-top:2px;}' +
    '</style></head><body>' + labelsHtml +
    '<script>window.onload=function(){ JsBarcode(".bc", { width:1.4, height:35, fontSize:11, displayValue:false }); setTimeout(function(){ window.print(); }, 300); };<\/script>' +
    '</body></html>';

  let iframe = document.getElementById('barcodePrintFrame');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'barcodePrintFrame';
    iframe.style.position = 'fixed'; iframe.style.right = '-9999px'; iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = 'none';
    document.body.appendChild(iframe);
  }
  const doc = iframe.contentWindow.document;
  doc.open(); doc.write(html); doc.close();
}

function confirmDeleteProduct_(productId, productName) {
  openModal('🗑️ حذف منتج', 'متأكدة إنك عايزة تمسحي "' + productName + '"؟ هيتنقل لسلة المحذوفات وتقدري ترجعيه في أي وقت.', '',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="submitDeleteProduct_(\'' + productId + '\')">حذف</button>');
}

function askProductStatus_(code, status, name) {
  const toStop = status === 'متوقف';
  openModal(toStop ? '⏸️ إيقاف منتج' : '▶️ تنشيط منتج',
    (toStop ? 'إيقاف "' + name + '"؟ هيختفي من البحث والبيع، والكمية هتفضل زي ما هي في المخزون.' : 'تنشيط "' + name + '"؟ هيرجع يظهر في البحث والبيع.'),
    '', '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn ' + (toStop ? 'danger' : 'success') + '" onclick=\'submitProductStatus_(' + JSON.stringify(code) + ', ' + JSON.stringify(status) + ')\'>' + (toStop ? 'إيقاف' : 'تنشيط') + '</button>');
}

async function submitProductStatus_(code, status) {
  try {
    await api.setProductStatus({ username: state.user.username }, code, status);
    closeModal(); showToast_(status === 'نشط' ? 'تم تنشيط المنتج ✅' : 'تم إيقاف المنتج ✅', 'success');
    await loadInventoryBaseData_();
    setContent_(buildInventoryMainHtml_());
  } catch (err) { showErrorToast_(err); }
}

async function submitDeleteProduct_(productId) {
  try {
    await api.softDeleteRecord({ username: state.user.username }, 'products', productId);
    closeModal(); showToast_('تم حذف المنتج ✅ (ممكن ترجعيه من سلة المحذوفات)', 'success');
    await loadInventoryBaseData_();
    setContent_(buildInventoryMainHtml_());
  } catch (err) { api.logRefused('delete_record', Object.assign({ error: String((err && err.message) || err) }, { table: 'products', id: productId })); showErrorToast_(err); }
}

function invSearch_(query) {
  invSearchTerm = query || '';
  invResetPaging_();
  setContent_(buildInventoryMainHtml_());
  const el = document.getElementById('invSearchInput');
  if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) {} }
}

// ------------------------------------------------------------
// مودال: الفئات (عرض الشجرة + إضافة رئيسية/فرعية)
// ------------------------------------------------------------
function openCategoriesModal_() {
  openModal('🗂️ الفئات', 'إدارة الفئات الرئيسية والفرعية', buildCategoriesModalBody_(), '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
}

function buildCategoriesModalBody_() {
  let html = '<div class="form-grid">' +
    '<div class="field"><label>فئة رئيسية جديدة</label><input type="text" id="mainCatName" placeholder="مثال: ملابس رجالي"></div>' +
    '<div class="field"><label>&nbsp;</label><button class="btn success block" onclick="submitMainCategory_()">➕ إضافة</button></div>' +
  '</div>' +
  '<div class="form-grid" style="margin-top:14px;">' +
    '<div class="field"><label>الفئة الرئيسية الأب</label><select id="subCatParent">' + mainCategoryOptions_() + '</select></div>' +
    '<div class="field"><label>فئة فرعية جديدة</label><input type="text" id="subCatName" placeholder="اسم الفئة الفرعية"></div>' +
  '</div>' +
  '<button class="btn success block" style="margin-top:10px;" onclick="submitSubCategory_()">➕ إضافة فرعية</button>' +
  '<div class="section-title" style="margin-top:22px;">الشجرة الحالية</div><div id="categoriesTreeView">' + buildCategoriesTreeView_() + '</div>';
  return html;
}

function buildCategoriesTreeView_() {
  if (invTreeCache.mainCategories.length === 0) return emptyRow_('🌳', 'لسه مفيش فئات');
  return invTreeCache.mainCategories.map(function (m) {
    const subs = invTreeCache.subCategories.filter(function (s) { return s.parent === m.code; });
    return '<div style="padding:10px 0; border-bottom:1px solid var(--border);">' +
      '<div style="font-weight:800; font-size:13.5px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">📁 ' + m.name + ' <span class="pill info">' + m.code + '</span>' +
      '<span style="cursor:pointer; font-size:11.5px; color:var(--accent); font-weight:700;" onclick="promptRenameCategory_(\'' + m.code + '\', \'' + escapeJsStr_(m.name) + '\')">✏️ تعديل</span>' +
      (invTreeCache.mainCategories.length > 1 ? '<span style="cursor:pointer; font-size:11.5px; color:var(--warning); font-weight:700;" onclick="promptConvertCategory_(\'' + m.code + '\', \'' + escapeJsStr_(m.name) + '\')">🔀 تحويل لفرعية</span>' : '') +
      '<span style="cursor:pointer; font-size:11.5px; color:var(--danger); font-weight:700;" onclick=\'confirmDeleteCategory_(' + JSON.stringify(m.id) + ', ' + JSON.stringify(m.name) + ')\'>🗑️ حذف</span></div>' +
      (subs.length > 0 ? '<div style="padding-right:22px; margin-top:8px; display:flex; flex-wrap:wrap; gap:6px;">' + subs.map(function (s) {
        return '<span class="variant-chip">' + s.name + ' <span class="qty-tag">' + s.code + '</span> <span style="cursor:pointer; color:var(--accent);" onclick="promptRenameCategory_(\'' + s.code + '\', \'' + escapeJsStr_(s.name) + '\')">✏️</span> <span style="cursor:pointer; color:var(--info);" onclick="promptReparentSubcategory_(\'' + s.code + '\', \'' + escapeJsStr_(s.name) + '\')" title="نقل لفئة رئيسية تانية">🔀</span> <span style="cursor:pointer; color:var(--warning);" onclick="promptBulkMoveCategoryProducts_(\'' + s.code + '\', \'' + escapeJsStr_(s.name) + '\')" title="نقل كل منتجاتها لفئة تانية">🔁</span> <span style="cursor:pointer; color:var(--danger);" onclick=\'confirmDeleteCategory_(' + JSON.stringify(s.id) + ', ' + JSON.stringify(s.name) + ')\'>🗑️</span></span>';
      }).join('') + '</div>' :
        '<div style="padding-right:22px; margin-top:6px; font-size:11.5px; color:var(--text-faint);">لا يوجد فئات فرعية بعد</div>') + '</div>';
  }).join('');
}

function escapeJsStr_(s) { return String(s || '').replace(/'/g, "\\'"); }

function confirmDeleteCategory_(categoryId, categoryName) {
  openModal('🗑️ حذف فئة', 'متأكدة إنك عايزة تمسحي "' + categoryName + '"؟ (مش هيتنفذ لو لسه فيها منتجات أو فئات فرعية)', '',
    '<button class="btn secondary" onclick="openCategoriesModal_()">إلغاء</button><button class="btn danger" onclick="submitDeleteCategory_(\'' + categoryId + '\')">حذف</button>');
}

async function submitDeleteCategory_(categoryId) {
  try {
    await api.softDeleteRecord({ username: state.user.username }, 'product_tree', categoryId);
    showToast_('تم حذف الفئة ✅', 'success');
    invTreeCache = await api.getProductTree();
    openCategoriesModal_();
  } catch (err) { showErrorToast_(err); }
}

function promptConvertCategory_(code, currentName) {
  const otherMains = invTreeCache.mainCategories.filter(function (m) { return m.code !== code; });
  openModal('🔀 تحويل "' + currentName + '" لفئة فرعية', 'اختاري الفئة الرئيسية اللي هتبقى تحتها',
    '<div class="field"><label>تبقى فرعية تحت</label><select id="convertParentSelect">' +
      otherMains.map(function (m) { return '<option value="' + m.code + '">' + m.name + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="hint" style="margin-top:8px;">شرط: الفئة دي مايكونش تحتها فئات فرعية خاصة بيها الأول</div>',
    '<button class="btn secondary" onclick="openCategoriesModal_()">إلغاء</button><button class="btn success" onclick="submitConvertCategory_(\'' + code + '\')">✅ تحويل</button>');
}

async function submitConvertCategory_(code) {
  const newParent = document.getElementById('convertParentSelect').value;
  try {
    await api.convertCategoryToSub({ username: state.user.username }, code, newParent);
    showToast_('تم التحويل ✅', 'success');
    await loadInventoryBaseData_();
    openCategoriesModal_();
  } catch (err) { showErrorToast_(err); }
}

function promptReparentSubcategory_(code, currentName) {
  openModal('🔀 نقل "' + currentName + '" لفئة رئيسية تانية', 'المنتجات اللي تحتها هتفضل زي ما هي — بس تبقى تحت الفئة الرئيسية الجديدة',
    '<div class="field"><label>تبقى تحت</label><select id="reparentMainSelect">' +
      mainCategoryOptions_() +
    '</select></div>',
    '<button class="btn secondary" onclick="openCategoriesModal_()">إلغاء</button><button class="btn success" onclick="submitReparentSubcategory_(\'' + code + '\')">✅ نقل</button>');
}

async function submitReparentSubcategory_(code) {
  const newParent = document.getElementById('reparentMainSelect').value;
  try {
    await api.reparentSubcategory({ username: state.user.username }, code, newParent);
    showToast_('تم النقل ✅', 'success');
    await loadInventoryBaseData_();
    openCategoriesModal_();
  } catch (err) { showErrorToast_(err); }
}

function promptBulkMoveCategoryProducts_(code, currentName) {
  const otherSubs = invTreeCache.subCategories.filter(function (s) { return s.code !== code; });
  if (otherSubs.length === 0) { showToast_('مفيش فئة فرعية تانية تنقل ليها', 'error'); return; }
  openModal('🔁 نقل كل منتجات "' + currentName + '"', 'هينقل كل المنتجات المرتبطة بالفئة دي لفئة فرعية تانية دفعة واحدة',
    '<div class="field"><label>تنقل لفئة فرعية</label><select id="bulkMoveTargetSelect">' +
      otherSubs.map(function (s) { return '<option value="' + s.code + '">' + s.name + '</option>'; }).join('') +
    '</select></div>',
    '<button class="btn secondary" onclick="openCategoriesModal_()">إلغاء</button><button class="btn success" onclick="submitBulkMoveCategoryProducts_(\'' + code + '\')">✅ نقل الكل</button>');
}

async function submitBulkMoveCategoryProducts_(code) {
  const target = document.getElementById('bulkMoveTargetSelect').value;
  try {
    const res = await api.bulkMoveCategoryProducts({ username: state.user.username }, code, target);
    showToast_('تم نقل ' + res.moved + ' منتج ✅', 'success');
    await loadInventoryBaseData_();
    openCategoriesModal_();
  } catch (err) { showErrorToast_(err); }
}

function promptRenameCategory_(code, currentName) {
  openModal('✏️ تعديل اسم الفئة', 'الكود: ' + code,
    '<div class="field"><label>الاسم الجديد</label><input type="text" id="renameCatInput" value="' + currentName + '"></div>',
    '<button class="btn secondary" onclick="openCategoriesModal_()">إلغاء</button><button class="btn success" onclick="submitRenameCategory_(\'' + code + '\')">✅ حفظ</button>');
}

async function submitRenameCategory_(code) {
  const newName = document.getElementById('renameCatInput').value.trim();
  if (!newName) { showToast_('اكتب اسم صحيح', 'error'); return; }
  try {
    await api.updateCategory({ username: state.user.username }, code, newName);
    showToast_('تم التعديل ✅', 'success');
    await loadInventoryBaseData_();
    openCategoriesModal_();
  } catch (err) { showErrorToast_(err); }
}

function mainCategoryOptions_(selected) {
  if (!invTreeCache.mainCategories.length) return '<option value="">أضف فئة رئيسية الأول</option>';
  return invTreeCache.mainCategories.map(function (m) { return '<option value="' + m.code + '"' + (m.code === selected ? ' selected' : '') + '>' + m.name + '</option>'; }).join('');
}
function subCategoryOptionsForParent_(parentCode, selected) {
  const subs = invTreeCache.subCategories.filter(function (s) { return s.parent === parentCode; });
  if (subs.length === 0) return '<option value="">لا يوجد فئات فرعية — أضف واحدة فوق</option>';
  return subs.map(function (s) { return '<option value="' + s.code + '"' + (s.code === selected ? ' selected' : '') + '>' + s.name + '</option>'; }).join('');
}

async function submitMainCategory_() {
  const name = document.getElementById('mainCatName').value.trim();
  if (!name) { showToast_('اكتب اسم الفئة', 'error'); return; }
  try {
    const res = await api.createCategory({ username: state.user.username }, { name: name, type: 'رئيسية' });
    showToast_('تمت إضافة "' + res.name + '" ✅', 'success');
    await loadInventoryBaseData_();
    var __ht = document.getElementById('modalBody'); if (__ht) __ht.innerHTML = buildCategoriesModalBody_();
    enhanceSelects_(document.getElementById('modalBody'));
  } catch (err) { showErrorToast_(err); }
}

async function submitSubCategory_() {
  const parentCode = document.getElementById('subCatParent').value;
  const name = document.getElementById('subCatName').value.trim();
  if (!parentCode) { showToast_('لازم فئة رئيسية أول', 'error'); return; }
  if (!name) { showToast_('اكتب اسم الفئة الفرعية', 'error'); return; }
  try {
    const res = await api.createCategory({ username: state.user.username }, { name: name, type: 'فرعية', parentCode: parentCode });
    showToast_('تمت إضافة "' + res.name + '" ✅', 'success');
    await loadInventoryBaseData_();
    var __ht = document.getElementById('modalBody'); if (__ht) __ht.innerHTML = buildCategoriesModalBody_();
    enhanceSelects_(document.getElementById('modalBody'));
  } catch (err) { showErrorToast_(err); }
}

// ------------------------------------------------------------
// مودال: منتج جديد
// ------------------------------------------------------------
let prodVariantRowCount = 0;

async function ensureDefaultCategory_() {
  if (invTreeCache.mainCategories.length > 0) return;
  try {
    const main = await api.createCategory({ username: state.user.username }, { name: 'عام', type: 'رئيسية' });
    await api.createCategory({ username: state.user.username }, { name: 'عام', type: 'فرعية', parentCode: main.code });
    invTreeCache = await api.getProductTree();
  } catch (err) { showErrorToast_(err); }
}

// بتفتكر آخر فئة (رئيسية/فرعية) استخدمتها وقت ما ضفتي منتج، عشان أي إضافة منتج جديدة تبدأ منها
// مش ترجع لأول فئة في القايمة كل مرة
let lastUsedMainCat_ = null, lastUsedSubCat_ = null;

async function openAddProductModal_() {
  await ensureDefaultCategory_();
  prodVariantRowCount = 0;
  const initialMainCat = (lastUsedMainCat_ && invTreeCache.mainCategories.some(function (m) { return m.code === lastUsedMainCat_; }))
    ? lastUsedMainCat_ : invTreeCache.mainCategories[0].code;
  const body =
    '<div class="field"><label>اسم المنتج <span class="req">*</span></label><input type="text" id="prodName" placeholder="اكتبي اسم المنتج"></div>' +
    '<div class="form-grid" style="margin-bottom:14px;">' +
      '<div class="field"><label>سعر البيع <span class="req">*</span></label><input type="number" id="prodPrice" placeholder="0"></div>' +
      '<div class="field"><label>سعر الشراء (التكلفة)</label><input type="number" id="prodCost" placeholder="0"></div>' +
      '<div class="field"><label>الحد الأدنى للمخزون</label><input type="number" id="prodLowStock" min="0" step="1" value="' + ((state.settings && state.settings.lowStockThresholdDefault) || 5) + '"><span class="hint">لما الكمية توصل للرقم ده أو تقل عنه يتحسب مخزون منخفض</span></div>' +
    '</div>' +
    '<div class="hint" style="margin-bottom:10px;">المنتج بيتعمل بكمية صفر — الكمية بتتسجل من شاشة "أرصدة أول مدة" أو من حركات المخزون (شراء/تحويل/تسوية).</div>' +
    '<div class="inline-add-row" style="margin-bottom:10px;"><div class="field"><label>الفئة</label>' +
    '<select id="prodMainCat" onchange="onProductMainCatChange_()">' + mainCategoryOptions_(initialMainCat) + '</select></div>' +
    '<button class="inline-add-btn" onclick="closeModal(); openCategoriesModal_();">+ فئة</button></div>' +
    '<div class="field"><select id="prodSubCat">' + subCategoryOptionsForParent_(initialMainCat, lastUsedSubCat_) + '</select></div>' +
    '<div class="hint" style="cursor:pointer; color:var(--accent); margin-top:6px;" onclick="toggleMultiVariant_()">🎨 المنتج ده بيه أكتر من لون أو مقاس؟ دوسي هنا</div>' +
    '<div id="multiVariantSection" style="display:none; margin-top:12px;">' +
      '<div class="hint">ضيفي كل لون/مقاس بكميته وتكلفته — هيتحفظوا بدل الكمية والتكلفة العامة اللي فوق</div>' +
      '<div id="prodVariantsRows" style="margin-top:10px;"></div>' +
      '<button class="btn secondary block" style="margin-top:8px;" onclick="addProductVariantRow_()">+ إضافة لون/مقاس</button>' +
    '</div>';

  openModal('🆕 منتج جديد', '', body, '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="submitProduct_()">✅ حفظ المنتج</button>');
}

function toggleMultiVariant_() {
  const section = document.getElementById('multiVariantSection');
  const opening = section.style.display === 'none';
  section.style.display = opening ? 'block' : 'none';
  if (opening && prodVariantRowCount === 0) addProductVariantRow_();
}

function addProductVariantRow_() {
  const wrap = document.getElementById('prodVariantsRows');
  const idx = prodVariantRowCount++;
  const row = document.createElement('div');
  row.id = 'prodVarRow_' + idx;
  row.className = 'card';
  row.style.cssText = 'background:var(--surface-2); padding:12px; margin-bottom:8px;';
  row.innerHTML =
    '<div class="card-row"><b style="font-size:12px;">متغير جديد</b><span class="del-x" style="cursor:pointer;" onclick="removeProductVariantRow_(' + idx + ')">✕</span></div>' +
    '<div class="form-grid" style="margin-top:8px;">' +
      '<div class="field" style="margin-bottom:0;"><label>اللون</label><input type="text" id="varColor_' + idx + '" placeholder="أسود"></div>' +
      '<div class="field" style="margin-bottom:0;"><label>المقاس</label><input type="text" id="varSize_' + idx + '" placeholder="M"></div>' +
    '</div>' +
    '<div class="form-grid" style="margin-top:8px;">' +
      '<div class="field" style="margin-bottom:0;"><label>سعر الشراء (اختياري)</label><input type="number" id="varCost_' + idx + '" placeholder="0"></div>' +
    '</div>';
  wrap.appendChild(row);
}

function removeProductVariantRow_(idx) {
  const row = document.getElementById('prodVarRow_' + idx);
  if (row) row.remove();
}

function collectProductVariantRows_() {
  const wrap = document.getElementById('prodVariantsRows');
  if (!wrap) return [];
  const rows = [];
  Array.from(wrap.children).forEach(function (rowEl) {
    const idx = rowEl.id.replace('prodVarRow_', '');
    const color = document.getElementById('varColor_' + idx).value.trim();
    const size = document.getElementById('varSize_' + idx).value.trim();
    const costEl = document.getElementById('varCost_' + idx);
    const cost = costEl ? costEl.value : '';
    if (color || size || cost) {
      rows.push({ color: color, size: size, quantity: 0, cost: Number(cost || 0) });
    }
  });
  return rows;
}

function onProductMainCatChange_() {
  lastUsedMainCat_ = document.getElementById('prodMainCat').value;
  var __ht = document.getElementById('prodSubCat'); if (__ht) __ht.innerHTML = subCategoryOptionsForParent_(lastUsedMainCat_);
  refreshSelect_('prodSubCat');
}

async function submitProduct_() {
  const multiVariantOpen = document.getElementById('multiVariantSection').style.display !== 'none';
  const multiVariants = multiVariantOpen ? collectProductVariantRows_() : [];
  const simpleCost = Number(document.getElementById('prodCost').value) || 0;
  const simpleQty = 0; // الكمية بتتسجل من أرصدة أول مدة أو حركات المخزون
  const defaultThreshold = (state.settings && state.settings.lowStockThresholdDefault) || 5;
  const __lsEl = document.getElementById('prodLowStock');
  const formThreshold = (__lsEl && Number(__lsEl.value) > 0) ? Number(__lsEl.value) : defaultThreshold;

  const payload = {
    subCategory: document.getElementById('prodSubCat').value,
    name: document.getElementById('prodName').value.trim(), basePrice: Number(document.getElementById('prodPrice').value),
    variants: (multiVariants.length > 0 ? multiVariants : [{ color: '', size: '', quantity: simpleQty, cost: simpleCost }])
      .map(function (v) { return Object.assign({}, v, { lowStockThreshold: Number(v.lowStockThreshold) > 0 ? Number(v.lowStockThreshold) : formThreshold }); })
  };
  if (!payload.subCategory) { showToast_('اختاري فئة', 'error'); return; }
  if (!payload.name || !payload.basePrice) { showToast_('اسم المنتج وسعر البيع مطلوبين', 'error'); return; }
  try {
    const res = await api.addProductWithVariants({ username: state.user.username }, payload);
    lastUsedMainCat_ = document.getElementById('prodMainCat').value;
    lastUsedSubCat_ = payload.subCategory;
    showToast_('تم حفظ المنتج ✅ الكود: ' + res.productCode, 'success');
    closeModal();
    await loadInventoryBaseData_();
    // لو الصنف الجديد مش ظاهر في نتيجة الفلتر الحالي، نمسح الفلاتر عشان الصف يبان على الشاشة
    const visibleAfterSave = applyInvSearch_(applyInvFilters_(Object.values(invProductsCache || {})), invSearchTerm)
      .some(function (p) { return p.code === res.productCode; });
    if (!visibleAfterSave) {
      invSearchTerm = ''; invCategoryFilter = ''; invSupplierFilter = ''; invStatusFilter = ''; invLowStockOnly = false;
      invResetPaging_();
    }
    setContent_(buildInventoryMainHtml_());
  } catch (err) { showErrorToast_(err); }
}

// ------------------------------------------------------------
// مودال: تعديل منتج موجود — كل حاجة مع بعض (الاسم، الفئة الرئيسية
// والفرعية، سعر البيع، سعر الشراء، الكمية، وكل الألوان/المقاسات)
// ------------------------------------------------------------
function mainNameForSub_(parentCode) {
  const m = invTreeCache.mainCategories.find(function (c) { return c.code === parentCode; });
  return m ? m.name : '';
}

function subCategoryOptionsForParentWithSelected_(parentCode, selectedCode) {
  const subs = invTreeCache.subCategories.filter(function (s) { return s.parent === parentCode; });
  if (subs.length === 0) return '<option value="">لا يوجد فئات فرعية — أضف واحدة فوق</option>';
  return subs.map(function (s) { return '<option value="' + s.code + '"' + (s.code === selectedCode ? ' selected' : '') + '>' + s.name + '</option>'; }).join('');
}

async function openStockLedgerModal_(variantCode) {
  let rows = [];
  try { rows = await api.listStockLedger(variantCode || null, 200); } catch (err) { showErrorToast_(err); return; }
  const subtitle = variantCode ? ('الصنف: ' + variantCode) : 'آخر 200 حركة';
  if (!rows.length) {
    openModal('📜 دفتر المخزون', subtitle, emptyRow_('📜', 'مفيش حركات مخزون لسه'), '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
    return;
  }
  const typeLabel = { opening: 'رصيد افتتاحي', receipt: 'استلام مخزون', issue: 'صرف مخزون', sale: 'بيعة', sale_return: 'مرتجع بيعة', purchase_return: 'مرتجع مورد', transfer_out: 'تحويل خارج', transfer_in: 'تحويل داخل', adjustment: 'تسوية جرد' };
  const html = '<div style="max-height:60vh; overflow:auto;">' + rows.map(function (r) {
    const v = r.product_variants || {};
    const name = (v.products && v.products.name) ? v.products.name : (v.code || '');
    const sign = Number(r.actual_qty) >= 0 ? '+' : '';
    const wh = r.warehouse_name || '';
    return '<div style="padding:10px 12px; border-bottom:1px solid var(--border); font-size:12.5px;">' +
      '<div class="card-row"><b>' + (typeLabel[r.voucher_type] || r.voucher_type) + '</b><span>' + (r.posting_date || '') + '</span></div>' +
      '<div class="hint" style="margin-top:3px;">' + name + ' · ' + (v.color || '') + ' ' + (v.size || '') + (wh ? ' · ' + wh : '') + '</div>' +
      '<div class="card-row" style="margin-top:3px;"><span>الكمية: ' + sign + r.actual_qty + '</span><span>القيمة: ' + r.stock_value_difference + '</span><span>الرصيد بعدها: ' + r.qty_after + '</span></div>' +
      '<div class="hint" style="margin-top:2px;">' + (r.voucher_ref || '') + '</div>' +
    '</div>';
  }).join('') + '</div>';
  openModal('📜 دفتر المخزون', subtitle, html, '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
}

async function runStockVerify_() {
  try {
    const r = await api.verifyStock();
    const okLine = (r && r.ok) ? '✅ الكميات والقيمة مضبوطة' : '⚠️ فيه فروقات';
    const detail = '<div class="card">' +
      '<div class="card-row"><span>قيمة دفتر المخزون</span><b>' + (r ? r.stock_value_ledger : '-') + '</b></div>' +
      '<div class="card-row" style="margin-top:6px;"><span>قيمة الدفعات</span><b>' + (r ? r.stock_value_batches : '-') + '</b></div>' +
      '<div class="card-row" style="margin-top:6px;"><span>رصيد حساب المخزون</span><b>' + (r ? r.inventory_gl_balance : '-') + '</b></div>' +
      ((r && r.mismatched_variants && r.mismatched_variants.length) ? '<div class="hint" style="margin-top:8px;">أصناف فيها فرق: ' + r.mismatched_variants.join('، ') + '</div>' : '') +
      '</div>';
    openModal('🔍 مراجعة المخزون', okLine, detail, '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
  } catch (err) { showErrorToast_(err); }
}

function openStockAdjustModal_(variantCode) {
  const body = '<div class="hint">تسوية الجرد بتسجل الفرق كحركة مخزون + قيد فروقات جرد.</div>' +
    '<div class="field" style="margin-top:10px;"><label>كود الصنف</label><input type="text" id="adjVariantCode" value="' + (variantCode || '') + '"></div>' +
    '<div class="field" style="margin-top:10px;"><label>الكمية الفعلية بعد الجرد</label><input type="number" id="adjNewQty" value="0"></div>' +
    '<div class="field" style="margin-top:10px;"><label>سعر التكلفة (اختياري — لو فاضي بياخد تكلفة الصنف)</label><input type="number" id="adjRate" value=""></div>' +
    '<div class="field" style="margin-top:10px;"><label>سبب التسوية</label><input type="text" id="adjReason" placeholder="جرد دوري / تالف / فرق عد"></div>';
  openModal('⚖️ تسوية جرد', variantCode || '', body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="submitStockAdjust_()">✅ تنفيذ التسوية</button>');
}

async function submitStockAdjust_() {
  const code = document.getElementById('adjVariantCode').value.trim();
  const qtyRaw = document.getElementById('adjNewQty').value;
  const rateRaw = document.getElementById('adjRate').value;
  const reason = document.getElementById('adjReason').value.trim();
  if (!code) { showToast_('كود الصنف مطلوب', 'error'); return; }
  if (qtyRaw === '') { showToast_('الكمية الفعلية مطلوبة', 'error'); return; }
  try {
    const r = await api.stockAdjustment({ username: state.user.username }, code, Number(qtyRaw), rateRaw === '' ? null : Number(rateRaw), reason);
    const d = r && r.delta != null ? r.delta : '';
    showToast_('تم تسجيل التسوية ✅ (' + (Number(d) > 0 ? '+' : '') + d + ')', 'success');
    closeModal();
    await loadInventoryBaseData_();
    setContent_(buildInventoryMainHtml_());
  } catch (err) { api.logRefused('stock_adjust', Object.assign({ error: String((err && err.message) || err) }, { variantCode: code, newQty: qtyRaw, rate: rateRaw, reason: reason })); showErrorToast_(err); }
}

// ============================================================
// حركات المخزون: استلام / صرف / تحويل — كلها بتعدي على دفتر المخزون
// ============================================================
let stockMoveType = 'receipt';

function stockMoveWarehouseOptions_(selectedId) {
  return (invWarehousesCache || []).map(function (w) {
    return '<option value="' + w.id + '"' + (selectedId === w.id ? ' selected' : '') + '>' + w.name + '</option>';
  }).join('');
}

function stockMoveVariantOptions_(warehouseId) {
  let html = '';
  let count = 0;
  Object.values(invProductsCache || {}).forEach(function (p) {
    (p.variants || []).forEach(function (v) {
      if (warehouseId && v.warehouseId !== warehouseId) return;
      count++;
      const sizeTxt = [v.color, v.size].filter(Boolean).join(' ');
      const label = p.name + (sizeTxt ? ' · ' + sizeTxt : '') + ' — متاح: ' + v.quantity;
      html += '<option value="' + v.code + '">' + label + '</option>';
    });
  });
  if (!count) html = '<option value="">مفيش أصناف في المخزن ده</option>';
  return html;
}

function openStockMovementModal_(type) {
  stockMoveType = type || 'receipt';
  const tabs = '<div class="card-row" style="gap:6px; margin-bottom:10px;">' +
    '<button class="btn ' + (stockMoveType === 'receipt' ? 'success' : 'secondary') + '" style="flex:1;" onclick="openStockMovementModal_(\'receipt\')">📥 استلام</button>' +
    '<button class="btn ' + (stockMoveType === 'issue' ? 'success' : 'secondary') + '" style="flex:1;" onclick="openStockMovementModal_(\'issue\')">📤 صرف</button>' +
    '<button class="btn ' + (stockMoveType === 'transfer' ? 'success' : 'secondary') + '" style="flex:1;" onclick="openStockMovementModal_(\'transfer\')">🔁 تحويل</button>' +
    '</div>';
  openModal('🔄 حركة مخزون', 'بتتسجل في دفتر المخزون بقيدها', tabs + buildStockMoveBodyHtml_(),
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="submitStockMove_()">✅ تسجيل الحركة</button>');
}

function buildStockMoveBodyHtml_() {
  const d = new Date();
  const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const firstWh = (invWarehousesCache || [])[0] ? invWarehousesCache[0].id : '';
  let html = '<div class="field"><label>التاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="mvDate" value="' + today + '"></div>';
  if (stockMoveType === 'transfer') {
    const secondWh = (invWarehousesCache || [])[1] ? invWarehousesCache[1].id : firstWh;
    html += '<div class="field" style="margin-top:10px;"><label>من مخزن</label><select id="mvFromWh" onchange="refreshStockMoveVariants_()">' + stockMoveWarehouseOptions_(firstWh) + '</select></div>' +
      '<div class="field" style="margin-top:10px;"><label>إلى مخزن</label><select id="mvToWh">' + stockMoveWarehouseOptions_(secondWh) + '</select></div>';
  } else {
    html += '<div class="field" style="margin-top:10px;"><label>المخزن</label><select id="mvFromWh" onchange="refreshStockMoveVariants_()">' + stockMoveWarehouseOptions_(firstWh) + '</select></div>';
  }
  html += '<div class="field" style="margin-top:10px;"><label>الصنف</label><select id="mvVariant">' + stockMoveVariantOptions_(firstWh) + '</select></div>' +
    '<div class="form-grid" style="margin-top:10px;">' +
      '<div class="field"><label>الكمية</label><input type="number" id="mvQty" value="1" min="0.01" step="any"></div>' +
      (stockMoveType === 'receipt' ? '<div class="field"><label>سعر التكلفة</label><input type="number" id="mvRate" value="" min="0" step="any"></div>' : '') +
    '</div>';
  if (stockMoveType === 'receipt') {
    html += '<div class="hint" style="margin-top:6px;">القيد: المخزون مدين / فروقات جرد دائن. الاستلام اللي له مورد بيتسجل من شاشة المشتريات.</div>';
  } else if (stockMoveType === 'issue') {
    html += '<div class="hint" style="margin-top:6px;">التكلفة بتتحسب من دفعات الشراء (FIFO). القيد: فروقات جرد مدين / المخزون دائن.</div>';
  } else {
    html += '<div class="hint" style="margin-top:6px;">التحويل بينقل نفس التكلفة من مخزن لمخزن، ومفيش قيد لأن المخزون نفس الحساب.</div>';
  }
  html += '<div class="field" style="margin-top:10px;"><label>ملاحظات / السبب</label><input type="text" id="mvNote" placeholder="تالف / جرد / تحويل فرع"></div>';
  return html;
}

function refreshStockMoveVariants_() {
  const wh = document.getElementById('mvFromWh');
  const sel = document.getElementById('mvVariant');
  if (!wh || !sel) return;
  sel.innerHTML = stockMoveVariantOptions_(wh.value);
}

async function submitStockMove_() {
  const dateEl = document.getElementById('mvDate');
  const qtyEl = document.getElementById('mvQty');
  const varEl = document.getElementById('mvVariant');
  const noteEl = document.getElementById('mvNote');
  const date = dateEl ? dateEl.value : '';
  const qty = Number(qtyEl ? qtyEl.value : 0);
  const code = varEl ? varEl.value : '';
  const note = noteEl ? noteEl.value.trim() : '';
  if (!date) { showToast_('التاريخ مطلوب', 'error'); return; }
  if (!code) { showToast_('اختاري الصنف', 'error'); return; }
  if (!qty || qty <= 0) { showToast_('الكمية لازم تكون أكبر من صفر', 'error'); return; }
  try {
    if (stockMoveType === 'transfer') {
      const fromId = document.getElementById('mvFromWh').value;
      const toId = document.getElementById('mvToWh').value;
      if (!fromId || !toId || fromId === toId) { showToast_('اختاري مخزنين مختلفين', 'error'); return; }
      const r = await api.transferStock({ username: state.user.username }, { fromWarehouseId: fromId, toWarehouseId: toId, items: [{ variant_code: code, qty: qty }], notes: note, date: date });
      showToast_('تم التحويل ✅ ' + ((r && r.transferNumber) || ''), 'success');
    } else if (stockMoveType === 'receipt') {
      const rateEl = document.getElementById('mvRate');
      const rate = rateEl ? rateEl.value : '';
      if (rate === '' || Number(rate) < 0) { showToast_('سعر التكلفة مطلوب', 'error'); return; }
      const r = await api.stockReceipt({ username: state.user.username }, { variantCode: code, qty: qty, rate: Number(rate), date: date, note: note });
      showToast_('تم الاستلام ✅ القيمة: ' + ((r && r.value) || 0), 'success');
    } else {
      const r = await api.stockIssue({ username: state.user.username }, { variantCode: code, qty: qty, date: date, note: note });
      showToast_('تم الصرف ✅ التكلفة: ' + ((r && r.value) || 0), 'success');
    }
    closeModal();
    await loadInventoryBaseData_();
    setContent_(buildInventoryMainHtml_());
  } catch (err) { api.logRefused('stock_move', Object.assign({ error: String((err && err.message) || err) }, { variantCode: code, qty: qty })); showErrorToast_(err); }
}


// ============================================================
// تقييم المخزون: الكمية والقيمة لكل صنف ولكل مخزن من دفتر المخزون
// ============================================================
async function openInventoryValuationModal_(asOf) {
  let r;
  try { r = await api.inventoryValuation(asOf || null); } catch (err) { showErrorToast_(err); return; }
  const d = new Date();
  const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  const rows = r.rows || [];
  const whs = r.by_warehouse || [];
  const fmt = fmtNum_;

  let html = '<div class="field"><label>حتى تاريخ</label><div style="display:flex; gap:8px;">' +
    '<input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="valAsOf" value="' + (r.as_of || today) + '" style="flex:1;">' +
    '<button class="btn secondary" style="white-space:nowrap;" onclick="openInventoryValuationModal_(document.getElementById(\'valAsOf\').value)">تحديث</button>' +
    '</div></div>';

  html += '<div class="card" style="margin-top:10px;">' +
    '<div class="card-row"><span>قيمة المخزون من الدفتر</span><b>' + fmt(r.total_value) + ' ' + cur + '</b></div>' +
    '<div class="card-row" style="margin-top:6px;"><span>رصيد حساب المخزون</span><b>' + fmt(r.gl_balance) + ' ' + cur + '</b></div>' +
    '<div class="card-row" style="margin-top:6px;"><span>الفرق</span><b style="color:' + (r.ok ? '#2ecc71' : 'var(--danger)') + ';">' + (r.ok ? '✅ مطابق' : fmt(r.difference) + ' ' + cur) + '</b></div>' +
    '</div>';

  html += '<div class="section-title" style="margin-top:14px;">حسب المخزن</div>';
  html += whs.length ? whs.map(function (w) {
    return '<div class="list-item"><span>' + w.warehouse + '</span><span>' + fmt(w.qty) + ' وحدة · ' + fmt(w.value) + ' ' + cur + '</span></div>';
  }).join('') : emptyRow_('🏬', 'مفيش مخزون لحد التاريخ ده');

  html += '<div class="section-title" style="margin-top:14px;">حسب الصنف</div>';
  html += rows.length ? rows.map(function (x) {
    return '<div class="list-item"><span>' + x.product + (x.variant ? ' · ' + x.variant : '') +
      '<br><span class="hint">' + x.code + ' · ' + x.warehouse + '</span></span>' +
      '<span style="white-space:nowrap;">' + fmt(x.qty) + ' وحدة<br><span class="hint">' + fmt(x.value) + ' ' + cur + '</span></span></div>';
  }).join('') : emptyRow_('📦', 'مفيش حركات مخزون');

  openModal('📊 تقييم المخزون', 'الكمية والقيمة من دفتر المخزون — مطابقة لحساب المخزون', '<div style="max-height:65vh; overflow:auto;">' + html + '</div>', '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
}


// ============================================================
// دفعات المخزون (FIFO): تاريخ كل دفعة والمتبقي منها وتكلفتها
// ============================================================
async function openInventoryBatchesModal_(variantCode) {
  let r;
  try { r = await api.inventoryBatches(variantCode || null); } catch (err) { showErrorToast_(err); return; }
  const rows = (r && r.rows) || [];
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  const fmt = fmtNum_;
  const sourceLabel = { opening: 'رصيد افتتاحي', receipt: 'استلام', sale: 'بيعة', sale_return: 'مرتجع بيعة', purchase_return: 'مرتجع مورد', transfer_in: 'تحويل داخل', transfer_out: 'تحويل خارج', adjustment: 'تسوية', issue: 'صرف' };
  let html = rows.length ? rows.map(function (b) {
    const used = Number(b.quantity_original) - Number(b.quantity_remaining);
    const done = Number(b.quantity_remaining) <= 0;
    return '<div style="padding:10px 12px; border-bottom:1px solid var(--border); font-size:12.5px;' + (done ? ' opacity:.55;' : '') + '">' +
      '<div class="card-row"><b>' + b.product + (b.variant ? ' · ' + b.variant : '') + '</b><span>' + b.received_at + '</span></div>' +
      '<div class="hint" style="margin-top:3px;">' + b.code + ' · ' + b.warehouse + ' · ' + (sourceLabel[b.source] || b.source) + (b.reference ? ' · ' + b.reference : '') + '</div>' +
      '<div class="card-row" style="margin-top:3px;"><span>الأصلي: ' + fmt(b.quantity_original) + '</span><span>المتبقي: ' + fmt(b.quantity_remaining) + '</span><span>اتصرف: ' + fmt(used) + '</span></div>' +
      '<div class="card-row" style="margin-top:3px;"><span>تكلفة الوحدة: ' + fmt(b.unit_cost) + '</span><span>قيمة المتبقي: ' + fmt(b.remaining_value) + ' ' + cur + '</span></div>' +
      '</div>';
  }).join('') : emptyRow_('🧾', 'مفيش دفعات مخزون لسه');
  openModal('🧾 دفعات المخزون (FIFO)', variantCode ? ('الصنف: ' + variantCode) : 'كل الدفعات — الأقدم بيتصرف الأول',
    '<div style="max-height:62vh; overflow:auto;">' + html + '</div>',
    '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
}


let editProductNewRowCount = 0;

function openEditProductModal_(code) {
  const p = invProductsCache[code];
  if (!p) return;
  editProductNewRowCount = 0;
  const subCatObj = invTreeCache.subCategories.find(function (s) { return s.code === p.subCategoryCode; });
  const mainCode = subCatObj ? subCatObj.parent : (invTreeCache.mainCategories[0] ? invTreeCache.mainCategories[0].code : '');

  let body = '<div class="field"><label>اسم المنتج</label><input type="text" id="editProdName" value="' + p.name + '"></div>' +
    '<div class="inline-add-row"><div class="field"><label>الفئة الرئيسية</label>' +
    '<select id="editProdMainCat" onchange="onEditProdMainCatChange_()">' + mainCategoryOptions_(mainCode) + '</select></div>' +
    '<button class="inline-add-btn" onclick="closeModal(); openCategoriesModal_();">+ فئة</button></div>' +
    '<div class="field" style="margin-top:10px;"><label>الفئة الفرعية</label><select id="editProdSubCat">' +
    subCategoryOptionsForParentWithSelected_(mainCode, p.subCategoryCode) + '</select></div>' +
    '<div class="field" style="margin-top:10px;"><label>سعر البيع</label><input type="number" id="editProdPrice" value="' + p.basePrice + '"></div>';

  const isSimple = p.variants.length <= 1;
  if (isSimple) {
    const v = p.variants[0];
    body += '<div class="form-grid" style="margin-top:10px;">' +
      '<div class="field"><label>التكلفة (من الدفعات)</label><div class="hint" style="padding:8px 0; font-size:14px;">' + (v ? v.cost : 0) + '</div></div>' +
      '<div class="field"><label>الكمية بالمخزون</label><div class="hint" style="padding:8px 0; font-size:14px;">' + (v ? v.quantity : 0) + '</div></div>' +
    '</div>' +
    '<div class="field" style="margin-top:10px;"><label>الحد الأدنى للمخزون</label><input type="number" id="editProdLowStock" min="0" step="1" value="' + (v ? Number(v.lowStockThreshold || 0) : ((state.settings && state.settings.lowStockThresholdDefault) || 5)) + '"></div>' +
    '<div class="hint" style="margin-top:6px;">الكمية والتكلفة بيتحسبوا من دفتر المخزون — مش بيتعدلوا من هنا.</div>' +
    (v ? '<button class="btn secondary block" style="margin-top:8px;" onclick="openStockAdjustModal_(\'' + v.code + '\')">⚖️ تسوية جرد الصنف ده</button>' : '');
  } else {
    body += '<div class="section-title" style="margin-top:16px;">الألوان/المقاسات</div>' +
      '<div id="editVariantsRows">' + p.variants.map(editVariantRowHtml_).join('') + '</div>' +
      '<button class="btn secondary block" style="margin-top:8px;" onclick="addEditVariantRow_()">+ إضافة لون/مقاس جديد</button>';
  }

  openModal('✏️ تعديل المنتج', 'الكود: ' + code, body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="submitEditProductFull_(\'' + code + '\')">✅ حفظ كل التعديلات</button>');
}

function onEditProdMainCatChange_() {
  var __ht = document.getElementById('editProdSubCat'); if (__ht) __ht.innerHTML = subCategoryOptionsForParent_(document.getElementById('editProdMainCat').value);
  refreshSelect_('editProdSubCat');
}

function editVariantRowHtml_(v) {
  return '<div class="card" data-existing-code="' + v.code + '" style="background:var(--surface-2); padding:10px; margin-bottom:8px;">' +
    '<div class="hint" style="margin-bottom:6px;">' + (v.color || '—') + ' / ' + (v.size || '—') + ' — كود: ' + v.code + '</div>' +
    '<div class="form-grid">' +
      '<div class="field" style="margin-bottom:0;"><label>التكلفة</label><div class="hint" style="padding:6px 0;">' + v.cost + '</div></div>' +
      '<div class="field" style="margin-bottom:0;"><label>الكمية</label><div class="hint" style="padding:6px 0;">' + v.quantity + '</div></div>' +
    '</div>' +
    '<div class="field" style="margin-top:8px; margin-bottom:0;"><label>سعر بيع خاص لهذا اللون/المقاس (اختياري)</label><input type="number" class="ev-price" value="' + (v.specialPrice || '') + '"></div>' +
    '<div class="field" style="margin-top:8px; margin-bottom:0;"><label>الحد الأدنى للمخزون</label><input type="number" class="ev-lowstock" min="0" step="1" value="' + Number(v.lowStockThreshold || 0) + '"></div>' +
    '<div class="hint" style="margin-top:6px; cursor:pointer; color:var(--accent);" onclick="openStockAdjustModal_(\'' + v.code + '\')">⚖️ تسوية جرد للصنف ده</div>' +
  '</div>';
}

function addEditVariantRow_() {
  const wrap = document.getElementById('editVariantsRows');
  const idx = editProductNewRowCount++;
  const div = document.createElement('div');
  div.id = 'editNewVarRow_' + idx;
  div.setAttribute('data-new-row', 'true');
  div.className = 'card';
  div.style.cssText = 'background:var(--surface-2); padding:10px; margin-bottom:8px;';
  div.innerHTML = '<div class="card-row"><b style="font-size:12px;">لون/مقاس جديد</b><span class="del-x" style="cursor:pointer;" onclick="removeEditVariantRow_(' + idx + ')">✕</span></div>' +
    '<div class="form-grid" style="margin-top:8px;">' +
      '<div class="field" style="margin-bottom:0;"><label>اللون</label><input type="text" class="ev-new-color" placeholder="أسود"></div>' +
      '<div class="field" style="margin-bottom:0;"><label>المقاس</label><input type="text" class="ev-new-size" placeholder="M"></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:8px;">اللون/المقاس الجديد بيتعمل بكمية صفر — سجّلي الكمية من أرصدة أول مدة أو حركة مخزون.</div>';
  wrap.appendChild(div);
}

function removeEditVariantRow_(idx) {
  const row = document.getElementById('editNewVarRow_' + idx);
  if (row) row.remove();
}

async function submitEditProductFull_(code) {
  const p = invProductsCache[code];
  const name = document.getElementById('editProdName').value.trim();
  const basePrice = Number(document.getElementById('editProdPrice').value);
  const subCategory = document.getElementById('editProdSubCat').value;
  if (!name || !basePrice) { showToast_('اسم المنتج وسعر البيع مطلوبين', 'error'); return; }
  if (!subCategory) { showToast_('اختاري فئة فرعية', 'error'); return; }

  try {
    await api.updateProduct({ username: state.user.username }, { code: code, subCategory: subCategory, name: name, basePrice: basePrice });

    const isSimpleProduct = p.variants.length <= 1;
    if (isSimpleProduct) {
      const v = p.variants[0];
      const __lsE = document.getElementById('editProdLowStock');
      const __newThr = (__lsE && Number(__lsE.value) > 0) ? Number(__lsE.value) : (v ? Number(v.lowStockThreshold || 0) : ((state.settings && state.settings.lowStockThresholdDefault) || 5));
      if (v) await api.updateVariant({ username: state.user.username }, v.code, { specialPrice: null, lowStockThreshold: __newThr });
    } else {
      const existingRows = Array.from(document.querySelectorAll('#editVariantsRows > [data-existing-code]'));
      for (const row of existingRows) {
        const vCode = row.getAttribute('data-existing-code');
        const orig = p.variants.find(function (x) { return x.code === vCode; });
        const salePriceRaw = row.querySelector('.ev-price').value;
        await api.updateVariant({ username: state.user.username }, vCode, {
          specialPrice: salePriceRaw ? Number(salePriceRaw) : null, lowStockThreshold: (function () { const el = row.querySelector('.ev-lowstock'); const t = (el && Number(el.value) > 0) ? Number(el.value) : null; return t || (orig ? orig.lowStockThreshold : ((state.settings && state.settings.lowStockThresholdDefault) || 5)); })()
        });
      }
      const newRows = Array.from(document.querySelectorAll('#editVariantsRows > [data-new-row]'));
      for (const row of newRows) {
        const color = row.querySelector('.ev-new-color').value.trim();
        const size = row.querySelector('.ev-new-size').value.trim();
        if (color || size) {
          await api.addVariant({ username: state.user.username }, { productCode: code, color: color, size: size, quantity: 0, cost: 0 });
        }
      }
    }

    showToast_('تم حفظ كل التعديلات ✅', 'success');
    closeModal();
    await loadInventoryBaseData_();
    setContent_(buildInventoryMainHtml_());
  } catch (err) { api.logRefused('update_product_price', Object.assign({ error: String((err && err.message) || err) }, { code: code, basePrice: basePrice, name: name })); showErrorToast_(err); }
}

// ============================================================
// شاشة المصروفات
// ============================================================
let expCategoriesCache = null;

let expEmployeesCache = [];

async function renderExpensesPage() {
  try {
    expCategoriesCache = await api.listExpenseCategories();
    expEmployeesCache = await api.listEmployees(true);
    setContent_(buildExpensesPageHtml_());
    onExpSubCatChange_();
    loadExpTreasuryOptions_();
    loadExpensesHistory_();
    loadPrepaidExpenses_();
  } catch (err) { showErrorToast_(err); }
}

async function loadExpTreasuryOptions_() {
  try {
    const accounts = await getTreasuryAccountsCached_();
    var __ht = document.getElementById('expTreasuryAccount'); if (__ht) __ht.innerHTML = treasuryAccountOptionsHtml_(accounts);
    refreshSelect_('expTreasuryAccount');
  } catch (err) { /* صامت */ }
}

function onExpPaymentMethodChange_() {
  var __ht = document.getElementById('expTreasuryFieldWrap'); if (__ht) __ht.style.display = document.getElementById('expPaymentMethod').value === 'آجل' ? 'none' : 'block';
}

function onExpFixedAssetChange_() {
  var __ht = document.getElementById('expFixedAssetWrap'); if (__ht) __ht.style.display = document.getElementById('expIsFixedAsset').checked ? 'block' : 'none';
}

function buildExpensesPageHtml_() {
  return '<div class="grid grid-2">' +
    '<div class="card"><div class="card-heading">💸 مصروف جديد</div><div class="card-desc">اختار الفئة الرئيسية والفرعية، أو ضيف فئة جديدة لو مش موجودة</div>' +
      '<div class="inline-add-row"><div class="field"><label>الفئة الرئيسية <span class="req">*</span></label>' +
      '<select id="expMainCat" onchange="onExpMainCatChange_()">' + expMainCatOptions_() + '</select></div>' +
      '<button class="inline-add-btn" onclick="openAddExpenseCategoryModal_(false)">+ فئة جديدة</button></div>' +
      '<div class="inline-add-row" style="margin-top:14px;"><div class="field"><label>الفئة الفرعية</label>' +
      '<select id="expSubCat" onchange="onExpSubCatChange_()">' + expSubCatOptions_(expCategoriesCache.mainCategories[0] || '') + '</select></div>' +
      '<button class="inline-add-btn" onclick="openAddExpenseCategoryModal_(true)">+ فئة فرعية</button></div>' +

      '<div id="expDynamicFields" style="margin-top:14px;"></div>' +

      '<div class="form-grid" style="margin-top:16px;">' +
        '<div class="field"><label>الوصف</label><input type="text" id="expDesc" placeholder="اختياري"></div>' +
        '<div class="field"><label>المبلغ <span class="req">*</span></label><input type="number" id="expAmount" placeholder="0"></div>' +
        '<div class="field"><label>طريقة الدفع</label><select id="expPaymentMethod" onchange="onExpPaymentMethodChange_()"><option>كاش</option><option>فودافون كاش</option><option>بطاقة</option><option>انستاباي</option><option>آجل</option></select></div>' +
        '<div class="field"><label>التاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="expDate" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
      '</div>' +
      '<div class="field" id="expTreasuryFieldWrap"><label>هتتخصم من حساب</label><select id="expTreasuryAccount"><option value="">جاري التحميل...</option></select></div>' +
      '<div style="display:flex; gap:18px; margin-top:14px;">' +
        '<label style="display:flex; align-items:center; gap:7px; font-size:12.5px; font-weight:700; color:var(--text-dim); cursor:pointer;"><input type="checkbox" id="expIsFixedAsset" onchange="onExpFixedAssetChange_()" style="width:auto;"> أصل ثابت؟</label>' +
        '<label style="display:flex; align-items:center; gap:7px; font-size:12.5px; font-weight:700; color:var(--text-dim); cursor:pointer;"><input type="checkbox" id="expIsRecurring" style="width:auto;"> مصروف متكرر؟</label>' +
      '</div>' +
      '<div id="expFixedAssetWrap" style="display:none; margin-top:12px;"><div class="form-grid">' +
        '<div class="field"><label>العمر الافتراضي (بالشهور)</label><input type="number" id="expUsefulLifeMonths" value="36"></div>' +
        '<div class="field"><label>طريقة الإهلاك</label><select id="expDepreciationMethod"><option value="شهري">شهري (تقسيط على العمر الافتراضي)</option><option value="دفعة نهائية">دفعة واحدة في نهاية العمر الافتراضي</option></select></div>' +
      '</div></div>' +
      '<div id="expRecurrenceDaysWrap" style="display:none; margin-top:12px;"><div class="field"><label>يتكرر كل (يوم)</label><input type="number" id="expRecurrenceDays" value="30"></div></div>' +
      '<button class="btn success block" style="margin-top:18px;" onclick="submitExpense_()">✅ تسجيل المصروف</button></div>' +
    '<div class="card"><div class="card-heading">📋 آخر المصروفات</div><div id="expensesHistoryList" style="margin-top:14px;">' + emptyRow_('⏳', 'جاري التحميل...') + '</div></div></div>' +

    '<div class="section-title">🗓️ المصروفات المدفوعة مقدمًا (بتتحول لمصروف حقيقي أوتوماتيك كل شهر)</div>' +
    '<div class="grid grid-2">' +
      '<div class="card"><div class="card-heading">➕ تسجيل مصروف مقدم</div>' +
        '<div class="card-desc">مصروف دفعته مقدم (زي إيجار أو تأمين) وعايز يتوزع على شهور</div>' +
        '<div class="form-grid" style="margin-top:12px;">' +
          '<div class="field"><label>الوصف</label><input type="text" id="ppDesc" placeholder="إيجار المحل مارس-مايو"></div>' +
          '<div class="field"><label>إجمالي المبلغ</label><input type="number" id="ppTotal"></div>' +
          '<div class="field"><label>المبلغ الشهري</label><input type="number" id="ppMonthly"></div>' +
          '<div class="field"><label>أول شهر يستهلك فيه</label><input type="month" id="ppStartMonth"></div>' +
          '<div class="field"><label>هيتحول لأي حساب مصروف</label><input type="text" id="ppExpenseAccount" placeholder="مصروفات إيجار"></div>' +
          '<div class="field"><label>حساب الأصل (لو مختلف)</label><input type="text" id="ppAssetAccount" placeholder="مصروفات مدفوعة مقدماً" value="مصروفات مدفوعة مقدماً"></div>' +
        '</div>' +
        '<button class="btn" style="margin-top:14px;" onclick="submitPrepaidExpense_()">تسجيل للمتابعة</button>' +
        '<div class="hint" style="margin-top:8px;">لو الرصيد الافتتاحي اتسجل بالفعل من "أرصدة أول مدة"، الخطوة دي بس بتاعة المتابعة والاستهلاك الشهري — مش هتعمل قيد جديد للمبلغ الكلي</div>' +
      '</div>' +
      '<div class="card"><div class="card-row"><div class="card-heading">📋 المتابَعة حاليًا</div>' +
        '<button class="btn secondary" onclick="runPrepaidAmortizationNow_()">▶️ تشغيل الاستهلاك دلوقتي</button></div>' +
        '<div id="prepaidExpensesList" style="margin-top:12px;">' + emptyRow_('⏳', 'جاري التحميل...') + '</div>' +
      '</div>' +
    '</div>';
}

async function loadExpensesHistory_() {
  try {
    const expenses = await api.getExpenses(50);
    const cur = (state.settings && state.settings.currency) || '';
    const el = document.getElementById('expensesHistoryList');
    let totExp = 0;
    expenses.forEach(function (e) { totExp += Number(e.amount || 0); });
    el.innerHTML = expenses.length === 0 ? emptyRow_('💸', 'لسه مفيش أي مصروف متسجل') :
      '<div class="table-wrap"><table><thead><tr>' +
        '<th class="num">التاريخ</th><th>الفئة</th><th>الوصف</th><th>الحساب</th><th class="num">المبلغ</th>' +
      '</tr></thead><tbody>' +
      expenses.map(function (e) {
        return '<tr>' +
          '<td class="num" style="white-space:nowrap;">' + formatDate_(e.date) + '</td>' +
          '<td><b>' + escapeHtml_(e.mainCategory) + (e.subCategory ? ' — ' + escapeHtml_(e.subCategory) : '') + '</b></td>' +
          '<td>' + escapeHtml_(e.description || '—') + '</td>' +
          '<td>' + escapeHtml_(e.treasuryAccountName || '—') + '</td>' +
          '<td class="num">' + formatMoney_(e.amount, cur) + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><td colspan="4">الإجمالي · ' + fmtNum_(expenses.length) + ' مصروف</td>' +
        '<td class="num">' + formatMoney_(totExp, cur) + '</td></tr></tfoot></table></div>';
  } catch (err) { showErrorToast_(err); }
}

async function loadPrepaidExpenses_() {
  try {
    const items = await api.listPrepaidExpenses();
    const cur = (state.settings && state.settings.currency) || '';
    const el = document.getElementById('prepaidExpensesList');
    if (!el) return;
    el.innerHTML = items.length === 0 ? emptyRow_('🗓️', 'لا يوجد مصروفات مقدمة متابَعة') :
      (function () {
        let totAll = 0, totRem = 0;
        items.forEach(function (p) { totAll += Number(p.totalAmount || 0); totRem += Math.max(0, Number(p.totalAmount || 0) - Number(p.amortizedSoFar || 0)); });
        return '<div class="table-wrap"><table><thead><tr>' +
          '<th>الوصف</th><th>الحساب</th><th class="num">الإجمالي</th><th class="num">المستهلك</th><th class="num">المتبقي</th><th class="num">شهري</th><th>آخر استهلاك</th>' +
          '</tr></thead><tbody>' +
          items.map(function (p) {
            const remaining = Number(p.totalAmount || 0) - Number(p.amortizedSoFar || 0);
            const done = remaining <= 0;
            return '<tr>' +
              '<td><b>' + escapeHtml_(p.description) + '</b></td>' +
              '<td>' + escapeHtml_(p.expenseAccount) + '</td>' +
              '<td class="num">' + formatMoney_(p.totalAmount, cur) + '</td>' +
              '<td class="num">' + formatMoney_(p.amortizedSoFar, cur) + '</td>' +
              '<td class="num">' + (done ? '<span class="pill success">اتاكل بالكامل</span>' : formatMoney_(remaining, cur)) + '</td>' +
              '<td class="num">' + formatMoney_(p.monthlyAmount, cur) + '</td>' +
              '<td>' + escapeHtml_(p.lastAmortizedMonth || '—') + '</td></tr>';
          }).join('') + '</tbody><tfoot><tr><td colspan="2">الإجمالي · ' + fmtNum_(items.length) + ' بند</td>' +
            '<td class="num">' + formatMoney_(totAll, cur) + '</td><td></td>' +
            '<td class="num">' + formatMoney_(totRem, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
      })();
  } catch (err) { showErrorToast_(err); }
}

async function submitPrepaidExpense_() {
  const description = document.getElementById('ppDesc').value.trim();
  const totalAmount = Number(document.getElementById('ppTotal').value);
  const monthlyAmount = Number(document.getElementById('ppMonthly').value);
  const startMonth = document.getElementById('ppStartMonth').value;
  const expenseAccount = document.getElementById('ppExpenseAccount').value.trim();
  const assetAccount = document.getElementById('ppAssetAccount').value.trim() || 'مصروفات مدفوعة مقدماً';
  if (!description || !totalAmount || !monthlyAmount || !startMonth || !expenseAccount) {
    showToast_('لازم تملي كل الحقول', 'error'); return;
  }
  try {
    await api.registerPrepaidExpense({ username: state.user.username }, {
      description: description, totalAmount: totalAmount, monthlyAmount: monthlyAmount,
      startMonth: startMonth, expenseAccount: expenseAccount, assetAccount: assetAccount
    });
    showToast_('تم التسجيل ✅ هيبدأ يستهلك من الشهر المحدد', 'success');
    document.getElementById('ppDesc').value = ''; document.getElementById('ppTotal').value = ''; document.getElementById('ppMonthly').value = '';
    loadPrepaidExpenses_();
  } catch (err) { showErrorToast_(err); }
}

async function runPrepaidAmortizationNow_() {
  try {
    await api.runPrepaidAmortization({ username: state.user.username });
    showToast_('تم تشغيل الاستهلاك الشهري ✅', 'success');
    loadPrepaidExpenses_();
  } catch (err) { showErrorToast_(err); }
}

// ------------------------------------------------------------
// الفئات الديناميكية: كل فئة فرعية ليها حقول إضافية خاصة بيها
// عايزة تزودي قاعدة جديدة؟ ضيفي مفتاح جديد هنا بس
// ------------------------------------------------------------
const EXPENSE_DYNAMIC_RULES = {
  'مرتبات': function () {
    return '<div class="form-grid">' +
      '<div class="field"><label>الموظف <span class="req">*</span></label><select id="expEmployeeSelect">' +
      expEmployeesCache.map(function (e) { return '<option value="' + e.name + '">' + e.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>بونص/مكافأة (اختياري)</label><input type="number" id="expBonus" placeholder="0"></div>' +
      '</div>';
  }
};

function onExpSubCatChange_() {
  const subCat = document.getElementById('expSubCat') ? document.getElementById('expSubCat').value : '';
  const wrap = document.getElementById('expDynamicFields');
  if (!wrap) return;
  const rule = EXPENSE_DYNAMIC_RULES[subCat];
  wrap.innerHTML = rule ? rule() : '';
  enhanceSelects_(wrap);
}

function expMainCatOptions_() {
  if (!expCategoriesCache.mainCategories.length) return '<option value="">لا يوجد فئات بعد</option>';
  return expCategoriesCache.mainCategories.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
}
function expSubCatOptions_(mainCat) {
  const subs = (expCategoriesCache.subCategoriesByMain && expCategoriesCache.subCategoriesByMain[mainCat]) || [];
  return '<option value="">بدون فئة فرعية</option>' + subs.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('');
}
function onExpMainCatChange_() { var __ht = document.getElementById('expSubCat'); if (__ht) __ht.innerHTML = expSubCatOptions_(document.getElementById('expMainCat').value); refreshSelect_('expSubCat'); onExpSubCatChange_(); }

function openAddExpenseCategoryModal_(isSub) {
  openModal(isSub ? 'فئة فرعية جديدة' : 'فئة رئيسية جديدة', isSub ? 'هتُضاف تحت "' + document.getElementById('expMainCat').value + '"' : 'فئة مصروفات جديدة من المستوى الأول',
    '<div class="field"><label>الاسم</label><input type="text" id="modalExpCatName" placeholder="مثال: إيجار، كهرباء..."></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn" onclick="confirmAddExpenseCategory_(' + isSub + ')">إضافة</button>');
}

function confirmAddExpenseCategory_(isSub) {
  const name = document.getElementById('modalExpCatName').value.trim();
  if (!name) { showToast_('اكتب الاسم', 'error'); return; }
  if (isSub) {
    const mainCat = document.getElementById('expMainCat').value;
    expCategoriesCache.subCategoriesByMain[mainCat] = expCategoriesCache.subCategoriesByMain[mainCat] || [];
    if (expCategoriesCache.subCategoriesByMain[mainCat].indexOf(name) === -1) expCategoriesCache.subCategoriesByMain[mainCat].push(name);
    var __ht = document.getElementById('expSubCat'); if (__ht) __ht.innerHTML = expSubCatOptions_(mainCat);
    var __ht = document.getElementById('expSubCat'); if (__ht) __ht.value = name;
  } else {
    if (expCategoriesCache.mainCategories.indexOf(name) === -1) expCategoriesCache.mainCategories.push(name);
    var __ht = document.getElementById('expMainCat'); if (__ht) __ht.innerHTML = expMainCatOptions_();
    var __ht = document.getElementById('expMainCat'); if (__ht) __ht.value = name;
    onExpMainCatChange_();
  }
  closeModal();
  showToast_('تمت الإضافة، هتتسجل نهائيًا مع أول مصروف تحفظه ✅', 'success');
}

document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'expIsRecurring') var __ht = document.getElementById('expRecurrenceDaysWrap'); if (__ht) __ht.style.display = e.target.checked ? 'block' : 'none';
});

async function submitExpense_() {
  const payload = {
    mainCategory: document.getElementById('expMainCat').value, subCategory: document.getElementById('expSubCat').value,
    description: document.getElementById('expDesc').value, amount: Number(document.getElementById('expAmount').value),
    paymentMethod: document.getElementById('expPaymentMethod').value, date: document.getElementById('expDate').value,
    isFixedAsset: document.getElementById('expIsFixedAsset').checked, isRecurring: document.getElementById('expIsRecurring').checked,
    usefulLifeMonths: document.getElementById('expIsFixedAsset').checked ? Number(document.getElementById('expUsefulLifeMonths').value) : null,
    depreciationMethod: document.getElementById('expIsFixedAsset').checked ? document.getElementById('expDepreciationMethod').value : null,
    recurrenceDays: document.getElementById('expIsRecurring').checked ? Number(document.getElementById('expRecurrenceDays').value) : '',
    treasuryAccountId: document.getElementById('expTreasuryAccount').value || null
  };
  const empSelect = document.getElementById('expEmployeeSelect');
  if (empSelect) {
    const emp = expEmployeesCache.find(function (e) { return e.name === empSelect.value; });
    payload.employeeId = emp ? emp.id : null;
    payload.bonus = Number(document.getElementById('expBonus').value) || null;
  }
  if (!payload.mainCategory || !payload.amount) { showToast_('الفئة الرئيسية والمبلغ مطلوبين', 'error'); return; }
  try {
    await api.addExpense({ username: state.user.username }, payload);
    showToast_('تم تسجيل المصروف ✅', 'success'); renderExpensesPage();
  } catch (err) { api.logRefused('post_expense', Object.assign({ error: String((err && err.message) || err) }, { amount: payload.amount, mainCategory: payload.mainCategory })); showErrorToast_(err); }
}

// ============================================================
// شاشة المبيعات (محل)
// ============================================================
let salesCart = [];

function renderSalesPage() {
  setContent_(
    '<div class="grid grid-2">' +
      '<div class="card"><div class="card-heading">🧾 بيعة جديدة (محل)</div>' +
        '<div class="field"><input type="text" id="salesSearchInput" oninput="salesSearch_(this.value)" placeholder="ابحث بالاسم أو الكود..."></div>' +
        '<div id="salesSearchResults" style="margin:10px 0;"></div><div id="salesCartList"></div>' +
        '<div class="form-grid" style="margin-top:14px;">' +
          '<div class="field"><label>الخصم</label><input type="number" id="salesDiscount" value="0"></div>' +
          '<div class="field"><label>طريقة الدفع</label><select id="salesPaymentMethod" onchange="onSalesPaymentMethodChange_()"><option>كاش</option><option>فودافون كاش</option><option>بطاقة</option><option>انستاباي</option><option value="آجل">آجل - فاتورة عميل</option></select></div>' +
          '<div class="field"><label>اسم العميل (اختياري)</label><input type="text" id="salesCustomerName"></div>' +
          '<div class="field"><label>تليفون العميل (اختياري)</label><input type="text" id="salesCustomerPhone"></div>' +
          '<div class="field"><label>التاريخ</label><input type="datetime-local" id="salesDate"></div>' +
        '</div>' +
        '<div class="field" id="salesTreasuryFieldWrap"><label>هتضاف لحساب</label><select id="salesTreasuryAccount"><option value="">جاري التحميل...</option></select></div>' +
        '<div id="salesInvoiceSection" style="display:none;"></div>' +
        '<button class="btn success block" style="margin-top:16px;" onclick="submitSale_()">✅ تسجيل البيعة</button></div>' +
      '<div class="card">' +
        '<div class="field"><input type="text" id="salesHistorySearchInput" oninput="salesHistorySearch_(this.value)" placeholder="🔍 ابحث بكود البيعة أو اسم العميل..."></div>' +
        '<div class="card-heading" style="margin-top:12px;">📋 آخر المبيعات</div>' +
        '<div id="salesHistoryList" style="margin-top:14px;"></div></div></div>'
  );
  salesCart = [];
  var __ht = document.getElementById('salesDate'); if (__ht) __ht.value = new Date().toISOString().slice(0, 16);
  loadSalesHistory_();
  loadSalesTreasuryOptions_();
}

async function loadSalesTreasuryOptions_() {
  try {
    const accounts = await getTreasuryAccountsCached_();
    var __ht = document.getElementById('salesTreasuryAccount'); if (__ht) __ht.innerHTML = treasuryAccountOptionsHtml_(accounts);
    refreshSelect_('salesTreasuryAccount');
  } catch (err) { /* صامت */ }
}

async function salesSearch_(query) {
  if (!query || query.length < 2) { var __ht = document.getElementById('salesSearchResults'); if (__ht) __ht.innerHTML = ''; return; }
  try { var __ht = document.getElementById('salesSearchResults'); if (__ht) __ht.innerHTML = buildProductResultsHtml_(await api.searchProducts(query), 'addToSalesCart_'); }
  catch (err) { showErrorToast_(err); }
}

function addToSalesCart_(variantCode, label, price) {
  const existing = salesCart.find(function (i) { return i.variantCode === variantCode; });
  if (existing) existing.qty += 1; else salesCart.push({ variantCode: variantCode, label: label, price: price, qty: 1 });
  renderSalesCart_();
}

function renderSalesCart_() {
  const el = document.getElementById('salesCartList');
  if (salesCart.length === 0) { el.innerHTML = emptyRow_('🛒', 'السلة فاضية'); return; }
  let total = 0;
  el.innerHTML = salesCart.map(function (i, idx) {
    total += i.price * i.qty;
    return '<div class="variant-chip">' + i.label + ' <span class="qty-tag">×' + i.qty + '</span> = ' + (i.price * i.qty) + ' <span class="del-x" onclick="removeFromSalesCart_(' + idx + ')">✕</span></div>';
  }).join('') + '<div class="list-item" style="margin-top:10px;"><b>الإجمالي</b><b style="font-size:17px;">' + total + '</b></div>';
}
function removeFromSalesCart_(idx) { salesCart.splice(idx, 1); renderSalesCart_(); }

async function submitSale_() {
  if (salesCart.length === 0) { showToast_('السلة فاضية', 'error'); return; }
  const paymentMethod = document.getElementById('salesPaymentMethod').value;
  const discount = Number(document.getElementById('salesDiscount').value) || 0;

  if (paymentMethod === 'آجل') { await submitSaleOnInvoice_(discount); return; }

  const payload = {
    source: 'محل', items: salesCart.map(function (i) { return { variantCode: i.variantCode, qty: i.qty, price: i.price }; }),
    discount: discount, paymentMethod: paymentMethod,
    customerName: document.getElementById('salesCustomerName').value, customerPhone: document.getElementById('salesCustomerPhone').value,
    date: document.getElementById('salesDate').value, treasuryAccountId: document.getElementById('salesTreasuryAccount').value || null
  };
  try {
    const res = await api.recordSale({ username: state.user.username }, payload);
    showToast_('تمت البيعة ✅ الإجمالي: ' + res.total, 'success'); renderSalesPage();
  } catch (err) { api.logRefused('post_sale', Object.assign({ error: String((err && err.message) || err) }, { items: salesCart.length, discount: discount, paymentMethod: paymentMethod })); showErrorToast_(err); }
}

// ------------------------------------------------------------
// البيع "آجل" من شاشة المبيعات اليدوي — فتح فاتورة جديدة بنفس
// بيانات العميل المكتوبة فوق، أو الإضافة على فاتورة مفتوحة
// ------------------------------------------------------------
function onSalesPaymentMethodChange_() {
  const val = document.getElementById('salesPaymentMethod').value;
  const section = document.getElementById('salesInvoiceSection');
  var __ht = document.getElementById('salesTreasuryFieldWrap'); if (__ht) __ht.style.display = val === 'آجل' ? 'none' : 'block';
  if (val === 'آجل') {
    section.style.display = 'block';
    section.innerHTML =
      '<div class="section-title" style="margin-top:6px;">فاتورة العميل</div>' +
      '<div class="field"><select id="salesInvoiceMode" onchange="onSalesInvoiceModeChange_()">' +
      '<option value="new">فتح فاتورة جديدة بنفس بيانات العميل فوق</option><option value="existing">إضافة على فاتورة مفتوحة</option></select></div>' +
      '<div id="salesInvoiceModeFields"></div>';
    onSalesInvoiceModeChange_();
    enhanceSelects_(section);
  } else { section.style.display = 'none'; section.innerHTML = ''; }
}

function onSalesInvoiceModeChange_() {
  const mode = document.getElementById('salesInvoiceMode').value;
  const el = document.getElementById('salesInvoiceModeFields');
  if (mode === 'existing') {
    el.innerHTML = '<div class="field"><label>ابحثي عن الفاتورة (اسم العميل)</label><input type="text" id="salesInvSearchInput" oninput="salesInvoiceSearch_(this.value)"></div>' +
      '<div id="salesInvSearchResults"></div><input type="hidden" id="salesSelectedInvoiceId">';
  } else { el.innerHTML = ''; }
}

async function salesInvoiceSearch_(query) {
  if (!query || query.length < 2) { var __ht = document.getElementById('salesInvSearchResults'); if (__ht) __ht.innerHTML = ''; return; }
  try {
    const invoices = await api.listInvoices({});
    const matched = invoices.filter(function (i) { return i.status !== 'مدفوعة بالكامل' && i.customerName.toLowerCase().includes(query.toLowerCase()); });
    var __ht = document.getElementById('salesInvSearchResults'); if (__ht) __ht.innerHTML = matched.length === 0 ? emptyRow_('🔎', 'لا يوجد فواتير مفتوحة بهذا الاسم') :
      matched.map(function (i) {
        return '<div class="list-item" style="cursor:pointer;" onclick="selectSalesInvoice_(\'' + i.invoiceId + '\', \'' + i.customerName.replace(/'/g, '') + '\')"><span>' + i.customerName + ' — ' + i.invoiceNumber + '</span><span class="pill warning">متبقي ' + i.remaining + '</span></div>';
      }).join('');
  } catch (err) { showErrorToast_(err); }
}

function selectSalesInvoice_(id, name) {
  var __ht = document.getElementById('salesSelectedInvoiceId'); if (__ht) __ht.value = id;
  var __ht = document.getElementById('salesInvSearchResults'); if (__ht) __ht.innerHTML = '<div class="hint">✅ هيتضاف على فاتورة: ' + name + '</div>';
}

async function submitSaleOnInvoice_(discount) {
  const mode = document.getElementById('salesInvoiceMode').value;
  const subtotal = salesCart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  const ratio = discount > 0 && subtotal > 0 ? Math.max(0, (subtotal - discount) / subtotal) : 1;
  const items = salesCart.map(function (i) { return { variantCode: i.variantCode, qty: i.qty, price: Math.round(i.price * ratio * 100) / 100 }; });

  try {
    let invoiceId;
    if (mode === 'new') {
      const name = document.getElementById('salesCustomerName').value.trim();
      const phone = document.getElementById('salesCustomerPhone').value.trim();
      if (!name) { showToast_('اسم العميل مطلوب لفتح فاتورة جديدة', 'error'); return; }
      const opened = await api.openInvoice({ username: state.user.username }, { customerName: name, customerPhone: phone });
      invoiceId = opened.invoiceId;
    } else {
      invoiceId = document.getElementById('salesSelectedInvoiceId').value;
      if (!invoiceId) { showToast_('اختاري فاتورة الأول', 'error'); return; }
    }
    await api.addItemsToInvoice({ username: state.user.username }, invoiceId, items);
    showToast_('تم تسجيل الأصناف على الفاتورة ✅', 'success');
    renderSalesPage();
  } catch (err) { showErrorToast_(err); }
}

let salesHistoryCache_ = [];
let salesHistoryView_ = [];
let salesHistoryStatus_ = '';

async function loadSalesHistory_() {
  try {
    const sales = await api.listSales({ limit: 30 });
    salesHistoryCache_ = sales;
    renderSalesHistoryRows_(sales);
  } catch (err) { showErrorToast_(err); }
}

function salesStatusFilterChanged_(v) {
  salesHistoryStatus_ = v || '';
  renderSalesHistoryRows_(salesHistoryCache_ || []);
}

function renderSalesHistoryRows_(sales) {
  salesHistoryCache_ = sales || [];
  const el = document.getElementById('salesHistoryList');
  if (!el) return;
  const cur = state.settings.currency || 'جنيه';
  const all = sales || [];
  const rows = salesHistoryStatus_ ? all.filter(function (s) { return s.status === salesHistoryStatus_; }) : all;
  salesHistoryView_ = rows;

  const toolbar = '<div class="erp-toolbar">' +
    '<div class="field"><label>الحالة</label><select onchange="salesStatusFilterChanged_(this.value)">' +
      ['', 'مكتملة', 'مرتجع جزئي', 'مرتجع كلي'].map(function (v) {
        return '<option value="' + v + '"' + (salesHistoryStatus_ === v ? ' selected' : '') + '>' + (v || 'كل الحالات') + '</option>';
      }).join('') + '</select></div>' +
    '<div class="spacer"></div><div class="hint">' + fmtNum_(rows.length) + ' من ' + fmtNum_(all.length) + '</div></div>';

  if (rows.length === 0) { el.innerHTML = toolbar + emptyRow_('🧾', 'لا يوجد مبيعات'); return; }
  const total = rows.reduce(function (s, x) { return s + Number(x.total || 0); }, 0);
  let html = toolbar + '<div class="table-wrap"><table><thead><tr><th>رقم البيعة</th><th>المصدر</th><th>التاريخ</th><th class="num">الإجمالي</th><th>الحالة</th><th></th></tr></thead><tbody>';
  html += rows.map(function (s, idx) {
    const statusPill = s.status === 'مكتملة' ? 'success' : 'warning';
    return '<tr style="cursor:pointer;" onclick="openSaleDetail_(' + idx + ')"><td>' + escapeHtml_(s.saleId) + '</td><td>' + escapeHtml_(s.source) + '</td><td class="num">' + formatDate_(s.date) + '</td>' +
      '<td class="num money-positive">' + formatMoney_(s.total, cur) + '</td><td><span class="pill ' + statusPill + '">' + s.status + '</span></td>' +
      '<td>' + (s.status === 'مكتملة' ? '<button class="eye-btn" onclick="event.stopPropagation(); quickReturnSale_(\'' + s.saleId + '\')">↩️</button>' : '') + '</td></tr>';
  }).join('');
  html += '</tbody><tfoot><tr><td colspan="3">الإجمالي</td><td class="num">' + formatMoney_(total, cur) + '</td><td colspan="2">' + fmtNum_(rows.length) + ' بيعة</td></tr></tfoot></table></div>';
  el.innerHTML = html;
}

// تفاصيل بيعة كاملة — الأصناف، العميل، الدفع، وإمكانية إعادة الطباعة
function openSaleDetail_(idx) {
  const s = (salesHistoryView_ && salesHistoryView_[idx]) || salesHistoryCache_[idx];
  if (!s) return;
  const cur = state.settings.currency || 'جنيه';
  const itemsHtml = s.items.map(function (i) {
    return '<tr><td>' + escapeHtml_(i.label) + '</td><td>' + i.qty + '</td><td>' + formatMoney_(i.price, cur) + '</td><td><b>' + formatMoney_(i.price * i.qty, cur) + '</b></td></tr>';
  }).join('');
  const body =
    '<div class="grid grid-2" style="margin-bottom:14px;">' +
      '<div class="list-item"><span>التاريخ</span><b>' + formatDateTime_(s.date) + '</b></div>' +
      '<div class="list-item"><span>المصدر</span><b>' + escapeHtml_(s.source) + '</b></div>' +
      '<div class="list-item"><span>العميل</span><b>' + (s.customerName ? escapeHtml_(s.customerName) : '—') + '</b></div>' +
      '<div class="list-item"><span>تليفون العميل</span><b>' + (s.customerPhone ? escapeHtml_(s.customerPhone) : '—') + '</b></div>' +
      '<div class="list-item"><span>طريقة الدفع</span><b>' + escapeHtml_(s.paymentMethod || '—') + '</b></div>' +
      '<div class="list-item"><span>الحالة</span><b><span class="pill ' + (s.status === 'مكتملة' ? 'success' : 'warning') + '">' + s.status + '</span></b></div>' +
    '</div>' +
    '<div class="table-wrap"><table><thead><tr><th>الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>' + itemsHtml + '</tbody></table></div>' +
    '<div class="card" style="margin-top:10px;">' +
      '<div class="list-item"><span>الإجمالي الفرعي</span><b>' + formatMoney_(s.subtotal, cur) + '</b></div>' +
      (s.discount > 0 ? '<div class="list-item"><span>الخصم</span><b class="money-negative">-' + formatMoney_(s.discount, cur) + '</b></div>' : '') +
      '<div class="list-item"><span style="font-weight:900;">الإجمالي</span><b style="font-size:16px;">' + formatMoney_(s.total, cur) + '</b></div>' +
    '</div>';
  openModal('🧾 تفاصيل البيعة ' + s.saleId, '', body,
    '<button class="btn secondary" onclick="closeModal()">إغلاق</button>' +
    '<button class="btn success" onclick="reprintSale_(' + idx + ')">🖨️ إعادة طباعة الفاتورة</button>', true);
}

function reprintSale_(idx) {
  const s = salesHistoryCache_[idx];
  if (!s) return;
  printReceipt_({ saleNumber: s.saleId, total: s.total }, s.items, s.discount || 0, s.paymentMethod, s.customerName, s.customerPhone);
}

let salesHistorySearchTimer_ = null;
function salesHistorySearch_(query) {
  clearTimeout(salesHistorySearchTimer_);
  salesHistorySearchTimer_ = setTimeout(async function () {
    if (!query || query.trim().length < 2) { loadSalesHistory_(); return; }
    try { renderSalesHistoryRows_(await api.searchSalesByCode(query.trim())); }
    catch (err) { showErrorToast_(err); }
  }, 300);
}

async function quickReturnSale_(saleId) {
  try {
    const sales = await api.listSales({ limit: 200 });
    const sale = sales.find(function (s) { return s.saleId === saleId; });
    if (!sale) { showToast_('البيعة مش موجودة', 'error'); return; }
    openReturnModal_(saleId, sale.items, loadSalesHistory_);
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// شاشة الموردين والمشتريات
// ============================================================
let poCart = [];
try { poCart = JSON.parse(localStorage.getItem('poCart_') || '[]'); } catch (e) { poCart = []; }
function persistPoCart_() { try { localStorage.setItem('poCart_', JSON.stringify(poCart)); } catch (e) { /* تجاهل */ } }
let supplierPageTab = 'neworder';
let suppliersCache_ = null;

async function renderSuppliersPage() {
  suppliersCache_ = null;
  supplierDueFilter = '';
  renderSupplierPageShell_();
}

function renderSupplierPageShell_() {
  setContent_(
    '<div class="subtabs">' +
      '<div class="subtab' + (supplierPageTab === 'neworder' ? ' active' : '') + '" onclick="switchSupplierPageTab_(\'neworder\')">🛒 أوردر شراء جديد</div>' +
      '<div class="subtab' + (supplierPageTab === 'suppliers' ? ' active' : '') + '" onclick="switchSupplierPageTab_(\'suppliers\')">🏭 الموردين</div>' +
      '<div class="subtab' + (supplierPageTab === 'orders' ? ' active' : '') + '" onclick="switchSupplierPageTab_(\'orders\')">🧾 الأوردرات السابقة</div>' +
    '</div><div id="supplierTabContent"></div>'
  );
  renderSupplierTabContent_();
}

function switchSupplierPageTab_(tab) { supplierPageTab = tab; supplierDueFilter = ''; renderSupplierPageShell_(); }

async function getSuppliersCached_() {
  if (!suppliersCache_) suppliersCache_ = await api.getSuppliers();
  return suppliersCache_;
}

async function renderSupplierTabContent_() {
  const el = document.getElementById('supplierTabContent');

  if (supplierPageTab === 'neworder') {
    let suppliers = [];
    try { suppliers = await getSuppliersCached_(); }
    catch (err) { showErrorToast_(err); }

    const supplierStepHtml = suppliers.length === 0
      ? '<div class="hint" style="color:var(--danger);">لسه مفيش موردين مسجلين</div>' +
        '<button class="btn success block" style="margin-top:8px;" onclick="openQuickAddSupplierModal_()">➕ إضافة مورد الأول</button>'
      : '<div class="field" style="margin-top:8px;"><select id="poSupplierSelect">' + suppliers.map(function (s) { return '<option>' + s.name + '</option>'; }).join('') + '</select></div>';

    el.innerHTML =
      '<div class="card"><div class="card-heading">1️⃣ اختاري المورد</div>' + supplierStepHtml + '</div>' +
      '<div class="card" style="margin-top:14px;"><div class="card-heading">2️⃣ ضيفي الأصناف</div>' +
        '<div class="field" style="margin-top:8px;"><input type="text" id="poSearchInput" oninput="poSearch_(this.value)" placeholder="🔍 دوري باسم المنتج، أو اسيبيها فاضية تشوفي كل المنتجات..."></div>' +
        '<div id="poSearchResults"></div></div>' +
      '<div class="card" style="margin-top:14px;"><div class="card-heading">3️⃣ السلة</div><div id="poCartList" style="margin-top:8px;"></div></div>' +
      '<div class="card" style="margin-top:14px;"><div class="card-heading">4️⃣ الدفع</div>' +
        '<label id="poOpeningBalanceToggleCard" for="poIsOpeningBalance" style="display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer; background:rgba(127,127,127,0.06); border:1.5px solid var(--border); padding:14px; border-radius:12px; transition:all .15s;">' +
          '<span style="display:flex; align-items:center; gap:10px;"><span style="font-size:22px;">📂</span><span><b style="display:block;">ده مخزون قديم عندي بالفعل</b><span style="font-size:12px; color:var(--text-dim);">رصيد افتتاحي — مش عملية شراء جديدة</span></span></span>' +
          '<span class="toggle-switch"><input type="checkbox" id="poIsOpeningBalance" onchange="onPoOpeningBalanceToggle_()"><span class="toggle-slider"></span></span>' +
        '</label>' +
        '<label id="poReturnToggleCard" for="poIsSupplierReturn" style="display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer; background:rgba(127,127,127,0.06); border:1.5px solid var(--border); padding:14px; border-radius:12px; transition:all .15s; margin-top:10px;">' +
          '<span style="display:flex; align-items:center; gap:10px;"><span style="font-size:22px;">↩️</span><span><b style="display:block;">ده مرتجع للمورد</b><span style="font-size:12px; color:var(--text-dim);">بترجعي بضاعة، مش بتشتري</span></span></span>' +
          '<span class="toggle-switch"><input type="checkbox" id="poIsSupplierReturn" onchange="onPoReturnToggle_()"><span class="toggle-slider"></span></span>' +
        '</label>' +
        '<div id="poNormalPaymentWrap" class="form-grid" style="margin-top:8px;">' +
          '<div class="field"><label>حالة الدفع</label><select id="poPaymentStatus" onchange="onPoPaymentStatusChange_()"><option>مدفوع بالكامل</option><option>مدفوع جزئيًا</option><option>متأخر/غير مدفوع</option></select></div>' +
          '<div class="field" id="poAmountPaidWrap" style="display:none;"><label>المبلغ المدفوع دلوقتي</label><input type="number" id="poAmountPaid" value="0"></div>' +
        '</div>' +
        '<div class="field" id="poTreasuryWrap"><label>هيتخصم من حساب</label><select id="poTreasuryAccount"><option value="">جاري التحميل...</option></select></div>' +
        '<div id="poOwedWrap" style="display:none;">' +
          '<div class="field"><label>المبلغ اللي لسه مديون بيه فعلاً للمورد ده (لو مش مديونة خالص، سيبيه صفر)</label><input type="number" id="poOwedAmount" value="0"></div>' +
          '<div class="hint">الباقي هيتحسب إنه متغطي من رأس مالك الحالي — والخزنة مش هتتأثر خالص في الحالتين</div>' +
        '</div>' +
        '<div id="poReturnWrap" style="display:none;">' +
          '<div class="field"><label>الفلوس هترجع إزاي</label><select id="poReturnSettlement" onchange="onPoReturnSettlementChange_()"><option value="نقدي">نقدي — هرجعلي فلوس دلوقتي</option><option value="خصم">خصم — هينقص من اللي أنا مديون بيه للمورد</option></select></div>' +
          '<div class="hint">قيمة المرتجع بتتحسب تلقائيًا بمتوسط سعر الشراء الفعلي لكل صنف (FIFO) — مش بسعر البيع</div>' +
        '</div>' +
      '</div>' +
      '<button id="poSubmitBtn" class="btn success block" style="margin-top:16px; font-size:15px; padding:16px;" onclick="submitPurchaseOrder_()">✅ تسجيل أوردر الشراء</button>';

    renderPoCart_();
    poSearch_('');
    getTreasuryAccountsCached_().then(function (accounts) {
      var __ht = document.getElementById('poTreasuryAccount'); if (__ht) __ht.innerHTML = treasuryAccountOptionsHtml_(accounts);
      refreshSelect_('poTreasuryAccount');
    }).catch(function (err) { showErrorToast_(err); });

  } else if (supplierPageTab === 'suppliers') {
    el.innerHTML =
      '<div class="card"><div class="card-heading">🏭 مورد جديد</div>' +
        '<div class="form-grid" style="margin-top:6px;">' +
          '<div class="field"><label>اسم المورد <span class="req">*</span></label><input type="text" id="supName"></div>' +
          '<div class="field"><label>رقم التواصل</label><input type="text" id="supContact"></div>' +
        '</div><button class="btn success block" style="margin-top:14px;" onclick="submitSupplier_(event)">➕ إضافة مورد</button></div>' +
      '<div class="card" style="margin-top:14px;"><div class="card-heading">📇 الموردون</div><div id="suppliersList" style="margin-top:10px;"></div></div>';
    loadSuppliersListUI_();

  } else {
    el.innerHTML = '<div class="card"><div class="card-heading">🧾 أوردرات الشراء</div><div id="poList" style="margin-top:10px;"></div></div>';
    loadPurchaseOrders_();
  }

  enhanceSelects_(el);
}

function onPoPaymentStatusChange_() {
  const status = document.getElementById('poPaymentStatus').value;
  var __ht = document.getElementById('poAmountPaidWrap'); if (__ht) __ht.style.display = status === 'مدفوع جزئيًا' ? '' : 'none';
  var __ht = document.getElementById('poTreasuryWrap'); if (__ht) __ht.style.display = status === 'متأخر/غير مدفوع' ? 'none' : '';
}

function openQuickAddSupplierModal_() {
  openModal('➕ مورد جديد بسرعة', '',
    '<div class="field"><label>اسم المورد</label><input type="text" id="quickSupName"></div>' +
    '<div class="field" style="margin-top:10px;"><label>رقم التواصل</label><input type="text" id="quickSupContact"></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="submitQuickAddSupplier_()">إضافة</button>');
}

async function submitQuickAddSupplier_() {
  const name = document.getElementById('quickSupName').value.trim();
  if (!name) { showToast_('اسم المورد مطلوب', 'error'); return; }
  try {
    await api.addSupplier({ username: state.user.username }, { name: name, contact: document.getElementById('quickSupContact').value });
    suppliersCache_ = null;
    closeModal();
    showToast_('تم إضافة المورد ✅', 'success');
    await renderSupplierTabContent_();
    const select = document.getElementById('poSupplierSelect');
    if (select) select.value = name;
  } catch (err) { showErrorToast_(err); }
}

async function submitSupplier_(evt) {
  const name = document.getElementById('supName').value;
  if (!name) { showToast_('اسم المورد مطلوب', 'error'); return; }
  const btn = evt.target; btn.disabled = true;
  try {
    await api.addSupplier({ username: state.user.username }, { name: name, contact: document.getElementById('supContact').value });
    suppliersCache_ = null;
    showToast_('تم إضافة المورد ✅', 'success');
    renderSupplierTabContent_();
  } catch (err) { btn.disabled = false; showErrorToast_(err); }
}

let supplierDueFilter = '';
let supplierSearchTerm_ = '';
let poOrdersCache_ = [];
let poSearchTerm_ = '';
let poStatusFilter_ = '';
let invListCache_ = [];

async function loadSuppliersListUI_() {
  try {
    const suppliers = await getSuppliersCached_();
    renderSuppliersList_(suppliers);
  } catch (err) { showErrorToast_(err); }
}

function dueStatusPillClass_(status) {
  if (status === 'مدفوع بالكامل') return 'success';
  if (status === 'مدفوع جزئيًا') return 'warning';
  if (status === 'غير مدفوع') return 'danger';
  return 'info';
}

function renderSuppliersList_(suppliers) {
  const el = document.getElementById('suppliersList');
  if (!el) return;
  const all = suppliers || [];
  const cur = (state.settings && state.settings.currency) || 'جنيه مصري';
  const byDue = supplierDueFilter ? all.filter(function (s) { return s.dueStatus === supplierDueFilter; }) : all;
  const q = (supplierSearchTerm_ || '').trim().toLowerCase();
  const rows = !q ? byDue : byDue.filter(function (s) {
    return (s.name || '').toLowerCase().includes(q) || (s.contact || '').toLowerCase().includes(q);
  });

  const dueOptions = [
    ['', 'الكل (' + fmtNum_(all.length) + ')'],
    ['غير مدفوع', 'عليّ فلوس'],
    ['مدفوع جزئيًا', 'مدفوع جزئيًا'],
    ['مدفوع بالكامل', 'مدفوع بالكامل'],
    ['لا مشتريات', 'لا مشتريات']
  ].map(function (o) {
    return '<option value="' + o[0] + '"' + (supplierDueFilter === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
  }).join('');

  const toolbar = '<div class="erp-toolbar">' +
    '<div class="field"><label>بحث</label><input type="text" id="supplierSearchInput" value="' + escapeHtml_(supplierSearchTerm_ || '') + '" oninput="supplierSearchChanged_(this.value)" placeholder="اسم المورد أو رقم التواصل..."></div>' +
    '<div class="field"><label>الاستحقاق</label><select id="supplierDueFilterSelect" onchange="applySupplierDueFilter_()">' + dueOptions + '</select></div>' +
    '<div class="spacer"></div><div class="hint">' + fmtNum_(rows.length) + ' من ' + fmtNum_(all.length) + ' مورد</div></div>';

  if (rows.length === 0) { el.innerHTML = toolbar + emptyRow_('🏭', 'لا يوجد موردين مطابقين للفلتر'); return; }

  let totRemaining = 0, owed = 0;
  rows.forEach(function (s) { const r = Number(s.totalRemaining || 0); totRemaining += r; if (r > 0) owed += 1; });

  let html = toolbar + '<div class="table-wrap"><table><thead><tr>' +
    '<th>المورد</th><th>رقم التواصل</th><th class="num">المتبقي</th><th>الحالة</th><th></th>' +
    '</tr></thead><tbody>';
  html += rows.map(function (s) {
    const rem = Number(s.totalRemaining || 0);
    return '<tr onclick="openSupplierDetailModal_(\'' + String(s.name || '').replace(/'/g, "\\'") + '\')">' +
      '<td><b>' + escapeHtml_(s.name) + '</b>' + (s.notes ? '<div style="font-size:11px; color:var(--text-faint); margin-top:2px;">' + escapeHtml_(s.notes) + '</div>' : '') + '</td>' +
      '<td>' + escapeHtml_(s.contact || '—') + '</td>' +
      '<td class="num">' + (rem > 0 ? formatMoney_(rem, cur) : '—') + '</td>' +
      '<td><span class="pill ' + dueStatusPillClass_(s.dueStatus) + '">' + s.dueStatus + '</span></td>' +
      '<td><button class="eye-btn" onclick="event.stopPropagation(); openSupplierDetailModal_(\'' + String(s.name || '').replace(/'/g, "\\'") + '\')">👁️</button></td>' +
      '</tr>';
  }).join('');
  html += '</tbody><tfoot><tr><td colspan="2">الإجمالي · ' + fmtNum_(rows.length) + ' مورد · ' + fmtNum_(owed) + ' عليهم فلوس</td>' +
    '<td class="num">' + formatMoney_(totRemaining, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
  el.innerHTML = html;
}

function supplierSearchChanged_(v) {
  supplierSearchTerm_ = v || '';
  getSuppliersCached_().then(renderSuppliersList_).catch(function (err) { showErrorToast_(err); });
}

function applySupplierDueFilter_() {
  supplierDueFilter = document.getElementById('supplierDueFilterSelect').value;
  getSuppliersCached_().then(renderSuppliersList_);
}

// ------------------------------------------------------------
// صفحة تفاصيل المورد — Modal بـ3 تابات (بيانات / المشتريات / كشف حساب)
// ------------------------------------------------------------
let supplierDetailTab = 'data';
let supplierDetailCache = null;
let supplierReturnsCache_ = null;
let selectedOrderNumber_ = null;
let selectedOrderItems_ = [];

async function openSupplierDetailModal_(supplierName) {
  try {
    supplierDetailCache = await api.getSupplierStatement(supplierName);
    supplierDetailTab = 'data';
    supplierReturnsCache_ = null;
    openModal('📇 ' + supplierName, '', buildSupplierDetailHtml_(), '<button class="btn secondary" onclick="closeModal()">إغلاق</button>', true);
  } catch (err) { showErrorToast_(err); }
}

async function openOrderPaymentsView_(orderNumber) {
  selectedOrderNumber_ = orderNumber;
  supplierDetailTab = 'orderPayments';
  selectedOrderItems_ = [];
  var __ht = document.getElementById('modalBody'); if (__ht) __ht.innerHTML = buildSupplierDetailHtml_();
  const order = supplierDetailCache.purchases.find(function (p) { return p.orderNumber === orderNumber; });
  if (order && order.orderId) {
    try {
      selectedOrderItems_ = await api.getPurchaseOrderItems(order.orderId);
      if (selectedOrderNumber_ === orderNumber) { var __ht2 = document.getElementById('modalBody'); if (__ht2) __ht2.innerHTML = buildSupplierDetailHtml_(); }
    } catch (err) { showErrorToast_(err); }
  }
}

function buildSupplierDetailHtml_() {
  const cur = state.settings.currency || 'جنيه';
  const s = supplierDetailCache;

  if (supplierDetailTab === 'orderPayments') {
    const order = s.purchases.find(function (p) { return p.orderNumber === selectedOrderNumber_; });
    const orderPayments = (s.payments || []).filter(function (p) { return p.orderNumber === selectedOrderNumber_; });
    let html = '<div class="hint" style="cursor:pointer; margin-bottom:10px;" onclick="switchSupplierTab_(\'purchases\')">→ رجوع لكل المشتريات</div>';
    html += '<div class="card-heading">📦 أوردر ' + selectedOrderNumber_ + '</div>';
    if (order) {
      const pill = order.paymentStatus === 'مدفوع بالكامل' ? 'success' : (order.paymentStatus === 'مدفوع جزئيًا' ? 'warning' : 'danger');
      html += '<div class="grid grid-3" style="margin-top:10px;">' +
        statCard_('💰', 'إجمالي الأوردر', formatMoney_(order.total, cur), '', false) +
        statCard_('✅', 'المدفوع منه', formatMoney_(order.amountPaid, cur), '', false) +
        '<div class="card stat-card"><div class="stat-icon">⚖️</div><div class="card-label">المتبقي</div>' +
          '<div class="card-value">' + formatMoney_(order.remaining, cur) + '</div>' +
          '<div class="card-sub"><span class="pill ' + pill + '">' + order.paymentStatus + '</span></div></div>' +
      '</div>';
      html += '<button class="btn secondary" style="margin-top:12px;" onclick="openReassignSupplierPrompt_(\'' + order.orderId + '\')">🔄 اتسجل على مورد غلط؟ غيّري المورد</button>';
    }
    html += '<div class="card-heading" style="margin-top:18px;">📦 الأصناف اللي اتشترت في الأوردر ده</div>';
    html += '<div class="table-wrap" style="margin-top:8px;"><table><thead><tr><th>الكود</th><th>الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>';
    if (selectedOrderItems_.length === 0) {
      html += '<tr><td colspan="5">' + emptyRow_('📦', 'جاري التحميل أو لا يوجد أصناف') + '</td></tr>';
    } else {
      html += selectedOrderItems_.map(function (i) {
        return '<tr><td><code>' + escapeHtml_(i.code) + '</code></td><td>' + escapeHtml_(i.label) + '</td><td>' + i.qty + '</td><td>' + formatMoney_(i.unitPrice, cur) + '</td><td><b>' + formatMoney_(i.qty * i.unitPrice, cur) + '</b></td></tr>';
      }).join('');
    }
    html += '</tbody></table></div>';
    html += '<div class="card-heading" style="margin-top:18px;">🧾 دفعات الأوردر ده بس (كل دفعة بتاريخها)</div>';
    html += '<div class="table-wrap" style="margin-top:8px;"><table><thead><tr><th>#</th><th>التاريخ</th><th>المبلغ المدفوع</th></tr></thead><tbody>';
    html += orderPayments.length === 0 ? '<tr><td colspan="3">' + emptyRow_('🧾', 'لا يوجد دفعات على الأوردر ده لسه') + '</td></tr>' :
      orderPayments.slice().reverse().map(function (p, i) {
        return '<tr><td>دفعة ' + (i + 1) + '</td><td>' + formatDateTime_(p.paidAt) + '</td><td><b class="money-positive">' + formatMoney_(p.amount, cur) + '</b></td></tr>';
      }).join('');
    html += '</tbody></table></div>';
    return html;
  }

  let html = '<div class="subtabs">' +
    '<div class="subtab' + (supplierDetailTab === 'data' ? ' active' : '') + '" onclick="switchSupplierTab_(\'data\')">📇 البيانات</div>' +
    '<div class="subtab' + (supplierDetailTab === 'purchases' ? ' active' : '') + '" onclick="switchSupplierTab_(\'purchases\')">📦 المشتريات</div>' +
    '<div class="subtab' + (supplierDetailTab === 'returns' ? ' active' : '') + '" onclick="switchSupplierTab_(\'returns\')">↩️ المرتجعات</div>' +
    '<div class="subtab' + (supplierDetailTab === 'statement' ? ' active' : '') + '" onclick="switchSupplierTab_(\'statement\')">🧾 كشف الحساب</div>' +
  '</div>';

  if (supplierDetailTab === 'data') {
    html += '<div class="form-grid">' +
      '<div class="field"><label>الاسم</label><input type="text" value="' + s.supplier.name + '" disabled></div>' +
      '<div class="field"><label>رقم التواصل</label><input type="text" value="' + (s.supplier.contact || '—') + '" disabled></div>' +
    '</div><div class="hint" style="margin-top:10px;">' + (s.supplier.notes || 'لا يوجد ملاحظات') + '</div>';
  } else if (supplierDetailTab === 'purchases') {
    html += '<div class="table-wrap"><table><thead><tr><th>رقم الأوردر</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>';
    html += s.purchases.length === 0 ? '<tr><td colspan="4">' + emptyRow_('📦', 'لا يوجد مشتريات بعد') + '</td></tr>' :
      s.purchases.map(function (p) {
        const pill = p.paymentStatus === 'مدفوع بالكامل' ? 'success' : (p.paymentStatus === 'مدفوع جزئيًا' ? 'warning' : 'danger');
        return '<tr style="cursor:pointer;" onclick=\'openOrderPaymentsView_(' + JSON.stringify(p.orderNumber) + ')\'><td>' + p.orderNumber + '</td><td>' + formatDate_(p.date) + '</td><td><b>' + formatMoney_(p.total, cur) + '</b></td><td><span class="pill ' + pill + '">' + p.paymentStatus + '</span></td></tr>';
      }).join('');
    html += '</tbody></table></div>';
  } else if (supplierDetailTab === 'returns') {
    const returns = supplierReturnsCache_ || [];
    html += '<div class="table-wrap"><table><thead><tr><th>التاريخ</th><th>الأصناف</th><th>القيمة</th><th>طريقة الاسترداد</th></tr></thead><tbody>';
    html += returns.length === 0 ? '<tr><td colspan="4">' + emptyRow_('↩️', 'لا يوجد مرتجعات بعد') + '</td></tr>' :
      returns.map(function (r) {
        const itemsSummary = (r.items || []).map(function (i) { return escapeHtml_(i.label) + ' × ' + i.qty; }).join('، ');
        return '<tr><td>' + formatDateTime_(r.createdAt) + '</td><td style="font-size:12px;">' + itemsSummary + '</td><td><b>' + formatMoney_(r.returnTotal, cur) + '</b></td><td><span class="pill ' + (r.settlement === 'نقدي' ? 'success' : 'warning') + '">' + r.settlement + '</span></td></tr>';
      }).join('');
    html += '</tbody></table></div>';
  } else {
    const balance = s.totalRemaining;
    html += '<div class="grid grid-3">' +
      statCard_('💰', 'إجمالي المشتريات', formatMoney_(s.totalPurchases, cur), '', false) +
      statCard_('✅', 'إجمالي المدفوع', formatMoney_(s.totalPaid, cur), '', false) +
      '<div class="card stat-card"><div class="stat-icon">⚖️</div><div class="card-label">الرصيد (متبقي له)</div>' +
        '<div class="card-value ' + (balance > 0 ? 'money-negative' : 'money-positive') + '">' + formatMoney_(balance, cur) + '</div>' +
        '<div class="card-sub">' + (balance > 0 ? 'مستحق للمورد (دائن)' : 'لا يوجد مستحقات') + '</div></div>' +
    '</div>';
    html += '<div class="card-heading" style="margin-top:18px;">🧾 سجل الدفعات (كل دفعة على حدة)</div>';
    const payments = s.payments || [];
    html += '<div class="table-wrap" style="margin-top:8px;"><table><thead><tr><th>التاريخ</th><th>رقم الأوردر</th><th>المبلغ المدفوع</th></tr></thead><tbody>';
    html += payments.length === 0 ? '<tr><td colspan="3">' + emptyRow_('🧾', 'لا يوجد دفعات مسجلة بعد') + '</td></tr>' :
      payments.map(function (p) {
        return '<tr><td>' + formatDateTime_(p.paidAt) + '</td><td>' + p.orderNumber + '</td><td><b class="money-positive">' + formatMoney_(p.amount, cur) + '</b></td></tr>';
      }).join('');
    html += '</tbody></table></div>';
  }
  return html;
}

async function switchSupplierTab_(tab) {
  supplierDetailTab = tab;
  var __ht = document.getElementById('modalBody'); if (__ht) __ht.innerHTML = buildSupplierDetailHtml_();
  if (tab === 'returns' && supplierReturnsCache_ === null) {
    try {
      supplierReturnsCache_ = await api.getSupplierReturns(supplierDetailCache.supplier.name);
      if (supplierDetailTab === 'returns') { var __ht2 = document.getElementById('modalBody'); if (__ht2) __ht2.innerHTML = buildSupplierDetailHtml_(); }
    } catch (err) { showErrorToast_(err); }
  }
}

let poTilesCache_ = []; let poTilesShown_ = 0;
const PRODUCT_TILES_PAGE_SIZE = 5;

function productTileHtml_(p, v, onClickFn) {
  const label = variantLabel_(p.name, v.color, v.size).replace(/'/g, '');
  const salePrice = v.specialPrice != null ? v.specialPrice : p.basePrice;
  const icon = (state.settings && state.settings.productIcon) || '📦';
  return '<div class="product-tile" onclick="' + onClickFn + '(\'' + escapeHtml_(v.code) + '\', \'' + escapeHtml_(label) + '\', ' + v.cost + ', ' + salePrice + ')">' +
    '<div class="product-thumb">' + icon + '</div><div class="product-tile-info"><div class="product-tile-name">' + escapeHtml_(p.name) + '</div>' +
    '<div class="product-tile-meta">' + escapeHtml_(v.color) + ' · ' + escapeHtml_(v.size) + '</div></div>' +
    '<b style="text-align:left; line-height:1.6;">شراء: ' + v.cost + '<br>بيع: ' + salePrice + '</b></div>';
}

function renderPoTilesPage_() {
  const html = poTilesCache_.map(function (t) { return productTileHtml_(t.p, t.v, 'addToPoCart_'); }).join('');
  var __ht = document.getElementById('poSearchResults');
  if (__ht) __ht.innerHTML = '<div style="max-height:620px; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch;">' + html + '</div>';
}

async function poSearch_(query) {
  try {
    const results = await api.searchProducts(query, query ? 30 : 60);
    poTilesCache_ = [];
    results.forEach(function (p) { p.variants.forEach(function (v) { poTilesCache_.push({ p: p, v: v }); }); });
    poTilesShown_ = Math.min(PRODUCT_TILES_PAGE_SIZE, poTilesCache_.length);

    if (results.length === 0) {
      let html;
      if (query) {
        const safeQuery = query.replace(/'/g, "\\'");
        html = '<div class="callout-notfound" id="poNotFoundPrompt">' +
          '⚠️ المنتج "' + query + '" غير موجود في المخزون — ' +
          '<span style="color:var(--accent); font-weight:800; cursor:pointer; text-decoration:underline;" onclick="openPoQuickAddForm_(\'' + safeQuery + '\')">تريدين إضافته؟</span>' +
          '</div><div id="poQuickAddInline"></div>';
      } else {
        html = emptyRow_('📦', 'لا يوجد منتجات في المخزون بعد — دوري باسم منتج جديد وهقولك تضيفيه ازاي');
      }
      var __ht = document.getElementById('poSearchResults'); if (__ht) __ht.innerHTML = html;
      return;
    }
    renderPoTilesPage_();
  } catch (err) { showErrorToast_(err); }
}

// ------------------------------------------------------------
// إضافة منتج جديد Inline من داخل شاشة أمر الشراء (بدون مغادرتها)
// بتسمح باختيار الفئة الرئيسية/الفرعية الحقيقية + الكمية المشتراة
// ------------------------------------------------------------
let poTreeCache = null;

async function openPoQuickAddForm_(prefillName) {
  try {
    poTreeCache = await api.getProductTree();
  } catch (err) { showErrorToast_(err); return; }
  if (!poTreeCache.mainCategories.length) {
    var __ht = document.getElementById('poQuickAddInline'); if (__ht) __ht.innerHTML = '<div class="hint" style="color:var(--danger);">لازم تضيفي فئة رئيسية وفرعية الأول من صفحة المخزون</div>';
    return;
  }
  renderPoQuickAddForm_(prefillName);
}

function renderPoQuickAddForm_(prefillName) {
  const initialMainCat = (lastUsedMainCat_ && poTreeCache.mainCategories.some(function (m) { return m.code === lastUsedMainCat_; }))
    ? lastUsedMainCat_ : poTreeCache.mainCategories[0].code;
  const mainOpts = poTreeCache.mainCategories.map(function (m) { return '<option value="' + m.code + '"' + (m.code === initialMainCat ? ' selected' : '') + '>' + m.name + '</option>'; }).join('');
  document.getElementById('poQuickAddInline').innerHTML =
    '<div class="card" style="background:var(--surface-2); margin-top:10px; padding:14px;">' +
      '<div class="inline-add-row"><div class="field"><label>الفئة الرئيسية</label>' +
      '<select id="poQuickMainCat" onchange="onPoQuickMainCatChange_()">' + mainOpts + '</select></div>' +
      '<button class="inline-add-btn" onclick="openPoQuickAddCategoryPrompt_(false)">+ فئة</button></div>' +
      '<div class="inline-add-row" style="margin-top:10px;"><div class="field"><label>الفئة الفرعية</label>' +
      '<select id="poQuickSubCat">' + poSubCategoryOptions_(initialMainCat, lastUsedSubCat_) + '</select></div>' +
      '<button class="inline-add-btn" onclick="openPoQuickAddCategoryPrompt_(true)">+ فئة فرعية</button></div>' +
      '<div class="form-grid" style="margin-top:12px;">' +
        '<div class="field"><label>اسم المنتج</label><input type="text" id="poQuickName" value="' + (prefillName || '').replace(/"/g, '') + '"></div>' +
        '<div class="field"><label>سعر الشراء (التكلفة)</label><input type="number" id="poQuickPrice" placeholder="0"></div>' +
      '</div>' +
      '<div class="form-grid">' +
        '<div class="field"><label>سعر البيع</label><input type="number" id="poQuickSalePrice" placeholder="0"></div>' +
        '<div class="field"><label>الكمية المشتراة</label><input type="number" id="poQuickQty" value="1"></div>' +
      '</div>' +
      '<div class="field"><label>الكود (اختياري)</label><input type="text" id="poQuickCode" placeholder="تلقائي"></div>' +
      '<button class="btn success block" style="margin-top:10px;" onclick="submitPoQuickAdd_()">✅ إضافة المنتج للمخزون وللأوردر</button>' +
    '</div>';
  enhanceSelects_(document.getElementById('poQuickAddInline'));
}

function poSubCategoryOptions_(parentCode, selected) {
  const subs = poTreeCache.subCategories.filter(function (s) { return s.parent === parentCode; });
  if (!subs.length) return '<option value="">لا يوجد فئات فرعية — أضيفي واحدة</option>';
  return subs.map(function (s) { return '<option value="' + s.code + '"' + (s.code === selected ? ' selected' : '') + '>' + s.name + '</option>'; }).join('');
}

function onPoQuickMainCatChange_() {
  lastUsedMainCat_ = document.getElementById('poQuickMainCat').value;
  var __ht = document.getElementById('poQuickSubCat'); if (__ht) __ht.innerHTML = poSubCategoryOptions_(lastUsedMainCat_);
  refreshSelect_('poQuickSubCat');
}

function openPoQuickAddCategoryPrompt_(isSub) {
  const parentCode = isSub ? document.getElementById('poQuickMainCat').value : '';
  openModal(isSub ? 'فئة فرعية جديدة' : 'فئة رئيسية جديدة', '',
    '<div class="field"><label>الاسم</label><input type="text" id="poQuickNewCatName"></div>',
    '<button class="btn secondary" onclick="submitPoQuickAddCategoryCancel_()">إلغاء</button><button class="btn success" onclick="submitPoQuickAddCategory_(' + isSub + ', \'' + parentCode + '\')">إضافة</button>');
}

function submitPoQuickAddCategoryCancel_() {
  closeModal();
  renderPoQuickAddForm_(document.getElementById('poQuickName') ? document.getElementById('poQuickName').value : '');
}

async function submitPoQuickAddCategory_(isSub, parentCode) {
  const name = document.getElementById('poQuickNewCatName').value.trim();
  if (!name) { showToast_('اكتب اسم الفئة', 'error'); return; }
  try {
    await api.createCategory({ username: state.user.username }, { name: name, type: isSub ? 'فرعية' : 'رئيسية', parentCode: isSub ? parentCode : null });
    poTreeCache = await api.getProductTree();
    const prevName = document.getElementById('poQuickName') ? document.getElementById('poQuickName').value : '';
    closeModal();
    renderPoQuickAddForm_(prevName);
    showToast_('تمت إضافة الفئة ✅', 'success');
  } catch (err) { showErrorToast_(err); }
}

async function submitPoQuickAdd_() {
  const name = document.getElementById('poQuickName').value.trim();
  const price = Number(document.getElementById('poQuickPrice').value);
  const salePrice = Number(document.getElementById('poQuickSalePrice').value) || price;
  const qty = Number(document.getElementById('poQuickQty').value) || 1;
  const manualCode = document.getElementById('poQuickCode').value.trim();
  if (manualCode && !/^[0-9]{6}$/.test(manualCode)) { showToast_('الكود لازم يكون ٦ أرقام من غير حروف أو شرطات (مثال: 110001)', 'error'); return; }
  const subCategory = document.getElementById('poQuickSubCat').value;
  if (!subCategory) { showToast_('اختاري فئة فرعية', 'error'); return; }
  if (!name || !price) { showToast_('الاسم وسعر الشراء مطلوبين', 'error'); return; }

  try {
    const res = await api.addProductWithVariants({ username: state.user.username }, {
      name: name, subCategory: subCategory, basePrice: salePrice,
      variants: [{ color: '', size: '', quantity: 0, cost: price, specialPrice: salePrice, lowStockThreshold: (state.settings && state.settings.lowStockThresholdDefault) || 5 }], manualCode: manualCode || null
    });
    lastUsedMainCat_ = document.getElementById('poQuickMainCat').value;
    lastUsedSubCat_ = subCategory;
    showToast_('تمت إضافة "' + name + '" للمخزون ✅ الكود: ' + res.variantCodes[0], 'success');
    addToPoCart_(res.variantCodes[0], name, price, salePrice, qty);
    var __ht = document.getElementById('poSearchInput'); if (__ht) __ht.value = '';
    poSearch_('');
  } catch (err) { showErrorToast_(err); }
}

function addToPoCart_(variantCode, label, cost, salePrice, qty) {
  const existing = poCart.find(function (i) { return i.variantCode === variantCode; });
  if (existing) existing.qty += (qty || 1);
  else poCart.push({ variantCode: variantCode, label: label, price: cost, salePrice: salePrice || 0, qty: qty || 1 });
  renderPoCart_();
}

function renderPoCart_() {
  persistPoCart_();
  const el = document.getElementById('poCartList');
  if (poCart.length === 0) { el.innerHTML = emptyRow_('📦', 'لسه محددتش أصناف'); return; }
  const returnToggle = document.getElementById('poIsSupplierReturn');
  const isReturn = !!(returnToggle && returnToggle.checked);
  let total = 0;
  el.innerHTML = poCart.map(function (i, idx) {
    total += i.price * i.qty;
    const pricingHtml = isReturn
      ? '<span style="color:var(--text-dim);">💡 التكلفة بتتحسب تلقائيًا بمتوسط سعر الشراء الفعلي</span>'
      : '<span>شراء <input type="number" value="' + i.price + '" style="width:65px; padding:5px;" onchange="updatePoItemPrice_(' + idx + ', this.value)"></span>' +
        '<span>بيع <input type="number" value="' + i.salePrice + '" style="width:65px; padding:5px;" onchange="updatePoItemSalePrice_(' + idx + ', this.value)"></span>';
    return '<div class="list-item" style="display:block; padding:12px 4px;"><div class="card-row"><b>' + i.label + '</b>' +
      '<span class="del-x" onclick="removeFromPoCart_(' + idx + ')" style="cursor:pointer;">✕</span></div>' +
      '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px; font-size:12.5px; align-items:center;">' +
      pricingHtml +
      '<span>كمية <input type="number" value="' + i.qty + '" style="width:50px; padding:5px;" onchange="updatePoItemQty_(' + idx + ', this.value)"></span>' +
      '</div></div>';
  }).join('') + '<div class="list-item" style="font-weight:900;"><b>الإجمالي (شراء)</b><b>' + total + '</b></div>';
}
function updatePoItemPrice_(idx, val) { poCart[idx].price = Number(val); renderPoCart_(); }
function updatePoItemSalePrice_(idx, val) { poCart[idx].salePrice = Number(val); renderPoCart_(); }
function updatePoItemQty_(idx, val) { poCart[idx].qty = Number(val); renderPoCart_(); }
function removeFromPoCart_(idx) { poCart.splice(idx, 1); renderPoCart_(); }

function onPoOpeningBalanceToggle_() {
  const isOpening = document.getElementById('poIsOpeningBalance').checked;
  document.getElementById('poNormalPaymentWrap').style.display = isOpening ? 'none' : '';
  document.getElementById('poTreasuryWrap').style.display = isOpening ? 'none' : '';
  document.getElementById('poOwedWrap').style.display = isOpening ? '' : 'none';
  if (isOpening) {
    document.getElementById('poIsSupplierReturn').checked = false;
    document.getElementById('poReturnToggleCard').style.display = 'none';
    document.getElementById('poReturnWrap').style.display = 'none';
  } else {
    document.getElementById('poReturnToggleCard').style.display = '';
  }
}

function onPoReturnToggle_() {
  const isReturn = document.getElementById('poIsSupplierReturn').checked;
  document.getElementById('poNormalPaymentWrap').style.display = isReturn ? 'none' : '';
  document.getElementById('poReturnWrap').style.display = isReturn ? '' : 'none';
  document.getElementById('poOpeningBalanceToggleCard').style.display = isReturn ? 'none' : '';
  const btn = document.getElementById('poSubmitBtn');
  if (isReturn) {
    document.getElementById('poIsOpeningBalance').checked = false;
    document.getElementById('poOwedWrap').style.display = 'none';
    onPoReturnSettlementChange_();
    btn.textContent = '↩️ تسجيل المرتجع';
  } else {
    document.getElementById('poTreasuryWrap').style.display = '';
    btn.textContent = '✅ تسجيل أوردر الشراء';
  }
  renderPoCart_();
}

function onPoReturnSettlementChange_() {
  const isCash = document.getElementById('poReturnSettlement').value === 'نقدي';
  document.getElementById('poTreasuryWrap').style.display = isCash ? '' : 'none';
}

async function submitPurchaseOrder_() {
  if (poCart.length === 0) { showToast_('لازم تضيف صنف واحد على الأقل', 'error'); return; }
  const supplierEl = document.getElementById('poSupplierSelect');
  if (!supplierEl || !supplierEl.value) { showToast_('لازم تضيفي مورد وتختاريه الأول', 'error'); return; }
  const isOpening = document.getElementById('poIsOpeningBalance').checked;
  const isReturn = document.getElementById('poIsSupplierReturn').checked;
  const items = poCart.map(function (i) { return { variantCode: i.variantCode, qty: i.qty, price: i.price, salePrice: i.salePrice || null }; });
  try {
    let res;
    if (isReturn) {
      const settlement = document.getElementById('poReturnSettlement').value;
      const returnItems = poCart.map(function (i) { return { variantCode: i.variantCode, qty: i.qty }; });
      res = await api.recordStandaloneSupplierReturn({ username: state.user.username }, {
        supplierName: supplierEl.value, items: returnItems, settlement: settlement,
        treasuryAccountId: document.getElementById('poTreasuryAccount').value || null
      });
      let msg = 'تم تسجيل المرتجع ✅ بقيمة ' + res.return_total;
      poCart = []; showToast_(msg, 'success'); renderSuppliersPage();
      return;
    }
    if (isOpening) {
      res = await api.addOpeningInventory({ username: state.user.username }, {
        supplierName: supplierEl.value, items: items, owedAmount: Number(document.getElementById('poOwedAmount').value) || 0
      });
    } else {
      const payload = {
        supplierName: supplierEl.value, items: items,
        paymentStatus: document.getElementById('poPaymentStatus').value, amountPaid: Number(document.getElementById('poAmountPaid').value) || 0,
        treasuryAccountId: document.getElementById('poTreasuryAccount').value || null
      };
      res = await api.createPurchaseOrder({ username: state.user.username }, payload);
    }
    poCart = []; showToast_('تم تسجيل أوردر الشراء ✅ الإجمالي: ' + res.total, 'success'); renderSuppliersPage();
  } catch (err) { api.logRefused('post_purchase_order', Object.assign({ error: String((err && err.message) || err) }, { supplier: (supplierEl && supplierEl.value) || null, items: poCart.length })); showErrorToast_(err); }
}

async function loadPurchaseOrders_() {
  try {
    const orders = await api.listPurchaseOrders();
    poOrdersCache_ = orders || [];
    renderPurchaseOrdersTable_();
  } catch (err) { showErrorToast_(err); }
}

function renderPurchaseOrdersTable_() {
  const el = document.getElementById('poList');
  if (!el) return;
  const all = poOrdersCache_ || [];
  const cur = state.settings.currency || 'جنيه';
  const byStatus = poStatusFilter_ ? all.filter(function (o) { return o.paymentStatus === poStatusFilter_; }) : all;
  const q = (poSearchTerm_ || '').trim().toLowerCase();
  const rows = !q ? byStatus : byStatus.filter(function (o) {
    return String(o.orderNumber || '').toLowerCase().includes(q) || String(o.supplierName || '').toLowerCase().includes(q);
  });

  const statusOptions = ['', 'مدفوع بالكامل', 'مدفوع جزئيًا', 'متأخر/غير مدفوع'].map(function (v) {
    return '<option value="' + v + '"' + (poStatusFilter_ === v ? ' selected' : '') + '>' + (v || 'كل الحالات') + '</option>';
  }).join('');

  const toolbar = '<div class="erp-toolbar">' +
    '<div class="field"><label>بحث</label><input type="text" id="poSearchFilter" value="' + escapeHtml_(poSearchTerm_ || '') + '" oninput="poFilterChanged_()" placeholder="رقم الأوردر أو اسم المورد..."></div>' +
    '<div class="field"><label>حالة الدفع</label><select id="poStatusFilter" onchange="poFilterChanged_()">' + statusOptions + '</select></div>' +
    '<div class="spacer"></div><div class="hint">' + fmtNum_(rows.length) + ' من ' + fmtNum_(all.length) + ' أوردر</div></div>';

  if (rows.length === 0) { el.innerHTML = toolbar + emptyRow_('📭', 'لا يوجد أوردرات شراء بعد'); return; }

  let tot = 0, paid = 0, rem = 0;
  rows.forEach(function (o) { tot += Number(o.total || 0); paid += Number(o.amountPaid || 0); rem += Number(o.remaining || 0); });

  let html = toolbar + '<div class="table-wrap"><table><thead><tr>' +
    '<th>رقم الأوردر</th><th>المورد</th><th class="num">التاريخ</th><th class="num">الإجمالي</th><th class="num">المتبقي</th><th>الحالة</th><th></th>' +
    '</tr></thead><tbody>';
  html += rows.map(function (o) {
    const pill = o.paymentStatus === 'مدفوع بالكامل' ? 'success' : (o.paymentStatus === 'مدفوع جزئيًا' ? 'warning' : 'danger');
    const safeSup = String(o.supplierName || '').replace(/'/g, '');
    return '<tr>' +
      '<td><b>' + escapeHtml_(o.orderNumber) + '</b></td>' +
      '<td>' + escapeHtml_(o.supplierName) + '</td>' +
      '<td class="num">' + formatDate_(o.date) + '</td>' +
      '<td class="num">' + formatMoney_(o.total, cur) + '</td>' +
      '<td class="num">' + (Number(o.remaining) > 0 ? formatMoney_(o.remaining, cur) : '—') + '</td>' +
      '<td><span class="pill ' + pill + '">' + o.paymentStatus + '</span></td>' +
      '<td style="white-space:nowrap;">' +
        (Number(o.remaining) > 0 ? '<button class="eye-btn" title="دفعة" onclick="openPaySupplierModal_(\'' + o.orderId + '\', ' + Number(o.remaining) + ')">💳</button> ' : '') +
        '<button class="eye-btn" title="مرتجع" onclick="openSupplierReturnModal_(\'' + o.orderId + '\', \'' + safeSup + '\', \'' + o.orderNumber + '\')">↩️</button> ' +
        '<button class="eye-btn" title="مرفقات" onclick="openAttachmentsModal_(\'purchase_order\', \'' + o.orderId + '\', \'' + safeSup + '\')">📎</button>' +
      '</td></tr>';
  }).join('');
  html += '</tbody><tfoot><tr><td colspan="3">الإجمالي · ' + fmtNum_(rows.length) + ' أوردر</td>' +
    '<td class="num">' + formatMoney_(tot, cur) + '</td>' +
    '<td class="num">' + formatMoney_(rem, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
  el.innerHTML = html;
}

function poFilterChanged_() {
  const s = document.getElementById('poSearchFilter');
  const st = document.getElementById('poStatusFilter');
  poSearchTerm_ = s ? s.value : '';
  poStatusFilter_ = st ? st.value : '';
  renderPurchaseOrdersTable_();
}

async function openPaySupplierModal_(orderId, remaining) {
  const accounts = await getTreasuryAccountsCached_().catch(function () { return []; });
  openModal('دفع دفعة للمورد', 'المتبقي: ' + remaining,
    '<div class="field"><label>المبلغ المدفوع</label><input type="number" id="modalSupplierPayAmount" value="' + remaining + '"></div>' +
    '<div class="field"><label>هيتخصم من حساب</label><select id="modalSupplierTreasuryAccount">' + treasuryAccountOptionsHtml_(accounts) + '</select></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn" onclick="confirmPaySupplier_(\'' + orderId + '\')">تأكيد الدفع</button>');
}

async function confirmPaySupplier_(orderId) {
  const amount = Number(document.getElementById('modalSupplierPayAmount').value);
  const treasuryAccountId = document.getElementById('modalSupplierTreasuryAccount').value || null;
  if (!amount) { showToast_('اكتب مبلغ صحيح', 'error'); return; }
  try {
    await api.paySupplierInstallment({ username: state.user.username }, orderId, amount, treasuryAccountId);
    closeModal(); showToast_('تم تسجيل الدفعة ✅', 'success'); loadPurchaseOrders_();
  } catch (err) { showErrorToast_(err); }
}

// ------------------------------------------------------------
// مرتجع بضاعة لمورد من أوردر شراء محدد
// ------------------------------------------------------------
let poReturnItems = [];
let poReturnOrderId = '';
let poReturnRefreshFn = null;

async function openSupplierReturnModal_(orderId, supplierName, orderNumber) {
  let items = [];
  try { items = await api.getPurchaseOrderItems(orderId); } catch (err) { showErrorToast_(err); return; }
  const openItems = (items || []).filter(function (it) { return Number(it.remaining) > 0; });
  if (openItems.length === 0) { showToast_('كل أصناف أوردر الشراء ده اترجعت بالفعل', 'error'); return; }
  poReturnItems = openItems;
  poReturnOrderId = orderId;
  poReturnRefreshFn = loadPurchaseOrders_;
  const accounts = await getTreasuryAccountsCached_().catch(function () { return []; });
  const cur = (state.settings && state.settings.currency) || 'جنيه';

  const body = '<div class="hint" style="margin-bottom:10px;">حددي الكمية اللي هترجع للمورد من كل صنف — سيبي 0 لأي صنف مش راجع. القيمة الفعلية بتتحسب بتكلفة دفعات الشراء.</div>' +
    '<div>' + openItems.map(function (it, idx) {
      return '<div class="card" style="background:var(--surface-2); padding:10px; margin-bottom:8px;">' +
        '<div class="card-row"><b>' + escapeHtml_(it.code) + '</b><span class="hint">اتشترى: ' + fmtNum_(it.qty) + ' · اترجع قبل كده: ' + fmtNum_(it.returnedQty) + '</span></div>' +
        '<div class="card-row" style="margin-top:4px;"><span class="hint">المتبقي القابل للإرجاع: <b>' + fmtNum_(it.remaining) + '</b></span></div>' +
        '<div class="card-row" style="margin-top:2px;"><span class="hint">سعر الشراء: ' + formatMoney_(it.unitPrice, cur) + '</span></div>' +
        '<div class="field" style="margin-top:8px; margin-bottom:0;"><label>الكمية المرتجعة</label>' +
        '<input type="number" id="poRetQty_' + idx + '" value="0" min="0" max="' + it.remaining + '" oninput="updatePoReturnPreview_()"></div></div>';
    }).join('') + '</div>' +
    '<div class="card" style="background:var(--surface-2); padding:10px;"><div class="card-row"><b>قيمة المرتجع التقديرية</b><b id="poReturnPreviewTotal">' + formatMoney_(0, cur) + '</b></div></div>' +
    '<div class="field"><label>الخزنة اللي هتستلم الكاش (لو في جزء مسترد)</label><select id="poReturnTreasury">' + treasuryAccountOptionsHtml_(accounts) + '</select></div>';

  openModal('↩️ مرتجع مورد — ' + (orderNumber || supplierName || ''), '', body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="submitSupplierReturn_()">✅ تسجيل المرتجع</button>');
  updatePoReturnPreview_();
}

function updatePoReturnPreview_() {
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  let total = 0;
  poReturnItems.forEach(function (it, idx) {
    const input = document.getElementById('poRetQty_' + idx);
    if (!input) return;
    const qty = Math.min(Math.max(Number(input.value) || 0, 0), Number(it.remaining || 0));
    total += qty * Number(it.unitPrice || 0);
  });
  const el = document.getElementById('poReturnPreviewTotal');
  if (el) el.textContent = formatMoney_(total, cur);
}

async function submitSupplierReturn_() {
  const treasuryAccountId = document.getElementById('poReturnTreasury').value || null;
  const items = [];
  poReturnItems.forEach(function (it, idx) {
    const input = document.getElementById('poRetQty_' + idx);
    if (!input) return;
    const rem = Number(it.remaining || 0);
    const qty = Math.min(Math.max(Number(input.value) || 0, 0), rem);
    if (qty > 0) items.push({ variantCode: it.code, qty: qty });
  });
  if (items.length === 0) { showToast_('حددي كمية مرتجعة لصنف واحد على الأقل', 'error'); return; }
  closeModal();
  try {
    const res = await api.recordSupplierReturn({ username: state.user.username }, poReturnOrderId, items, treasuryAccountId, '');
    const cur = (state.settings && state.settings.currency) || 'جنيه';
    const parts = [];
    if (res.reducedPayable > 0) parts.push('خصم من المستحق ' + formatMoney_(res.reducedPayable, cur));
    if (res.cashRefund > 0) parts.push('استرداد كاش ' + formatMoney_(res.cashRefund, cur));
    showToast_('تم تسجيل المرتجع ✅ ' + parts.join(' · '), 'success');
    if (poReturnRefreshFn) poReturnRefreshFn();
  } catch (err) { api.logRefused('post_supplier_return', Object.assign({ error: String((err && err.message) || err) }, { items: items.length, treasuryAccountId: treasuryAccountId })); showErrorToast_(err); }
}

// ------------------------------------------------------------
// مرتجع مورد (هيتضاف في شاشة "أوردر شراء جديد" كخيار مباشر)
// ------------------------------------------------------------
// ============================================================
// الأوردرات والعملاء + الفواتير
// ============================================================
async function renderOrdersPage() {
  setContent_(
    '<div class="card"><div class="card-heading">📮 سجل الطلبات (أونلاين)</div>' +
      '<div class="inline-add-row" style="margin-bottom:12px;"><div class="field" style="max-width:240px;"><label>الحالة</label>' +
      '<select id="ordersStatusFilter" onchange="loadOrders_()"><option value="">كل الحالات</option>' +
      '<option value="pending">pending</option><option value="confirmed">confirmed</option><option value="shipped">shipped</option>' +
      '<option value="delivered">delivered</option><option value="cancelled">cancelled</option></select></div></div>' +
      '<div id="ordersList"></div></div>' +
    '<div class="grid grid-2" style="margin-top:14px;">' +
      '<div class="card"><div class="card-heading">🔍 بحث عميل برقم التليفون</div>' +
        '<div class="inline-add-row"><div class="field"><input type="text" id="customerPhoneSearch" placeholder="01xxxxxxxxx"></div>' +
        '<button class="btn secondary" onclick="searchCustomerHistory_()">بحث</button></div>' +
        '<div id="customerHistoryResult" style="margin-top:14px;"></div></div>' +
      '<div class="card"><div class="card-heading">👥 كل العملاء</div><div id="customersList" style="margin-top:10px;"></div></div></div>'
  );
  loadOrders_(); loadCustomers_();
}

async function loadOrders_() {
  const status = document.getElementById('ordersStatusFilter').value;
  try {
    const orders = await api.listOrders(status ? { status: status } : {});
    const cur = state.settings.currency || 'جنيه';
    var __ht = document.getElementById('ordersList');
    if (!__ht) return;
    if (orders.length === 0) { __ht.innerHTML = emptyRow_('📭', 'لا يوجد أوردرات'); return; }
    let tot = 0;
    orders.forEach(function (o) { tot += Number(o.total || 0); });
    let html = '<div class="table-wrap"><table><thead><tr>' +
      '<th>الأوردر</th><th>العميل</th><th class="num">الإجمالي</th><th>الحالة</th><th>تأكيد</th>' +
      '</tr></thead><tbody>';
    html += orders.map(function (o) {
      return '<tr>' +
        '<td><b>' + escapeHtml_(o.orderId) + '</b></td>' +
        '<td>' + escapeHtml_(o.customerName || 'بدون اسم') + '</td>' +
        '<td class="num">' + formatMoney_(o.total, cur) + '</td>' +
        '<td><span class="pill info">' + escapeHtml_(o.status) + '</span></td>' +
        '<td>' + (!o.confirmed && o.status === 'pending' ? '<button class="btn sm" onclick="confirmOrderUI_(\'' + o.orderId + '\')">✅ تأكيد</button>' : '—') + '</td>' +
        '</tr>';
    }).join('');
    html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(orders.length) + ' أوردر</td><td></td>' +
      '<td class="num">' + formatMoney_(tot, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
    __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function confirmOrderUI_(orderId) {
  try { await api.confirmOrder({ username: state.user.username }, orderId); showToast_('تم تأكيد الأوردر ✅', 'success'); loadOrders_(); }
  catch (err) { showErrorToast_(err); }
}

async function loadCustomers_() {
  try {
    const customers = await api.listCustomers();
    const cur = state.settings.currency || 'جنيه';
    var __ht = document.getElementById('customersList');
    if (!__ht) return;
    if (customers.length === 0) { __ht.innerHTML = emptyRow_('👤', 'لا يوجد عملاء بعد'); return; }
    let totOrders = 0, totSpend = 0;
    customers.forEach(function (c) { totOrders += Number(c.orderCount || 0); totSpend += Number(c.totalPurchases || 0); });
    let html = '<div class="table-wrap"><table><thead><tr>' +
      '<th>العميل</th><th>التليفون</th><th class="num">عدد الطلبات</th><th class="num">إجمالي المشتريات</th>' +
      '</tr></thead><tbody>';
    html += customers.map(function (c) {
      return '<tr style="cursor:pointer;" onclick="viewCustomerFromList_(\'' + String(c.phone).replace(/'/g, "\\'") + '\')">' +
        '<td><b>' + escapeHtml_(c.name || c.phone) + '</b></td>' +
        '<td dir="ltr" style="text-align:right;">' + escapeHtml_(c.phone) + '</td>' +
        '<td class="num">' + fmtNum_(c.orderCount) + '</td>' +
        '<td class="num">' + formatMoney_(c.totalPurchases, cur) + '</td>' +
        '</tr>';
    }).join('');
    html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(customers.length) + ' عميل</td><td></td>' +
      '<td class="num">' + fmtNum_(totOrders) + '</td><td class="num">' + formatMoney_(totSpend, cur) + '</td></tr></tfoot></table></div>';
    __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

function viewCustomerFromList_(phone) {
  var __ht = document.getElementById('customerPhoneSearch'); if (__ht) __ht.value = phone;
  searchCustomerHistory_();
  document.getElementById('customerHistoryResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function searchCustomerHistory_() {
  const phone = document.getElementById('customerPhoneSearch').value.trim();
  if (!phone) return;
  try {
    const history = await api.getCustomerOrderHistory(phone);
    const cur = state.settings.currency || 'جنيه';
    const el = document.getElementById('customerHistoryResult');
    if (!history.customer) { el.innerHTML = emptyRow_('🚫', 'مفيش عميل بالرقم ده'); return; }
    let html = '<div class="card" style="padding:12px 14px; margin-bottom:10px;"><b>' + escapeHtml_(history.customer.name || 'بدون اسم') + '</b> — ' + escapeHtml_(phone) +
      '<div style="margin-top:6px; font-size:12.5px; color:var(--text-dim);">إجمالي ' + fmtNum_(history.customer.orderCount) + ' عملية · إجمالي مشترياته: ' + formatMoney_(history.customer.totalPurchases, cur) + '</div>' +
      (history.customer.notes ? '<div style="margin-top:6px; font-size:12px;">📝 ' + escapeHtml_(history.customer.notes) + '</div>' : '') + '</div>';

    if (history.storeSales.length > 0) {
      let totS = 0; history.storeSales.forEach(function (o) { totS += Number(o.total || 0); });
      html += '<div class="hint" style="margin:10px 0 6px;">🏪 بيعات من المحل</div><div class="table-wrap"><table><thead><tr>' +
        '<th>الفاتورة</th><th>التاريخ</th><th class="num">الإجمالي</th></tr></thead><tbody>' +
        history.storeSales.map(function (o) {
          return '<tr><td><b>' + escapeHtml_(o.saleId) + '</b></td><td>' + formatDateTime_(o.date) + '</td><td class="num">' + formatMoney_(o.total, cur) + '</td></tr>';
        }).join('') +
        '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(history.storeSales.length) + '</td><td></td><td class="num">' + formatMoney_(totS, cur) + '</td></tr></tfoot></table></div>';
    }
    if (history.onlineOrders.length > 0) {
      let totO = 0; history.onlineOrders.forEach(function (o) { totO += Number(o.total || 0); });
      html += '<div class="hint" style="margin:10px 0 6px;">🌐 أوردرات أونلاين</div><div class="table-wrap"><table><thead><tr>' +
        '<th>الأوردر</th><th>التاريخ</th><th class="num">الإجمالي</th><th>الحالة</th></tr></thead><tbody>' +
        history.onlineOrders.map(function (o) {
          return '<tr><td><b>' + escapeHtml_(o.orderId) + '</b></td><td>' + formatDateTime_(o.date) + '</td><td class="num">' + formatMoney_(o.total, cur) + '</td><td><span class="pill info">' + escapeHtml_(o.status) + '</span></td></tr>';
        }).join('') +
        '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(history.onlineOrders.length) + '</td><td></td><td class="num">' + formatMoney_(totO, cur) + '</td><td></td></tr></tfoot></table></div>';
    }
    if (history.storeSales.length === 0 && history.onlineOrders.length === 0) html += emptyRow_('📭', 'لا يوجد عمليات مسجلة له لسه');
    el.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function renderInvoicesPage() {
  setContent_(
    '<div>' +
      '<div class="card"><div class="card-heading">📂 فتح فاتورة جديدة لعميل</div>' +
        '<div class="hint">افتحي حساب مفتوح للعميل، وبعدين ضيفي عليه أي منتجات ياخدها — دلوقتي أو بعد كذا ساعة، من غير ما تفتحي فاتورة جديدة كل مرة</div>' +
        '<div class="form-grid" style="margin-top:10px;">' +
          '<div class="field"><label>اسم العميل <span class="req">*</span></label><input type="text" id="invOpenCustomerName"></div>' +
          '<div class="field"><label>رقم التليفون (اختياري)</label><input type="text" id="invOpenCustomerPhone"></div>' +
        '</div>' +
        '<button class="btn success block" style="margin-top:12px;" onclick="submitOpenInvoice_()">📂 فتح الفاتورة</button>' +
        '<div class="section-title" style="margin-top:20px;">فاتورة سريعة بإجمالي يدوي</div>' +
        '<div class="hint">من غير ربط بمنتجات معينة — لفاتورة تحصيل أونلاين مثلاً</div>' +
        '<div class="form-grid" style="margin-top:8px;">' +
          '<div class="field"><label>اسم العميل</label><input type="text" id="invCustomerName"></div>' +
          '<div class="field"><label>الإجمالي</label><input type="number" id="invTotal"></div>' +
          '<div class="field"><label>المدفوع</label><input type="number" id="invPaid" value="0"></div>' +
          '<div class="field"><label>تم التحصيل COD؟</label><select id="invIsCOD"><option value="false">لا</option><option value="true">نعم</option></select></div>' +
        '</div><button class="btn secondary block" style="margin-top:10px;" onclick="submitInvoice_()">➕ إنشاء فاتورة سريعة</button></div>' +
      '</div><div class="card" style="margin-top:14px;"><div class="card-heading">📋 الفواتير</div>' +
        '<div class="hint">الفلوس اللي على العملاء — كل فاتورة بسطر، والتحصيل من نفس السطر</div>' +
        '<div class="erp-toolbar" style="margin-top:10px;">' +
          '<div class="field"><label>بحث</label><input type="text" id="invSearchInput" oninput="invSearchChanged_()" placeholder="اسم العميل أو رقم الفاتورة..."></div>' +
          '<div class="field"><label>الحالة</label><select id="invStatusFilter" onchange="loadInvoices_()"><option value="">كل الحالات</option>' +
          '<option>مفتوحة</option><option>مدفوعة بالكامل</option><option>مدفوعة جزئيًا</option><option>متأخرة</option><option>تم التحصيل COD</option></select></div>' +
          '<div class="spacer"></div><div class="hint" id="invCountHint"></div></div>' +
        '<div id="invoicesList" style="margin-top:12px;"></div></div></div>'
  );
  loadInvoices_();
}

async function submitOpenInvoice_() {
  const name = document.getElementById('invOpenCustomerName').value.trim();
  const phone = document.getElementById('invOpenCustomerPhone').value.trim();
  if (!name) { showToast_('اسم العميل مطلوب', 'error'); return; }
  try {
    const res = await api.openInvoice({ username: state.user.username }, { customerName: name, customerPhone: phone });
    showToast_('تم فتح الفاتورة ✅ ' + res.invoiceNumber, 'success');
    var __ht = document.getElementById('invOpenCustomerName'); if (__ht) __ht.value = '';
    var __ht = document.getElementById('invOpenCustomerPhone'); if (__ht) __ht.value = '';
    loadInvoices_();
    openInvoiceDetailModal_(res.invoiceId);
  } catch (err) { showErrorToast_(err); }
}

async function submitInvoice_() {
  const payload = {
    customerName: document.getElementById('invCustomerName').value, total: Number(document.getElementById('invTotal').value),
    paid: Number(document.getElementById('invPaid').value) || 0, isCOD: document.getElementById('invIsCOD').value === 'true'
  };
  if (!payload.customerName || !payload.total) { showToast_('اسم العميل والإجمالي مطلوبين', 'error'); return; }
  try { await api.createInvoice({ username: state.user.username }, payload); showToast_('تم إنشاء الفاتورة ✅', 'success'); renderInvoicesPage(); }
  catch (err) { showErrorToast_(err); }
}

async function loadInvoices_() {
  const sel = document.getElementById('invStatusFilter');
  const status = sel ? sel.value : '';
  try {
    const invoices = await api.listInvoices(status ? { status: status } : {});
    invListCache_ = invoices || [];
    renderInvoiceList_();
  } catch (err) { showErrorToast_(err); }
}

function invSearchChanged_() { renderInvoiceList_(); }

function renderInvoiceList_() {
  const el = document.getElementById('invoicesList');
  if (!el) return;
  const cur = state.settings.currency || 'جنيه';
  const all = invListCache_ || [];
  const box = document.getElementById('invSearchInput');
  const q = (box && box.value ? box.value : '').trim().toLowerCase();
  const rows = !q ? all : all.filter(function (inv) {
    return String(inv.customerName || '').toLowerCase().includes(q) || String(inv.invoiceNumber || '').toLowerCase().includes(q);
  });
  const hint = document.getElementById('invCountHint');
  if (hint) hint.textContent = fmtNum_(rows.length) + ' من ' + fmtNum_(all.length) + ' فاتورة';
  if (rows.length === 0) { el.innerHTML = emptyRow_('📄', 'لا يوجد فواتير'); return; }

  let tot = 0, paid = 0, rem = 0;
  rows.forEach(function (i) { tot += Number(i.total || 0); paid += Number(i.paid || 0); rem += Number(i.remaining || 0); });

  let html = '<div class="table-wrap"><table><thead><tr>' +
    '<th>العميل</th><th>رقم الفاتورة</th><th class="num">الإجمالي</th><th class="num">المدفوع</th><th class="num">المتبقي</th><th>الحالة</th><th></th>' +
    '</tr></thead><tbody>';
  html += rows.map(function (inv) {
    const pill = inv.status === 'مدفوعة بالكامل' ? 'success' : (inv.status === 'متأخرة' ? 'danger' : (inv.status === 'مفتوحة' ? 'info' : 'warning'));
    return '<tr style="cursor:pointer;" onclick="openInvoiceDetailModal_(\'' + inv.invoiceId + '\')">' +
      '<td><b>' + escapeHtml_(inv.customerName) + '</b></td>' +
      '<td>' + escapeHtml_(inv.invoiceNumber) + '</td>' +
      '<td class="num">' + formatMoney_(inv.total, cur) + '</td>' +
      '<td class="num">' + formatMoney_(inv.paid, cur) + '</td>' +
      '<td class="num">' + (Number(inv.remaining) > 0 ? formatMoney_(inv.remaining, cur) : '—') + '</td>' +
      '<td><span class="pill ' + pill + '">' + inv.status + '</span></td>' +
      '<td style="white-space:nowrap;" onclick="event.stopPropagation();">' +
        (Number(inv.remaining) > 0 ? '<button class="eye-btn" title="تحصيل" onclick="openPayInvoiceModal_(\'' + inv.invoiceId + '\', ' + Number(inv.remaining) + ')">💳</button> ' : '') +
        '<button class="eye-btn" title="مرفقات" onclick="openAttachmentsModal_(\'invoice\', \'' + inv.invoiceId + '\', \'' + inv.invoiceNumber + '\')">📎</button>' +
      '</td></tr>';
  }).join('');
  html += '</tbody><tfoot><tr><td colspan="2">الإجمالي · ' + fmtNum_(rows.length) + ' فاتورة</td>' +
    '<td class="num">' + formatMoney_(tot, cur) + '</td><td class="num">' + formatMoney_(paid, cur) + '</td>' +
    '<td class="num">' + formatMoney_(rem, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
  el.innerHTML = html;
}

// ------------------------------------------------------------
// مودال: تفاصيل فاتورة (الأصناف اللي اتضافت + إضافة أصناف جديدة)
// ------------------------------------------------------------
let invDetailCache = null;
let invAddItemsCart = [];

async function openInvoiceDetailModal_(invoiceId) {
  try {
    invDetailCache = await api.getInvoiceDetails(invoiceId);
    invAddItemsCart = [];
    openModal('📄 فاتورة ' + invDetailCache.invoice.invoice_number, invDetailCache.invoice.customer_name, buildInvoiceDetailHtml_(), buildInvoiceDetailActions_(), true);
  } catch (err) { showErrorToast_(err); }
}

function buildInvoiceDetailActions_() {
  const inv = invDetailCache.invoice;
  return '<button class="btn secondary" onclick="closeModal(); loadInvoices_();">إغلاق</button>' +
    (inv.remaining > 0 ? '<button class="btn info-btn" onclick="openPayInvoiceModal_(\'' + inv.id + '\', ' + inv.remaining + ')">💳 تحصيل</button>' : '');
}

function buildInvoiceDetailHtml_() {
  const inv = invDetailCache.invoice;
  const items = invDetailCache.items;
  const cur = state.settings.currency || 'جنيه';
  let html = '<div class="grid grid-3">' +
    statCard_('💰', 'الإجمالي', formatMoney_(inv.total, cur), '', false) +
    statCard_('✅', 'المدفوع', formatMoney_(inv.paid, cur), '', false) +
    '<div class="card stat-card"><div class="stat-icon">⚖️</div><div class="card-label">المتبقي</div>' +
      '<div class="card-value ' + (inv.remaining > 0 ? 'money-negative' : 'money-positive') + '">' + formatMoney_(inv.remaining, cur) + '</div></div>' +
  '</div>';

  html += '<div class="section-title" style="margin-top:16px;">الأصناف المضافة على الفاتورة</div>';
  html += '<div class="table-wrap"><table><thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>وقت الإضافة</th></tr></thead><tbody>';
  html += items.length === 0 ? '<tr><td colspan="5">' + emptyRow_('📦', 'لسه مفيش أصناف مضافة') + '</td></tr>' :
    items.map(function (it) {
      return '<tr><td>' + it.productName + (it.color || it.size ? ' (' + (it.color || '—') + '/' + (it.size || '—') + ')' : '') + '</td>' +
        '<td>' + it.qty + '</td><td>' + it.unitPrice + '</td><td><b>' + it.lineTotal + '</b></td><td>' + formatDateTime_(it.addedAt) + '</td></tr>';
    }).join('');
  html += '</tbody></table></div>';

  html += '<div class="section-title" style="margin-top:18px;">➕ إضافة أصناف جديدة للفاتورة</div>';
  html += '<div class="field"><input type="text" id="invAddSearchInput" oninput="invAddSearch_(this.value)" placeholder="دوري على منتج تضيفيه..."></div>';
  html += '<div id="invAddSearchResults"></div><div id="invAddCartList" style="margin-top:10px;"></div>';
  html += '<button class="btn success block" style="margin-top:10px;" onclick="submitAddItemsToInvoice_(\'' + inv.id + '\')">✅ حفظ الأصناف على الفاتورة</button>';
  return html;
}

async function invAddSearch_(query) {
  if (!query || query.length < 2) { var __ht = document.getElementById('invAddSearchResults'); if (__ht) __ht.innerHTML = ''; return; }
  try {
    const results = await api.searchProducts(query);
    let html = results.map(function (p) {
      return p.variants.map(function (v) {
        const label = variantLabel_(p.name, v.color, v.size).replace(/'/g, '');
        const price = v.specialPrice || p.basePrice;
        return '<div class="product-tile" onclick="addToInvoiceCart_(\'' + v.code + '\', \'' + label + '\', ' + price + ')">' +
          '<div class="product-thumb">' + ((state.settings && state.settings.productIcon) || '📦') + '</div><div class="product-tile-info"><div class="product-tile-name">' + p.name + '</div>' +
          '<div class="product-tile-meta">' + v.color + ' · ' + v.size + ' · متاح: ' + v.quantity + '</div></div><b>' + price + '</b></div>';
      }).join('');
    }).join('');
    var __ht = document.getElementById('invAddSearchResults'); if (__ht) __ht.innerHTML = html || '<div class="hint">مفيش نتايج</div>';
  } catch (err) { showErrorToast_(err); }
}

function addToInvoiceCart_(variantCode, label, price) {
  const existing = invAddItemsCart.find(function (i) { return i.variantCode === variantCode; });
  if (existing) existing.qty += 1; else invAddItemsCart.push({ variantCode: variantCode, label: label, price: price, qty: 1 });
  renderInvoiceAddCart_();
}

function renderInvoiceAddCart_() {
  const el = document.getElementById('invAddCartList');
  if (!el) return;
  if (invAddItemsCart.length === 0) { el.innerHTML = ''; return; }
  let total = 0;
  el.innerHTML = invAddItemsCart.map(function (i, idx) {
    total += i.price * i.qty;
    return '<div class="list-item"><span>' + i.label + '</span><span>سعر <input type="number" value="' + i.price + '" style="width:65px; padding:5px;" onchange="updateInvoiceCartPrice_(' + idx + ', this.value)"> ' +
      'كمية <input type="number" value="' + i.qty + '" style="width:50px; padding:5px;" onchange="updateInvoiceCartQty_(' + idx + ', this.value)"> ' +
      '<span class="del-x" onclick="removeFromInvoiceCart_(' + idx + ')" style="cursor:pointer;">✕</span></span></div>';
  }).join('') + '<div class="list-item"><b>إجمالي المضاف</b><b>' + total + '</b></div>';
}
function updateInvoiceCartPrice_(idx, val) { invAddItemsCart[idx].price = Number(val); renderInvoiceAddCart_(); }
function updateInvoiceCartQty_(idx, val) { invAddItemsCart[idx].qty = Number(val); renderInvoiceAddCart_(); }
function removeFromInvoiceCart_(idx) { invAddItemsCart.splice(idx, 1); renderInvoiceAddCart_(); }

async function submitAddItemsToInvoice_(invoiceId) {
  if (invAddItemsCart.length === 0) { showToast_('ضيفي صنف واحد على الأقل', 'error'); return; }
  try {
    await api.addItemsToInvoice({ username: state.user.username }, invoiceId, invAddItemsCart);
    showToast_('تم إضافة الأصناف للفاتورة ✅', 'success');
    invAddItemsCart = [];
    openInvoiceDetailModal_(invoiceId);
  } catch (err) { showErrorToast_(err); }
}

async function openPayInvoiceModal_(invoiceId, remaining) {
  const accounts = await getTreasuryAccountsCached_().catch(function () { return []; });
  openModal('تحصيل فاتورة', 'المتبقي حاليًا: ' + remaining,
    '<div class="field"><label>المبلغ المحصّل</label><input type="number" id="modalPayAmount" value="' + remaining + '"></div>' +
    '<div class="field"><label>هيضاف لحساب</label><select id="modalPayTreasuryAccount">' + treasuryAccountOptionsHtml_(accounts) + '</select></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="confirmPayInvoice_(\'' + invoiceId + '\')">تأكيد التحصيل</button>');
}

async function confirmPayInvoice_(invoiceId) {
  const amount = Number(document.getElementById('modalPayAmount').value);
  const treasuryAccountId = document.getElementById('modalPayTreasuryAccount').value || null;
  if (!amount) { showToast_('اكتب مبلغ صحيح', 'error'); return; }
  try {
    await api.payInvoiceInstallment({ username: state.user.username }, invoiceId, amount, treasuryAccountId);
    showToast_('تم تسجيل التحصيل ✅', 'success');
    if (invDetailCache && invDetailCache.invoice.id === invoiceId) { openInvoiceDetailModal_(invoiceId); }
    else { closeModal(); loadInvoices_(); }
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// رأس المال والشركاء + العهدة
// ============================================================
async function renderCapitalPage() {
  try {
    const summary = await api.getCapitalSummary();
    const treasuryAccounts = await api.listTreasuryAccounts();
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="grid grid-2">';
    html += '<div class="card"><div class="card-heading">🤝 إضافة / سحب رأس مال</div><div class="card-desc">لو الشريك جديد، اكتب اسمه هنا وهيتسجل تلقائيًا</div>' +
      '<div class="field"><label>اسم الشريك <span class="req">*</span></label><input type="text" id="capPartnerName" list="existingPartnersList" placeholder="اكتب اسم الشريك"></div>' +
      '<datalist id="existingPartnersList">' + summary.partners.map(function (p) { return '<option value="' + p.name + '">'; }).join('') + '</datalist>' +
      '<div class="form-grid" style="margin-top:14px;">' +
        '<div class="field"><label>نوع الحركة</label><select id="capType"><option>إضافة رأس مال</option><option>سحب رأس مال</option></select></div>' +
        '<div class="field"><label>المبلغ <span class="req">*</span></label><input type="number" id="capAmount"></div>' +
      '</div>' +
      '<div class="field" style="margin-top:12px;"><label>هتضاف/تتسحب من حساب <span class="req">*</span></label><select id="capTreasuryAccount">' +
        (treasuryAccounts.length === 0 ? '<option value="">لا يوجد حسابات خزنة/بنوك مضافة</option>' :
          treasuryAccounts.map(function (t) { return '<option value="' + t.id + '">' + t.name + ' (' + t.type + ')</option>'; }).join('')) +
      '</select></div>' +
      (treasuryAccounts.length === 0 ? '<div class="hint">لسه معملتيش حساب خزنة/بنك — أضيفي واحد من صفحة "الخزنة والبنوك" الأول عشان تختاري منين هتضاف الفلوس</div>' : '') +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitCapitalMovement_()">✅ تسجيل الحركة</button>' +
      '<div class="card-heading" style="margin-top:26px;">⚙️ نسب الشريك</div><div class="card-desc">نسبة توزيع الأرباح ونسبة الإدارة</div>' +
      '<div class="field"><label>الشريك</label><select id="ratePartnerSelect">' + summary.partners.map(function (p) { return '<option>' + p.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-grid" style="margin-top:12px;">' +
        '<div class="field"><label>نسبة توزيع الأرباح %</label><input type="number" id="rateProfitShare"></div>' +
        '<div class="field"><label>نسبة/مبلغ الإدارة</label><input type="number" id="rateAdminValue"></div>' +
      '</div><div class="field" style="margin-top:12px;"><label>نوع نسبة الإدارة</label><select id="rateAdminType"><option value="نسبة %">نسبة %</option><option value="مبلغ ثابت">مبلغ ثابت</option></select></div>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitPartnerRates_()">💾 حفظ النسب</button></div>';

    const activePartners = summary.partners.filter(function (p) { return p.active; });
    const formerPartners = summary.partners.filter(function (p) { return !p.active; });
    function partnerTable_(list) {
      if (list.length === 0) return emptyRow_('🤝', 'لا يوجد شركاء نشطين حاليًا');
      let totBal = 0, totOwn = 0;
      list.forEach(function (p) { totBal += Number(p.balance || 0); totOwn += Number(p.ownershipPercent || 0); });
      let h = '<div class="table-wrap"><table><thead><tr>' +
        '<th>الشريك</th><th class="num">الملكية</th><th class="num">الرصيد</th><th class="num">توزيع الأرباح</th><th>الإدارة</th><th></th>' +
        '</tr></thead><tbody>';
      h += list.map(function (p) {
        return '<tr>' +
          '<td><b>' + escapeHtml_(p.name) + '</b></td>' +
          '<td class="num">' + roundPct_(p.ownershipPercent) + '%</td>' +
          '<td class="num">' + formatMoney_(p.balance, cur) + '</td>' +
          '<td class="num">' + (p.profitSharePercent !== null ? roundPct_(p.profitSharePercent) + '%' : '—') + '</td>' +
          '<td>' + (p.adminRate !== null ? p.adminRate + (p.adminRateType === 'نسبة %' ? '%' : ' ' + cur) : '—') + '</td>' +
          '<td><button class="eye-btn" title="' + (p.active ? 'تعطيل' : 'إعادة تفعيل') + '" onclick=\'togglePartnerActive_(' + JSON.stringify(p.name) + ', ' + (!p.active) + ')\'>' + (p.active ? '🔒' : '✅') + '</button></td>' +
          '</tr>';
      }).join('');
      h += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(list.length) + ' شريك</td>' +
        '<td class="num">' + roundPct_(totOwn) + '%</td><td class="num">' + formatMoney_(totBal, cur) + '</td><td colspan="3"></td></tr></tfoot></table></div>';
      return h;
    }
    html += '<div class="card"><div class="card-heading">📊 الشركاء الحاليين</div><div style="margin-top:10px;">';
    html += partnerTable_(activePartners);
    html += '</div></div></div>';
    if (formerPartners.length > 0) {
      html += '<div class="card" style="margin-top:16px; opacity:.7;"><div class="card-heading">📁 شركاء سابقون</div><div style="margin-top:10px;">' + partnerTable_(formerPartners) + '</div></div>';
    }

    const adminRights = await api.getAdminRights().catch(function () { return []; });
    const availableByPartner = {};
    adminRights.forEach(function (r) { availableByPartner[r.partnerName] = (availableByPartner[r.partnerName] || 0) + Number(r.available); });

    html += '<div class="section-title">💼 مستحقات نسبة الإدارة</div>';
    html += '<div class="grid grid-2">';
    html += '<div class="card"><div class="card-heading">سحب مستحق</div>' +
      '<div class="field"><label>الشريك</label><select id="adminWithdrawPartner">' + summary.partners.map(function (p) { return '<option>' + p.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ</label><input type="number" id="adminWithdrawAmount"></div>' +
      '<div class="field"><label>يتخصم من حساب</label><select id="adminWithdrawTreasury">' + treasuryAccountOptionsHtml_(treasuryAccounts) + '</select></div></div>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitWithdrawAdminRight_()">✅ سحب المستحق</button>' +
      '<button class="btn secondary block" style="margin-top:10px;" onclick="submitRunAdminFee_()">▶️ تشغيل نسبة إدارة الشهر الحالي يدويًا</button></div>';
    html += '<div class="card"><div class="card-heading">المتاح لكل شريك</div><div style="margin-top:10px;">' +
      (Object.keys(availableByPartner).length === 0 ? emptyRow_('💼', 'لا يوجد مستحقات إدارة بعد') :
        (function () {
          let totAvail = 0;
          Object.keys(availableByPartner).forEach(function (n) { totAvail += Number(availableByPartner[n] || 0); });
          let h = '<div class="table-wrap"><table><thead><tr><th>الشريك</th><th class="num">المتاح</th></tr></thead><tbody>';
          h += Object.keys(availableByPartner).map(function (name) {
            return '<tr><td><b>' + escapeHtml_(name) + '</b></td><td class="num">' + formatMoney_(availableByPartner[name], cur) + '</td></tr>';
          }).join('');
          h += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(Object.keys(availableByPartner).length) + ' شريك</td>' +
            '<td class="num">' + formatMoney_(totAvail, cur) + '</td></tr></tfoot></table></div>';
          return h;
        })()) +
      '</div></div></div>';

    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function submitWithdrawAdminRight_() {
  const partnerName = document.getElementById('adminWithdrawPartner').value;
  const amount = Number(document.getElementById('adminWithdrawAmount').value);
  const treasuryAccountId = document.getElementById('adminWithdrawTreasury').value || null;
  if (!amount) { showToast_('المبلغ مطلوب', 'error'); return; }
  try { await api.withdrawAdminRight({ username: state.user.username }, partnerName, amount, treasuryAccountId); showToast_('تم السحب ✅', 'success'); renderCapitalPage(); }
  catch (err) { showErrorToast_(err); }
}

async function submitRunAdminFee_() {
  try { await api.runMonthlyAdminFee({ username: state.user.username }); showToast_('تم تشغيل نسبة الإدارة الشهرية ✅', 'success'); renderCapitalPage(); }
  catch (err) { showErrorToast_(err); }
}

async function togglePartnerActive_(partnerName, newActive) {
  try { await api.setPartnerActive({ username: state.user.username }, partnerName, newActive); showToast_(newActive ? 'تم تفعيل الشريك ✅' : 'تم تعطيل الشريك ✅', 'success'); renderCapitalPage(); }
  catch (err) { showErrorToast_(err); }
}

async function submitCapitalMovement_() {
  const payload = {
    partnerName: document.getElementById('capPartnerName').value.trim(), type: document.getElementById('capType').value,
    amount: Number(document.getElementById('capAmount').value), treasuryAccountId: document.getElementById('capTreasuryAccount').value || null
  };
  if (!payload.partnerName || !payload.amount) { showToast_('اسم الشريك والمبلغ مطلوبين', 'error'); return; }
  if (!payload.treasuryAccountId) { showToast_('لازم تحددي حساب الخزنة/البنك اللي هتضاف أو تتسحب منه', 'error'); return; }
  try { await api.addCapitalMovement({ username: state.user.username }, payload); showToast_('تم تسجيل الحركة ✅', 'success'); renderCapitalPage(); }
  catch (err) { showErrorToast_(err); }
}

async function submitPartnerRates_() {
  const partnerName = document.getElementById('ratePartnerSelect').value;
  const profitShare = Number(document.getElementById('rateProfitShare').value);
  const adminValue = Number(document.getElementById('rateAdminValue').value);
  const adminType = document.getElementById('rateAdminType').value;
  try {
    await api.setPartnerProfitShare({ username: state.user.username }, partnerName, profitShare);
    await api.setPartnerAdminRate({ username: state.user.username }, partnerName, adminValue, adminType);
    showToast_('تم حفظ النسب ✅', 'success'); renderCapitalPage();
  } catch (err) { showErrorToast_(err); }
}

async function renderPettyCashPage() {
  try {
    const balance = await api.getPettyCashBalance();
    const history = await api.getPettyCashHistory(20);
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="grid grid-4">' + statCard_('👛', 'رصيد العهدة الحالي', formatMoney_(balance, cur), '', true) + '</div>';
    html += '<div class="grid grid-2" style="margin-top:22px;">';
    html += '<div class="card"><div class="card-heading">➕ حركة عهدة جديدة</div>' +
      '<div class="field"><label>نوع الحركة</label><select id="pcType" onchange="onPcTypeChange_()"><option>إيداع</option><option>سحب</option><option>مصروف</option></select></div>' +
      '<div class="form-grid" style="margin-top:14px;"><div class="field"><label>المبلغ <span class="req">*</span></label><input type="number" id="pcAmount"></div>' +
      '<div class="field"><label>الوصف</label><input type="text" id="pcDesc"></div></div>' +
      '<div class="field" id="pcTreasuryFieldWrap"><label>من/لحساب</label><select id="pcTreasuryAccount">' + treasuryAccountOptionsHtml_(await getTreasuryAccountsCached_().catch(function () { return []; })) + '</select></div>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitPettyCash_()">✅ تسجيل الحركة</button></div>';
    html += '<div class="card"><div class="card-heading">📋 آخر الحركات</div><div style="margin-top:12px;">';
    html += history.length === 0 ? emptyRow_('👛', 'لا يوجد حركات بعد') :
      (function () {
        let totIn = 0, totOut = 0;
        history.forEach(function (h) {
          const amt = Number(h.amount || 0);
          if (h.type === 'إيداع') totIn += amt; else totOut += amt;
        });
        return '<div class="table-wrap"><table><thead><tr>' +
          '<th class="num">التاريخ</th><th>النوع</th><th>الوصف</th><th class="num">المبلغ</th>' +
          '</tr></thead><tbody>' +
          history.map(function (h) {
            const pill = h.type === 'إيداع' ? 'success' : (h.type === 'سحب' ? 'warning' : 'danger');
            return '<tr>' +
              '<td class="num" style="white-space:nowrap;">' + formatDate_(h.date) + '</td>' +
              '<td><span class="pill ' + pill + '">' + escapeHtml_(h.type) + '</span></td>' +
              '<td>' + escapeHtml_(h.description || h.type) + '</td>' +
              '<td class="num">' + formatMoney_(h.amount, cur) + '</td></tr>';
          }).join('') + '</tbody><tfoot><tr><td colspan="3">الإجمالي · ' + fmtNum_(history.length) + ' حركة · داخل ' + formatMoney_(totIn, cur) + ' · خارج ' + formatMoney_(totOut, cur) + '</td>' +
            '<td class="num">' + formatMoney_(totIn - totOut, cur) + '</td></tr></tfoot></table></div>';
      })();
    html += '</div></div></div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

function onPcTypeChange_() {
  const type = document.getElementById('pcType').value;
  var __ht = document.getElementById('pcTreasuryFieldWrap'); if (__ht) __ht.style.display = type === 'مصروف' ? 'none' : 'block';
}

async function submitPettyCash_() {
  const type = document.getElementById('pcType').value, amount = Number(document.getElementById('pcAmount').value), desc = document.getElementById('pcDesc').value;
  const treasuryAccountId = document.getElementById('pcTreasuryAccount').value || null;
  if (!amount) { showToast_('المبلغ مطلوب', 'error'); return; }
  try { await api.addPettyCashMovement({ username: state.user.username }, type, amount, desc, treasuryAccountId); showToast_('تم تسجيل الحركة ✅', 'success'); renderPettyCashPage(); }
  catch (err) { showErrorToast_(err); }
}

// ============================================================
// التقارير
// ============================================================
function renderReportsPage() {
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  setContent_(
    '<div class="card"><div class="card-heading">📥 تصدير بيانات لإكسل</div><div class="card-desc">اختاري أي بيانات في البرنامج ونزّليها ملف إكسل (CSV) على طول</div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>البيانات</label><select id="exportDatasetSelect">' +
        '<option value="inventory">📦 المنتجات والمخزون</option>' +
        '<option value="customers">👤 العملاء</option>' +
        '<option value="suppliers">🚚 الموردون</option>' +
        '<option value="sales">💰 المبيعات</option>' +
        '<option value="purchases">📦 أوردرات الشراء</option>' +
        '<option value="employees">👥 الموظفون</option>' +
        '<option value="expenses">💸 المصروفات</option>' +
        '<option value="journal">📔 دفتر اليومية (كل القيود)</option>' +
        '<option value="invoices">📄 فواتير العملاء</option>' +
        '<option value="fixedassets">🏗️ الأصول الثابتة</option>' +
        '<option value="treasury">🏦 حسابات الخزنة والبنوك</option>' +
        '<option value="accounts">🗂️ شجرة الحسابات</option>' +
      '</select></div></div>' +
      '<button class="btn success" style="margin-top:14px;" onclick="exportDataset_()">📥 تصدير</button></div>' +
    '<div class="card"><div class="card-heading">📈 قائمة الدخل</div>' +
      '<div class="form-grid"><div class="field"><label>من تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="repStart" value="' + firstOfMonth + '"></div>' +
      '<div class="field"><label>إلى تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="repEnd" value="' + today + '"></div></div>' +
      '<button class="btn info-btn" style="margin-top:16px;" onclick="loadIncomeStatement_()">📊 عرض</button></div>' +
    '<div id="incomeStatementResult" style="margin-top:18px;"></div>' +
    '<div class="section-title">💧 قائمة التدفقات النقدية</div>' +
    '<div class="card"><div class="form-grid"><div class="field"><label>من تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="cfRepStart" value="' + firstOfMonth + '"></div>' +
      '<div class="field"><label>إلى تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="cfRepEnd" value="' + today + '"></div></div>' +
      '<button class="btn info-btn" style="margin-top:16px;" onclick="loadCashFlowStatement_()">💧 عرض</button>' +
      '<div id="cashFlowResult" style="margin-top:14px;"></div></div>' +
    '<div class="section-title">⏳ أعمار الديون</div>' +
    '<div class="card"><div class="card-row" style="gap:10px; flex-wrap:wrap;">' +
      '<button class="btn info-btn" onclick="loadAgingReport_(\'receivable\')">👤 مستحقات على العملاء</button>' +
      '<button class="btn info-btn" onclick="loadAgingReport_(\'payable\')">🚚 مستحقات للموردين</button></div>' +
      '<div id="agingResult" style="margin-top:14px;"></div></div>' +
    '<div class="section-title">📦 تقييم المخزون</div>' +
    '<div class="card"><button class="btn info-btn" onclick="loadInventoryValuation_()">📦 عرض قيمة المخزون الحالية</button>' +
      '<div id="inventoryValuationResult" style="margin-top:14px;"></div></div>' +
    '<div class="section-title">📋 كل المصروفات (تفصيلي)</div>' +
    '<div class="card"><div class="form-grid"><div class="field"><label>من تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="expRepStart" value="' + firstOfMonth + '"></div>' +
      '<div class="field"><label>إلى تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="expRepEnd" value="' + today + '"></div></div>' +
      '<button class="btn info-btn" style="margin-top:16px;" onclick="loadExpensesReport_()">📋 عرض المصروفات</button>' +
      '<div id="expensesReportResult" style="margin-top:14px;"></div></div>' +
    '<div class="section-title">📊 الربحية الحقيقية</div>' +
    '<div class="card"><div class="card-row" style="gap:10px; flex-wrap:wrap;">' +
      '<button class="btn info-btn" onclick="loadProfitabilityByProduct_()">🏷️ حسب الصنف</button>' +
      '<button class="btn info-btn" onclick="loadProfitabilityByCustomer_()">👤 حسب العميل</button></div>' +
      '<div id="profitabilityResult" style="margin-top:14px;"></div></div>' +
    '<div class="section-title">🤖 الذكاء الاصطناعي</div>' +
    '<div class="card"><div class="card-row" style="gap:10px; flex-wrap:wrap;">' +
      '<button class="btn info-btn" onclick="loadStagnantStock_()">📦 أصناف راكدة</button>' +
      '<button class="btn info-btn" onclick="loadSalesForecast_()">📈 توقع المبيعات</button>' +
      '<button class="btn" onclick="loadAiInsights_()">✨ تحليل ذكي (Gemini)</button></div>' +
      '<div id="aiResult" style="margin-top:14px;"></div></div>' +
    '<div class="section-title">المواسم</div>' +
    '<div class="card"><div class="form-grid">' +
      '<div class="field"><label>اسم الموسم</label><input type="text" id="seasonName"></div>' +
      '<div class="field"><label>من</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="seasonStart"></div>' +
      '<div class="field"><label>إلى</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="seasonEnd"></div></div>' +
      '<button class="btn" style="margin-top:14px;" onclick="submitSeason_()">➕ إضافة موسم</button><div id="seasonsList" style="margin-top:14px;"></div></div>'
  );
  loadSeasons_();
}

async function exportDataset_() {
  const which = document.getElementById('exportDatasetSelect').value;
  const cur = state.settings.currency || 'جنيه';
  try {
    if (which === 'inventory') {
      const data = await api.getInventoryIndex();
      const rows = [];
      Object.values(data.products || {}).forEach(function (p) {
        (p.variants || []).forEach(function (v) {
          rows.push({ code: v.code, name: p.name, category: p.mainCategoryName || p.subCategoryName || '', color: v.color, size: v.size, quantity: v.quantity, cost: v.cost, salePrice: v.specialPrice || p.basePrice, status: v.status });
        });
      });
      exportToExcel_('المنتجات والمخزون', [
        { key: 'code', label: 'الكود' }, { key: 'name', label: 'الاسم' }, { key: 'category', label: 'الفئة' },
        { key: 'color', label: 'اللون' }, { key: 'size', label: 'المقاس' }, { key: 'quantity', label: 'الكمية' },
        { key: 'cost', label: 'تكلفة الشراء' }, { key: 'salePrice', label: 'سعر البيع' }, { key: 'status', label: 'الحالة' }
      ], rows);
    } else if (which === 'customers') {
      const rows = await api.listCustomers(20000);
      exportToExcel_('العملاء', [
        { key: 'phone', label: 'التليفون' }, { key: 'name', label: 'الاسم' }, { key: 'orderCount', label: 'عدد الأوردرات' }, { key: 'totalPurchases', label: 'إجمالي المشتريات' }
      ], rows);
    } else if (which === 'suppliers') {
      const rows = await api.getSuppliers();
      exportToExcel_('الموردون', [
        { key: 'name', label: 'الاسم' }, { key: 'contact', label: 'رقم التواصل' }, { key: 'totalRemaining', label: 'المتبقي عليّ' }, { key: 'dueStatus', label: 'حالة السداد' }
      ], rows);
    } else if (which === 'sales') {
      const rows = await api.listSales({ limit: 5000 });
      exportToExcel_('المبيعات', [
        { key: 'saleId', label: 'رقم الفاتورة' }, { key: 'date', label: 'التاريخ' }, { key: 'customerName', label: 'العميل' },
        { key: 'total', label: 'الإجمالي' }, { key: 'paymentMethod', label: 'طريقة الدفع' }, { key: 'status', label: 'الحالة' }, { key: 'source', label: 'المصدر' }
      ], rows);
    } else if (which === 'purchases') {
      const rows = await api.listPurchaseOrders(5000);
      exportToExcel_('أوردرات الشراء', [
        { key: 'orderNumber', label: 'رقم الأوردر' }, { key: 'date', label: 'التاريخ' }, { key: 'supplierName', label: 'المورد' },
        { key: 'total', label: 'الإجمالي' }, { key: 'amountPaid', label: 'المدفوع' }, { key: 'remaining', label: 'المتبقي' }, { key: 'paymentStatus', label: 'الحالة' }
      ], rows);
    } else if (which === 'employees') {
      const rows = await api.listEmployees(false);
      exportToExcel_('الموظفون', [
        { key: 'name', label: 'الاسم' }, { key: 'jobTitle', label: 'الوظيفة' }, { key: 'baseSalary', label: 'المرتب الأساسي' },
        { key: 'phone', label: 'التليفون' }, { key: 'status', label: 'الحالة' }
      ], rows);
    } else if (which === 'expenses') {
      const rows = await api.getExpenses(5000);
      exportToExcel_('المصروفات', [
        { key: 'date', label: 'التاريخ' }, { key: 'mainCategory', label: 'التصنيف' }, { key: 'subCategory', label: 'التصنيف الفرعي' },
        { key: 'description', label: 'الوصف' }, { key: 'amount', label: 'المبلغ' }, { key: 'paymentMethod', label: 'طريقة الدفع' }, { key: 'treasuryAccountName', label: 'الحساب' }
      ], rows);
    } else if (which === 'journal') {
      const rows = await api.listJournalEntries('2000-01-01', today_(), 20000);
      exportToExcel_('دفتر اليومية', [
        { key: 'date', label: 'التاريخ' }, { key: 'debitAccount', label: 'مدين' }, { key: 'creditAccount', label: 'دائن' },
        { key: 'amount', label: 'المبلغ' }, { key: 'reference', label: 'المرجع' }, { key: 'description', label: 'الوصف' }
      ], rows);
    } else if (which === 'invoices') {
      const rows = await api.listInvoices({});
      exportToExcel_('فواتير العملاء', [
        { key: 'invoiceNumber', label: 'رقم الفاتورة' }, { key: 'customerName', label: 'العميل' }, { key: 'total', label: 'الإجمالي' },
        { key: 'paid', label: 'المدفوع' }, { key: 'remaining', label: 'المتبقي' }, { key: 'status', label: 'الحالة' }
      ], rows);
    } else if (which === 'fixedassets') {
      const rows = await api.listFixedAssets();
      exportToExcel_('الأصول الثابتة', [
        { key: 'description', label: 'الوصف' }, { key: 'amount', label: 'التكلفة' }, { key: 'acquiredAt', label: 'تاريخ الشراء' },
        { key: 'usefulLifeMonths', label: 'العمر الافتراضي (شهر)' }, { key: 'accumulatedDepreciation', label: 'مجمع الإهلاك' }, { key: 'depreciationMethod', label: 'طريقة الإهلاك' }
      ], rows);
    } else if (which === 'treasury') {
      const rows = await api.listTreasuryAccounts();
      exportToExcel_('حسابات الخزنة والبنوك', [
        { key: 'name', label: 'اسم الحساب' }, { key: 'type', label: 'النوع' }, { key: 'currentBalance', label: 'الرصيد الحالي' }
      ], rows);
    } else if (which === 'accounts') {
      const rows = await api.getAccounts();
      exportToExcel_('شجرة الحسابات', [
        { key: 'code', label: 'الكود' }, { key: 'name', label: 'اسم الحساب' }, { key: 'type', label: 'النوع' }, { key: 'isGroup', label: 'حساب تجميعي؟' }
      ], rows);
    }
  } catch (err) { showErrorToast_(err); }
}
function today_() { return new Date().toISOString().slice(0, 10); }

async function renderOtherRevenuePage() {
  setContent_(
    '<div class="card"><div class="card-heading">💵 تسجيل إيراد آخر</div><div class="card-desc">أي فلوس دخلت غير من المبيعات العادية — زي بيع كرتونة فاضية، عمولة، إلخ</div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المصدر</label><input type="text" id="orSource" placeholder="مثال: بيع كرتونة فاضية"></div>' +
      '<div class="field"><label>المبلغ</label><input type="number" id="orAmount"></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>الوصف</label><input type="text" id="orDesc"></div>' +
      '<div class="field"><label>هتضاف لحساب</label><select id="orTreasuryAccount"></select></div></div>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitOtherRevenue_()">➕ تسجيل الإيراد</button></div>' +
    '<div class="section-title">آخر الإيرادات المسجلة</div>' +
    '<div class="card"><div id="otherRevenueList"></div></div>'
  );
  loadOtherRevenue_();
  getTreasuryAccountsCached_().then(function (accounts) {
    var __ht = document.getElementById('orTreasuryAccount'); if (__ht) __ht.innerHTML = treasuryAccountOptionsHtml_(accounts);
    refreshSelect_('orTreasuryAccount');
  }).catch(function () { /* صامت */ });
}

async function submitOtherRevenue_() {
  const payload = {
    source: document.getElementById('orSource').value.trim(), amount: Number(document.getElementById('orAmount').value),
    description: document.getElementById('orDesc').value, treasuryAccountId: document.getElementById('orTreasuryAccount').value || null
  };
  if (!payload.source || !payload.amount) { showToast_('المصدر والمبلغ مطلوبين', 'error'); return; }
  try {
    await api.addOtherRevenue({ username: state.user.username }, payload);
    showToast_('تم تسجيل الإيراد ✅', 'success');
    document.getElementById('orSource').value = ''; document.getElementById('orAmount').value = ''; document.getElementById('orDesc').value = '';
    loadOtherRevenue_();
  } catch (err) { showErrorToast_(err); }
}

async function loadOtherRevenue_() {
  try {
    const list = await api.listOtherRevenue(15);
    const cur = state.settings.currency || 'جنيه';
    let totRev = 0;
    list.forEach(function (r) { totRev += Number(r.amount || 0); });
    var __ht = document.getElementById('otherRevenueList'); if (__ht) __ht.innerHTML = list.length === 0 ? emptyRow_('💵', 'لا يوجد إيرادات أخرى مسجلة بعد') :
      '<div class="table-wrap"><table><thead><tr>' +
        '<th class="num">التاريخ</th><th>المصدر</th><th>الوصف</th><th class="num">المبلغ</th>' +
      '</tr></thead><tbody>' +
      list.map(function (r) {
        return '<tr>' +
          '<td class="num" style="white-space:nowrap;">' + formatDate_(r.date) + '</td>' +
          '<td><b>' + escapeHtml_(r.source) + '</b></td>' +
          '<td>' + escapeHtml_(r.description || '—') + '</td>' +
          '<td class="num">' + formatMoney_(r.amount, cur) + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><td colspan="3">الإجمالي · ' + fmtNum_(list.length) + ' إيراد</td>' +
        '<td class="num">' + formatMoney_(totRev, cur) + '</td></tr></tfoot></table></div>';
  } catch (err) { /* صامت */ }
}

async function loadIncomeStatement_() {
  const start = document.getElementById('repStart').value, end = document.getElementById('repEnd').value;
  try {
    const income = await api.getIncomeStatement(start, end);
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="card">';
    html += rowLine_('إجمالي المبيعات', formatMoney_(income.totalSales, cur));
    html += rowLine_('تكلفة البضاعة المباعة (COGS)', formatMoney_(income.cogs, cur));
    html += rowLine_('مجمل الربح (GP)', formatMoney_(income.grossProfit, cur), true);
    html += rowLine_('المصروفات التشغيلية', formatMoney_(income.operatingExpenses, cur));
    html += rowLine_('الإيرادات الأخرى', formatMoney_(income.otherRevenue, cur));
    html += rowLine_('صافي الربح قبل الضريبة', formatMoney_(income.netProfitBeforeTax, cur), true);
    if (income.taxEnabled) { html += rowLine_('الضريبة', formatMoney_(income.tax, cur)); html += rowLine_('صافي الربح بعد الضريبة', formatMoney_(income.netProfitAfterTax, cur), true); }
    html += '</div>';
    var __ht = document.getElementById('incomeStatementResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}
function rowLine_(label, value, bold) { return '<div class="list-item"><span' + (bold ? ' style="font-weight:900;"' : '') + '>' + label + '</span><b>' + value + '</b></div>'; }

async function loadCashFlowStatement_() {
  const start = document.getElementById('cfRepStart').value, end = document.getElementById('cfRepEnd').value;
  try {
    const cf = await api.getCashFlowStatement(start, end);
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="card">';
    html += rowLine_('الرصيد الافتتاحي', formatMoney_(cf.openingBalance, cur));
    html += rowLine_('إجمالي الداخل', '<span class="money-positive">+' + formatMoney_(cf.totalIn, cur) + '</span>');
    html += rowLine_('إجمالي الخارج', '<span class="money-negative">-' + formatMoney_(cf.totalOut, cur) + '</span>');
    html += rowLine_('صافي التغيير', formatMoney_(cf.netChange, cur), true);
    html += rowLine_('الرصيد الختامي', formatMoney_(cf.closingBalance, cur), true);
    html += '</div>';
    if (cf.bySource.length > 0) {
      html += '<div class="card" style="margin-top:10px;"><div class="card-heading" style="font-size:13px;">حسب المصدر</div>';
      html += cf.bySource.slice(0, 15).map(function (s) { return rowLine_(s.source, (s.netAmount >= 0 ? '<span class="money-positive">+' : '<span class="money-negative">') + formatMoney_(Math.abs(s.netAmount), cur) + '</span>'); }).join('');
      html += '</div>';
    }
    html += '<button class="btn secondary" style="margin-top:10px;" onclick="exportToExcel_(\'قائمة التدفقات النقدية\', [{key:\'source\',label:\'المصدر\'},{key:\'netAmount\',label:\'صافي المبلغ\'}], window.__cfExportData_)">📥 تصدير إكسل</button>';
    window.__cfExportData_ = cf.bySource;
    var __ht = document.getElementById('cashFlowResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function loadAgingReport_(kind) {
  try {
    const rows = await api.getAgingReport(kind);
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="table-wrap"><table><thead><tr><th>' + (kind === 'receivable' ? 'العميل' : 'المورد') + '</th><th>المرجع</th><th>عدد الأيام</th><th>الفئة</th><th>المتبقي</th></tr></thead><tbody>';
    html += rows.length === 0 ? '<tr><td colspan="5">' + emptyRow_('✅', 'مفيش مستحقات متأخرة') + '</td></tr>' :
      rows.sort(function (a, b) { return b.days - a.days; }).map(function (r) {
        const pill = r.days > 90 ? 'danger' : (r.days > 30 ? 'warning' : 'success');
        return '<tr><td>' + escapeHtml_(r.name) + '</td><td>' + escapeHtml_(r.ref) + '</td><td>' + r.days + '</td><td><span class="pill ' + pill + '">' + r.bucket + '</span></td><td><b>' + formatMoney_(r.remaining, cur) + '</b></td></tr>';
      }).join('');
    html += '</tbody></table></div>';
    const total = rows.reduce(function (s, r) { return s + Number(r.remaining); }, 0);
    html += '<div class="card" style="margin-top:8px;">' + rowLine_('الإجمالي', formatMoney_(total, cur), true) + '</div>';
    html += '<button class="btn secondary" style="margin-top:10px;" onclick="exportToExcel_(\'أعمار الديون\', [{key:\'name\',label:\'الاسم\'},{key:\'ref\',label:\'المرجع\'},{key:\'date\',label:\'التاريخ\'},{key:\'days\',label:\'عدد الأيام\'},{key:\'bucket\',label:\'الفئة\'},{key:\'remaining\',label:\'المتبقي\'}], window.__agingExportData_)">📥 تصدير إكسل</button>';
    window.__agingExportData_ = rows;
    var __ht = document.getElementById('agingResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function loadInventoryValuation_() {
  try {
    const v = await api.getInventoryValuation();
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="table-wrap"><table><thead><tr><th>الصنف</th><th>الكمية</th><th>القيمة (بالتكلفة)</th></tr></thead><tbody>';
    html += v.rows.length === 0 ? '<tr><td colspan="3">' + emptyRow_('📦', 'المخزون فاضي') + '</td></tr>' :
      v.rows.map(function (r) { return '<tr><td>' + escapeHtml_(r.name) + '</td><td>' + r.quantity + '</td><td><b>' + formatMoney_(r.value, cur) + '</b></td></tr>'; }).join('');
    html += '</tbody></table></div>';
    html += '<div class="card" style="margin-top:8px;">' + rowLine_('إجمالي قيمة المخزون', formatMoney_(v.total, cur), true) + '</div>';
    html += '<button class="btn secondary" style="margin-top:10px;" onclick="exportToExcel_(\'تقييم المخزون\', [{key:\'code\',label:\'الكود\'},{key:\'name\',label:\'الصنف\'},{key:\'quantity\',label:\'الكمية\'},{key:\'value\',label:\'القيمة\'}], window.__invValExportData_)">📥 تصدير إكسل</button>';
    window.__invValExportData_ = v.rows;
    var __ht = document.getElementById('inventoryValuationResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function loadExpensesReport_() {
  const start = document.getElementById('expRepStart').value, end = document.getElementById('expRepEnd').value;
  try {
    const expenses = await api.getExpensesInRange(start, end);
    const cur = state.settings.currency || 'جنيه';
    const el = document.getElementById('expensesReportResult');
    if (expenses.length === 0) { el.innerHTML = emptyRow_('💸', 'مفيش مصروفات في الفترة دي'); return; }

    const total = expenses.reduce(function (s, e) { return s + Number(e.amount); }, 0);
    const byCategory = {};
    expenses.forEach(function (e) { byCategory[e.mainCategory] = (byCategory[e.mainCategory] || 0) + Number(e.amount); });

    let html = '<div class="card" style="margin-bottom:12px;"><div class="card-heading">الإجمالي: ' + formatMoney_(total, cur) + ' — ' + expenses.length + ' مصروف</div>';
    html += Object.keys(byCategory).sort(function (a, b) { return byCategory[b] - byCategory[a]; }).map(function (c) {
      return rowLine_(c, formatMoney_(byCategory[c], cur));
    }).join('') + '</div>';

    html += '<div class="table-wrap"><table><thead><tr><th>التاريخ</th><th>الفئة</th><th>الوصف</th><th>الحساب</th><th>المبلغ</th></tr></thead><tbody>';
    html += expenses.map(function (e) {
      return '<tr><td>' + formatDate_(e.date) + '</td><td>' + e.mainCategory + (e.subCategory ? ' — ' + e.subCategory : '') + '</td>' +
        '<td>' + (e.description || '—') + '</td><td>🏦 ' + e.treasuryAccountName + '</td><td><b class="money-negative">' + formatMoney_(e.amount, cur) + '</b></td></tr>';
    }).join('');
    html += '</tbody></table></div>';
    el.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function submitSeason_() {
  const payload = { name: document.getElementById('seasonName').value, startDate: document.getElementById('seasonStart').value, endDate: document.getElementById('seasonEnd').value };
  if (!payload.name || !payload.startDate || !payload.endDate) { showToast_('كل الحقول مطلوبة', 'error'); return; }
  try { await api.addSeason({ username: state.user.username }, payload); showToast_('تم إضافة الموسم ✅', 'success'); loadSeasons_(); }
  catch (err) { showErrorToast_(err); }
}

async function loadSeasons_() {
  try {
    const seasons = await api.listSeasons();
    var __ht = document.getElementById('seasonsList');
    if (!__ht) return;
    if (seasons.length === 0) { __ht.innerHTML = emptyRow_('📅', 'لا يوجد مواسم بعد'); return; }
    let html = '<div class="table-wrap"><table><thead><tr><th>الموسم</th><th>من</th><th>إلى</th></tr></thead><tbody>';
    html += seasons.map(function (s) {
      return '<tr><td><b>' + escapeHtml_(s.name) + '</b></td><td>' + formatDate_(s.startDate) + '</td><td>' + formatDate_(s.endDate) + '</td></tr>';
    }).join('');
    html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(seasons.length) + ' موسم</td><td></td><td></td></tr></tfoot></table></div>';
    __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// الموارد البشرية
// ============================================================
async function renderHrPage() {
  setContent_(
    '<div class="section-title">👥 الموظفون</div>' +
    '<div class="card"><div style="display:flex; justify-content:space-between; align-items:center;">' +
      '<div class="card-heading" style="margin:0;">القائمة الحالية</div>' +
      '<button class="btn secondary" style="padding:6px 14px; font-size:12.5px;" onclick="toggleAddEmployeeForm_()">➕ موظف جديد</button></div>' +
      '<div id="employeesList" style="margin-top:14px;"></div>' +
      '<div id="addEmployeeFormWrap" style="display:none; margin-top:16px; padding-top:16px; border-top:1px solid var(--border);">' +
        '<div class="form-grid"><div class="field"><label>الاسم</label><input type="text" id="empName"></div>' +
        '<div class="field"><label>الوظيفة</label><input type="text" id="empJob"></div></div>' +
        '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>الراتب الأساسي</label><input type="number" id="empSalary"></div>' +
        '<div class="field"><label>التليفون</label><input type="text" id="empPhone"></div></div>' +
        '<button class="btn success block" style="margin-top:14px;" onclick="submitEmployee_()">✅ إضافة</button></div></div>' +

    '<div class="section-title" style="margin-top:24px;">💰 المرتبات</div>' +
    '<div class="card"><div class="card-desc">جهّزي مرتبات الشهر الحالي، وادفعي كل موظف لما يحصله فلوسه (ممكن جزء بس، الباقي فاضل عليه)</div>' +
      '<button class="btn secondary" style="margin-top:8px;" onclick="runSalaries_()">🧮 تجهيز مرتبات الشهر ده</button>' +
      '<div id="salariesList" style="margin-top:14px;"></div></div>' +

    '<div class="section-title" style="margin-top:24px;">💵 السلف</div>' +
    '<div class="grid grid-2">' +
      '<div class="card"><div class="card-heading">➕ إعطاء سلفة</div>' +
        '<div class="field"><label>الموظف</label><select id="advEmployeeSelect"></select></div>' +
        '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ</label><input type="number" id="advAmount"></div>' +
        '<div class="field"><label>هتتخصم من حساب</label><select id="advTreasuryAccount"></select></div></div>' +
        '<button class="btn success block" style="margin-top:14px;" onclick="submitAdvance_()">تسجيل السلفة</button></div>' +
      '<div class="card"><div class="card-heading">✅ تسوية سلفة (كامل أو جزء)</div>' +
        '<div class="field"><label>الموظف</label><select id="advSettleEmployeeSelect"></select></div>' +
        '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ المدفوع</label><input type="number" id="advSettleAmount"></div>' +
        '<div class="field"><label>في حساب</label><select id="advSettleTreasuryAccount"></select></div></div>' +
        '<div class="hint" style="margin-top:8px;">لو دفع جزء بس، اكتبي المبلغ اللي دفعه فعلاً والباقي هيفضل عليه</div>' +
        '<button class="btn success block" style="margin-top:14px;" onclick="submitSettleAdvance_()">تسجيل التسوية</button></div>' +
    '</div>' +
    '<div class="card" style="margin-top:14px;"><div class="card-heading">أرصدة السلف الحالية</div><div id="advBalancesList" style="margin-top:10px;"></div></div>'
  );
  loadEmployees_();
  loadAdvanceBalances_();
  getTreasuryAccountsCached_().then(function (accounts) {
    ['advTreasuryAccount', 'advSettleTreasuryAccount'].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.innerHTML = treasuryAccountOptionsHtml_(accounts);
      refreshSelect_(id);
    });
  }).catch(function () { /* صامت */ });
}

function toggleAddEmployeeForm_() {
  var el = document.getElementById('addEmployeeFormWrap');
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

async function loadAdvanceBalances_() {
  try {
    const balances = await api.listEmployeeAdvanceBalances();
    const cur = state.settings.currency || 'جنيه';
    var __ht = document.getElementById('advBalancesList');
    if (!__ht) return;
    if (balances.length === 0) { __ht.innerHTML = emptyRow_('👤', 'مفيش سلف مفتوحة حاليًا'); return; }
    let totBal = 0;
    balances.forEach(function (b) { totBal += Number(b.balance || 0); });
    let hb = '<div class="table-wrap"><table><thead><tr><th>الموظف</th><th class="num">الرصيد المتبقي</th></tr></thead><tbody>';
    hb += balances.map(function (b) {
      return '<tr><td><b>' + escapeHtml_(b.employeeName) + '</b></td><td class="num"><span class="pill warning">' + formatMoney_(b.balance, cur) + '</span></td></tr>';
    }).join('');
    hb += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(balances.length) + ' موظف</td><td class="num">' + formatMoney_(totBal, cur) + '</td></tr></tfoot></table></div>';
    __ht.innerHTML = hb;
  } catch (err) { showErrorToast_(err); }
}

async function submitSettleAdvance_() {
  const employeeId = document.getElementById('advSettleEmployeeSelect').value;
  const amount = Number(document.getElementById('advSettleAmount').value);
  if (!employeeId || !amount) { showToast_('اختاري الموظف واكتبي المبلغ', 'error'); return; }
  try {
    await api.settleEmployeeAdvance({ username: state.user.username }, { employeeId: employeeId, amount: amount, treasuryAccountId: document.getElementById('advSettleTreasuryAccount').value });
    showToast_('تم تسجيل التسوية ✅', 'success');
    document.getElementById('advSettleAmount').value = ''; loadAdvanceBalances_();
  } catch (err) { showErrorToast_(err); }
}

async function submitEmployee_() {
  const payload = { name: document.getElementById('empName').value, jobTitle: document.getElementById('empJob').value, baseSalary: Number(document.getElementById('empSalary').value), phone: document.getElementById('empPhone').value };
  if (!payload.name || !payload.baseSalary) { showToast_('الاسم والراتب مطلوبين', 'error'); return; }
  try { await api.addEmployee({ username: state.user.username }, payload); showToast_('تم إضافة الموظف ✅', 'success'); renderHrPage(); }
  catch (err) { showErrorToast_(err); }
}

async function loadEmployees_() {
  try {
    const employees = await api.listEmployees(true);
    const cur = state.settings.currency || 'جنيه';
    var __ht = document.getElementById('employeesList');
    if (__ht) {
      if (employees.length === 0) {
        __ht.innerHTML = emptyRow_('👥', 'لا يوجد موظفين بعد');
      } else {
        let totSal = 0;
        employees.forEach(function (e) { totSal += Number(e.baseSalary || 0); });
        let he = '<div class="table-wrap"><table><thead><tr><th>الموظف</th><th>الوظيفة</th><th>التليفون</th><th class="num">الراتب الأساسي</th></tr></thead><tbody>';
        he += employees.map(function (e) {
          return '<tr><td><b>' + escapeHtml_(e.name) + '</b></td><td>' + escapeHtml_(e.jobTitle || '—') + '</td>' +
            '<td dir="ltr" style="text-align:right;">' + escapeHtml_(e.phone || '—') + '</td>' +
            '<td class="num">' + formatMoney_(e.baseSalary, cur) + '</td></tr>';
        }).join('');
        he += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(employees.length) + ' موظف</td><td></td><td></td>' +
          '<td class="num">' + formatMoney_(totSal, cur) + '</td></tr></tfoot></table></div>';
        __ht.innerHTML = he;
      }
    }
    const options = employees.map(function (e) { return '<option>' + escapeHtml_(e.name) + '</option>'; }).join('');
    const optionsWithId = employees.map(function (e) { return '<option value="' + escapeHtml_(e.id) + '">' + escapeHtml_(e.name) + '</option>'; }).join('');
    var __ht = document.getElementById('advEmployeeSelect'); if (__ht) __ht.innerHTML = options;
    refreshSelect_('advEmployeeSelect');
    var __ht = document.getElementById('advSettleEmployeeSelect'); if (__ht) __ht.innerHTML = optionsWithId;
    refreshSelect_('advSettleEmployeeSelect');
  } catch (err) { showErrorToast_(err); }
}

async function submitAdvance_() {
  const amount = Number(document.getElementById('advAmount').value);
  const treasuryAccountId = document.getElementById('advTreasuryAccount').value || null;
  if (!amount) { showToast_('المبلغ مطلوب', 'error'); return; }
  try {
    await api.addEmployeeAdvance({ username: state.user.username }, document.getElementById('advEmployeeSelect').value, amount, treasuryAccountId);
    showToast_('تم تسجيل السلفة ✅', 'success'); loadAdvanceBalances_();
  } catch (err) { showErrorToast_(err); }
}

async function runSalaries_() {
  const monthLabel = new Date().toISOString().slice(0, 7);
  try { const res = await api.runMonthlySalaries({ username: state.user.username }, monthLabel); showToast_('تم تجهيز مرتبات ' + res.count + ' موظف ✅', 'success'); loadSalaries_(monthLabel); }
  catch (err) { showErrorToast_(err); }
}

async function loadSalaries_(monthLabel) {
  try {
    const salaries = await api.listSalaries(monthLabel);
    const cur = state.settings.currency || 'جنيه';
    var __ht = document.getElementById('salariesList');
    if (!__ht) return;
    if (salaries.length === 0) { __ht.innerHTML = emptyRow_('💰', 'لسه ما جهزتيش مرتبات الشهر ده'); return; }
    let totNet = 0, totPaid = 0, totRem = 0;
    salaries.forEach(function (s) { totNet += Number(s.net || 0); totPaid += Number(s.paidAmount || 0); totRem += Number(s.remaining || 0); });
    let hs = '<div class="table-wrap"><table><thead><tr>' +
      '<th>الموظف</th><th class="num">الصافي</th><th class="num">المدفوع</th><th class="num">المتبقي</th><th>الحالة</th><th>صرف</th>' +
      '</tr></thead><tbody>';
    hs += salaries.map(function (s) {
      const pill = s.paid === 'نعم' ? '<span class="pill success">مدفوع بالكامل ✅</span>'
        : (Number(s.paidAmount || 0) > 0 ? '<span class="pill warning">مدفوع جزء</span>' : '<span class="pill">لم يُدفع</span>');
      const payBtn = s.paid === 'نعم' ? '—'
        : '<button class="btn sm" onclick="paySalaryUI_(\'' + monthLabel + '\', \'' + String(s.employeeName).replace(/'/g, '') + '\', ' + s.remaining + ')">💳 صرف</button>';
      return '<tr><td><b>' + escapeHtml_(s.employeeName) + '</b></td>' +
        '<td class="num">' + formatMoney_(s.net, cur) + '</td>' +
        '<td class="num">' + formatMoney_(s.paidAmount || 0, cur) + '</td>' +
        '<td class="num">' + formatMoney_(s.remaining || 0, cur) + '</td>' +
        '<td>' + pill + '</td><td style="white-space:nowrap;">' + payBtn + '</td></tr>';
    }).join('');
    hs += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(salaries.length) + ' موظف</td>' +
      '<td class="num">' + formatMoney_(totNet, cur) + '</td>' +
      '<td class="num">' + formatMoney_(totPaid, cur) + '</td>' +
      '<td class="num">' + formatMoney_(totRem, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
    __ht.innerHTML = hs;
  } catch (err) { showErrorToast_(err); }
}

async function paySalaryUI_(monthLabel, employeeName, remaining) {
  const accounts = await getTreasuryAccountsCached_().catch(function () { return []; });
  const cur = state.settings.currency || 'جنيه';
  openModal('صرف مرتب ' + employeeName, monthLabel + ' — المتبقي: ' + formatMoney_(remaining, cur),
    '<div class="field"><label>المبلغ اللي هتدفعه دلوقتي (ممكن جزء بس)</label><input type="number" id="modalSalaryPayAmount" value="' + remaining + '"></div>' +
    '<div class="field" style="margin-top:10px;"><label>هيتخصم من حساب</label><select id="modalSalaryTreasuryAccount">' + treasuryAccountOptionsHtml_(accounts) + '</select></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="confirmPaySalary_(\'' + monthLabel + '\', \'' + employeeName.replace(/'/g, '') + '\')">✅ تأكيد الصرف</button>');
}

async function confirmPaySalary_(monthLabel, employeeName) {
  const treasuryAccountId = document.getElementById('modalSalaryTreasuryAccount').value || null;
  const amount = Number(document.getElementById('modalSalaryPayAmount').value);
  if (!amount) { showToast_('اكتبي المبلغ', 'error'); return; }
  try {
    await api.paySalary({ username: state.user.username }, monthLabel, employeeName, treasuryAccountId, amount);
    closeModal(); showToast_('تم صرف المرتب ✅', 'success'); loadSalaries_(monthLabel);
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// المخازن + المستخدمون والصلاحيات + الإعدادات
// ============================================================
async function renderWarehousesPage() {
  try {
    const warehouses = await api.getWarehouses();
    let html = '<div>' +
      '<div class="card"><div class="card-heading">🏬 مخزن جديد</div>' +
      '<div class="card-desc">لو عندك مخزن واحد بس، مش لازم تضيف تاني.</div>' +
      '<div class="form-grid"><div class="field"><label>اسم المخزن <span class="req">*</span></label><input type="text" id="whName"></div>' +
      '<div class="field"><label>الموقع</label><input type="text" id="whLocation"></div></div>' +
      '<div class="field" style="margin-top:14px;"><label>الوصف</label><input type="text" id="whDesc"></div>' +
      '<label style="display:flex; align-items:center; gap:7px; font-size:12.5px; font-weight:700; color:var(--text-dim); margin-top:14px; cursor:pointer;">' +
      '<input type="checkbox" id="whIsDefaultOnline" style="width:auto;"> المخزن الافتراضي لأوردرات الأونلاين</label>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitWarehouse_()">➕ إضافة مخزن</button></div>' +
      '</div><div class="card" style="margin-top:14px;"><div class="card-heading">📋 المخازن الحالية <span class="pill info">' + fmtNum_(warehouses.length) + '</span></div>';
    html += warehouses.length === 0 ? emptyRow_('🏬', 'لسه مفيش مخازن مسجلة') :
      '<div class="table-wrap" style="margin-top:12px;"><table><thead><tr><th>المخزن</th><th>الكود</th><th>الموقع</th><th>الوصف</th><th>افتراضي أونلاين</th></tr></thead><tbody>' +
      warehouses.map(function (w) {
        return '<tr><td><b>' + escapeHtml_(w.name) + '</b></td>' +
          '<td>' + (w.code ? '<span class="pill info">' + escapeHtml_(w.code) + '</span>' : '—') + '</td>' +
          '<td>' + escapeHtml_(w.location || '—') + '</td>' +
          '<td>' + escapeHtml_(w.description || w.desc || '—') + '</td>' +
          '<td>' + (w.isDefaultOnline ? '<span class="pill success">افتراضي أونلاين</span>' : '—') + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><td colspan="5">الإجمالي · ' + fmtNum_(warehouses.length) + ' مخزن</td></tr></tfoot></table></div>';
    html += '</div></div>';

    if (warehouses.length >= 2) {
      html += '<div class="section-title">🔁 نقل مخزون بين المخازن</div><div class="card">' +
        '<div class="form-grid"><div class="field"><label>من مخزن</label><select id="stFrom">' + warehouses.map(function (w) { return '<option value="' + w.id + '">' + w.name + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>إلى مخزن</label><select id="stTo">' + warehouses.map(function (w) { return '<option value="' + w.id + '">' + w.name + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="field" style="margin-top:10px;"><label>كود الصنف</label><input type="text" id="stVariantCode" placeholder="مثال: 21001-AH-M"></div>' +
        '<div class="field" style="margin-top:10px;"><label>الكمية</label><input type="number" id="stQty"></div>' +
        '<div class="field" style="margin-top:10px;"><label>ملاحظة</label><input type="text" id="stNotes"></div>' +
        '<button class="btn block" style="margin-top:16px;" onclick="submitStockTransfer_()">🔁 نقل</button></div>';
    }

    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function submitStockTransfer_() {
  const fromId = document.getElementById('stFrom').value, toId = document.getElementById('stTo').value;
  const variantCode = document.getElementById('stVariantCode').value.trim(), qty = Number(document.getElementById('stQty').value);
  if (fromId === toId) { showToast_('اختاري مخزنين مختلفين', 'error'); return; }
  if (!variantCode || !qty) { showToast_('كود الصنف والكمية مطلوبين', 'error'); return; }
  try {
    await api.transferStock({ username: state.user.username }, {
      fromWarehouseId: fromId, toWarehouseId: toId, items: [{ variant_code: variantCode, qty: qty }],
      notes: document.getElementById('stNotes').value
    });
    showToast_('تم النقل ✅', 'success');
    renderWarehousesPage();
  } catch (err) { api.logRefused('stock_transfer', Object.assign({ error: String((err && err.message) || err) }, { variantCode: variantCode, qty: qty, from: fromId, to: toId })); showErrorToast_(err); }
}

async function submitWarehouse_() {
  const payload = { name: document.getElementById('whName').value.trim(), location: document.getElementById('whLocation').value, description: document.getElementById('whDesc').value, isDefaultOnline: document.getElementById('whIsDefaultOnline').checked };
  if (!payload.name) { showToast_('اسم المخزن مطلوب', 'error'); return; }
  try { await api.addWarehouse({ username: state.user.username }, payload); showToast_('تم إضافة المخزن ✅', 'success'); renderWarehousesPage(); }
  catch (err) { showErrorToast_(err); }
}

const PERMISSION_MODULES = ['Dashboard', 'POS', 'Sales', 'Inventory', 'Expenses', 'Suppliers', 'Orders', 'Invoices', 'Capital', 'PettyCash', 'Reports', 'HR', 'Users', 'Settings'];
const PERMISSION_MODULE_LABELS = { Dashboard: 'الداشبورد', POS: 'الكاشير', Sales: 'المبيعات', Inventory: 'المخزون', Expenses: 'المصروفات', Suppliers: 'الموردون', Orders: 'الأوردرات', Invoices: 'الفواتير', Capital: 'رأس المال', PettyCash: 'العهدة', Reports: 'التقارير', HR: 'الموارد البشرية', Users: 'المستخدمون', Settings: 'الإعدادات' };

async function renderUsersPage() {
  try {
    const users = await api.listUsers();
    let html = '<div class="card"><div class="card-row"><div class="card-heading">🔐 المستخدمون</div><button class="btn" onclick="openAddUserModal_()">➕ إضافة مستخدم جديد</button></div>' +
      '<div class="table-wrap" style="margin-top:16px;"><table><thead><tr><th>اليوزرنيم</th><th>الاسم</th><th>الدور</th><th>الحالة</th><th></th></tr></thead><tbody>';
    users.forEach(function (u) {
      const isSelf = u.username === state.user.username;
      html += '<tr><td>' + u.username + '</td><td>' + u.fullName + '</td><td><span class="pill info">' + u.role + '</span></td>' +
        '<td><span class="pill ' + (u.active === 'نعم' ? 'success' : 'danger') + '">' + u.active + '</span></td>' +
        '<td style="display:flex; gap:6px;">' +
        (u.role !== 'أدمن' ? '<button class="btn sm secondary" onclick=\'openEditPermissionsModal_(' + JSON.stringify(u.username) + ', ' + JSON.stringify(u.permissions) + ')\'>الصلاحيات</button>' : '') +
        (!isSelf ? '<button class="btn sm danger" onclick=\'confirmDeleteUser_(' + JSON.stringify(u.id) + ', ' + JSON.stringify(u.username) + ')\'>حذف</button>' : '') +
        '</td></tr>';
    });
    html += '</tbody></table></div></div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

function openAddUserModal_() {
  openModal('إضافة مستخدم جديد', 'اختار دور المستخدم — هتقدر تظبط صلاحياته بالتفصيل بعدين',
    '<div class="field"><label>اليوزرنيم <span class="req">*</span></label><input type="text" id="newUserUsername"></div>' +
    '<div class="field" style="margin-top:12px;"><label>الاسم الكامل</label><input type="text" id="newUserFullName"></div>' +
    '<div class="field" style="margin-top:12px;"><label>كلمة المرور <span class="req">*</span></label><input type="password" id="newUserPassword"></div>' +
    '<div class="field" style="margin-top:12px;"><label>الدور</label><input type="text" id="newUserRole" list="rolesList" placeholder="اختاري من القائمة أو اكتبي أي مسمى تاني" value="بائع"><datalist id="rolesList"><option value="بائع"><option value="كاشير"><option value="محاسب"><option value="شريك"><option value="أدمن"></datalist></div>' +
    '<div class="hint" style="margin-top:6px; font-size:12px; color:var(--text-dim);">"أدمن" بياخد كل الصلاحيات تلقائي، و"شريك" بيشوف كل حاجة (عرض) افتراضيًا. أي دور تاني (محاسب، بائع، أو أي مسمى تكتبيه) بيبدأ مخفي بالكامل وإنتي اللي بتفتحيله الصلاحيات المطلوبة بعدين.</div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn" onclick="submitNewUser_()">إضافة</button>');
}

async function submitNewUser_() {
  const roleValue = document.getElementById('newUserRole').value.trim();
  const payload = { username: document.getElementById('newUserUsername').value.trim(), fullName: document.getElementById('newUserFullName').value, password: document.getElementById('newUserPassword').value, role: roleValue || 'بائع', permissions: {} };
  if (!payload.username || !payload.password) { showToast_('اليوزرنيم وكلمة المرور مطلوبين', 'error'); return; }
  try { await api.createUser(state.user.username, payload); closeModal(); showToast_('تم إضافة المستخدم ✅', 'success'); renderUsersPage(); }
  catch (err) { showErrorToast_(err); }
}

function confirmDeleteUser_(userId, username) {
  openModal('حذف المستخدم', 'متأكدة إنك عايزة تمسحي "' + username + '"؟ الحساب هيتمسح نهائيًا ومش هيقدر يدخل تاني.', '',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="submitDeleteUser_(\'' + userId + '\')">حذف نهائي</button>');
}

async function submitDeleteUser_(userId) {
  try { await api.deleteUser(userId); closeModal(); showToast_('تم حذف المستخدم ✅', 'success'); renderUsersPage(); }
  catch (err) { showErrorToast_(err); }
}

function openEditPermissionsModal_(username, currentPermissions) {
  const rows = PERMISSION_MODULES.map(function (m) {
    const current = currentPermissions[m] || 'مخفي';
    return '<div class="list-item"><span>' + PERMISSION_MODULE_LABELS[m] + '</span><select id="perm_' + m + '" style="width:130px;">' +
      '<option value="مخفي"' + (current === 'مخفي' ? ' selected' : '') + '>مخفي</option>' +
      '<option value="عرض"' + (current === 'عرض' ? ' selected' : '') + '>عرض فقط</option>' +
      '<option value="تعديل"' + (current === 'تعديل' ? ' selected' : '') + '>تعديل كامل</option></select></div>';
  }).join('');
  openModal('صلاحيات ' + username, 'حدد مستوى الوصول لكل قسم', '<div style="max-height:340px; overflow-y:auto;">' + rows + '</div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn" onclick="submitPermissions_(\'' + username + '\')">حفظ الصلاحيات</button>');
}

async function submitPermissions_(username) {
  const newPermissions = {};
  PERMISSION_MODULES.forEach(function (m) { newPermissions[m] = document.getElementById('perm_' + m).value; });
  try { await api.updateUserPermissions(state.user.username, username, newPermissions); closeModal(); showToast_('تم تحديث الصلاحيات ✅', 'success'); renderUsersPage(); }
  catch (err) { api.logRefused('update_permissions', Object.assign({ error: String((err && err.message) || err) }, { target: username })); showErrorToast_(err); }
}

async function renderSettingsPage() {
  try {
    const s = await api.getSettings();
    const treasuryAccounts = await getTreasuryAccountsCached_().catch(function () { return []; });
    setContent_('<div class="card" style="max-width:760px;"><div class="card-heading">⚙️ إعدادات النظام</div><div class="form-grid" style="margin-top:10px;">' +
      field_('اسم البراند', 'setBrandName', s.brandName) + field_('رابط اللوجو', 'setLogoUrl', s.logoUrl) +
      '<div class="field"><label>أيقونة المنتج الافتراضية (لما يكون بدون صورة)</label><select id="setProductIcon">' +
        ['📦','👕','👖','👟','🔧','🚗','🏍️','💊','📱','🛋️','🍽️','💄'].map(function (ic) {
          return '<option value="' + ic + '"' + ((s.productIcon || '📦') === ic ? ' selected' : '') + '>' + ic + '</option>';
        }).join('') +
      '</select></div>' +
      field_('العملة', 'setCurrency', s.currency) +
      '<div class="field"><label>الحساب الافتراضي (كاش/بنك)</label><select id="setDefaultTreasuryAccount"><option value="">بدون افتراضي</option>' +
        treasuryAccounts.map(function (t) { return '<option value="' + t.id + '"' + (t.id === s.defaultTreasuryAccountId ? ' selected' : '') + '>' + t.name + ' (' + t.type + ')</option>'; }).join('') +
      '</select></div>' +
      field_('EasyOrders API Key', 'setEasyOrdersApiKey', s.easyOrdersApiKey) + field_('EasyOrders Secret', 'setEasyOrdersSecret', s.easyOrdersSecret) +
      field_('حد التنبيه الافتراضي للمخزون', 'setLowStockThresholdDefault', s.lowStockThresholdDefault) +
      '</div><div class="hint" style="margin-top:8px;">الحساب الافتراضي بيبقى محدد تلقائي في كل مكان في البرنامج فيه اختيار حساب (بيعة، مصروف، شراء...) — تقدري تغيريه وقت العملية نفسها عادي لو محتاجة.</div>' +
      '<button class="btn success block" style="margin-top:20px;" onclick="saveSettings_()">💾 حفظ الإعدادات</button>' +
      '<button class="btn secondary block" style="margin-top:10px;" onclick="openApplyThresholdModal_()">🔄 تطبيق الحد على الأصناف الموجودة</button>' +
      '<div class="hint" style="margin-top:6px;">الرقم فوق هو حد التنبيه الافتراضي للمنتجات الجديدة بس. الزرار ده بيوريك كام صنف عنده حد خاص بيه وكام لسه على الافتراضي، وتختاري تطبّقيه على الكل ولا على اللي لسه على الافتراضي بس.</div></div>' +
      '<div class="card" style="max-width:760px; margin-top:16px;"><div class="card-heading">📦 نسخة احتياطية من البيانات</div>' +
      '<div class="hint">تنزيل نسخة من كل بيانات البرنامج (منتجات، مبيعات، حسابات، عملاء...) كملف واحد على جهازك — تقدري تحتفظي بيه أو ترفعيه على برنامج تاني فاضي لنفس النظام لاسترجاع البيانات.</div>' +
      '<button class="btn secondary block" style="margin-top:12px;" onclick="downloadBackup_()">⬇️ تنزيل نسخة احتياطية</button>' +
      '<div class="field" style="margin-top:16px;"><label>استرجاع نسخة (اختاري الملف)</label><input type="file" id="restoreFileInput" accept=".json"></div>' +
      '<button class="btn danger block" style="margin-top:8px;" onclick="restoreBackup_()">⬆️ استرجاع من الملف</button>' +
      '<div id="backupReportBox" style="margin-top:12px;"></div>' +
      '<div class="hint" style="margin-top:10px; color:var(--warning);">⚠️ الاسترجاع بيحط البيانات فوق الموجود حاليًا (upsert) — الأفضل تستخدميه بس على برنامج فاضي جديد. حسابات الدخول (المستخدمون) مش بترجع تلقائي، لازم تتضاف يدويًا من "المستخدمون" بعد الاسترجاع.</div>' +
      '</div>');
  } catch (err) { showErrorToast_(err); }
}

async function downloadBackup_() {
  try {
    showToast_('جاري تجهيز النسخة... ممكن ياخد لحظات', 'success');
    const backup = await api.exportFullBackup();
    const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url; a.download = 'نسخة-احتياطية-' + dateStr + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast_('تم تنزيل النسخة الاحتياطية ✅', 'success');
  } catch (err) { showErrorToast_(err); }
}

async function restoreBackup_() {
  const fileInput = document.getElementById('restoreFileInput');
  if (!fileInput.files || fileInput.files.length === 0) { showToast_('اختاري ملف النسخة الاحتياطية الأول', 'error'); return; }
  const file = fileInput.files[0];
  try {
    const text = await file.text();
    const backupData = JSON.parse(text);
    showToast_('جاري الاسترجاع... متقفليش الصفحة', 'success');
    const report = await api.restoreFromBackup(backupData);
    const box = document.getElementById('backupReportBox');
    box.innerHTML = '<div class="card-heading">نتيجة الاسترجاع</div>' + report.map(function (r) {
      const ok = r.status.indexOf('خطأ') === -1;
      return '<div class="list-item"><span>' + r.table + '</span><span class="pill ' + (ok ? 'success' : 'danger') + '">' + r.status + '</span></div>';
    }).join('');
    showToast_('تم الاسترجاع ✅ راجعي التفاصيل تحت', 'success');
  } catch (err) { showErrorToast_(err); }
}

function field_(label, id, value, type) { return '<div class="field"><label>' + label + '</label><input type="' + (type || 'text') + '" id="' + id + '" value="' + (value || '') + '"></div>'; }
function selectField_(label, id, value, options) {
  const opts = options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === value ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
  return '<div class="field"><label>' + label + '</label><select id="' + id + '">' + opts + '</select></div>';
}

async function saveSettings_() {
  const payload = {
    brandName: document.getElementById('setBrandName').value, logoUrl: document.getElementById('setLogoUrl').value,
    productIcon: document.getElementById('setProductIcon').value,
    currency: document.getElementById('setCurrency').value,
    defaultTreasuryAccountId: document.getElementById('setDefaultTreasuryAccount').value,
    easyOrdersApiKey: document.getElementById('setEasyOrdersApiKey').value, easyOrdersSecret: document.getElementById('setEasyOrdersSecret').value,
    lowStockThresholdDefault: document.getElementById('setLowStockThresholdDefault').value
  };
  try {
    await api.updateSettingsBulk({ username: state.user.username }, payload);
    showToast_('تم حفظ الإعدادات ✅', 'success');
    state.settings = Object.assign(state.settings, payload); applySettingsToUI();
  } catch (err) { showErrorToast_(err); }
}

// حد التنبيه الافتراضي: بيحفظ لكل صنف لوحده، والزرار ده بيعرض الأول إيه اللي هيتغيّر
// وقبل ما يلمس أي صنف بيخلي المستخدم يختار: الكل، ولا اللي لسه على الافتراضي بس.
async function thresholdApplyStats_() {
  const savedDefault = Number((state.settings && state.settings.lowStockThresholdDefault) || 5);
  const idx = await api.getInventoryIndex();
  const out = { savedDefault: savedDefault, total: 0, onDefault: 0, custom: 0, all: [], onDef: [] };
  Object.keys(idx.products).forEach(function (k) {
    const p = idx.products[k];
    (p.variants || []).forEach(function (v) {
      const row = { code: v.code, specialPrice: v.specialPrice, product: p.name, threshold: Number(v.lowStockThreshold) };
      out.total++;
      out.all.push(row);
      if (row.threshold === savedDefault) { out.onDefault++; out.onDef.push(row); }
      else out.custom++;
    });
  });
  return out;
}

async function applyThresholdToList_(list, newVal) {
  let done = 0;
  const failed = [];
  for (let i = 0; i < list.length; i++) {
    try {
      await api.updateVariant({ username: state.user.username }, list[i].code, { specialPrice: list[i].specialPrice, lowStockThreshold: newVal });
      done++;
    } catch (err) { failed.push(list[i].code); }
  }
  try {
    await api.updateSetting({ username: state.user.username }, 'lowStockThresholdDefault', newVal);
    if (state.settings) state.settings.lowStockThresholdDefault = newVal;
  } catch (err) { failed.push('setting'); }
  return { done: done, failed: failed };
}

function thresholdResultToast_(res, newVal) {
  if (res.failed.length === 0) {
    showToast_('تم تطبيق الحد ' + fmtNum_(newVal) + ' على ' + fmtNum_(res.done) + ' صنف ✅', 'success');
  } else {
    showToast_('تم على ' + fmtNum_(res.done) + ' صنف، وفشل ' + fmtNum_(res.failed.length) + ' (' + res.failed.slice(0, 3).join(', ') + ')', 'error');
  }
}

async function openApplyThresholdModal_() {
  const el = document.getElementById('setLowStockThresholdDefault');
  const newVal = Number(el && el.value);
  if (!newVal || newVal < 0) { showToast_('اكتب حد أدنى صحيح الأول', 'error'); return; }
  let st;
  try { st = await thresholdApplyStats_(); } catch (err) { showErrorToast_(err); return; }
  // مفيش ولا صنف بحد خاص بيه: مفيش حاجة ممكن تضيع، فنطبّق على طول من غير سؤال
  if (st.custom === 0) {
    if (st.total === 0) { showToast_('مفيش أصناف عندها حد لسه', 'info'); return; }
    const res = await applyThresholdToList_(st.all, newVal);
    thresholdResultToast_(res, newVal);
    try { await loadInventoryBaseData_(); } catch (e) {}
    if (state.currentPage === 'settings') renderSettingsPage();
    return;
  }
  const body =
    '<div class="hint">الحد الافتراضي المحفوظ حاليًا: <b>' + fmtNum_(st.savedDefault) + '</b> · القيمة اللي هتتطبق: <b>' + fmtNum_(newVal) + '</b></div>' +
    '<div class="card" style="margin-top:10px; background:var(--surface-2); padding:10px; font-size:13px;">' +
      '<div>أصناف عندها حد خاص بيها: <b>' + fmtNum_(st.custom) + '</b></div>' +
      '<div style="margin-top:4px;">أصناف لسه على الحد الافتراضي: <b>' + fmtNum_(st.onDefault) + '</b></div>' +
    '</div>' +
    '<label class="field-row" style="margin-top:12px; display:flex; align-items:flex-start; gap:8px;"><input type="radio" name="thrScope" value="default_only" checked><span>الأصناف اللي لسه على الحد الافتراضي بس (' + fmtNum_(st.onDefault) + ') — اللي ظبطتلها حد خاص مش هيتغيّر</span></label>' +
    '<label class="field-row" style="margin-top:8px; display:flex; align-items:flex-start; gap:8px;"><input type="radio" name="thrScope" value="all"><span>كل الأصناف (' + fmtNum_(st.total) + ') — ده هيستبدل الحدود اللي ظبطتها بإيدك كمان</span></label>';
  openModal('🔄 تطبيق الحد الأدنى للمخزون',
    'هيتغيّر الحد للأصناف اللي تختاريها بس، وكل تغيير بيتسجل في سجل العمليات.',
    body,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button>' +
    '<button class="btn success" onclick="submitApplyThreshold_(' + newVal + ')">تطبيق</button>');
}

async function submitApplyThreshold_(newVal) {
  const picked = document.querySelector('input[name="thrScope"]:checked');
  const scope = picked ? picked.value : 'default_only';
  let st;
  try { st = await thresholdApplyStats_(); } catch (err) { showErrorToast_(err); return; }
  const list = scope === 'all' ? st.all : st.onDef;
  if (list.length === 0) { closeModal(); showToast_('مفيش أصناف محتاجة تغيير', 'info'); return; }
  const res = await applyThresholdToList_(list, newVal);
  closeModal();
  thresholdResultToast_(res, newVal);
  try { await loadInventoryBaseData_(); } catch (e) {}
  if (state.currentPage === 'settings') renderSettingsPage();
}

// ============================================================
// التنبيهات + Helpers عامة + بداية التشغيل
// ============================================================
async function refreshNotifications() {
  try {
    const computed = await api.getNotifications();
    let dbNotifs = [];
    try { dbNotifs = await api.getDbNotifications(); } catch (e) { /* الجدول لسه مش موجود لو الدفعة 4 مش اتشغلت */ }
    const merged = dbNotifs.map(function (n) { return { type: 'db', severity: 'info', message: n.title + (n.body ? ' — ' + n.body : ''), time: n.time, id: n.id, linkPage: n.linkPage }; }).concat(computed);
    const badge = document.getElementById('notifBadge');
    if (merged.length > 0) { badge.style.display = 'flex'; badge.textContent = merged.length > 9 ? '9+' : merged.length; }
    else badge.style.display = 'none';
    window.__notifications = merged;
  } catch (err) { /* صامت — التنبيهات مش حرجة */ }
}

function toggleNotifications() {
  const dropdown = document.getElementById('notifDropdown');
  if (dropdown.style.display === 'block') { dropdown.style.display = 'none'; return; }
  const notifs = window.__notifications || [];
  dropdown.style.display = 'block';
  dropdown.innerHTML = '<div class="notif-header" style="display:flex; align-items:center; justify-content:space-between;"><span>🔔 التنبيهات</span>' +
    (notifs.length > 0 ? '<span style="font-size:11.5px; color:var(--accent); cursor:pointer; font-weight:600;" onclick="markAllNotificationsRead_()">قراءة الكل ✓</span>' : '') + '</div>' + (
    notifs.length === 0 ? '<div class="empty-state" style="padding:24px;"><span class="emoji" style="font-size:22px;">✅</span><div class="msg" style="font-size:12px;">مفيش تنبيهات جديدة</div></div>' :
    notifs.map(function (n) {
      const clickable = n.id ? ' style="cursor:pointer;" onclick="onNotifClick_(\'' + n.id + '\', ' + (n.linkPage ? '\'' + n.linkPage + '\'' : 'null') + ')"' : '';
      return '<div class="notif-item"' + clickable + '><div class="notif-dot ' + n.severity + '"></div><div><div class="notif-text">' + n.message + '</div>' + (n.time ? '<div class="notif-time">' + formatDateTime_(n.time) + '</div>' : '') + '</div></div>';
    }).join('')
  );
}

async function markAllNotificationsRead_() {
  try {
    await api.markAllNotificationsRead();
    document.getElementById('notifDropdown').style.display = 'none';
    refreshNotifications();
    showToast_('تم تحديد الكل كمقروء ✅', 'success');
  } catch (err) { showErrorToast_(err); }
}

async function onNotifClick_(id, linkPage) {
  try { await api.markNotificationRead(id); } catch (e) {}
  var __ht = document.getElementById('notifDropdown'); if (__ht) __ht.style.display = 'none';
  refreshNotifications();
  if (linkPage) navigate(linkPage);
}

document.addEventListener('click', function (e) {
  const dropdown = document.getElementById('notifDropdown');
  if (!dropdown) return;
  if (dropdown.style.display === 'block' && !dropdown.contains(e.target) && !e.target.closest('.icon-btn')) dropdown.style.display = 'none';
});

function fmtNum_(n) { return (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function formatMoney_(amount, currency) { return fmtNum_(amount) + ' ' + (currency || ''); }
// بتقرب أي نسبة مئوية لأقرب رقم صحيح للعرض بس (زي نسب الشراكة وهوامش الربح)
// عشان متظهرش كسور طويلة زي 33.333333333336% على الشاشة
function roundPct_(n) { return Math.round(Number(n) || 0); }
// بتبني "اسم المنتج — اللون المقاس" لكن بس لو فيه لون أو مقاس فعلاً، عشان متطلعش شرطة فاضية زي "الاسم — "
function variantLabel_(name, color, size) {
  const extra = [color, size].filter(function (v) { return v && String(v).trim() !== ''; }).join(' ');
  return extra ? (name + ' — ' + extra) : name;
}

// ------------------------------------------------------------
// تصدير أي بيانات لملف Excel حقيقي (.xlsx). rows: مصفوفة أوبچكتات،
// headers: [{key,label}]
// ------------------------------------------------------------
function exportToExcel_(filename, headers, rows) {
  if (!rows || rows.length === 0) { showToast_('مفيش بيانات تتصدّر', 'error'); return; }
  if (typeof XLSX === 'undefined') { showToast_('مكتبة تصدير الإكسل لسه بتحمّل، جرب تاني بعد شوية', 'error'); return; }
  const aoa = [headers.map(function (h) { return h.label; })];
  rows.forEach(function (row) {
    aoa.push(headers.map(function (h) { const v = row[h.key]; return v === null || v === undefined ? '' : v; }));
  });
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = headers.map(function (h) { return { wch: Math.max(12, h.label.length + 4) }; });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : filename + '.xlsx');
  showToast_('تم تصدير الملف ✅', 'success');
}
function formatDate_(d) {
  try {
    if (!d) return '';
    if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return '';
    const p2 = function (n) { return String(n).padStart(2, '0'); };
    return dt.getFullYear() + '-' + p2(dt.getMonth() + 1) + '-' + p2(dt.getDate());
  } catch (e) { return ''; }
}

function normalizeIsoDate_(v) {
  const s = String(v || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  if (m) {
    const d = Number(m[1]), mo = Number(m[2]), y = m[3];
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) {
      return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    }
  }
  return '';
}

function normalizeAllDateInputs_() {
  Array.prototype.forEach.call(document.querySelectorAll('input[data-date-iso]'), function (el) {
    const v = normalizeIsoDate_(el.value);
    if (v !== el.value) el.value = v;
  });
}

document.addEventListener('change', function (ev) {
  const t = ev.target;
  if (t && t.tagName === 'INPUT' && t.getAttribute && t.getAttribute('data-date-iso')) t.value = normalizeIsoDate_(t.value);
});

if (typeof MutationObserver === 'function') {
  new MutationObserver(function () { normalizeAllDateInputs_(); }).observe(document.documentElement, { childList: true, subtree: true });
}

function formatDateTime_(d) {
  try {
    if (!d) return '';
    let out;
    if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
      out = d + ' 00:00';
    } else {
      const dt = new Date(d);
      if (isNaN(dt.getTime())) return '';
      const p2 = function (n) { return String(n).padStart(2, '0'); };
      out = formatDate_(d) + ' ' + p2(dt.getHours()) + ':' + p2(dt.getMinutes());
    }
    // LTR isolate: a value with a space inside an RTL cell gets reordered by the bidi algorithm
    return '\u2066' + out + '\u2069';
  } catch (e) { return ''; }
}

function showToast_(message, type) {
  if (type === 'success') clearDraftsForCurrentPage_();
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast ' + (type || '');
  const icon = type === 'success' ? '✅' : (type === 'error' ? '⚠️' : 'ℹ️');
  toast.innerHTML = '<span>' + icon + '</span><span>' + message + '</span>';
  container.appendChild(toast);
  setTimeout(function () { toast.classList.add('fadeout'); setTimeout(function () { toast.remove(); }, 300); }, 3200);
}
function showErrorToast_(err) { showToast_('حصل خطأ: ' + (err.message || err), 'error'); console.error(err); }

// ------------------------------------------------------------
// بداية التشغيل
// ------------------------------------------------------------
window.addEventListener('DOMContentLoaded', async function () {
  applyPublicBranding();
  try {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) await bootApp();
    else { var __ht = document.getElementById('loginScreen'); if (__ht) __ht.style.display = 'flex'; }
  } catch (err) {
    console.error(err);
    var __ht2 = document.getElementById('loginScreen'); if (__ht2) __ht2.style.display = 'flex';
  } finally {
    var __splash = document.getElementById('splashScreen'); if (__splash) __splash.remove();
  }

  document.getElementById('loginPassword').addEventListener('keydown', function (e) { if (e.key === 'Enter') handleLogin(); });
  setInterval(function () { if (state.user) refreshNotifications(); }, 90000);

  setupGlobalBarcodeScanner_();
});

// ------------------------------------------------------------
// سكانر باركود عام — بيشتغل طول ما إنتي في شاشة الكاشير حتى لو
// المؤشر مش واقف في خانة البحث بالظبط. بيميّز سكان الباركود عن
// الكتابة العادية عن طريق سرعة الحروف (السكانر بيكتب أسرع بكتير
// من أي إنسان)، وبيتجاهل الكتابة العادية في خانات زي الاسم/التليفون/الخصم
// ------------------------------------------------------------
function setupGlobalBarcodeScanner_() {
  let buffer = '';
  let lastKeyTime = 0;
  const FAST_KEY_THRESHOLD_MS = 60;
  const IGNORE_INPUT_IDS = ['posCustomerName', 'posCustomerPhone', 'posDiscount'];

  document.addEventListener('keydown', function (e) {
    if (state.currentPage !== 'pos') { buffer = ''; return; }
    const active = document.activeElement;
    const activeId = active ? active.id : '';
    if (IGNORE_INPUT_IDS.indexOf(activeId) !== -1) { buffer = ''; return; }
    if (active && active.tagName === 'SELECT') { buffer = ''; return; }

    const now = Date.now();
    if (now - lastKeyTime > FAST_KEY_THRESHOLD_MS + 150) buffer = ''; // فاصل كبير = بداية سكان/كتابة جديدة
    lastKeyTime = now;

    if (e.key === 'Enter') {
      if (buffer.length >= 3) {
        e.preventDefault();
        scanBarcodeAddToCart_(buffer);
      }
      buffer = '';
      return;
    }
    if (e.key.length === 1) buffer += e.key; // حروف/أرقام عادية بس
  });
}

function scanBarcodeAddToCart_(code) {
  code = code.trim();
  if (!code || !posAllProducts) return;
  for (const p of posAllProducts) {
    const v = p.variants.find(function (v) { return v.code === code; });
    if (v) {
      const label = p.name + (v.color || v.size ? ' — ' + (v.color || '') + ' ' + (v.size || '') : '');
      addToPosCart_(v.code, label, v.specialPrice || p.basePrice);
      const input = document.getElementById('posSearchInput');
      if (input) { input.value = ''; posSearch_(''); }
      return;
    }
  }
  showToast_('الكود ده مش موجود: ' + code, 'error');
}

// ============================================================
// شجرة الحسابات
// ============================================================
async function renderAccountsPage() {
  try { localStorage.removeItem('accountsOpenNodes'); } catch (e) { /* صامت */ }
  try {
    const [accounts, tbResult] = await Promise.all([api.getAccounts(), api.getTrialBalance(null, new Date().toISOString().slice(0, 10))]);
    const cur = state.settings.currency || 'جنيه';
    const balanceByCode = {};
    (tbResult.rows || []).forEach(function (r) { balanceByCode[r.accountCode] = r.finalDebit - r.finalCredit; });

    let html = '<div class="card"><div class="card-heading">🗂️ حساب جديد</div>' +
      '<div class="form-grid"><div class="field"><label>اسم الحساب <span class="req">*</span></label><input type="text" id="accName"></div>' +
      '<div class="field"><label>النوع <span class="req">*</span></label><select id="accType"><option>أصول</option><option>خصوم</option><option>حقوق ملكية</option><option>إيرادات</option><option>مصروفات</option></select></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>كود الحساب الأب (اختياري)</label><input type="text" id="accParentCode" placeholder="مثال: 1.1"></div>' +
      '<div class="field"><label>كود الحساب نفسه (اختياري — سيبيه فاضي عشان يحسبه لوحده)</label><input type="text" id="accManualCode" placeholder="مثال: 1.1.005"></div>' +
      '<div class="field"><label>حساب تجميعي (Group)؟</label><select id="accIsGroup"><option value="false">لا</option><option value="true">نعم</option></select></div></div>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitAccount_()">✅ إضافة الحساب</button></div>';

    html += '<div class="section-title">شجرة الحسابات <span style="font-size:11px; color:var(--text-dim); font-weight:400;">(دوسي على أي مجموعة عشان تتمدد)</span> <button class="btn secondary" style="padding:4px 10px; font-size:12px; margin-right:8px;" onclick="collapseAllAccountNodes_()">🔼 اقفل كل الفروع</button></div><div class="card" id="accountsTreeWrap">';
    const roots = accounts.filter(function (a) { return !a.parentId; }).sort(function (a, b) { return a.code.localeCompare(b.code, undefined, { numeric: true }); });
    html += roots.length === 0 ? emptyRow_('🗂️', 'لسه مفيش حسابات مضافة') : roots.map(function (a) { return buildAccountNode_(a, accounts, balanceByCode, cur, 0); }).join('');
    html += '</div>';
    setContent_(html);
    Array.prototype.forEach.call(document.querySelectorAll('.account-row'), function (row) {
      attachContextMenu_(row, function () {
        const id = row.dataset.accountId, name = row.dataset.accountName, isGroup = row.dataset.isGroup === 'true';
        const items = [{ label: '✏️ تعديل الاسم', onClick: function () { promptRenameAccount_(id, name); } }];
        if (!isGroup) items.push({ label: '🗑️ حذف الحساب', danger: true, onClick: function () { confirmDeleteAccount_(id, name); } });
        return items;
      });
    });
  } catch (err) { showErrorToast_(err); }
}

function promptRenameAccount_(accountId, currentName) {
  openModal('✏️ تعديل اسم الحساب', '', '<div class="field"><label>الاسم الجديد</label><input type="text" id="modalRenameAccountInput" value="' + currentName.replace(/"/g, '&quot;') + '"></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="submitRenameAccount_(\'' + accountId + '\')">💾 حفظ</button>');
}

async function submitRenameAccount_(accountId) {
  const newName = document.getElementById('modalRenameAccountInput').value.trim();
  if (!newName) { showToast_('الاسم مطلوب', 'error'); return; }
  try {
    await api.renameAccount({ username: state.user.username }, accountId, newName);
    closeModal(); showToast_('تم التعديل ✅', 'success');
    renderAccountsPage();
  } catch (err) { showErrorToast_(err); }
}

function resolveDrilldownType_(name) {
  if (name === 'الأصول الثابتة') return 'fixedAssets';
  if (name === 'الخزينة') return 'treasury';
  if (name === 'العملاء (مدينون)') return 'receivables';
  if (name === 'العهدة') return 'pettyCash';
  if (name === 'الموردون') return 'suppliers';
  if (name === 'المرتبات') return 'salaries';
  if (name === 'سلف الموظفين') return 'employeeAdvances';
  if (name === 'أجور مستحقة') return 'accruedWages';
  if (name === 'إيرادات أخرى') return 'otherRevenue';
  if (name.indexOf('رأس المال') === 0) return 'partnerCapital';
  if (name.indexOf('مستحقات إدارة') === 0) return 'partnerAdminRights';
  if (name.indexOf('المصروفات:') === 0 && name !== 'المصروفات: إهلاك') return 'expenseCategory';
  return null;
}

function buildAccountNode_(account, allAccounts, balanceByCode, cur, depth) {
  const children = allAccounts.filter(function (a) { return a.parentId === account.id; }).sort(function (a, b) { return a.code.localeCompare(b.code, undefined, { numeric: true }); });
  const balance = balanceByCode[account.code];
  const nodeId = 'accnode_' + account.id;
  const hasChildren = children.length > 0;
  const drilldownType = account.isGroup ? null : resolveDrilldownType_(account.name);
  const isExpandable = hasChildren || !!drilldownType;

  let clickHandler = '';
  if (hasChildren) clickHandler = ' onclick="toggleAccountNode_(\'' + nodeId + '\')"';
  else if (drilldownType) clickHandler = ' onclick=\'toggleAccountDrilldown_("' + nodeId + '", "' + drilldownType + '", ' + JSON.stringify(account.name) + ')\'';

  let html = '<div style="padding-right:' + (depth * 16) + 'px; ' + (depth > 0 ? 'border-right:2px solid var(--border); ' : '') + 'border-bottom:1px solid var(--border);' + (account.isGroup ? ' background:rgba(127,127,127,0.04);' : '') + '">' +
    '<div class="list-item account-row" data-account-id="' + account.id + '" data-account-name="' + account.name.replace(/"/g, '&quot;') + '" data-is-group="' + account.isGroup + '" style="cursor:' + (isExpandable ? 'pointer' : 'default') + ';"' + clickHandler + '>' +
      '<span>' + (isExpandable ? '<span id="' + nodeId + '_arrow" style="display:inline-block; width:14px;">▸</span> ' : '<span style="display:inline-block; width:14px;"></span> ') +
      (account.isGroup ? '📁' : '📄') + ' <b>' + account.code + '</b> — ' + account.name + '</span>' +
      '<span style="display:flex; align-items:center; gap:8px;">' +
        (account.isGroup ? '<span class="pill">تجميعي</span>' : (balance !== undefined ? '<b>' + formatMoney_(balance, cur) + '</b>' : '')) +
        '<span class="pill ' + accountTypePillClass_(account.type) + '">' + account.type + '</span>' +
      '</span></div>' +
    (hasChildren ? '<div id="' + nodeId + '" style="display:none;">' + children.map(function (c) { return buildAccountNode_(c, allAccounts, balanceByCode, cur, depth + 1); }).join('') + '</div>' : '') +
    (drilldownType ? '<div id="' + nodeId + '" style="display:none; padding-right:18px;"></div>' : '') +
  '</div>';
  return html;
}

async function toggleAccountDrilldown_(nodeId, drilldownType, accountName) {
  const el = document.getElementById(nodeId);
  const arrow = document.getElementById(nodeId + '_arrow');
  if (!el) return;
  const isOpen = el.style.display !== 'none';
  if (isOpen) { el.style.display = 'none'; if (arrow) arrow.textContent = '▸'; return; }

  el.style.display = 'block'; if (arrow) arrow.textContent = '▾';
  el.innerHTML = emptyRow_('⏳', 'جاري التحميل...');
  const cur = state.settings.currency || 'جنيه';
  try {
    if (drilldownType === 'fixedAssets') {
      const assets = await api.listFixedAssets();
      el.innerHTML = assets.length === 0 ? emptyRow_('🏗️', 'مفيش أصول ثابتة مسجّلة لسه') :
        assets.map(function (a) {
          const net = Number(a.amount) - Number(a.accumulatedDepreciation);
          return '<div class="list-item"><span>🏗️ ' + (a.description || 'أصل') + '<br><span style="font-size:11px; color:var(--text-faint);">' + formatDate_(a.acquiredAt) + ' · إهلاك متراكم: ' + formatMoney_(a.accumulatedDepreciation, cur) + '</span></span><b>' + formatMoney_(net, cur) + '</b></div>';
        }).join('');

    } else if (drilldownType === 'treasury') {
      const accounts = await getTreasuryAccountsCached_(true);
      el.innerHTML = accounts.length === 0 ? emptyRow_('🏦', 'مفيش حسابات خزنة/بنك بعد') :
        accounts.map(function (t) { return '<div class="list-item"><span>' + (t.type === 'كاش' ? '💵' : '🏦') + ' ' + t.name + '</span><b>' + formatMoney_(t.currentBalance, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'receivables') {
      const invoices = (await api.listInvoices({})).filter(function (i) { return Number(i.remaining) > 0; });
      el.innerHTML = invoices.length === 0 ? emptyRow_('👥', 'مفيش فواتير آجلة مفتوحة') :
        invoices.map(function (i) { return '<div class="list-item"><span>' + i.customerName + '<br><span style="font-size:11px; color:var(--text-faint);">' + i.invoiceNumber + '</span></span><b class="money-negative">' + formatMoney_(i.remaining, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'pettyCash') {
      const history = await api.getPettyCashHistory(15);
      el.innerHTML = history.length === 0 ? emptyRow_('👛', 'مفيش حركات عهدة مسجّلة') :
        history.map(function (h) { return '<div class="list-item"><span>' + h.description + '<br><span style="font-size:11px; color:var(--text-faint);">' + formatDate_(h.date) + '</span></span><b>' + formatMoney_(h.amount, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'suppliers') {
      const suppliers = (await getSuppliersCached_()).filter(function (s) { return Number(s.totalRemaining) > 0; });
      el.innerHTML = suppliers.length === 0 ? emptyRow_('🏭', 'مفيش مستحقات لموردين حاليًا') :
        suppliers.map(function (s) { return '<div class="list-item"><span>' + s.name + '</span><b class="money-negative">' + formatMoney_(s.totalRemaining, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'employeeAdvances') {
      const balances = await api.listEmployeeAdvanceBalances();
      el.innerHTML = balances.length === 0 ? emptyRow_('👤', 'مفيش سلف مفتوحة حاليًا') :
        balances.map(function (b) { return '<div class="list-item"><span>👤 ' + b.employeeName + '</span><b>' + formatMoney_(b.balance, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'accruedWages') {
      const salaries = (await api.listSalaries()).filter(function (s) { return s.remaining > 0; });
      el.innerHTML = salaries.length === 0 ? emptyRow_('👷', 'مفيش مرتبات مستحقة حاليًا') :
        salaries.map(function (s) { return '<div class="list-item"><span>👷 ' + s.employeeName + '<br><span style="font-size:11px; color:var(--text-dim);">' + s.monthLabel + '</span></span><b>' + formatMoney_(s.remaining, cur) + ' متبقي</b></div>'; }).join('');

    } else if (drilldownType === 'otherRevenue') {
      const list = await api.listOtherRevenue();
      el.innerHTML = list.length === 0 ? emptyRow_('💵', 'مفيش إيرادات أخرى مسجلة') :
        list.map(function (r) { return '<div class="list-item"><span>💵 ' + r.source + (r.description ? ' — ' + r.description : '') + '<br><span style="font-size:11px; color:var(--text-dim);">' + formatDate_(r.date) + '</span></span><b>' + formatMoney_(r.amount, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'salaries') {
      const salaries = await api.listSalaries();
      el.innerHTML = salaries.length === 0 ? emptyRow_('👷', 'مفيش رواتب مسجّلة بعد') :
        salaries.slice(0, 15).map(function (s) { return '<div class="list-item"><span>' + s.employeeName + '<br><span style="font-size:11px; color:var(--text-faint);">' + s.monthLabel + '</span></span><b>' + formatMoney_(s.netAmount, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'partnerCapital') {
      const summary = await api.getCapitalSummary();
      const partnerName = accountName.replace('رأس المال — ', '').replace('رأس المال', '').trim();
      const partner = summary.partners.find(function (p) { return p.name === partnerName; });
      el.innerHTML = !partner ? emptyRow_('🤝', 'مفيش بيانات لهذا الشريك') :
        '<div class="list-item"><span>الرصيد الحالي</span><b>' + formatMoney_(partner.balance, cur) + '</b></div>' +
        '<div class="list-item"><span>نسبة الملكية</span><b>' + roundPct_(partner.ownershipPercent) + '%</b></div>';

    } else if (drilldownType === 'partnerAdminRights') {
      const rights = await api.getAdminRights();
      const partnerName = accountName.replace('مستحقات إدارة — ', '').replace('مستحقات إدارة', '').trim();
      const mine = rights.filter(function (r) { return r.partnerName === partnerName; });
      el.innerHTML = mine.length === 0 ? emptyRow_('💼', 'مفيش مستحقات مسجّلة له') :
        mine.map(function (r) { return '<div class="list-item"><span>' + r.monthLabel + '</span><b>متاح: ' + formatMoney_(r.available, cur) + '</b></div>'; }).join('');

    } else if (drilldownType === 'expenseCategory') {
      const category = accountName.replace('المصروفات:', '').trim();
      const wide = await api.getExpensesInRange('2000-01-01', new Date().toISOString().slice(0, 10));
      const mine = wide.filter(function (e) { return e.mainCategory === category; }).slice(0, 15);
      el.innerHTML = mine.length === 0 ? emptyRow_('💸', 'مفيش مصروفات مسجّلة في الفئة دي') :
        mine.map(function (e) {
          const label = (e.subCategory ? e.subCategory : e.mainCategory) + (e.description ? ' — ' + e.description : '');
          return '<div class="list-item"><span>' + label + '<br><span style="font-size:11px; color:var(--text-faint);">' + formatDate_(e.date) + '</span></span><b class="money-negative">' + formatMoney_(e.amount, cur) + '</b></div>';
        }).join('');
    }
  } catch (err) { showErrorToast_(err); }
}

function accountTypePillClass_(type) {
  if (type === 'أصول') return 'success';
  if (type === 'خصوم') return 'danger';
  if (type === 'إيرادات') return 'info';
  if (type === 'مصروفات') return 'warning';
  return '';
}

function confirmDeleteAccount_(accountId, accountName) {
  openModal('🗑️ حذف حساب', 'متأكدة إنك عايزة تمسحي "' + accountName + '"؟ البرنامج هيرفض لو فيه فلوس مسجلة عليه.', '',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="submitDeleteAccount_(\'' + accountId + '\')">حذف</button>');
}

async function submitDeleteAccount_(accountId) {
  try {
    await api.deleteAccount({ username: state.user.username }, accountId);
    closeModal(); showToast_('تم حذف الحساب ✅', 'success');
    renderAccountsPage();
  } catch (err) { showErrorToast_(err); }
}

function collapseAllAccountNodes_() {
  const wrap = document.getElementById('accountsTreeWrap');
  if (!wrap) return;
  wrap.querySelectorAll('[id^="accnode_"]').forEach(function (el) {
    if (el.id.indexOf('_arrow') === -1) el.style.display = 'none';
  });
  wrap.querySelectorAll('[id$="_arrow"]').forEach(function (el) { el.textContent = '▸'; });
}

function toggleAccountNode_(nodeId) {
  const el = document.getElementById(nodeId);
  const arrow = document.getElementById(nodeId + '_arrow');
  if (!el) return;
  const isOpen = el.style.display !== 'none';
  el.style.display = isOpen ? 'none' : 'block';
  if (arrow) arrow.textContent = isOpen ? '▸' : '▾';
}

async function submitAccount_() {
  const name = document.getElementById('accName').value.trim();
  const type = document.getElementById('accType').value;
  const parentCode = document.getElementById('accParentCode').value.trim();
  const manualCode = document.getElementById('accManualCode').value.trim();
  const isGroup = document.getElementById('accIsGroup').value === 'true';
  if (!name) { showToast_('اسم الحساب مطلوب', 'error'); return; }
  try {
    await api.addAccount({ username: state.user.username }, { name: name, type: type, parentCode: parentCode || null, manualCode: manualCode || null, isGroup: isGroup });
    showToast_('تم إضافة الحساب ✅', 'success');
    renderAccountsPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// الخزنة والبنوك المتعددة
// ============================================================
async function renderTreasuryPage() {
  try {
    const accounts = await api.listTreasuryAccounts();
    const cur = state.settings.currency || 'جنيه';
    const totalBalance = accounts.reduce(function (s, a) { return s + Number(a.currentBalance); }, 0);

    let html = '<div class="grid grid-4">' + statCard_('🏦', 'إجمالي الأرصدة', formatMoney_(totalBalance, cur), '', true) + '</div>';

    html += '<div class="grid grid-2" style="margin-top:22px;">';
    html += '<div class="card"><div class="card-heading">➕ حساب خزنة/بنك جديد</div>' +
      '<div class="field"><label>الاسم <span class="req">*</span></label><input type="text" id="trName"></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>النوع</label><select id="trType"><option>كاش</option><option>بنك</option></select></div>' +
      '<div class="field"><label>الرصيد الافتتاحي</label><input type="number" id="trOpening" value="0"></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>اسم البنك (لو بنك)</label><input type="text" id="trBankName"></div>' +
      '<div class="field"><label>رقم الحساب</label><input type="text" id="trAccNumber"></div></div>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitTreasuryAccount_()">✅ إضافة</button></div>';

    html += '<div class="card"><div class="card-heading">🔁 تحويل بين حسابات</div>' +
      '<div class="field"><label>من حساب</label><select id="trFrom">' + accounts.map(function (a) { return '<option value="' + a.id + '">' + a.name + ' (' + formatMoney_(a.currentBalance, cur) + ')</option>'; }).join('') + '</select></div>' +
      '<div class="field" style="margin-top:10px;"><label>إلى حساب</label><select id="trTo">' + accounts.map(function (a) { return '<option value="' + a.id + '">' + a.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ</label><input type="number" id="trAmount"></div>' +
      '<div class="field"><label>ملاحظة</label><input type="text" id="trNotes"></div></div>' +
      '<button class="btn block" style="margin-top:16px;" onclick="submitTreasuryTransfer_()">🔁 تحويل</button></div>';
    html += '</div>';

    html += '<div class="section-title">الحسابات الحالية</div><div class="card">';
    html += accounts.length === 0 ? emptyRow_('🏦', 'لسه مفيش حسابات خزنة/بنوك مضافة') :
      '<div class="table-wrap"><table><thead><tr>' +
        '<th>الحساب</th><th>النوع</th><th>البنك</th><th>رقم الحساب</th><th class="num">الرصيد الحالي</th>' +
      '</tr></thead><tbody>' +
      accounts.map(function (a) {
        return '<tr>' +
          '<td><b>' + (a.type === 'بنك' ? '🏦 ' : '💵 ') + escapeHtml_(a.name) + '</b></td>' +
          '<td><span class="pill ' + (a.type === 'بنك' ? 'info' : 'success') + '">' + escapeHtml_(a.type) + '</span></td>' +
          '<td>' + escapeHtml_(a.bankName || '—') + '</td>' +
          '<td>' + escapeHtml_(a.accountNumber || '—') + '</td>' +
          '<td class="num">' + formatMoney_(a.currentBalance, cur) + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><td colspan="4">الإجمالي · ' + fmtNum_(accounts.length) + ' حساب</td>' +
        '<td class="num">' + formatMoney_(totalBalance, cur) + '</td></tr></tfoot></table></div>';
    html += '</div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function submitTreasuryAccount_() {
  const name = document.getElementById('trName').value.trim();
  if (!name) { showToast_('الاسم مطلوب', 'error'); return; }
  try {
    await api.addTreasuryAccount({ username: state.user.username }, {
      name: name, type: document.getElementById('trType').value,
      bankName: document.getElementById('trBankName').value, accountNumber: document.getElementById('trAccNumber').value,
      openingBalance: Number(document.getElementById('trOpening').value) || 0
    });
    showToast_('تم إضافة الحساب ✅', 'success');
    renderTreasuryPage();
  } catch (err) { showErrorToast_(err); }
}

async function submitTreasuryTransfer_() {
  const fromId = document.getElementById('trFrom').value, toId = document.getElementById('trTo').value;
  const amount = Number(document.getElementById('trAmount').value);
  if (!amount) { showToast_('المبلغ مطلوب', 'error'); return; }
  if (fromId === toId) { showToast_('اختاري حسابين مختلفين', 'error'); return; }
  try {
    await api.transferBetweenTreasuries({ username: state.user.username }, fromId, toId, amount, document.getElementById('trNotes').value);
    showToast_('تم التحويل ✅', 'success');
    renderTreasuryPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// مراكز التكلفة
// ============================================================
async function renderCostCentersPage() {
  try {
    const centers = await api.listCostCenters();
    let html = '<div class="card"><div class="card-heading">🎯 مركز تكلفة جديد</div>' +
      '<div class="form-grid"><div class="field"><label>الاسم <span class="req">*</span></label><input type="text" id="ccName"></div>' +
      '<div class="field"><label>الوصف</label><input type="text" id="ccDesc"></div></div>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitCostCenter_()">✅ إضافة</button></div>';

    html += '<div class="section-title">مراكز التكلفة الحالية</div><div class="card">';
    html += centers.length === 0 ? emptyRow_('🎯', 'لسه مفيش مراكز تكلفة مضافة') :
      (function () {
        let h = '<div class="table-wrap"><table><thead><tr><th>مركز التكلفة</th><th>الوصف</th></tr></thead><tbody>';
        h += centers.map(function (c) {
          return '<tr><td><b>' + escapeHtml_(c.name) + '</b></td><td>' + escapeHtml_(c.description || '—') + '</td></tr>';
        }).join('');
        h += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(centers.length) + ' مركز</td><td></td></tr></tfoot></table></div>';
        return h;
      })();
    html += '</div>';

    const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    html += '<div class="section-title">📊 تقرير الأداء حسب المركز</div><div class="card">' +
      '<div class="form-grid"><div class="field"><label>من تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="ccRepStart" value="' + firstOfMonth + '"></div>' +
      '<div class="field"><label>إلى تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="ccRepEnd" value="' + today + '"></div></div>' +
      '<button class="btn info-btn" style="margin-top:14px;" onclick="loadCostCenterReport_()">📊 عرض</button>' +
      '<div id="costCenterReportResult" style="margin-top:14px;"></div></div>';

    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function loadCostCenterReport_() {
  const start = document.getElementById('ccRepStart').value, end = document.getElementById('ccRepEnd').value;
  const cur = state.settings.currency || 'جنيه';
  try {
    const rows = await api.getCostCenterReport(start, end);
    var __ht = document.getElementById('costCenterReportResult');
    if (!__ht) return;
    if ((rows || []).length === 0) { __ht.innerHTML = emptyRow_('📊', 'لا يوجد بيانات في الفترة دي'); return; }
    let tSales = 0, tExp = 0, tNet = 0;
    rows.forEach(function (r) { tSales += Number(r.sales || 0); tExp += Number(r.expenses || 0); tNet += Number(r.net || 0); });
    let hc = '<div class="table-wrap"><table><thead><tr><th>مركز التكلفة</th><th class="num">مبيعات</th><th class="num">مصروفات</th><th class="num">الصافي</th></tr></thead><tbody>';
    hc += rows.map(function (r) {
      return '<tr><td><b>' + escapeHtml_(r.costCenter) + '</b></td>' +
        '<td class="num">' + formatMoney_(r.sales, cur) + '</td>' +
        '<td class="num">' + formatMoney_(r.expenses, cur) + '</td>' +
        '<td class="num">' + formatMoney_(r.net, cur) + '</td></tr>';
    }).join('');
    hc += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(rows.length) + ' مركز</td>' +
      '<td class="num">' + formatMoney_(tSales, cur) + '</td>' +
      '<td class="num">' + formatMoney_(tExp, cur) + '</td>' +
      '<td class="num">' + formatMoney_(tNet, cur) + '</td></tr></tfoot></table></div>';
    __ht.innerHTML = hc;
  } catch (err) { showErrorToast_(err); }
}

async function submitCostCenter_() {
  const name = document.getElementById('ccName').value.trim();
  if (!name) { showToast_('الاسم مطلوب', 'error'); return; }
  try {
    await api.addCostCenter({ username: state.user.username }, { name: name, description: document.getElementById('ccDesc').value });
    showToast_('تم إضافة مركز التكلفة ✅', 'success');
    renderCostCentersPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// سلة المحذوفات
// ============================================================
async function renderRecycleBinPage() {
  try {
    const items = await api.listDeletedRecords();
    let html = '<div class="hint" style="margin-bottom:14px;">أي حاجة هنا من غير ما تتسترجع بتتمسح نهائيًا تلقائيًا بعد 30 يوم من تاريخ حذفها</div>';
    html += '<div class="card">';
    if (items.length === 0) {
      html += emptyRow_('🗑️', 'سلة المحذوفات فاضية دلوقتي');
    } else {
      html += '<div class="table-wrap"><table><thead><tr><th>النوع</th><th>العنصر</th><th>اتحذف</th><th>إجراءات</th></tr></thead><tbody>';
      html += items.map(function (it) {
        return '<tr>' +
          '<td><span class="pill">' + escapeHtml_(it.tableLabel) + '</span></td>' +
          '<td>' + escapeHtml_(it.label) + '</td>' +
          '<td>' + formatDateTime_(it.deletedAt) + '</td>' +
          '<td style="white-space:nowrap;">' +
          '<button class="btn secondary sm" onclick="restoreDeletedItem_(\'' + it.table + '\', \'' + it.id + '\')">↩️ استرجاع</button> ' +
          '<button class="btn danger sm" onclick="purgeDeletedItem_(\'' + it.table + '\', \'' + it.id + '\')">🗑️ امسح نهائيًا</button>' +
          '</td></tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td colspan="2">الإجمالي · ' + fmtNum_(items.length) + ' عنصر</td><td></td><td></td></tr></tfoot></table></div>';
    }
    html += '</div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function purgeDeletedItem_(table, id) {
  if (!confirm('⚠️ المسح النهائي مفيش استرجاع منه خالص. متأكدة؟')) return;
  try {
    await api.purgeDeletedItem({ username: state.user.username }, table, id);
    showToast_('تم المسح النهائي ✅', 'success');
    renderRecycleBinPage();
  } catch (err) { api.logRefused('purge_record', Object.assign({ error: String((err && err.message) || err) }, { table: table, id: id })); showErrorToast_(err); }
}

async function openReassignSupplierPrompt_(orderId) {
  try {
    const suppliers = await getSuppliersCached_();
    openModal('🔄 تغيير مورد الأوردر', 'الأوردر بكل تفاصيله ومبالغه هينتقل للمورد الجديد', '<div class="field"><label>المورد الجديد</label><input type="text" id="reassignSupplierName" list="reassignSupplierList" placeholder="اكتبي اسم المورد أو اختاري من الموجود"><datalist id="reassignSupplierList">' +
      suppliers.map(function (s) { return '<option value="' + escapeHtml_(s.name) + '">'; }).join('') + '</datalist></div>',
      '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn" onclick="submitReassignSupplier_(\'' + orderId + '\')">تأكيد التغيير</button>');
  } catch (err) { showErrorToast_(err); }
}

async function submitReassignSupplier_(orderId) {
  const newSupplierName = document.getElementById('reassignSupplierName').value.trim();
  if (!newSupplierName) { showToast_('اكتبي اسم المورد الجديد', 'error'); return; }
  try {
    await api.reassignPurchaseOrderSupplier({ username: state.user.username }, orderId, newSupplierName);
    closeModal();
    showToast_('تم تغيير المورد ✅', 'success');
    renderSuppliersPage();
  } catch (err) { showErrorToast_(err); }
}

async function restoreDeletedItem_(table, id) {
  try {
    await api.restoreDeletedRecord({ username: state.user.username }, table, id);
    showToast_('تم الاسترجاع ✅', 'success');
    renderRecycleBinPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// طلبات الشراء والاعتماد
// ============================================================
let prItemsCart = [];

async function renderPurchaseRequestsPage() {
  try {
    prItemsCart = [];
    const requests = await api.listPurchaseRequests();
    let html = '<div class="grid grid-2">';
    html += '<div class="card"><div class="card-heading">📝 طلب شراء جديد</div>' +
      '<div class="field"><label>اسم المورد (اختياري)</label><input type="text" id="prSupplierName"></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>كود الصنف (اختياري)</label><input type="text" id="prVariantCode"></div>' +
      '<div class="field"><label>أو وصف صنف حر</label><input type="text" id="prFreeText"></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>الكمية</label><input type="number" id="prQty"></div>' +
      '<div class="field"><label>السعر المتوقع</label><input type="number" id="prPrice"></div></div>' +
      '<button class="btn secondary block" style="margin-top:12px;" onclick="addItemToPrCart_()">➕ إضافة للسلة</button>' +
      '<div id="prCartList" style="margin-top:12px;"></div>' +
      '<div class="field" style="margin-top:10px;"><label>ملاحظة عامة</label><input type="text" id="prNotes"></div>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitPurchaseRequest_()">✅ إرسال الطلب للاعتماد</button></div>';

    html += '<div class="card"><div class="card-heading">📋 الطلبات الحالية</div><div style="margin-top:10px;">';
    if (requests.length === 0) {
      html += emptyRow_('📝', 'لسه مفيش طلبات شراء');
    } else {
      let pending = 0;
      requests.forEach(function (r) { if (r.status === 'بانتظار الاعتماد') pending += 1; });
      html += '<div class="table-wrap"><table><thead><tr>' +
        '<th>الطلب</th><th>المورد</th><th>التاريخ</th><th>الحالة</th><th>اعتماد</th>' +
        '</tr></thead><tbody>';
      html += requests.map(function (r) {
        const pill = r.status === 'معتمد' ? 'success' : (r.status === 'مرفوض' ? 'danger' : 'warning');
        const actions = r.status === 'بانتظار الاعتماد'
          ? '<button class="btn success sm" onclick="approvePr_(\'' + r.id + '\', true)">اعتماد</button> ' +
            '<button class="btn danger sm" onclick="approvePr_(\'' + r.id + '\', false)">رفض</button>'
          : '—';
        return '<tr>' +
          '<td><b>' + escapeHtml_(r.requestNumber) + '</b></td>' +
          '<td>' + escapeHtml_(r.supplierName || '—') + '</td>' +
          '<td>' + formatDate_(r.date) + '</td>' +
          '<td><span class="pill ' + pill + '">' + escapeHtml_(r.status) + '</span></td>' +
          '<td style="white-space:nowrap;">' + actions + '</td>' +
          '</tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(requests.length) + ' طلب</td><td></td><td></td>' +
        '<td>بانتظار الاعتماد: ' + fmtNum_(pending) + '</td><td></td></tr></tfoot></table></div>';
    }
    html += '</div></div></div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

function addItemToPrCart_() {
  const variantCode = document.getElementById('prVariantCode').value.trim();
  const freeText = document.getElementById('prFreeText').value.trim();
  const qty = Number(document.getElementById('prQty').value);
  const price = Number(document.getElementById('prPrice').value) || 0;
  if (!variantCode && !freeText) { showToast_('لازم كود صنف أو وصف حر', 'error'); return; }
  if (!qty) { showToast_('الكمية مطلوبة', 'error'); return; }
  prItemsCart.push({ variant_code: variantCode, freeText: freeText, qty: qty, estimatedPrice: price });
  var __ht = document.getElementById('prVariantCode'); if (__ht) __ht.value = ''; var __ht = document.getElementById('prFreeText'); if (__ht) __ht.value = '';
  var __ht = document.getElementById('prQty'); if (__ht) __ht.value = ''; var __ht = document.getElementById('prPrice'); if (__ht) __ht.value = '';
  renderPrCart_();
}

function renderPrCart_() {
  const el = document.getElementById('prCartList');
  if (!el) return;
  el.innerHTML = prItemsCart.length === 0 ? '' : prItemsCart.map(function (it, idx) {
    return '<div class="list-item" style="padding:8px 12px;"><span>' + (it.variant_code || it.freeText) + ' × ' + it.qty + '</span>' +
      '<button class="btn secondary" style="padding:2px 8px; font-size:11px;" onclick="removeFromPrCart_(' + idx + ')">✕</button></div>';
  }).join('');
}

function removeFromPrCart_(idx) { prItemsCart.splice(idx, 1); renderPrCart_(); }

async function submitPurchaseRequest_() {
  if (prItemsCart.length === 0) { showToast_('ضيفي صنف واحد على الأقل للسلة', 'error'); return; }
  try {
    await api.createPurchaseRequest({ username: state.user.username }, {
      supplierName: document.getElementById('prSupplierName').value, items: prItemsCart, notes: document.getElementById('prNotes').value
    });
    showToast_('تم إرسال طلب الشراء ✅', 'success');
    renderPurchaseRequestsPage();
  } catch (err) { showErrorToast_(err); }
}

async function approvePr_(id, approve) {
  try {
    await api.approvePurchaseRequest({ username: state.user.username }, id, approve);
    showToast_(approve ? 'تم الاعتماد ✅' : 'تم الرفض', approve ? 'success' : 'warning');
    renderPurchaseRequestsPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// الربحية الحقيقية (تُستدعى من صفحة التقارير)
// ============================================================
async function loadProfitabilityByProduct_() {
  const start = document.getElementById('repStart').value, end = document.getElementById('repEnd').value;
  try {
    const rows = await api.getProfitabilityByProduct(start, end);
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="table-wrap"><table><thead><tr><th>الصنف</th><th>الكمية</th><th>الإيراد</th><th>التكلفة</th><th>الربح</th><th>الهامش%</th></tr></thead><tbody>';
    html += rows.length === 0 ? '<tr><td colspan="6">لا توجد بيانات في الفترة دي</td></tr>' :
      rows.map(function (r) {
        return '<tr><td>' + r.productName + ' (' + r.variantCode + ')</td><td>' + r.qtySold + '</td><td>' + formatMoney_(r.revenue, cur) + '</td><td>' + formatMoney_(r.cost, cur) + '</td><td><b>' + formatMoney_(r.profit, cur) + '</b></td><td>' + r.marginPercent + '%</td></tr>';
      }).join('');
    html += '</tbody></table></div>';
    var __ht = document.getElementById('profitabilityResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function loadProfitabilityByCustomer_() {
  const start = document.getElementById('repStart').value, end = document.getElementById('repEnd').value;
  try {
    const rows = await api.getProfitabilityByCustomer(start, end);
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="table-wrap"><table><thead><tr><th>العميل</th><th>عدد الفواتير</th><th>الإيراد</th><th>التكلفة</th><th>الربح</th></tr></thead><tbody>';
    html += rows.length === 0 ? '<tr><td colspan="5">لا توجد بيانات في الفترة دي</td></tr>' :
      rows.map(function (r) {
        return '<tr><td>' + r.customerName + '</td><td>' + r.ordersCount + '</td><td>' + formatMoney_(r.revenue, cur) + '</td><td>' + formatMoney_(r.cost, cur) + '</td><td><b>' + formatMoney_(r.profit, cur) + '</b></td></tr>';
      }).join('');
    html += '</tbody></table></div>';
    var __ht = document.getElementById('profitabilityResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// العملات وأسعار الصرف
// ============================================================
async function renderCurrenciesPage() {
  try {
    const currencies = await api.listCurrencies();
    const rates = await api.listExchangeRates();
    let html = '<div class="grid grid-2">';
    html += '<div class="card"><div class="card-heading">💱 عملة جديدة</div>' +
      '<div class="form-grid"><div class="field"><label>كود العملة (مثال: USD)</label><input type="text" id="curCode" maxlength="6"></div>' +
      '<div class="field"><label>الاسم</label><input type="text" id="curName"></div></div>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitCurrency_()">➕ إضافة</button></div>';

    html += '<div class="card"><div class="card-heading">📈 تحديث سعر صرف</div>' +
      '<div class="field"><label>العملة</label><select id="rateCurrency">' + currencies.filter(function (c) { return !c.is_base; }).map(function (c) { return '<option value="' + c.code + '">' + c.code + ' - ' + c.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="field" style="margin-top:10px;"><label>السعر مقابل ' + (currencies.find(function (c) { return c.is_base; }) || {}).code + '</label><input type="number" step="0.0001" id="rateValue"></div>' +
      '<button class="btn block" style="margin-top:16px;" onclick="submitExchangeRate_()">📈 حفظ السعر</button></div>';
    html += '</div>';

    html += '<div class="section-title">آخر أسعار الصرف</div><div class="card">';
    html += rates.length === 0 ? emptyRow_('💱', 'لسه مفيش أسعار صرف مسجلة') :
      (function () {
        let h = '<div class="table-wrap"><table><thead><tr><th>العملة</th><th>التاريخ</th><th class="num">السعر</th></tr></thead><tbody>';
        h += rates.map(function (r) {
          return '<tr><td><b>' + escapeHtml_(r.currencyCode) + '</b></td><td>' + formatDate_(r.date) + '</td>' +
            '<td class="num">' + escapeHtml_(String(r.rate)) + '</td></tr>';
        }).join('');
        h += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(rates.length) + ' سعر</td><td></td><td></td></tr></tfoot></table></div>';
        return h;
      })();
    html += '</div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function submitCurrency_() {
  const code = document.getElementById('curCode').value.trim().toUpperCase();
  const name = document.getElementById('curName').value.trim();
  if (!code || !name) { showToast_('الكود والاسم مطلوبين', 'error'); return; }
  try {
    await api.addCurrency({ username: state.user.username }, code, name);
    showToast_('تم إضافة العملة ✅', 'success');
    renderCurrenciesPage();
  } catch (err) { showErrorToast_(err); }
}

async function submitExchangeRate_() {
  const code = document.getElementById('rateCurrency').value;
  const rate = Number(document.getElementById('rateValue').value);
  if (!rate) { showToast_('السعر مطلوب', 'error'); return; }
  try {
    await api.setExchangeRate({ username: state.user.username }, code, rate);
    showToast_('تم حفظ سعر الصرف ✅', 'success');
    renderCurrenciesPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// الشيكات
// ============================================================
async function renderChecksPage() {
  try {
    const checks = await api.listChecks();
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="card"><div class="card-heading">📑 شيك جديد</div>' +
      '<div class="form-grid"><div class="field"><label>رقم الشيك</label><input type="text" id="chkNumber"></div>' +
      '<div class="field"><label>النوع</label><select id="chkDirection"><option value="واردة">واردة (من عميل)</option><option value="صادرة">صادرة (لمورد)</option></select></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>اسم الطرف</label><input type="text" id="chkParty"></div>' +
      '<div class="field"><label>المبلغ</label><input type="number" id="chkAmount"></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>تاريخ الاستحقاق</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="chkDueDate"></div>' +
      '<div class="field"><label>اسم البنك</label><input type="text" id="chkBank"></div></div>' +
      '<button class="btn success block" style="margin-top:16px;" onclick="submitCheck_()">✅ إضافة الشيك</button></div>';

    html += '<div class="section-title">الشيكات الحالية</div><div class="card">';
    if (checks.length === 0) {
      html += emptyRow_('📑', 'لسه مفيش شيكات مسجلة');
    } else {
      let totIn = 0, totOut = 0;
      checks.forEach(function (c) { if (c.direction === 'واردة') totIn += Number(c.amount || 0); else totOut += Number(c.amount || 0); });
      html += '<div class="table-wrap"><table><thead><tr>' +
        '<th>الشيك</th><th>النوع</th><th>الطرف</th><th>الاستحقاق</th><th class="num">المبلغ</th><th>الحالة</th><th>إجراءات</th>' +
        '</tr></thead><tbody>';
      html += checks.map(function (c) {
        const pill = c.status === 'تم التحصيل' ? 'success' : (c.status === 'مرتجعة/مرفوضة' ? 'danger' : (c.status === 'ملغاة' ? 'secondary' : 'warning'));
        const actions = c.status === 'تحت التحصيل'
          ? '<button class="btn success sm" onclick="openCollectCheckModal_(\'' + c.id + '\')">تحصيل</button> ' +
            '<button class="btn danger sm" onclick="updateCheck_(\'' + c.id + '\', \'مرتجعة/مرفوضة\')">ارتجاع</button>'
          : '—';
        return '<tr>' +
          '<td><b>' + escapeHtml_(c.checkNumber) + '</b></td>' +
          '<td>' + (c.direction === 'واردة' ? '⬇️ واردة' : '⬆️ صادرة') + '</td>' +
          '<td>' + escapeHtml_(c.partyName || '—') + '</td>' +
          '<td>' + formatDate_(c.dueDate) + '</td>' +
          '<td class="num">' + formatMoney_(c.amount, cur) + '</td>' +
          '<td><span class="pill ' + pill + '">' + escapeHtml_(c.status) + '</span></td>' +
          '<td style="white-space:nowrap;">' + actions + '</td></tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td colspan="4">الإجمالي · ' + fmtNum_(checks.length) + ' شيك · واردة ' + formatMoney_(totIn, cur) + ' · صادرة ' + formatMoney_(totOut, cur) + '</td>' +
        '<td class="num">' + formatMoney_(totIn - totOut, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div>';
    }
    html += '</div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function submitCheck_() {
  const payload = {
    checkNumber: document.getElementById('chkNumber').value.trim(), direction: document.getElementById('chkDirection').value,
    partyName: document.getElementById('chkParty').value.trim(), amount: Number(document.getElementById('chkAmount').value),
    dueDate: document.getElementById('chkDueDate').value, bankName: document.getElementById('chkBank').value
  };
  if (!payload.checkNumber || !payload.partyName || !payload.amount || !payload.dueDate) { showToast_('كل الحقول الأساسية مطلوبة', 'error'); return; }
  try {
    await api.addCheck(state.user, payload);
    showToast_('تم إضافة الشيك ✅', 'success');
    renderChecksPage();
  } catch (err) { showErrorToast_(err); }
}

async function openCollectCheckModal_(id) {
  const accounts = await getTreasuryAccountsCached_().catch(function () { return []; });
  openModal('تحصيل شيك', '', '<div class="field"><label>هيتضاف/يتخصم من حساب</label><select id="modalCheckTreasuryAccount">' + treasuryAccountOptionsHtml_(accounts) + '</select></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="confirmCollectCheck_(\'' + id + '\')">✅ تأكيد التحصيل</button>');
}

async function confirmCollectCheck_(id) {
  const treasuryAccountId = document.getElementById('modalCheckTreasuryAccount').value || null;
  closeModal();
  await updateCheck_(id, 'تم التحصيل', treasuryAccountId);
}

async function updateCheck_(id, status, treasuryAccountId) {
  try {
    await api.updateCheckStatus({ username: state.user.username }, id, status, treasuryAccountId);
    showToast_('تم تحديث حالة الشيك ✅', 'success');
    renderChecksPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// ميزان المراجعة
// ============================================================
async function renderJournalPage() {
  const today = new Date().toISOString().slice(0, 10);
  setContent_(
    '<div class="card"><div class="card-heading">📔 دفتر اليومية</div><div class="card-desc">آخر القيود المحاسبية — امسحي أي قيد اتسجل غلط</div>' +
      '<div class="erp-toolbar" style="margin-top:10px;">' +
        '<div class="field"><label>من تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="jrStartDate"></div>' +
        '<div class="field"><label>إلى تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="jrEndDate" value="' + today + '"></div>' +
        '<div class="field" style="flex:0 0 auto;"><label>&nbsp;</label><button class="btn info-btn" onclick="loadJournal_()">📊 عرض</button></div>' +
        '<div class="spacer"></div><div class="hint">كليك يمين على أي قيد عشان تمسحيه</div></div></div>' +
    '<div id="journalResult" style="margin-top:18px;"></div>'
  );
  loadJournal_();
}

async function loadJournal_() {
  const cur = state.settings.currency || 'جنيه';
  try {
    const entries = await api.listJournalEntries(document.getElementById('jrStartDate').value, document.getElementById('jrEndDate').value);
    let total = 0;
    entries.forEach(function (e) { total += Number(e.amount || 0); });
    var __ht = document.getElementById('journalResult'); if (__ht) __ht.innerHTML = entries.length === 0 ? '<div class="card">' + emptyRow_('📔', 'لا يوجد قيود في الفترة دي') + '</div>' :
      '<div class="card"><div class="table-wrap"><table><thead><tr>' +
        '<th class="num">التاريخ</th><th>مدين</th><th>دائن</th><th class="num">المبلغ</th><th>البيان</th><th></th>' +
        '</tr></thead><tbody>' + entries.map(function (e) {
        return '<tr class="journal-row" data-id="' + e.id + '">' +
          '<td class="num" style="white-space:nowrap;">' + formatDate_(e.date) + '</td>' +
          '<td><b>' + escapeHtml_(e.debitAccount) + '</b></td>' +
          '<td><b>' + escapeHtml_(e.creditAccount) + '</b></td>' +
          '<td class="num">' + formatMoney_(e.amount, cur) + '</td>' +
          '<td>' + escapeHtml_(e.description || '—') + '</td>' +
          '<td><button class="eye-btn" title="حذف القيد" onclick="confirmDeleteJournalEntry_(\'' + e.id + '\')">🗑️</button></td></tr>';
      }).join('') + '</tbody><tfoot><tr><td colspan="3">الإجمالي · ' + fmtNum_(entries.length) + ' قيد</td>' +
        '<td class="num">' + formatMoney_(total, cur) + '</td><td colspan="2"></td></tr></tfoot></table></div></div>';
    Array.prototype.forEach.call(document.querySelectorAll('.journal-row'), function (row) {
      attachContextMenu_(row, function () {
        return [{ label: '🗑️ حذف القيد', danger: true, onClick: function () { confirmDeleteJournalEntry_(row.dataset.id); } }];
      });
    });
  } catch (err) { showErrorToast_(err); }
}

async function confirmDeleteJournalEntry_(id) {
  const entries = await api.listJournalEntries(null, new Date().toISOString().slice(0, 10)).catch(function () { return []; });
  const entry = entries.find(function (e) { return e.id === id; });
  const involvesTreasury = entry && (entry.debitAccount === 'الخزينة' || entry.creditAccount === 'الخزينة');
  let treasurySelectHtml = '';
  if (involvesTreasury) {
    const accounts = await getTreasuryAccountsCached_().catch(function () { return []; });
    treasurySelectHtml = '<div class="field" style="margin-top:10px;"><label>القيد ده فيه فلوس — ترجع/تتخصم من أنهي حساب؟</label><select id="modalDeleteJournalTreasury">' + treasuryAccountOptionsHtml_(accounts) + '</select></div>';
  }
  openModal('🗑️ حذف قيد', 'متأكدة إنك عايزة تمسحي القيد ده؟ الحذف نهائي ومش هيتقدر يترجع.', treasurySelectHtml,
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="submitDeleteJournalEntry_(\'' + id + '\')">حذف</button>');
}

async function submitDeleteJournalEntry_(id) {
  try {
    const treasuryEl = document.getElementById('modalDeleteJournalTreasury');
    await api.deleteJournalEntry({ username: state.user.username }, id, treasuryEl ? treasuryEl.value : null);
    closeModal(); showToast_('تم حذف القيد ✅', 'success');
    loadJournal_();
  } catch (err) { api.logRefused('delete_journal_entry', Object.assign({ error: String((err && err.message) || err) }, { id: id })); showErrorToast_(err); }
}

async function renderTrialBalancePage() {
  const today = new Date().toISOString().slice(0, 10);
  setContent_(
    '<div class="card"><div class="card-heading">⚖️ ميزان المراجعة</div><div class="card-desc">الرصيد السابق + حركة الفترة + الرصيد النهائي لكل حساب</div>' +
      '<div class="form-grid">' +
        '<div class="field"><label>من تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="tbStartDate"></div>' +
        '<div class="field"><label>إلى تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="tbEndDate" value="' + today + '"></div>' +
      '</div>' +
      '<button class="btn info-btn" style="margin-top:14px;" onclick="loadTrialBalance_()">📊 عرض</button></div>' +
    '<div id="trialBalanceResult" style="margin-top:18px;"></div>'
  );
  loadTrialBalance_();
}

async function loadTrialBalance_() {
  const startDate = document.getElementById('tbStartDate').value || null;
  const endDate = document.getElementById('tbEndDate').value;
  const cur = state.settings.currency || 'جنيه';
  try {
    const result = await api.getTrialBalance(startDate, endDate);
    const rows = result.rows || [];
    const t = result.totals || {};
    let html = '<div class="card">';
    if (rows.length === 0) {
      html += emptyRow_('⚖️', 'لا يوجد قيود محاسبية في الفترة دي');
    } else {
      html += '<div class="table-wrap"><table><thead>' +
        '<tr><th rowspan="2" style="vertical-align:bottom;">الحساب</th>' +
          '<th colspan="2" style="text-align:center;">الرصيد السابق</th>' +
          '<th colspan="2" style="text-align:center;">حركة الفترة</th>' +
          '<th colspan="2" style="text-align:center;">الرصيد النهائي</th></tr>' +
        '<tr><th>مدين</th><th>دائن</th><th>مدين</th><th>دائن</th><th>مدين</th><th>دائن</th></tr>' +
        '</thead><tbody>';
      html += rows.map(function (r) {
        return '<tr><td><b>' + r.accountCode + '</b> — ' + escapeHtml_(r.accountName) + '</td>' +
          '<td class="num">' + formatMoney_(r.prevDebit, cur) + '</td><td class="num">' + formatMoney_(r.prevCredit, cur) + '</td>' +
          '<td class="num">' + formatMoney_(r.periodDebit, cur) + '</td><td class="num">' + formatMoney_(r.periodCredit, cur) + '</td>' +
          '<td class="num"><b>' + formatMoney_(r.finalDebit, cur) + '</b></td><td class="num"><b>' + formatMoney_(r.finalCredit, cur) + '</b></td></tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td>الإجمالي</td>' +
        '<td class="num">' + formatMoney_(t.prevDebit, cur) + '</td><td class="num">' + formatMoney_(t.prevCredit, cur) + '</td>' +
        '<td class="num">' + formatMoney_(t.periodDebit, cur) + '</td><td class="num">' + formatMoney_(t.periodCredit, cur) + '</td>' +
        '<td class="num">' + formatMoney_(t.finalDebit, cur) + '</td><td class="num">' + formatMoney_(t.finalCredit, cur) + '</td></tr></tfoot></table></div>';
      html += result.balanced
        ? '<div class="hint" style="color:var(--success); margin-top:10px;">✅ الميزان متزن</div>'
        : '<div class="hint" style="color:var(--danger); margin-top:10px;">⚠️ الميزان غير متزن! فرق ' + formatMoney_(Math.abs((t.finalDebit||0) - (t.finalCredit||0)), cur) + '</div>';
    }
    html += '</div>';
    var __ht = document.getElementById('trialBalanceResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// الميزانية العمومية
// ============================================================
async function renderBalanceSheetPage() {
  const today = new Date().toISOString().slice(0, 10);
  setContent_(
    '<div class="card"><div class="card-heading">🏛️ الميزانية العمومية</div><div class="card-desc">الأصول والخصوم وحقوق الملكية حتى تاريخ معيّن</div>' +
      '<div class="field"><label>حتى تاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="bsAsOf" value="' + today + '"></div>' +
      '<button class="btn info-btn" style="margin-top:14px;" onclick="loadBalanceSheet_()">📊 عرض</button></div>' +
    '<div id="balanceSheetResult" style="margin-top:18px;"></div>'
  );
  loadBalanceSheet_();
}

function bsSection_(title, items, cur) {
  const total = (items || []).reduce(function (s, i) { return s + Number(i.balance); }, 0);
  let html = '<div class="card"><div class="card-heading">' + title + '</div>';
  html += (items || []).length === 0 ? emptyRow_('📄', 'لا يوجد أرصدة') :
    items.map(function (i) { return '<div class="list-item"><span>' + i.name + '</span><b>' + formatMoney_(i.balance, cur) + '</b></div>'; }).join('');
  html += '<div class="list-item" style="font-weight:900; border-top:2px solid var(--border); margin-top:6px; padding-top:10px;"><span>الإجمالي</span><b>' + formatMoney_(total, cur) + '</b></div></div>';
  return { html: html, total: total };
}

async function loadBalanceSheet_() {
  const asOf = document.getElementById('bsAsOf').value;
  const cur = state.settings.currency || 'جنيه';
  try {
    const data = await api.getBalanceSheet(asOf);
    const assets = bsSection_('💰 الأصول', data.assets, cur);
    const liabilities = bsSection_('📉 الخصوم', data.liabilities, cur);
    const equity = bsSection_('🏦 حقوق الملكية', data.equity, cur);
    const totalEquityWithEarnings = equity.total + Number(data.retainedEarnings || 0);
    let html = '<div class="grid grid-2">' + assets.html + '<div>' + liabilities.html +
      '<div style="margin-top:16px;">' + equity.html + '</div></div></div>';
    html += '<div class="card" style="margin-top:16px;"><div class="list-item"><span>الأرباح المحتجزة (صافي الربح التراكمي)</span><b>' + formatMoney_(data.retainedEarnings, cur) + '</b></div>' +
      '<div class="list-item" style="font-weight:900;"><span>إجمالي الخصوم + حقوق الملكية</span><b>' + formatMoney_(liabilities.total + totalEquityWithEarnings, cur) + '</b></div>' +
      (Math.abs(assets.total - (liabilities.total + totalEquityWithEarnings)) > 0.5
        ? '<div class="hint" style="color:var(--danger); margin-top:8px;">⚠️ الميزانية مش متوازنة — فرق ' + formatMoney_(Math.abs(assets.total - (liabilities.total + totalEquityWithEarnings)), cur) + '</div>'
        : '<div class="hint" style="color:var(--success); margin-top:8px;">✅ متوازنة</div>') + '</div>';
    var __ht = document.getElementById('balanceSheetResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// قفل الفترات المحاسبية
// ============================================================
let periodSummaryCache_ = null;

function periodSummaryHtml_(s, cur) {
  const money = function (v) { return formatMoney_(v, cur); };
  const bad = Number(s.bad_entries || 0);
  return '<div class="card" style="background:var(--surface-2); padding:12px;">' +
    '<div class="card-row"><b>ملخص ' + escapeHtml_(s.period || '') + '</b><span class="pill ' + (s.closed ? 'danger' : 'success') + '">' + (s.closed ? 'مقفولة' : 'مفتوحة') + '</span></div>' +
    '<div class="card-row" style="margin-top:6px;"><span class="hint">قيود اليومية</span><span>' + fmtNum_(s.entries) + ' قيد · ' + money(s.entries_total) + '</span></div>' +
    '<div class="card-row" style="margin-top:4px;"><span class="hint">المبيعات</span><span>' + fmtNum_(s.sales) + ' بيعة · ' + money(s.sales_total) + '</span></div>' +
    '<div class="card-row" style="margin-top:4px;"><span class="hint">أوردرات الشراء</span><span>' + fmtNum_(s.purchase_orders) + ' أوردر · ' + money(s.purchase_orders_total) + '</span></div>' +
    '<div class="card-row" style="margin-top:4px;"><span class="hint">المصروفات</span><span>' + fmtNum_(s.expenses) + ' مصروف · ' + money(s.expenses_total) + '</span></div>' +
    '<div class="card-row" style="margin-top:4px;"><span class="hint">حركات المخزون</span><span>' + fmtNum_(s.stock_moves) + '</span></div>' +
    (bad > 0 ? '<div class="card-row" style="margin-top:6px;"><span class="hint" style="color:var(--danger);">قيود بقيمة صفر أو سالبة</span><b style="color:var(--danger);">' + fmtNum_(bad) + '</b></div>' : '') +
    '</div>';
}

async function renderPeriodsPage() {
  const now = new Date();
  const currentLabel = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
  try {
    const periods = await api.listAccountingPeriods();
    let html = '<div class="card"><div class="card-heading">🔒 قفل / فتح فترة</div><div class="card-desc">بعد قفل شهر، محدش يقدر يضيف بيعة أو مصروف بتاريخ فيه</div>' +
      '<div class="field"><label>الفترة</label><input type="month" id="periodLabel" value="' + currentLabel + '"></div>' +
      '<div class="card-row" style="gap:10px; margin-top:14px;">' +
      '<button class="btn secondary" onclick="previewPeriod_()">👁️ معاينة الفترة</button>' +
      '<button class="btn danger" onclick="submitClosePeriod_()">🔒 قفل الفترة</button></div>' +
      '<div id="periodSummaryBox" style="margin-top:14px;"></div></div>';

    html += '<div class="section-title">الفترات المسجّلة</div><div class="card">';
    if (periods.length === 0) {
      html += emptyRow_('🔒', 'لسه مفيش أي فترة اتقفلت');
    } else {
      let closedCount = 0;
      periods.forEach(function (p) { if (p.closed) closedCount += 1; });
      html += '<div class="table-wrap"><table><thead><tr><th>الفترة</th><th>الحالة</th><th>اتقفلت بواسطة</th><th>وقت القفل</th><th>إجراء</th></tr></thead><tbody>';
      html += periods.map(function (p) {
        return '<tr>' +
          '<td><b>' + escapeHtml_(p.periodLabel) + '</b></td>' +
          '<td><span class="pill ' + (p.closed ? 'danger' : 'success') + '">' + (p.closed ? 'مقفولة' : 'مفتوحة') + '</span></td>' +
          '<td>' + escapeHtml_(p.closedByName || '—') + '</td>' +
          '<td>' + (p.closedAt ? formatDateTime_(p.closedAt) : '—') + '</td>' +
          '<td>' + (p.closed ? '<button class="btn sm" onclick="openReopenPeriodModal_(\'' + p.periodLabel + '\')">🔓 فتح</button>' : '—') + '</td></tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(periods.length) + ' فترة · مقفولة ' + fmtNum_(closedCount) + '</td><td colspan="4"></td></tr></tfoot></table></div>';
    }
    html += '</div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function previewPeriod_() {
  const label = document.getElementById('periodLabel').value;
  const box = document.getElementById('periodSummaryBox');
  if (!label) { showToast_('اختار الشهر', 'error'); return; }
  try {
    const s = await api.getPeriodSummary(label);
    periodSummaryCache_ = s;
    if (box) box.innerHTML = periodSummaryHtml_(s, (state.settings && state.settings.currency) || 'جنيه');
  } catch (err) { showErrorToast_(err); }
}

async function submitClosePeriod_() {
  const label = document.getElementById('periodLabel').value;
  if (!label) { showToast_('اختار الشهر', 'error'); return; }
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  let s = periodSummaryCache_ && periodSummaryCache_.period === label ? periodSummaryCache_ : null;
  if (!s) {
    try { s = await api.getPeriodSummary(label); periodSummaryCache_ = s; } catch (err) { showErrorToast_(err); return; }
  }
  const body = periodSummaryHtml_(s, cur) + '<div class="hint" style="margin-top:10px;">بعد القفل محدش هيقدر يسجّل حركة بتاريخ في الشهر ده.</div>';
  openConfirmModal('تأكيد قفل فترة ' + escapeHtml_(label), body, async function () {
    try {
      await api.closeAccountingPeriod({ username: state.user.username }, label);
      periodSummaryCache_ = null;
      headerPeriodsCache_ = null; refreshHeaderMeta_(true);
      showToast_('تم قفل الفترة ' + label + ' ✅', 'success');
      renderPeriodsPage();
    } catch (err) { showErrorToast_(err); }
  });
}

function openReopenPeriodModal_(label) {
  openModal('🔓 فتح فترة ' + escapeHtml_(label), 'فتح شهر مقفول لازم يكون بسببه واضح — السبب هيتسجل في سجل النشاطات',
    '<div class="field"><label>سبب الفتح</label><input type="text" id="reopenPeriodReason" placeholder="مثال: قيد فايت من الشهر"></div>',
    '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="confirmReopenPeriod_(\'' + label + '\')">فتح الفترة</button>');
}

async function confirmReopenPeriod_(label) {
  const reason = (document.getElementById('reopenPeriodReason').value || '').trim();
  if (!reason) { showToast_('اكتب سبب فتح الفترة', 'error'); return; }
  try {
    await api.reopenAccountingPeriod({ username: state.user.username }, label, reason);
    headerPeriodsCache_ = null; refreshHeaderMeta_(true);
    closeModal();
    showToast_('تم فتح الفترة ' + label + ' ✅', 'success');
    renderPeriodsPage();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// الأصول الثابتة والإهلاك
// ============================================================
async function renderAdvancesLoansPage() {
  try {
    const loans = await api.listLoans();
    const cur = state.settings.currency || 'جنيه';
    const treasuryAccounts = await getTreasuryAccountsCached_();
    const treasuryOptions = treasuryAccountOptionsHtml_(treasuryAccounts);

    let html = '<div class="hint" style="margin-bottom:14px;">سلف الموظفين موجودة في "الموارد البشرية" — الشاشة دي بس لقروض المحل</div>';
    html += '<div class="card"><div class="card-heading">➕ قرض جديد</div>' +
      '<div class="field"><label>اسم القرض / الجهة</label><input type="text" id="loanName" placeholder="مثال: قرض بنك مصر"></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ</label><input type="number" id="loanAmount"></div>' +
      '<div class="field"><label>هيدخل في حساب</label><select id="loanTreasury">' + treasuryOptions + '</select></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>القسط الشهري (اختياري — للتذكير بالمواعيد)</label><input type="number" id="loanMonthlyInstallment"></div>' +
      '<div class="field"><label>تاريخ استحقاق أول قسط</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="loanNextDueDate"></div></div>' +
      '<label style="display:flex; align-items:center; gap:8px; margin-top:10px; cursor:pointer;"><input type="checkbox" id="loanIsOpening" onchange="onLoanOpeningToggle_()"> قرض قديم عندي بالفعل (رصيد افتتاحي) مش استلام فلوس دلوقتي</label>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitAddLoan_()">➕ إضافة القرض</button></div>';

    html += '<div class="card" style="margin-top:14px;"><div class="card-heading">القروض الحالية</div>';
    if (loans.length === 0) {
      html += emptyRow_('🏦', 'مفيش قروض مسجّلة');
    } else {
      let totPrin = 0, totRem = 0;
      loans.forEach(function (l) { totPrin += Number(l.principal || 0); totRem += Number(l.remainingBalance || 0); });
      html += '<div class="table-wrap"><table><thead><tr>' +
        '<th>القرض</th><th class="num">الأصلي</th><th class="num">المتبقي</th><th class="num">القسط الشهري</th><th class="num">القسط الجاي</th><th>سداد</th>' +
        '</tr></thead><tbody>';
      html += loans.map(function (l) {
        return '<tr>' +
          '<td><b>' + escapeHtml_(l.name) + '</b></td>' +
          '<td class="num">' + formatMoney_(l.principal, cur) + '</td>' +
          '<td class="num">' + formatMoney_(l.remainingBalance, cur) + '</td>' +
          '<td class="num">' + (l.monthlyInstallment ? formatMoney_(l.monthlyInstallment, cur) : '—') + '</td>' +
          '<td class="num">' + (l.nextDueDate ? formatDate_(l.nextDueDate) : '—') + '</td>' +
          '<td style="white-space:nowrap;">' + (Number(l.remainingBalance) > 0 ?
            '<input type="number" id="loanRepayAmount_' + l.id + '" placeholder="المبلغ" value="' + (l.monthlyInstallment || '') + '" style="width:90px; padding:6px 8px; background:var(--surface-2); color:var(--text); border:1px solid var(--border); border-radius:8px;"> ' +
            '<select id="loanRepayTreasury_' + l.id + '" style="width:130px; padding:6px 8px; background:var(--surface-2); color:var(--text); border:1px solid var(--border); border-radius:8px;">' + treasuryOptions + '</select> ' +
            '<button class="btn sm" onclick="submitRepayLoan_(\'' + l.id + '\')">💰 سداد</button>' :
            '<span class="pill success">مسدد بالكامل ✅</span>') + '</td>' +
          '</tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(loans.length) + ' قرض</td>' +
        '<td class="num">' + formatMoney_(totPrin, cur) + '</td><td class="num">' + formatMoney_(totRem, cur) + '</td>' +
        '<td colspan="3"></td></tr></tfoot></table></div>';
    }
    html += '</div>';

    setContent_(html);
    enhanceSelects_(document.getElementById('page-content'));
  } catch (err) { showErrorToast_(err); }
}

function onLoanOpeningToggle_() {
  var __ht = document.getElementById('loanTreasury'); if (__ht) __ht.parentElement.style.display = document.getElementById('loanIsOpening').checked ? 'none' : '';
}

async function submitAddLoan_() {
  const name = document.getElementById('loanName').value.trim();
  const amount = Number(document.getElementById('loanAmount').value);
  const isOpening = document.getElementById('loanIsOpening').checked;
  const monthlyInstallment = Number(document.getElementById('loanMonthlyInstallment').value) || null;
  const nextDueDate = document.getElementById('loanNextDueDate').value || null;
  if (!name || !amount) { showToast_('اسم القرض والمبلغ مطلوبين', 'error'); return; }
  try {
    await api.addLoan({ username: state.user.username }, {
      name: name, amount: amount, treasuryAccountId: document.getElementById('loanTreasury').value, isOpening: isOpening,
      monthlyInstallment: monthlyInstallment, nextDueDate: nextDueDate
    });
    showToast_('تم إضافة القرض ✅', 'success'); renderAdvancesLoansPage();
  } catch (err) { showErrorToast_(err); }
}

async function submitRepayLoan_(loanId) {
  const amount = Number(document.getElementById('loanRepayAmount_' + loanId).value);
  const treasuryAccountId = document.getElementById('loanRepayTreasury_' + loanId).value;
  if (!amount) { showToast_('اكتبي مبلغ السداد', 'error'); return; }
  try {
    await api.repayLoan({ username: state.user.username }, { loanId: loanId, amount: amount, treasuryAccountId: treasuryAccountId });
    showToast_('تم تسجيل السداد ✅', 'success'); renderAdvancesLoansPage();
  } catch (err) { showErrorToast_(err); }
}

async function renderFixedAssetsPage() {
  try {
    const assets = await api.listFixedAssets();
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="card"><div class="card-heading">🏗️ الأصول الثابتة</div><div class="card-desc">الإهلاك بيتحسب تلقائيًا خطي على مدة العمر الافتراضي (بالشهور)</div>' +
      '<button class="btn" style="margin-top:6px;" onclick="submitRunDepreciation_()">📉 تشغيل إهلاك الشهر الحالي</button></div>';

    html += '<div class="card" style="margin-top:14px; border:1px solid var(--accent);"><div class="card-heading">➕ أصل ثابت (رصيد افتتاحي)</div>' +
      '<div class="card-desc">أصل موجود عندك بالفعل من قبل — مش شراء جديد، فمش بيتخصم من الخزنة</div>' +
      '<div class="field" style="margin-top:10px;"><label>اسم الأصل</label><input type="text" id="faDescription" placeholder="مثال: أجهزة كمبيوتر"></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>التكلفة الأصلية</label><input type="number" id="faAmount"></div>' +
      '<div class="field"><label>العمر الافتراضي (بالشهور)</label><input type="number" id="faUsefulLife" value="36"></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>مستحمل قد إيه لحد دلوقتي (بالشهور)</label><input type="number" id="faElapsed" value="0"></div>' +
      '<div class="field"><label>طريقة الإهلاك</label><select id="faMethod"><option value="شهري">شهري (تلقائي)</option><option value="دفعة نهائية">دفعة واحدة آخر العمر</option></select></div></div>' +
      '<div class="field" style="margin-top:10px;"><label>أو دخّلي مجمع الإهلاك بالظبط لو عارفاه (اختياري — بيتجاهل حساب الشهور فوق)</label><input type="number" id="faAccumOverride" placeholder="سيبيه فاضي لو مش عارفة الرقم بالظبط"></div>' +
      '<div class="hint" style="margin-top:8px;">مثال: كمبيوتر بـ50,000 جنيه، عمره الافتراضي 5 سنين (60 شهر)، مستخدم من 3 سنين (36 شهر) — هيحسب مجمع الإهلاك تلقائي عن الـ36 شهر دول</div>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitAddOpeningFixedAsset_()">✅ إضافة الأصل</button></div>';

    html += '<div class="card" style="margin-top:14px;"><div class="card-heading">الأصول المسجّلة</div>';
    if (assets.length === 0) {
      html += emptyRow_('🏗️', 'لا يوجد أصول ثابتة مسجّلة');
    } else {
      let totCost = 0, totAccum = 0, totNet = 0;
      assets.forEach(function (a) {
        totCost += Number(a.amount || 0);
        totAccum += Number(a.accumulatedDepreciation || 0);
        totNet += Number(a.amount || 0) - Number(a.accumulatedDepreciation || 0);
      });
      html += '<div class="table-wrap"><table><thead><tr>' +
        '<th>الأصل</th><th class="num">التكلفة</th><th class="num">مجمع الإهلاك</th><th class="num">صافي القيمة</th>' +
        '<th class="num">العمر (شهر)</th><th>طريقة الإهلاك</th>' +
        '</tr></thead><tbody>';
      html += assets.map(function (a) {
        const net = Number(a.amount) - Number(a.accumulatedDepreciation);
        return '<tr>' +
          '<td><b>' + escapeHtml_(a.description || 'أصل') + '</b></td>' +
          '<td class="num">' + formatMoney_(a.amount, cur) + '</td>' +
          '<td class="num">' + formatMoney_(a.accumulatedDepreciation, cur) + '</td>' +
          '<td class="num">' + formatMoney_(net, cur) + '</td>' +
          '<td class="num">' + fmtNum_(a.usefulLifeMonths) + '</td>' +
          '<td>' + escapeHtml_(a.depreciationMethod || '—') + '</td>' +
          '</tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(assets.length) + ' أصل</td>' +
        '<td class="num">' + formatMoney_(totCost, cur) + '</td>' +
        '<td class="num">' + formatMoney_(totAccum, cur) + '</td>' +
        '<td class="num">' + formatMoney_(totNet, cur) + '</td>' +
        '<td colspan="2"></td></tr></tfoot></table></div>';
    }
    html += '</div>';
    setContent_(html);
  } catch (err) { showErrorToast_(err); }
}

async function submitAddOpeningFixedAsset_() {
  const description = document.getElementById('faDescription').value.trim();
  const amount = Number(document.getElementById('faAmount').value);
  const usefulLife = Number(document.getElementById('faUsefulLife').value);
  if (!description || !amount || !usefulLife) { showToast_('اسم الأصل والتكلفة والعمر الافتراضي مطلوبين', 'error'); return; }
  const accumOverrideRaw = document.getElementById('faAccumOverride').value;
  try {
    await api.addOpeningFixedAsset({ username: state.user.username }, {
      description: description, amount: amount, usefulLifeMonths: usefulLife,
      alreadyElapsedMonths: Number(document.getElementById('faElapsed').value) || 0,
      depreciationMethod: document.getElementById('faMethod').value,
      accumulatedDepreciationOverride: accumOverrideRaw === '' ? null : Number(accumOverrideRaw)
    });
    showToast_('تم إضافة الأصل ✅', 'success');
    renderFixedAssetsPage();
  } catch (err) { showErrorToast_(err); }
}

async function submitRunDepreciation_() {
  try { await api.runMonthlyDepreciation({ username: state.user.username }); showToast_('تم تشغيل الإهلاك الشهري ✅', 'success'); renderFixedAssetsPage(); }
  catch (err) { showErrorToast_(err); }
}

// ============================================================
// أرصدة أول مدة
// ============================================================
async function renderOpeningBalancesPage() {
  try {
    const [balances, accounts, treasuryAccounts] = await Promise.all([api.listOpeningBalances(), api.getAccounts(), getTreasuryAccountsCached_()]);
    const cur = state.settings.currency || 'جنيه';
    const today = new Date().toISOString().slice(0, 10);
    const leafAccounts = accounts.filter(function (a) { return !a.isGroup; }).sort(function (a, b) { return a.code.localeCompare(b.code, undefined, { numeric: true }); });

    let html = '<div class="card" style="border:1px solid var(--accent);"><div class="card-heading">🏁 خلصتِ إدخال كل الأرصدة؟ اقفليها على رأس المال</div>' +
      '<div class="card-desc">بينقل رصيد "رصيد افتتاحي" كله لرأس المال — موزّع على الشركاء حسب نسبة كل واحد — من غير ما يتحرك أي فلوس. اعمليها آخر خطوة بس بعد ما تخلصي كل الأصول والخصوم</div>' +
      '<div id="obPartnersRows" style="margin-top:12px;"></div>' +
      '<button class="btn secondary" style="margin-top:8px;" onclick="addObPartnerRow_()">➕ إضافة شريك تاني</button>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitFinalizeOpeningBalance_()">🏁 قفل واعتماد رأس المال</button></div>';

    html += '<div class="grid grid-2" style="margin-top:18px;">';

    html += '<div class="card"><div class="card-heading">🏦 رصيد افتتاحي لخزنة أو بنك</div>' +
      '<div class="card-desc">لو عندك أكتر من خزنة أو حساب بنكي، اختاري بالظبط أنهي واحد فيه الفلوس دي</div>' +
      '<div class="field"><label>الخزنة/البنك</label><select id="obTreasuryAccount">' +
        (treasuryAccounts.length === 0 ? '<option value="">لسه مفيش خزنة أو بنك مضاف — ضيفي واحد من "الخزنة والبنوك" الأول</option>' :
          treasuryAccounts.map(function (t) { return '<option value="' + t.id + '">' + t.name + ' (' + t.type + ')</option>'; }).join('')) +
      '</select></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ</label><input type="number" id="obTreasuryAmount"></div>' +
      '<div class="field"><label>التاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="obTreasuryDate" value="' + today + '"></div></div>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitTreasuryOpeningBalance_()">➕ إضافة وترحيل فورًا</button></div>';

    html += '<div class="card"><div class="card-heading">👤 مديونية سابقة لعميل</div>' +
      '<div class="card-desc">فلوس كانت عليها العملاء قبل ما تبدئي تستخدمي البرنامج — كل عميل باسمه لوحده، وتظهر بعدها في "حسابات العملاء"</div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>اسم العميل</label><input type="text" id="obCustName"></div>' +
      '<div class="field"><label>تليفون (اختياري)</label><input type="text" id="obCustPhone"></div></div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ</label><input type="number" id="obCustAmount"></div>' +
      '<div class="field"><label>التاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="obCustDate" value="' + today + '"></div></div>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitCustomerOpeningBalance_()">➕ إضافة العميل ده</button></div>';

    html += '</div>';

    html += '<div class="card" style="margin-top:18px;"><div class="card-heading">📂 رصيد افتتاحي — أي حساب تاني</div>' +
      '<div class="card-desc">للمخزون، الموردين، الأصول الثابتة، وأي حساب مش خزنة أو عميل</div>' +
      '<label style="display:flex; align-items:center; gap:8px; margin-top:10px; cursor:pointer;">' +
        '<input type="checkbox" id="obNewAccountToggle" onchange="toggleObNewAccount_()"><span style="font-size:13px;">الحساب ده جديد ولسه مش موجود في شجرة الحسابات</span>' +
      '</label>' +
      '<div id="obExistingAccountWrap"><div class="field" style="margin-top:10px;"><label>الحساب</label><select id="obAccount">' + leafAccounts.map(function (a) { return '<option value="' + a.id + '">' + a.code + ' — ' + a.name + ' (' + a.type + ')</option>'; }).join('') + '</select></div></div>' +
      '<div id="obNewAccountWrap" style="display:none;">' +
        '<div class="form-grid" style="margin-top:10px;">' +
          '<div class="field"><label>اسم الحساب الجديد</label><input type="text" id="obNewAccountName" placeholder="مثلاً: شيكات تحت التحصيل"></div>' +
          '<div class="field"><label>نوعه</label><select id="obNewAccountType"><option value="أصول">أصول</option><option value="خصوم">خصوم</option><option value="حقوق ملكية">حقوق ملكية</option><option value="إيرادات">إيرادات</option><option value="مصروفات">مصروفات</option></select></div>' +
        '</div>' +
        '<div class="hint" style="margin-top:8px;">هيتعمل تلقائيًا في شجرة الحسابات بكود مناسب — مش محتاجة تروحي تضيفيه بنفسك الأول</div>' +
      '</div>' +
      '<div class="form-grid" style="margin-top:10px;"><div class="field"><label>المبلغ</label><input type="number" id="obAmount"></div>' +
      '<div class="field"><label>التاريخ</label><input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" data-date-iso="1" id="obDate" value="' + today + '"></div></div>' +
      '<div class="field" style="margin-top:10px;"><label>وصف</label><input type="text" id="obDesc"></div>' +
      '<button class="btn success block" style="margin-top:14px;" onclick="submitOpeningBalance_()">➕ إضافة وترحيل فورًا</button>' +
      '<div class="hint" style="margin-top:8px;">أي رصيد بتضيفيه هنا بيترحّل تلقائيًا لدفتر اليومية على طول — مفيش خطوة تانية مطلوبة</div></div>';

    html += '<div class="section-title">الأرصدة المسجّلة</div><div class="card">';
    if (balances.length === 0) {
      html += emptyRow_('📂', 'لسه مفيش أرصدة أول مدة مضافة');
    } else {
      let totOb = 0;
      balances.forEach(function (b) { totOb += Number(b.amount || 0); });
      html += '<div class="table-wrap"><table><thead><tr><th>الحساب</th><th>الوصف</th><th class="num">المبلغ</th><th>الحالة</th></tr></thead><tbody>';
      html += balances.map(function (b) {
        return '<tr><td><b>' + escapeHtml_(b.accountName) + '</b></td>' +
          '<td>' + escapeHtml_(b.description || '—') + '</td>' +
          '<td class="num">' + formatMoney_(b.amount, cur) + '</td>' +
          '<td><span class="pill success">مُرحّل ✅</span></td></tr>';
      }).join('');
      html += '</tbody><tfoot><tr><td>الإجمالي · ' + fmtNum_(balances.length) + ' رصيد</td><td></td>' +
        '<td class="num">' + formatMoney_(totOb, cur) + '</td><td></td></tr></tfoot></table></div>';
    }
    html += '</div>';
    setContent_(html);
    obPartnerRowCount_ = 0;
    addObPartnerRow_();
  } catch (err) { showErrorToast_(err); }
}

let obPartnerRowCount_ = 0;
function addObPartnerRow_() {
  obPartnerRowCount_++;
  const rowId = 'obPartnerRow' + obPartnerRowCount_;
  const wrap = document.getElementById('obPartnersRows');
  if (!wrap) return;
  const isFirst = wrap.children.length === 0;
  const div = document.createElement('div');
  div.id = rowId;
  div.className = 'form-grid';
  div.style.marginTop = '8px';
  div.innerHTML =
    '<div class="field"><label>اسم الشريك' + (isFirst ? ' (أو صاحب المحل لو مفيش شركاء)' : '') + '</label><input type="text" class="obPartnerName" placeholder="سيف / صاحب المحل"></div>' +
    '<div class="field"><label>النسبة %</label><input type="number" class="obPartnerPercent" value="' + (isFirst ? '100' : '0') + '"></div>';
  wrap.appendChild(div);
}

function collectObPartnerRows_() {
  const rows = [];
  document.querySelectorAll('#obPartnersRows .form-grid').forEach(function (row) {
    const name = row.querySelector('.obPartnerName').value.trim();
    const percent = Number(row.querySelector('.obPartnerPercent').value);
    if (name && percent) rows.push({ name: name, percent: percent });
  });
  return rows;
}

async function submitFinalizeOpeningBalance_() {
  const partners = collectObPartnerRows_();
  if (partners.length === 0) { showToast_('اكتبي اسم شريك واحد على الأقل ونسبته', 'error'); return; }
  const totalPct = partners.reduce(function (s, p) { return s + p.percent; }, 0);
  if (Math.abs(totalPct - 100) > 0.5) { showToast_('مجموع النسب لازم يساوي 100% (دلوقتي ' + totalPct + '%)', 'error'); return; }
  if (!confirm('هتقفلي رصيد "رصيد افتتاحي" الحالي وتوزّعيه على الشركاء دول. متأكدة إنك خلّصتِ كل الأصول والخصوم؟')) return;
  try {
    const res = await api.finalizeOpeningBalanceToCapitalMulti({ username: state.user.username }, partners);
    showToast_('تم النقل ✅ رأس المال دلوقتي ' + res.amount, 'success');
    renderOpeningBalancesPage();
  } catch (err) { showErrorToast_(err); }
}

async function submitTreasuryOpeningBalance_() {
  const treasuryAccountId = document.getElementById('obTreasuryAccount').value;
  const amount = Number(document.getElementById('obTreasuryAmount').value);
  if (!treasuryAccountId || !amount) { showToast_('اختاري الخزنة/البنك واكتبي المبلغ', 'error'); return; }
  try {
    await api.addTreasuryOpeningBalance({ username: state.user.username }, {
      treasuryAccountId: treasuryAccountId, amount: amount, asOfDate: document.getElementById('obTreasuryDate').value
    });
    showToast_('تم الإضافة والترحيل ✅', 'success');
    renderOpeningBalancesPage();
  } catch (err) { showErrorToast_(err); }
}

async function submitCustomerOpeningBalance_() {
  const name = document.getElementById('obCustName').value.trim();
  const amount = Number(document.getElementById('obCustAmount').value);
  if (!name || !amount) { showToast_('اسم العميل والمبلغ مطلوبين', 'error'); return; }
  try {
    await api.addCustomerOpeningBalance({ username: state.user.username }, {
      customerName: name, customerPhone: document.getElementById('obCustPhone').value.trim(),
      amount: amount, asOfDate: document.getElementById('obCustDate').value
    });
    showToast_('تم إضافة العميل ✅ هتلاقيه في حسابات العملاء', 'success');
    document.getElementById('obCustName').value = ''; document.getElementById('obCustPhone').value = ''; document.getElementById('obCustAmount').value = '';
    renderOpeningBalancesPage();
  } catch (err) { showErrorToast_(err); }
}

function toggleObNewAccount_() {
  const isNew = document.getElementById('obNewAccountToggle').checked;
  document.getElementById('obExistingAccountWrap').style.display = isNew ? 'none' : '';
  document.getElementById('obNewAccountWrap').style.display = isNew ? '' : 'none';
}

async function submitOpeningBalance_() {
  const isNew = document.getElementById('obNewAccountToggle').checked;
  const amount = Number(document.getElementById('obAmount').value);
  const asOfDate = document.getElementById('obDate').value;
  const description = document.getElementById('obDesc').value;
  if (!amount) { showToast_('المبلغ مطلوب', 'error'); return; }

  if (isNew) {
    const name = document.getElementById('obNewAccountName').value.trim();
    const type = document.getElementById('obNewAccountType').value;
    if (!name) { showToast_('اسم الحساب الجديد مطلوب', 'error'); return; }
    try {
      await api.addOpeningBalanceNewAccount({ username: state.user.username }, { accountName: name, accountType: type, amount: amount, asOfDate: asOfDate, description: description });
      showToast_('تم إنشاء الحساب وترحيل الرصيد ✅', 'success'); renderOpeningBalancesPage();
    } catch (err) { showErrorToast_(err); }
    return;
  }

  const accountSelect = document.getElementById('obAccount');
  const accountText = accountSelect.options[accountSelect.selectedIndex] ? accountSelect.options[accountSelect.selectedIndex].text : '';
  const payload = { accountId: accountSelect.value, amount: amount, asOfDate: asOfDate, description: description };
  if (!payload.accountId) { showToast_('الحساب مطلوب', 'error'); return; }

  if (accountText.indexOf('المخزون') !== -1) {
    const confirmed = confirm('⚠️ ده رقم مجرد بس، مش هيسجل منتجات حقيقية ولا يربطها بمورد.\n\nلو نويتي بعد كده تضيفي نفس البضاعة دي كمنتجات من "أوردر شراء → رصيد افتتاحي"، الرقم هيتضاعف (يتحط مرتين).\n\nمتأكدة إنك عايزة تكمّلي بالطريقة دي؟');
    if (!confirmed) return;
  }

  try { await api.addOpeningBalance({ username: state.user.username }, payload); showToast_('تم الإضافة والترحيل ✅', 'success'); renderOpeningBalancesPage(); }
  catch (err) { showErrorToast_(err); }
}

// ============================================================
// البحث الموحّد (Smart Search)
// ============================================================
let globalSearchDebounce_;
function onGlobalSearchInput_(value) {
  clearTimeout(globalSearchDebounce_);
  const dropdown = document.getElementById('globalSearchDropdown');
  if (!value || value.trim().length < 2) { dropdown.style.display = 'none'; return; }
  globalSearchDebounce_ = setTimeout(async function () {
    try {
      const result = await api.globalSearch(value.trim());
      const groups = [
        { key: 'products', label: '🏷️ منتجات' }, { key: 'customers', label: '👤 عملاء' },
        { key: 'suppliers', label: '🚚 موردون' }, { key: 'invoices', label: '📄 فواتير' }
      ];
      let html = '';
      groups.forEach(function (g) {
        const items = result[g.key] || [];
        if (items.length === 0) return;
        html += '<div style="padding:8px 12px 4px; font-size:11px; font-weight:800; color:var(--text-faint);">' + g.label + '</div>';
        html += items.map(function (it) {
          return '<div class="list-item" style="padding:8px 12px; cursor:pointer;" onclick="onGlobalSearchResultClick_(\'' + it.page + '\')"><span>' + it.label + '</span></div>';
        }).join('');
      });
      if (!html) html = '<div class="empty-state" style="padding:20px;"><span class="emoji" style="font-size:20px;">🔍</span><div class="msg" style="font-size:12px;">مفيش نتائج</div></div>';
      dropdown.innerHTML = html;
      dropdown.style.display = 'block';
    } catch (err) { /* صامت */ }
  }, 350);
}

function onGlobalSearchResultClick_(page) {
  var __ht = document.getElementById('globalSearchDropdown'); if (__ht) __ht.style.display = 'none';
  var __ht = document.getElementById('globalSearchInput'); if (__ht) __ht.value = '';
  if (page) navigate(page);
}

document.addEventListener('click', function (e) {
  const dropdown = document.getElementById('globalSearchDropdown');
  if (!dropdown) return;
  if (dropdown.style.display === 'block' && !dropdown.contains(e.target) && e.target.id !== 'globalSearchInput') dropdown.style.display = 'none';
});

// ============================================================
// المرفقات — Modal عام يُستخدم من أي شاشة
// ============================================================
let attachmentsModalCtx_ = null;

async function openAttachmentsModal_(entityType, entityId, label) {
  attachmentsModalCtx_ = { entityType: entityType, entityId: entityId };
  openModal('📎 مرفقات — ' + (label || ''), '', '<div id="attachmentsModalBody">جاري التحميل...</div>',
    '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
  await refreshAttachmentsModal_();
}

async function refreshAttachmentsModal_() {
  try {
    const files = await api.listAttachments(attachmentsModalCtx_.entityType, attachmentsModalCtx_.entityId);
    let html = '<div class="field"><input type="file" id="attachmentFileInput"></div>' +
      '<button class="btn success block" style="margin-top:10px;" onclick="submitAttachmentUpload_()">⬆️ رفع الملف</button>' +
      '<div style="margin-top:16px;">';
    html += files.length === 0 ? emptyRow_('📎', 'لسه مفيش مرفقات') :
      files.map(function (f) {
        return '<div class="list-item"><a href="' + f.fileUrl + '" target="_blank" style="color:var(--info); text-decoration:none;">📄 ' + f.fileName + '</a>' +
          '<button class="btn secondary" style="padding:2px 8px; font-size:11px;" onclick="deleteAttachment_(\'' + f.id + '\')">🗑️</button></div>';
      }).join('');
    html += '</div>';
    var __ht = document.getElementById('attachmentsModalBody'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function submitAttachmentUpload_() {
  const input = document.getElementById('attachmentFileInput');
  if (!input.files || input.files.length === 0) { showToast_('اختاري ملف الأول', 'error'); return; }
  try {
    await api.uploadAttachment(state.user, attachmentsModalCtx_.entityType, attachmentsModalCtx_.entityId, input.files[0]);
    showToast_('تم رفع الملف ✅', 'success');
    refreshAttachmentsModal_();
  } catch (err) { showErrorToast_(err); }
}

async function deleteAttachment_(id) {
  try {
    await api.deleteAttachment(id);
    showToast_('تم الحذف', 'success');
    refreshAttachmentsModal_();
  } catch (err) { showErrorToast_(err); }
}

// ============================================================
// اختصارات لوحة المفاتيح
// ============================================================
const KEYBOARD_SHORTCUTS_HELP = [
  { keys: 'Ctrl + K', desc: 'التركيز على البحث الشامل' },
  { keys: 'Esc', desc: 'إغلاق أي نافذة منبثقة' },
  { keys: 'Ctrl + Enter', desc: 'تأكيد بيعة الكاشير (لو السلة فيها أصناف)' },
  { keys: 'Alt + D', desc: 'الذهاب للداشبورد' },
  { keys: 'Alt + P', desc: 'الذهاب لشاشة الكاشير' },
  { keys: 'Alt + I', desc: 'الذهاب لشاشة المخزون' },
  { keys: 'Alt + S', desc: 'الذهاب لشاشة المبيعات' },
  { keys: '?', desc: 'عرض قائمة الاختصارات دي' }
];

document.addEventListener('keydown', function (e) {
  const tag = (e.target.tagName || '').toLowerCase();
  const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

  if (e.key === 'Escape') {
    const overlay = document.getElementById('modalOverlay');
    if (overlay && overlay.style.display !== 'none') { closeModal(); return; }
    const dropdown = document.getElementById('globalSearchDropdown');
    if (dropdown) dropdown.style.display = 'none';
    const notifDropdown = document.getElementById('notifDropdown');
    if (notifDropdown) notifDropdown.style.display = 'none';
    return;
  }

  if (e.ctrlKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const input = document.getElementById('globalSearchInput');
    if (input) input.focus();
    return;
  }

  if (e.ctrlKey && e.key === 'Enter') {
    if (state.currentPage === 'pos' && typeof submitPosSale_ === 'function' && posCart.length > 0) { e.preventDefault(); submitPosSale_(); }
    return;
  }

  if (!typing && e.altKey) {
    const map = { d: 'dashboard', p: 'pos', i: 'inventory', s: 'sales', e: 'expenses', h: 'hr', a: 'accounts' };
    const target = map[e.key.toLowerCase()];
    if (target) { e.preventDefault(); navigate(target); }
    return;
  }

  if (!typing && e.key === '?') { e.preventDefault(); showKeyboardShortcutsHelp_(); }
});

// ✅ Enter في أي خانة يودّي للخانة اللي بعدها في نفس الفورم، ولو
// إنتِ في آخر خانة يضغط زرار "الحفظ/الإضافة" تلقائي
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Enter') return;
  const el = e.target;
  const tag = (el.tagName || '').toLowerCase();
  if (tag !== 'input') return;
  const type = (el.type || '').toLowerCase();
  if (['checkbox', 'radio', 'button', 'file', 'submit'].indexOf(type) !== -1) return;
  const idLower = (el.id || '').toLowerCase();
  if (idLower.indexOf('search') !== -1) return; // خانات البحث الحي، مش فورم بتتبعت

  const scope = el.closest('#modalBox') || el.closest('.card');
  if (!scope) return;

  const focusables = Array.prototype.slice.call(scope.querySelectorAll('input, select, textarea'))
    .filter(function (f) { return !f.disabled && f.offsetParent !== null; });
  const idx = focusables.indexOf(el);

  if (idx !== -1 && idx < focusables.length - 1) {
    e.preventDefault();
    const next = focusables[idx + 1];
    next.focus();
    if (next.select) next.select();
    return;
  }

  const btn = scope.querySelector('button.btn.success, button.btn-success, button.success');
  if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
});

const KEYBOARD_SHORTCUTS_HELP_EXTRA = [
  { keys: 'Enter', desc: 'وانتِ بتملي أي فورم — يودّيكِ للخانة اللي بعدها، وفي آخر خانة يحفظ تلقائي' },
  { keys: 'Alt + E', desc: 'الذهاب لشاشة المصروفات' },
  { keys: 'Alt + H', desc: 'الذهاب للموارد البشرية' },
  { keys: 'Alt + A', desc: 'الذهاب لشجرة الحسابات' }
];
Array.prototype.push.apply(KEYBOARD_SHORTCUTS_HELP, KEYBOARD_SHORTCUTS_HELP_EXTRA);

function showKeyboardShortcutsHelp_() {
  const rows = KEYBOARD_SHORTCUTS_HELP.map(function (s) {
    return '<div class="list-item"><span>' + s.desc + '</span><span class="pill info" style="font-family:monospace;">' + s.keys + '</span></div>';
  }).join('');
  openModal('⌨️ اختصارات لوحة المفاتيح', '', '<div>' + rows + '</div>', '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
}

// ============================================================
// الذكاء الاصطناعي — أصناف راكدة + توقع مبيعات + تحليل Gemini
// ============================================================
async function loadStagnantStock_() {
  var __ht = document.getElementById('aiResult'); if (__ht) __ht.innerHTML = '<div class="empty-state" style="padding:20px;"><span class="emoji">⏳</span></div>';
  try {
    const rows = await api.getStagnantStock(60);
    let html = '<div class="card-heading" style="font-size:13px; margin-bottom:8px;">📦 أصناف مالهاش حركة بيع من 60 يوم</div>';
    html += rows.length === 0 ? emptyRow_('✅', 'مفيش أصناف راكدة، الوضع تمام') :
      '<div class="table-wrap"><table><thead><tr><th>الصنف</th><th>الكمية المتاحة</th><th>آخر بيعة</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + r.productName + ' (' + r.variantCode + ')</td><td>' + r.quantity + '</td><td>' + (r.daysSinceLastSale ? 'من ' + r.daysSinceLastSale + ' يوم' : 'لسه معملهاش بيعة خالص') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var __ht = document.getElementById('aiResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function loadSalesForecast_() {
  var __ht = document.getElementById('aiResult'); if (__ht) __ht.innerHTML = '<div class="empty-state" style="padding:20px;"><span class="emoji">⏳</span></div>';
  try {
    const f = await api.getSalesForecast();
    const cur = state.settings.currency || 'جنيه';
    let html = '<div class="card-heading" style="font-size:13px; margin-bottom:8px;">📈 توقع مبيعات الأسبوع الجاي</div>';
    html += rowLine_('متوسط المبيعات الأسبوعي (آخر 8 أسابيع)', formatMoney_(f.averageWeekly, cur));
    html += rowLine_('الاتجاه (فرق آخر أسبوعين)', (f.trend >= 0 ? '↑ +' : '↓ ') + formatMoney_(Math.abs(f.trend), cur));
    html += rowLine_('التوقع للأسبوع الجاي', formatMoney_(f.nextWeekForecast, cur), true);
    var __ht = document.getElementById('aiResult'); if (__ht) __ht.innerHTML = html;
  } catch (err) { showErrorToast_(err); }
}

async function loadAiInsights_() {
  var __ht = document.getElementById('aiResult'); if (__ht) __ht.innerHTML = '<div class="empty-state" style="padding:20px;"><span class="emoji">✨</span><div class="msg" style="font-size:12px;">بيفكر...</div></div>';
  try {
    const income = await api.getIncomeStatement(document.getElementById('repStart').value, document.getElementById('repEnd').value);
    const stagnant = await api.getStagnantStock(60);
    const forecast = await api.getSalesForecast();
    const cur = state.settings.currency || 'جنيه';
    const context = 'إجمالي المبيعات: ' + formatMoney_(income.totalSales, cur) + '\nصافي الربح: ' + formatMoney_(income.netProfitBeforeTax, cur) +
      '\nعدد الأصناف الراكدة (60 يوم بدون بيع): ' + stagnant.length +
      '\nمتوسط المبيعات الأسبوعي: ' + formatMoney_(forecast.averageWeekly, cur) + '\nالتوقع للأسبوع الجاي: ' + formatMoney_(forecast.nextWeekForecast, cur);
    const insight = await api.getAiInsights(context);
    var __ht = document.getElementById('aiResult'); if (__ht) __ht.innerHTML = '<div class="card" style="background:var(--surface-2); white-space:pre-wrap; line-height:1.9; font-size:13px;">' + insight + '</div>';
  } catch (err) { showErrorToast_(err); }
}

// ------------------------------------------------------------
// سجل النشاطات (Audit Log)
// ------------------------------------------------------------
const OPERATION_LABELS_ = {
  ADD_ACCOUNT: 'إضافة حساب', DELETE_ACCOUNT: 'حذف حساب', RENAME_ACCOUNT: 'تعديل حساب',
  ADD_CAPITAL_MOVEMENT: 'حركة رأس مال', ADD_PARTNER_OPENING_CAPITAL: 'رصيد افتتاحي شريك', SET_PARTNER_ACTIVE: 'تفعيل/تعطيل شريك', SET_PARTNER_RATES: 'تعديل نسب شريك', WITHDRAW_ADMIN_RIGHT: 'سحب نسبة إدارة',
  ADD_CUSTOMER_OPENING_BALANCE: 'رصيد افتتاحي عميل', ADD_EMPLOYEE_ADVANCE: 'سلفة موظف', SETTLE_EMPLOYEE_ADVANCE: 'تسوية سلفة موظف',
  ADD_EXPENSE: 'تسجيل مصروف', ADD_ITEMS_TO_INVOICE: 'إضافة أصناف لفاتورة', ADD_LOAN: 'قرض جديد', REPAY_LOAN: 'سداد قرض',
  ADD_OPENING_BALANCE: 'رصيد افتتاحي', ADD_OPENING_FIXED_ASSET: 'أصل ثابت (رصيد سابق)', ADD_OPENING_INVENTORY: 'مخزون افتتاحي', ADD_TREASURY_OPENING_BALANCE: 'رصيد افتتاحي خزنة',
  ADD_OTHER_REVENUE: 'إيراد آخر', ADD_PRODUCT: 'إضافة منتج', ADD_PRODUCT_WITH_VARIANTS: 'إضافة منتج بمتغيرات', ADD_VARIANT: 'إضافة متغير',
  ADMIN_RESTORE_TABLE: 'استرجاع نسخة احتياطية', APPROVE_PURCHASE_REQUEST: 'اعتماد طلب شراء',
  BULK_MOVE_CATEGORY_PRODUCTS: 'نقل منتجات لفئة', CLOSE_PERIOD: 'قفل فترة محاسبية', REOPEN_PERIOD: 'إعادة فتح فترة',
  CONVERT_CATEGORY: 'تحويل فئة', CREATE_CATEGORY: 'إضافة فئة', UPDATE_CATEGORY: 'تعديل فئة', REPARENT_SUBCATEGORY: 'نقل فئة فرعية',
  CREATE_PURCHASE_ORDER: 'أوردر شراء جديد', CREATE_PURCHASE_REQUEST: 'طلب شراء جديد', CREATE_QUICK_INVOICE: 'فاتورة سريعة', OPEN_INVOICE: 'فتح فاتورة',
  DELETE_JOURNAL_ENTRY: 'حذف قيد يومية', FINALIZE_OPENING_BALANCE: 'اعتماد رصيد افتتاحي', FINALIZE_OPENING_BALANCE_MULTI: 'اعتماد أرصدة افتتاحية',
  LOCK_OPENING_BALANCES: 'قفل الأرصدة الافتتاحية', POST_OPENING_BALANCES: 'ترحيل أرصدة افتتاحية',
  PAY_INVOICE_INSTALLMENT: 'تحصيل من فاتورة', PAY_SALARY: 'صرف مرتب', PAY_SUPPLIER_INSTALLMENT: 'دفع لمورد',
  PETTY_CASH_MOVEMENT: 'حركة عهدة', RECORD_RETURN: 'مرتجع بيع', RECORD_SALE: 'بيعة جديدة',
  RESTORE_DELETED: 'استرجاع من سلة المحذوفات', RUN_MONTHLY_ADMIN_FEE: 'ترحيل نسبة إدارة شهرية', RUN_MONTHLY_DEPRECIATION: 'ترحيل إهلاك شهري', RUN_MONTHLY_SALARIES: 'ترحيل مرتبات الشهر',
  SET_EXCHANGE_RATE: 'تحديث سعر صرف', SOFT_DELETE: 'حذف (لسلة المحذوفات)', STANDALONE_RETURN: 'مرتجع مباشر',
  SUPPLIER_RETURN: 'مرتجع مورد', SUPPLIER_RETURN_STANDALONE: 'مرتجع مورد مباشر', TRANSFER_STOCK: 'نقل مخزون بين مخازن', TRANSFER_TREASURY: 'تحويل بين حسابات الخزنة',
  UPDATE_CHECK_STATUS: 'تحديث حالة شيك', UPDATE_PRODUCT: 'تعديل منتج'
};
function operationLabel_(code) { return OPERATION_LABELS_[code] || code.replace(/_/g, ' '); }

let auditLogCache_ = [];
let auditLogFiltered_ = [];

function renderAuditLogPage() {
  const ops = Object.keys(OPERATION_LABELS_).sort(function (x, y) { return operationLabel_(x).localeCompare(operationLabel_(y), 'ar'); });
  setContent_(
    '<div class="erp-toolbar">' +
      '<div class="field"><label>بحث</label><input type="text" id="auditLogSearch" oninput="filterAuditLog_()" placeholder="اسم المستخدم أو التفاصيل"></div>' +
      '<div class="field"><label>نوع العملية</label><select id="auditLogOp" onchange="filterAuditLog_()"><option value="">كل العمليات</option>' +
        ops.map(function (k) { return '<option value="' + k + '">' + escapeHtml_(operationLabel_(k)) + '</option>'; }).join('') + '</select></div>' +
      '<div class="spacer"></div>' +
      '<button class="btn secondary" onclick="loadAuditLog_()">🔄 تحديث</button>' +
    '</div>' +
    '<div id="auditLogList"></div>'
  );
  loadAuditLog_();
}

async function loadAuditLog_() {
  try {
    auditLogCache_ = await api.getOperationsLog(300);
    filterAuditLog_();
  } catch (err) { showErrorToast_(err); }
}

function filterAuditLog_() {
  const qEl = document.getElementById('auditLogSearch');
  const opEl = document.getElementById('auditLogOp');
  const q = (qEl ? qEl.value : '').trim().toLowerCase();
  const op = opEl ? opEl.value : '';
  let rows = auditLogCache_ || [];
  if (op) rows = rows.filter(function (r) { return r.operation === op; });
  if (q) {
    rows = rows.filter(function (r) {
      const details = (function () { try { return JSON.stringify(r.details || {}); } catch (e) { return ''; } })();
      return (r.actor || '').toLowerCase().indexOf(q) >= 0 || operationLabel_(r.operation).toLowerCase().indexOf(q) >= 0 ||
        r.operation.toLowerCase().indexOf(q) >= 0 || details.toLowerCase().indexOf(q) >= 0;
    });
  }
  auditLogFiltered_ = rows;
  renderAuditLogRows_(rows);
}

function renderAuditLogRows_(rows) {
  const el = document.getElementById('auditLogList');
  if (!el) return;
  if (rows.length === 0) { el.innerHTML = emptyRow_('🕵️', 'لا يوجد نشاطات'); return; }
  let html = '<div class="table-wrap"><table><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>تفاصيل</th></tr></thead><tbody>';
  html += rows.map(function (r, idx) {
    let detailsSummary = '';
    try {
      const d = r.details || {};
      detailsSummary = Object.keys(d).slice(0, 3).map(function (k) { return k + ': ' + escapeHtml_(String(d[k])); }).join(' · ');
    } catch (e) { /* تجاهل */ }
    return '<tr onclick="openAuditRow_(' + idx + ')" style="cursor:pointer;"><td class="num" style="white-space:nowrap; font-size:11.5px;">' + formatDateTime_(r.loggedAt) + '</td><td>' + escapeHtml_(r.actor) + '</td>' +
      '<td><span class="pill info">' + escapeHtml_(operationLabel_(r.operation)) + '</span></td><td style="font-size:11.5px; color:var(--text-dim);">' + detailsSummary + '</td></tr>';
  }).join('');
  html += '</tbody><tfoot><tr><td colspan="2">عدد العمليات</td><td class="num" colspan="2">' + fmtNum_(rows.length) + '</td></tr></tfoot></table></div>';
  html += '<button class="btn secondary" style="margin-top:12px;" onclick="exportAuditLog_()">📥 تصدير إكسل</button>';
  el.innerHTML = html;
}

function openAuditRow_(idx) {
  const r = (auditLogFiltered_ || [])[idx];
  if (!r) return;
  let pretty = '';
  try { pretty = JSON.stringify(r.details || {}, null, 2); } catch (e) { pretty = ''; }
  openModal('🕵️ ' + escapeHtml_(operationLabel_(r.operation)), escapeHtml_(r.actor) + ' · ' + formatDateTime_(r.loggedAt),
    '<pre style="white-space:pre-wrap; font-size:12px; line-height:1.8; background:var(--surface-2); padding:12px; border-radius:10px; direction:ltr; text-align:left; margin:0;">' + escapeHtml_(pretty) + '</pre>',
    '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
}

function exportAuditLog_() {
  exportToExcel_('سجل النشاطات', [
    { key: 'loggedAt', label: 'الوقت' }, { key: 'actor', label: 'المستخدم' }, { key: 'operationLabel', label: 'العملية' }, { key: 'detailsText', label: 'تفاصيل' }
  ], (auditLogFiltered_ || auditLogCache_ || []).map(function (r) {
    return { loggedAt: formatDateTime_(r.loggedAt), actor: r.actor, operationLabel: operationLabel_(r.operation), detailsText: JSON.stringify(r.details || {}) };
  }));
}

