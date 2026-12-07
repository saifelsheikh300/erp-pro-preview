// ============================================================
// شاشة العملاء — 032
//  • قايمة عملاء (rpc_customers_list) + بحث + الرصيد + حد الائتمان + قايمة السعر
//  • إضافة/تعديل عميل + العنوان + الحذف (rpc_add_customer / rpc_update_customer / rpc_delete_customer)
//  • اختيار عميل من شاشة المبيعات وربط البيعة بـcustomer_id
//  • مفيش أي تعديل على app.js — كله wrappers من هنا
// ============================================================
(function () {
  if (window.__customersPatch) return;
  window.__customersPatch = true;

  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v) : String(v == null ? '' : v); }
  function num_(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function toast_(m, t) { if (typeof showToast_ === 'function') showToast_(m, t || 'success'); }
  function errToast_(e) { if (typeof showErrorToast_ === 'function') showErrorToast_(e); else toast_(String((e && e.message) || e), 'error'); }
  function rpc_(n, p) { return supabaseClient.rpc(n, p); }

  var cu = { rows: [], q: '', total: 0, lists: [], loaded: false,
             sort: { key: 'name', dir: 1 }, page: 1, size: 25,
             listFilter: '', onlyOver: false };

  // ---------- أدوات الجدول: ترتيب + فلاتر + ترقيم ----------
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
  function th_(label, key, sort, fn) {
    var mark = sort.key === key ? (sort.dir > 0 ? ' ▲' : ' ▼') : '';
    return '<th style="cursor:pointer;user-select:none;white-space:nowrap;" onclick="' + fn + '(\'' + key + '\')">' + label + mark + '</th>';
  }
  function pagerHtml_(page, pages, total, fn, sizeFn, size) {
    var opts = [10, 25, 50, 100].map(function (n) {
      return '<option value="' + n + '"' + (Number(size) === n ? ' selected' : '') + '>' + n + ' / صفحة</option>';
    }).join('');
    return '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px;font-size:13px;">' +
      '<button class="btn secondary" style="padding:4px 10px;"' + (page <= 1 ? ' disabled' : '') + ' onclick="' + fn + '(-1)">‹ السابق</button>' +
      '<span>صفحة <b>' + page + '</b> من <b>' + pages + '</b> · ' + total + ' صف</span>' +
      '<button class="btn secondary" style="padding:4px 10px;"' + (page >= pages ? ' disabled' : '') + ' onclick="' + fn + '(1)">التالي ›</button>' +
      '<select onchange="' + sizeFn + '(this.value)" style="padding:5px;">' + opts + '</select></div>';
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

  function tableHtml_() {
    if (!cu.loaded) return '<div class="list-item">جاري التحميل...</div>';
    var rows = filtered_();
    var pages = Math.max(1, Math.ceil(rows.length / cu.size));
    if (cu.page > pages) cu.page = pages;
    var start = (cu.page - 1) * cu.size;
    var pageRows = rows.slice(start, start + cu.size);
    var sumBal = 0, sumSales = 0;
    rows.forEach(function (c) { sumBal += Number(c.balance) || 0; sumSales += Number(c.totalPurchases) || 0; });
    var h = '<div class="table-wrap"><table><thead><tr>' +
      th_('العميل', 'name', cu.sort, 'cuSort_') +
      th_('التليفون', 'phone', cu.sort, 'cuSort_') +
      th_('قايمة السعر', 'priceList', cu.sort, 'cuSort_') +
      th_('حد الائتمان', 'creditLimit', cu.sort, 'cuSort_') +
      th_('الرصيد', 'balance', cu.sort, 'cuSort_') +
      th_('فواتير', 'invoicesCount', cu.sort, 'cuSort_') +
      th_('إجمالي المشتريات', 'totalPurchases', cu.sort, 'cuSort_') +
      '<th>إجراءات</th></tr></thead><tbody>';
    if (!pageRows.length) {
      h += '<tr><td colspan="8" style="text-align:center;opacity:.65;padding:20px;">' +
        (cu.q ? ('مفيش عميل مطابق لـ«' + esc_(cu.q) + '»') : 'لسه مفيش عملاء مسجلين — اضغط «عميل جديد»') +
        '</td></tr>';
    }
    pageRows.forEach(function (c) {
      var bal = Number(c.balance) || 0;
      var lim = Number(c.creditLimit) || 0;
      var over = lim > 0 && bal > lim;
      h += '<tr>' +
        '<td><b>' + esc_(c.name || '(بدون اسم)') + '</b>' +
          (c.address ? '<div style="font-size:11px;opacity:.6;">' + esc_(c.address) + '</div>' : '') + '</td>' +
        '<td style="font-size:12px;white-space:nowrap;">' + esc_(c.phone || '') + '</td>' +
        '<td style="font-size:12px;">' + esc_(c.priceList || '—') + '</td>' +
        '<td class="num">' + (lim > 0 ? num_(lim) : 'بدون حد') + '</td>' +
        '<td class="num"' + (over ? ' style="color:#f87171;font-weight:700;"' : '') + '>' + num_(bal) + '</td>' +
        '<td class="num">' + (c.invoicesCount || 0) + '</td>' +
        '<td class="num">' + num_(c.totalPurchases) + '</td>' +
        '<td style="white-space:nowrap;">' +
          '<button class="btn secondary" style="padding:4px 8px;font-size:12px;" onclick="cuEditCustomer_(\'' + esc_(c.id) + '\')">تعديل</button> ' +
          '<button class="btn secondary" style="padding:4px 8px;font-size:12px;" onclick="cuDeleteCustomer_(\'' + esc_(c.id) + '\',\'' + esc_(c.name || '') + '\')">حذف</button>' +
        '</td></tr>';
    });
    h += '</tbody>';
    if (rows.length) {
      h += '<tfoot><tr>' +
        '<td colspan="4" style="font-weight:700;">الإجمالي (' + rows.length + ' عميل)</td>' +
        '<td class="num" style="font-weight:700;">' + num_(sumBal) + '</td><td></td>' +
        '<td class="num" style="font-weight:700;">' + num_(sumSales) + '</td><td></td>' +
        '</tr></tfoot>';
    }
    h += '</table></div>';
    if (!rows.length) return h;
    return h + pagerHtml_(cu.page, pages, rows.length, 'cuPage_', 'cuSize_', cu.size);
  }

  function paint_() {
    var w = document.getElementById('cuWrap');
    if (!w) return;
    var listOpts = '<option value="">كل قوايم الأسعار</option>' + cu.lists.map(function (l) {
      return '<option value="' + esc_(l.id) + '"' + (cu.listFilter === l.id ? ' selected' : '') + '>' + esc_(l.name) + '</option>';
    }).join('');
    w.innerHTML =
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">' +
        '<input type="text" id="cuSearch" placeholder="ابحث بالاسم أو التليفون..." value="' + esc_(cu.q) + '" onchange="cuSearch_(this.value)" style="max-width:240px;padding:8px;">' +
        '<select onchange="cuFilterList_(this.value)" style="padding:8px;">' + listOpts + '</select>' +
        '<label style="display:flex;gap:6px;align-items:center;font-size:13px;cursor:pointer;"><input type="checkbox" style="width:auto;"' + (cu.onlyOver ? ' checked' : '') + ' onchange="cuToggleOver_(this.checked)"> فوق حد الائتمان</label>' +
        '<button class="btn secondary" onclick="renderCustomersPage()">🔄 تحديث</button>' +
        '<span style="font-size:12px;opacity:.7;">' + (cu.total || cu.rows.length) + ' عميل في القاعدة</span>' +
        '<button class="btn success" style="margin-inline-start:auto;" onclick="cuNewCustomer_()">➕ عميل جديد</button>' +
      '</div>' +
      '<div id="cuBox">' + tableHtml_() + '</div>';
  }

  function refresh_() {
    var b = document.getElementById('cuBox');
    if (b) b.innerHTML = tableHtml_();
  }

  async function renderCustomersPage() {
    setContent_('<div class="card"><div class="card-heading">👥 العملاء</div><div id="cuWrap">جاري التحميل...</div></div>');
    try {
      await loadLists_();
      await loadRows_();
      cu.loaded = true;
      paint_();
    } catch (e) {
      var w = document.getElementById('cuWrap');
      if (w) w.innerHTML = '<div class="list-item" style="color:#f87171;">تعذر تحميل العملاء: ' + esc_((e && e.message) || e) + '</div>';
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

  function customerFormHtml_(c) {
    c = c || {};
    var opts = '<option value="">بدون قايمة (الافتراضية)</option>';
    cu.lists.forEach(function (l) {
      opts += '<option value="' + esc_(l.id) + '"' + (l.id === c.priceListId ? ' selected' : '') + '>' + esc_(l.name) + (l.isDefault ? ' (افتراضية)' : '') + '</option>';
    });
    return '<div class="field"><label>الاسم</label><input type="text" id="cuFName" value="' + esc_(c.name || '') + '"></div>' +
      '<div class="field"><label>التليفون</label><input type="text" id="cuFPhone" value="' + esc_(c.phone || '') + '"></div>' +
      '<div class="field"><label>العنوان</label><input type="text" id="cuFAddress" value="' + esc_(c.address || '') + '"></div>' +
      '<div class="field"><label>حد الائتمان</label><input type="number" step="any" min="0" id="cuFLimit" value="' + (Number(c.creditLimit) || 0) + '"><span class="hint">صفر = بدون حد</span></div>' +
      '<div class="field"><label>قايمة السعر</label><select id="cuFList">' + opts + '</select></div>';
  }

  window.cuNewCustomer_ = function () {
    openModal('عميل جديد', 'بيتسجل في قاعدة العملاء ويستخدم في البيع', customerFormHtml_({}),
      '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="cuSaveNew_()">حفظ</button>');
  };

  window.cuSaveNew_ = async function () {
    var name = (document.getElementById('cuFName').value || '').trim();
    var phone = (document.getElementById('cuFPhone').value || '').trim();
    var address = (document.getElementById('cuFAddress').value || '').trim();
    var limit = Number(document.getElementById('cuFLimit').value || 0);
    var listId = document.getElementById('cuFList').value || null;
    if (!name) { toast_('اسم العميل مطلوب', 'error'); return; }
    if (!phone) { toast_('تليفون العميل مطلوب', 'error'); return; }
    if (!isFinite(limit) || limit < 0) { toast_('حد ائتمان غير صالح', 'error'); return; }
    try {
      var r = await rpc_('rpc_add_customer', { p_name: name, p_phone: phone, p_address: address || null, p_credit_limit: limit, p_price_list_id: listId });
      if (r.error) throw r.error;
      if (typeof closeModal === 'function') closeModal();
      if (r.data && r.data.restored) toast_('التليفون ده كان لعميل محذوف، فرجعنا نفس العميل بدل ما يتعمل جديد');
      else toast_('اتضاف العميل');
      await renderCustomersPage();
    } catch (e) { errToast_(e); }
  };

  window.cuEditCustomer_ = async function (id) {
    var c = cu.rows.filter(function (x) { return x.id === id; })[0];
    if (!c) { toast_('العميل مش موجود', 'error'); return; }
    openModal('تعديل عميل', esc_(c.phone), customerFormHtml_(c),
      '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="cuSaveEdit_(\'' + esc_(id) + '\')">حفظ</button>');
  };

  window.cuSaveEdit_ = async function (id) {
    var name = (document.getElementById('cuFName').value || '').trim();
    var phone = (document.getElementById('cuFPhone').value || '').trim();
    var address = (document.getElementById('cuFAddress').value || '').trim();
    var limit = Number(document.getElementById('cuFLimit').value || 0);
    var listId = document.getElementById('cuFList').value || null;
    if (!name) { toast_('اسم العميل مطلوب', 'error'); return; }
    if (!phone) { toast_('تليفون العميل مطلوب', 'error'); return; }
    if (!isFinite(limit) || limit < 0) { toast_('حد ائتمان غير صالح', 'error'); return; }
    try {
      var r = await rpc_('rpc_update_customer', { p_customer_id: id, p_name: name, p_phone: phone, p_address: address || null, p_credit_limit: limit, p_price_list_id: listId });
      if (r.error) throw r.error;
      if (typeof closeModal === 'function') closeModal();
      toast_('اتحفظت بيانات العميل');
      await renderCustomersPage();
    } catch (e) { errToast_(e); }
  };

  window.cuDeleteCustomer_ = function (id, name) {
    openModal('حذف عميل', 'حذف ' + esc_(name) + '؟ مش هينفع لو عليه رصيد أو فواتير أو مبيعات.',
      '<div class="hint">الحذف نهائي من قايمة العملاء.</div>',
      '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" style="background:#b91c1c;" onclick="cuConfirmDelete_(\'' + esc_(id) + '\')">حذف</button>');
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

  // ---------- اختيار عميل من شاشة المبيعات ----------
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
      ? ('حد الائتمان: <b>' + num_(lim) + '</b> · الرصيد: <b style="' + (bal > lim ? 'color:#f87171;' : '') + '">' + bal + '</b>')
      : ('الرصيد: <b>' + bal + '</b> · بدون حد ائتمان');
  }

  window.cuPickForSale_ = async function () {
    var body = '<div class="field"><input type="text" id="cuPickSearch" placeholder="اكتب اسم أو تليفون..." oninput="cuPickFilter_(this.value)"></div><div id="cuPickList">جاري التحميل...</div>';
    openModal('اختيار عميل', 'العميل هيتحدد على البيعة', body, '<button class="btn secondary" onclick="closeModal()">إغلاق</button>');
    try {
      if (!cu.rows.length) { await loadLists_(); await loadRows_(); }
      cuPickFilter_('');
    } catch (e) { var l = document.getElementById('cuPickList'); if (l) l.innerHTML = '<div class="list-item">تعذر التحميل</div>'; }
  };
  window.cuPickFilter_ = function (q) {
    var el = document.getElementById('cuPickList');
    if (!el) return;
    q = (q || '').trim().toLowerCase();
    var rows = cu.rows.filter(function (c) {
      if (!q) return true;
      return (String(c.name || '').toLowerCase().indexOf(q) > -1) || (String(c.phone || '').indexOf(q) > -1);
    }).slice(0, 40);
    if (!rows.length) { el.innerHTML = '<div class="list-item" style="opacity:.7;">مفيش نتائج</div>'; return; }
    el.innerHTML = rows.map(function (c) {
      return '<div class="list-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;" onclick="cuChooseCustomer_(\'' + esc_(c.id) + '\')">' +
        '<div><b>' + esc_(c.name || '(بدون اسم)') + '</b> <span style="font-size:12px;opacity:.7;">' + esc_(c.phone) + '</span></div>' +
        '<div style="font-size:12px;">' + (Number(c.creditLimit) > 0 ? 'حد: ' + num_(c.creditLimit) + ' · ' : '') + 'رصيد: ' + num_(c.balance) + '</div></div>';
    }).join('');
  };
  window.cuChooseCustomer_ = function (id) {
    var c = cu.rows.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    picked = c;
    var n = document.getElementById('salesCustomerName');
    var p = document.getElementById('salesCustomerPhone');
    if (n) n.value = c.name || '';
    if (p) p.value = c.phone || '';
    if (typeof closeModal === 'function') closeModal();
    showCreditHint_();
    if (typeof repriceSalesCart_ === 'function') repriceSalesCart_();
    toast_('اتحدد العميل: ' + (c.name || c.phone));
  };

  var origSalesPage = window.renderSalesPage;
  if (typeof origSalesPage === 'function') {
    window.renderSalesPage = function () {
      var out = origSalesPage.apply(this, arguments);
      picked = null;
      setTimeout(function () {
        var phoneEl = document.getElementById('salesCustomerPhone');
        var box = phoneEl ? phoneEl.closest('.field') : null;
        if (box && !document.getElementById('cuPickBtn')) {
          var b = document.createElement('button');
          b.className = 'btn secondary';
          b.id = 'cuPickBtn';
          b.type = 'button';
          b.style.marginTop = '6px';
          b.textContent = '👥 اختيار عميل';
          b.onclick = function () { cuPickForSale_(); };
          box.appendChild(b);
        }
      }, 250);
      return out;
    };
  }

  // ---------- تمرير customer_id مع البيعة ----------
  function itemsPayload_(items) {
    return (items || []).map(function (i) {
      var o = { variant_code: i.variantCode, qty: i.qty, price: i.price };
      if (i.uom) o.uom = i.uom;
      return o;
    });
  }

  var origRecordSale = api.recordSale;
  if (typeof origRecordSale === 'function') {
    api.recordSale = async function (session, payload) {
      if (!picked || !picked.id) return origRecordSale.apply(api, arguments);
      var res = await supabaseClient.rpc('rpc_record_sale', {
        p_entry_date: (typeof _docDate === 'function') ? _docDate(payload.date) : null,
        p_source: payload.source,
        p_items: itemsPayload_(payload.items),
        p_discount: payload.discount || 0,
        p_payment_method: payload.paymentMethod || null,
        p_customer_name: payload.customerName || '',
        p_customer_phone: payload.customerPhone || '',
        p_sale_date: payload.date ? new Date(payload.date).toISOString() : new Date().toISOString(),
        p_treasury_account_id: payload.treasuryAccountId || null,
        p_customer_id: picked.id
      });
      if (res.error) { errToast_(res.error); throw res.error; }
      return { success: true, saleId: res.data[0].sale_id, saleNumber: res.data[0].sale_number, total: res.data[0].total };
    };
  }

  var origAddItems = api.addItemsToInvoice;
  if (typeof origAddItems === 'function') {
    api.addItemsToInvoice = async function (session, invoiceId, items) {
      if (!picked || !picked.id) return origAddItems.apply(api, arguments);
      var res = await supabaseClient.rpc('rpc_add_items_to_invoice', {
        p_entry_date: (typeof _docDate === 'function') ? _docDate() : null,
        p_invoice_id: invoiceId,
        p_items: itemsPayload_(items),
        p_customer_id: picked.id
      });
      if (res.error) { errToast_(res.error); throw res.error; }
      return res.data;
    };
  }

  // ---------- القائمة الجانبية ----------
  function injectNav_() {
    try {
      if (typeof NAV_GROUPS === 'undefined') return;
      for (var i = 0; i < NAV_GROUPS.length; i++) {
        var g = NAV_GROUPS[i];
        if (!g || g.label !== 'العمليات' || !g.items) continue;
        g.items.forEach(function (it) { if (it && it.key === 'orders') it.label = 'الأوردرات'; });
        if (g.items.some(function (it) { return it.key === 'customers'; })) {
          if (typeof renderSidebar === 'function') renderSidebar();
          return;
        }
        var at = -1;
        for (var j = 0; j < g.items.length; j++) { if (g.items[j].key === 'invoices') { at = j; break; } }
        var item = { key: 'customers', label: 'العملاء', icon: '👥', module: 'Sales' };
        if (at >= 0) g.items.splice(at, 0, item); else g.items.push(item);
        try { PAGE_META.customers = ['العملاء', 'قايمة العملاء وأرصدتهم وحدود الائتمان وقوايم أسعارهم']; } catch (e0) {}
        if (typeof renderSidebar === 'function') renderSidebar();
        return;
      }
    } catch (e) {}
  }
  var origNavigate = window.navigate;
  if (typeof origNavigate === 'function') {
    window.navigate = function (key) {
      if (key === 'customers') {
        injectNav_();
        try { renderCustomersPage(); } catch (e) { errToast_(e); }
        return;
      }
      var out = origNavigate.apply(this, arguments);
      setTimeout(injectNav_, 300);
      return out;
    };
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(injectNav_, 700); });
  setTimeout(injectNav_, 1500);
})();

