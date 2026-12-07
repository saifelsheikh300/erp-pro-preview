// ============================================================
// screens.js — شاشات إضافية (2026-12-07)
//  • كشف حساب عميل            (rpc_customer_statement)
//  • تقرير أعمار الديون        (rpc_aging_report)
//  • زرار إلغاء المستند        (rpc_void_document) على الفواتير والبيعات
//
// الملف بيتحمّل بعد app.js، وبيضيف الشاشات على نفس التنقل والراوتر
// وبيحط الزرار على صفوف الفواتير والبيعات، من غير ما يعدّل كود app.js.
// ============================================================
(function () {
  // ---------- 1) عناصر التنقل تحت «المالية» بعد «التقارير» ----------
  try {
    var finGroup = null;
    for (var i = 0; i < NAV_GROUPS.length; i++) {
      if (NAV_GROUPS[i] && NAV_GROUPS[i].label === 'المالية') { finGroup = NAV_GROUPS[i]; break; }
    }
    if (finGroup && finGroup.items) {
      var already = finGroup.items.some(function (it) { return it.key === 'customerstatement'; });
      if (!already) {
        var at = -1;
        for (var j = 0; j < finGroup.items.length; j++) {
          if (finGroup.items[j].key === 'reports') { at = j; break; }
        }
        var add = [
          { key: 'customerstatement', label: 'كشف حساب عميل', icon: '🧾', module: 'Reports' },
          { key: 'agingreport', label: 'تقرير أعمار الديون', icon: '📊', module: 'Reports' }
        ];
        if (at >= 0) finGroup.items.splice.apply(finGroup.items, [at + 1, 0].concat(add));
        else finGroup.items.push(add[0], add[1]);
      }
    }
  } catch (e) { /* لو التنقل اتغيّر، الشاشات بتفضل شغالة من الراوتر */ }

  try {
    PAGE_META.customerstatement = ['كشف حساب عميل', 'حركة حساب العميل والرصيد بعد كل حركة'];
    PAGE_META.agingreport = ['تقرير أعمار الديون', 'أرصدة العملاء والموردين حسب عمر الدين'];
  } catch (e) {}

  // ---------- 2) الراوتر: الشاشتين الجداد ----------
  var _origNavigate_ = window.navigate;
  window.navigate = function (pageKey) {
    if (pageKey === 'customerstatement' || pageKey === 'agingreport') {
      state.currentPage = pageKey;
      try { sessionStorage.setItem('lastPage_', pageKey); } catch (e) {}
      document.querySelectorAll('.nav-item').forEach(function (el) {
        el.classList.toggle('active', el.dataset.key === pageKey);
      });
      if (window.innerWidth <= 860) {
        var sb = document.getElementById('sidebar');
        if (sb) sb.classList.remove('collapsed');
      }
      var meta = PAGE_META[pageKey] || ['', ''];
      var tEl = document.getElementById('pageTitle'); if (tEl) tEl.textContent = meta[0];
      var sEl = document.getElementById('pageSubtitle'); if (sEl) sEl.textContent = meta[1];
      if (typeof refreshHeaderMeta_ === 'function') refreshHeaderMeta_();
      var cEl = document.getElementById('content'); if (cEl) cEl.innerHTML = renderSkeleton_();
      if (pageKey === 'customerstatement') renderCustomerStatementPage();
      else renderAgingReportPage();
      return;
    }
    return _origNavigate_.apply(this, arguments);
  };

  // ---------- 3) زرار «إلغاء المستند» على صفوف الفواتير والبيعات ----------
  function markVoidedRow_(tr) {
    var pills = tr.querySelectorAll('span.pill');
    for (var p = 0; p < pills.length; p++) {
      pills[p].className = 'pill danger';
      pills[p].textContent = 'ملغي';
    }
  }

  function addVoidButton_(tr, onClick) {
    var cells = tr.children;
    var last = cells[cells.length - 1];
    if (!last) return;
    var b = document.createElement('button');
    b.className = 'eye-btn';
    b.title = 'إلغاء المستند';
    b.textContent = '⛔';
    b.addEventListener('click', function (ev) { ev.stopPropagation(); onClick(); });
    last.appendChild(b);
  }

  function decorateInvoiceRows_() {
    var box = document.getElementById('invoicesList');
    if (!box) return;
    var rows = box.querySelectorAll('tbody tr');
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      if (tr.getAttribute('data-void-decorated')) continue;
      var m = (tr.getAttribute('onclick') || '').match(/openInvoiceDetailModal_\('([^']+)'\)/);
      if (!m) continue;
      var invId = m[1];
      var inv = null;
      for (var k = 0; k < invListCache_.length; k++) {
        if (invListCache_[k].invoiceId === invId) { inv = invListCache_[k]; break; }
      }
      var voided = !!(inv && inv.docStatus === 'voided');
      if (voided) markVoidedRow_(tr);
      else if (inv) {
        (function (id, num) {
          addVoidButton_(tr, function () { openVoidDocModal_('invoice', id, num); });
        })(invId, inv.invoiceNumber || '');
      }
      tr.setAttribute('data-void-decorated', '1');
    }
  }

  function decorateSaleRows_() {
    var box = document.getElementById('salesHistoryList');
    if (!box) return;
    var rows = box.querySelectorAll('tbody tr');
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      if (tr.getAttribute('data-void-decorated')) continue;
      var m = (tr.getAttribute('onclick') || '').match(/openSaleDetail_\((\d+)\)/);
      if (!m) continue;
      var s = (typeof salesHistoryView_ !== 'undefined' && salesHistoryView_) ? salesHistoryView_[Number(m[1])] : null;
      if (!s) continue;
      if (s.docStatus === 'voided') markVoidedRow_(tr);
      else if (s.saleUuid) {
        (function (uuid, num) {
          addVoidButton_(tr, function () { openVoidDocModal_('sale', uuid, num); });
        })(s.saleUuid, s.saleId || '');
      }
      tr.setAttribute('data-void-decorated', '1');
    }
  }

  var _renderInvoiceList_ = window.renderInvoiceList_;
  window.renderInvoiceList_ = function () {
    var r = _renderInvoiceList_.apply(this, arguments);
    try { decorateInvoiceRows_(); } catch (e) {}
    return r;
  };

  var _renderSalesHistoryRows_ = window.renderSalesHistoryRows_;
  window.renderSalesHistoryRows_ = function () {
    var r = _renderSalesHistoryRows_.apply(this, arguments);
    try { decorateSaleRows_(); } catch (e) {}
    return r;
  };
})();


// ============================================================
// شاشات جديدة (2026-12-07): كشف حساب عميل، تقرير أعمار الديون،
// وإلغاء المستندات — فوق دوال قاعدة البيانات rpc_customer_statement
// و rpc_aging_report و rpc_void_document.
// ============================================================

let stmtLastResult_ = null;
let agingLastResult_ = null;
let agingTab_ = 'customers';
let voidDocCache_ = null;

function isoToday_() { return formatDate_(new Date()); }
function isoFirstOfMonth_() { const d = new Date(); return formatDate_(new Date(d.getFullYear(), d.getMonth(), 1)); }

function stmtStat_(label, value, cls) {
  return '<div class="card" style="background:var(--surface); padding:12px 14px;">' +
    '<div class="hint">' + label + '</div>' +
    '<div style="font-size:16px; font-weight:900; margin-top:6px; ' + (cls || '') + '">' + value + '</div>' +
    '</div>';
}

