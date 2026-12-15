/* comments.js — единые комментарии для всех прототипов ProtoApp-Draft (как в Design-System).
   Кнопка «Комментарии» в правом нижнем углу открывает панель замечаний к текущему экрану
   (файл + ?state=…); комментарии видны на общей странице ProtoApp-Draft/comments.html
   из любого браузера и из любой сети.

   Как устроено облако (работает и из офисной сети, где workers.dev закрыт):
     • шина событий ntfy.sh/<topic>: POST текста {v:1, op:'put'|'del', …} — мгновенная доставка;
       живые обновления — SSE …/sse?since=…, резервно — опрос …/json?poll=1&since=…;
     • снимок истории comments/data.json (GitHub Pages) — его раз в 5 минут собирает
       GitHub Action comments/sync.mjs из событий шины (история хранится в git);
     • локально localStorage `protoComments:v1` — кэш и неотправленные (досылаются сами).
   Конфиг: comments/config.json → { "bus": "https://ntfy.sh/…", "snapshot": "data.json" }. */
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
  var CONFIG_URL = '';
  try { CONFIG_URL = new URL('config.json', SCRIPT_SRC).href; } catch (e) {}

  var DEFAULT_BUS = (SCRIPT && SCRIPT.getAttribute('data-bus')) || 'https://ntfy.sh/iikods-proto-comments-9xh4k2m7';
  var STORE_KEY = 'protoComments:v1';
  var AUTHOR_KEY = 'proto-comments:author';
  var KIND_KEY = 'proto-comments:kind';
  var SNAP_KEY = 'protoComments:snap:v1';
  var OUTBOX_KEY = 'protoComments:out:v1';
  var PREFIX = 'proto/';
  var SKIP_QUERY = { w: 1, v: 1, ui: 1, t: 1, _: 1, api: 1, h: 1 };

  var BUS = '';
  var SNAPSHOT_URL = '';
  var PAGE = '';
  var STATE_OVERRIDE = null;
  var items = [];
  var cloud = {};          /* id → комментарий из облака (снимок + события шины) */
  var tombstones = {};     /* id → ISO-время удаления */
  var lastEventTime = 0;
  var seenEvents = {};
  var serverState = 'off';   /* off | ok | fail */
  var es = null;
  var snapFetching = false;
  var migrationDone = false;
  var LOCAL_ONLY = false;    /* файл с диска (file://): только локальные комментарии, без облака */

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

  /* ── облако: шина событий ntfy + снимок истории (comments/data.json) ───── */
  var NET_TIMEOUT = 12000;
  function fetchTimeout(url, opts, ms) {
    opts = opts || {};
    if (typeof AbortController === 'undefined') return fetch(url, opts);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms || NET_TIMEOUT);
    opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) { clearTimeout(timer); return r; },
      function (e) { clearTimeout(timer); throw e; });
  }
  function setServer(s) {
    if (serverState === s) return;
    serverState = s;
    renderList();
  }
  function readOutbox() {
    try { var a = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function writeOutbox(a) {
    try { if (a && a.length) localStorage.setItem(OUTBOX_KEY, JSON.stringify(a)); else localStorage.removeItem(OUTBOX_KEY); } catch (e) {}
  }
  function busPublish(ev) {
    if (!BUS) return Promise.resolve(false);
    return fetchTimeout(BUS, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(ev)
    }, 20000).then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function flushOutbox() {
    var list = readOutbox();
    if (!list.length || !BUS) return Promise.resolve(false);
    var changed = false;
    return list.reduce(function (p, ev) {
      return p.then(function () {
        return busPublish(ev).then(function (ok) {
          if (!ok) return;
          changed = true;
          var rest = readOutbox();
          var s = JSON.stringify(ev);
          for (var i = 0; i < rest.length; i++) { if (JSON.stringify(rest[i]) === s) { rest.splice(i, 1); break; } }
          writeOutbox(rest);
        });
      });
    }, Promise.resolve()).then(function () { if (changed) setServer('ok'); return changed; });
  }
  function isTombstoned(id, c) {
    var ts = tombstones[id];
    if (!ts) return false;
    if (!c) return true;
    return String(ts) >= String(c.updatedAt || c.createdAt || '');
  }
  function payloadOf(c) {
    var p = {};
    Object.keys(c).forEach(function (k) { if (k !== 'synced' && k !== 'syncError') p[k] = c[k]; });
    return p;
  }
  function applyCloudEvent(ev, evTime) {
    if (!ev || ev.v !== 1) return false;
    if (ev.op === 'put' && ev.c && ev.c.id) {
      if (isTombstoned(ev.c.id, ev.c)) return false;
      var cur = cloud[ev.c.id];
      if (cur && String(ev.c.updatedAt || ev.c.createdAt || '') < String(cur.updatedAt || cur.createdAt || '')) return false;
      cloud[ev.c.id] = ev.c;
      return true;
    }
    if (ev.op === 'del' && ev.id) {
      tombstones[ev.id] = ev.ts || (evTime ? new Date(evTime * 1000).toISOString() : new Date().toISOString());
      delete cloud[ev.id];
      return true;
    }
    return false;
  }
  function handleBusMessage(msg) {
    if (!msg || msg.event !== 'message' || !msg.message) return;
    if (msg.id) {
      if (seenEvents[msg.id]) return;
      seenEvents[msg.id] = 1;
      if (Object.keys(seenEvents).length > 500) seenEvents = {};
    }
    if (msg.time && msg.time > lastEventTime) lastEventTime = msg.time;
    var ev = null;
    try { ev = JSON.parse(msg.message); } catch (e) { return; }
    applyCloudEvent(ev, msg.time);
    saveSnap();
    mergeItems();
    renderList();
  }
  function saveSnap() {
    try {
      localStorage.setItem(SNAP_KEY, JSON.stringify({
        v: 1, at: Date.now(), lastEventTime: lastEventTime, deleted: tombstones,
        comments: Object.keys(cloud).map(function (k) { return cloud[k]; })
      }));
    } catch (e) {}
  }
  function readCachedSnap() {
    try { return JSON.parse(localStorage.getItem(SNAP_KEY) || 'null'); } catch (e) { return null; }
  }
  function applySnapshot(snap) {
    if (!snap) return;
    var arr = Array.isArray(snap) ? snap : snap.comments;
    if (Array.isArray(arr)) {
      arr.forEach(function (c) {
        if (!c || !c.id) return;
        var cur = cloud[c.id];
        if (cur && String(cur.updatedAt || cur.createdAt || '') > String(c.updatedAt || c.createdAt || '')) return;
        cloud[c.id] = c;
      });
    }
    if (snap && snap.deleted && typeof snap.deleted === 'object') {
      Object.keys(snap.deleted).forEach(function (id) {
        if (!tombstones[id] || String(snap.deleted[id]) > String(tombstones[id])) tombstones[id] = snap.deleted[id];
        if (cloud[id] && isTombstoned(id, cloud[id])) delete cloud[id];
      });
    }
    if (snap && snap.lastEventTime && snap.lastEventTime > lastEventTime) lastEventTime = snap.lastEventTime;
  }
  function loadSnapshot() {
    if (snapFetching || !SNAPSHOT_URL) return Promise.resolve(false);
    /* локальное открытие (file://): fetch соседнего data.json запрещён браузером — без консольных ошибок */
    if (location.protocol === 'file:') return Promise.resolve(false);
    var cached = readCachedSnap();
    if (cached && cached.at && (Date.now() - cached.at) < 60000) return Promise.resolve(true);
    snapFetching = true;
    return fetchTimeout(SNAPSHOT_URL + '?ts=' + Date.now(), { cache: 'no-store' }, 30000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (snap) {
        snapFetching = false;
        if (!snap) return false;
        applySnapshot(snap);
        saveSnap();
        setServer('ok');
        mergeItems();
        renderList();
        return true;
      }, function () { snapFetching = false; return false; });
  }
  function pollEvents() {
    if (!BUS) return Promise.resolve(false);
    var since = lastEventTime ? String(lastEventTime) : '12h';
    return fetchTimeout(BUS + '/json?poll=1&since=' + encodeURIComponent(since), { cache: 'no-store' }, 15000)
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        if (txt) {
          txt.split('\n').forEach(function (line) {
            line = line.trim();
            if (!line) return;
            var msg = null;
            try { msg = JSON.parse(line); } catch (e) { return; }
            handleBusMessage(msg);
          });
        }
        setServer('ok');
        return true;
      })
      .catch(function () { setServer('fail'); return false; });
  }
  function subscribeLive() {
    if (!BUS || typeof EventSource === 'undefined') return;
    if (es) { try { es.close(); } catch (e) {} es = null; }
    var since = lastEventTime ? String(lastEventTime) : '12h';
    try { es = new EventSource(BUS + '/sse?since=' + encodeURIComponent(since)); } catch (e) { es = null; return; }
    es.onopen = function () { setServer('ok'); };
    es.onmessage = function (e) {
      var msg = null;
      try { msg = JSON.parse(e.data); } catch (err) { return; }
      handleBusMessage(msg);
    };
    es.onerror = function () { setServer('fail'); };
  }
  /* Панель «Комментарии к экрану» — только комментарии этого браузера (localStorage).
     Комментарии других людей в панель не подмешиваются: они уходят в облако и копятся
     на общей странице «Все комментарии». Из облака берём только удаление: если комментарий
     удалили на общей странице — убираем его и здесь. */
  function mergeItems() {
    items = loadItems().filter(function (c) { return c && c.id && !isTombstoned(c.id, c); });
    saveItems();
  }
  function push(c) {
    if (!c) return Promise.resolve(false);
    if (!c.updatedAt) c.updatedAt = c.createdAt || new Date().toISOString();
    var ev = { v: 1, op: 'put', c: payloadOf(c) };
    c.syncError = null;
    return busPublish(ev).then(function (ok) {
      if (ok) {
        c.synced = true;
        cloud[c.id] = payloadOf(c);
        setServer('ok');
      } else {
        c.synced = false;
        c.syncError = 'error';
        setServer('fail');
      }
      if (c.page === PAGE) saveItems();
      renderList();
      return ok;
    });
  }
  /* досылаем ВСЁ неотправленное из этого браузера — по всем страницам, а не только по открытой:
     если человек оставлял комментарии на другой странице (и они тогда не ушли в облако),
     они отправятся при открытии любой страницы прототипа в этом браузере */
  function pushAllPending() {
    var all = readStore();
    var queue = [];
    Object.keys(all).forEach(function (page) {
      (Array.isArray(all[page]) ? all[page] : []).forEach(function (c) {
        if (c && c.id && c.synced !== true) queue.push({ page: page, c: c });
      });
    });
    if (!queue.length) return Promise.resolve(false);
    return queue.reduce(function (p, rec) {
      return p.then(function (any) {
        var c = rec.c;
        if (!c.updatedAt) c.updatedAt = c.createdAt || new Date().toISOString();
        if (!c.page) c.page = rec.page;
        var ev = { v: 1, op: 'put', c: payloadOf(c) };
        return busPublish(ev).then(function (ok) {
          if (ok) {
            c.synced = true;
            c.syncError = null;
            cloud[c.id] = payloadOf(c);
            setServer('ok');
            var all2 = readStore();
            (Array.isArray(all2[rec.page]) ? all2[rec.page] : []).forEach(function (x) {
              if (x && x.id === c.id) { x.synced = true; x.syncError = null; }
            });
            writeStore(all2);
          }
          return any || ok;
        });
      });
    }, Promise.resolve(false)).then(function (any) {
      if (any) { items = loadItems(); renderList(); }
      return any;
    });
  }
  function pushPending() { return pushAllPending(); }
  function removeRemote(id) {
    var ev = { v: 1, op: 'del', id: id, ts: new Date().toISOString() };
    tombstones[id] = ev.ts;
    delete cloud[id];
    saveSnap();
    busPublish(ev).then(function (ok) {
      if (!ok) { queueDel(ev); setServer('fail'); }
    });
  }
  function queueDel(ev) { var a = readOutbox(); a.push(ev); if (a.length > 200) a = a.slice(-200); writeOutbox(a); }
  function pull() {
    if (!BUS) return Promise.resolve(false);
    pushPending();
    flushOutbox();
    return pollEvents();
  }
  function startSync() {
    var cached = readCachedSnap();
    if (cached) { applySnapshot(cached); }
    mergeItems();
    renderList();
    loadSnapshot().then(function (ok) { if (ok) pollEvents(); });
    pollEvents().then(function () { subscribeLive(); });
    pushPending();
    flushOutbox();
    setInterval(function () {
      if (document.hidden) return;
      pushPending();
      flushOutbox();
      if (!es || es.readyState !== 1) pollEvents();
    }, 15000);
  }
  function loadConfig() {
    if (!CONFIG_URL) return;
    /* локальное открытие (file://): config.json не читается fetch-ом — работают значения по умолчанию
       (шина ntfy и снимок data.json), ошибок в консоли нет */
    if (location.protocol === 'file:') return;
    fetchTimeout(CONFIG_URL + '?t=' + Date.now(), { cache: 'no-store' }, 30000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        var bus = cfg && cfg.bus ? String(cfg.bus).trim() : '';
        var snap = cfg && cfg.snapshot ? String(cfg.snapshot).trim() : '';
        var busChanged = false;
        if (bus && bus !== BUS) { BUS = bus; busChanged = true; }
        if (snap) { try { SNAPSHOT_URL = new URL(snap, CONFIG_URL).href; } catch (e) {} }
        if (busChanged) { pollEvents().then(subscribeLive); }
      })
      .catch(function () {});
  }

  /* ── перенос старых локальных комментариев (docsComments / vitComments / kdsComboComments) ── */
  /* файл → папка прототипа: по имени файла из старых локальных ключей восстанавливаем адрес страницы */
  var KNOWN_DIRS = {
    'documents-mass-post.html': 'Склад/Документы/',
    'banner-new.html': 'VIT/Banners/', 'banner-new-v2.html': 'VIT/Banners/',
    'banners-spisok.html': 'VIT/Banners/', 'banners-spisok-v2.html': 'VIT/Banners/', 'banners-spisok-v3.html': 'VIT/Banners/',
    'groups.html': 'VIT/Banners/',
    'external-menu.html': 'VIT/Stickers/', 'external-menu-all.html': 'VIT/Stickers/', 'external-menu-v2.html': 'VIT/Stickers/',
    'sticker-card.html': 'VIT/Stickers/', 'sticker-card-chips.html': 'VIT/Stickers/', 'stickers.html': 'VIT/Stickers/'
  };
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

    /* Документы: docsComments:v1 = { screenId: { label, items:[{id,text,ts}] } } — переносим с любой страницы */
    takeMap('docsComments:v1', true, function (sid, rec) {
      var f = String(sid).split('?')[0];
      var d = f === file ? dir : (KNOWN_DIRS[f] || '');
      if (!d) return false;
      addAll(PREFIX + d + sid, (rec && rec.label) || sid, (rec && rec.items) || []);
      return true;
    });
    /* VIT: vitComments:v1 = { screenId: { label, items:[…] } } — переносим с любой страницы */
    takeMap('vitComments:v1', true, function (sid, rec) {
      var f = String(sid).split('?')[0];
      var d = f === file ? dir : (KNOWN_DIRS[f] || '');
      if (!d) return false;
      addAll(PREFIX + d + sid, (rec && rec.label) || sid, (rec && rec.items) || []);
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
      '.proto-cmt__arow{display:flex;align-items:center;gap:8px;}' +
      '.proto-cmt__author{flex:1;min-width:0;height:32px;padding:0 10px;border:1px solid #e0e0e0;border-radius:8px;background:#fff;' +
        'font:400 13px/18px "Roboto","Helvetica Neue",Arial,sans-serif;color:#333;}' +
      '.proto-cmt__author:focus{outline:none;border-color:#448aff;}' +
      '.proto-cmt__kind{display:inline-flex;gap:2px;padding:2px;background:#f2f4f7;border-radius:8px;flex:0 0 auto;}' +
      '.proto-cmt__kindb{border:0;background:transparent;border-radius:6px;padding:4px 8px;' +
        'font:500 11px/16px "Roboto","Helvetica Neue",Arial,sans-serif;color:#5f6672;cursor:pointer;}' +
      '.proto-cmt__kindb.is-on{background:#fff;color:#1f2328;box-shadow:0 1px 2px rgba(31,35,40,.14);}' +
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
          '<button class="proto-cmt__close" type="button" data-pcmt-close title="Закрыть" aria-label="Закрыть">&times;</button>' +
        '</div>' +
        '<div class="proto-cmt__status" data-pcmt-status></div>' +
        '<ul class="proto-cmt__list" data-pcmt-list></ul>' +
        '<p class="proto-cmt__empty" data-pcmt-empty hidden>Пока нет. Напишите замечание — оно сохранится в облаке.</p>' +
        '<div class="proto-cmt__add">' +
          '<div class="proto-cmt__arow">' +
            '<input class="proto-cmt__author" type="text" data-pcmt-author placeholder="Ваше имя" maxlength="40" aria-label="Ваше имя">' +
            '<div class="proto-cmt__kind" role="group" aria-label="Тип комментария">' +
              '<button type="button" class="proto-cmt__kindb is-on" data-pcmt-kind="task" aria-pressed="true" title="Нужно исправить">Задача</button>' +
              '<button type="button" class="proto-cmt__kindb" data-pcmt-kind="note" aria-pressed="false" title="Просто заметка">Заметка</button>' +
            '</div>' +
          '</div>' +
          '<div class="proto-cmt__row">' +
            '<textarea class="proto-cmt__input" data-pcmt-input rows="2" placeholder="Замечание к экрану…" aria-label="Замечание к экрану"></textarea>' +
            '<button class="proto-cmt__send" type="button" data-pcmt-send disabled>Добавить</button>' +
          '</div>' +
        '</div>' +
        '<p class="proto-cmt__hint">Здесь — только ваши комментарии из этого браузера. Все комментарии со всех браузеров собираются на общей странице «Все комментарии». Ctrl+Enter — добавить.</p>';
    }
    var author = panel.querySelector('[data-pcmt-author]');
    if (author && !author.value) {
      try { author.value = localStorage.getItem(AUTHOR_KEY) || ''; } catch (e) {}
    }
    var kindBtns = panel.querySelectorAll('[data-pcmt-kind]');
    if (kindBtns.length) {
      var initKind = 'task';
      try { initKind = localStorage.getItem(KIND_KEY) === 'note' ? 'note' : 'task'; } catch (e) {}
      for (var ki = 0; ki < kindBtns.length; ki++) {
        var on = kindBtns[ki].getAttribute('data-pcmt-kind') === initKind;
        kindBtns[ki].classList.toggle('is-on', on);
        kindBtns[ki].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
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
      meta.push(c.kind === 'note' ? 'заметка' : 'задача');
      if (c.done) meta.push('закрыто');
      return '<li class="proto-cmt__i" data-pcmt-id="' + esc(c.id) + '">' +
        '<div class="proto-cmt__b">' +
          '<span class="proto-cmt__t">' + esc(c.body || '') + '</span>' +
          '<span class="proto-cmt__meta">' + esc(meta.join(' · ')) + '</span>' +
          (c.synced === true || LOCAL_ONLY ? '' : '<span class="proto-cmt__meta is-pending">не отправлено в облако — повторим при связи</span>') +
        '</div>' +
        '<button class="proto-cmt__del" type="button" data-pcmt-del="' + esc(c.id) + '" title="Удалить" aria-label="Удалить">&times;</button>' +
        '</li>';
    }).join('');
    countEl.textContent = visible.length ? String(visible.length) : '';
    countEl.classList.toggle('proto-cmt__n--zero', !visible.length);
    emptyEl.hidden = visible.length > 0;
    var pending = LOCAL_ONLY ? 0 : visible.filter(function (c) { return c.synced !== true; }).length;
    var text = LOCAL_ONLY ? 'Локальный файл — комментарии только в этом браузере'
      : (serverState === 'ok' ? 'Облако: подключено' : (serverState === 'fail' ? 'Облако недоступно — сохранено локально, отправим при связи' : 'Подключение к облаку…'));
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
    var kindEl = panel.querySelector('.proto-cmt__kindb.is-on');
    var kind = kindEl && kindEl.getAttribute('data-pcmt-kind') === 'note' ? 'note' : 'task';
    var c = {
      id: uid(),
      page: PAGE,
      anchor: { quote: screenLabel(STATE_OVERRIDE) },
      author: author,
      body: text,
      kind: kind,
      createdAt: new Date().toISOString(),
      done: false,
      synced: false
    };
    c.updatedAt = c.createdAt;
    items.push(c);
    saveItems();
    if (ta) ta.value = '';
    renderList();
    if (ta) ta.focus();
    if (!LOCAL_ONLY) push(c);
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
      var kb = t.closest('[data-pcmt-kind]');
      if (kb) {
        var group = kb.closest('.proto-cmt__kind');
        if (group) {
          var all = group.querySelectorAll('[data-pcmt-kind]');
          for (var bi = 0; bi < all.length; bi++) {
            var on = all[bi] === kb;
            all[bi].classList.toggle('is-on', on);
            all[bi].setAttribute('aria-pressed', on ? 'true' : 'false');
          }
        }
        try { localStorage.setItem(KIND_KEY, kb.getAttribute('data-pcmt-kind') === 'note' ? 'note' : 'task'); } catch (e) {}
        return;
      }
      var del = t.closest('[data-pcmt-del]');
      if (del) { deleteFromPanel(del.getAttribute('data-pcmt-del')); }
    });
    /* смена экрана в панели ревью меняет и страницу комментариев (state берём и из события —
       ds-review обновляет адрес до события, но прямой вызов события тоже должен работать) */
    document.addEventListener('dsreview:state', function (e) { mount(e && e.detail && e.detail.id ? String(e.detail.id) : null); });
    window.addEventListener('online', function () { pull(); pushPending(); flushOutbox(); });
    window.addEventListener('focus', function () { if (!es || es.readyState !== 1) pull(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && (!es || es.readyState !== 1)) pull(); });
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
    mergeItems();
    renderList();
    if (BUS) { pollEvents(); pushPending(); }
  }

  function init() {
    migrateLegacy();
    PAGE = pageId();
    items = loadItems();
    ensureDom();
    bind();
    LOCAL_ONLY = location.protocol === 'file:';
    renderList();
    if (LOCAL_ONLY) return;
    BUS = DEFAULT_BUS;
    try { SNAPSHOT_URL = new URL('data.json', SCRIPT_SRC || location.href).href; } catch (e) {}
    startSync();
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
