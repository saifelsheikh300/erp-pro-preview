// ============================================================
// orders.js v1 — سجل الطلبات (أونلاين) بشكل ERPNext
//  • نفس البيانات والمنطق (api.listOrders / confirmOrderUI_)
//  • شكل: رأس صفحة + شريط فلاتر + جدول ERPNext + فوتر إجمالي
//  • بحث عميل برقم التليفون وقايمة العملاء زي ما هما (مفيش شاشة اتشالت)
// ============================================================
(function () {
  if (window.__ordersPatch) return;
  window.__ordersPatch = true;

  var o = { status: '', q: '', rows: [], loaded: false, busy: false };

  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v == null ? '' : String(v)) : String(v == null ? '' : v); }
  function money_(v) {
    var cur = (typeof state !== 'undefined' && state.settings && state.settings.currency) || 'جنيه';
    return (typeof formatMoney_ === 'function') ? formatMoney_(v, cur) : (Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + cur);
  }
  function pill_(s) {
    var st = String(s || '').toLowerCase();
    var cls = (st === 'delivered' || st === 'confirmed') ? 'ok' : (st === 'cancelled') ? 'warn' : 'draft';
    var ar = { pending: 'في الانتظار', confirmed: 'مؤكد', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' }[st] || s;
    return '<span class="ex-pill ' + cls + '">' + esc_(ar) + '</span>';
  }

  function filtered_() {
    var q = (o.q || '').trim().toLowerCase();
    if (!q) return o.rows;
    return o.rows.filter(function (r) {
      return String(r.orderId || '').toLowerCase().indexOf(q) > -1 || String(r.customerName || '').toLowerCase().indexOf(q) > -1;
    });
  }

  function tableHtml_() {
    var rows = filtered_();
    if (!o.loaded) return '<div class="list-item">جاري التحميل...</div>';
    if (!rows.length) {
      return '<div class="empty-state" style="padding:34px 10px;text-align:center;color:var(--ex-muted);">'
        + '<div style="font-size:28px;">📭</div><div style="margin-top:8px;">مفيش أوردرات' + (o.q || o.status ? ' بالفلتر ده' : ' لسه') + '</div></div>';
    }
    var tot = 0;
    var body = rows.map(function (r) {
      tot += Number(r.total || 0);
      return '<tr>'
        + '<td><strong>' + esc_(r.orderId) + '</strong></td>'
        + '<td>' + esc_(r.customerName || 'بدون اسم') + '</td>'
        + '<td class="num">' + money_(r.total) + '</td>'
        + '<td>' + pill_(r.status) + '</td>'
        + '<td>' + (!r.confirmed && String(r.status).toLowerCase() === 'pending'
          ? '<button class="ex-btn" style="padding:4px 9px;font-size:12px;" onclick="confirmOrderUI_(\'' + esc_(r.orderId) + '\')">✅ تأكيد</button>'
          : '<span style="color:var(--ex-muted);">—</span>') + '</td>'
        + '</tr>';
    }).join('');
    return '<table class="ex-tbl"><thead><tr>'
      + '<th class="sortable">الأوردر</th><th>العميل</th><th class="num">الإجمالي</th><th>الحالة</th><th style="width:110px;">تأكيد</th>'
      + '</tr></thead><tbody>' + body + '</tbody>'
      + '<tfoot><tr><td>الإجمالي · ' + rows.length + ' أوردر</td><td></td><td class="num">' + money_(tot) + '</td><td colspan="2"></td></tr></tfoot></table>';
  }

  function shell_() {
    var opts = [['', 'كل الحالات'], ['pending', 'في الانتظار'], ['confirmed', 'مؤكد'], ['shipped', 'تم الشحن'], ['delivered', 'تم التسليم'], ['cancelled', 'ملغي']]
      .map(function (p) { return '<option value="' + p[0] + '"' + (o.status === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('');
    setContent_(
      '<div class="ex-head"><div><div class="ex-ttl">📮 سجل الطلبات (أونلاين)</div>'
      + '<div class="ex-sub">' + (o.loaded ? filtered_().length + ' أوردر' : 'جاري التحميل') + '</div></div>'
      + '<div class="ex-actions"><button class="ex-btn" onclick="orReload_()">🔄 تحديث</button></div></div>'
      + '<div class="ex-bar"><span class="ex-lbl">بحث</span>'
      + '<input type="text" id="orSearch" placeholder="رقم الأوردر أو اسم العميل" value="' + esc_(o.q) + '" oninput="orSearch_(this.value)" style="width:260px;max-width:260px;">'
      + '<span class="ex-lbl">الحالة</span>'
      + '<select onchange="orStatus_(this.value)">' + opts + '</select></div>'
      + '<div id="orBox" style="background:var(--ex-panel);border:1px solid var(--ex-border);border-radius:12px;overflow:hidden;">' + tableHtml_() + '</div>'
      + '<div class="grid grid-2" style="margin-top:14px;">'
      + '<div class="card"><div class="card-heading">🔍 بحث عميل برقم التليفون</div>'
      + '<div class="inline-add-row"><div class="field"><input type="text" id="customerPhoneSearch" placeholder="01xxxxxxxxx"></div>'
      + '<button class="ex-btn" onclick="searchCustomerHistory_()">بحث</button></div>'
      + '<div id="customerHistoryResult" style="margin-top:14px;"></div></div>'
      + '<div class="card"><div class="card-heading">👥 كل العملاء</div><div id="customersList" style="margin-top:10px;"></div></div></div>'
    );
    try { if (typeof enhanceSelects_ === 'function') enhanceSelects_(document.getElementById('content')); } catch (e) {}
  }

  function paint_() {
    var b = document.getElementById('orBox');
    if (b) b.innerHTML = tableHtml_();
    var sub = document.querySelector('.ex-head .ex-sub');
    if (sub && o.loaded) sub.textContent = filtered_().length + ' أوردر';
  }

  async function load_() {
    o.busy = true;
    try {
      o.rows = await api.listOrders(o.status ? { status: o.status } : {});
      o.loaded = true;
    } catch (e) {
      o.loaded = true; o.rows = [];
      try { showErrorToast_(e); } catch (x) {}
    }
    o.busy = false;
    paint_();
  }

  window.orSearch_ = function (v) { o.q = v || ''; paint_(); };
  window.orStatus_ = function (v) { o.status = v || ''; o.loaded = false; paint_(); load_(); };
  window.orReload_ = function () { o.loaded = false; paint_(); load_(); };

  window.renderOrdersPage = function () {
    shell_();
    load_();
    try { loadCustomers_(); } catch (e) {}
  };
})();