// ------------------------------------------------------------
// 1) كشف حساب عميل
// ------------------------------------------------------------
function renderCustomerStatementPage() {
  setContent_(
    '<div class="card"><div class="card-heading">🧾 كشف حساب عميل</div>' +
      '<div class="hint">اكتب اسم العميل أو رقم تليفونه، وحدد الفترة. الكشف بيرتّب الفواتير والبيعات والدفعات والمرتجعات بالتاريخ، وبيوريك الرصيد بعد كل حركة.</div>' +
      '<div class="erp-toolbar" style="margin-top:12px;">' +
        '<div class="field"><label>اسم العميل أو رقم التليفون</label><input type="text" id="stmtCustomer" placeholder="مثال: أحمد محمد أو 01012345678"></div>' +
        '<div class="field"><label>من تاريخ</label><input type="date" id="stmtFrom" value="' + isoFirstOfMonth_() + '"></div>' +
        '<div class="field"><label>إلى تاريخ</label><input type="date" id="stmtTo" value="' + isoToday_() + '"></div>' +
        '<div class="spacer"></div>' +
        '<button class="btn success" onclick="runCustomerStatement_()">عرض الكشف</button>' +
      '</div>' +
      '<div id="stmtResult" style="margin-top:14px;">' + emptyRow_('🧾', 'اكتب اسم العميل أو رقم تليفونه، وبعدين اضغط «عرض الكشف»') + '</div>' +
    '</div>'
  );
}

async function runCustomerStatement_() {
  const raw = (document.getElementById('stmtCustomer').value || '').trim();
  const from = document.getElementById('stmtFrom').value || null;
  const to = document.getElementById('stmtTo').value || null;
  const box = document.getElementById('stmtResult');
  if (!raw) { showToast_('اكتب اسم العميل أو رقم تليفونه الأول', 'error'); return; }
  if (from && to && from > to) { showToast_('تاريخ البداية بعد تاريخ النهاية', 'error'); return; }
  const digits = raw.replace(/[\s\-+()]/g, '');
  const isPhone = /^\d{6,}$/.test(digits);
  box.innerHTML = renderSkeleton_();
  try {
    const d = await api.customerStatement({
      phone: isPhone ? raw : null,
      customerName: isPhone ? null : raw,
      from: from,
      to: to
    });
    stmtLastResult_ = d;
    box.innerHTML = buildStatementHtml_(d);
  } catch (err) {
    stmtLastResult_ = null;
    box.innerHTML = '<div class="card" style="background:var(--surface-2);"><div class="hint" style="color:var(--danger); font-weight:800;">' +
      escapeHtml_(String((err && err.message) || err)) + '</div></div>';
  }
}

function buildStatementHtml_(d) {
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  const lines = d.lines || [];
  const docs = d.documents || [];
  const head =
    '<div class="card" style="background:var(--surface-2);">' +
      '<div class="card-row" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; align-items:flex-start;">' +
        '<div><div style="font-size:15px; font-weight:900;">' + escapeHtml_(d.customer_name || '—') + '</div>' +
          '<div class="hint">' + (d.phone ? 'تليفون: ' + escapeHtml_(d.phone) : 'من غير رقم تليفون') + ' · ' + fmtNum_(docs.length) + ' مستند</div></div>' +
        '<div class="hint">من ' + formatDate_(d.from_date) + ' إلى ' + formatDate_(d.to_date) + '</div>' +
      '</div>' +
      '<div class="grid grid-4" style="margin-top:12px;">' +
        stmtStat_('رصيد افتتاحي', formatMoney_(d.opening_balance, cur), '') +
        stmtStat_('مدين (عليه)', formatMoney_(d.total_debit, cur), 'money-positive') +
        stmtStat_('دائن (دفع/مرتجع)', formatMoney_(d.total_credit, cur), 'money-negative') +
        stmtStat_('رصيد ختامي', formatMoney_(d.closing_balance, cur), '') +
      '</div>' +
    '</div>';

  if (lines.length === 0) {
    return head + '<div class="card" style="margin-top:14px;">' + emptyRow_('📭', 'مفيش حركات على حساب العميل في الفترة دي') + '</div>';
  }

  const rowsHtml = lines.map(function (l) {
    return '<tr>' +
      '<td>' + formatDate_(l.entry_date) + '</td>' +
      '<td>' + escapeHtml_(l.entry_number || '') + '</td>' +
      '<td>' + escapeHtml_(l.reference || '') + '</td>' +
      '<td style="white-space:normal; min-width:180px;">' + escapeHtml_(l.description || '') + '</td>' +
      '<td class="num">' + (Number(l.debit) ? formatMoney_(l.debit, cur) : '—') + '</td>' +
      '<td class="num">' + (Number(l.credit) ? formatMoney_(l.credit, cur) : '—') + '</td>' +
      '<td class="num"><b>' + formatMoney_(l.balance, cur) + '</b></td>' +
      '</tr>';
  }).join('');

  const cardsHtml = lines.map(function (l) {
    return '<div class="stmt-mcard">' +
      '<div class="m-row"><b>' + formatDate_(l.entry_date) + '</b><span class="hint">' + escapeHtml_(l.entry_number || '') + '</span></div>' +
      '<div class="m-desc">' + escapeHtml_(l.description || '') + '</div>' +
      '<div class="m-row"><span>مدين</span><b>' + (Number(l.debit) ? formatMoney_(l.debit, cur) : '—') + '</b></div>' +
      '<div class="m-row"><span>دائن</span><b>' + (Number(l.credit) ? formatMoney_(l.credit, cur) : '—') + '</b></div>' +
      '<div class="m-row"><span>الرصيد</span><b>' + formatMoney_(l.balance, cur) + '</b></div>' +
      '</div>';
  }).join('');

  return head +
    '<div class="stmt-table" style="margin-top:14px;"><div class="table-wrap"><table><thead><tr>' +
      '<th>التاريخ</th><th>رقم القيد</th><th>المرجع</th><th>البيان</th><th class="num">مدين</th><th class="num">دائن</th><th class="num">الرصيد</th>' +
    '</tr></thead><tbody>' + rowsHtml + '</tbody><tfoot><tr>' +
      '<td colspan="4">الإجمالي · ' + fmtNum_(lines.length) + ' حركة</td>' +
      '<td class="num">' + formatMoney_(d.total_debit, cur) + '</td>' +
      '<td class="num">' + formatMoney_(d.total_credit, cur) + '</td>' +
      '<td class="num">' + formatMoney_(d.closing_balance, cur) + '</td>' +
    '</tr></tfoot></table></div></div>' +
    '<div class="stmt-cards" style="margin-top:14px;">' + cardsHtml +
      '<div class="stmt-mcard" style="background:var(--surface);"><div class="m-row"><b>الرصيد الختامي</b><b>' + formatMoney_(d.closing_balance, cur) + '</b></div></div>' +
    '</div>';
}

// ------------------------------------------------------------
// 2) تقرير أعمار الديون
// ------------------------------------------------------------
function renderAgingReportPage() {
  setContent_(
    '<div class="card"><div class="card-heading">📊 تقرير أعمار الديون</div>' +
      '<div class="hint">كل المبالغ اللي لسه على العملاء أو علينا للموردين، مقسّمة حسب عمر الدين من تاريخ الاستحقاق (ولو مفيش تاريخ استحقاق: من تاريخ المستند + مدة السماح في الإعدادات).</div>' +
      '<div class="erp-toolbar" style="margin-top:12px;">' +
        '<div class="field"><label>حتى تاريخ</label><input type="date" id="agingAsOf" value="' + isoToday_() + '"></div>' +
        '<div class="spacer"></div>' +
        '<button class="btn success" onclick="loadAgingReport_()">تحديث</button>' +
      '</div>' +
      '<div class="tabs" style="margin-top:14px;">' +
        '<button class="btn sm ' + (agingTab_ === 'suppliers' ? 'secondary' : 'success') + '" id="agingTabBtnCust" onclick="setAgingTab_(\'customers\')">عملاء</button>' +
        '<button class="btn sm ' + (agingTab_ === 'suppliers' ? 'success' : 'secondary') + '" id="agingTabBtnSupp" onclick="setAgingTab_(\'suppliers\')">موردين</button>' +
      '</div>' +
      '<div id="agingResult" style="margin-top:14px;">' + emptyRow_('⏳', 'جاري تحميل التقرير...') + '</div>' +
    '</div>'
  );
  loadAgingReport_();
}

