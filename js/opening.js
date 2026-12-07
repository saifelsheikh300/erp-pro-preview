// ============================================================
// opening.js — شاشة الأرصدة الافتتاحية (035)
//  • تاريخ افتتاحي واحد + أربع خانات (عملاء / موردين / خزنة وبنوك / مخزون)
//  • خانة خامسة صغيرة: رأس المال (حقوق الملكية) — أداة توازن
//  • إجمالي مدين / دائن / الفرق، والحفظ مقفول طول ما الفرق مش صفر
//  • تحذير واضح لو فيه أرصدة قديمة، واختيار الاستبدال
//  • تقرير بعد الحفظ (القيد + إنه متوازن)
//  • مفيش أي تعديل على app.js — الشاشة القديمة بتتستبدل بالكامل
// ============================================================
(function () {
  if (window.__openingPatch) return;
  window.__openingPatch = true;

  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v) : String(v == null ? '' : v); }
  function num_(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function money_(v) { if (typeof fmtNum_ === 'function') return fmtNum_(v); return num_(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function toast_(m, t) { if (typeof showToast_ === 'function') showToast_(m, t || 'success'); }
  function errToast_(e) { if (typeof showErrorToast_ === 'function') showErrorToast_(e); else toast_(String((e && e.message) || e), 'error'); }
  function rpc_(n, p) { return supabaseClient.rpc(n, p); }
  function today_() { return new Date().toISOString().slice(0, 10); }
  // التاريخ بيتعرض يوم/شهر/سنة (صيغة مصر) وبيتخزن ISO (سنة-شهر-يوم)
  function isoToDmy_(iso) {
    var p = String(iso || '').slice(0, 10).split('-');
    return (p.length === 3 && p[0]) ? (p[2] + '/' + p[1] + '/' + p[0]) : '';
  }
  function dmyToIso_(txt) {
    var s = String(txt || '').trim().replace(/[.\-\s]/g, '/');
    var m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return '';
    var d = +m[1], mo = +m[2], y = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return '';
    return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  }
  function low_(s) { return String(s == null ? '' : s).toLowerCase(); }

  var op = {
    loaded: false, report: null, canEdit: true, date: '', replaceLegacy: false,
    customers: [], customersTotal: 0,
    suppliers: [], treasury: [], items: [], itemsTotal: 0, equityAccounts: [],
    amounts: {}, supAmounts: {}, treAmounts: {}, stock: {},
    equity: 0, equityAccount: '',
    q: { customers: '', suppliers: '', treasury: '', stock: '' },
    savedReport: null, stockBusy: false, dateInvalid: false, delLegacy: false,
    firstMovement: '', suggestedDate: ''
  };

  // أول حركة مسجلة في النظام (عشان نقترح تاريخ افتتاح قبلها)
  // بناخد أقل تاريخ في كل الجداول اللي السيرفر بيعتبرها «حركة» — من غير فلاتر، عشان الاقتراح يبقى أقدم ومقبول دايمًا
  async function earliestMovement_() {
    var qs = [
      ['journal_headers', 'entry_date'],
      ['stock_ledger_entries', 'posting_date'],
      ['sales', 'sale_date'],
      ['invoices', 'invoice_date'],
      ['purchase_orders', 'order_date'],
      ['supplier_payments', 'paid_at'],
      ['sale_returns', 'entry_date'],
      ['cash_flow', 'flow_date']
    ];
    var res = await Promise.all(qs.map(function (p) {
      return supabaseClient.from(p[0]).select(p[1]).order(p[1], { ascending: true }).limit(1)
        .then(function (r) {
          if (r.error || !r.data || !r.data[0]) return '';
          return String(r.data[0][p[1]] || '').slice(0, 10);
        })
        .catch(function () { return ''; });
    }));
    var dates = res.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }).sort();
    return dates.length ? dates[0] : '';
  }
  function dayBefore_(iso) {
    var d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  // ---------- تحميل ----------
  async function loadAll_() {
    op.loaded = false;
    var res = await Promise.all([
      rpc_('rpc_opening_balances_report'),
      rpc_('rpc_customers_list', { p_search: null, p_page: 1, p_size: 200 }),
      api.getSuppliers(),
      api.listTreasuryAccounts(),
      api.getItemsList({ size: 200 }),
      api.getAccounts()
    ]);
    var rep = res[0] || {};
    if (rep.error) throw rep.error;
    op.report = rep.data || {};

    var cust = (res[1] && res[1].data) || {};
    op.customers = cust.rows || [];
    op.customersTotal = Number(cust.total || op.customers.length);

    op.suppliers = (res[2] && res[2].rows) ? res[2].rows : (res[2] || []);
    op.treasury = res[3] || [];

    var it = res[4] || {};
    op.items = it.rows || [];
    op.itemsTotal = Number(it.total || op.items.length);

    var accs = res[5] || [];
    // حقوق ملكية بس (الخصوم بتتحسب من الموردين) — ونفضّل حساب الرصيد الافتتاحي
    op.equityAccounts = (accs || []).filter(function (a) { return !a.isGroup && a.type === 'حقوق ملكية'; });
    var preferred = op.equityAccounts.filter(function (a) {
      return String(a.code || '').indexOf('EQ') === 0 || String(a.name || '').indexOf('افتتاحي') > -1 || String(a.name || '').indexOf('رأس المال') > -1;
    })[0] || op.equityAccounts[0];
    op.equityAccount = preferred ? preferred.id : '';

    op.canEdit = op.report.canEdit !== false;
    op.firstMovement = await earliestMovement_();
    op.suggestedDate = op.firstMovement ? dayBefore_(op.firstMovement) : today_();
    op.date = String(op.report.openingDate || op.suggestedDate || today_()).slice(0, 10);
    prefillFromReport_();
    op.loaded = true;
  }

  async function searchCustomers_(q) {
    var r = await rpc_('rpc_customers_list', { p_search: q || null, p_page: 1, p_size: 200 });
    if (r.error) throw r.error;
    var d = r.data || {};
    op.customers = d.rows || [];
    op.customersTotal = Number(d.total || op.customers.length);
    paintSection_('customers');
  }

  async function searchStock_(q) {
    if (op.stockBusy) return;
    op.stockBusy = true;
    try {
      var it = await api.getItemsList({ search: q || null, size: 200 });
      op.items = (it && it.rows) || [];
      op.itemsTotal = Number((it && it.total) || op.items.length);
      paintSection_('stock');
      var box = document.getElementById('opq_stock');
      if (box) { box.focus(); try { box.setSelectionRange(box.value.length, box.value.length); } catch (e) {} }
    } catch (e) { errToast_(e); }
    op.stockBusy = false;
  }

  // تعبئة الخانات من الأرصدة المحفوظة (التقرير بيرجع السطور بالاسم مش بالـid)
  function prefillFromReport_() {
    var r = op.report || {};
    if (!r.hasOpening) return;
    function sameName(a, b) { return String(a == null ? '' : a).trim() === String(b == null ? '' : b).trim(); }
    (r.customers || []).forEach(function (l) {
      var c = op.customers.filter(function (x) { return sameName(x.name, l.name); })[0];
      if (c) op.amounts[c.id] = l.amount;
    });
    (r.suppliers || []).forEach(function (l) {
      var s = op.suppliers.filter(function (x) { return sameName(x.name, l.name); })[0];
      if (s) op.supAmounts[s.id] = l.amount;
    });
    (r.treasury || []).forEach(function (l) {
      var t = op.treasury.filter(function (x) { return sameName(x.name, l.name); })[0];
      if (t) op.treAmounts[t.id] = l.amount;
    });
    (r.stock || []).forEach(function (l) {
      var it = op.items.filter(function (x) { return sameName(x.variant_code, l.name) || sameName(x.product_name, l.name); })[0];
      var code = it ? (it.variant_code || it.code) : String(l.name || '');
      if (code) op.stock[code] = { qty: l.qty, cost: l.cost };
    });
    (r.equity || []).forEach(function (l) {
      op.equity = num_(num_(op.equity) + num_(l.amount));
      var a = op.equityAccounts.filter(function (x) { return sameName(x.name, l.name); })[0];
      if (a) op.equityAccount = a.id;
    });
  }

  // ---------- حسابات ----------
  function totals_() {
    var cust = 0, sup = 0, tre = 0, stk = 0;
    Object.keys(op.amounts).forEach(function (k) { cust += num_(op.amounts[k]); });
    Object.keys(op.supAmounts).forEach(function (k) { sup += num_(op.supAmounts[k]); });
    Object.keys(op.treAmounts).forEach(function (k) { tre += num_(op.treAmounts[k]); });
    Object.keys(op.stock).forEach(function (k) { var s = op.stock[k] || {}; stk += num_(s.qty) * num_(s.cost); });
    var assets = num_(cust + tre + stk);
    return {
      customers: num_(cust), suppliers: num_(sup), treasury: num_(tre), stock: num_(stk),
      assets: assets, liabilities: num_(sup), equity: num_(op.equity), difference: num_(assets - num_(sup) - num_(op.equity))
    };
  }
  function hasAny_(t) { return !!(t.customers || t.suppliers || t.treasury || t.stock || t.equity); }

  // ---------- HTML ----------
  function card_(title, subtitle, body, id) {
    return '<div class="card" style="margin-top:14px;"' + (id ? ' id="' + id + '"' : '') + '>' +
      '<div class="card-heading">' + title + '</div>' +
      (subtitle ? '<div class="card-desc" style="margin-bottom:8px;">' + subtitle + '</div>' : '') + body + '</div>';
  }

  function searchBox_(key, placeholder) {
    return '<div style="margin-bottom:8px;"><input type="text" id="opq_' + key + '" placeholder="' + placeholder + '" ' +
      'value="' + esc_(op.q[key]) + '" oninput="opFilter_(\'' + key + '\', this.value)" style="max-width:280px;padding:8px;"></div>';
  }

  // rows: [{s: 'نص البحث', html: '<tr>...</tr>'}]
  function tableHtml_(heads, rows, emptyMsg, cols) {
    var h = '<div class="table-wrap"><table><thead><tr>' + heads + '</tr></thead><tbody>';
    if (!rows.length) {
      h += '<tr class="op-empty"><td colspan="' + cols + '" style="text-align:center;opacity:.65;padding:18px;">' + emptyMsg + '</td></tr>';
    } else {
      rows.forEach(function (r) { h += r.html.replace('<tr>', '<tr data-s="' + esc_(r.s) + '">'); });
    }
    return h + '</tbody></table></div>';
  }

  function customersRows_() {
    return op.customers.map(function (c) {
      var v = op.amounts[c.id] == null ? '' : op.amounts[c.id];
      return {
        s: low_((c.name || '') + ' ' + (c.phone || '')),
        html: '<tr><td><b>' + esc_(c.name || '(بدون اسم)') + '</b></td>' +
          '<td style="font-size:12px;opacity:.75;">' + esc_(c.phone || '') + '</td>' +
          '<td class="num">' + money_(c.balance) + '</td>' +
          '<td><input type="number" step="any" min="0" data-op-cust="' + esc_(c.id) + '" value="' + esc_(v) + '" ' +
          'oninput="opSet_(\'amounts\', this)" style="width:130px;padding:6px;" placeholder="0"></td></tr>'
      };
    });
  }

  function suppliersRows_() {
    return op.suppliers.map(function (s) {
      var v = op.supAmounts[s.id] == null ? '' : op.supAmounts[s.id];
      return {
        s: low_((s.name || '') + ' ' + (s.contact || '')),
        html: '<tr><td><b>' + esc_(s.name || '') + '</b></td>' +
          '<td style="font-size:12px;opacity:.75;">' + esc_(s.contact || '') + '</td>' +
          '<td><input type="number" step="any" min="0" data-op-sup="' + esc_(s.id) + '" value="' + esc_(v) + '" ' +
          'oninput="opSet_(\'supAmounts\', this)" style="width:130px;padding:6px;" placeholder="0"></td></tr>'
      };
    });
  }

  function treasuryRows_() {
    return op.treasury.map(function (t) {
      var v = op.treAmounts[t.id] == null ? '' : op.treAmounts[t.id];
      var cur = (t.currentBalance != null ? t.currentBalance : t.current_balance);
      return {
        s: low_(t.name || ''),
        html: '<tr><td><b>' + esc_(t.name || '') + '</b></td>' +
          '<td style="font-size:12px;opacity:.75;">' + esc_(t.type || '') + '</td>' +
          '<td class="num">' + money_(cur) + '</td>' +
          '<td><input type="number" step="any" min="0" data-op-tre="' + esc_(t.id) + '" value="' + esc_(v) + '" ' +
          'oninput="opSet_(\'treAmounts\', this)" style="width:130px;padding:6px;" placeholder="0"></td></tr>'
      };
    });
  }

  function stockRows_() {
    return op.items.map(function (i) {
      var code = i.variant_code || i.code;
      var s = op.stock[code] || {};
      var defCost = (i.cost != null) ? i.cost : (i.quantity ? num_(i.stock_value) / num_(i.quantity) : '');
      var cost = (s.cost != null && s.cost !== '') ? s.cost : defCost;
      var qty = (s.qty != null && s.qty !== '') ? s.qty : '';
      var amount = num_(qty) * num_(cost);
      var label = i.product_name || '';
      if (i.variant_label) label += ' — ' + i.variant_label;
      return {
        s: low_(label + ' ' + (code || '') + ' ' + (i.product_code || '')),
        html: '<tr><td>' + esc_(label) + '</td>' +
          '<td style="font-size:12px;opacity:.75;">' + esc_(code || '') + '</td>' +
          '<td style="font-size:12px;">' + esc_(i.uom || '') + '</td>' +
          '<td class="num">' + num_(i.quantity) + '</td>' +
          '<td><input type="number" step="any" min="0" data-op-qty="' + esc_(code) + '" value="' + esc_(qty) + '" ' +
          'oninput="opSetStock_(\'' + esc_(code) + '\', \'qty\', this)" style="width:100px;padding:6px;" placeholder="0"></td>' +
          '<td><input type="number" step="any" min="0" data-op-cost="' + esc_(code) + '" value="' + esc_(cost) + '" ' +
          'oninput="opSetStock_(\'' + esc_(code) + '\', \'cost\', this)" style="width:100px;padding:6px;" placeholder="0"></td>' +
          '<td class="num" data-op-amt="' + esc_(code) + '"><b>' + (amount ? money_(amount) : '—') + '</b></td></tr>'
      };
    });
  }

  function truncatedHint_(loaded, total) {
    if (total > loaded) {
      return '<div class="hint" style="margin-bottom:8px;">بيظهر أول ' + loaded + ' من ' + total + '. استخدم البحث للوصول للباقي.</div>';
    }
    return '';
  }

  function sectionBody_(key) {
    if (key === 'customers') {
      return searchBox_('customers', 'ابحث بالاسم أو التليفون...') + truncatedHint_(op.customers.length, op.customersTotal) +
        tableHtml_('<th>العميل</th><th>التليفون</th><th>الرصيد الحالي</th><th>الرصيد الافتتاحي</th>', customersRows_(),
          'مفيش عملاء مسجلين — ضيفهم من شاشة العملاء الأول', 4);
    }
    if (key === 'suppliers') {
      return searchBox_('suppliers', 'ابحث باسم المورد...') +
        tableHtml_('<th>المورد</th><th>ملاحظة</th><th>الرصيد الافتتاحي</th>', suppliersRows_(),
          'مفيش موردين مسجلين', 3);
    }
    if (key === 'treasury') {
      return searchBox_('treasury', 'ابحث باسم الخزنة...') +
        tableHtml_('<th>الخزنة/البنك</th><th>النوع</th><th>الرصيد الحالي</th><th>الرصيد الافتتاحي</th>', treasuryRows_(),
          'مفيش خزائن — ضيفها من شاشة الخزنة والبنوك', 4);
    }
    return searchBox_('stock', 'ابحث بالاسم أو الكود...') + truncatedHint_(op.items.length, op.itemsTotal) +
      tableHtml_('<th>الصنف</th><th>الكود</th><th>الوحدة</th><th>الكمية الحالية</th><th>الكمية الافتتاحية</th><th>التكلفة</th><th>المبلغ</th>',
        stockRows_(), 'مفيش أصناف مطابقة', 7);
  }

  function legacyHtml_() {
    var legacy = op.report && op.report.legacy;
    if (!legacy) return '';
    var keys = Object.keys(legacy).filter(function (k) { return legacy[k]; });
    if (!keys.length) return '';
    var parts = keys.map(function (k) { return k + ': ' + legacy[k]; }).join(' · ');
    return '<div class="card" style="margin-top:14px;border:1px solid #b45309;background:rgba(180,83,9,.08);">' +
      '<div class="card-heading" style="color:#f59e0b;">⚠️ فيه أرصدة افتتاحية قديمة متسجلة</div>' +
      '<div class="card-desc">النظام لقى أرصدة افتتاحية متسجلة من الشاشة القديمة (' + esc_(parts) + '). ' +
      'لو حفظت الأرصدة الجديدة، القديمة هتتشال وتتبدل باللي هتكتبه هنا. مفيش حاجة هتتغير قبل ما تضغط حفظ.</div>' +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;cursor:pointer;">' +
      '<input type="checkbox" style="width:auto;"' + (op.replaceLegacy ? ' checked' : '') + ' onchange="opToggleLegacy_(this.checked)">' +
      '<span style="font-size:13px;">موافق إن الأرصدة القديمة تتستبدل</span></label></div>';
  }

  function statusHtml_() {
    if (!op.canEdit) {
      var moves = (op.report && op.report.movementsAfter) || {};
      var parts = Object.keys(moves).map(function (k) { return k + ': ' + moves[k]; }).join(' · ');
      return '<div class="card" style="margin-top:14px;border:1px solid #b91c1c;background:rgba(185,28,28,.08);">' +
        '<div class="card-heading" style="color:#f87171;">🔒 مينفعش تعدّل الأرصدة الافتتاحية دلوقتي</div>' +
        '<div class="card-desc">فيه حركة مسجلة بعد تاريخ الافتتاح' + (parts ? ' (' + esc_(parts) + ')' : '') +
        '، وده بيمنع الحفظ أو الحذف. لازم الحركة دي تتشال الأول.</div></div>';
    }
    if (op.report && op.report.hasOpening) {
      return '<div class="card" style="margin-top:14px;"><div class="card-desc">فيه أرصدة افتتاحية محفوظة بتاريخ <b>' +
        esc_(op.report.openingDate || '') + '</b>. الحفظ تاني معناه استبدالها بالكامل — مش تعديل جزئي.</div></div>';
    }
    return '';
  }

  function summaryHtml_() {
    var t = totals_();
    var balanced = Math.abs(t.difference) < 0.01;
    var eqOpts = op.equityAccounts.map(function (a) {
      return '<option value="' + esc_(a.id) + '"' + (op.equityAccount === a.id ? ' selected' : '') + '>' +
        esc_((a.code ? a.code + ' — ' : '') + a.name) + '</option>';
    }).join('');
    var noEq = !op.equityAccounts.length;
    var disabled = (!op.canEdit || !balanced || !hasAny_(t) || noEq) ? ' disabled' : '';
    return '<div class="card" style="margin-top:14px;border:1px solid var(--accent);">' +
      '<div class="card-heading">⚖️ الميزان</div>' +
      '<div class="grid grid-4" style="margin-top:10px;">' +
        '<div><div style="font-size:12px;opacity:.7;">مدين (أصول)</div><div id="opSumAssets" style="font-size:20px;font-weight:700;">' + money_(t.assets) + '</div></div>' +
        '<div><div style="font-size:12px;opacity:.7;">دائن (موردين)</div><div id="opSumLiab" style="font-size:20px;font-weight:700;">' + money_(t.liabilities) + '</div></div>' +
        '<div><div style="font-size:12px;opacity:.7;">رأس المال</div><div id="opSumEq" style="font-size:20px;font-weight:700;">' + money_(t.equity) + '</div></div>' +
        '<div><div style="font-size:12px;opacity:.7;">الفرق</div><div id="opSumDiff" style="font-size:20px;font-weight:700;color:' + (balanced ? '#22c55e' : '#f87171') + ';">' + money_(t.difference) + '</div></div>' +
      '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-top:16px;padding-top:14px;border-top:1px dashed rgba(148,163,184,.3);">' +
        '<div style="min-width:240px;"><label style="font-size:12px;opacity:.7;">رأس المال (حقوق الملكية)</label>' +
          '<select id="opEqSel" onchange="opSetEquityAccount_(this.value)" style="width:100%;padding:7px;margin-top:4px;"' + (noEq ? ' disabled' : '') + '>' +
          (eqOpts || '<option value="">مفيش حساب حقوق ملكية</option>') + '</select></div>' +
        '<div><label style="font-size:12px;opacity:.7;">المبلغ</label>' +
          '<input type="number" step="any" min="0" id="opEqAmt" value="' + (op.equity || '') + '" oninput="opSetEquity_(this.value)" style="width:150px;padding:7px;margin-top:4px;display:block;" placeholder="0"' + (noEq ? ' disabled' : '') + '></div>' +
        '<button class="btn secondary" style="padding:8px 12px;" onclick="opFillDifference_()"' + (noEq ? ' disabled' : '') + '>حط الفرق في رأس المال</button>' +
        (op.report && op.report.hasOpening && op.canEdit ? '<button class="btn danger" style="padding:8px 12px;" onclick="opAskDelete_()">🗑️ حذف الأرصدة الافتتاحية</button>' : '') +
        '<button class="btn success" id="opSaveBtn" style="padding:8px 14px;margin-inline-start:auto;" onclick="opSave_()"' + disabled + '>💾 حفظ الأرصدة الافتتاحية</button>' +
      '</div>' +
      (noEq ? '<div class="hint" style="margin-top:8px;color:#f59e0b;">مفيش حساب حقوق ملكية في شجرة الحسابات — أضف حساب من شاشة شجرة الحسابات الأول (النوع: حقوق ملكية) عشان تقدر توازن الأرصدة.</div>' : '') +
      '<div class="hint" id="opBalanceHint" style="margin-top:8px;' + (balanced ? 'display:none;' : '') + '">الحفظ مقفول لحد ما الفرق يبقى صفر — استخدم زرار "حط الفرق في رأس المال".</div>' +
      '</div>';
  }

  function savedReportHtml_() {
    var r = op.savedReport;
    if (!r) return '';
    var j = r.journal || {};
    var lines = (j.lines || []).map(function (l) {
      return '<tr><td>' + esc_(l.account || '') + '</td><td>' + esc_(l.description || '') + '</td>' +
        '<td class="num">' + (num_(l.debit) ? money_(l.debit) : '') + '</td>' +
        '<td class="num">' + (num_(l.credit) ? money_(l.credit) : '') + '</td></tr>';
    }).join('');
    return card_('✅ تم الحفظ', 'القيد الافتتاحي اتسجل' + (r.balanced ? ' ومتوازن' : ' — راجع التوازن'),
      '<div style="font-size:13px;line-height:1.9;">' +
        'التاريخ: <b>' + esc_(r.openingDate || '') + '</b> · رقم القيد: <b>' + esc_(j.entryNumber || '—') + '</b>' +
      '</div>' +
      '<div class="table-wrap" style="margin-top:10px;"><table><thead><tr><th>الحساب</th><th>البيان</th><th>مدين</th><th>دائن</th></tr></thead>' +
      '<tbody>' + (lines || '<tr><td colspan="4" style="text-align:center;opacity:.6;">مفيش سطور</td></tr>') + '</tbody>' +
      '<tfoot><tr><td colspan="2" style="font-weight:700;">الإجمالي</td>' +
      '<td class="num" style="font-weight:700;">' + money_(j.totalDebit) + '</td>' +
      '<td class="num" style="font-weight:700;">' + money_(j.totalCredit) + '</td></tr></tfoot></table></div>', 'opSavedCard');
  }

  function render_() {
    var host = document.getElementById('content');
    if (!host) return;
    if (!op.loaded) {
      host.innerHTML = '<div class="card"><div class="card-heading">📂 أرصدة أول مدة</div><div>جاري التحميل...</div></div>';
      return;
    }
    host.innerHTML =
      '<div class="card"><div class="card-heading">📂 أرصدة أول مدة</div>' +
        '<div class="card-desc">سجّل أرصدة بداية التشغيل مرة واحدة. الحفظ بيعمل قيد افتتاحي واحد متوازن، وأي حفظ جديد بيستبدل اللي قبله بالكامل.</div>' +
        '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-top:10px;">' +
          '<div><label style="font-size:12px;opacity:.7;">تاريخ الافتتاح</label>' +
            '<input type="text" id="opDateTxt" inputmode="numeric" placeholder="يوم/شهر/سنة" value="' + esc_(isoToDmy_(op.date)) + '" ' +
            'oninput="opSetDateText_(this.value, this)" onblur="opDateBlur_(this)" style="padding:7px;margin-top:4px;display:block;width:150px;direction:ltr;text-align:center;"' + (op.canEdit ? '' : ' disabled') + '></div>' +
          '<div style="font-size:12px;opacity:.65;padding-bottom:9px;">الصيغة: يوم/شهر/سنة · ولازم يكون قبل أول حركة مسجلة في النظام</div>' +
          '<div id="opDateWarn" style="font-size:12px;color:#f59e0b;padding-bottom:9px;">' +
            (op.firstMovement && !(op.report && op.report.hasOpening)
              ? ('أول حركة مسجلة: ' + esc_(isoToDmy_(op.firstMovement)) + ' — الاقتراح قبلها بيوم')
              : '') + '</div>' +
          '<div style="font-size:13px;opacity:.8;">' +
            (op.report && op.report.hasOpening ? ('محفوظ حالياً: <b>' + esc_(op.report.openingDate || '') + '</b>') : 'لسه مفيش أرصدة محفوظة') +
          '</div>' +
        '</div></div>' +
      statusHtml_() + legacyHtml_() +
      card_('👥 عملاء (مدينون)', 'كل عميل والمبلغ اللي عليه قبل بداية التشغيل. سيب الخانة فاضية لو مفيش عليه حاجة.', '<div id="opSec_customers">' + sectionBody_('customers') + '</div>', 'opCard_customers') +
      card_('🚚 موردين (دائنون)', 'المبلغ اللي للمورد علينا قبل بداية التشغيل.', '<div id="opSec_suppliers">' + sectionBody_('suppliers') + '</div>', 'opCard_suppliers') +
      card_('🏦 خزنة وبنوك', 'رصيد كل خزنة أو حساب بنكي في تاريخ الافتتاح.', '<div id="opSec_treasury">' + sectionBody_('treasury') + '</div>', 'opCard_treasury') +
      card_('📦 مخزون', 'كمية وتكلفة الوحدة لكل صنف. المبلغ = الكمية × التكلفة.', '<div id="opSec_stock">' + sectionBody_('stock') + '</div>', 'opCard_stock') +
      summaryHtml_() + savedReportHtml_();
    var titleEl = document.getElementById('pageTitle'); if (titleEl) titleEl.textContent = 'أرصدة أول مدة';
    var subEl = document.getElementById('pageSubtitle'); if (subEl) subEl.textContent = 'رصيد بداية التشغيل لكل حساب وكل صنف، وقيد افتتاحي واحد متوازن';
    // app.js بيخفي الـselect الأصلي ويعمل select مخصص — لازم نستدعي الدالة دي بعد الرسم
    try { if (typeof enhanceSelects_ === 'function') enhanceSelects_(host); } catch (e) {}
  }

  // إعادة رسم خانة واحدة بس (من غير ما الصفحة كلها تترسم)
  function paintSection_(key) {
    var box = document.getElementById('opSec_' + key);
    if (!box) return;
    box.innerHTML = sectionBody_(key);
  }

  // ---------- أحداث ----------
  var stockTimer = null;
  window.opFilter_ = function (key, v) {
    op.q[key] = v || '';
    var q = low_(v || '');
    var box = document.getElementById('opSec_' + key);
    if (!box) return;
    box.querySelectorAll('tbody tr[data-s]').forEach(function (tr) {
      tr.style.display = (!q || tr.getAttribute('data-s').indexOf(q) > -1) ? '' : 'none';
    });
    if (key === 'stock') {
      if (stockTimer) clearTimeout(stockTimer);
      stockTimer = setTimeout(function () { searchStock_(op.q.stock); }, 450);
    }
    if (key === 'customers' && op.customersTotal > op.customers.length) {
      if (stockTimer) clearTimeout(stockTimer);
      stockTimer = setTimeout(function () { searchCustomers_(op.q.customers); }, 450);
    }
  };
  window.opSetDateText_ = function (v, el) {
    var iso = dmyToIso_(v);
    if (iso) { op.date = iso; op.dateInvalid = false; if (el) el.style.borderColor = ''; }
    else { op.dateInvalid = true; if (el) el.style.borderColor = '#f87171'; }
    updateDateWarn_();
  };
  window.opDateBlur_ = function (el) {
    if (!el) return;
    var iso = dmyToIso_(el.value);
    if (iso) { op.date = iso; op.dateInvalid = false; el.style.borderColor = ''; el.value = isoToDmy_(iso); }
    else { op.dateInvalid = true; el.style.borderColor = '#f87171'; }
    updateDateWarn_();
  };
  function updateDateWarn_() {
    var w = document.getElementById('opDateWarn');
    if (!w) return;
    if (op.firstMovement && !op.dateInvalid && op.date && op.date >= op.firstMovement) {
      w.style.color = '#f87171';
      w.textContent = 'التاريخ ده بعد أول حركة مسجلة (' + isoToDmy_(op.firstMovement) + ') والسيرفر هيرفض الحفظ — استخدم تاريخ قبل ' + isoToDmy_(op.firstMovement);
    } else if (op.firstMovement && !(op.report && op.report.hasOpening)) {
      w.style.color = '#f59e0b';
      w.textContent = 'أول حركة مسجلة: ' + isoToDmy_(op.firstMovement) + ' — الاقتراح قبلها بيوم';
    } else {
      w.textContent = '';
    }
  }
  // حذف الأرصدة الافتتاحية (بيحتاج صلاحية Settings/حذف)
  window.opAskDelete_ = function () {
    var legacy = (op.report && op.report.legacy) ? Object.keys(op.report.legacy).filter(function (k) { return op.report.legacy[k]; }) : [];
    var body = '<div style="font-size:13px;line-height:1.9;">هيتشال القيد الافتتاحي وكل الأرصدة المسجلة بيه، والشاشة ترجع فاضية. مفيش رجوع بعد التأكيد.</div>';
    if (legacy.length) {
      body += '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;cursor:pointer;">' +
        '<input type="checkbox" style="width:auto;" onchange="opToggleDelLegacy_(this.checked)">' +
        '<span style="font-size:13px;">امسح الأرصدة القديمة كمان (' + esc_(legacy.join(' · ')) + ')</span></label>';
    }
    if (typeof openModal === 'function') {
      openModal('حذف الأرصدة الافتتاحية', 'تأكيد الحذف', body,
        '<button class="btn secondary" onclick="closeModal()">إلغاء</button><button class="btn danger" onclick="opDoDelete_()">حذف</button>');
    } else if (window.confirm('حذف الأرصدة الافتتاحية؟')) { window.opDoDelete_(); }
  };
  window.opToggleDelLegacy_ = function (on) { op.delLegacy = !!on; };
  window.opDoDelete_ = async function () {
    try {
      var r = await rpc_('rpc_delete_opening_balances', { p_replace_legacy: !!op.delLegacy });
      if (r.error) throw r.error;
      if (typeof closeModal === 'function') closeModal();
      toast_('اتشالت الأرصدة الافتتاحية');
      op.savedReport = null; op.amounts = {}; op.supAmounts = {}; op.treAmounts = {}; op.stock = {}; op.equity = 0; op.delLegacy = false;
      await loadAll_(); render_();
    } catch (e) { errToast_(e); }
  };
  window.opSet_ = function (bucket, inp) {
    var id = inp.getAttribute('data-op-cust') || inp.getAttribute('data-op-sup') || inp.getAttribute('data-op-tre');
    op[bucket][id] = inp.value;
    refreshSummary_();
  };
  window.opSetStock_ = function (code, field, inp) {
    op.stock[code] = op.stock[code] || {};
    op.stock[code][field] = inp.value;
    // نقرا الخانتين من الصف نفسه، عشان التكلفة اللي جاية جاهزة تتسجل حتى لو المستخدم غيّر الكمية بس
    var row = inp.closest ? inp.closest('tr') : null;
    if (row) {
      var q = row.querySelector('input[data-op-qty]');
      var c = row.querySelector('input[data-op-cost]');
      if (q) op.stock[code].qty = q.value;
      if (c) op.stock[code].cost = c.value;
    }
    refreshSummary_();
  };
  window.opSetEquity_ = function (v) { op.equity = v === '' ? 0 : Number(v); refreshSummary_(); };
  window.opSetEquityAccount_ = function (v) { op.equityAccount = v || ''; };
  window.opToggleLegacy_ = function (on) { op.replaceLegacy = !!on; };
  window.opFillDifference_ = function () {
    var t = totals_();
    var next = num_(num_(op.equity) + t.difference);
    if (next < 0) {
      toast_('مينفعش الفرق يتحط في رأس المال بالسالب — الأصول أقل من الالتزامات (' + money_(t.assets) + ' مقابل ' + money_(t.liabilities) + ')', 'error');
      return;
    }
    op.equity = next;
    var inp = document.getElementById('opEqAmt');
    if (inp) inp.value = op.equity || '';
    refreshSummary_();
  };

  function refreshSummary_() {
    var t = totals_();
    var balanced = Math.abs(t.difference) < 0.01;
    function setTxt_(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }
    setTxt_('opSumAssets', money_(t.assets));
    setTxt_('opSumLiab', money_(t.liabilities));
    setTxt_('opSumEq', money_(t.equity));
    setTxt_('opSumDiff', money_(t.difference));
    var d = document.getElementById('opSumDiff');
    if (d) d.style.color = balanced ? '#22c55e' : '#f87171';
    var btn = document.getElementById('opSaveBtn');
    if (btn) btn.disabled = (!op.canEdit || !balanced || !hasAny_(t) || !op.equityAccounts.length);
    var hint = document.getElementById('opBalanceHint');
    if (hint) hint.style.display = balanced ? 'none' : 'block';
    document.querySelectorAll('[data-op-amt]').forEach(function (cell) {
      var code = cell.getAttribute('data-op-amt');
      var s = op.stock[code] || {};
      var amount = num_(s.qty) * num_(s.cost);
      cell.innerHTML = '<b>' + (amount ? money_(amount) : '—') + '</b>';
    });
  }

  // ---------- الحفظ ----------
  function payload_() {
    var cust = [], sup = [], tre = [], stk = [], eq = [];
    Object.keys(op.amounts).forEach(function (k) { var v = num_(op.amounts[k]); if (v > 0) cust.push({ customer_id: k, amount: v }); });
    Object.keys(op.supAmounts).forEach(function (k) { var v = num_(op.supAmounts[k]); if (v > 0) sup.push({ supplier_id: k, amount: v }); });
    Object.keys(op.treAmounts).forEach(function (k) { var v = num_(op.treAmounts[k]); if (v > 0) tre.push({ treasury_account_id: k, amount: v }); });
    Object.keys(op.stock).forEach(function (code) {
      var s = op.stock[code] || {};
      var q = num_(s.qty), c = num_(s.cost);
      if (q > 0) stk.push({ variant_code: code, qty: q, cost: c });
    });
    if (num_(op.equity) > 0) eq.push({ account_id: op.equityAccount || null, amount: num_(op.equity) });
    return { customers: cust, suppliers: sup, treasury: tre, stock: stk, equity: eq };
  }

  window.opSave_ = async function () {
    var t = totals_();
    if (Math.abs(t.difference) >= 0.01) { toast_('الأرصدة مش متوازنة — الفرق ' + money_(t.difference), 'error'); return; }
    if (!op.date || op.dateInvalid) { toast_('تاريخ الافتتاح لازم يكون بصيغة يوم/شهر/سنة', 'error'); return; }
    var p = payload_();
    if (!p.customers.length && !p.suppliers.length && !p.treasury.length && !p.stock.length && !p.equity.length) {
      toast_('مفيش أي أرصدة مكتوبة', 'error'); return;
    }
    var legacy = (op.report && op.report.legacy) ? Object.keys(op.report.legacy).filter(function (k) { return op.report.legacy[k]; }) : [];
    if (legacy.length && !op.replaceLegacy) { toast_('لازم توافق على استبدال الأرصدة القديمة الأول', 'error'); return; }
    var btn = document.getElementById('opSaveBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'جاري الحفظ...'; }
    try {
      var r = await rpc_('rpc_save_opening_balances', {
        p_opening_date: op.date,
        p_customers: p.customers,
        p_suppliers: p.suppliers,
        p_treasury: p.treasury,
        p_stock: p.stock,
        p_equity: p.equity,
        p_replace_legacy: !!op.replaceLegacy
      });
      if (r.error) throw r.error;
      op.savedReport = r.data || null;
      toast_('اتحفظت الأرصدة الافتتاحية');
      op.amounts = {}; op.supAmounts = {}; op.treAmounts = {}; op.stock = {}; op.equity = 0;
      await loadAll_();
      render_();
    } catch (e) {
      errToast_(e);
      if (btn) { btn.disabled = false; btn.textContent = '💾 حفظ الأرصدة الافتتاحية'; }
    }
  };

  // ---------- استبدال صفحة app.js ----------
  async function renderOpeningPage_() {
    op.loaded = false;
    render_();
    try { await loadAll_(); render_(); }
    catch (e) {
      var host = document.getElementById('content');
      if (host) host.innerHTML = '<div class="card"><div class="card-heading">📂 أرصدة أول مدة</div>' +
        '<div style="color:#f87171;">تعذر تحميل الشاشة: ' + esc_((e && e.message) || e) + '</div></div>';
    }
  }

  var origNavigate = window.navigate;
  if (typeof origNavigate === 'function') {
    window.navigate = function (key) {
      if (key === 'openingbalances') {
        try { state.currentPage = key; } catch (e) {}
        document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.dataset.key === key); });
        try { sessionStorage.setItem('lastPage_', key); } catch (e) {}
        try { renderOpeningPage_(); } catch (e) { errToast_(e); }
        return;
      }
      return origNavigate.apply(this, arguments);
    };
  }
  window.renderOpeningBalancesPage = renderOpeningPage_;
  try { PAGE_META.openingbalances = ['أرصدة أول مدة', 'رصيد بداية التشغيل لكل حساب وكل صنف، وقيد افتتاحي واحد متوازن']; } catch (e) {}
})();
