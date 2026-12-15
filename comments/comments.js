/* comments.js — единые комментарии для всех прототипов ProtoApp-Draft (как в Design-System).
   Кнопка «Комментарии» в правом нижнем углу открывает панель замечаний к текущему экрану
   (файл + ?state=…); комментарии сохраняются в облаке (то же API, что у комментариев ДС)
   и видны на общей странице ProtoApp-Draft/comments.html из любого браузера.

   Подключение (одна строка, без разметки):
     <script src="<путь до ProtoApp-Draft>/comments/comments.js"></script>

   Облако: comments/config.json → { "api": "https://…" }; без конфига (file://) — DEFAULT_API.
     GET    {api}/comments[?page=]  → { comments: [...] }
     POST   {api}/comments          { page, comment }
     DELETE {api}/comments?id=…     удалить
   Хранение: localStorage `protoComments:v1` (запасной вариант, если облако недоступно). */
(function () {
  'use strict';
  if (window.ProtoComments) return;

  var SCRIPT = document.currentScript;
  if (!SCRIPT) {
    var ss = document.getElementsByTagName('script');
    for (var si = ss.length - 1; si >= 0; si--) {
      if (/comments\/comments\.js/.test(ss[si].src || '')) { SCRIPT = ss[si]; break; }
    }
  }
  var SCRIPT_SRC = (SCRIPT && SCRIPT.src) || '';
  var CATALOG_URL = '';
  var CONFIG_URL = '';
  try { CATALOG_URL = new URL('../comments.html', SCRIPT_SRC).href; } catch (e) {}
  try { CONFIG_URL = new URL('config.json', SCRIPT_SRC).href; } catch (e) {}

  var DEFAULT_API = 'https://ds-comments.iiko-ds-comments.workers.dev';
  var STORE_KEY = 'protoComments:v1';
  var AUTHOR_KEY = 'proto-comments:author';
  var PREFIX = 'proto/';
  var SKIP_QUERY = { w: 1, v: 1, ui: 1, t: 1, _: 1, api: 1, h: 1 };

  var API = (SCRIPT && SCRIPT.getAttribute('data-api')) || '';
  var PAGE = '';
  var STATE_OVERRIDE = null;
  var items = [];
  var serverState = 'off';   /* off | ok | fail */
  var pulled = false;
  var lastPull = 0;
  var migrationDone = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function stamp(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function uid() {
    return 'c-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  /* ── адрес страницы: proto/<путь от корня ProtoApp-Draft>?<значимые параметры> ── */
  function relPath() {
    var p = '';
    try { p = decodeURIComponent(location.pathname); } catch (e) { p = location.pathname; }
    p = p.replace(/\\/g, '/');
    var m = p.match(/\/ProtoApp-Draft\/(.+)$/i);
    if (m) return m[1];
    return p.replace(/^\/+/, '');
  }
  function pageQuery(stateOverride) {
    var q = (location.search || '').replace(/^\?/, '');
    var keep = [];
    if (q) {
      q.split('&').forEach(function (pair) {
        if (!pair) return;
        var key = pair.split('=')[0];
        if (SKIP_QUERY[key]) return;
        if (stateOverride != null && key === 'state') return;
        keep.push(pair);
      });
    }
    if (stateOverride) keep.push('state=' + encodeURIComponent(stateOverride));
    keep.sort();
    return keep.length ? '?' + keep.join('&') : '';
  }
  function pageId(stateOverride) { return PREFIX + relPath() + pageQuery(stateOverride); }
  function screenLabel(stateOverride) {
    var label = document.title || pageId(stateOverride);
    var st = stateOverride;
    if (st == null) {
      var m = location.search.match(/[?&]state=([^&]*)/);
      if (m && m[1]) { try { st = decodeURIComponent(m[1]); } catch (e) { st = m[1]; } }
    }
    if (st) label += ' · ' + st;
    return label;
  }

  /* ── локальное хранилище (по страницам) ────────────────────────────────── */
  function readStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeStore(all) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (e) {}
  }
  function loadItems() {
    var arr = readStore()[PAGE];
    return Array.isArray(arr) ? arr : [];
  }
  function saveItems() {
    var all = readStore();
    if (items && items.length) all[PAGE] = items; else delete all[PAGE];
    writeStore(all);
  }

  /* ── облако (API как у комментариев ДС) ────────────────────────────────── */
  var NET_TIMEOUT = 5000;
  function fetchTimeout(url, opts, ms) {
    opts = opts || {};
    if (typeof AbortController === 'undefined') return fetch(url, opts);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms || NET_TIMEOUT);
    opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) { clearTimeout(timer); return r; },
      function (e) { clearTimeout(timer); throw e; });
  }
  function endpoint() {
    var base = API.replace(/\/+$/, '');
    return /\/comments$/.test(base) ? base : base + '/comments';
  }
  function isPrivateHost() {
    var h = location.hostname;
    return h === 'localhost' || h === '::1' || /^127\./.test(h) || /^10\./.test(h) ||
      /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h);
  }
  function loadConfig() {
    if (API) { pull(); return; }
    var fallback = function () {
      if (!API) API = DEFAULT_API;
      pull();
    };
    if (!CONFIG_URL) { fallback(); return; }
    fetch(CONFIG_URL, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        var api = cfg && cfg.api ? String(cfg.api).trim() : '';
        if (!api && isPrivateHost()) api = '/comments';
        if (api) { API = api; pull(); return; }
        fallback();
      })
      .catch(fallback);
  }

  function push(c, attempt) {
    if (!API || !c) return Promise.resolve(false);
    var tryNo = attempt || 1;
    var payload = {};
    Object.keys(c).forEach(function (k) { if (k !== 'synced' && k !== 'syncError') payload[k] = c[k]; });
    return fetchTimeout(endpoint(), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ page: c.page || PAGE, comment: payload })
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      c.synced = true;
      c.syncError = null;
      if (c.page === PAGE) saveItems();
      if (serverState !== 'ok') { serverState = 'ok'; }
      renderList();
      return true;
    }).catch(function () {
      if (tryNo < 2) {
        return new Promise(function (res) { setTimeout(res, 900); })
          .then(function () { return push(c, tryNo + 1); });
      }
      c.synced = false;
      c.syncError = 'error';
      if (c.page === PAGE) saveItems();
      renderList();
      return false;
    });
  }
  function pushPending() {
    var pending = items.filter(function (c) { return c.synced !== true; });
    return Promise.all(pending.map(function (c) { return push(c); }));
  }
  function removeRemote(id) {
    if (!API) return Promise.resolve();
    return fetchTimeout(endpoint() + '?id=' + encodeURIComponent(id), { method: 'DELETE' }).catch(function () {});
  }
  function pull() {
    if (!API) return Promise.resolve();
    var page = PAGE;
    return fetchTimeout(endpoint() + '?page=' + encodeURIComponent(page), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (page !== PAGE) return;   /* экран успели переключить — ответ уже не к текущему */
        if (!data) { serverState = 'fail'; renderList(); return; }
        var list = Array.isArray(data) ? data : data.comments;
        list = Array.isArray(list) ? list.filter(function (c) { return c && c.id; }) : [];
        serverState = 'ok';
        pulled = true;
        lastPull = Date.now();
        var byId = {};
        items.forEach(function (c) { byId[c.id] = c; });
        var seen = {};
        list.forEach(function (c) {
          seen[c.id] = true;
          c.synced = true;
          var cur = byId[c.id];
          if (!cur) { byId[c.id] = c; return; }
          if (String(c.updatedAt || c.createdAt) >= String(cur.updatedAt || cur.createdAt)) byId[c.id] = c;
        });
        /* удалённые в облаке (другим браузером/на странице «Все комментарии») убираем,
           если они были синхронизированы; неотправленные локальные оставляем */
        Object.keys(byId).forEach(function (id) {
          if (!seen[id] && byId[id].synced === true) delete byId[id];
        });
        items = Object.keys(byId).map(function (k) { return byId[k]; });
        saveItems();
        renderList();
        /* перенесённые из локальных хранилищ / неотправленные — досылаем в облако */
        if (items.some(function (c) { return c.synced !== true; })) pushPending();
      })
      .catch(function () { if (page !== PAGE) return; serverState = 'fail'; renderList(); });
  }

  /* ── перенос старых локальных комментариев (docsComments / vitComments / kdsComboComments) ── */
  function migrateLegacy() {
    if (migrationDone) return;
    migrationDone = true;
    var rel = relPath();
    var dir = rel.replace(/[^/]+$/, '');
    var file = rel.replace(/^.*\//, '');
    var changed = false;

    function addAll(targetPage, label, list) {
      if (!list || !list.length) return;
      var all = readStore();
      var arr = all[targetPage] || [];
      var have = {};
      arr.forEach(function (c) { have[c.id] = true; });
      list.forEach(function (c) {
        if (!c || !c.text) return;
        var nid = 'leg-' + (c.id || uid());
        if (have[nid]) return;
        arr.push({
          id: nid,
          page: targetPage,
          anchor: { quote: label || targetPage },
          author: 'импорт (локально)',
          body: String(c.text),
          createdAt: new Date(c.ts || Date.now()).toISOString(),
          done: false,
          synced: false
        });
        have[nid] = true;
        changed = true;
      });
      if (arr.length) all[targetPage] = arr; else delete all[targetPage];
      writeStore(all);
    }
    function takeMap(key, guard, handler) {
      if (!guard) return;
      var map;
      try { map = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return; }
      var rest = {};
      Object.keys(map).forEach(function (sid) {
        var res = handler(sid, map[sid]);
        if (res === false) rest[sid] = map[sid];
      });
      try {
        if (Object.keys(rest).length) localStorage.setItem(key, JSON.stringify(rest));
        else localStorage.removeItem(key);
      } catch (e) {}
    }

    /* Документы: docsComments:v1 = { screenId: { label, items:[{id,text,ts}] } } */
    takeMap('docsComments:v1', rel.indexOf('Склад/Документы/') === 0, function (sid, rec) {
      if (String(sid).split('?')[0] !== file) return false;
      addAll(PREFIX + dir + sid, (rec && rec.label) || sid, (rec && rec.items) || []);
      return true;
    });
    /* VIT: vitComments:v1 = { screenId: { label, items:[…] } } */
    takeMap('vitComments:v1', rel.indexOf('VIT/') === 0, function (sid, rec) {
      if (String(sid).split('?')[0] !== file) return false;
      addAll(PREFIX + dir + sid, (rec && rec.label) || sid, (rec && rec.items) || []);
      return true;
    });
    /* КДС: kdsComboComments:v1 = { screenId: [{id,text,ts}] } — общий ключ у всех прототипов КДС,
       переносим только экраны текущего файла (по реестру dsLayouts) */
    takeMap('kdsComboComments:v1', rel.indexOf('KDS/') === 0, function (sid, list) {
      var allowed = {};
      var steps = (window.dsLayouts && (window.dsLayouts.шаги || window.dsLayouts.steps)) || [];
      steps.forEach(function (s) {
        if (s && s.state && String(s.file || '').split('/').pop() === file) allowed[s.state] = true;
      });
      var cur = (location.search.match(/[?&]state=([^&]*)/) || [])[1] || 'base';
      var ok = Object.keys(allowed).length ? !!allowed[sid] : (sid === cur);
      if (!ok) return false;
      var title = (document.title || file).replace(/\s*·.*$/, '');
      addAll(PREFIX + dir + file + (sid ? '?state=' + sid : ''), title + (sid ? ' · ' + sid : ''), Array.isArray(list) ? list : []);
      return true;
    });

    if (changed) { items = loadItems(); }
  }

  /* ── интерфейс: кнопка + панель (fixed — доступно при любом скролле) ────── */
  function ensureCss() {
    if (document.getElementById('protoCmtCss')) return;
    var s = document.createElement('style');
    s.id = 'protoCmtCss';
    s.textContent =
      '.proto-cmt-fab{position:fixed;right:20px;bottom:20px;z-index:1200;display:inline-flex;align-items:center;gap:8px;' +
        'height:44px;padding:0 16px;border:1px solid #e0e0e0;border-radius:22px;background:#fff;color:#333;' +
        'box-shadow:0 2px 8px rgba(0,0,0,.12);font:500 14px/20px "Roboto","Helvetica Neue",Arial,sans-serif;cursor:pointer;}' +
      '.proto-cmt-fab:hover{background:#f5f5f5;}' +
      'body:has(.app-rp:not([hidden])) .proto-cmt-fab{display:none;}' +
      '.proto-cmt-fab.has-cmt{border-color:#448aff;color:#1565c0;}' +
      '.proto-cmt-fab__n:empty{display:none;}' +
      '.proto-cmt-fab__n{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#448aff;color:#fff;' +
        'font-size:12px;line-height:20px;text-align:center;}' +
      '.proto-cmt-panel{position:fixed;right:20px;bottom:76px;z-index:1200;display:none;flex-direction:column;' +
        'width:380px;max-width:calc(100vw - 40px);max-height:calc(100vh - 120px);padding:12px;border-radius:12px;background:#fff;' +
        'box-shadow:0 8px 24px rgba(0,0,0,.18);font-family:"Roboto","Helvetica Neue",Arial,sans-serif;}' +
      '.proto-cmt-panel.is-open{display:flex;}' +
      '.proto-cmt__head{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:500;line-height:20px;color:#333;margin:0 0 6px;}' +
      '.proto-cmt__n{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;' +
        'border-radius:10px;background:#e0e0e0;color:#616161;font-size:12px;line-height:20px;font-weight:500;}' +
      '.proto-cmt__n--zero{display:none;}' +
      '.proto-cmt__all{margin-left:auto;font-size:12px;line-height:18px;font-weight:500;color:#448aff;text-decoration:none;white-space:nowrap;}' +
      '.proto-cmt__all:hover{text-decoration:underline;}' +
      '.proto-cmt__close{flex:0 0 28px;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;' +
        'color:#9e9e9e;cursor:pointer;font-size:22px;line-height:24px;}' +
      '.proto-cmt__close:hover{background:#f5f5f5;color:#333;}' +
      '.proto-cmt__status{display:flex;align-items:center;gap:6px;font-size:11px;line-height:15px;color:#9e9e9e;margin:0 0 8px;}' +
      '.proto-cmt__status::before{content:"";width:6px;height:6px;border-radius:50%;background:#bdbdbd;}' +
      '.proto-cmt__status.is-ok::before{background:#2e7d32;}' +
      '.proto-cmt__status.is-fail::before{background:#e69500;}' +
      '.proto-cmt__list{list-style:none;margin:0 0 8px;padding:0 2px 0 0;display:flex;flex-direction:column;gap:4px;' +
        'overflow-y:auto;flex:1 1 auto;min-height:0;}' +
      '.proto-cmt__i{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border-radius:8px;background:#f5f5f5;' +
        'font-size:14px;line-height:20px;color:#333;}' +
      '.proto-cmt__b{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}' +
      '.proto-cmt__t{white-space:pre-wrap;overflow-wrap:anywhere;}' +
      '.proto-cmt__meta{font-size:11px;line-height:15px;color:#9e9e9e;overflow-wrap:anywhere;}' +
      '.proto-cmt__meta.is-pending{color:#e69500;}' +
      '.proto-cmt__del{flex:0 0 24px;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;' +
        'color:#9e9e9e;cursor:pointer;font-size:18px;line-height:22px;}' +
      '.proto-cmt__del:hover{background:#e0e0e0;color:#333;}' +
      '.proto-cmt__empty{font-size:14px;line-height:20px;color:#9e9e9e;margin:0 0 8px;}' +
      '.proto-cmt__empty[hidden]{display:none;}' +
      '.proto-cmt__add{display:flex;flex-direction:column;gap:6px;}' +
      '.proto-cmt__author{height:32px;padding:0 10px;border:1px solid #e0e0e0;border-radius:8px;background:#fff;' +
        'font:400 13px/18px "Roboto","Helvetica Neue",Arial,sans-serif;color:#333;}' +
      '.proto-cmt__author:focus{outline:none;border-color:#448aff;}' +
      '.proto-cmt__row{display:flex;gap:8px;align-items:flex-start;}' +
      '.proto-cmt__input{flex:1;min-width:0;min-height:40px;max-height:120px;resize:vertical;padding:9px 12px;' +
        'border:1px solid #e0e0e0;border-radius:8px;background:#fff;font:400 14px/20px "Roboto","Helvetica Neue",Arial,sans-serif;color:#333;}' +
      '.proto-cmt__input:focus{outline:none;border-color:#448aff;}' +
      '.proto-cmt__send{flex:0 0 auto;height:40px;padding:0 14px;border:0;border-radius:8px;background:#448aff;color:#fff;' +
        'font:500 14px/20px "Roboto","Helvetica Neue",Arial,sans-serif;cursor:pointer;}' +
      '.proto-cmt__send:disabled{background:#e0e0e0;color:#9e9e9e;cursor:default;}' +
      '.proto-cmt__hint{font-size:11px;line-height:15px;color:#9e9e9e;margin:6px 0 0;}';
    (document.head || document.documentElement).appendChild(s);
  }

  var FAB_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>';

  function ensureDom() {
    ensureCss();
    var fab = document.getElementById('protoCmtFab');
    if (!fab) {
      fab = document.createElement('button');
      fab.id = 'protoCmtFab';
      fab.type = 'button';
      fab.className = 'proto-cmt-fab';
      fab.innerHTML = FAB_ICON + '<span class="proto-cmt-fab__n"></span>';
      document.body.appendChild(fab);
      fab.addEventListener('click', function () {
        var p = document.getElementById('protoCmtPanel');
        if (!p) return;
        p.classList.toggle('is-open');
        if (p.classList.contains('is-open')) {
          var ta = p.querySelector('[data-pcmt-input]');
          if (ta) ta.focus();
          pull();
        }
      });
    }
    var panel = document.getElementById('protoCmtPanel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'protoCmtPanel';
      panel.className = 'proto-cmt-panel';
      document.body.appendChild(panel);
      panel.innerHTML =
        '<div class="proto-cmt__head">' +
          '<span>Комментарии к экрану</span>' +
          '<span class="proto-cmt__n" data-pcmt-count></span>' +
          (CATALOG_URL ? '<a class="proto-cmt__all" href="' + esc(CATALOG_URL) + '" target="_blank" rel="noopener">Все комментарии</a>' : '') +
          '<button class="proto-cmt__close" type="button" data-pcmt-close title="Закрыть" aria-label="Закрыть">&times;</button>' +
        '</div>' +
        '<div class="proto-cmt__status" data-pcmt-status></div>' +
        '<ul class="proto-cmt__list" data-pcmt-list></ul>' +
        '<p class="proto-cmt__empty" data-pcmt-empty hidden>Пока нет. Напишите замечание — оно сохранится в облаке.</p>' +
        '<div class="proto-cmt__add">' +
          '<input class="proto-cmt__author" type="text" data-pcmt-author placeholder="Ваше имя" maxlength="40" aria-label="Ваше имя">' +
          '<div class="proto-cmt__row">' +
            '<textarea class="proto-cmt__input" data-pcmt-input rows="2" placeholder="Замечание к экрану…" aria-label="Замечание к экрану"></textarea>' +
            '<button class="proto-cmt__send" type="button" data-pcmt-send disabled>Добавить</button>' +
          '</div>' +
        '</div>' +
        '<p class="proto-cmt__hint">Сохраняется в облаке — видно на странице «Все комментарии» из любого браузера. Ctrl+Enter — добавить.</p>';
    }
    var author = panel.querySelector('[data-pcmt-author]');
    if (author && !author.value) {
      try { author.value = localStorage.getItem(AUTHOR_KEY) || ''; } catch (e) {}
    }
  }

  function renderList() {
    var panel = document.getElementById('protoCmtPanel');
    if (!panel) return;
    var listEl = panel.querySelector('[data-pcmt-list]');
    var countEl = panel.querySelector('[data-pcmt-count]');
    var statusEl = panel.querySelector('[data-pcmt-status]');
    var emptyEl = panel.querySelector('[data-pcmt-empty]');
    var visible = items.slice().sort(function (a, b) {
      return String(a.createdAt || '') < String(b.createdAt || '') ? -1 : (String(a.createdAt || '') > String(b.createdAt || '') ? 1 : 0);
    });
    listEl.innerHTML = visible.map(function (c) {
      var meta = [];
      if (c.author) meta.push(c.author);
      meta.push(stamp(c.createdAt));
      if (c.done) meta.push('снято');
      return '<li class="proto-cmt__i" data-pcmt-id="' + esc(c.id) + '">' +
        '<div class="proto-cmt__b">' +
          '<span class="proto-cmt__t">' + esc(c.body || '') + '</span>' +
          '<span class="proto-cmt__meta">' + esc(meta.join(' · ')) + '</span>' +
          (c.synced === true ? '' : '<span class="proto-cmt__meta is-pending">не отправлено в облако — повторим при связи</span>') +
        '</div>' +
        '<button class="proto-cmt__del" type="button" data-pcmt-del="' + esc(c.id) + '" title="Удалить" aria-label="Удалить">&times;</button>' +
        '</li>';
    }).join('');
    countEl.textContent = visible.length ? String(visible.length) : '';
    countEl.classList.toggle('proto-cmt__n--zero', !visible.length);
    emptyEl.hidden = visible.length > 0;
    var pending = visible.filter(function (c) { return c.synced !== true; }).length;
    var text = serverState === 'ok' ? 'Облако: подключено' : (serverState === 'fail' ? 'Облако недоступно — сохранено локально' : 'Подключение к облаку…');
    if (pending) text += ' · не отправлено: ' + pending;
    statusEl.textContent = text;
    statusEl.className = 'proto-cmt__status' + (serverState === 'ok' ? ' is-ok' : (serverState === 'fail' ? ' is-fail' : ''));
    var fab = document.getElementById('protoCmtFab');
    if (fab) {
      fab.querySelector('.proto-cmt-fab__n').textContent = visible.length ? String(visible.length) : '';
      fab.classList.toggle('has-cmt', !!visible.length);
      fab.title = 'Комментарии к экрану' + (visible.length ? ' (' + visible.length + ')' : '');
    }
  }

  function addFromPanel() {
    var panel = document.getElementById('protoCmtPanel');
    if (!panel) return;
    var ta = panel.querySelector('[data-pcmt-input]');
    var authorEl = panel.querySelector('[data-pcmt-author]');
    var text = ((ta && ta.value) || '').trim();
    if (!text) return;
    var author = ((authorEl && authorEl.value) || '').trim();
    if (author) { try { localStorage.setItem(AUTHOR_KEY, author); } catch (e) {} }
    var c = {
      id: uid(),
      page: PAGE,
      anchor: { quote: screenLabel(STATE_OVERRIDE) },
      author: author,
      body: text,
      createdAt: new Date().toISOString(),
      done: false,
      synced: false
    };
    items.push(c);
    saveItems();
    if (ta) ta.value = '';
    renderList();
    if (ta) ta.focus();
    push(c);
  }

  function deleteFromPanel(id) {
    var idx = -1;
    for (var i = 0; i < items.length; i++) if (items[i].id === id) { idx = i; break; }
    if (idx < 0) return;
    var wasSynced = items[idx].synced === true;
    items.splice(idx, 1);
    saveItems();
    renderList();
    if (wasSynced) removeRemote(id);
  }

  function bind() {
    document.addEventListener('input', function (e) {
      var ta = e.target && e.target.closest ? e.target.closest('[data-pcmt-input]') : null;
      if (!ta) return;
      var panel = ta.closest('.proto-cmt-panel');
      var btn = panel && panel.querySelector('[data-pcmt-send]');
      if (btn) btn.disabled = !ta.value.trim();
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        var ta = e.target && e.target.closest ? e.target.closest('[data-pcmt-input]') : null;
        if (!ta) return;
        e.preventDefault();
        addFromPanel();
        return;
      }
      if (e.key === 'Escape') {
        var p = document.getElementById('protoCmtPanel');
        if (p && p.classList.contains('is-open')) p.classList.remove('is-open');
      }
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var panel = t.closest('.proto-cmt-panel');
      if (!panel) return;
      if (t.closest('[data-pcmt-close]')) { panel.classList.remove('is-open'); return; }
      if (t.closest('[data-pcmt-send]')) { addFromPanel(); return; }
      var del = t.closest('[data-pcmt-del]');
      if (del) { deleteFromPanel(del.getAttribute('data-pcmt-del')); }
    });
    /* смена экрана в панели ревью меняет и страницу комментариев (state берём и из события —
       ds-review обновляет адрес до события, но прямой вызов события тоже должен работать) */
    document.addEventListener('dsreview:state', function (e) { mount(e && e.detail && e.detail.id ? String(e.detail.id) : null); });
    window.addEventListener('online', function () { pushPending(); pull(); });
    window.addEventListener('focus', function () {
      if (Date.now() - lastPull > 10000) pull();
    });
  }

  function mount(stateOverride) {
    STATE_OVERRIDE = stateOverride || null;
    var next = pageId(stateOverride);
    if (next !== PAGE) {
      PAGE = next;
      items = loadItems();
      var ta = document.querySelector('#protoCmtPanel [data-pcmt-input]');
      if (ta) ta.value = '';
      var btn = document.querySelector('#protoCmtPanel [data-pcmt-send]');
      if (btn) btn.disabled = true;
    }
    ensureDom();
    renderList();
    if (API) pull();
  }

  function init() {
    migrateLegacy();
    PAGE = pageId();
    items = loadItems();
    ensureDom();
    bind();
    renderList();
    loadConfig();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.ProtoComments = {
    get page() { return PAGE; },
    refresh: function () { items = loadItems(); renderList(); return pull(); },
    open: function () { var p = document.getElementById('protoCmtPanel'); if (p) { p.classList.add('is-open'); pull(); } },
    close: function () { var p = document.getElementById('protoCmtPanel'); if (p) p.classList.remove('is-open'); }
  };
})();