function setAgingTab_(tab) {
  agingTab_ = tab === 'suppliers' ? 'suppliers' : 'customers';
  const c = document.getElementById('agingTabBtnCust');
  const s = document.getElementById('agingTabBtnSupp');
  if (c && s) {
    c.className = 'btn sm ' + (agingTab_ === 'customers' ? 'success' : 'secondary');
    s.className = 'btn sm ' + (agingTab_ === 'suppliers' ? 'success' : 'secondary');
  }
  renderAgingResult_();
}

async function loadAgingReport_() {
  const el = document.getElementById('agingResult');
  const asOfEl = document.getElementById('agingAsOf');
  if (el) el.innerHTML = renderSkeleton_();
  try {
    const d = await api.agingReport({ asOf: asOfEl ? (asOfEl.value || null) : null });
    agingLastResult_ = d;
    renderAgingResult_();
  } catch (err) {
    agingLastResult_ = null;
    if (el) el.innerHTML = '<div class="card" style="background:var(--surface-2);"><div class="hint" style="color:var(--danger); font-weight:800;">' +
      escapeHtml_(String((err && err.message) || err)) + '</div></div>';
  }
}

function agingBuckets_() {
  return [['not_due', 'غير مستحق'], ['d1_30', '1-30 يوم'], ['d31_60', '31-60 يوم'], ['d61_90', '61-90 يوم'], ['over_90', 'أكثر من 90']];
}

function renderAgingResult_() {
  const el = document.getElementById('agingResult');
  if (!el) return;
  const d = agingLastResult_;
  if (!d) { el.innerHTML = emptyRow_('📊', 'اضغط «تحديث» لعرض التقرير'); return; }
  const cur = (state.settings && state.settings.currency) || 'جنيه';
  const isCust = agingTab_ !== 'suppliers';
  const rows = (isCust ? d.customers : d.suppliers) || [];
  const tot = (isCust ? d.customers_totals : d.suppliers_totals) || {};
  const custTot = d.customers_totals || {};
  const suppTot = d.suppliers_totals || {};
  const buckets = agingBuckets_();

  const head = '<div class="card" style="background:var(--surface-2);">' +
      '<div class="card-row" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center;">' +
        '<b style="font-size:14px;">' + (isCust ? 'أرصدة العملاء' : 'أرصدة الموردين') + '</b>' +
        '<span class="hint">حتى ' + formatDate_(d.as_of) + ' · مدة السماح ' + fmtNum_(d.terms_days) + ' يوم</span>' +
      '</div>' +
      '<div class="grid grid-4" style="margin-top:12px;">' +
        stmtStat_('إجمالي ' + (isCust ? 'المستحق على العملاء' : 'المستحق للموردين'), formatMoney_(tot.total || 0, cur), '') +
        stmtStat_('غير مستحق', formatMoney_(tot.not_due || 0, cur), '') +
        stmtStat_('متأخر 1-30 يوم', formatMoney_(tot.d1_30 || 0, cur), '') +
        stmtStat_('متأخر أكثر من 90', formatMoney_(tot.over_90 || 0, cur), 'money-negative') +
      '</div></div>';

  const grand = '<div class="card" style="margin-top:14px;">' +
      '<div class="card-heading">🧮 الإجمالي العام</div>' +
      '<div class="grid grid-3" style="margin-top:10px;">' +
        stmtStat_('إجمالي العملاء', formatMoney_(custTot.total || 0, cur), '') +
        stmtStat_('إجمالي الموردين', formatMoney_(suppTot.total || 0, cur), '') +
        stmtStat_('الصافي (لينا − علينا)', formatMoney_((Number(custTot.total || 0) - Number(suppTot.total || 0)), cur), '') +
      '</div></div>';

  if (rows.length === 0) {
    el.innerHTML = head + '<div class="card" style="margin-top:14px;">' +
      emptyRow_('✅', isCust ? 'مفيش أي مبالغ مستحقة على العملاء' : 'مفيش أي مبالغ مستحقة للموردين') + '</div>' + grand;
    return;
  }

  const rowsHtml = rows.map(function (r) {
    return '<tr>' +
      '<td><b>' + escapeHtml_(r.party || '—') + '</b>' + (r.phone ? '<div class="hint" style="font-size:11px;">' + escapeHtml_(r.phone) + '</div>' : '') + '</td>' +
      '<td class="num">' + fmtNum_(r.docs || 0) + '</td>' +
      '<td class="num"><b>' + formatMoney_(r.total || 0, cur) + '</b></td>' +
      buckets.map(function (b) {
        return '<td class="num">' + (Number(r[b[0]] || 0) ? formatMoney_(r[b[0]], cur) : '—') + '</td>';
      }).join('') +
      '</tr>';
  }).join('');

  const cardsHtml = rows.map(function (r) {
    return '<div class="aging-mcard">' +
      '<div class="m-row"><b>' + escapeHtml_(r.party || '—') + '</b><b>' + formatMoney_(r.total || 0, cur) + '</b></div>' +
      '<div class="hint">' + fmtNum_(r.docs || 0) + ' مستند' + (r.phone ? ' · ' + escapeHtml_(r.phone) : '') + '</div>' +
      '<div class="m-buckets">' +
        buckets.map(function (b) {
          return '<div><span class="hint">' + b[1] + '</span><div><b>' + (Number(r[b[0]] || 0) ? formatMoney_(r[b[0]], cur) : '—') + '</b></div></div>';
        }).join('') +
      '</div></div>';
  }).join('');

  el.innerHTML = head +
    '<div class="aging-table" style="margin-top:14px;"><div class="table-wrap"><table><thead><tr>' +
      '<th>' + (isCust ? 'العميل' : 'المورد') + '</th><th class="num">مستندات</th><th class="num">الإجمالي</th>' +
      buckets.map(function (b) { return '<th class="num">' + b[1] + '</th>'; }).join('') +
    '</tr></thead><tbody>' + rowsHtml + '</tbody><tfoot><tr>' +
      '<td>الإجمالي · ' + fmtNum_(rows.length) + ' ' + (isCust ? 'عميل' : 'مورد') + '</td>' +
      '<td class="num"></td>' +
      '<td class="num">' + formatMoney_(tot.total || 0, cur) + '</td>' +
      buckets.map(function (b) { return '<td class="num">' + formatMoney_(tot[b[0]] || 0, cur) + '</td>'; }).join('') +
    '</tr></tfoot></table></div></div>' +
    '<div class="aging-cards" style="margin-top:14px;">' + cardsHtml +
      '<div class="aging-mcard" style="background:var(--surface);"><div class="m-row"><b>الإجمالي</b><b>' + formatMoney_(tot.total || 0, cur) + '</b></div></div>' +
    '</div>' + grand;
}

