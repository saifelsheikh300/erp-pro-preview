// ============================================================
// ui.js — ضبط شكل ERPNext على الشاشات (شكل بحت، بدون أي منطق)
//  • استايلات مشتركة: رأس صفحة، فلاتر، جدول، شريط صفحات، فورم بتابات وشريط حالة
//  • سايدبار بالموديولات: كل موديول قابل للفتح والقفل، والحالة بتتحفظ
//  • مفيش أي تعديل على app.js — بس استايل + تزيين الـDOM بعد الرسم
// ============================================================
(function () {
  if (window.__erpUiPatch) return;
  window.__erpUiPatch = true;

  var css = ''
    + '.ex-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px;}'
    + '.ex-head .ex-ttl{font-size:20px;font-weight:800;letter-spacing:-.2px;}'
    + '.ex-head .ex-sub{font-size:12px;opacity:.6;}'
    + '.ex-head .ex-actions{margin-inline-start:auto;display:flex;gap:8px;align-items:center;}'
    + '.ex-btn{border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;border-radius:8px;padding:7px 12px;font-size:13px;cursor:pointer;font-family:inherit;}'
    + '.ex-btn:hover{background:rgba(255,255,255,.09);}'
    + '.ex-btn.primary{background:var(--accent,#e94560);border-color:transparent;color:#fff;font-weight:700;}'
    + '.ex-btn.primary:hover{filter:brightness(1.08);}'
    + '.ex-btn.danger{background:#b91c1c;border-color:transparent;color:#fff;}'
    + '.ex-btn:disabled{opacity:.4;cursor:not-allowed;}'
    + '.ex-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 12px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:rgba(255,255,255,.02);margin-bottom:12px;}'
    + '.ex-bar input[type=text],.ex-bar select,.ex-bar input[type=number]{padding:7px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.25);color:inherit;font-family:inherit;font-size:13px;}'
    + '.ex-bar .ex-lbl{font-size:12px;opacity:.6;margin-inline-end:2px;}'
    + '.ex-bar .cs-wrap{max-width:230px;min-width:170px;flex:0 0 auto;}'
    + '.ex-grid .cs-wrap{width:100%;}'
    + '.ex-bar input[type=text]{min-width:200px;}'
    + '.ex-tbl{width:100%;border-collapse:collapse;font-size:13px;}'
    + '.ex-tbl thead th{position:sticky;top:0;z-index:2;background:rgba(255,255,255,.06);text-align:right;font-weight:700;font-size:12px;letter-spacing:.2px;padding:10px 10px;border-bottom:1px solid rgba(255,255,255,.1);white-space:nowrap;}'
    + '.ex-tbl thead th.sortable{cursor:pointer;user-select:none;}'
    + '.ex-tbl thead th.sortable:hover{background:rgba(255,255,255,.1);}'
    + '.ex-tbl tbody td{padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:middle;}'
    + '.ex-tbl tbody tr:hover{background:rgba(255,255,255,.035);}'
    + '.ex-tbl tbody tr:nth-child(even){background:rgba(255,255,255,.015);}'
    + '.ex-tbl tbody tr:nth-child(even):hover{background:rgba(255,255,255,.045);}'
    + '.ex-tbl td.num,.ex-tbl th.num{text-align:left;font-variant-numeric:tabular-nums;white-space:nowrap;}'
    + '.ex-tbl tfoot td{padding:10px;border-top:2px solid rgba(255,255,255,.12);font-weight:700;}'
    + '.ex-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid transparent;}'
    + '.ex-pill.ok{background:rgba(34,197,94,.14);color:#4ade80;border-color:rgba(34,197,94,.3);}'
    + '.ex-pill.warn{background:rgba(248,113,113,.14);color:#f87171;border-color:rgba(248,113,113,.3);}'
    + '.ex-pill.draft{background:rgba(148,163,184,.16);color:#cbd5e1;border-color:rgba(148,163,184,.3);}'
    + '.ex-pager{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 2px;font-size:12px;opacity:.9;}'
    + '.ex-pager .sp{opacity:.65;}'
    + '.ex-form-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;}'
    + '.ex-form-head .ex-doc{font-size:18px;font-weight:800;}'
    + '.ex-tabs{display:flex;gap:2px;border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:14px;flex-wrap:wrap;}'
    + '.ex-tab{padding:9px 16px;font-size:13px;cursor:pointer;border:0;background:transparent;color:inherit;opacity:.65;border-bottom:2px solid transparent;font-family:inherit;}'
    + '.ex-tab:hover{opacity:.9;}'
    + '.ex-tab.active{opacity:1;font-weight:700;border-bottom-color:var(--accent,#e94560);}'
    + '.ex-pane{display:none;}'
    + '.ex-pane.active{display:block;}'
    + '.ex-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px 18px;}'
    + '.ex-grid .field{margin:0;}'
    + '.ex-form-foot{display:flex;gap:10px;align-items:center;margin-top:20px;padding-top:14px;border-top:1px solid rgba(255,255,255,.1);}'
    + '.ex-form-foot .sp{margin-inline-start:auto;font-size:12px;opacity:.6;}'
    + '.ex-kv{display:grid;grid-template-columns:1fr auto;gap:8px 18px;font-size:13px;max-width:420px;}'
    + '.ex-kv .k{opacity:.65;}'
    + '.ex-nav-group{margin:2px 0;}'
    + '.ex-nav-group>.ex-nav-h{display:flex;align-items:center;gap:6px;cursor:pointer;user-select:none;}'
    + '.ex-nav-group>.ex-nav-h .ex-chev{font-size:10px;opacity:.55;transition:transform .15s;}'
    + '.ex-nav-group.closed>.ex-nav-h .ex-chev{transform:rotate(-90deg);}'
    + '.ex-nav-group.closed>.nav-item{display:none;}'
    + '.nav-item{border-radius:8px;}'
    + '.nav-item.active{box-shadow:inset 3px 0 0 var(--accent,#e94560);}'
    + '#navList{padding-inline-end:4px;}'
    + '.ex-pager select{width:auto!important;min-width:74px;flex:0 0 auto;}'
    + '.ex-pager .cs-wrap{max-width:100px;min-width:86px;flex:0 0 auto;}'
    + '.subtabs{display:flex;gap:2px;border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:14px;flex-wrap:wrap;background:transparent;padding:0;border-radius:0;}'
    + '.subtab{padding:9px 16px;font-size:13px;border-radius:0;background:transparent!important;color:inherit!important;opacity:.65;border-bottom:2px solid transparent;font-weight:400;}'
    + '.subtab:hover{opacity:.9;}'
    + '.subtab.active{opacity:1;font-weight:700;border-bottom-color:var(--accent,#e94560);box-shadow:none;}'
    + '.ex-kv .num{font-variant-numeric:tabular-nums;}'
    // شاشة المخزون: نفس شكل الشريط والأزرار المضبوطة
    + '.erp-toolbar{padding:10px 12px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:rgba(255,255,255,.02);gap:10px;align-items:flex-end;}'
    + '.erp-toolbar .field label{font-size:11px;opacity:.62;margin-bottom:3px;}'
    + '.erp-toolbar .hint{font-size:12px;opacity:.7;}'
    + '.card-row{justify-content:flex-start!important;gap:8px;}'
    + '.card-row .btn{flex:0 0 auto!important;padding:7px 12px;font-size:13px;border-radius:8px;}'
    + '.card-row .btn.success{background:var(--accent,#e94560);border-color:transparent;color:#fff;font-weight:700;}'
    + '.erp-chips{margin:0 0 8px;}'
    + '.erp-list{margin-top:10px;}'
    + '.erp-footer{border-top:1px solid rgba(255,255,255,.08);margin-top:6px;}';
  var st = document.createElement('style');
  st.id = 'erpUiStyles';
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- سايدبار: موديولات قابلة للفتح والقفل ----------
  var COLLAPSE_KEY = 'navGroupsClosed_';
  var closed = {};
  try { closed = JSON.parse(localStorage.getItem(COLLAPSE_KEY) || '{}') || {}; } catch (e) { closed = {}; }

  function decorateSidebar_() {
    var nav = document.getElementById('navList');
    if (!nav || nav.getAttribute('data-ex') === '1') return;
    nav.setAttribute('data-ex', '1');
    var nodes = Array.prototype.slice.call(nav.children);
    var current = null;
    nodes.forEach(function (el) {
      if (el.classList.contains('nav-section-label')) {
        var group = document.createElement('div');
        group.className = 'ex-nav-group';
        var key = (el.textContent || '').trim();
        group.setAttribute('data-g', key);
        if (closed[key]) group.classList.add('closed');
        var head = document.createElement('div');
        head.className = 'ex-nav-h';
        head.innerHTML = '<span class="ex-chev">▾</span><span class="nav-section-label" style="margin:0;">' + (el.textContent || '') + '</span>';
        head.addEventListener('click', function () {
          group.classList.toggle('closed');
          closed[key] = group.classList.contains('closed');
          try { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(closed)); } catch (e) {}
        });
        group.appendChild(head);
        nav.insertBefore(group, el);
        el.parentNode.removeChild(el);
        current = group;
        return;
      }
      if (current && el.classList && el.classList.contains('nav-item')) {
        current.appendChild(el);
      }
    });
  }

  var origSidebar = window.renderSidebar;
  if (typeof origSidebar === 'function') {
    window.renderSidebar = function () {
      var r = origSidebar.apply(this, arguments);
      try {
        var nav = document.getElementById('navList');
        if (nav) nav.removeAttribute('data-ex');
        decorateSidebar_();
      } catch (e) {}
      return r;
    };
  }
  try { decorateSidebar_(); } catch (e) {}

  // ---------- المخاطبة بالمذكّر: تحويل أوامر المؤنث في النصوص ----------
  // (app.js مش بنلمسه، فالتصحيح بيتم على النص المعروض نفسه)
  var AR = '\\u0621-\\u064A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED';
  var FEM = [
    ['اسيبيها', 'اتركها'], ['سيبيها', 'اتركها'],
    ['اسيبي', 'اترك'], ['تختاري', 'تختار'], ['تضيفي', 'تضيف'], ['تفتحي', 'تفتح'],
    ['تكتبي', 'تكتب'], ['تشوفي', 'تشوف'], ['تسيبي', 'تسيب'], ['تجيبي', 'تجيب'],
    ['تكملي', 'تكمل'], ['تفلتري', 'تفلتر'], ['تروحي', 'تروح'], ['تحبي', 'تحب'],
    ['عايزة', 'عايز'], ['انتي', 'انت'], ['عليكي', 'عليك'], ['ليكي', 'ليك'],
    ['اختاري', 'اختر'], ['اضغطي', 'اضغط'], ['احفظي', 'احفظ'], ['اكتبي', 'اكتب'],
    ['حددي', 'حدّد'], ['اعملي', 'اعمل'], ['راجعي', 'راجع'], ['افتحي', 'افتح'],
    ['سجّلي', 'سجّل'], ['ابحثي', 'ابحث'], ['كمّلي', 'كمّل'], ['دوسي', 'دوس'],
    ['شوفي', 'شوف'], ['قفلي', 'اقفل'], ['تعالي', 'تعال'], ['هاتي', 'هات'],
    ['قولي', 'قول'], ['بصي', 'بص'], ['خدي', 'خد'], ['ضيفي', 'أضف'],
    ['سيبي', 'اترك'], ['حطي', 'حط']
  ];
  // كل استبدال على كلمة كاملة بس — مش على جزء من كلمة أطول
  function wordRe_(w) {
    return new RegExp('(^|[^' + AR + '])' + w + '(?![' + AR + '])', 'g');
  }
  var FEM_RE = FEM.map(function (pair) { return { re: wordRe_(pair[0]), to: pair[1] }; });
  function fixFem_(str) {
    if (!str || !/[\u0600-\u06FF]/.test(str)) return str;
    var out = str;
    for (var i = 0; i < FEM_RE.length; i++) {
      out = out.replace(FEM_RE[i].re, '$1' + FEM_RE[i].to);
    }
    // «دوري» فعل أمر بس — «جرد دوري» كلمة محاسبية سليمة، و«دوريات» مش بتتطابق (حدود كلمة)
    var durRe = new RegExp('(^|[^' + AR + '])(دوري)(?![' + AR + '])', 'g');
    out = out.replace(durRe, function (m, pre, word, offset) {
      var before = out.slice(Math.max(0, offset - 8), offset + pre.length);
      if (/جرد\s*$/.test(before)) return m;
      return pre + 'دوّر';
    });
    return out;
  }
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };
  function fixNode_(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      var p = node.parentNode;
      if (p && SKIP_TAGS[p.nodeName]) return;
      var t = node.nodeValue;
      var f = fixFem_(t);
      if (f !== t) node.nodeValue = f;
      return;
    }
    if (node.nodeType !== 1) return;
    if (SKIP_TAGS[node.nodeName]) return;
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (a) {
      var v = node.getAttribute && node.getAttribute(a);
      if (v) { var nv = fixFem_(v); if (nv !== v) node.setAttribute(a, nv); }
    });
    if (node.nodeName === 'INPUT' && (node.type === 'button' || node.type === 'submit')) {
      var vv = node.value; var nvv = fixFem_(vv);
      if (nvv !== vv) node.value = nvv;
    }
    for (var i = 0; i < node.childNodes.length; i++) fixNode_(node.childNodes[i]);
  }
  var pending = false;
  function scheduleFix_() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { fixNode_(document.body); } catch (e) {}
    });
  }
  try {
    var mo = new MutationObserver(function () { scheduleFix_(); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    scheduleFix_();
  } catch (e) {}

  window.exTabs_ = function (btn, paneId) {
    var bar = btn.parentNode;
    Array.prototype.forEach.call(bar.querySelectorAll('.ex-tab'), function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    var host = bar.parentNode;
    Array.prototype.forEach.call(host.querySelectorAll('.ex-pane'), function (p) { p.classList.remove('active'); });
    var pane = document.getElementById(paneId);
    if (pane) pane.classList.add('active');
  };
})();
