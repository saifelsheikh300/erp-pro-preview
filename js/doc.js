/* doc.js — قالب المستند المشترك (ERPNext-style)
   مسار ليستة + مسار فورم منفصلين، هيدر بحالة، تابات، شريط إجراءات، لوحة مستندات مرتبطة وسجل.
   كل الألوان من متغيرات --ex-* (PAL في ui.js) — الثيم بيتغيّر من مكان واحد. */
(function () {
  var DOC = window.DOC = window.DOC || {};

  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v) : String(v == null ? '' : v); }
  function money_(v) { if (typeof fmtNum_ === 'function') return fmtNum_(v); return (Number(v) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function setContent_(h) { var c = document.getElementById('content'); if (c) c.innerHTML = h; }
  function rpc_(n, p) { return supabaseClient.rpc(n, p); }
  function toast_(m, t) { if (typeof showToast_ === 'function') showToast_(m, t || 'success'); }
  function errToast_(e) { if (typeof showErrorToast_ === 'function') showErrorToast_(e); else toast_(String((e && e.message) || e), 'error'); }
  function setPageMeta_(t, s) {
    var a = document.getElementById('pageTitle'); if (a) a.textContent = t;
    var b = document.getElementById('pageSubtitle'); if (b) b.textContent = s;
  }

  /* ---------- خريطة الحالات ----------
     القيم دي مقروءة من الدوال والشاشات الموجودة (rpc_* بترجّع status كنص).
     مبدئية لحد ما يوصل جدول الحالات الرسمي من الداتابيز، وبعدها تتحدّث من مكان واحد هنا. */
  DOC.STATUS = {
    // sales / invoices / purchase_orders — doc_status (القيد بيسمح بـ6، المكتوب فعلاً posted/voided)
    doc: { draft: ['مسودة', 'draft'], sent: ['مُرسل', 'info'], accepted: ['مقبول', 'ok'],
           cancelled: ['ملغي', 'faint'], posted: ['مرحّل', 'ok'], voided: ['ملغي (إلغاء)', 'faint'] },
    // sales_orders.status
    order: { 'محجوز': ['محجوز', 'draft'], 'مفوتر': ['مفوتر', 'ok'], 'ملغي': ['ملغي', 'warn'] },
    // delivery_notes.status
    delivery: { 'جاهز': ['جاهز', 'draft'], 'تم التسليم': ['تم التسليم', 'ok'], 'ملغي': ['ملغي', 'warn'] },
    // quotations.status
    quotation: { draft: ['مسودة', 'draft'], sent: ['مُرسل', 'info'], accepted: ['مقبول', 'ok'],
                 rejected: ['مرفوض', 'warn'], expired: ['منتهي', 'muted'], converted: ['تحوّل لأوردر', 'conv'],
                 cancelled: ['ملغي', 'faint'] },
    // purchase_requests.status
    request: { 'بانتظار الاعتماد': ['بانتظار الاعتماد', 'draft'], 'معتمد': ['معتمد', 'ok'], 'مرفوض': ['مرفوض', 'warn'] },
    // stocktake_sessions.status
    stocktake: { open: ['مفتوح', 'draft'], posted: ['مرحّل', 'ok'] },
    // invoices.status — حالة السداد (منفصلة عن doc_status)
    payment: { 'مفتوحة': ['مفتوحة', 'draft'], 'مدفوعة بالكامل': ['مدفوعة بالكامل', 'ok'],
               'مدفوعة جزئيًا': ['مدفوعة جزئيًا', 'info'], 'متأخرة': ['متأخرة', 'warn'],
               'تم التحصيل COD': ['تم التحصيل COD', 'ok'] },
    customer: { new: ['جديد', 'draft'], saved: ['محفوظ', 'ok'], over: ['فوق حد الائتمان', 'warn'] },
    sale: { 'مكتملة': ['مكتملة', 'ok'], 'مرتجع جزئي': ['مرتجع جزئي', 'warn'], 'مرتجع كلي': ['مرتجع كلي', 'warn'] }
  };

  /* الانتقالات المسموحة، وكل زرار مربوط بدالة موجودة فعلاً في القاعدة.
     لو الدالة مش موجودة الزرار يظهر معطّل بسبب مكتوب — مش مخفي ولا وهمي. */
  DOC.TRANSITIONS = {
    doc: {
      void: { label: '🚫 إلغاء المستند', rpc: 'rpc_void_document', args: function (o) { return { p_doc_type: o.docType, p_doc_id: o.id }; },
              from: ['posted', 'draft', 'sent', 'accepted', 'cancelled'],
              blocked: 'مرفوض لو فيه دفعات أو تحصيل أكبر من صفر — لازم تلغي الدفعات الأول.' }
    },
    order: {
      convert: { label: '🧾 تحويل لفاتورة', rpc: 'rpc_sales_order_convert', args: function (o) { return { p_order_id: o.id }; }, from: ['محجوز'] },
      cancel: { label: '🚫 إلغاء الأوردر', rpc: 'rpc_sales_order_cancel', args: function (o) { return { p_order_id: o.id }; }, from: ['محجوز'],
                blocked: 'مرفوض لو الأوردر مفوتر (استخدم مرتجع) أو فيه كمية متسلّمة.' }
    },
    delivery: {
      deliver: { label: '📦 تم التسليم', rpc: 'rpc_delivery_note_deliver', args: function (o) { return { p_note_id: o.id }; }, from: ['جاهز'] }
    },
    quotation: {
      send: { label: '📤 إرسال', rpc: 'rpc_set_quotation_status', args: function (o) { return { p_quotation_id: o.id, p_status: 'sent' }; }, from: ['draft'] },
      accept: { label: '✅ قبول', rpc: 'rpc_set_quotation_status', args: function (o) { return { p_quotation_id: o.id, p_status: 'accepted' }; }, from: ['sent'] },
      reject: { label: '❌ رفض', rpc: 'rpc_set_quotation_status', args: function (o) { return { p_quotation_id: o.id, p_status: 'rejected' }; }, from: ['sent'] },
      convert: { label: '🧾 تحويل لأوردر', rpc: 'rpc_convert_quotation', args: function (o) { return { p_quotation_id: o.id }; }, from: ['accepted'] }
    },
    request: {}, stocktake: {}, customer: {}, sale: {}
  };

  /* أزرار شريط الإجراءات حسب حالة المستند. التنفيذ الحقيقي (الكتابة) مقفول لحد موافقة سيف. */
  DOC.actions_ = function (kind, status, doc) {
    var out = [];
    var map = DOC.TRANSITIONS[kind] || {};
    Object.keys(map).forEach(function (k) {
      var a = map[k];
      if (a.from.indexOf(status) < 0) return;
      out.push({ label: a.label, disabled: true, title: (a.blocked ? a.blocked + ' ' : '') + 'الكتابة على لايف مقفولة لحد موافقة سيف' });
    });
    return out;
  };

  DOC.pill = function (kind, key) {
    var m = (DOC.STATUS[kind] || {})[key];
    if (!m) return '<span class="ex-pill draft">' + esc_(key || '—') + '</span>';
    return '<span class="ex-pill ' + m[1] + '">' + esc_(m[0]) + '</span>';
  };

  /* ---------- قطع القالب ---------- */
  DOC.head_ = function (o) {
    return '<div class="ex-head"><div><div class="ex-ttl">' + esc_(o.title) + '</div>'
      + '<div class="ex-sub">' + esc_(o.sub || '') + '</div></div>'
      + '<div class="ex-actions">' + (o.actions || '') + '</div></div>';
  };
  DOC.docHead_ = function (o) {
    return '<div class="erp-bc">'
      + '<div class="erp-bc-path">'
      + '<span class="erp-bc-root" style="cursor:pointer;" onclick="' + (o.back || 'DOC.back_()') + '">' + esc_(o.root || 'القايمة') + '</span>'
      + '<span class="erp-bc-sep">/</span>'
      + '<span class="erp-bc-cur">' + esc_(o.docNo || '') + '</span>'
      + (o.status || '')
      + '</div>'
      + '<div class="erp-bc-actions">' + (o.actions || '') + '</div>'
      + '</div>'
      + (o.strip ? '<div class="erp-strip">' + esc_(o.strip) + '</div>' : '');
  };
  DOC.tabs_ = function (tabs) {
    return '<div class="erp-tabs">' + tabs.map(function (t, i) {
      return '<button class="erp-tab' + (i === 0 ? ' active' : '') + '" data-pane="' + t.id + '" onclick="exTabs_(this,\'' + t.id + '\')">' + esc_(t.label) + '</button>';
    }).join('') + '</div>';
  };
  DOC.section_ = function (title, body) {
    return '<div class="erp-section"><div class="erp-section-h">' + esc_(title) + '</div>' + body + '</div>';
  };
  DOC.panes_ = function (panes) {
    return panes.map(function (p, i) {
      return '<div id="' + p.id + '" class="ex-pane' + (i === 0 ? ' active' : '') + '">' + p.html + '</div>';
    }).join('');
  };
  DOC.foot_ = function (buttons) {
    return '<div class="ex-form-foot">' + buttons.map(function (b) {
      return '<button class="ex-btn' + (b.primary ? ' primary' : '') + '"'
        + (b.disabled ? ' disabled title="' + esc_(b.title || '') + '"' : '')
        + (b.onclick ? ' onclick="' + b.onclick + '"' : '') + '>' + esc_(b.label) + '</button>';
    }).join('') + '</div>';
  };
  DOC.side_ = function (title, html, docNo) {
    return '<div class="erp-side">'
      + '<div class="erp-side-doc">' + esc_(title) + '</div>'
      + (docNo ? '<div class="erp-side-no">' + esc_(docNo) + '</div>' : '')
      + '<div style="margin-top:10px;">'
      + ['📎 المرفقات', '🏷️ الوسوم', '👤 إسناد', '🔗 مشاركة'].map(function (l) {
          return '<div class="erp-side-row"><span>' + l + '</span><span class="erp-plus">+</span></div>';
        }).join('')
      + '</div>'
      + '<div class="erp-meta">' + html + '</div></div>';
  };
  DOC.empty_ = function (icon, text) {
    return '<div class="doc-empty"><div class="doc-empty-ico">' + icon + '</div><div>' + esc_(text) + '</div></div>';
  };
  DOC.kv_ = function (pairs) {
    return '<div class="ex-kv">' + pairs.map(function (p) {
      return '<div class="k">' + esc_(p[0]) + '</div><div>' + (p[2] ? p[1] : esc_(p[1])) + '</div>';
    }).join('') + '</div>';
  };

  /* ---------- التوجيه ---------- */
  DOC.go_ = function (route) {
    if (location.hash !== '#' + route) location.hash = '#' + route;
    DOC.render_();
  };
  DOC.route_ = function () {
    var h = (location.hash || '').replace(/^#/, '');
    if (h.indexOf('/customers') === 0) return { name: 'customers', id: h.split('/')[2] || null };
    if (h.indexOf('/quotations') === 0) return { name: 'quotations', id: h.split('/')[2] || null };
    return null;
  };
  DOC.render_ = function () {
    var r = DOC.route_();
    if (!r) return;
    if (r.name === 'customers') { if (r.id) openCustomer_(r.id); else renderCustomers_(); }
    if (r.name === 'quotations') { if (r.id) openQuotation_(r.id); else renderQuotations_(); }
  };
  window.DOC = DOC;

  /* ---------- عملاء: ليستة ---------- */
  var cu = { rows: [], q: '', loaded: false, sortAsc: true };

  async function loadCustomers_(force) {
    if (cu.loaded && !force) return cu.rows;
    var r = await rpc_('rpc_customers_list', { p_search: null, p_page: 1, p_size: 200 });
    if (r.error) throw r.error;
    cu.rows = (r.data && r.data.rows) || [];
    cu.loaded = true;
    return cu.rows;
  }
  function cuFiltered_() {
    var q = (cu.q || '').trim().toLowerCase();
    if (!q) return cu.rows;
    return cu.rows.filter(function (c) {
      return String(c.name || '').toLowerCase().indexOf(q) >= 0 || String(c.phone || '').indexOf(q) >= 0;
    });
  }
  function cuTable_() {
    var rows = cuFiltered_();
    if (!rows.length) return DOC.empty_('👥', cu.q ? 'مفيش عميل مطابق للبحث' : 'مفيش عملاء مسجّلين بعد');
    var h = '<div class="erp-listbar"><span class="erp-count">' + rows.length + ' من ' + cu.rows.length + '</span></div>'
      + '<table class="ex-tbl"><thead><tr><th style="width:28px;"><input type="checkbox" onchange="DOC.cuAll_(this)"></th>'
      + '<th class="sortable" onclick="DOC.cuSort_()">العميل <span class="erp-sort">' + (cu.sortAsc === false ? '▾' : '▴') + '</span></th><th>التليفون</th><th class="num">الرصيد</th>'
      + '<th class="num">إجمالي المشتريات</th><th class="num">حد الائتمان</th><th>الحالة</th></tr></thead><tbody>';
    var sumBal = 0;
    rows.forEach(function (c) {
      var bal = Number(c.balance) || 0, lim = Number(c.creditLimit) || 0;
      sumBal += bal;
      var over = lim > 0 && bal > lim;
      h += '<tr style="cursor:pointer;" onclick="DOC.go_(\'/customers/' + esc_(c.id) + '\')">'
        + '<td><input type="checkbox" class="erp-cb" data-name="' + esc_(c.name || '') + '" onclick="event.stopPropagation();DOC.cuSel_()"></td>'
        + '<td><strong>' + esc_(c.name || '—') + '</strong></td>'
        + '<td>' + esc_(c.phone || '—') + '</td>'
        + '<td class="num">' + money_(bal) + '</td>'
        + '<td class="num">' + money_(c.totalPurchases) + '</td>'
        + '<td class="num">' + (lim > 0 ? money_(lim) : 'بدون حد') + '</td>'
        + '<td>' + DOC.pill('customer', over ? 'over' : 'saved') + '</td></tr>';
    });
    if (!items.length) h += '<tr class="erp-emptyrow"><td colspan="9" style="height:44px;color:var(--ex-muted);font-size:12.5px;">مفيش بنود على العرض ده — الإضافة مقفولة لحد موافقة سيف.</td></tr>';
    h += '</tbody><tfoot><tr><td colspan="3">الإجمالي · ' + rows.length + ' عميل</td>'
      + '<td class="num">' + money_(sumBal) + '</td><td colspan="3"></td></tr></tfoot></table>'
      + DOC.pager_(1, rows.length, rows.length);
    return h;
  }
  function renderCustomers_() {
    setPageMeta_('العملاء', 'قايمة العملاء وأرصدتهم');
    setContent_(DOC.head_({
      title: '👥 العملاء', sub: cu.loaded ? cuFiltered_().length + ' عميل' : 'جاري التحميل',
      actions: '<button class="ex-btn primary" disabled title="الإنشاء على لايف مقفول لحد موافقة سيف">＋ جديد</button>'
        + '<button class="ex-btn" onclick="DOC.cuReload_()">🔄 تحديث</button>'
    })
      + '<div class="ex-bar"><span class="ex-lbl">بحث</span>'
      + '<input type="text" id="docCuSearch" placeholder="اسم العميل أو التليفون" value="' + esc_(cu.q) + '" oninput="DOC.cuSearch_(this.value)" style="width:260px;max-width:260px;">'
      + '<span class="erp-chip">＋ إضافة فلتر</span><span class="erp-chip">الحالة ▾</span><span class="erp-chip">آخر ٣٠ يوم ▾</span>'
      + '</div>'
      + '<div id="docCuBulk" class="erp-bulk" style="display:none;"></div>'
      + '<div id="docCuBox" class="doc-panel">' + cuTable_() + '</div>');
    if (!cu.loaded) {
      loadCustomers_(true).then(function () {
        var box = document.getElementById('docCuBox'); if (box) box.innerHTML = cuTable_();
        var sub = document.querySelector('#content .ex-sub'); if (sub) sub.textContent = cuFiltered_().length + ' عميل';
      }).catch(errToast_);
    }
  }
  DOC.cuSearch_ = function (v) {
    cu.q = v || '';
    var box = document.getElementById('docCuBox'); if (box) box.innerHTML = cuTable_();
  };
  DOC.cuReload_ = function () { cu.loaded = false; renderCustomers_(); };
  DOC.back_ = function () { DOC.go_('/customers'); };

  /* ---------- عملاء: فورم ---------- */
  var cur = { id: null, row: null };
  async function openCustomer_(id) {
    cur.id = id;
    try {
      if (!cu.loaded) await loadCustomers_(true);
      cur.row = cu.rows.filter(function (x) { return String(x.id) === String(id); })[0] || null;
    } catch (e) { errToast_(e); }
    if (!cur.row) { toast_('العميل مش موجود في القايمة', 'error'); DOC.go_('/customers'); return; }
    setPageMeta_('عميل', 'بيانات العميل والمستندات المرتبطة');
    var c = cur.row;
    var lim = Number(c.creditLimit) || 0, bal = Number(c.balance) || 0, over = lim > 0 && bal > lim;
    setContent_(
      DOC.docHead_({
        root: 'العملاء',
        docNo: (c.name || 'عميل'),
        status: DOC.pill('customer', over ? 'over' : 'saved'),
        back: 'DOC.back_()',
        strip: 'بيانات العميل محفوظة ومقروءة من القاعدة — التعديل مقفول لحد موافقة سيف.',
        actions: '<button class="ex-btn" onclick="DOC.back_()">‹ رجوع</button>'
          + '<button class="ex-btn primary" disabled title="الكتابة على لايف مقفولة">✏️ تعديل</button>'
      })
      + '<div class="doc-wrap"><div class="doc-main">'
      + DOC.tabs_([
        { id: 'docCuMain', label: 'البيانات الأساسية' },
        { id: 'docCuCredit', label: 'الائتمان' },
        { id: 'docCuLinked', label: 'المستندات المرتبطة' }
      ])
      + DOC.panes_([
        {
          id: 'docCuMain', html: DOC.section_('بيانات العميل', '<div class="erp-grid">'
            + '<div class="erp-field"><label>اسم العميل</label><input type="text" id="cuFName" value="' + esc_(c.name || '') + '" disabled></div>'
            + '<div class="erp-field"><label>التليفون</label><input type="text" id="cuFPhone" value="' + esc_(c.phone || '') + '" disabled></div>'
            + '<div class="erp-field"><label>العنوان</label><input type="text" id="cuFAddress" value="' + esc_(c.address || '') + '" disabled></div>'
            + '</div>')
        },
        {
          id: 'docCuCredit', html: DOC.section_('الائتمان', '<div class="erp-grid">'
            + '<div class="erp-field"><label>حد الائتمان</label><input type="text" value="' + (lim > 0 ? money_(lim) : 'بدون حد') + '" disabled></div>'
            + '<div class="erp-field"><label>الرصيد الحالي</label><input type="text" value="' + money_(bal) + '" disabled></div>'
            + '<div class="erp-field"><label>إجمالي المشتريات</label><input type="text" value="' + money_(c.totalPurchases) + '" disabled></div>'
            + '</div>')
        },
        { id: 'docCuLinked', html: '<div id="docCuLinkedBox">' + DOC.empty_('⏳', 'جاري تحميل المستندات المرتبطة...') + '</div>' }
      ])
      + DOC.foot_([{ label: '✏️ تعديل', primary: true, disabled: true, title: 'الكتابة على لايف مقفولة لحد موافقة سيف' }]
        .concat(DOC.actions_('customer', 'saved', { id: c.id }))
        .concat([{ label: 'إلغاء', onclick: 'DOC.back_()' }]))
      + '</div>'
      + DOC.side_(c.name || 'عميل',
          'عدد الفواتير: ' + (c.invoicesCount || 0) + '<br>'
          + 'إجمالي المشتريات: ' + money_(c.totalPurchases) + '<br>'
          + 'الرصيد: ' + money_(bal) + '<br>'
          + 'حد الائتمان: ' + (lim > 0 ? money_(lim) : 'بدون حد')
          + '<br><br>سجل النشاط: مفيش جدول نشاط/ملاحظات في القاعدة (بند مطلوب).',
          String(c.phone || ''))
      + '</div>'
    );
    loadLinked_(c);
  }

  async function loadLinked_(c) {
    var box = document.getElementById('docCuLinkedBox');
    if (!box) return;
    try {
      var r = await rpc_('rpc_customer_statement', { p_customer_id: c.id, p_phone: null, p_from: null, p_to: null, p_customer_name: null });
      if (r.error) throw r.error;
      var d = r.data || {};
      var inv = d.invoices || d.sales || [];
      var ord = d.orders || [];
      if (!inv.length && !ord.length) { box.innerHTML = DOC.empty_('📄', 'مفيش مستندات مرتبطة بالعميل ده'); return; }
      var h = '';
      if (ord.length) {
        h += '<div class="doc-side-h">أوردرات</div><table class="ex-tbl"><thead><tr><th>الأوردر</th><th class="num">الإجمالي</th><th>الحالة</th></tr></thead><tbody>'
          + ord.slice(0, 8).map(function (o) {
            return '<tr><td>' + esc_(o.order_number || o.id || '') + '</td><td class="num">' + money_(o.total) + '</td><td>' + DOC.pill('order', o.status) + '</td></tr>';
          }).join('') + '</tbody></table>';
      }
      if (inv.length) {
        h += '<div class="doc-side-h" style="margin-top:12px;">فواتير</div><table class="ex-tbl"><thead><tr><th>الفاتورة</th><th class="num">الإجمالي</th><th>الحالة</th></tr></thead><tbody>'
          + inv.slice(0, 8).map(function (v) {
            return '<tr><td>' + esc_(v.invoice_number || v.sale_id || v.id || '') + '</td><td class="num">' + money_(v.total) + '</td><td>' + DOC.pill('invoice', v.status) + '</td></tr>';
          }).join('') + '</tbody></table>';
      }
      box.innerHTML = h;
    } catch (e) {
      box.innerHTML = DOC.empty_('🔌', 'كشف الحساب رجّع: ' + String((e && e.message) || e));
    }
  }


  /* ---------- عروض الأسعار: ليستة ---------- */
  var qt = { rows: [], loaded: false, status: '', sortAsc: false };

  async function loadQuotations_(force) {
    if (qt.loaded && !force) return qt.rows;
    var r = await rpc_('rpc_quotations_list', { p_quotation_type: null, p_status: null, p_search: null, p_page: 1, p_size: 200 });
    if (r.error) throw r.error;
    var d = r.data || {};
    qt.rows = d.rows || (Array.isArray(d) ? d : []);
    qt.loaded = true;
    return qt.rows;
  }
  function qField_(o, keys) { for (var i = 0; i < keys.length; i++) { if (o[keys[i]] != null && o[keys[i]] !== '') return o[keys[i]]; } return ''; }
  function qRows_() {
    if (!qt.status) return qt.rows;
    return qt.rows.filter(function (x) { return String(qField_(x, ['status'])) === qt.status; });
  }
  function qTable_() {
    var rows = qRows_();
    if (!rows.length) return DOC.empty_('🧾', qt.loaded ? 'مفيش عروض أسعار بالحالة دي' : 'جاري التحميل');
    var h = '<div class="erp-listbar"><span class="erp-count">' + rows.length + ' من ' + qt.rows.length + '</span></div>'
      + '<table class="ex-tbl"><thead><tr><th style="width:28px;"><input type="checkbox" onchange="DOC.qtAll_(this)"></th>'
      + '<th>رقم العرض</th><th>العميل</th><th class="sortable" onclick="DOC.qtSort_()">التاريخ <span class="erp-sort">' + (qt.sortAsc ? '▴' : '▾') + '</span></th>'
      + '<th class="num">الإجمالي</th><th>الحالة</th></tr></thead><tbody>';
    var tot = 0;
    rows.forEach(function (q) {
      var id = qField_(q, ['id', 'quotation_id']);
      var num = qField_(q, ['quotation_number', 'number', 'code', 'quotation_no']);
      var cust = qField_(q, ['customer_name', 'customer', 'customerName', 'party_name']);
      var date = qField_(q, ['quotation_date', 'date', 'created_at']);
      var total = Number(qField_(q, ['total', 'grand_total', 'amount']) || 0);
      tot += total;
      h += '<tr style="cursor:pointer;" onclick="DOC.go_(\'/quotations/' + esc_(id) + '\')">'
        + '<td><input type="checkbox" class="erp-cb" data-name="' + esc_(num || '') + '" onclick="event.stopPropagation();DOC.qtSel_()"></td>'
        + '<td><strong>' + esc_(num || String(id).slice(0, 8)) + '</strong></td>'
        + '<td>' + esc_(cust || '—') + '</td>'
        + '<td>' + esc_(date ? String(date).slice(0, 10) : '—') + '</td>'
        + '<td class="num">' + money_(total) + '</td>'
        + '<td>' + DOC.pill('quotation', qField_(q, ['status'])) + '</td></tr>';
    });
    h += '</tbody><tfoot><tr><td colspan="4">الإجمالي · ' + rows.length + ' عرض</td>'
      + '<td class="num">' + money_(tot) + '</td><td></td></tr></tfoot></table>'
      + DOC.pager_(1, rows.length, rows.length);
    return h;
  }
  function renderQuotations_() {
    setPageMeta_('عروض الأسعار', 'دورة حياة العرض: مسودة ← مُرسل ← مقبول/مرفوض ← تحويل لأوردر');
    var opts = ['', 'draft', 'sent', 'accepted', 'rejected', 'expired', 'converted', 'cancelled'].map(function (v) {
      var lab = v ? (DOC.STATUS.quotation[v] || [v])[0] : 'كل الحالات';
      return '<option value="' + v + '"' + (qt.status === v ? ' selected' : '') + '>' + lab + '</option>';
    }).join('');
    setContent_(DOC.head_({
      title: '🧾 عروض الأسعار', sub: qt.loaded ? qRows_().length + ' عرض' : 'جاري التحميل',
      actions: '<button class="ex-btn primary" disabled title="الإنشاء على لايف مقفول لحد موافقة سيف">＋ جديد</button>'
        + '<button class="ex-btn" onclick="DOC.qtReload_()">🔄 تحديث</button>'
    })
      + '<div class="ex-bar"><span class="ex-lbl">الحالة</span><select onchange="DOC.qtFilter_(this.value)">' + opts + '</select>'
      + '<span class="erp-chip">＋ إضافة فلتر</span><span class="erp-chip">آخر ٣٠ يوم ▾</span></div>'
      + '<div id="docQtBulk" class="erp-bulk" style="display:none;"></div>'
      + '<div id="docQtBox" class="doc-panel">' + qTable_() + '</div>');
    if (!qt.loaded) {
      loadQuotations_(true).then(function () {
        var box = document.getElementById('docQtBox'); if (box) box.innerHTML = qTable_();
        var sub = document.querySelector('#content .ex-sub'); if (sub) sub.textContent = qRows_().length + ' عرض';
      }).catch(errToast_);
    }
  }
  DOC.qtFilter_ = function (v) { qt.status = v || ''; var b = document.getElementById('docQtBox'); if (b) b.innerHTML = qTable_(); };
  DOC.qtReload_ = function () { qt.loaded = false; renderQuotations_(); };

  /* ---------- عروض الأسعار: فورم ---------- */
  async function openQuotation_(id) {
    try { if (!qt.loaded) await loadQuotations_(true); } catch (e) { errToast_(e); }
    var q = qt.rows.filter(function (x) { return String(qField_(x, ['id', 'quotation_id'])) === String(id); })[0];
    var missing = !q;
    if (missing) q = {};
    var st = qField_(q, ['status']) || (missing ? 'draft' : '');
    var num = qField_(q, ['quotation_number', 'number', 'code', 'quotation_no']) || String(id).slice(0, 8);
    if (missing) num = '—';
    var cust = qField_(q, ['customer_name', 'customer', 'customerName', 'party_name']);
    var total = Number(qField_(q, ['total', 'grand_total', 'amount']) || 0);
    setPageMeta_('عرض سعر', 'دورة حياة العرض والإجراءات المتاحة');
    setContent_(
      DOC.docHead_({
        root: 'عروض الأسعار', docNo: num, status: DOC.pill('quotation', st), back: 'DOC.qtBack_()',
        strip: (missing ? 'مفيش عرض بالرقم ده — دي بنية الفورم فاضية. ' : '') + (st === 'draft' ? 'مسودة — ابعته للعميل عشان تبدأ دورة الحياة.'
          : st === 'sent' ? 'مُرسل للعميل — مستني ردّه (قبول أو رفض).'
          : st === 'accepted' ? 'مقبول — حوّله لأوردر عشان يبدأ التنفيذ.'
          : st === 'rejected' ? 'مرفوض — عدّل العرض وابعته تاني لو العميل طلب.'
          : st === 'converted' ? 'اتحوّل لأوردر — العرض مقفول للتعديل.'
          : st === 'expired' ? 'منتهي — اعمل عرض جديد بصلاحية محدّثة.'
          : st === 'cancelled' ? 'ملغي — مينفعش يتعدّل.' : ''),
        actions: '<span class="erp-chip" style="cursor:default;">جلب بنود من ▾</span>'
          + '<button class="erp-nav" onclick="DOC.qtStep_(-1)" title="السابق">‹</button>'
          + '<button class="erp-nav" onclick="DOC.qtStep_(1)" title="التالي">›</button>'
          + '<button class="erp-nav" onclick="DOC.qtMore_(this)" title="المزيد">⋯</button>'
          + DOC.actions_('quotation', st, { id: id }).map(function (b) {
              return '<button class="ex-btn primary" disabled title="' + esc_(b.title || '') + '">' + esc_(b.label) + '</button>';
            }).join('')
          + '<button class="ex-btn" onclick="DOC.qtBack_()">‹ رجوع</button>'
      })
      + '<div class="doc-wrap"><div class="doc-main">'
      + DOC.section_('بيانات العرض', '<div class="erp-grid">'
          + fld_('العميل', cust || '—')
          + fld_('الحالة', (DOC.STATUS.quotation[st] || [st || '—'])[0])
          + fld_('التاريخ', String(qField_(q, ['quotation_date', 'date', 'created_at']) || '—').slice(0, 10))
          + fld_('صالح حتى', String(qField_(q, ['valid_till', 'expiry_date', 'valid_until']) || '—').slice(0, 10))
          + fld_('نوع الطلب', qField_(q, ['quotation_type', 'type']) || '—')
          + fld_('الشركة', 'ERP Pro')
          + fld_('العملة', qField_(q, ['currency']) || 'EGP')
          + fld_('الإجمالي', money_(total))
        + '</div>')
      + '<div class="erp-section"><div class="erp-section-h">البنود</div>'
      + '<div class="erp-scan"><label>مسح الباركود</label><input type="text" placeholder="امسح الباركود أو اكتب كود الصنف" disabled></div>'
      + '<div id="docQtItemsBox">' + itemsHtml_(null, total) + '</div>'
      + '<div class="erp-totals"><div class="erp-tot"><span>إجمالي الكمية</span><b>0</b></div>'
      + '<div class="erp-tot"><span>الإجمالي</span><b>' + money_(total) + '</b></div></div>'
      + '</div>'
      + '</div>'
      + DOC.side_(cust || 'عرض سعر',
          'الحالة: ' + (DOC.STATUS.quotation[st] || [st || '—'])[0] + '<br>'
          + 'الإجمالي: ' + money_(total) + '<br>'
          + 'النوع: ' + esc_(qField_(q, ['quotation_type', 'type']) || '—')
          + '<br><br>سجل النشاط: مفيش جدول نشاط/ملاحظات في القاعدة (بند مطلوب).',
          num)
      + '</div>'
    );
    loadQuotationItems_(id, total);
  }
  DOC.qtBack_ = function () { DOC.go_('/quotations'); };

  /* ---------- بنود العرض ---------- */
  function pick_(o, keys) { for (var i = 0; i < keys.length; i++) { if (o && o[keys[i]] != null && o[keys[i]] !== '') return o[keys[i]]; } return ''; }
  function fld_(label, val) {
    return '<div class="erp-field"><label>' + esc_(label) + '</label><input type="text" value="' + esc_(val == null ? '' : String(val)) + '" disabled></div>';
  }
  function itemsFrom_(d) {
    if (!d) return null;
    var cand = [d.items, d.quotation_items, d.lines, d.rows];
    for (var i = 0; i < cand.length; i++) { if (Array.isArray(cand[i])) return cand[i]; }
    return null;
  }
  function itemsHtml_(items, head) {
    items = items || [];
    var h = '<table class="erp-items"><thead><tr><th style="width:28px;"></th><th style="width:34px;">#</th><th>الصنف</th><th>كود الصنف</th>'
      + '<th class="num">الكمية</th><th class="num">السعر</th><th class="num">الخصم</th><th class="num">الإجمالي</th><th style="width:28px;"></th></tr></thead><tbody>';
    var sub = 0, dis = 0, tot = 0;
    items.forEach(function (it, idx) {
      var name = pick_(it, ['item_name', 'name', 'description', 'product_name', 'label']);
      var code = pick_(it, ['item_code', 'code', 'sku', 'variant_code']);
      var qty = Number(pick_(it, ['qty', 'quantity']) || 0);
      var price = Number(pick_(it, ['unit_price', 'price', 'rate', 'unitPrice']) || 0);
      var disc = Number(pick_(it, ['discount', 'discount_amount', 'disc']) || 0);
      var line = Number(pick_(it, ['line_total', 'total', 'amount', 'net_total']) || (qty * price - disc));
      sub += qty * price; dis += disc; tot += line;
      h += '<tr><td><input type="checkbox" disabled></td><td>' + (idx + 1) + '</td>'
        + '<td>' + esc_(name || '—') + '</td>'
        + '<td class="erp-code">' + esc_(code || '—') + '</td>'
        + '<td class="num">' + qty + '</td>'
        + '<td class="num">' + money_(price) + '</td>'
        + '<td class="num">' + (disc ? money_(disc) : '—') + '</td>'
        + '<td class="num">' + money_(line) + '</td>'
        + '<td style="color:var(--ex-muted);">✏️</td></tr>';
    });
    h += '</tbody><tfoot><tr><td colspan="4" style="color:var(--ex-muted);">' + items.length + ' بند</td>'
      + '<td class="num">' + items.reduce(function (a, it) { return a + Number(pick_(it, ['qty', 'quantity']) || 0); }, 0) + '</td>'
      + '<td class="num">' + money_(sub) + '</td><td class="num">' + (dis ? money_(dis) : '—') + '</td>'
      + '<td class="num"><strong style="font-size:14px;">' + money_(tot || head || 0) + '</strong></td><td></td></tr></tfoot></table>'
      + '<div class="erp-addrow"><span class="erp-chip">＋ إضافة صف</span><span class="erp-chip">＋ إضافة متعدد</span></div>';
    return h;
  }
  async function loadQuotationItems_(id, total) {
    var box = document.getElementById('docQtItemsBox');
    if (!box) return;
    try {
      var r = await rpc_('rpc_quotation_get', { p_quotation_id: id });
      if (r.error) throw r.error;
      var items = itemsFrom_(r.data);
      box.innerHTML = itemsHtml_(items, total);
    } catch (e) {
      box.innerHTML = itemsHtml_(null, total);
    }
  }


  DOC.pager_ = function (page, shown, total) {
    return '<div class="erp-pager"><span class="erp-count">1-' + shown + ' من ' + total + '</span>'
      + '<span class="erp-pgbtns"><button class="erp-nav" disabled>‹</button><button class="erp-nav" disabled>›</button></span></div>';
  };
  function selNames_(rootId) {
    var box = document.getElementById(rootId);
    if (!box) return [];
    return Array.prototype.slice.call(box.querySelectorAll('.erp-cb')).filter(function (c) { return c.checked; })
      .map(function (c) { return c.dataset.name; });
  }
  function bulk_(barId, names) {
    var bar = document.getElementById(barId);
    if (!bar) return;
    if (!names.length) { bar.style.display = 'none'; bar.innerHTML = ''; return; }
    bar.style.display = 'flex';
    bar.innerHTML = '<span class="erp-bulk-n">' + names.length + ' محدد</span>'
      + '<button class="erp-chip" disabled title="الكتابة مقفولة">إجراء جماعي ▾</button>'
      + '<button class="erp-chip" disabled title="الكتابة مقفولة">تصدير</button>';
  }
  DOC.cuSel_ = function () { bulk_('docCuBulk', selNames_('docCuBox')); };
  DOC.qtSel_ = function () { bulk_('docQtBulk', selNames_('docQtBox')); };
  DOC.cuAll_ = function (cb) {
    var box = document.getElementById('docCuBox'); if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('.erp-cb'), function (c) { c.checked = !!cb.checked; });
    DOC.cuSel_();
  };
  DOC.qtAll_ = function (cb) {
    var box = document.getElementById('docQtBox'); if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('.erp-cb'), function (c) { c.checked = !!cb.checked; });
    DOC.qtSel_();
  };
  DOC.cuSort_ = function () { cu.sortAsc = cu.sortAsc === false ? true : false; var b = document.getElementById('docCuBox'); if (b) b.innerHTML = cuTable_(); };
  DOC.qtSort_ = function () { qt.sortAsc = !qt.sortAsc; var b = document.getElementById('docQtBox'); if (b) b.innerHTML = qTable_(); };
  DOC.qtStep_ = function (d) { toast_('التنقل بين المستندات محتاج ليستة محمّلة كاملة — هيشتغل مع أول بيانات حقيقية', 'error'); };
  DOC.qtMore_ = function (btn) {
    var m = document.getElementById('docQtMore');
    if (m) { m.remove(); return; }
    m = document.createElement('div');
    m.id = 'docQtMore'; m.className = 'erp-more';
    m.innerHTML = '<div class="erp-more-i">📄 تكرار المستند</div><div class="erp-more-i">🖨️ طباعة</div>'
      + '<div class="erp-more-i">📧 إرسال بالبريد</div><div class="erp-more-i">🔗 نسخ الرابط</div>';
    btn.parentElement.appendChild(m);
  };

  /* ---------- ربط الشاشة القديمة بالقالب الجديد ---------- */
  window.renderCustomersPage = renderCustomers_;
  window.renderQuotationsPage = renderQuotations_;
  window.cuOpenForm_ = function (id) { DOC.go_('/customers/' + id); };
  function docRouteTick_() { setTimeout(function () { try { DOC.render_(); } catch (e) {} }, 80); }
  window.addEventListener('hashchange', docRouteTick_);
  window.addEventListener('load', function () { if (/^#\/(customers|quotations)/.test(location.hash || '')) docRouteTick_(); });

  /* CSS القالب */
  var st = document.createElement('style');
  st.textContent = ''
    + '.doc-wrap{display:grid;grid-template-columns:1fr 300px;gap:14px;align-items:start;}'
    + '@media (max-width:900px){.doc-wrap{grid-template-columns:1fr;}}'
    + '.doc-main{min-width:0;}'
    + '.doc-side{border:1px solid var(--ex-border);border-radius:12px;background:var(--ex-panel);padding:12px;}'
    + '.doc-side-h{font-size:12px;font-weight:700;color:var(--ex-muted);margin-bottom:8px;}'
    + '.doc-panel{background:var(--ex-panel);border:1px solid var(--ex-border);border-radius:12px;overflow:hidden;}'
    + '.doc-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:26px 10px;color:var(--ex-muted);font-size:13px;text-align:center;}'
    + '.doc-empty-ico{font-size:26px;opacity:.85;}'
    + '.doc-life{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 0;}'
    + '.doc-life-step{font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid var(--ex-border);color:var(--ex-muted);}'
    + '.doc-life-step.on{border-color:var(--ex-primary);color:var(--ex-primary);background:var(--ex-primary-soft);font-weight:700;}'
    + '.doc-life-sep{color:var(--ex-muted);font-size:12px;}'
    + '.doc-code{font-size:11px;color:var(--ex-muted);margin-top:2px;}'
    // ===== لغة ERPNext البصرية =====
    + '.erp-bc{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 2px 12px;flex-wrap:wrap;min-height:38px;}'
    + '.erp-bc-path{display:flex;align-items:center;gap:7px;font-size:13px;}'
    + '.erp-bc-root{color:var(--ex-muted);}'
    + '.erp-bc-sep{color:var(--ex-muted);opacity:.6;}'
    + '.erp-bc-cur{font-weight:700;color:var(--ex-strong);}'
    + '.erp-bc-actions{display:flex;align-items:center;gap:8px;}'
    + '.erp-strip{background:var(--ex-info-bg);color:var(--ex-info-fg);border-radius:6px;padding:8px 12px;font-size:12.5px;margin-bottom:12px;}'
    + '.erp-tabs{display:flex;gap:24px;border-bottom:1px solid var(--ex-border);margin-bottom:16px;}'
    + '.erp-tab{background:none;border:0;padding:10px 0;font-size:13px;color:var(--ex-muted);cursor:pointer;border-bottom:2px solid transparent;font-family:inherit;}'
    + '.erp-tab.active{color:var(--ex-strong);font-weight:700;border-bottom-color:var(--ex-strong);}'
    + '.erp-section{border-top:1px solid var(--ex-border);padding:14px 0 4px;}'
    + '.erp-section-h{font-size:13px;font-weight:700;color:var(--ex-strong);margin-bottom:10px;display:flex;align-items:center;gap:6px;}'
    + '.erp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 18px;}'
    + '@media (max-width:900px){.erp-grid{grid-template-columns:1fr 1fr;}}'
    + '.erp-field label{display:block;font-size:11px;color:var(--ex-muted);margin-bottom:4px;letter-spacing:.1px;}'
    + '.erp-field input,.erp-field select{width:100%;box-sizing:border-box;height:30px;padding:0 10px;font-size:13px;font-family:inherit;'
    + 'border:1px solid var(--ex-border);border-radius:6px;background:var(--ex-th-bg);color:var(--ex-strong);}'
    + '.erp-field input:focus,.erp-field select:focus{outline:none;border-color:var(--ex-primary);background:var(--ex-panel-solid);}'
    + '.erp-side{width:250px;flex:0 0 250px;border-inline-start:1px solid var(--ex-border);padding-inline-start:16px;}'
    + '.erp-side-doc{font-size:13px;font-weight:700;color:var(--ex-strong);}'
    + '.erp-side-no{font-size:12px;color:var(--ex-muted);margin-top:2px;}'
    + '.erp-side-row{display:flex;align-items:center;justify-content:space-between;height:36px;padding:0 2px;font-size:13px;color:var(--ex-strong);border-bottom:1px solid var(--ex-border);cursor:default;}'
    + '.erp-side-row .erp-plus{color:var(--ex-muted);font-weight:700;}'
    + '.erp-meta{font-size:11.5px;color:var(--ex-muted);padding-top:10px;line-height:1.7;}'
    + '.erp-items{width:100%;border-collapse:collapse;font-size:13px;}'
    + '.erp-items th{height:34px;font-size:11px;color:var(--ex-muted);font-weight:600;text-align:start;padding:0 8px;border-bottom:1px solid var(--ex-border);background:var(--ex-th-bg);}'
    + '.erp-items td{height:40px;padding:0 8px;border-bottom:1px solid var(--ex-border);font-size:13px;}'
    + '.erp-items td.num,.erp-items th.num{text-align:end;}'
    + '.erp-items .erp-code{font-family:ui-monospace,Menlo,monospace;font-size:12px;}'
    + '.erp-addrow{display:flex;gap:8px;margin-top:10px;}'
    + '.erp-chip{font-size:12px;padding:5px 10px;border-radius:6px;border:1px solid var(--ex-border);background:var(--ex-panel-solid);color:var(--ex-strong);cursor:default;}'
    + '.erp-count{font-size:12px;color:var(--ex-muted);}'
    + '.doc-panel .ex-tbl td{height:40px;padding:0 10px;font-size:13px;}'
    + '.doc-panel .ex-tbl th{height:34px;padding:0 10px;font-size:11px;font-weight:600;color:var(--ex-muted);background:var(--ex-th-bg);}'
    + '.doc-panel .ex-tbl tfoot td{height:38px;font-size:12.5px;}'
    + '.erp-listbar{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-bottom:1px solid var(--ex-border);}'
    + '.erp-nav{width:28px;height:28px;border-radius:6px;border:1px solid var(--ex-border);background:var(--ex-panel-solid);color:var(--ex-strong);cursor:pointer;font-size:13px;line-height:1;}'
    + '.erp-nav:disabled{opacity:.45;cursor:default;}'
    + '.erp-sort{font-size:10px;color:var(--ex-muted);}'
    + '.erp-bulk{display:flex;align-items:center;gap:8px;padding:8px 12px;background:var(--ex-primary-soft);border:1px solid var(--ex-primary);border-radius:8px;margin-bottom:10px;}'
    + '.erp-bulk-n{font-size:12.5px;font-weight:700;color:var(--ex-primary);}'
    + '.erp-pager{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-top:1px solid var(--ex-border);}'
    + '.erp-pgbtns{display:flex;gap:6px;}'
    + '.erp-scan{margin-bottom:10px;}.erp-scan label{display:block;font-size:11.5px;color:var(--ex-muted);margin-bottom:4px;}'
    + '.erp-scan input{width:280px;padding:7px 10px;border-radius:6px;border:1px solid transparent;background:var(--ex-th-bg);font-size:13px;font-family:inherit;}'
    + '.erp-totals{margin-top:14px;display:flex;flex-direction:column;align-items:flex-end;gap:6px;}'
    + '.erp-tot{display:flex;align-items:baseline;justify-content:space-between;gap:28px;min-width:260px;font-size:12.5px;color:var(--ex-muted);}'
    + '.erp-tot b{font-size:13.5px;color:var(--ex-strong);}'
    + '.erp-grid{max-width:920px;}'
    + '.erp-more{position:absolute;background:var(--ex-panel-solid);border:1px solid var(--ex-border);border-radius:8px;box-shadow:0 10px 24px rgba(0,0,0,.14);padding:4px;z-index:50;min-width:170px;}'
    + '.erp-more-i{padding:7px 10px;font-size:12.5px;color:var(--ex-strong);border-radius:6px;cursor:default;}'
    + '.erp-more-i:hover{background:var(--ex-btn-hover);}'
    + '.erp-bc-actions{position:relative;}'
  document.head.appendChild(st);
})();