// ------------------------------------------------------------
// 3) إلغاء مستند (فاتورة أو بيعة)
// ------------------------------------------------------------
function openVoidDocModal_(docType, docId, docNumber, summaryHtml) {
  voidDocCache_ = { docType: docType, docId: docId, docNumber: docNumber };
  const typeLabel = docType === 'invoice' ? 'فاتورة عميل' : (docType === 'sale' ? 'بيعة' : 'أمر شراء');
  const body =
    '<div class="hint">اللي هيحصل لما تلغي ' + typeLabel + ' رقم <b>' + escapeHtml_(docNumber || '') + '</b>:</div>' +
    '<div class="card" style="margin-top:10px; background:var(--surface-2); padding:12px; font-size:13px; line-height:1.9;">' +
      '<div>• قيد عكسي في القيود المزدوجة (كل سطر بالعكس) — الأرصدة ترجع زي ما كانت قبل المستند</div>' +
      '<div>• المخزون يرجع زي ما كان: الكميات اللي خرجت بترجع، واللي دخلت بتتصرف</div>' +
      '<div>• المستند نفسه بيتعلّم <b>ملغي</b> — مش بيتحذف، ورقمه بيفضل في السجلات</div>' +
      '<div style="color:var(--danger); font-weight:900;">• الخطوة دي مش ممكن الرجوع فيها</div>' +
    '</div>' +
    (summaryHtml ? '<div class="card" style="margin-top:10px; background:var(--surface-2); padding:12px; font-size:13px;">' + summaryHtml + '</div>' : '') +
    '<div class="field" style="margin-top:12px;"><label>سبب الإلغاء <span class="req">*</span></label>' +
      '<textarea id="voidReason" rows="3" placeholder="مثال: اتعملت بالغلط / العميل رجع الأوردر"></textarea></div>' +
    '<div id="voidErr" style="display:none; color:var(--danger); font-weight:800; font-size:13px; margin-top:4px;"></div>' +
    '<div class="hint">لو المستند عليه دفعات، أو الفترة المحاسبية مقفولة، أو المستند ملغي بالفعل — السيرفر هيرفض، وهيظهرلك سبب الرفض هنا بالظبط.</div>';
  openModal('⛔ إلغاء مستند', typeLabel + ' رقم ' + (docNumber || ''), body,
    '<button class="btn secondary" onclick="closeModal()">رجوع</button>' +
    '<button class="btn danger" id="voidConfirmBtn" onclick="submitVoidDoc_()">تأكيد الإلغاء</button>', true);
}

async function submitVoidDoc_() {
  const c = voidDocCache_;
  if (!c) return;
  const reasonEl = document.getElementById('voidReason');
  const errEl = document.getElementById('voidErr');
  const btn = document.getElementById('voidConfirmBtn');
  const reason = (reasonEl && reasonEl.value ? reasonEl.value : '').trim();
  if (!reason) {
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'سبب الإلغاء مطلوب.'; }
    showToast_('سبب الإلغاء مطلوب', 'error');
    return;
  }
  if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
  if (btn) { btn.disabled = true; btn.textContent = 'جاري الإلغاء...'; }
  try {
    const res = await api.voidDocument({ docType: c.docType, docId: c.docId, reason: reason });
    closeModal();
    showToast_('تم إلغاء المستند ' + (res.doc_number || c.docNumber) + ' ✅ قيود عكسية: ' + fmtNum_(res.reversal_entries || 0) + ' · أصناف اتعدل مخزونها: ' + fmtNum_(res.stock_reversed || 0), 'success');
    if (c.docType === 'invoice') { if (typeof loadInvoices_ === 'function') loadInvoices_(); }
    else if (c.docType === 'sale') { if (typeof loadSalesHistory_ === 'function') loadSalesHistory_(); }
  } catch (err) {
    const msg = String((err && err.message) || err);
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'السيرفر رفض الإلغاء: ' + msg; }
    if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الإلغاء'; }
  }
}


// ============================================================
// وحدات القياس على شاشة الأصناف (uom) — 029
//  • الوحدة الأساسية والوحدة التانية والمعامل بتتحدد من فورم الصنف
//  • الحفظ بيتم عبر rpc_set_variant_uom بعد ما الصنف نفسه يتحفظ
//  • من غير اختيار وحدة، السلوك زي ما هو بالحرف (مفيش أي تغيير)
// ============================================================
(function () {
  if (window.__uomPatch) return;
  window.__uomPatch = true;

  var unitsCache = null;

  async function loadUnits_() {
    if (unitsCache) return unitsCache;
    try { unitsCache = await api.unitsList(); } catch (e) { unitsCache = []; }
    return unitsCache;
  }

  function unitOptionsHtml_(selected) {
    var list = unitsCache || [];
    var out = '<option value="">— بدون —</option>';
    list.forEach(function (u) {
      var name = u.name || u.code || '';
      out += '<option value="' + escapeHtml_(name) + '"' + (name === selected ? ' selected' : '') + '>' + escapeHtml_(name) + '</option>';
    });
    return out;
  }

  function uomBlockHtml_(prefix, base, alt, factor) {
    return '<div style="margin-top:16px;font-weight:700;font-size:15px;">الوحدات</div>' +
      '<div class="form-grid">' +
        '<div class="field"><label>الوحدة الأساسية</label><select id="' + prefix + 'Base">' + unitOptionsHtml_(base || '') + '</select></div>' +
        '<div class="field"><label>الوحدة التانية (اختياري)</label><select id="' + prefix + 'Alt">' + unitOptionsHtml_(alt || '') + '</select></div>' +
        '<div class="field"><label>المعامل</label><input type="number" step="any" min="0" id="' + prefix + 'Factor" value="' + (factor === null || factor === undefined ? '' : factor) + '" placeholder="مثال: 12"><span class="hint">الوحدة التانية = كام من الوحدة الأساسية</span></div>' +
      '</div>';
  }

  function readUom_(prefix) {
    var b = document.getElementById(prefix + 'Base');
    var a = document.getElementById(prefix + 'Alt');
    var f = document.getElementById(prefix + 'Factor');
    return {
      base: b ? b.value : '',
      alt: a ? a.value : '',
      factor: f ? f.value : ''
    };
  }

  async function applyUom_(codes, uom) {
    if (!uom || !codes || !codes.length) return;
    var base = (uom.base || '').trim();
    if (!base) return;                       // مفيش وحدة أساسية = مفيش تغيير
    var alt = (uom.alt || '').trim();
    var raw = (uom.factor === null || uom.factor === undefined) ? '' : String(uom.factor).trim();
    var factor = null;
    if (alt) {
      if (raw === '') {
        if (window.showToast_) showToast_('اكتب المعامل: الوحدة التانية = كام من الوحدة الأساسية', 'error');
        return;
      }
      factor = Number(raw);
      if (!isFinite(factor) || factor <= 0) {
        if (window.showToast_) showToast_('المعامل لازم يكون رقم أكبر من صفر', 'error');
        return;
      }
    }
    for (var i = 0; i < codes.length; i++) {
      try {
        await api.setVariantUom({ username: state.user.username }, {
          variantCode: codes[i], baseUnit: base, altUnit: alt, altFactor: alt ? factor : null
        });
      } catch (e) {
        if (window.showToast_) showToast_('الصنف اتحفظ، لكن الوحدة مش اتحفظت: ' + (e.message || e), 'error');
      }
    }
  }

  // ---- إضافة منتج جديد: نحقن بلوك الوحدات في المودال بعد ما يترسم
  var origAddModal = window.openAddProductModal_;
  if (typeof origAddModal === 'function') {
    window.openAddProductModal_ = async function () {
      await origAddModal.apply(this, arguments);
      await loadUnits_();
      var body = document.getElementById('modalBody');
      if (!body || document.getElementById('uomAddBase')) return;
      body.insertAdjacentHTML('beforeend', uomBlockHtml_('uomAdd', 'قطعة', '', ''));
      if (window.enhanceSelects_) enhanceSelects_(body);
    };
  }

  // ---- حفظ المنتج: نمسك أكواد المتغيرات من رد السيرفر، وبعدها نظبط الوحدة
  var origSubmit = window.submitProduct_;
  if (typeof origSubmit === 'function') {
    window.submitProduct_ = async function () {
      var uom = readUom_('uomAdd');
      var captured = null;
      var origAddP = api.addProductWithVariants;
      api.addProductWithVariants = async function (s, p) {
        var r = await origAddP.call(api, s, p);
        captured = r;
        return r;
      };
      try {
        await origSubmit.apply(this, arguments);
      } finally {
        api.addProductWithVariants = origAddP;
      }
      if (!captured) return;
      await applyUom_(captured.variantCodes || [], uom);
      try { await loadInventoryBaseData_(); setContent_(buildInventoryMainHtml_()); } catch (e) {}
    };
  }

  // ---- تعديل منتج: نحقن البلوك بنفس الوحدات المحفوظة، ونحفظها بعد التعديل
  var origEditModal = window.openEditProductModal_;
  if (typeof origEditModal === 'function') {
    window.openEditProductModal_ = async function (code) {
      origEditModal.apply(this, arguments);
      await loadUnits_();
      var body = document.getElementById('modalBody');
      if (!body || document.getElementById('uomEditBase')) return;
      var row = null;
      try {
        var rows = (invSrv && invSrv.data && invSrv.data.rows) || [];
        row = rows.filter(function (r) { return r && r.variant_code === code; })[0] || null;
      } catch (e) {}
      body.insertAdjacentHTML('beforeend', uomBlockHtml_('uomEdit',
        row ? (row.uom || '') : '', row ? (row.alt_uom || '') : '', row ? (row.alt_factor || '') : ''));
      if (window.enhanceSelects_) enhanceSelects_(body);
    };
  }

  var origEditSave = window.submitEditProductFull_;
  if (typeof origEditSave === 'function') {
    window.submitEditProductFull_ = async function (code) {
      var uom = readUom_('uomEdit');
      await origEditSave.apply(this, arguments);
      var p = (invProductsCache || {})[code];
      var codes = (p && p.variants ? p.variants : []).map(function (v) { return v.code; });
      await applyUom_(codes, uom);
    };
  }
})();

