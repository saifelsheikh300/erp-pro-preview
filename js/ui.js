// ============================================================
// ui.js v2 — شكل ERPNext/أودو: سطح مكتب + سايدبار بالموديولات + ثيم فاتح سليم
//  • الألوان كلها في مكان واحد (PAL) — اختيار الثيم = سطر واحد
//  • سطح المكتب: بلاطات موديولات، والضغط على موديول يفتح شاشاته
//  • السايدبار: مجموعات موديولات قابلة للفتح والقفل، والحالة بتتحفظ
//  • مفيش أي تعديل على app.js — استايل + تزيين الـDOM بعد الرسم
// ============================================================
(function () {
  if (window.__erpUiPatch) return;
  window.__erpUiPatch = true;

  // ---------- ١) لوحة الألوان: مكان واحد لكل ألوان الواجهة ----------
  var PAL = {
    dark: {
      panel: 'oklch(0.205 0 0)', panelSolid: 'oklch(0.205 0 0)',
      border: 'oklch(0.341 0 0)', borderStrong: 'oklch(0.439 0 0)',
      btnBg: 'oklch(0.205 0 0)', btnHover: 'oklch(0.275 0 0)',
      inputBg: 'oklch(0.168 0 0)', thBg: 'oklch(0.245 0 0)',
      rowAlt: 'oklch(0.215 0 0)', rowHover: 'oklch(0.255 0 0)',
      muted: 'oklch(0.683 0 0)', strong: 'oklch(0.946 0 0)',
      okBg: 'oklch(0.277 0.052 161.616)', okFg: 'oklch(0.816 0.12 155.416)', okBd: 'oklch(0.425 0.101 155.32)',
      warnBg: 'oklch(0.276 0.093 25.823)', warnFg: 'oklch(0.772 0.118 19.495)', warnBd: 'oklch(0.438 0.153 26.273)',
      draftBg: 'oklch(0.245 0 0)', draftFg: 'oklch(0.83 0 0)', draftBd: 'oklch(0.341 0 0)',
      navLabel: 'oklch(0.683 0 0)', tileBg: 'oklch(0.205 0 0)', tileHover: 'oklch(0.255 0 0)',
      primary: 'oklch(0.641 0.186 251.565)', primaryHover: 'oklch(0.587 0.174 252.167)', primarySoft: 'oklch(0.309 0.104 256.771)',
      infoBg: 'oklch(0.309 0.104 256.771)', infoFg: 'oklch(0.88 0.061 242.553)', infoBd: 'oklch(0.477 0.149 253.403)',
      convBg: 'oklch(0.277 0.052 161.616)', convFg: 'oklch(0.816 0.12 155.416)', convBd: 'oklch(0.425 0.101 155.32)',
      mutedBg: 'oklch(0.245 0 0)', mutedFg: 'oklch(0.83 0 0)', mutedBd: 'oklch(0.341 0 0)',
      faintBg: 'oklch(0.276 0.093 25.823)', faintFg: 'oklch(0.772 0.118 19.495)', faintBd: 'oklch(0.438 0.153 26.273)'
    },
    light: {
      panel: '#ffffff', panelSolid: '#ffffff',
      border: 'oklch(0.946 0 0)', borderStrong: 'oklch(0.913 0 0)',
      btnBg: '#ffffff', btnHover: 'oklch(0.979 0 0)',
      inputBg: '#ffffff', thBg: 'oklch(0.979 0 0)',
      rowAlt: '#ffffff', rowHover: 'oklch(0.979 0 0)',
      muted: 'oklch(0.586 0 0)', strong: 'oklch(0.205 0 0)',
      okBg: 'oklch(0.976 0.014 155.594)', okFg: 'oklch(0.57 0.119 158.092)', okBd: 'oklch(0.908 0.07 154.3)',
      warnBg: 'oklch(0.978 0.011 17.34)', warnFg: 'oklch(0.556 0.198 26.552)', warnBd: 'oklch(0.915 0.044 17.978)',
      draftBg: 'oklch(0.964 0 0)', draftFg: 'oklch(0.439 0 0)', draftBd: 'oklch(0.946 0 0)',
      navLabel: 'oklch(0.439 0 0)', tileBg: '#ffffff', tileHover: 'oklch(0.979 0 0)',
      primary: 'oklch(0.641 0.186 251.565)', primaryHover: 'oklch(0.587 0.174 252.167)', primarySoft: 'oklch(0.976 0.011 243.65)',
      infoBg: 'oklch(0.976 0.011 243.65)', infoFg: 'oklch(0.561 0.168 252.355)', infoBd: 'oklch(0.925 0.039 243.489)',
      convBg: 'oklch(0.976 0.014 155.594)', convFg: 'oklch(0.57 0.119 158.092)', convBd: 'oklch(0.908 0.07 154.3)',
      mutedBg: 'oklch(0.964 0 0)', mutedFg: 'oklch(0.439 0 0)', mutedBd: 'oklch(0.913 0 0)',
      faintBg: 'oklch(0.978 0.011 17.34)', faintFg: 'oklch(0.556 0.198 26.552)', faintBd: 'oklch(0.915 0.044 17.978)'
    }
  };
  function vars_(p) {
    return Object.keys(p).map(function (k) {
      return '--ex-' + k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }) + ':' + p[k] + ';';
    }).join('');
  }

  var css = ''
    // ===== الألوان كمتغيرات =====
    + ':root{' + vars_(PAL.dark) + '}'
    + 'body[data-theme="light"]{' + vars_(PAL.light) + '}'
    // ===== رأس الصفحة =====
    + '.ex-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px;}'
    + '.ex-head .ex-ttl{font-size:20px;font-weight:800;letter-spacing:-.2px;color:var(--ex-strong);}'
    + '.ex-head .ex-sub{font-size:12px;color:var(--ex-muted);}'
    + '.ex-head .ex-actions{margin-inline-start:auto;display:flex;gap:8px;align-items:center;}'
    // ===== أزرار =====
    + '.ex-btn{border:1px solid var(--ex-border-strong);background:var(--ex-btnBg);color:inherit;border-radius:8px;padding:7px 12px;font-size:13px;cursor:pointer;font-family:inherit;}'
    + '.ex-btn:hover{background:var(--ex-btnHover);}'
    + '.ex-btn.primary{background:var(--ex-primary,#dd5b64);border-color:transparent;color:#fff;font-weight:700;}.ex-btn.primary:hover{background:var(--ex-primary-hover,#c94a54);}'
    + '.ex-btn.primary:hover{filter:brightness(1.08);}'
    + '.ex-btn.danger{background:#b91c1c;border-color:transparent;color:#fff;}'
    + '.ex-btn:disabled{opacity:.4;cursor:not-allowed;}'
    // ===== شريط الفلاتر =====
    + '.ex-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 12px;border:1px solid var(--ex-border);border-radius:10px;background:var(--ex-panel);margin-bottom:12px;width:100%;box-sizing:border-box;justify-content:flex-start;}.ex-bar input::placeholder{color:var(--ex-muted);opacity:1;}.erp-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--ex-border);border-radius:10px;background:var(--ex-panel);margin-bottom:12px;}.erp-toolbar .field{margin:0;}.erp-toolbar .field label{font-size:12px;color:var(--ex-muted);}.erp-toolbar select{padding:7px 10px;border-radius:8px;border:1px solid var(--ex-border-strong);background:var(--ex-inputBg);color:inherit;font-family:inherit;font-size:13px;}.erp-toolbar .hint{font-size:12px;color:var(--ex-muted);}'
    + '.ex-bar input[type=text],.ex-bar select,.ex-bar input[type=number]{padding:7px 10px;border-radius:8px;border:1px solid var(--ex-border-strong);background:var(--ex-inputBg);color:inherit;font-family:inherit;font-size:13px;}'
    + '.ex-bar .ex-lbl{font-size:12px;color:var(--ex-muted);margin-inline-end:2px;}.ex-bar select,.erp-toolbar select{display:inline-block!important;width:auto!important;min-width:170px;height:34px;visibility:visible!important;}'
    + '.ex-bar .cs-wrap{max-width:230px;min-width:170px;flex:0 0 auto;}'
    + '.ex-grid .cs-wrap{width:100%;}'
    + '.ex-bar input[type=text]{min-width:200px;}'
    // ===== الجدول =====
    + '.ex-tbl{width:100%;border-collapse:collapse;font-size:13px;}'
    + '.ex-tbl thead th{position:sticky;top:0;z-index:2;background:var(--ex-thBg);color:var(--ex-muted);text-align:right;font-weight:700;font-size:12px;letter-spacing:.2px;padding:10px 10px;border-bottom:1px solid var(--ex-border);white-space:nowrap;}'
    + '.ex-tbl thead th.sortable{cursor:pointer;user-select:none;}'
    + '.ex-tbl thead th.sortable:hover{background:var(--ex-rowHover);}'
    + '.ex-tbl tbody td{padding:9px 10px;border-bottom:1px solid var(--ex-border);vertical-align:middle;}'
    + '.ex-tbl tbody tr:hover{background:var(--ex-rowHover);}'
    + '.ex-tbl tbody tr:nth-child(even){background:var(--ex-rowAlt);}'
    + '.ex-tbl tbody tr:nth-child(even):hover{background:var(--ex-rowHover);}'
    + '.ex-tbl td.num,.ex-tbl th.num{text-align:left;font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:700;}'
    + '.ex-tbl tfoot td{padding:10px;border-top:2px solid var(--ex-border-strong);font-weight:700;}'
    // ===== بادجات: أخضر/أحمر للأرقام والحالات بس =====
    + '.ex-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid transparent!important;box-shadow:none!important;line-height:1.6;}'
    + '.ex-pill.ok{background:var(--ex-ok-bg)!important;color:var(--ex-ok-fg)!important;border-color:var(--ex-ok-bd)!important;}'
    + '.ex-pill.warn{background:var(--ex-warn-bg)!important;color:var(--ex-warn-fg)!important;border-color:var(--ex-warn-bd)!important;}'
    + '.ex-pill.draft{background:var(--ex-draft-bg)!important;color:var(--ex-draft-fg)!important;border-color:var(--ex-draft-bd)!important;}.ex-pill.info{background:var(--ex-info-bg)!important;color:var(--ex-info-fg)!important;border-color:var(--ex-info-bd)!important;}.ex-pill.conv{background:var(--ex-conv-bg)!important;color:var(--ex-conv-fg)!important;border-color:var(--ex-conv-bd)!important;}.ex-pill.muted{background:var(--ex-muted-bg)!important;color:var(--ex-muted-fg)!important;border-color:var(--ex-muted-bd)!important;}.ex-pill.faint{background:var(--ex-faint-bg)!important;color:var(--ex-faint-fg)!important;border-color:var(--ex-faint-bd)!important;}'
    // ===== شريط الصفحات =====
    + '.ex-pager{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 2px;font-size:12px;}'
    + '.ex-pager .sp{color:var(--ex-muted);}'
    + '.ex-pager select{width:auto!important;min-width:74px;flex:0 0 auto;}'
    + '.ex-pager .cs-wrap{max-width:100px;min-width:86px;flex:0 0 auto;}'
    // ===== فورم =====
    + '.ex-form-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;}'
    + '.ex-form-head .ex-doc{font-size:18px;font-weight:800;}'
    + '.ex-tabs{display:flex;gap:2px;border-bottom:1px solid var(--ex-border);margin-bottom:14px;flex-wrap:wrap;}'
    + '.ex-tab{padding:9px 16px;font-size:13px;cursor:pointer;border:0;background:transparent;color:inherit;opacity:.65;border-bottom:2px solid transparent;font-family:inherit;}'
    + '.ex-tab:hover{opacity:.9;}'
    + '.ex-tab.active{opacity:1;font-weight:700;border-bottom-color:var(--ex-primary,#dd5b64);}'
    + '.ex-pane{display:none;}'
    + '.ex-pane.active{display:block;}'
    + '.ex-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px 18px;}'
    + '.ex-grid .field{margin:0;}'
    + '.ex-form-foot{display:flex;gap:10px;align-items:center;margin-top:20px;padding-top:14px;border-top:1px solid var(--ex-border);}'
    + '.ex-form-foot .sp{margin-inline-start:auto;font-size:12px;color:var(--ex-muted);}'
    + '.ex-kv{display:grid;grid-template-columns:1fr auto;gap:8px 18px;font-size:13px;max-width:420px;}'
    + '.ex-kv .k{color:var(--ex-muted);}'
    + '.ex-kv .num{font-variant-numeric:tabular-nums;}'
    + '.subtabs{display:flex;gap:2px;border-bottom:1px solid var(--ex-border);margin-bottom:14px;flex-wrap:wrap;background:transparent;padding:0;border-radius:0;}'
    + '.subtab{padding:9px 16px;font-size:13px;border-radius:0;background:transparent!important;color:inherit!important;opacity:.65;border-bottom:2px solid transparent;font-weight:400;}'
    + '.subtab:hover{opacity:.9;}'
    + '.subtab.active{opacity:1;font-weight:700;border-bottom-color:var(--accent,#4c8bf5);box-shadow:none;}'
    // ===== شاشة المخزون =====
    + '.erp-toolbar{padding:10px 12px;border:1px solid var(--ex-border);border-radius:10px;background:var(--ex-panel);gap:10px;align-items:flex-end;}'
    + '.erp-toolbar .field label{font-size:11px;color:var(--ex-muted);margin-bottom:3px;}'
    + '.erp-toolbar .hint{font-size:12px;color:var(--ex-muted);}'
    + '.card-row{justify-content:flex-start!important;gap:8px;}'
    + '.card-row .btn{flex:0 0 auto!important;padding:7px 12px;font-size:13px;border-radius:8px;}'
    + '.card-row .btn.success{background:var(--accent,#4c8bf5);border-color:transparent;color:#fff;font-weight:700;}'
    + '.erp-chips{margin:0 0 8px;}'
    + '.erp-list{margin-top:10px;}'
    + '.erp-footer{border-top:1px solid var(--ex-border);margin-top:6px;}'
    // ===== السايدبار: مجموعات موديولات =====
    + '#navList{padding-inline-end:4px;}'
    + '.ex-nav-group{margin:2px 0 6px;}'
    + '.ex-nav-h{display:flex;align-items:center;gap:6px;cursor:pointer;user-select:none;padding:6px 8px;border-radius:8px;}'
    + '.ex-nav-h:hover{background:var(--ex-tile-hover);}'
    + '.ex-nav-h .ex-chev{font-size:10px;color:var(--ex-nav-label);transition:transform .15s;display:inline-block;}'
    + '.ex-nav-h .ex-gh-label{font-size:11px;font-weight:800;letter-spacing:.3px;color:var(--ex-nav-label);}'
    + '.ex-nav-h .ex-gh-ico{font-size:13px;opacity:.85;}'
    + '.ex-nav-group.closed .ex-chev{transform:rotate(-90deg);}'
    + '.ex-nav-group.closed>.ex-nav-body{display:none;}'
    + '.ex-nav-body{padding-inline-start:4px;}'
    + '.nav-item{border-radius:8px;}'
    + '.nav-item.active{box-shadow:inset 3px 0 0 var(--accent,#4c8bf5);}'
    + 'body.ex-noside #sidebar{display:none!important;}'
    + '.ex-ws{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start;}'
    + '@media (max-width:900px){.ex-ws{grid-template-columns:1fr;}}'
    + '.ex-ws-card{border:1px solid var(--ex-border);border-radius:8px;background:var(--ex-panel-solid);overflow:hidden;}'
    + '.ex-ws-h{padding:10px 14px;font-size:12.5px;font-weight:700;color:var(--ex-strong);border-bottom:1px solid var(--ex-border);background:var(--ex-th-bg);}'
    + '.ex-ws-body{padding:6px 0;}'
    + '.ex-ws-item{display:flex;align-items:center;gap:10px;padding:9px 14px;cursor:pointer;font-size:13px;color:var(--ex-strong);}'
    + '.ex-ws-item:hover{background:var(--ex-primary-soft);}'
    + '.ex-ws-n{width:20px;height:20px;border-radius:5px;background:var(--ex-th-bg);color:var(--ex-muted);font-size:11px;display:flex;align-items:center;justify-content:center;flex:0 0 20px;}'
    + '.ex-ws-ico{font-size:14px;}'
    + '#content{font-size:13px;}'
    + '#content .ex-tbl{border-collapse:collapse;width:100%;}'
    + '#content .ex-tbl thead th{font-weight:600;}'
    + '.ex-nav-mod{display:flex;align-items:center;gap:8px;padding:10px 14px 8px;font-size:14px;font-weight:800;color:var(--ex-strong);}'
    + '.ex-nav-back{display:flex;align-items:center;gap:6px;margin:8px 10px 4px;padding:7px 10px;border:1px solid var(--ex-border);border-radius:8px;font-size:12px;color:var(--ex-muted);cursor:pointer;}'
    + '.ex-nav-back:hover{background:var(--ex-btn-hover);color:var(--ex-strong);}'
    // ===== سطح المكتب =====
    + '.ex-desk{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;}'
    + '.ex-mod{background:var(--ex-tile-bg);border:1px solid var(--ex-border);border-radius:14px;padding:16px 14px;cursor:pointer;transition:transform .12s,background .12s,border-color .12s;text-align:center;}'
    + '.ex-mod:hover{background:var(--ex-tile-hover);border-color:var(--ex-border-strong);transform:translateY(-1px);}'
    + '.ex-mod .ex-mod-ico{font-size:24px;line-height:1;}'
    + '.ex-mod .ex-mod-name{font-weight:800;font-size:14px;margin-top:8px;color:var(--ex-strong);}'
    + '.ex-mod .ex-mod-sub{font-size:11px;color:var(--ex-muted);margin-top:3px;}'
    + '.ex-mod.soon{opacity:.5;cursor:not-allowed;}'
    + '.ex-mod.soon:hover{transform:none;background:var(--ex-tile-bg);border-color:var(--ex-border);}'
    + '.ex-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;}'
    + '.ex-tile{background:var(--ex-tile-bg);border:1px solid var(--ex-border);border-radius:12px;padding:14px;cursor:pointer;display:flex;align-items:center;gap:10px;transition:background .12s,border-color .12s;}'
    + '.ex-tile:hover{background:var(--ex-tile-hover);border-color:var(--ex-border-strong);}'
    + '.ex-tile .ex-t-ico{font-size:18px;}'
    + '.ex-tile .ex-t-lbl{font-size:13px;font-weight:700;color:var(--ex-strong);}'
    + '.ex-crumb{display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:12px;color:var(--ex-muted);}'
    + '.ex-crumb a{color:var(--accent,#4c8bf5);cursor:pointer;text-decoration:none;font-weight:700;}'
    + '.ex-desk-sec{margin:18px 0 8px;font-size:12px;font-weight:800;color:var(--ex-muted);letter-spacing:.3px;}';
    + '#content .card{background:var(--ex-panel);border:1px solid var(--ex-border);border-radius:14px;box-shadow:none;}'
    + '#content .card-heading{font-size:15px;font-weight:800;color:var(--ex-strong);letter-spacing:-.1px;margin-bottom:10px;padding:0 0 10px;border-bottom:1px solid var(--ex-border);}'
    + '#content .table-wrap{border:1px solid var(--ex-border);border-radius:12px;background:transparent;overflow:hidden;}'
    + '#content .table-wrap table{width:100%;border-collapse:collapse;font-size:13px;}'
    + '#content .btn{border-radius:8px;font-family:inherit;font-size:13px;}'
    + '#content .btn.secondary{background:var(--ex-btnBg);border:1px solid var(--ex-border-strong);color:inherit;}'
    + '#content .field label{font-size:11px;color:var(--ex-muted);}'
    + '#content input[type=text],#content input[type=number],#content input[type=date],#content input[type=datetime-local],#content select,#content textarea{border-radius:8px;}'
    + '#content .pill{border-radius:999px;font-size:11px;font-weight:700;padding:2px 9px;display:inline-block;}'
    + '#content .empty-state{color:var(--ex-muted);}'
  var st = document.createElement('style');
  st.id = 'erpUiStyles';
  st.textContent = css;

    // ===== Frappe / ERPNext exact shape tokens =====
    + 'html,body{font-family:"Inter","Inter Variable",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;'
    + 'font-size:13px;line-height:1.35;letter-spacing:.02em;color:var(--ex-strong);background:oklch(0.979 0 0);}'
    + '.ex-btn{height:28px;padding:0 10px;border-radius:6px;font-size:12px;font-weight:500;box-shadow:none;}'
    + '.ex-btn.primary{background:var(--ex-primary);border-color:var(--ex-primary);color:#fff;font-weight:500;}'
    + '.ex-btn.primary:hover{background:var(--ex-primary-hover);filter:none;}'
    + '.ex-bar,.doc-panel,.erp-section,.doc-side{border-radius:8px;}'
    + '.ex-tbl thead th{height:30px;font-size:11px;font-weight:600;letter-spacing:0;padding:0 10px;}'
    + '.ex-tbl td{height:30px;font-size:13px;padding:0 10px;}'
    + '.ex-tbl td.num,.ex-tbl th.num{font-weight:500;}'
    + '.ex-tile{border-radius:8px;padding:12px;}'
    + '.ex-ico,.ex-tile-ico,.ex-nav-ico,.ex-ttl-ico{filter:grayscale(1);opacity:.72;}'
    + '.erp-field input,.erp-field select{border-radius:6px;border:1px solid var(--ex-border);}'

    // ===== Frappe navbar / type =====
    + 'html body,html body *{font-family:"Inter",system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif !important;}'
    + '.header{height:48px !important;background:#fff !important;border-bottom:1px solid var(--ex-border) !important;box-shadow:none !important;}'
    + '.ex-user-chip{background:transparent !important;border:0 !important;padding:0 !important;}'
    + '.header .avatar,.header .user-avatar,.header .ex-avatar,.header .ex-user-chip>span:first-child{background:oklch(0.913 0 0) !important;color:oklch(0.205 0 0) !important;box-shadow:none !important;}'
    + '.header .badge,.header .notif-badge{background:oklch(0.595 0.208 26.283) !important;color:#fff !important;border:0 !important;}'
    + '.header .header-right>*:not(.ex-user-chip),.ex-tile,.doc-empty-ico,.doc-empty{filter:grayscale(1);}'
    + '#pageTitle,.ex-ttl,h1{font-size:20px !important;font-weight:600 !important;letter-spacing:0 !important;}'
    + '#pageSubtitle,.ex-sub{font-size:12px !important;color:var(--ex-muted) !important;}'

    + '.ex-navbar{height:48px !important;min-height:48px !important;background:#fff !important;border-bottom:1px solid var(--ex-border) !important;box-shadow:none !important;}'
    + '.user-avatar{background:oklch(0.913 0 0) !important;color:oklch(0.205 0 0) !important;box-shadow:none !important;border:0 !important;}'
    + '.header-right>*:not(.ex-user-chip){filter:grayscale(1);}'
  document.head.appendChild(st);
  // ---------- طبقة Frappe/ERPNext الرسمية (style منفصل) ----------
  (function () {
    var s2 = document.createElement('style');
    s2.textContent = [
      'html body,html body *{font-family:"Inter",system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif !important;}',
      '.ex-navbar{height:48px !important;min-height:48px !important;background:#fff !important;border-bottom:1px solid var(--ex-border) !important;box-shadow:none !important;}',
      '.user-avatar{background:oklch(0.913 0 0) !important;color:oklch(0.205 0 0) !important;box-shadow:none !important;border:0 !important;}',
      '.header-right>*:not(.ex-user-chip){filter:grayscale(1);}',
      '.ex-btn{height:28px !important;padding:0 10px !important;border-radius:6px !important;font-size:12px !important;font-weight:500 !important;box-shadow:none !important;}',
      '.ex-btn.primary{background:var(--ex-primary) !important;border-color:var(--ex-primary) !important;color:#fff !important;font-weight:500 !important;}',
      '.ex-tbl thead th{height:30px !important;font-size:11px !important;font-weight:600 !important;letter-spacing:0 !important;}',
      '.ex-tbl td{height:30px !important;font-size:13px !important;}',
      '.ex-tbl td.num,.ex-tbl th.num{font-weight:500 !important;}',
      '.ex-tile{border-radius:8px !important;padding:12px !important;}',
      '.ex-bar,.doc-panel,.erp-section,.doc-side{border-radius:8px !important;}',
      '.doc-empty-ico,.ex-tile,.ex-mod{filter:grayscale(1);}',
      '#pageTitle,.ex-ttl,h1{font-size:20px !important;font-weight:600 !important;letter-spacing:0 !important;}',
      '#pageSubtitle,.ex-sub{font-size:12px !important;color:var(--ex-muted) !important;}',
      '.doc-main{max-width:900px;}',
      '.erp-grid{grid-template-columns:repeat(3,minmax(0,1fr)) !important;max-width:760px !important;}',
      '.erp-field input,.erp-field select{height:28px !important;font-size:13px !important;}',
      '.doc-wrap{grid-template-columns:minmax(0,900px) 250px !important;}'
    ].join('');
    document.head.appendChild(s2);
  })();




  // ---------- شريط أيقونات ERPNext (48px) + ترتيب الهيدر ----------
  (function () {
    var s3 = document.createElement('style');
    s3.textContent = [
      '.ex-rail{position:fixed;right:0;left:auto;top:48px;bottom:0;width:48px;background:#fff;border-left:1px solid var(--ex-border);display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;z-index:40;}',
      '.ex-rail-i{width:32px;height:32px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:oklch(0.586 0 0);cursor:pointer;}',
      '.ex-rail-i:hover{background:oklch(0.964 0 0);color:oklch(0.205 0 0);}',
      '.ex-rail-i.on{background:oklch(0.964 0 0);color:oklch(0.205 0 0);}',
      '.ex-rail-i svg{width:18px;height:18px;}',
      '.ex-rail-i.on{border-inline-start:2px solid oklch(0.641 0.186 251.565);border-radius:0 6px 6px 0;}',
      '.ex-rail-bottom{margin-top:auto;display:flex;flex-direction:column;gap:2px;padding-bottom:6px;}',
      '.ex-avatar-only > *:not(.user-avatar):not(.ex-user-menu){display:none !important;}',
      '.ex-avatar-only .user-avatar{width:28px !important;height:28px !important;font-size:12px !important;}',
      'body{padding-right:48px !important;padding-left:0 !important;}',
      '.ex-hide{display:none !important;}',
      '.ex-help{width:28px;height:28px;display:flex;align-items:center;justify-content:center;border:0;background:transparent;color:oklch(0.586 0 0);cursor:pointer;border-radius:6px;}',
      '.ex-help:hover{background:oklch(0.964 0 0);}',
      '.ex-help svg{width:16px;height:16px;}',
      '.ex-bell svg{width:16px;height:16px;color:oklch(0.586 0 0);}',
      '.ex-bell-n{position:absolute;top:-2px;inset-inline-end:-4px;background:oklch(0.595 0.208 26.283);color:#fff;font-size:9px;line-height:1;padding:2px 4px;border-radius:999px;}'
    ].join('');
    document.head.appendChild(s3);

    var ICONS = {
      home: '<path d="M3 9.5 12 3l9 6.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
      chart: '<path d="M3 21h18M7 21V9m5 12V4m5 17v-7"/>',
      box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
      users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M17 5.5a3 3 0 0 1 0 5.6M21.5 20a5.6 5.6 0 0 0-3.5-5"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
      menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
      bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>'
    };
    function svg_(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[k] || '') + '</svg>'; }

    function rail_() {
      if (document.querySelector('.ex-rail')) return;
      var r = document.createElement('div');
      r.className = 'ex-rail';
      var keys = ['home', 'search', 'list', 'chart', 'box', 'users', 'settings', 'help'];
      var top = keys.slice(0, 6), bottom = keys.slice(6);
      r.innerHTML = top.map(function (k, i) {
        return '<div class="ex-rail-i' + (i === 0 ? ' on' : '') + '" data-k="' + k + '" title="' + k + '">' + svg_(k) + '</div>';
      }).join('')
        + '<div class="ex-rail-bottom">' + bottom.map(function (k) {
            return '<div class="ex-rail-i" data-k="' + k + '" title="' + k + '">' + svg_(k) + '</div>';
          }).join('') + '</div>';
      r.addEventListener('click', function (ev) {
        var it = ev.target.closest('.ex-rail-i'); if (!it) return;
        Array.prototype.forEach.call(r.children, function (c) { c.classList.remove('on'); });
        it.classList.add('on');
        var k = it.dataset.k;
        try {
          if (k === 'home') { if (typeof navigate === 'function') navigate('desktop'); }
          else if (k === 'search') { if (window.DOC && DOC.qs_) DOC.qs_(); }
          else if (k === 'list') { if (typeof navigate === 'function') navigate('orders'); }
          else if (k === 'chart') { if (typeof navigate === 'function') navigate('reports'); }
          else if (k === 'box') { if (typeof navigate === 'function') navigate('inventory'); }
          else if (k === 'users') { if (typeof navigate === 'function') navigate('customers'); }
          else if (k === 'settings') { if (typeof navigate === 'function') navigate('settings'); }
        } catch (e) {}
      });
      document.body.appendChild(r);
    }

    function tidy_() {
      rail_();
      var meta_ = document.querySelector('.header-meta'); if (meta_) meta_.classList.add('ex-hide');
      var ph_ = document.querySelector('.page-head'); if (ph_) ph_.classList.add('ex-hide');
      Array.prototype.forEach.call(document.querySelectorAll('.header button.icon-btn'), function (e) {
        var tx = (e.textContent || '').trim();
        if (e.querySelector('svg') || tx === '\u2630') e.classList.add('ex-hide');
      });
      var chip_ = document.querySelector('.ex-user-chip'); if (chip_) chip_.classList.add('ex-avatar-only');
      var hr_ = document.querySelector('.header-right');
      if (hr_) {
        Array.prototype.forEach.call(hr_.querySelectorAll('button.icon-btn'), function (e) {
          var tx = (e.textContent || '').trim();
          if (!tx && !e.querySelector('svg')) e.classList.add('ex-hide');
          if (tx.indexOf('\u2600') > -1 || tx.indexOf('\u{1F31E}') > -1 || tx.indexOf('\u{1F506}') > -1) e.classList.add('ex-hide');
        });
        Array.prototype.forEach.call(hr_.querySelectorAll('div'), function (e) {
          var tx = (e.textContent || '').trim();
          if (tx.indexOf('\u{1F514}') > -1 && !e.querySelector('svg')) {
            var num = tx.replace('\u{1F514}', '').trim();
            e.innerHTML = '<span class="ex-bell">' + svg_('bell') + '</span>' + (num ? '<span class="ex-bell-n">' + num + '</span>' : '');
            e.style.position = 'relative';
          }
        });
        var ham_ = document.querySelector('.header-left button.icon-btn');
        if (ham_ && ham_.parentElement === document.querySelector('.header-left')) hr_.appendChild(ham_);
        Array.prototype.forEach.call(hr_.querySelectorAll('button.icon-btn'), function (e) {
          var tx = (e.textContent || '').trim();
          if (tx === '\u2630') { e.classList.add('ex-hide'); }
        });
      }
      var hl = document.querySelector('.header-left');
      if (hl) {
        Array.prototype.forEach.call(hl.querySelectorAll('*'), function (e) {
          var tx = (e.textContent || '').trim();
          if (e.children.length === 0 && (/^20\d\d-\d\d$/.test(tx) || tx === 'ERP Pro')) {
            var p = e.parentElement;
            if (p && p !== hl && p.textContent.trim().length < 20) p.classList.add('ex-hide');
            else e.classList.add('ex-hide');
          }
        });
      }
      Array.prototype.forEach.call(document.querySelectorAll('.header button.icon-btn'), function (e) {
        if (!(e.textContent || '').trim() && !e.querySelector('svg')) e.classList.add('ex-hide');
      });
      var hr = document.querySelector('.header-right');
      if (hr) {
        var chip = hr.querySelector('.ex-user-chip');
        if (chip && hr.lastElementChild !== chip) hr.appendChild(chip);
        if (!hr.querySelector('.ex-help')) {
          var b = document.createElement('button');
          b.className = 'ex-help'; b.title = 'مساعدة';
          b.innerHTML = svg_('help');
          hr.insertBefore(b, chip || null);
        }
        Array.prototype.forEach.call(hr.querySelectorAll('button.icon-btn'), function (e) {
          if (/^[^\w\s]{1,3}$/.test((e.textContent || '').trim())) e.textContent = '';
        });
      }
    }
    [600, 1500, 3000, 5000].forEach(function (ms) { setTimeout(function () { try { tidy_(); } catch (e) {} }, ms); });
    window.addEventListener('hashchange', function () { setTimeout(function () { try { tidy_(); } catch (e) {} }, 300); });
  })();

  // ---------- ٢) الموديولات: مصدر واحد لسطح المكتب والسايدبار ----------
  // كل شاشة موجودة في البرنامج لازم تكون في موديول — أي شاشة مش مذكورة بتتضاف تلقائيًا لـ«المزيد»
  var MODULES = [
    { id: 'overview',   label: 'نظرة عامة',      icon: '🏠', keys: ['desktop', 'dashboard'] },
    { id: 'accounting', label: 'المحاسبة',        icon: '🧮', keys: ['journal', 'accounts', 'trialbalance', 'balancesheet', 'openingbalances', 'periods', 'treasury', 'checks', 'capital', 'otherrevenue', 'pettycash', 'advancesloans', 'costcenters', 'currencies'] },
    { id: 'sales',      label: 'المبيعات',        icon: '💰', keys: ['pos', 'sales', 'orders', 'invoices', 'priceLists', 'customerstatement'] },
    { id: 'purchasing', label: 'المشتريات',       icon: '🚚', keys: ['suppliers', 'purchaserequests', 'expenses'] },
    { id: 'inventory',  label: 'المخازن',         icon: '📦', keys: ['inventory', 'warehouses', 'recyclebin'] },
    { id: 'assets',     label: 'الأصول الثابتة',   icon: '🏗️', keys: ['fixedassets'] },
    { id: 'hr',         label: 'الموارد البشرية',  icon: '👥', keys: ['hr'] },
    { id: 'reports',    label: 'التقارير',        icon: '📈', keys: ['reports', 'agingreport'] },
    { id: 'admin',      label: 'الإدارة',         icon: '⚙️', keys: ['users', 'auditlog', 'settings'] }
  ];
  var SOON = [
    { id: 'manufacturing', label: 'التصنيع', icon: '🏭' },
    { id: 'crm', label: 'العملاء المحتملون', icon: '📇' },
    { id: 'projects', label: 'المشاريع', icon: '🗂️' }
  ];
  var EXTRA_META = { desktop: { label: 'سطح المكتب', icon: '🧭', module: 'Dashboard' } };

  function metaMap_() {
    var map = {};
    try {
      (typeof NAV_GROUPS !== 'undefined' ? NAV_GROUPS : []).forEach(function (g) {
        (g.items || []).forEach(function (it) { map[it.key] = { label: it.label, icon: it.icon, module: it.module }; });
      });
    } catch (e) {}
    Object.keys(EXTRA_META).forEach(function (k) { map[k] = EXTRA_META[k]; });
    return map;
  }
  function groups_() {
    var map = metaMap_();
    var used = {};
    var out = MODULES.map(function (m) {
      var items = m.keys.map(function (k) { used[k] = 1; return map[k] ? { key: k, label: map[k].label, icon: map[k].icon, module: map[k].module } : null; }).filter(Boolean);
      return { id: m.id, label: m.label, icon: m.icon, items: items };
    });
    var rest = Object.keys(map).filter(function (k) { return !used[k]; }).map(function (k) {
      return { key: k, label: map[k].label, icon: map[k].icon, module: map[k].module };
    });
    if (rest.length) out.push({ id: 'more', label: 'المزيد', icon: '➕', items: rest });
    return out;
  }
  function allowed_(item) {
    try {
      var u = (typeof state !== 'undefined' && state.user) ? state.user : null;
      if (!u) return true;
      if (u.isCashier) return item.key === 'pos' || item.key === 'desktop';
      var perm = u.role === 'أدمن' ? 'تعديل' : (u.permissions[item.module] || (u.role === 'شريك' ? 'عرض' : 'مخفي'));
      return perm !== 'مخفي';
    } catch (e) { return true; }
  }

  // ---------- ٣) السايدبار: مجموعات موديولات قابلة للفتح والقفل ----------
  var COLLAPSE_KEY = 'navGroupsClosed_';
  var closedGroups = {};
  try { closedGroups = JSON.parse(localStorage.getItem(COLLAPSE_KEY) || '{}') || {}; } catch (e) { closedGroups = {}; }

  function currentModuleOf_(key) {
    var g = groups_().filter(function (x) {
      return (x.items || []).some(function (it) { return it.key === key; });
    })[0];
    return g ? g.id : null;
  }
  function renderSidebarModules_() {
    var nav = document.getElementById('navList');
    if (!nav) return;
    var cur = '';
    try { cur = (typeof state !== 'undefined' && state.currentPage) || ''; } catch (e) { cur = ''; }
    if (!deskModule) { nav.innerHTML = ''; return; }
    var g = groups_().filter(function (x) { return x.id === deskModule; })[0];
    if (!g) { nav.innerHTML = ''; return; }
    var items = g.items.filter(allowed_);
    var html = '<div class="ex-nav-back" onclick="exBackDesk_()">‹ سطح المكتب</div>'
      + '<div class="ex-nav-mod"><span class="ex-gh-ico">' + g.icon + '</span><span>' + g.label + '</span></div>'
      + items.map(function (it) {
          return '<div class="nav-item' + (cur === it.key ? ' active' : '') + '" data-key="' + it.key + '" onclick="navigate(\'' + it.key + '\')">'
            + '<span class="nav-icon">' + it.icon + '</span><span>' + it.label + '</span></div>';
        }).join('')
      ;
    nav.innerHTML = html;
  }
  window.exBackDesk_ = function () { try { navigate('desktop'); } catch (e) {} };

  window.exNavToggle_ = function (id) {
    closedGroups[id] = !closedGroups[id];
    try { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(closedGroups)); } catch (e) {}
    var el = document.querySelector('.ex-nav-group[data-g="' + id + '"]');
    if (el) el.classList.toggle('closed', !!closedGroups[id]);
  };

  var origSidebar = window.renderSidebar;
  if (typeof origSidebar === 'function') {
    window.renderSidebar = function () { try { renderSidebarModules_(); } catch (e) { return origSidebar.apply(this, arguments); } };
  }
  try { renderSidebarModules_(); } catch (e) {}

  // ---------- ٤) سطح المكتب ----------
  var deskModule = null;
  function modulesWithItems_() {
    return groups_().filter(function (g) { return g.id !== 'overview'; });
  }
  function deskHtml_() {
    var mods = groups_().filter(function (g) { return g.id !== 'overview' && g.items.filter(allowed_).length; });
    var html = '<div class="ex-head"><div><div class="ex-ttl">سطح المكتب</div>'
      + '<div class="ex-sub">اختار موديول، وهتلاقي شاشاته جوّه</div></div>'
      + '<div class="ex-actions"><button class="ex-btn" onclick="navigate(\'dashboard\')">📊 الداشبورد</button></div></div>';
    html += '<div class="ex-desk">';
    mods.forEach(function (g) {
      var n = g.items.filter(allowed_).length;
      html += '<div class="ex-mod" onclick="exOpenModule_(\'' + g.id + '\')">'
        + '<div class="ex-mod-ico">' + g.icon + '</div>'
        + '<div class="ex-mod-name">' + g.label + '</div>'
        + '<div class="ex-mod-sub">' + n + ' شاشة</div></div>';
    });
    SOON.forEach(function (s) {
      html += '<div class="ex-mod soon"><div class="ex-mod-ico">' + s.icon + '</div>'
        + '<div class="ex-mod-name">' + s.label + '</div>'
        + '<div><span class="ex-soon-badge">قريبًا</span></div></div>';
    });
    html += '</div>';
    return html;
  }
  function moduleHtml_(id) {
    var g = groups_().filter(function (x) { return x.id === id; })[0];
    if (!g) return deskHtml_();
    var items = g.items.filter(allowed_);
    var html = '<div class="ex-crumb"><a onclick="exOpenModule_(null)">سطح المكتب</a><span>‹</span><span>' + g.label + '</span></div>'
      + '<div class="ex-head"><div><div class="ex-ttl">' + g.icon + ' ' + g.label + '</div>'
      + '<div class="ex-sub">' + items.length + ' شاشة في الموديول</div></div></div>'
      + '<div class="ex-tiles">'
      + items.map(function (it) {
        return '<div class="ex-tile" onclick="navigate(\'' + it.key + '\')"><span class="ex-t-ico">' + it.icon + '</span><span class="ex-t-lbl">' + it.label + '</span></div>';
      }).join('')
      + '</div>';
    return html;
  }
  function paintDesk_() {
    var c = document.getElementById('content');
    if (c) c.innerHTML = deskModule ? moduleHtml_(deskModule) : deskHtml_();
  }
  window.exOpenModule_ = function (id) {
    deskModule = id || null;
    document.body.classList.toggle('ex-noside', !deskModule);
    renderSidebarModules_();
    if (!deskModule) { paintDesk_(); return; }
    var c = document.getElementById('content');
    var g = groups_().filter(function (x) { return x.id === deskModule; })[0];
    if (g && c) {
      c.innerHTML = workspaceHtml_(g);
      try { var t = document.getElementById('pageTitle'); if (t) t.textContent = g.label; } catch (e) {}
      try { var s = document.getElementById('pageSubtitle'); if (s) s.textContent = 'اختصارات ومستندات الموديول'; } catch (e) {}
      return;
    }
    paintDesk_();
  };
  function wsCard_(title, items, startNo) {
    if (!items.length) return '';
    return '<div class="ex-ws-card"><div class="ex-ws-h">' + title + '</div><div class="ex-ws-body">'
      + items.map(function (it, i) {
          return '<div class="ex-ws-item" onclick="navigate(\'' + it.key + '\')">'
            + '<span class="ex-ws-n">' + (startNo + i) + '</span>'
            + '<span class="ex-ws-ico">' + it.icon + '</span>'
            + '<span class="ex-ws-lbl">' + it.label + '</span></div>';
        }).join('') + '</div></div>';
  }
  function workspaceHtml_(g) {
    var items = g.items.filter(allowed_);
    var isRep = function (it) { return /تقرير|تقارير|report/i.test(it.label + ' ' + it.key); };
    var isMaster = function (it) { return /عميل|مورد|صنف|أصناف|حساب|حسابات|بنك|مخزن|مخازن|ضريبة|customer|supplier|item|account/i.test(it.label + ' ' + it.key); };
    var reports = items.filter(isRep);
    var masters = items.filter(function (it) { return !isRep(it) && isMaster(it); });
    var shortcuts = items.filter(function (it) { return !isRep(it) && !isMaster(it); }).slice(0, 6);
    return '<div class="ex-head"><div><div class="ex-ttl">' + g.icon + ' ' + g.label + '</div>'
      + '<div class="ex-sub">' + items.length + ' شاشة · اختار من الكروت</div></div>'
      + '<div class="ex-actions"><button class="ex-btn" onclick="navigate(\'desktop\')">‹ سطح المكتب</button></div></div>'
      + '<div class="ex-ws">'
      + wsCard_('اختصارات', shortcuts, 1)
      + wsCard_('تقارير', reports, 1)
      + wsCard_('بيانات أساسية', masters, 1)
      + '</div>';
  }

  window.renderDesktopPage = function () {
    var t = document.getElementById('pageTitle'); if (t) t.textContent = 'سطح المكتب';
    var s = document.getElementById('pageSubtitle'); if (s) s.textContent = 'اختار الموديول اللي عايز تشتغل عليه';
    paintDesk_();
  };


  // ---------- ٥) تزيين الشاشات القديمة بنفس شكل ERPNext (من غير لمس المنطق) ----------
  function decorateContent_() {
    var c = document.getElementById('content');
    if (!c) return;
    var tables = c.querySelectorAll('table:not(.ex-tbl)');
    for (var i = 0; i < tables.length; i++) tables[i].classList.add('ex-tbl');
    var pills = c.querySelectorAll('.pill');
    for (var j = 0; j < pills.length; j++) {
      var p = pills[j];
      if (/success|ok|paid|delivered|confirmed|active/i.test(p.className)) p.classList.add('ex-pill', 'ok');
      else if (/danger|warn|error|late|overdue|cancel/i.test(p.className)) p.classList.add('ex-pill', 'warn');
      else p.classList.add('ex-pill', 'draft');
    }
    try {
      if (!c.querySelector('.ex-head') && window.PAGE_META && window.__exPage_ && window.PAGE_META[window.__exPage_]) {
        var mt = window.PAGE_META[window.__exPage_];
        var hd = document.createElement('div');
        hd.className = 'ex-head';
        hd.innerHTML = '<div><div class="ex-ttl">' + (mt[0] || '') + '</div><div class="ex-sub">' + (mt[1] || '') + '</div></div>';
        c.insertBefore(hd, c.firstChild);
      }
    } catch (e) {}
  }
  window.exDecorate_ = decorateContent_;

  // ---------- الثيم: الفاتح هو الافتراضي، والاختيار بيتحفظ محليًا ----------
  function applyThemePref_() {
    var v = null; try { v = localStorage.getItem('exTheme'); } catch (e) {}
    document.body.setAttribute('data-theme', v === 'dark' ? 'dark' : 'light');
    var b = document.getElementById('themeToggleBtn'); if (b) b.textContent = (v === 'dark') ? '🌙' : '☀️';
  }
  try {
    var origToggleTheme = window.toggleTheme;
    window.toggleTheme = function () {
      var r = origToggleTheme.apply(this, arguments);
      try { localStorage.setItem('exTheme', document.body.getAttribute('data-theme')); } catch (e) {}
      return r;
    };
  } catch (e) {}
  [500, 1500, 3000].forEach(function (ms) { setTimeout(applyThemePref_, ms); });

  // ---------- بند عروض الأسعار في الشريط الجانبي (من غير لمس app.js) ----------
  try {
    if (typeof NAV_GROUPS !== 'undefined') {
      var grp_ = null;
      NAV_GROUPS.forEach(function (g) { if (g.label === 'العمليات') grp_ = g; });
      if (grp_ && !grp_.items.some(function (i) { return i.key === 'quotations'; })) {
        var at_ = -1;
        grp_.items.forEach(function (i, ix) { if (i.key === 'orders') at_ = ix; });
        grp_.items.splice(at_ < 0 ? grp_.items.length : at_, 0, { key: 'quotations', label: 'عروض الأسعار', icon: '🧾', module: 'Sales' });
      }
    }
  } catch (e) {}

  // ---------- قائمة المستخدم في الهيدر (فيها تسجيل الخروج) ----------
  (function () {
    var css = document.createElement('style');
    css.textContent = ''
      + '.ex-user-chip{position:relative;cursor:pointer;}'
      + '.ex-user-menu{position:absolute;top:calc(100% + 8px);inset-inline-end:0;min-width:190px;background:var(--ex-panel-solid);'
      + 'border:1px solid var(--ex-border);border-radius:10px;box-shadow:0 12px 28px rgba(0,0,0,.12);padding:6px;display:none;z-index:60;}'
      + '.ex-user-menu.open{display:block;}'
      + '.ex-user-menu .ex-um-head{padding:8px 10px;border-bottom:1px solid var(--ex-border);margin-bottom:4px;}'
      + '.ex-user-menu .ex-um-name{font-size:13px;font-weight:700;color:var(--ex-strong);}'
      + '.ex-user-menu .ex-um-role{font-size:11px;color:var(--ex-muted);}'
      + '.ex-user-menu .ex-um-item{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:7px;font-size:13px;color:var(--ex-strong);}'
      + '.ex-user-menu .ex-um-item:hover{background:var(--ex-btn-hover);}'
      + '.ex-mod.soon{opacity:.5;cursor:default;border-style:dashed;}'
      + '.ex-mod.soon:hover{transform:none;box-shadow:none;}'
      + '.ex-soon-badge{display:inline-block;margin-top:6px;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;'
      + 'background:var(--ex-muted-bg);color:var(--ex-muted-fg);border:1px solid var(--ex-muted-bd);}';
    document.head.appendChild(css);

    function build_() {
      var chip = document.querySelector('.user-avatar');
      if (!chip || chip.parentElement.classList.contains('ex-user-chip')) return;
      var box = chip.parentElement;
      box.classList.add('ex-user-chip');
      var bar_ = document.querySelector('.header-right');
      if (bar_ && bar_.parentElement) bar_.parentElement.classList.add('ex-navbar');
      var name = (document.querySelector('.uname') || {}).textContent || '';
      var role = (document.querySelector('.urole') || {}).textContent || '';
      var m = document.createElement('div');
      m.className = 'ex-user-menu';
      m.innerHTML = '<div class="ex-um-head"><div class="ex-um-name">' + name + '</div>'
        + '<div class="ex-um-role">' + role + '</div></div>'
        + '<div class="ex-um-item" onclick="handleLogout()">🚪 تسجيل الخروج</div>';
      box.appendChild(m);
      box.addEventListener('click', function (ev) {
        if (ev.target.closest('.ex-user-menu')) return;
        m.classList.toggle('open');
      });
      document.addEventListener('click', function (ev) {
        if (!box.contains(ev.target)) m.classList.remove('open');
      });
    }
    [800, 2000, 4000].forEach(function (ms) { setTimeout(build_, ms); });
  })();

  // ---------- اختصارات Frappe desk: Ctrl+K / Ctrl+S / Esc ----------
  (function () {
    var css = document.createElement('style');
    css.textContent = ''
      + '.ex-qs-bg{position:fixed;inset:0;background:rgba(15,23,42,.35);z-index:200;display:flex;align-items:flex-start;justify-content:center;padding-top:12vh;}'
      + '.ex-qs{width:min(560px,92vw);background:var(--ex-panel-solid);border:1px solid var(--ex-border);border-radius:10px;box-shadow:0 24px 60px rgba(0,0,0,.25);overflow:hidden;}'
      + '.ex-qs input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid var(--ex-border);padding:14px 16px;font-size:14px;font-family:inherit;background:transparent;color:var(--ex-strong);outline:none;}'
      + '.ex-qs-list{max-height:46vh;overflow:auto;}'
      + '.ex-qs-item{display:flex;align-items:center;gap:10px;padding:10px 16px;font-size:13px;color:var(--ex-strong);cursor:pointer;}'
      + '.ex-qs-item.sel,.ex-qs-item:hover{background:var(--ex-primary-soft);}'
      + '.ex-qs-hint{padding:8px 16px;font-size:11.5px;color:var(--ex-muted);border-top:1px solid var(--ex-border);}';
    document.head.appendChild(css);

    var bg = null, input = null, listEl = null, items = [], sel = 0;

    function close_() { if (bg && bg.parentNode) bg.parentNode.removeChild(bg); bg = null; input = null; listEl = null; }

    function paint_() {
      var q = (input.value || '').trim();
      var hits = items.filter(function (it) { return !q || it.label.indexOf(q) >= 0 || it.key.indexOf(q) >= 0; }).slice(0, 30);
      sel = 0;
      listEl.innerHTML = hits.length ? hits.map(function (it, i) {
        return '<div class="ex-qs-item' + (i === 0 ? ' sel' : '') + '" data-k="' + it.key + '">'
          + '<span>' + it.icon + '</span><span>' + it.label + '</span>'
          + '<span style="margin-inline-start:auto;font-size:11px;color:var(--ex-muted);">' + (it.module || '') + '</span></div>';
      }).join('') : '<div class="ex-qs-hint">مفيش نتايج</div>';
    }
    function open_(prefill) {
      close_();
      var map = metaMap_();
      items = Object.keys(map).map(function (k) { return { key: k, label: map[k].label, icon: map[k].icon, module: map[k].module }; })
        .filter(function (it) { return allowed_(it); });
      bg = document.createElement('div');
      bg.className = 'ex-qs-bg';
      bg.innerHTML = '<div class="ex-qs"><input type="text" placeholder="ابحث عن شاشة أو مستند… (Ctrl+K)">'
        + '<div class="ex-qs-list"></div>'
        + '<div class="ex-qs-hint">↑↓ للتنقل · Enter للفتح · Esc للإغلاق</div></div>';
      document.body.appendChild(bg);
      input = bg.querySelector('input'); listEl = bg.querySelector('.ex-qs-list');
      input.value = prefill || '';
      paint_();
      input.focus();
      input.addEventListener('input', paint_);
      bg.addEventListener('click', function (ev) {
        if (ev.target === bg) { close_(); return; }
        var row = ev.target.closest('.ex-qs-item');
        if (row) { var k = row.dataset.k; close_(); navigate(k); }
      });
      input.addEventListener('keydown', function (ev) {
        var rows = listEl.querySelectorAll('.ex-qs-item');
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
          ev.preventDefault();
          if (!rows.length) return;
          sel = Math.max(0, Math.min(rows.length - 1, sel + (ev.key === 'ArrowDown' ? 1 : -1)));
          Array.prototype.forEach.call(rows, function (r, i) { r.classList.toggle('sel', i === sel); });
        } else if (ev.key === 'Enter') {
          ev.preventDefault();
          var pick = rows[sel]; if (pick) { var k2 = pick.dataset.k; close_(); navigate(k2); }
        }
      });
    }
    window.exQuickSearch_ = open_;
    window.exQuickSearchClose_ = close_;

    function esc_() {
      if (bg) { close_(); return true; }
      var h = (location.hash || '').replace(/^#/, '');
      if (/^\/(customers|quotations)\/.+/.test(h)) { location.hash = h.split('/').slice(0, 2).join('/'); return true; }
      if (deskModule) { navigate('desktop'); return true; }
      return false;
    }

    document.addEventListener('keydown', function (ev) {
      var k = ev.key || '';
      if ((ev.ctrlKey || ev.metaKey) && (k === 'k' || k === 'K')) { ev.preventDefault(); open_(''); return; }
      if ((ev.ctrlKey || ev.metaKey) && (k === 's' || k === 'S')) {
        ev.preventDefault();
        try { showToast_('الحفظ على لايف مقفول لحد ما سيف يوافق على القالب', 'error'); } catch (e) {}
        return;
      }
      if (k === 'Escape') { if (esc_()) ev.preventDefault(); }
    });
  })();

  var origNav = window.navigate;
  window.navigate = function (key) {
    try { window.__exPage_ = key; } catch (e) {}
    if (key === 'quotations' && typeof window.renderQuotationsPage === 'function') {
      try { sessionStorage.setItem('lastPage_', 'quotations'); } catch (e) {}
      try { document.querySelectorAll('.nav-item').forEach(function (el) { el.classList.toggle('active', el.dataset.key === 'quotations'); }); } catch (e) {}
      window.renderQuotationsPage();
      try { refreshHeaderMeta_(); } catch (e) {}
      return;
    }
    if (key === 'desktop') {
      deskModule = null;
      document.body.classList.add('ex-noside');
      try { renderSidebarModules_(); } catch (e) {}
      try { state.currentPage = 'desktop'; } catch (e) {}
      try { sessionStorage.setItem('lastPage_', 'desktop'); } catch (e) {}
      var items = document.querySelectorAll('.nav-item');
      Array.prototype.forEach.call(items, function (el) { el.classList.toggle('active', el.dataset.key === 'desktop'); });
      try { if (window.innerWidth <= 860) document.getElementById('sidebar').classList.remove('collapsed'); } catch (e) {}
      window.renderDesktopPage();
      try { refreshHeaderMeta_(); } catch (e) {}
      return;
    }
    var modId_ = null;
    try { modId_ = currentModuleOf_(key); } catch (e) {}
    if (modId_) { deskModule = modId_; document.body.classList.remove('ex-noside'); }
    var r = origNav.apply(this, arguments);
    try { renderSidebarModules_(); } catch (e) {}
    try { setTimeout(decorateContent_, 350); } catch (e) {}
    return r;
  };
  try { PAGE_META.desktop = ['سطح المكتب', 'اختار الموديول اللي عايز تشتغل عليه']; } catch (e) {}

  // سطح المكتب هو الصفحة الرئيسية أول ما تدخل
  try {
    (function () {
      var userNav = false;
      document.addEventListener('click', function (ev) {
        try { if (ev.target.closest('.nav-item, .ex-tile, .ex-mod, .ex-ws-item, .ex-rail-i')) userNav = true; } catch (e) {}
      }, true);
      function land_() {
        if (userNav) return;
        var h = location.hash || '';
        if (h.indexOf('#/customers') === 0 || h.indexOf('#/quotations') === 0) return;
        try { navigate('desktop'); } catch (e) {}
        try { if (location.hash !== '#/desktop') location.hash = '#/desktop'; } catch (e) {}
      }
      [400, 1200, 2200].forEach(function (ms) { setTimeout(land_, ms); });
    })();
  } catch (e) {}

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
      try { fixNode_(document.body); } catch (e) {} try { decorateContent_(); } catch (e) {}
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
