// ============================================================
// suppliers.js v1 — تبويب الموردين بشكل ERPNext
//  • ليستة: بحث + فلتر حالة السداد + ترتيب من رأس العمود + ترقيم صفحات + إجمالي المتبقي
//  • فورم صفحة بتابات وشريط حالة (مورد جديد) + عرض تفاصيل المورد في نفس الشكل
//  • بيستخدم نفس دوال app.js/api: getSuppliersCached_ / api.addSupplier — بدون أي تغيير في المنطق
//  • مفيش أي تعديل على app.js
// ============================================================
(function () {
  if (window.__suppliersPatch) return;
  window.__suppliersPatch = true;

  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v) : String(v == null ? '' : v); }
  function num_(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function money_(v) { if (typeof fmtNum_ === 'function') return fmtNum_(v); return num_(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function toast_(m, t) { if (typeof showToast_ === 'function') showToast_(m, t || 'success'); }
  function errToast_(e) { if (typeof showErrorToast_ === 'function') showErrorToast_(e); else toast_(String((e && e.message) || e), 'error'); }

  var sp = { rows: [], q: '', due: '', onlyDue: false, sort: { key: 'name', dir: 1 }, page: 1, size: 25, loaded: false };

  function cmp_(x, y) {
    var nx = Number(x), ny = Number(y);
    var bothNum = x !== null && x !== undefined && x !== '' && y !== null && y !== undefined && y !== '' && isFinite(nx) && isFinite(ny);
    if (bothNum) return nx - ny;
    return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), 'ar');
  }
  function filtered_() {
    var q = String(sp.q || '').trim().toLowerCase();
    var rows = sp.rows.filter(function (s) {
      if (sp.due && String(s.dueStatus || '') !== sp.due) return false;
      if (sp.onlyDue && !(Number(s.totalRemaining) > 0)) return false;
      if (!q) return true;
      return String(s.name || '').toLowerCase().indexOf(q) > -1 || String(s.contact || '').toLowerCase().indexOf(q) > -1;
    });
    return rows.slice().sort(function (a, b) {
      var r = cmp_(a[sp.sort.key], b[sp.sort.key]);
      if (r === 0) r = cmp_(a.name, b.name);
      return r * (sp.sort.dir < 0 ? -1 : 1);
    });
  }
  function th_(label, key, cls) {
    var mark = sp.sort.key === key ? (sp.sort.dir > 0 ? ' ▲' : ' ▼') : '';
    return '<th class="sortable ' + (cls || '') + '" onclick="spSort_(\'' + key + '\')">' + label + mark + '</th>';
  }
  function pill_(status) {
    if (status === 'مدفوع بالكامل') return '<span class="ex-pill ok">مدفوع بالكامل</span>';
    if (status === 'مدفوع جزئيًا') return '<span class="ex-pill draft">مدفوع جزئيًا</span>';
    if (status === 'غير مدفوع') return '<span class="ex-pill warn">غير مدفوع</span>';
    return '<span class="ex-pill draft">لا مشتريات</span>';
  }

  function tableHtml_() {
    if (!sp.loaded) return '<div class="list-item">جاري التحميل...</div>';
    var rows = filtered_();
    var pages = Math.max(1, Math.ceil(rows.length / sp.size));
    if (sp.page > pages) sp.page = pages;
    var start = (sp.page - 1) * sp.size;
    var pageRows = rows.slice(start, start + sp.size);
    var sumRem = 0;
    rows.forEach(function (s) { sumRem += Number(s.totalRemaining) || 0; });

    var h = '<table class="ex-tbl"><thead><tr>' +
      th_('المورد', 'name') +
      th_('التواصل', 'contact') +
      th_('حالة السداد', 'dueStatus') +
      th_('المتبقي عليه', 'totalRemaining', 'num') +
      '<th style="width:110px;">إجراءات</th></tr></thead><tbody>';
    if (!pageRows.length) {
      h += '<tr><td colspan="5" style="text-align:center;opacity:.6;padding:26px;">' +
        (sp.q ? ('مفيش مورد مطابق لـ«' + esc_(sp.q) + '»') : 'لسه مفيش موردين مسجلين — اضغط «مورد جديد»') + '</td></tr>';
    }
    pageRows.forEach(function (s) {
      h += '<tr>' +
        '<td><b>' + esc_(s.name || '(بدون اسم)') + '</b>' +
          (s.notes ? '<div style="font-size:11px;opacity:.55;margin-top:2px;">' + esc_(s.notes) + '</div>' : '') + '</td>' +
        '<td style="font-size:12px;white-space:nowrap;direction:ltr;text-align:right;">' + esc_(s.contact || '—') + '</td>' +
        '<td>' + pill_(s.dueStatus) + '</td>' +
        '<td class="num">' + money_(s.totalRemaining) + '</td>' +
        '<td style="white-space:nowrap;">' +
          '<button class="ex-btn" style="padding:4px 8px;font-size:12px;" onclick="spOpenForm_(\'' + esc_(s.id) + '\')">تفاصيل</button>' +
        '</td></tr>';
    });
    h += '</tbody>';
    if (rows.length) {
      h += '<tfoot><tr><td colspan="3">الإجمالي (' + rows.length + ' مورد)</td>' +
        '<td class="num">' + money_(sumRem) + '</td><td></td></tr></tfoot>';
    }
    h += '</table>';
    if (!rows.length) return h;
    var opts = [10, 25, 50, 100].map(function (n) {
      return '<option value="' + n + '"' + (Number(sp.size) === n ? ' selected' : '') + '>' + n + '</option>';
    }).join('');
    return h + '<div class="ex-pager">' +
      '<span class="sp">عرض ' + (start + 1) + '–' + Math.min(start + sp.size, rows.length) + ' من ' + rows.length + '</span>' +
      '<button class="ex-btn" style="padding:4px 10px;"' + (sp.page <= 1 ? ' disabled' : '') + ' onclick="spPage_(-1)">‹ السابق</button>' +
      '<span class="sp">صفحة ' + sp.page + ' / ' + pages + '</span>' +
      '<button class="ex-btn" style="padding:4px 10px;"' + (sp.page >= pages ? ' disabled' : '') + ' onclick="spPage_(1)">التالي ›</button>' +
      '<span class="sp" style="margin-inline-start:auto;">صفوف في الصفحة</span>' +
      '<select class="ex-btn" style="padding:4px 8px;width:auto!important;min-width:74px;" onchange="spSize_(this.value)">' + opts + '</select></div>';
  }

  function listHtml_() {
    var dueOpts = ['', 'مدفوع بالكامل', 'مدفوع جزئيًا', 'غير مدفوع', 'لا مشتريات'].map(function (d) {
      return '<option value="' + esc_(d) + '"' + (sp.due === d ? ' selected' : '') + '>' + (d || 'كل حالات السداد') + '</option>';
    }).join('');
    return '<div class="ex-head">' +
        '<div><div class="ex-ttl">🏭 الموردين</div>' +
          '<div class="ex-sub">' + sp.rows.length + ' مورد مسجل</div></div>' +
        '<div class="ex-actions">' +
          '<button class="ex-btn" onclick="spReload_()">🔄 تحديث</button>' +
          '<button class="ex-btn primary" onclick="spOpenForm_(null)">➕ مورد جديد</button>' +
        '</div>' +
      '</div>' +
      '<div class="ex-bar">' +
        '<span class="ex-lbl">بحث</span>' +
        '<input type="text" placeholder="بالاسم أو رقم التواصل" value="' + esc_(sp.q) + '" oninput="spSearch_(this.value)" style="max-width:230px;">' +
        '<span class="ex-lbl">حالة السداد</span>' +
        '<select onchange="spDue_(this.value)">' + dueOpts + '</select>' +
        '<label style="display:flex;gap:6px;align-items:center;font-size:12px;cursor:pointer;margin-inline-start:6px;">' +
          '<input type="checkbox" style="width:auto;"' + (sp.onlyDue ? ' checked' : '') + ' onchange="spOnlyDue_(this.checked)"> عليه مديونية بس</label>' +
      '</div>' +
      '<div id="spBox">' + tableHtml_() + '</div>';
  }

  function paint_() {
    var el = document.getElementById('supplierTabContent');
    if (!el) return;
    el.innerHTML = listHtml_();
    try { if (typeof enhanceSelects_ === 'function') enhanceSelects_(el); } catch (e) {}
  }
  function refresh_() {
    var b = document.getElementById('spBox');
    if (b) b.innerHTML = tableHtml_();
  }

  async function load_() {
    var rows = [];
    try { rows = await getSuppliersCached_(); }
    catch (e) { errToast_(e); }
    sp.rows = rows || [];
    sp.loaded = true;
    paint_();
  }

  window.spSearch_ = function (v) { sp.q = v || ''; sp.page = 1; refresh_(); };
  window.spDue_ = function (v) { sp.due = v || ''; sp.page = 1; refresh_(); };
  window.spOnlyDue_ = function (on) { sp.onlyDue = !!on; sp.page = 1; refresh_(); };
  window.spSort_ = function (k) {
    if (sp.sort.key === k) sp.sort.dir = -sp.sort.dir; else { sp.sort.key = k; sp.sort.dir = 1; }
    sp.page = 1; refresh_();
  };
  window.spPage_ = function (d) { sp.page = Math.max(1, sp.page + d); refresh_(); };
  window.spSize_ = function (v) { sp.size = Number(v) || 25; sp.page = 1; refresh_(); };
  window.spReload_ = function () { try { suppliersCache_ = null; } catch (e) {} sp.loaded = false; paint_(); load_(); };

  // ---------- فورم المورد: صفحة بتابات ----------
  var form = { id: null, row: null };

  function formHtml_() {
    var s = form.row || {};
    var isNew = !form.id;
    return '<div class="ex-form-head">' +
        '<button class="ex-btn" onclick="spBack_()">‹ رجوع للقايمة</button>' +
        '<div class="ex-doc">' + (isNew ? 'مورد جديد' : esc_(s.name || 'مورد')) + '</div>' +
        (isNew ? '<span class="ex-pill draft">جديد</span>' : pill_(s.dueStatus)) +
      '</div>' +
      '<div class="ex-tabs">' +
        '<button class="ex-tab active" onclick="exTabs_(this,\'spPaneMain\')">بيانات المورد</button>' +
        '<button class="ex-tab" onclick="exTabs_(this,\'spPaneBal\')">الأرصدة</button>' +
      '</div>' +
      '<div id="spPaneMain" class="ex-pane active"><div class="ex-grid">' +
        '<div class="field"><label>اسم المورد *</label><input type="text" id="spFName" value="' + esc_(s.name || '') + '"' + (isNew ? '' : ' disabled') + '></div>' +
        '<div class="field"><label>رقم التواصل</label><input type="text" id="spFContact" value="' + esc_(s.contact || '') + '"' + (isNew ? '' : ' disabled') + '></div>' +
        '<div class="field" style="grid-column:1/-1;"><label>ملاحظات</label><input type="text" id="spFNotes" value="' + esc_(s.notes || '') + '"' + (isNew ? '' : ' disabled') + '></div>' +
      '</div>' + (isNew ? '' : '<div class="hint" style="margin-top:12px;">تعديل بيانات مورد موجود مش متاح في النسخة الحالية — البيانات للعرض بس.</div>') + '</div>' +
      '<div id="spPaneBal" class="ex-pane"><div class="ex-kv">' +
        '<div class="k">حالة السداد</div><div>' + (isNew ? '—' : esc_(s.dueStatus || '—')) + '</div>' +
        '<div class="k">المتبقي عليه</div><div>' + (isNew ? '—' : money_(s.totalRemaining)) + '</div>' +
      '</div></div>' +
      (isNew ? '<div class="ex-form-foot">' +
        '<button class="ex-btn primary" onclick="spSave_()">✔ إضافة المورد</button>' +
        '<button class="ex-btn" onclick="spBack_()">إلغاء</button>' +
        '<span class="sp">المورد الجديد بيظهر في شاشة أوردر الشراء فورًا</span>' +
      '</div>' : '');
  }

  window.spOpenForm_ = function (id) {
    form.id = id || null;
    form.row = id ? (sp.rows.filter(function (x) { return String(x.id) === String(id); })[0] || null) : {};
    var el = document.getElementById('supplierTabContent');
    if (!el) return;
    el.innerHTML = formHtml_();
  };
  window.spBack_ = function () { paint_(); };

  window.spSave_ = async function () {
    var name = (document.getElementById('spFName').value || '').trim();
    var contact = (document.getElementById('spFContact').value || '').trim();
    if (!name) { toast_('اسم المورد مطلوب', 'error'); return; }
    try {
      await api.addSupplier({ username: state.user.username }, { name: name, contact: contact });
      try { suppliersCache_ = null; } catch (e) {}
      toast_('اتضاف المورد');
      sp.loaded = false;
      await load_();
    } catch (e) { errToast_(e); }
  };

  // ---------- ربط التبويب ----------
  var orig = window.renderSupplierTabContent_;
  if (typeof orig === 'function') {
    window.renderSupplierTabContent_ = async function () {
      var tab = (typeof supplierPageTab !== 'undefined') ? supplierPageTab : 'suppliers';
      if (tab !== 'suppliers') return orig.apply(this, arguments);
      var el = document.getElementById('supplierTabContent');
      if (!el) return;
      el.innerHTML = '<div class="list-item">جاري التحميل...</div>';
      await load_();
    };
  }
})();