// ============================================================
// قوايم الأسعار + سعر سطر البيع (price lists) — 030
//  • شاشة قوايم الأسعار: عرض/إضافة/تعيين افتراضية/تعديل أسعار الأصناف
//  • سطر البيع: وحدة + سعر أوتوماتيك من قايمة العميل + تعديل يدوي + مصدر السعر
//  • مفيش أي تعديل على app.js — كله wrappers من هنا
// ============================================================
(function () {
  if (window.__pricePatch) return;
  window.__pricePatch = true;

  function rpc_(name, params) { return supabaseClient.rpc(name, params); }
  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v) : String(v == null ? '' : v); }
  function num_(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function toast_(m, t) { if (typeof showToast_ === 'function') showToast_(m, t || 'success'); }
  function errToast_(e) { if (typeof showErrorToast_ === 'function') showErrorToast_(e); else toast_(String((e && e.message) || e), 'error'); }
  function cart_() { try { return salesCart; } catch (e) { return null; } }

  // ---------- خريطة وحدات الأصناف ----------
  var uomMap = null;
  async function loadUomMap_() {
    if (uomMap) return uomMap;
    uomMap = {};
    try {
      var rows = await api.getItemsList({});
      rows = (rows && rows.rows) ? rows.rows : (rows || []);
      rows.forEach(function (r) {
        uomMap[r.variant_code] = { uom: r.uom || '', alt: r.alt_uom || '', factor: r.alt_factor || null };
      });
    } catch (e) { uomMap = {}; }
    return uomMap;
  }

  // ============================================================
  // ١) شاشة قوايم الأسعار — جدول بفلاتر وأعمدة ترتيب وترقيم
  // ============================================================
  var pl = {
    lists: [], listId: null, items: [], total: 0, search: '', listName: '',
    edits: {},                       // تعديلات أسعار لسه متحفظتش: variantCode -> نص القيمة
    page: 1, size: 25,
    sort: { key: 'productName', dir: 1 },
    lq: '', lsort: { key: 'name', dir: 1 }
  };

  function badge_(t, cls) {
    return '<span class="qty-tag" style="background:' + (cls || '#334155') + ';color:#fff;padding:2px 8px;border-radius:10px;font-size:12px;">' + esc_(t) + '</span>';
  }

  // ---------- أدوات الجدول ----------
  function cmp_(x, y) {
    var nx = Number(x), ny = Number(y);
    var bothNum = x !== null && x !== undefined && x !== '' && y !== null && y !== undefined && y !== '' && isFinite(nx) && isFinite(ny);
    if (bothNum) return nx - ny;
    return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), 'ar');
  }
  function sortRows_(rows, key, dir) {
    return rows.slice().sort(function (a, b) {
      var r = cmp_(a[key], b[key]);
      if (r === 0) r = cmp_(a.variantCode || a.code || a.name, b.variantCode || b.code || b.name);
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

  function listsBoxHtml_() {
    var q = (pl.lq || '').trim().toLowerCase();
    var rows = pl.lists.filter(function (l) {
      if (!q) return true;
      return String(l.name || '').toLowerCase().indexOf(q) > -1 || String(l.code || '').toLowerCase().indexOf(q) > -1;
    });
    rows = sortRows_(rows, pl.lsort.key, pl.lsort.dir);
    var h = '<div class="table-wrap"><table><thead><tr>' +
      th_('القايمة', 'name', pl.lsort, 'plListSort_') +
      th_('الكود', 'code', pl.lsort, 'plListSort_') +
      th_('الأصناف', 'itemsCount', pl.lsort, 'plListSort_') +
      th_('العملاء', 'customersCount', pl.lsort, 'plListSort_') +
      '<th>الحالة</th><th>إجراءات</th></tr></thead><tbody>';
    if (!rows.length) {
      h += '<tr><td colspan="6" style="text-align:center;opacity:.65;padding:20px;">' +
        (pl.lists.length ? 'مفيش قايمة مطابقة للفلتر' : 'لسه مفيش قوايم أسعار — اضغط «قايمة جديدة»') +
        '</td></tr>';
    }
    rows.forEach(function (l) {
      var sel = (pl.listId === l.id);
      h += '<tr' + (sel ? ' style="background:rgba(34,197,94,.10);"' : '') + '>' +
        '<td><b>' + esc_(l.name) + '</b>' + (l.isDefault ? ' ' + badge_('افتراضية', '#16a34a') : '') + '</td>' +
        '<td style="font-size:12px;opacity:.75;">' + esc_(l.code || '—') + '</td>' +
        '<td class="num">' + (l.itemsCount || 0) + '</td>' +
        '<td class="num">' + (l.customersCount || 0) + '</td>' +
        '<td>' + (l.isActive === false ? badge_('موقوفة', '#b91c1c') : badge_('نشطة', '#0f766e')) + '</td>' +
        '<td style="white-space:nowrap;">' +
          '<button class="btn secondary" style="padding:4px 10px;font-size:12px;" onclick="plSelectList_(\'' + l.id + '\')">أسعار الأصناف</button> ' +
          (l.isDefault ? '' : '<button class="btn secondary" style="padding:4px 10px;font-size:12px;" onclick="plSetDefault_(\'' + l.id + '\')">تعيين افتراضية</button> ') +
          '<button class="btn secondary" style="padding:4px 10px;font-size:12px;" onclick="plToggleActive_(\'' + l.id + '\',' + (l.isActive === false ? 'true' : 'false') + ')">' + (l.isActive === false ? 'تنشيط' : 'إيقاف') + '</button>' +
        '</td></tr>';
    });
    return h + '</tbody></table></div>';
  }

  function itemsBoxHtml_() {
    var head = '<div class="table-wrap"><table><thead><tr>' +
      th_('الصنف', 'productName', pl.sort, 'plSort_') +
      th_('الكود', 'variantCode', pl.sort, 'plSort_') +
      th_('الوحدة', 'uom', pl.sort, 'plSort_') +
      th_('سعر الصنف', 'itemPrice', pl.sort, 'plSort_') +
      '<th>سعر القايمة</th>' +
      th_('السعر الفعلي', 'effectivePrice', pl.sort, 'plSort_') +
      '<th>المصدر</th></tr></thead><tbody>';
    if (!pl.listId) {
      return head + '<tr><td colspan="7" style="text-align:center;opacity:.65;padding:20px;">اختار قايمة من الجدول فوق عشان تعدّل أسعار أصنافها</td></tr></tbody></table></div>';
    }
    var rows = sortRows_(pl.items, pl.sort.key, pl.sort.dir);
    var pages = Math.max(1, Math.ceil(rows.length / pl.size));
    if (pl.page > pages) pl.page = pages;
    var start = (pl.page - 1) * pl.size;
    var pageRows = rows.slice(start, start + pl.size);
    var h = head;
    if (!pageRows.length) {
      h += '<tr><td colspan="7" style="text-align:center;opacity:.65;padding:20px;">' +
        (pl.search ? ('مفيش صنف مطابق لـ«' + esc_(pl.search) + '»') : 'مفيش أصناف في القايمة دي') +
        '</td></tr>';
    }
    pageRows.forEach(function (it) {
      var code = it.variantCode;
      var has = Object.prototype.hasOwnProperty.call(pl.edits, code);
      var val = has ? pl.edits[code] : ((it.listPrice === null || it.listPrice === undefined) ? '' : it.listPrice);
      h += '<tr>' +
        '<td>' + esc_(it.productName || '') + (it.color ? ' - ' + esc_(it.color) : '') + (it.size ? ' / ' + esc_(it.size) : '') + '</td>' +
        '<td style="font-size:12px;opacity:.75;">' + esc_(code) + '</td>' +
        '<td style="font-size:12px;">' + esc_(it.uom || '') + '</td>' +
        '<td class="num">' + num_(it.itemPrice) + '</td>' +
        '<td><span data-code="' + esc_(code) + '" title="اضغط لتعديل السعر" ' +
          'style="cursor:pointer;display:inline-block;min-width:58px;padding:3px 8px;border-bottom:1px dashed rgba(148,163,184,.6);' +
          (has ? 'color:#22c55e;font-weight:700;' : '') + '" onclick="plEditCell_(this)">' +
          (val === '' ? '<span style="opacity:.45;">—</span>' : esc_(val)) + '</span></td>' +
        '<td><b>' + num_(it.effectivePrice) + '</b></td>' +
        '<td style="font-size:11px;opacity:.7;">' + (it.effectiveSource === 'list' ? 'قايمة' : 'سعر الصنف') + '</td>' +
        '</tr>';
    });
    h += '</tbody></table></div>';
    if (pl.total > pl.items.length) {
      h += '<div class="hint" style="margin-top:6px;">بيتم عرض وترتيب ' + pl.items.length + ' صنف من ' + pl.total + ' — ضيّق البحث لو مش لاقي الصنف.</div>';
    }
    if (!rows.length) return h;
    return h + pagerHtml_(pl.page, pages, rows.length, 'plPage_', 'plSize_', pl.size);
  }

  function dirtyCount_() { return Object.keys(pl.edits).length; }

  async function loadItems_() {
    pl.items = []; pl.total = 0;
    if (!pl.listId) return;
    try {
      var r = await rpc_('rpc_price_list_items', { p_list_id: pl.listId, p_search: pl.search || null, p_page: 1, p_size: 200 });
      if (!r.error && r.data) {
        pl.items = r.data.items || [];
        pl.total = r.data.total || 0;
        pl.listName = (r.data.list && r.data.list.name) || '';
      }
    } catch (e) {}
  }

  function paint_() {
    var w = document.getElementById('plWrap');
    if (!w) return;
    w.innerHTML =
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">' +
        '<input type="text" id="plListFilter" placeholder="فلتر القوايم بالاسم أو الكود..." value="' + esc_(pl.lq) + '" oninput="plListFilter_(this.value)" style="max-width:240px;padding:8px;">' +
        '<button class="btn secondary" onclick="renderPriceListsPage()">🔄 تحديث</button>' +
        '<span style="font-size:12px;opacity:.7;">' + pl.lists.length + ' قايمة</span>' +
        '<button class="btn success" style="margin-inline-start:auto;" onclick="plNewList_()">➕ قايمة جديدة</button>' +
      '</div>' +
      '<div id="plListsBox">' + listsBoxHtml_() + '</div>' +
      '<div class="card-heading" style="margin-top:18px;">أسعار أصناف: ' + esc_(pl.listName || '—') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0;">' +
        '<input type="text" id="plSearch" placeholder="ابحث بالاسم أو الكود..." value="' + esc_(pl.search) + '" onchange="plSearch_(this.value)" style="max-width:240px;padding:8px;">' +
        '<span id="plDirty" style="font-size:12px;opacity:.7;">' + (dirtyCount_() ? ('فيه ' + dirtyCount_() + ' تعديل لسه متحفظش') : '') + '</span>' +
        '<button class="btn success" style="margin-inline-start:auto;" onclick="plSaveItems_()">💾 حفظ الأسعار المعدّلة</button>' +
      '</div>' +
      '<div id="plItemsBox">' + itemsBoxHtml_() + '</div>';
  }

  function refreshLists_() {
    var b = document.getElementById('plListsBox');
    if (b) b.innerHTML = listsBoxHtml_();
  }
  function refreshItems_() {
    var b = document.getElementById('plItemsBox');
    if (b) b.innerHTML = itemsBoxHtml_();
    var d = document.getElementById('plDirty');
    if (d) d.textContent = dirtyCount_() ? ('فيه ' + dirtyCount_() + ' تعديل لسه متحفظش') : '';
  }

  async function renderPriceListsPage() {
    setContent_('<div class="card"><div class="card-heading">🏷️ قوايم الأسعار</div><div id="plWrap">جاري التحميل...</div></div>');
    try {
      var r = await rpc_('rpc_price_lists_list');
      pl.lists = (r.error ? [] : (r.data || []));
    } catch (e) { pl.lists = []; }
    if (!pl.listId && pl.lists.length) {
      pl.listId = (pl.lists.filter(function (l) { return l.isDefault; })[0] || pl.lists[0]).id;
    }
    await loadItems_();
    paint_();
  }

  window.renderPriceListsPage = renderPriceListsPage;
  window.plSelectList_ = async function (id) { pl.listId = id; pl.page = 1; pl.search = ''; pl.edits = {}; await loadItems_(); paint_(); };
  window.plSearch_ = async function (v) { pl.search = v || ''; pl.page = 1; await loadItems_(); refreshItems_(); };
  window.plSort_ = function (key) {
    if (pl.sort.key === key) pl.sort.dir = -pl.sort.dir; else { pl.sort.key = key; pl.sort.dir = 1; }
    pl.page = 1; refreshItems_();
  };
  window.plPage_ = function (d) { pl.page = Math.max(1, pl.page + d); refreshItems_(); };
  window.plSize_ = function (v) { pl.size = Number(v) || 25; pl.page = 1; refreshItems_(); };
  window.plListSort_ = function (key) {
    if (pl.lsort.key === key) pl.lsort.dir = -pl.lsort.dir; else { pl.lsort.key = key; pl.lsort.dir = 1; }
    refreshLists_();
  };
  window.plListFilter_ = function (v) { pl.lq = v || ''; refreshLists_(); };
  window.plEditCell_ = function (el) {
    var code = el.getAttribute('data-code');
    var cur = Object.prototype.hasOwnProperty.call(pl.edits, code) ? pl.edits[code] : el.textContent.trim();
    if (cur === '\u2014') cur = '';
    var inp = document.createElement('input');
    inp.type = 'number';
    inp.step = 'any';
    inp.min = '0';
    inp.value = cur;
    inp.setAttribute('data-pl-code', code);
    inp.style.cssText = 'width:100px;padding:4px;';
    inp.oninput = function () {
      pl.edits[code] = inp.value;
      var d = document.getElementById('plDirty');
      if (d) d.textContent = 'فيه ' + dirtyCount_() + ' تعديل لسه متحفظش';
    };
    inp.onblur = function () { refreshItems_(); };
    inp.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); inp.blur(); } };
    el.replaceWith(inp);
    inp.focus();
    inp.select();
  };
  window.plEdit_ = function (inp) {
    pl.edits[inp.getAttribute('data-pl-code')] = inp.value;
    inp.setAttribute('data-dirty', '1');
    var d = document.getElementById('plDirty');
    if (d) d.textContent = 'فيه ' + dirtyCount_() + ' تعديل لسه متحفظش';
  };
  window.plMarkDirty_ = function (inp) { window.plEdit_(inp); };
  window.plSetDefault_ = async function (id) {
    try {
      var r = await rpc_('rpc_set_default_price_list', { p_id: id });
      if (r.error) throw r.error;
      toast_('اتعينت كقايمة افتراضية');
      await renderPriceListsPage();
    } catch (e) { errToast_(e); }
  };
  window.plToggleActive_ = async function (id, active) {
    try {
      var r = await rpc_('rpc_update_price_list', { p_id: id, p_is_active: !!active });
      if (r.error) throw r.error;
      toast_(active ? 'اتنشطت' : 'اتوقفت');
      await renderPriceListsPage();
    } catch (e) { errToast_(e); }
  };
  window.plNewList_ = function () {
    var body = '<div class="field"><label>اسم القايمة</label><input type="text" id="plNewName" placeholder="مثال: جملة"></div>' +
      '<div class="field"><label>كود (اختياري)</label><input type="text" id="plNewCode" placeholder="wholesale"></div>' +
      '<div class="field"><label style="display:flex;gap:8px;align-items:center;"><input type="checkbox" id="plNewDefault" style="width:auto;"> خليها الافتراضية</label></div>';
    openModal('قايمة أسعار جديدة', 'أسعار الأصناف بتتحدد بعد الإنشاء من نفس الشاشة', body,
      '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn success" onclick="plCreateList_()">إنشاء</button>');
  };
  window.plCreateList_ = async function () {
    var name = (document.getElementById('plNewName').value || '').trim();
    var code = (document.getElementById('plNewCode').value || '').trim();
    var isDef = !!document.getElementById('plNewDefault').checked;
    if (!name) { toast_('اكتب اسم القايمة', 'error'); return; }
    try {
      var r = await rpc_('rpc_add_price_list', { p_name: name, p_code: code || null, p_is_default: isDef });
      if (r.error) throw r.error;
      if (typeof closeModal === 'function') closeModal();
      toast_('اتعملت القايمة');
      if (r.data && r.data.id) pl.listId = r.data.id;
      await renderPriceListsPage();
    } catch (e) { errToast_(e); }
  };
  window.plSaveItems_ = async function () {
    var codes = Object.keys(pl.edits);
    if (!codes.length) { toast_('مفيش تعديلات'); return; }
    var items = [];
    for (var i = 0; i < codes.length; i++) {
      var v = String(pl.edits[codes[i]] == null ? '' : pl.edits[codes[i]]).trim();
      if (v === '') continue;
      var n = Number(v);
      if (!isFinite(n) || n < 0) { toast_('سعر غير صالح للصنف ' + codes[i], 'error'); return; }
      items.push({ variant_code: codes[i], price: n });
    }
    if (!items.length) { toast_('مفيش أسعار صالحة للحفظ'); return; }
    try {
      var r = await rpc_('rpc_bulk_set_price_list_items', { p_list_id: pl.listId, p_items: items });
      if (r.error) throw r.error;
      toast_('اتحفظ ' + items.length + ' سعر');
      pl.edits = {};
      await loadItems_();
      refreshItems_();
    } catch (e) { errToast_(e); }
  };

  // ---------- إدخال الشاشة في القائمة الجانبية ----------
  function injectNav_() {
    try {
      if (typeof NAV_GROUPS === 'undefined') return;
      for (var i = 0; i < NAV_GROUPS.length; i++) {
        var g = NAV_GROUPS[i];
        if (!g || g.label !== 'العمليات' || !g.items) continue;
        if (g.items.some(function (it) { return it.key === 'priceLists'; })) return;
        var at = -1;
        for (var j = 0; j < g.items.length; j++) { if (g.items[j].key === 'sales') { at = j; break; } }
        var item = { key: 'priceLists', label: 'قوايم الأسعار', icon: '🏷️', module: 'Sales' };
        if (at >= 0) g.items.splice(at + 1, 0, item); else g.items.push(item);
        try { PAGE_META.priceLists = ['قوايم الأسعار', 'أسعار البيع لكل قايمة، والافتراضية للعملاء اللي مش ليهم قايمة']; } catch (e0) {}
        if (typeof renderSidebar === 'function') renderSidebar();
        return;
      }
    } catch (e) {}
  }
  var origNavigate = window.navigate;
  if (typeof origNavigate === 'function') {
    window.navigate = function (key) {
      if (key === 'priceLists') {
        injectNav_();
        try { renderPriceListsPage(); } catch (e) { errToast_(e); }
        return;
      }
      var out = origNavigate.apply(this, arguments);
      setTimeout(injectNav_, 300);
      return out;
    };
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(injectNav_, 500); });
  setTimeout(injectNav_, 1200);

  // ============================================================
  // ٢) سطر البيع
  // ============================================================
  async function resolveLine_(line) {
    if (line.source === 'manual') return;
    var phoneEl = document.getElementById('salesCustomerPhone');
    var phone = phoneEl ? phoneEl.value : '';
    var listSel = document.getElementById('salesPriceListPick');
    var listId = listSel ? (listSel.value || null) : null;
    try {
      var r = await rpc_('rpc_resolve_price', {
        p_variant_code: line.variantCode,
        p_customer_phone: phone || null,
        p_list_id: listId,
        p_uom: line.uom || null
      });
      if (r.error) return;
      var d = r.data || {};
      if (line.source === 'manual') return;
      line.price = num_(d.unitPrice);
      line.source = (d.source === 'list') ? 'list' : 'item';
      line.listName = d.listName || '';
      if (!line.uom && d.uom) line.baseUom = d.uom;
    } catch (e) {}
  }

  var origAdd = window.addToSalesCart_;
  if (typeof origAdd === 'function') {
    window.addToSalesCart_ = async function (variantCode, label, price) {
      origAdd.apply(this, arguments);
      var c = cart_();
      if (!c) return;
      var line = c.filter(function (x) { return x.variantCode === variantCode; })[0];
      if (line) {
        if (!line.__pl) {
          line.__pl = true;
          line.uom = '';
          line.source = 'item';
          line.qty = line.qty || 1;
          await loadUomMap_();
        }
        await resolveLine_(line);
      }
      renderSalesCart_();
    };
  }

  function lineTotal_(i) { return num_(num_(i.price) * (Number(i.qty) || 0)); }

  var origRender = window.renderSalesCart_;
  if (typeof origRender === 'function') {
    window.renderSalesCart_ = function () {
      var el = document.getElementById('salesCartList');
      var c = cart_();
      if (!el || !c) { return origRender.apply(this, arguments); }
      if (!c.length) {
        el.innerHTML = (typeof emptyRow_ === 'function') ? emptyRow_('🛒', 'السلة فاضية') : 'السلة فاضية';
        return;
      }
      var total = 0;
      var html = c.map(function (i, idx) {
        var info = (uomMap || {})[i.variantCode] || {};
        var baseU = info.uom || i.baseUom || '';
        var altU = info.alt || '';
        var src = i.source === 'manual' ? 'يدوي' : (i.source === 'list' ? 'قايمة' : 'سعر الصنف');
        var srcColor = i.source === 'manual' ? '#b45309' : (i.source === 'list' ? '#16a34a' : '#334155');
        total += lineTotal_(i);
        var unitSel = '';
        if (altU) {
          unitSel = '<select onchange="setSalesLineUnit_(' + idx + ',this.value)" style="padding:4px;font-size:12px;max-width:110px;">' +
            '<option value=""' + (i.uom === '' ? ' selected' : '') + '>' + esc_(baseU || 'الوحدة') + '</option>' +
            '<option value="' + esc_(altU) + '"' + (i.uom === altU ? ' selected' : '') + '>' + esc_(altU) + '</option>' +
            '</select>';
        } else {
          unitSel = '<span style="font-size:12px;opacity:.75;">' + esc_(baseU) + '</span>';
        }
        return '<div class="variant-chip" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
          '<span style="flex:1;min-width:110px;">' + esc_(i.label) + '</span>' +
          unitSel +
          '<input type="number" step="any" min="0" value="' + (i.qty || 1) + '" onchange="setSalesLineQty_(' + idx + ',this.value)" style="width:60px;padding:4px;font-size:12px;">' +
          '<input type="number" step="any" min="0" value="' + num_(i.price) + '" onchange="setSalesLinePrice_(' + idx + ',this.value)" style="width:76px;padding:4px;font-size:12px;">' +
          '<span style="min-width:60px;">= ' + lineTotal_(i) + '</span>' +
          badge_(src, srcColor) +
          '<span class="del-x" onclick="removeFromSalesCart_(' + idx + ')">✕</span></div>';
      }).join('');
      html += '<div class="list-item" style="margin-top:10px;"><b>الإجمالي</b><b style="font-size:17px;">' + num_(total) + '</b></div>';
      el.innerHTML = html;
    };
  }

  window.setSalesLineUnit_ = function (idx, unit) {
    var c = cart_();
    if (!c || !c[idx]) return;
    var line = c[idx];
    line.uom = unit || '';
    if (line.source !== 'manual') {
      resolveLine_(line).then(function () { renderSalesCart_(); });
    } else {
      renderSalesCart_();
    }
  };
  window.setSalesLineQty_ = function (idx, v) {
    var c = cart_();
    if (!c || !c[idx]) return;
    var n = Number(v);
    if (!isFinite(n) || n < 0) n = 0;
    c[idx].qty = n;
    renderSalesCart_();
  };
  window.setSalesLinePrice_ = function (idx, v) {
    var c = cart_();
    if (!c || !c[idx]) return;
    var n = Number(v);
    if (!isFinite(n) || n < 0) n = 0;
    c[idx].price = num_(n);
    c[idx].source = 'manual';
    renderSalesCart_();
  };
  window.repriceSalesCart_ = function () {
    var c = cart_();
    if (!c) return;
    c.forEach(function (l) { if (l.source !== 'manual') resolveLine_(l); });
    setTimeout(function () { renderSalesCart_(); }, 700);
  };

  // قايمة سعر العميل في شاشة المبيعات
  var origSalesPage = window.renderSalesPage;
  if (typeof origSalesPage === 'function') {
    window.renderSalesPage = function () {
      var out = origSalesPage.apply(this, arguments);
      setTimeout(async function () {
        var phoneEl = document.getElementById('salesCustomerPhone');
        var box = phoneEl ? phoneEl.closest('.field') : null;
        if (box && !document.getElementById('salesPriceListPick')) {
          var d = document.createElement('div');
          d.className = 'field';
          d.innerHTML = '<label>قايمة سعر العميل</label><select id="salesPriceListPick" onchange="repriceSalesCart_()"><option value="">حسب العميل / الافتراضية</option></select>';
          box.parentNode.insertBefore(d, box.nextSibling);
          try {
            var r = await rpc_('rpc_price_lists_list');
            var lists = (r.error ? [] : (r.data || []));
            var sel = document.getElementById('salesPriceListPick');
            if (sel) {
              lists.forEach(function (l) {
                var o = document.createElement('option');
                o.value = l.id;
                o.textContent = l.name + (l.isDefault ? ' (افتراضية)' : '');
                sel.appendChild(o);
              });
            }
          } catch (e) {}
        }
        var ph = document.getElementById('salesCustomerPhone');
        if (ph && !ph.__plBound) {
          ph.__plBound = true;
          ph.addEventListener('change', function () { repriceSalesCart_(); });
        }
      }, 250);
      return out;
    };
  }

  // تجهيز السطور للإرسال: لو الوحدة تانية بنبعت الوحدة والكمية بيها والسيرفر بيحوّل
  window.__plItemsForSubmit = function (ratio) {
    var c = cart_() || [];
    return c.map(function (i) {
      var info = (uomMap || {})[i.variantCode] || {};
      var factor = Number(info.factor) || 1;
      var qty = Number(i.qty) || 0;
      var price = num_(i.price);
      if (ratio) price = Math.round(price * ratio * 100) / 100;
      if (i.uom && factor > 1) return { variantCode: i.variantCode, qty: qty, price: price, uom: i.uom };
      return { variantCode: i.variantCode, qty: qty, price: price };
    });
  };
})();

