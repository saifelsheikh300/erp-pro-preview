// ============================================================
// customers.js v6 — شاشة العملاء بشكل ERPNext
//  • ليستة: فلاتر (بحث/قايمة سعر/فوق الحد) + ترتيب من رأس العمود + ترقيم صفحات
//  • فورم صفحة كاملة بتابات وشريط حالة (مش مودال)
//  • نفس منطق البيانات بتاع v5 (rpc_customers_list / rpc_add_customer / rpc_update_customer / rpc_delete_customer)
//  • مفيش أي تعديل على app.js
// ============================================================
(function () {
  if (window.__customersPatch) return;
  window.__customersPatch = true;

  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v) : String(v == null ? '' : v); }
  function num_(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function money_(v) { if (typeof fmtNum_ === 'function') return fmtNum_(v); return num_(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function toast_(m, t) { if (typeof showToast_ === 'function') showToast_(m, t || 'success'); }
  function errToast_(e) { if (typeof showErrorToast_ === 'function') showErrorToast_(e); else toast_(String((e && e.message) || e), 'error'); }
  function rpc_(n, p) { return supabaseClient.rpc(n, p); }
  function setContent_(html) { var c = document.getElementById('content'); if (c) c.innerHTML = html; }
  function enhance_() {
    try { if (typeof enhanceSelects_ === 'function') enhanceSelects_(document.getElementById('content')); } catch (e) {}
  }

  var cu = { rows: [], q: '', total: 0, lists: [], loaded: false,
             sort: { key: 'name', dir: 1 }, page: 1, size: 25,
             listFilter: '', onlyOver: false };

  // ---------- أدوات ----------
  function cmp_(x, y) {
    var nx = Number(x), ny = Number(y);
    var bothNum = x !== null && x !== undefined && x !== '' && y !== null && y !== undefined && y !== '' && isFinite(nx) && isFinite(ny);
    if (bothNum) return nx - ny;
    return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), 'ar');
  }
  function sortRows_(rows, key, dir) {
    return rows.slice().sort(function (a, b) {
      var r = cmp_(a[key], b[key]);
      if (r === 0) r = cmp_(a.name, b.name);
      return r * (dir < 0 ? -1 : 1);
    });
  }
  function th_(label, key, sort, cls) {
    var mark = sort.key === key ? (sort.dir > 0 ? ' ▲' : ' ▼') : '';
    return '<th class="sortable ' + (cls || '') + '" onclick="cuSort_(\'' + key + '\')">' + label + mark + '</th>';
  }
  function filtered_() {
    var rows = cu.rows.filter(function (c) {
      if (cu.listFilter && String(c.priceListId || '') !== cu.listFilter) return false;
      if (cu.onlyOver) {
        var lim = Number(c.creditLimit) || 0;
        if (!(lim > 0 && Number(c.balance) > lim)) return false;
      }
      return true;
    });
    return sortRows_(rows, cu.sort.key, cu.sort.dir);
  }

  async function loadLists_() {
    try {
      var r = await rpc_('rpc_price_lists_list');
      cu.lists = (r.error ? [] : (r.data || []));
    } catch (e) { cu.lists = []; }
    return cu.lists;
  }
  async function loadRows_() {
    var r = await rpc_('rpc_customers_list', { p_search: cu.q || null, p_page: 1, p_size: 200 });
    if (r.error) throw r.error;
    var d = r.data || {};
    cu.rows = d.rows || [];
    cu.total = d.total || cu.rows.length;
  }

  // ---------- الليستة ----------
  function pagerHtml_(page, pages, from, to, total) {
    var opts = [10, 25, 50, 100].map(function (n) {
      return '<option value="' + n + '"' + (Number(cu.size) === n ? ' selected' : '') + '>' + n + '</option>';
    }).join('');
    return '<div class="ex-pager">' +
      '<span class="sp">عرض ' + from + '–' + to + ' من ' + total + '</span>' +
      '<button class="ex-btn" style="padding:4px 10px;"' + (page <= 1 ? ' disabled' : '') + ' onclick="cuPage_(-1)">‹ السابق</button>' +
      '<span class="sp">صفحة ' + page + ' / ' + pages + '</span>' +
      '<button class="ex-btn" style="padding:4px 10px;"' + (page >= pages ? ' disabled' : '') + ' onclick="cuPage_(1)">التالي ›</button>' +
      '<span class="sp" style="margin-inline-start:auto;">صفوف في الصفحة</span>' +
      '<select class="ex-btn" style="padding:4px 8px;width:auto!important;min-width:74px;" onchange="cuSize_(this.value)">' + opts + '</select>' +
      '</div>';
  }

  function tableHtml_() {
    if (!cu.loaded) return '<div class="list-item">جاري التحميل...</div>';
    var rows = filtered_();
    var pages = Math.max(1, Math.ceil(rows.length / cu.size));
    if (cu.page > pages) cu.page = pages;
    var start = (cu.page - 1) * cu.size;
    var pageRows = rows.slice(start, start + cu.size);
    var sumBal = 0, sumSales = 0;
    rows.forEach(function (c) { sumBal += Number(c.balance) || 0; sumSales += Number(c.totalPurchases) || 0; });

    var h = '<table class="ex-tbl"><thead><tr>' +
      th_('العميل', 'name', cu.sort) +
      th_('التليفون', 'phone', cu.sort) +
      th_('قايمة السعر', 'priceList', cu.sort) +
      th_('حد الائتمان', 'creditLimit', cu.sort, 'num') +
      th_('الرصيد', 'balance', cu.sort, 'num') +
      th_('فواتير', 'invoicesCount', cu.sort, 'num') +
      th_('إجمالي المشتريات', 'totalPurchases', cu.sort, 'num') +
      '<th style="width:110px;">إجراءات</th></tr></thead><tbody>';

    if (!pageRows.length) {
      h += '<tr><td colspan="8" style="text-align:center;opacity:.6;padding:26px;">' +
        (cu.q ? ('مفيش عميل مطابق لـ«' + esc_(cu.q) + '»') : 'لسه مفيش عملاء مسجلين — اضغط «عميل جديد»') +
        '</td></tr>';
    }
    pageRows.forEach(function (c) {
      var bal = Number(c.balance) || 0;
      var lim = Number(c.creditLimit) || 0;
      var over = lim > 0 && bal > lim;
      h += '<tr>' +
        '<td><b>' + esc_(c.name || '(بدون اسم)') + '</b>' +
          (c.address ? '<div style="font-size:11px;opacity:.55;margin-top:2px;">' + esc_(c.address) + '</div>' : '') + '</td>' +
        '<td style="font-size:12px;white-space:nowrap;direction:ltr;text-align:right;">' + esc_(c.phone || '') + '</td>' +
        '<td style="font-size:12px;">' + (c.priceList ? '<span class="ex-pill draft">' + esc_(c.priceList) + '</span>' : '<span style="opacity:.45;">—</span>') + '</td>' +
        '<td class="num">' + (lim > 0 ? money_(lim) : '<span style="opacity:.45;">بدون حد</span>') + '</td>' +
        '<td class="num">' + money_(bal) + (over ? ' <span class="ex-pill warn">فوق الحد</span>' : '') + '</td>' +
        '<td class="num">' + (c.invoicesCount || 0) + '</td>' +
        '<td class="num">' + money_(c.totalPurchases) + '</td>' +
        '<td style="white-space:nowrap;">' +
          '<button class="ex-btn" style="padding:4px 8px;font-size:12px;" onclick="cuOpenForm_(\'' + esc_(c.id) + '\')">تعديل</button> ' +
          '<button class="ex-btn" style="padding:4px 8px;font-size:12px;" onclick="cuDeleteCustomer_(\'' + esc_(c.id) + '\',\'' + esc_(c.name || '') + '\')">حذف</button>' +
        '</td></tr>';
    });
    h += '</tbody>';
    if (rows.length) {
      h += '<tfoot><tr>' +
        '<td colspan="4">الإجمالي (' + rows.length + ' عميل)</td>' +
        '<td class="num">' + money_(sumBal) + '</td><td></td>' +
        '<td class="num">' + money_(sumSales) + '</td><td></td>' +
        '</tr></tfoot>';
    }
    h += '</table>';
    if (!rows.length) return h;
    return h + pagerHtml_(cu.page, pages, start + 1, Math.min(start + cu.size, rows.length), rows.length);
  }

  function listShell_() {
    var listOpts = '<option value="">كل قوايم الأسعار</option>' + cu.lists.map(function (l) {
      return '<option value="' + esc_(l.id) + '"' + (cu.listFilter === l.id ? ' selected' : '') + '>' + esc_(l.name) + '</option>';
    }).join('');
    setContent_(
      '<div class="ex-head">' +
        '<div><div class="ex-ttl">👥 العملاء</div>' +
        '<div class="ex-sub">' + (cu.total || cu.rows.length) + ' عميل في القاعدة</div></div>' +
        '<div class="ex-actions">' +
          '<button class="ex-btn" onclick="cuReload_()">🔄 تحديث</button>' +
          '<button class="ex-btn primary" onclick="cuOpenForm_(null)">➕ عميل جديد</button>' +
        '</div>' +
      '</div>' +
      '<div class="ex-bar">' +
        '<span class="ex-lbl">بحث</span>' +
        '<input type="text" id="cuSearch" placeholder="بالاسم أو التليفون" value="' + esc_(cu.q) + '" onchange="cuSearch_(this.value)" style="max-width:230px;">' +
        '<span class="ex-lbl">قايمة السعر</span>' +
        '<select onchange="cuFilterList_(this.value)">' + listOpts + '</select>' +
        '<label style="display:flex;gap:6px;align-items:center;font-size:12px;cursor:pointer;margin-inline-start:6px;">' +
          '<input type="checkbox" style="width:auto;"' + (cu.onlyOver ? ' checked' : '') + ' onchange="cuToggleOver_(this.checked)"> فوق حد الائتمان</label>' +
      '</div>' +
      '<div id="cuBox">' + tableHtml_() + '</div>'
    );
    enhance_();
  }

  function paint_() {
    if (!document.getElementById('cuBox')) { listShell_(); return; }
    listShell_();
  }
  function refresh_() {
    var b = document.getElementById('cuBox');
    if (b) b.innerHTML = tableHtml_();
  }

  async function renderCustomersPage() {
    setContent_('<div class="list-item">جاري التحميل...</div>');
    try {
      await loadLists_();
      await loadRows_();
      cu.loaded = true;
      listShell_();
    } catch (e) {
      setContent_('<div class="list-item" style="color:#f87171;">تعذر تحميل العملاء: ' + esc_((e && e.message) || e) + '</div>');
    }
  }

  window.renderCustomersPage = renderCustomersPage;
  window.cuSearch_ = async function (v) { cu.q = v || ''; cu.page = 1; try { await loadRows_(); refresh_(); } catch (e) { errToast_(e); } };
  window.cuSort_ = function (key) {
    if (cu.sort.key === key) cu.sort.dir = -cu.sort.dir; else { cu.sort.key = key; cu.sort.dir = 1; }
    cu.page = 1; refresh_();
  };
  window.cuPage_ = function (d) { cu.page = Math.max(1, cu.page + d); refresh_(); };
  window.cuSize_ = function (v) { cu.size = Number(v) || 25; cu.page = 1; refresh_(); };
  window.cuFilterList_ = function (v) { cu.listFilter = v || ''; cu.page = 1; refresh_(); };
  window.cuToggleOver_ = function (on) { cu.onlyOver = !!on; cu.page = 1; refresh_(); };
  window.cuReload_ = function () { renderCustomersPage(); };

  // ---------- الفورم: صفحة كاملة بتابات وشريط حالة ----------
  var form = { id: null, row: null };

  function listOptsHtml_(sel) {
    var o = '<option value="">بدون قايمة (الافتراضية)</option>';
    cu.lists.forEach(function (l) {
      o += '<option value="' + esc_(l.id) + '"' + (String(l.id) === String(sel || '') ? ' selected' : '') + '>' + esc_(l.name) + (l.isDefault ? ' (افتراضية)' : '') + '</option>';
    });
    return o;
  }

  function formHtml_() {
    var c = form.row || {};
    var isNew = !form.id;
    var lim = Number(c.creditLimit) || 0;
    var bal = Number(c.balance) || 0;
    var over = lim > 0 && bal > lim;
    var title = isNew ? 'عميل جديد' : esc_(c.name || 'عميل');
    var sub = isNew ? 'مش محفوظ بعد' : esc_(c.phone || '');
    var status = isNew
      ? '<span class="ex-pill draft">جديد</span>'
      : '<span class="ex-pill ok">محفوظ</span>' + (over ? ' <span class="ex-pill warn">فوق حد الائتمان</span>' : '');

    return '<div class="ex-form-head">' +
        '<button class="ex-btn" onclick="cuBack_()">‹ رجوع للقايمة</button>' +
        '<div class="ex-doc">' + title + '</div>' + status +
        '<div class="ex-sub" style="margin-inline-start:auto;">' + sub + '</div>' +
      '</div>' +
      '<div class="ex-tabs">' +
        '<button class="ex-tab active" onclick="exTabs_(this,\'cuPaneMain\')">البيانات الأساسية</button>' +
        '<button class="ex-tab" onclick="exTabs_(this,\'cuPaneCredit\')">الائتمان وقايمة السعر</button>' +
        '<button class="ex-tab" onclick="exTabs_(this,\'cuPaneInfo\')">معلومات</button>' +
      '</div>' +
      '<div id="cuPaneMain" class="ex-pane active"><div class="ex-grid">' +
        '<div class="field"><label>اسم العميل *</label><input type="text" id="cuFName" value="' + esc_(c.name || '') + '" placeholder="اسم العميل"></div>' +
        '<div class="field"><label>التليفون *</label><input type="text" id="cuFPhone" value="' + esc_(c.phone || '') + '" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field" style="grid-column:1/-1;"><label>العنوان</label><input type="text" id="cuFAddress" value="' + esc_(c.address || '') + '" placeholder="العنوان (اختياري)"></div>' +
      '</div></div>' +
      '<div id="cuPaneCredit" class="ex-pane"><div class="ex-grid">' +
        '<div class="field"><label>حد الائتمان</label><input type="number" step="any" min="0" id="cuFLimit" value="' + lim + '"><span class="hint">صفر = بدون حد</span></div>' +
        '<div class="field"><label>قايمة السعر</label><select id="cuFList">' + listOptsHtml_(c.priceListId) + '</select></div>' +
      '</div></div>' +
      '<div id="cuPaneInfo" class="ex-pane"><div class="ex-kv">' +
        '<div class="k">الرصيد الحالي</div><div>' + money_(bal) + '</div>' +
        '<div class="k">عدد الفواتير</div><div>' + (c.invoicesCount || 0) + '</div>' +
        '<div class="k">إجمالي المشتريات</div><div>' + money_(c.totalPurchases) + '</div>' +
        '<div class="k">حد الائتمان</div><div>' + (lim > 0 ? money_(lim) : 'بدون حد') + '</div>' +
      '</div>' + (isNew ? '<div class="hint" style="margin-top:12px;">الأرقام دي بتظهر بعد أول حفظ.</div>' : '') + '</div>' +
      '<div class="ex-form-foot">' +
        '<button class="ex-btn primary" onclick="cuSaveForm_()">✔ حفظ</button>' +
        '<button class="ex-btn" onclick="cuBack_()">إلغاء</button>' +
        '<span class="sp">' + (isNew ? 'الحفظ بينشئ عميل جديد' : 'الحفظ بيحدّث بيانات العميل') + '</span>' +
      '</div>';
  }

  window.cuOpenForm_ = function (id) {
    form.id = id || null;
    form.row = id ? (cu.rows.filter(function (x) { return String(x.id) === String(id); })[0] || null) : {};
    if (id && !form.row) { toast_('العميل مش موجود', 'error'); return; }
    var t = document.getElementById('pageTitle'); if (t) t.textContent = id ? 'تعديل عميل' : 'عميل جديد';
    var s = document.getElementById('pageSubtitle'); if (s) s.textContent = 'بيانات العميل وحد الائتمان وقايمة السعر';
    setContent_(formHtml_());
    enhance_();
  };
  window.cuBack_ = function () { renderCustomersPage(); };

  function readForm_() {
    var name = (document.getElementById('cuFName').value || '').trim();
    var phone = (document.getElementById('cuFPhone').value || '').trim();
    var address = (document.getElementById('cuFAddress').value || '').trim();
    var limit = Number(document.getElementById('cuFLimit').value || 0);
    var listId = document.getElementById('cuFList').value || null;
    if (!name) { toast_('اسم العميل مطلوب', 'error'); return null; }
    if (!phone) { toast_('تليفون العميل مطلوب', 'error'); return null; }
    if (!isFinite(limit) || limit < 0) { toast_('حد ائتمان غير صالح', 'error'); return null; }
    return { name: name, phone: phone, address: address || null, limit: limit, listId: listId };
  }

  window.cuSaveForm_ = async function () {
    var v = readForm_();
    if (!v) return;
    try {
      if (form.id) {
        var r = await rpc_('rpc_update_customer', { p_customer_id: form.id, p_name: v.name, p_phone: v.phone, p_address: v.address, p_credit_limit: v.limit, p_price_list_id: v.listId });
        if (r.error) throw r.error;
        toast_('اتحفظت بيانات العميل');
      } else {
        var r2 = await rpc_('rpc_add_customer', { p_name: v.name, p_phone: v.phone, p_address: v.address, p_credit_limit: v.limit, p_price_list_id: v.listId });
        if (r2.error) throw r2.error;
        if (r2.data && r2.data.restored) toast_('التليفون ده كان لعميل محذوف، فرجعنا نفس العميل بدل ما يتعمل جديد');
        else toast_('اتضاف العميل');
      }
      await renderCustomersPage();
    } catch (e) { errToast_(e); }
  };

  window.cuDeleteCustomer_ = function (id, name) {
    if (typeof openModal !== 'function') return;
    openModal('حذف عميل', 'حذف ' + esc_(name) + '؟ مش هينفع لو عليه رصيد أو فواتير أو مبيعات.',
      '<div class="hint">الحذف نهائي من قايمة العملاء.</div>',
      '<button class="ex-btn" onclick="closeModal()">إلغاء</button><button class="ex-btn danger" onclick="cuConfirmDelete_(\'' + esc_(id) + '\')">حذف</button>');
  };
  window.cuConfirmDelete_ = async function (id) {
    try {
      var r = await rpc_('rpc_delete_customer', { p_customer_id: id });
      if (r.error) throw r.error;
      if (typeof closeModal === 'function') closeModal();
      toast_('اتحذف العميل');
      await renderCustomersPage();
    } catch (e) { errToast_(e); }
  };

  // ---------- اختيار عميل من شاشة المبيعات (زي v5) ----------
  var picked = null;
  function showCreditHint_() {
    var host = document.getElementById('salesCustomerPhone');
    var box = host ? host.closest('.field') : null;
    if (!box) return;
    var hint = document.getElementById('cuCreditHint');
    if (!picked) { if (hint) hint.remove(); return; }
    if (!hint) {
      hint = document.createElement('div');
      hint.id = 'cuCreditHint';
      hint.style.cssText = 'font-size:12px;margin-top:4px;opacity:.85;';
      box.appendChild(hint);
    }
    var bal = num_(picked.balance);
    var lim = Number(picked.creditLimit) || 0;
    hint.innerHTML = lim > 0
      ? ('حد الائتمان: <b>' + money_(lim) + '</b> · الرصيد: <b style="' + (bal > lim ? 'color:#f87171;' : '') + '">' + money_(bal) + '</b>')
      : ('الرصيد: <b>' + money_(bal) + '</b> · بدون حد ائتمان');
  }
  window.cuPick_ = function (c) { picked = c || null; showCreditHint_(); };

  // ---------- ربط الشاشة بالتنقل (app.js مفيهوش renderCustomersPage) ----------
  var origNavigate = window.navigate;
  if (typeof origNavigate === 'function') {
    window.navigate = function (key) {
      if (key === 'customers') {
        try { state.currentPage = key; } catch (e) {}
        document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.dataset.key === key); });
        try { sessionStorage.setItem('lastPage_', key); } catch (e) {}
        try {
          var t = document.getElementById('pageTitle'); if (t) t.textContent = 'العملاء';
          var s = document.getElementById('pageSubtitle'); if (s) s.textContent = 'قايمة العملاء وحدود الائتمان وقوايم الأسعار';
        } catch (e) {}
        try { renderCustomersPage(); } catch (e) { errToast_(e); }
        return;
      }
      return origNavigate.apply(this, arguments);
    };
  }
  try { PAGE_META.customers = ['العملاء', 'قايمة العملاء وحدود الائتمان وقوايم الأسعار']; } catch (e) {}
})();
