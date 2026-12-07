// ============================================================
// journal.js — دفتر اليومية (نسخة جديدة)
//  • بتقرا من journal_headers + journal_lines (الجدول المعتمد)
//  • صف لكل سطر قيد، مجمّعة برقم القيد
//  • أعمدة: التاريخ · رقم القيد · المرجع · الحساب · مدين · دائن · البيان
//  • فلتر من/إلى تاريخ + بحث برقم القيد أو المرجع أو اسم الحساب
//  • إجماليات مدين/دائن وعدد القيود
//  • الحذف متعطّل مؤقتًا لحد ما دالة الحذف بالـheader id تيجي
//  • مفيش أي تعديل على app.js
// ============================================================
(function () {
  if (window.__journalPatch) return;
  window.__journalPatch = true;

  function esc_(v) { return (typeof escapeHtml_ === 'function') ? escapeHtml_(v) : String(v == null ? '' : v); }
  function num_(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function money_(v) { if (typeof fmtNum_ === 'function') return fmtNum_(v); return num_(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function toast_(m, t) { if (typeof showToast_ === 'function') showToast_(m, t || 'success'); }
  function errToast_(e) { if (typeof showErrorToast_ === 'function') showErrorToast_(e); else toast_(String((e && e.message) || e), 'error'); }
  function low_(s) { return String(s == null ? '' : s).toLowerCase(); }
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

  var jn = { loaded: false, busy: false, rows: [], total: 0, from: '', to: '', q: '', err: '' };

  async function load_() {
    jn.busy = true;
    jn.err = '';
    try {
      var q = supabaseClient.from('journal_headers')
        .select('id,entry_number,entry_date,reference,description,source,lines:journal_lines(line_no,debit,credit,description,account:accounts(name))', { count: 'exact' })
        .order('entry_date', { ascending: false })
        .order('entry_number', { ascending: false })
        .limit(200);
      if (jn.from) q = q.gte('entry_date', jn.from);
      if (jn.to) q = q.lte('entry_date', jn.to);
      var r = await q;
      if (r.error) throw r.error;
      jn.rows = (r.data || []).map(function (h) {
        var lines = (h.lines || []).slice().sort(function (a, b) { return (a.line_no || 0) - (b.line_no || 0); });
        var src = low_(h.source || '');
        var ref = h.reference || '';
        var kind = 'manual';
        if (src === 'opening' || low_(ref).indexOf('obs-') === 0) kind = 'opening';
        else if (src !== 'legacy' && src !== 'manual' && src !== 'app') kind = 'doc';
        return {
          id: h.id, no: h.entry_number || '', date: String(h.entry_date || '').slice(0, 10),
          ref: ref, desc: h.description || '', source: src, kind: kind,
          lines: lines.map(function (l) {
            return { acc: (l.account && l.account.name) || '', d: num_(l.debit), c: num_(l.credit), desc: l.description || '' };
          })
        };
      });
      jn.total = Number(r.count || jn.rows.length);
    } catch (e) {
      jn.err = String((e && e.message) || e);
      jn.rows = [];
    }
    jn.loaded = true;
    jn.busy = false;
    paint_();
  }

  function isTreasury_(acc) {
    var a = low_(acc);
    return a.indexOf('خز') > -1 || a.indexOf('بنك') > -1 || a.indexOf('نقد') > -1;
  }
  function treasuryLines_(e) {
    return e.lines.filter(function (l) { return isTreasury_(l.acc) && (l.d || l.c); });
  }
  // الحذف مقفول بالكامل لحد ما دالة الحذف بالـheader id تنزل (053) — بعدها بس نفتحه
  var DEL_READY = true;
  var DEL_SOON = 'قيد التنفيذ — الحذف هيتفتح بعد ما دالة الحذف تنزل';
  function deleteCell_(e) {
    if (!DEL_READY) {
      return '<button class="eye-btn" disabled title="' + esc_(DEL_SOON) + '" style="opacity:.35;cursor:not-allowed;">🗑️</button>';
    }
    if (e.kind === 'opening') {
      return '<button class="eye-btn" disabled title="امسحه من شاشة الأرصدة الافتتاحية" style="opacity:.35;cursor:not-allowed;">🗑️</button>';
    }
    if (e.kind === 'doc') {
      return '<button class="eye-btn" disabled title="القيد ده تابع لمستند — استخدم الإلغاء بدل الحذف" style="opacity:.35;cursor:not-allowed;">🗑️</button>';
    }
    return '<button class="eye-btn" title="حذف القيد" onclick="jnAskDelete_(\'' + esc_(e.id) + '\')">🗑️</button>';
  }
  function filtered_() {
    var q = low_(jn.q).trim();
    if (!q) return jn.rows;
    return jn.rows.filter(function (e) {
      if (low_(e.no).indexOf(q) > -1 || low_(e.ref).indexOf(q) > -1 || low_(e.desc).indexOf(q) > -1) return true;
      return e.lines.some(function (l) { return low_(l.acc).indexOf(q) > -1 || low_(l.desc).indexOf(q) > -1; });
    });
  }

  function rowsHtml_() {
    if (!jn.loaded) return '<tr><td colspan="7" style="text-align:center;opacity:.65;padding:18px;">جاري التحميل...</td></tr>';
    if (jn.err) return '<tr><td colspan="7" style="text-align:center;color:#f87171;padding:18px;">تعذر التحميل: ' + esc_(jn.err) + '</td></tr>';
    var list = filtered_();
    if (!list.length) return '<tr><td colspan="7" style="text-align:center;opacity:.65;padding:18px;">مفيش قيود في الفترة دي</td></tr>';
    var out = '';
    list.forEach(function (e, ei) {
      var n = e.lines.length || 1;
      if (!e.lines.length) {
        out += '<tr style="border-top:1px solid rgba(148,163,184,.25);">' +
          '<td class="num" style="white-space:nowrap;">' + esc_(isoToDmy_(e.date)) + '</td>' +
          '<td style="font-weight:700;white-space:nowrap;">' + esc_(e.no) + '</td>' +
          '<td style="font-size:12px;opacity:.8;">' + esc_(e.ref || '—') + '</td>' +
          '<td colspan="3" style="opacity:.6;">قيد بدون سطور</td>' +
          '<td>' + esc_(e.desc || '—') + '</td></tr>';
        return;
      }
      e.lines.forEach(function (l, li) {
        var first = li === 0;
        var last = li === n - 1;
        out += '<tr' + (first ? ' style="border-top:1px solid rgba(148,163,184,.25);"' : '') + '>' +
          '<td class="num" style="white-space:nowrap;' + (first ? '' : 'opacity:.35;') + '">' + (first ? esc_(isoToDmy_(e.date)) : '') + '</td>' +
          '<td style="font-weight:700;white-space:nowrap;' + (first ? '' : 'opacity:.35;') + '">' + (first ? (esc_(e.no) + ' ' + deleteCell_(e)) : '') + '</td>' +
          '<td style="font-size:12px;opacity:.8;">' + (first ? esc_(e.ref || '—') : '') + '</td>' +
          '<td>' + esc_(l.acc || '—') + '</td>' +
          '<td class="num">' + (l.d ? money_(l.d) : '') + '</td>' +
          '<td class="num">' + (l.c ? money_(l.c) : '') + '</td>' +
          '<td style="font-size:12.5px;">' + esc_(l.desc || (first ? e.desc : '') || '') +
            (last && first ? '' : '') + '</td></tr>';
      });
    });
    return out;
  }

  function totalsHtml_() {
    var list = filtered_();
    var dr = 0, cr = 0;
    list.forEach(function (e) { e.lines.forEach(function (l) { dr += l.d; cr += l.c; }); });
    var diff = num_(dr - cr);
    var shown = list.length;
    var more = (jn.total > jn.rows.length) ? (' · بيظهر ' + jn.rows.length + ' من ' + jn.total + ' قيد') : '';
    return '<tfoot><tr>' +
      '<td colspan="3" style="font-weight:700;">الإجمالي · ' + fmtNum_(shown) + ' قيد' + more + '</td>' +
      '<td></td>' +
      '<td class="num" style="font-weight:700;">' + money_(dr) + '</td>' +
      '<td class="num" style="font-weight:700;">' + money_(cr) + '</td>' +
      '<td style="font-weight:700;' + (Math.abs(diff) < 0.01 ? 'color:#22c55e;' : 'color:#f87171;') + '">' +
        (Math.abs(diff) < 0.01 ? 'متوازن' : ('فرق ' + money_(diff))) + '</td>' +
      '</tr></tfoot>';
  }

  function paint_() {
    var host = document.getElementById('journalWrap');
    if (!host) return;
    host.innerHTML =
      '<div class="card"><div class="table-wrap"><table>' +
      '<thead><tr>' +
        '<th class="num">التاريخ</th><th>رقم القيد</th><th>المرجع</th><th>الحساب</th>' +
        '<th class="num">مدين</th><th class="num">دائن</th><th>البيان</th>' +
      '</tr></thead><tbody>' + rowsHtml_() + '</tbody>' + totalsHtml_() +
      '</table></div></div>';
  }

  function renderJournalPage_() {
    var host = document.getElementById('content');
    if (!host) return;
    var titleEl = document.getElementById('pageTitle'); if (titleEl) titleEl.textContent = 'دفتر اليومية';
    var subEl = document.getElementById('pageSubtitle'); if (subEl) subEl.textContent = 'كل القيود من دفتر اليومية المعتمد — القيد وسطوره';
    host.innerHTML =
      '<div class="card"><div class="card-heading">📔 دفتر اليومية</div>' +
        '<div class="card-desc">كل القيود من دفتر اليومية المعتمد (القيد وسطوره).</div>' +
        '<div class="erp-toolbar" style="margin-top:10px;">' +
          '<div class="field"><label>من تاريخ</label>' +
            '<input type="text" inputmode="numeric" id="jnFrom" placeholder="يوم/شهر/سنة" value="' + esc_(isoToDmy_(jn.from)) + '" oninput="jnSetFrom_(this.value)"></div>' +
          '<div class="field"><label>إلى تاريخ</label>' +
            '<input type="text" inputmode="numeric" id="jnTo" placeholder="يوم/شهر/سنة" value="' + esc_(isoToDmy_(jn.to)) + '" oninput="jnSetTo_(this.value)"></div>' +
          '<div class="field" style="flex:1 1 220px;"><label>بحث</label>' +
            '<input type="text" id="jnQ" placeholder="رقم القيد أو المرجع أو اسم الحساب" value="' + esc_(jn.q) + '" oninput="jnSetQ_(this.value)"></div>' +
          '<div class="field" style="flex:0 0 auto;"><label>&nbsp;</label><button class="btn info-btn" onclick="jnReload_()">📊 عرض</button></div>' +
        '</div>' +
        '<div class="hint" style="margin-top:8px;">الحذف للقيود اليدوية بس — قيد الأرصدة الافتتاحية بيتشال من شاشة الأرصدة، والقيد التابع لمستند بيتلغى من المستند نفسه.</div>' +
      '</div>' +
      '<div id="journalWrap" style="margin-top:18px;"></div>';
    paint_();
    load_();
  }

  window.jnSetFrom_ = function (v) { var iso = dmyToIso_(v); jn.from = iso; };
  window.jnSetTo_ = function (v) { var iso = dmyToIso_(v); jn.to = iso; };
  window.jnSetQ_ = function (v) { jn.q = v || ''; paint_(); };
  window.jnReload_ = function () { jn.loaded = false; paint_(); load_(); };
  function entryById_(id) {
    return jn.rows.filter(function (e) { return e.id === id; })[0] || null;
  }
  window.jnAskDelete_ = function (id) {
    if (!DEL_READY) { toast_(DEL_SOON, 'error'); return; }
    var e = entryById_(id);
    if (!e) return;
    var body = '<div style="font-size:13px;line-height:1.9;">القيد <b>' + esc_(e.no) + '</b> بتاريخ ' + esc_(isoToDmy_(e.date)) + ' هيتشال هو وسطوره.</div>';
    var tr = treasuryLines_(e);
    if (tr.length) {
      body += '<div style="margin-top:10px;font-size:13px;">هيترجع أثر الخزنة:</div><ul style="font-size:13px;margin:6px 18px 0 0;">' +
        tr.map(function (l) {
          return '<li>' + esc_(l.acc) + ': ' + (l.d ? ('كان داخل ' + money_(l.d) + ' → هيتسحب') : ('كان خارج ' + money_(l.c) + ' → هيرجع')) + '</li>';
        }).join('') + '</ul>';
    }
    var canDelete = (e.kind === 'manual');
    var actions = '<button class="btn secondary" onclick="closeModal()">إلغاء</button>' +
      (canDelete ? '<button class="btn danger" onclick="jnDoDelete_(\'' + esc_(e.id) + '\')">حذف</button>' : '');
    if (typeof openModal === 'function') {
      openModal('حذف قيد', 'تأكيد الحذف', body, actions);
    } else if (canDelete && window.confirm('حذف القيد ' + e.no + '؟')) {
      window.jnDoDelete_(e.id);
    }
  };
  window.jnDoDelete_ = async function (id) {
    var e = entryById_(id);
    try {
      var r = await supabaseClient.rpc('rpc_delete_journal_entry_by_header', { p_header_id: id });
      if (r.error) throw r.error;
      try { if (typeof closeModal === 'function') closeModal(); } catch (_) {}
      toast_('اتحذف القيد ' + ((e && e.no) || '') + ' وسطوره');
      jn.loaded = false; paint_(); load_();
    } catch (err) {
      try { if (typeof closeModal === 'function') closeModal(); } catch (_) {}
      errToast_(err);
    }
  };

  var origNavigate = window.navigate;
  if (typeof origNavigate === 'function') {
    window.navigate = function (key) {
      if (key === 'journal') {
        try { state.currentPage = key; } catch (e) {}
        document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.dataset.key === key); });
        try { sessionStorage.setItem('lastPage_', key); } catch (e) {}
        try { renderJournalPage_(); } catch (e) { errToast_(e); }
        return;
      }
      return origNavigate.apply(this, arguments);
    };
  }
  window.renderJournalPage = renderJournalPage_;
  try { PAGE_META.journal = ['دفتر اليومية', 'كل القيود من دفتر اليومية المعتمد — القيد وسطوره']; } catch (e) {}
})();