// ============================================================
// ٣) تمرير الوحدة للسيرفر مع البيع (كاش + آجل) — 030
// ============================================================
(function () {
  if (window.__plSubmitPatch) return;
  window.__plSubmitPatch = true;

  function cartLines_() { try { return salesCart; } catch (e) { return []; } }

  function injectUom_(items) {
    var c = cartLines_() || [];
    return (items || []).map(function (it) {
      var line = null;
      for (var i = 0; i < c.length; i++) { if (c[i].variantCode === it.variantCode) { line = c[i]; break; } }
      if (line && line.uom) {
        var o = {};
        for (var k in it) { if (Object.prototype.hasOwnProperty.call(it, k)) o[k] = it[k]; }
        o.uom = line.uom;
        return o;
      }
      return it;
    });
  }

  var origRecordSale = api.recordSale;
  if (typeof origRecordSale === 'function') {
    api.recordSale = function (auth, payload) {
      try { if (payload && payload.items) payload.items = injectUom_(payload.items); } catch (e) {}
      return origRecordSale.apply(api, arguments);
    };
  }

  var origAddItems = api.addItemsToInvoice;
  if (typeof origAddItems === 'function') {
    api.addItemsToInvoice = function (auth, invoiceId, items) {
      try { arguments[2] = injectUom_(items); } catch (e) {}
      return origAddItems.apply(api, arguments);
    };
  }
})();

