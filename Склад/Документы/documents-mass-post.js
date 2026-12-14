/* Документы · массовое проведение черновиков — поведение прототипа.
   Состояния: ?state=default|check|progress|summary|empty|norights и панель ревью (событие dsreview:state). */
(function () {
  'use strict';

  /* ── данные строк ─────────────────────────────────────────────────────────
     Реальные документы демо-админки iikoWeb (chain-demka.iikoweb.ru, adm),
     GET /api/documents/list/166846?dateFrom=2024-01-01&dateTo=2026-12-31T23:59:59Z&store=166846:
     тип, номер, дата, сумма, статус — из API; колонки Поставщик, Получатель (rec),
     Концепция (conc) и признак комментария (cmt) — как отрисовано в таблице демо.
     o — приоритет проведения: 1 складские движения, 2 акты услуг (правило постановки);
     st: draft | posted; flags: edo — заблокирован в ЭДО, inv — инвентаризация,
     noright — нет права проведения (сценарные условия постановки) */
  var ORIGINAL = [
    { t: 'Приходная накладная', o: 1, n: '510007', sup: '—', rec: 'Склад Авроры_211', d: '30.12.2026 07:00', conc: 'Без концепции', s: 9982.91, st: 'draft', cmt: true },
    { t: 'Инвентаризация', o: 0, n: '510057', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '10.11.2026 23:59', conc: 'Без концепции', s: 137921.96, st: 'posted' },
    { t: 'Приходная накладная', o: 1, n: '510291', sup: 'Магнит', rec: 'Склад Авроры_211', d: '25.09.2026 14:46', conc: 'Без концепции', s: 450, st: 'posted' },
    { t: 'Акт реализации', o: 1, n: '510108', sup: 'Склад Авроры_211', rec: '—', d: '08.09.2026 23:00', conc: 'Без концепции', s: 908, st: 'posted', cmt: true },
    { t: 'Инвентаризация', o: 0, n: '510055', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '12.08.2026 23:59', conc: 'Без концепции', s: 0, st: 'draft', inv: true },
    { t: 'Возврат от покупателя', o: 1, n: '510017', sup: '—', rec: 'Склад Авроры_211', d: '28.07.2026 13:17', conc: 'Без концепции', s: 240, st: 'posted', cmt: true },
    { t: 'Акт списания', o: 1, n: '510113', sup: 'Склад кухни', rec: '—', d: '06.07.2026 23:00', conc: 'Без концепции', s: 0, st: 'draft', edo: true },
    { t: 'Приходная накладная', o: 1, n: '510287', sup: 'ИП Агеев Денис Александрович', rec: 'Склад Авроры_211', d: '06.07.2026 09:57', conc: 'Без концепции', s: 0, st: 'draft', edo: true },
    { t: 'Акт списания', o: 1, n: '510112', sup: 'Склад Авроры_211', rec: '—', d: '26.06.2026 23:00', conc: 'Без концепции', s: 2078.89, st: 'posted' },
    { t: 'Расходная накладная', o: 1, n: '510057', sup: 'Склад Авроры_211', rec: 'vp26', d: '01.06.2026 18:07', conc: 'Без концепции', s: 5, st: 'posted', cmt: true },
    { t: 'Акт реализации', o: 1, n: '510081', sup: 'Склад Авроры_211', rec: '—', d: '26.05.2026 23:00', conc: 'Без концепции', s: 3325, st: 'draft', edo: true, cmt: true },
    { t: 'Акт приема услуг', o: 2, n: '510030', sup: '—', rec: '—', d: '22.05.2026 09:00', conc: 'Без концепции', s: 0.55, st: 'posted', cmt: true },
    { t: 'Приходная накладная', o: 1, n: '510271', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '20.05.2026 09:39', conc: 'Без концепции', s: 122, st: 'draft', noright: true },
    { t: 'Акт разбора', o: 1, n: '510005', sup: 'Бар', rec: 'Бар', d: '08.05.2026 23:59', conc: 'Без концепции', s: 122, st: 'posted' },
    { t: 'Внутреннее перемещение', o: 1, n: '510013', sup: 'Бар', rec: 'Новый склад Мишаня', d: '08.05.2026 14:40', conc: 'Без концепции', s: 15006, st: 'posted' },
    { t: 'Возврат поставщику', o: 1, n: '510010', sup: 'Бар', rec: 'манты', d: '08.05.2026 14:14', conc: 'Закупщик БИКО', s: 144, st: 'posted' },
    { t: 'Приходная накладная', o: 1, n: '510265', sup: 'Магнит', rec: 'Бар', d: '08.05.2026 14:02', conc: 'Закупщик БИКО', s: 1230, st: 'draft', cmt: true },
    { t: 'Акт приготовления', o: 1, n: '510007', sup: 'Бар', rec: 'Новый склад Мишаня', d: '08.05.2026 11:00', conc: 'Без концепции', s: 122, st: 'posted' },
    { t: 'Приходная накладная', o: 1, n: '510259', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '04.05.2026 11:01', conc: 'Без концепции', s: 1252, st: 'draft' },
    { t: 'Расходная накладная', o: 1, n: '510044', sup: 'Склад Авроры_211', rec: 'Demka-revolution-2: Революционная_133', d: '04.05.2026 09:42', conc: 'Без концепции', s: 651, st: 'draft' },
    { t: 'Акт переработки', o: 1, n: '510023', sup: 'Склад кухни', rec: 'Склад кухни', d: '22.04.2026 08:00', conc: 'Без концепции', s: 95, st: 'posted' },
    { t: 'Приходная накладная', o: 1, n: '510206', sup: 'Еда Века, ООО', rec: 'Новый склад Мишаня', d: '08.04.2026 08:00', conc: 'Без концепции', s: 950, st: 'draft' },
    { t: 'Приходная накладная', o: 1, n: '510154', sup: 'Магнит', rec: 'Склад Авроры_211', d: '16.03.2026 14:16', conc: 'Без концепции', s: 500, st: 'draft' },
    { t: 'Акт оказания услуг', o: 2, n: '510004', sup: '—', rec: 'Mikki', d: '02.03.2026 23:00', conc: 'Без концепции', s: 0, st: 'posted' },
    { t: 'Возврат поставщику', o: 1, n: '510004', sup: 'Склад Авроры_211', rec: 'Test test 1', d: '20.02.2026 17:44', conc: 'Без концепции', s: 2, st: 'draft' },
    { t: 'Приходная накладная', o: 1, n: '510090', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '09.02.2026 09:00', conc: 'Без концепции', s: 5000, st: 'draft', cmt: true }
  ];

  /* копия первого экрана «фильтры в шапке таблицы»: иконка фильтра у столбца → меню значений */
  var COLVARIANT = !!(document.body && document.body.classList.contains('mp-colfilter'));
  var CF_COLS = { type: ['type', 'status'], sup: ['sup'], rec: ['rec'], conc: ['conc'] };
  var KINDS = ['type', 'status', 'sup', 'rec', 'conc'];
  var QUICK = [
    { kind: 'type', label: 'Тип документа' },
    { kind: 'status', label: 'Статус документа' }
  ];
  var PANEL_FILTERS = [
    { kind: 'type', label: 'Тип документа', placeholder: 'Выберите тип документа' },
    { kind: 'status', label: 'Статус документа', placeholder: 'Выберите статус документа' },
    { kind: 'sup', label: 'Поставщик', placeholder: 'Выберите поставщика' },
    { kind: 'rec', label: 'Получатель', placeholder: 'Выберите получателя' }
  ];
  var STATUS_LABEL = { draft: 'Черновик', posted: 'Проведён' };

  var docs = [];
  var filter = { type: [], status: [], sup: [], rec: [], conc: [] };
  var quick = {};
  var quickPop = null;
  var quickKind = null;
  var panelFields = {};
  var panelPop = null;
  var panelPending = { type: [], status: [], sup: [], rec: [], conc: [] };
  function pendingFromFilter() {
    var out = {};
    KINDS.forEach(function (k) { out[k] = filter[k].slice(); });
    return out;
  }
  function emptyPending() {
    var out = {};
    KINDS.forEach(function (k) { out[k] = []; });
    return out;
  }
  var emptyState = false;
  var noRights = false;
  var willPost = [];
  var cannot = [];

  var $ = function (s) { return document.querySelector(s); };

  function cloneData() {
    docs = ORIGINAL.map(function (d) {
      var c = {};
      for (var k in d) { if (Object.prototype.hasOwnProperty.call(d, k)) c[k] = d[k]; }
      return c;
    });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(v) {
    return v.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';
  }
  function unique(list) {
    var out = [];
    list.forEach(function (v) { if (out.indexOf(v) === -1) out.push(v); });
    return out;
  }

  /* ── фильтры ───────────────────────────────────────────────────────────── */
  function matches(d) {
    function ok(list, v) { return !list.length || list.indexOf(v) !== -1; }
    return ok(filter.status, d.st) && ok(filter.type, d.t) && ok(filter.sup, d.sup) &&
      ok(filter.rec, d.rec) && ok(filter.conc, d.conc);
  }
  function visible() { return docs.filter(matches); }
  /* черновики под фильтром, кроме инвентаризаций — они в массовое проведение не входят */
  function drafts() {
    return visible().filter(function (d) { return d.st === 'draft' && !d.inv; });
  }
  /* то, что реально уйдёт в проведение: без блокировки в ЭДО и с правом проведения */
  function postable() {
    return drafts().filter(function (d) { return !d.edo && !d.noright; });
  }
  function counter() { return emptyState ? 0 : postable().length; }

  /* порядок проведения (постановка п.9): сначала складские движения, потом услуги; внутри — по дате */
  function dateKey(v) {
    var p = (v || '').split(' ')[0].split('.');
    return p.length === 3 ? p[2] + p[1] + p[0] : '';
  }
  function byOrder(a, b) {
    if (a.o !== b.o) return a.o - b.o;
    var ka = dateKey(a.d), kb = dateKey(b.d);
    return ka < kb ? -1 : (ka > kb ? 1 : 0);
  }
  function cannotWhy(d) {
    return d.edo ? 'документ заблокирован в ЭДО' : 'нет права на проведение';
  }

  function filterOptions(kind) {
    if (kind === 'status') {
      return [{ v: 'draft', l: STATUS_LABEL.draft }, { v: 'posted', l: STATUS_LABEL.posted }];
    }
    var src = kind === 'type' ? 't' : kind === 'sup' ? 'sup' : kind === 'rec' ? 'rec' : kind === 'conc' ? 'conc' : 'st';
    return unique(docs.map(function (d) { return d[src]; })).map(function (v) { return { v: v, l: v }; });
  }
  function chipText(kind, value) {
    return kind === 'status' ? STATUS_LABEL[value] || value : value;
  }

  /* ── столбцы таблицы: сортировка, ширина, порядок, видимость (паттерны гайда Table) ── */
  /* колонки — видимый набор таблицы демо-админки iikoWeb:
     Тип документа · Номер · Дата · Поставщик · Получатель · Сумма · Концепция */
  var COLS = [
    { key: 'type', title: 'Тип документа', cls: 'c-type', w: 186 },
    { key: 'num', title: 'Номер', cls: 'c-num', w: 96 },
    { key: 'date', title: 'Дата', cls: 'c-date', w: 140 },
    { key: 'sup', title: 'Поставщик', cls: 'c-sup', w: 164 },
    { key: 'rec', title: 'Получатель', cls: 'c-rec', w: 158 },
    { key: 'sum', title: 'Сумма', cls: 'c-sum', w: 112 },
    { key: 'conc', title: 'Концепция', cls: 'c-conc', w: 118 }
  ];
  var cols = COLS.map(function (c) { return { key: c.key, title: c.title, cls: c.cls, w: c.w, visible: true }; });
  var sortState = { key: 'date', dir: 'desc' };
  var colMenu = null;
  var resizeState = null;
  var createMenu = null;
  var colFilterMenu = null;
  var colFilterAnchor = null;
  /* типы документов для кнопки «Создать» — реальные типы демо-админки iikoWeb */
  var CREATE_TYPES = ['Приходная накладная', 'Расходная накладная', 'Внутреннее перемещение', 'Возврат поставщику', 'Возврат от покупателя', 'Акт списания', 'Акт реализации', 'Акт переработки', 'Акт приготовления', 'Акт разбора', 'Акт приема услуг', 'Акт оказания услуг', 'Инвентаризация'];

  function colByKey(key) {
    for (var i = 0; i < cols.length; i++) if (cols[i].key === key) return cols[i];
    return null;
  }
  function visibleCols() { return cols.filter(function (c) { return c.visible; }); }

  function dateFullKey(v) {
    var p = (v || '').split(' ');
    var d = p[0].split('.');
    return d.length === 3 ? d[2] + d[1] + d[0] + (p[1] || '').replace(':', '') : '';
  }
  function sortValue(d, key) {
    if (key === 'type') return d.t;
    if (key === 'num') return d.n;
    if (key === 'sup') return d.sup;
    if (key === 'rec') return d.rec;
    if (key === 'conc') return d.conc;
    if (key === 'date') return dateFullKey(d.d);
    if (key === 'sum') return d.s;
    return '';
  }
  function cmpValues(a, b, key) {
    if (key === 'sum') return a - b;
    if (key === 'date') return a < b ? -1 : (a > b ? 1 : 0);
    return String(a).localeCompare(String(b), 'ru', { numeric: key === 'num' });
  }
  function sortedRows() {
    var rows = visible();
    if (!sortState) return rows;
    var key = sortState.key;
    var dir = sortState.dir === 'desc' ? -1 : 1;
    return rows.slice().sort(function (a, b) {
      return cmpValues(sortValue(a, key), sortValue(b, key), key) * dir;
    });
  }
  function toggleSort(key) {
    var col = colByKey(key);
    if (!col || !col.visible) return;
    if (!sortState || sortState.key !== key) sortState = { key: key, dir: 'asc' };
    else if (sortState.dir === 'asc') sortState = { key: key, dir: 'desc' };
    else sortState = null;
    render();
  }

  function cellValue(d, key) {
    if (key === 'num') return d.n;
    if (key === 'sup') return d.sup;
    if (key === 'rec') return d.rec;
    if (key === 'conc') return d.conc;
    if (key === 'date') return d.d;
    if (key === 'sum') return d.s ? fmt(d.s) : '—';
    return '';
  }
  function colWidthStyle(node, col, grow) {
    node.style.flex = (grow ? '1 1 ' : '0 0 ') + col.w + 'px';
    node.style.width = col.w + 'px';
    node.style.minWidth = col.w + 'px';
  }
  function applyColWidths() {
    var vis = visibleCols();
    var lastKey = vis.length ? vis[vis.length - 1].key : null;
    vis.forEach(function (col) {
      var grow = col.key === lastKey;
      var nodes = document.querySelectorAll('#thead [data-col="' + col.key + '"], #tbody [data-col="' + col.key + '"]');
      Array.prototype.forEach.call(nodes, function (n) { colWidthStyle(n, col, grow); });
    });
  }

  function buildHeader() {
    var head = $('#thead');
    if (!head) return;
    head.innerHTML = '';
    var vis = visibleCols();
    vis.forEach(function (col, idx) {
      var grow = idx === vis.length - 1;
      var thCell = el('div', 'ds-table-header-cell th-sort ' + col.cls);
      thCell.setAttribute('data-col', col.key);
      thCell.setAttribute('role', 'button');
      thCell.setAttribute('tabindex', '0');
      thCell.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
      var active = sortState && sortState.key === col.key;
      if (active) thCell.setAttribute('aria-sort', sortState.dir === 'asc' ? 'ascending' : 'descending');
      colWidthStyle(thCell, col, grow);

      var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
      var right = el('span', 'ds-text-ui__element-right');
      var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (active ? ' is-on' : ''));
      var glyph = el('span', 'material-icons', active && sortState.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
      glyph.setAttribute('aria-hidden', 'true');
      ico.appendChild(glyph);
      right.appendChild(ico);
      if (COLVARIANT && CF_COLS[col.key]) {
        var fico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-filter');
        fico.setAttribute('role', 'button');
        fico.setAttribute('tabindex', '0');
        fico.setAttribute('data-colfilter', col.key);
        fico.setAttribute('aria-label', 'Фильтр по столбцу «' + col.title + '»');
        fico.setAttribute('aria-haspopup', 'menu');
        fico.setAttribute('aria-expanded', 'false');
        var fglyph = el('span', 'material-icons', 'filter_list');
        fglyph.setAttribute('aria-hidden', 'true');
        fico.appendChild(fglyph);
        var fdot = el('span', 'ds-badge ds-badge--point ds-badge--accent th-filter-dot');
        fdot.hidden = !colFilterActive(col.key);
        fdot.setAttribute('aria-hidden', 'true');
        fico.appendChild(fdot);
        right.appendChild(fico);
      }
      ui.appendChild(content);
      ui.appendChild(right);
      ec.appendChild(ui);
      thCell.appendChild(ec);

      var rz = el('span', 'th-resizer');
      rz.setAttribute('data-resize', col.key);
      rz.setAttribute('title', 'Изменить ширину столбца');
      thCell.appendChild(rz);
      var dh = el('button', 'th-drag');
      dh.type = 'button';
      dh.setAttribute('data-dragcol', col.key);
      dh.setAttribute('title', 'Перетащить колонку');
      dh.setAttribute('aria-label', 'Перетащить колонку «' + col.title + '»');
      var dhi = el('span', 'ds-icon-size ds-icon-size--4x');
      var dhm = el('span', 'material-icons', 'drag_indicator');
      dhm.setAttribute('aria-hidden', 'true');
      dhi.appendChild(dhm);
      dh.appendChild(dhi);
      thCell.appendChild(dh);
      head.appendChild(thCell);
    });

    var act = el('div', 'ds-table-header-cell c-actions');
    act.style.flex = '0 0 52px';
    act.style.width = '52px';
    var btn = el('button', 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text');
    btn.type = 'button';
    btn.id = 'btnColSettings';
    btn.setAttribute('aria-label', 'Настройки столбцов');
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('title', 'Настройки столбцов');
    var bi = el('span', 'ds-btn-icon__icon');
    var bs = el('span', 'ds-icon-size ds-icon-size--5x');
    var bm = el('span', 'material-icons', 'settings');
    bm.setAttribute('aria-hidden', 'true');
    bs.appendChild(bm);
    bi.appendChild(bs);
    btn.appendChild(bi);
    act.appendChild(btn);
    head.appendChild(act);
  }

  /* ── таблица ───────────────────────────────────────────────────────────── */
  function statusNode(d) {
    var wrap = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', d.t));
    var st = d.st === 'posted' ? 'Проведён' : 'Черновик';
    if (d.inv && d.st !== 'posted') st += ' · массово не проводится';
    var badge = el('span', 'ds-status ds-status--text ' + (d.st === 'posted' ? 'ds-status--positive' : (d.inv ? 'ds-status--neutral' : 'ds-status--warning')));
    badge.appendChild(el('span', 'ds-status__label', st));
    var down = el('span', 'ds-text-ui__label-down');
    down.appendChild(badge);
    content.appendChild(down);
    wrap.appendChild(content);
    return wrap;
  }

  function tableCell(cls, text, isLink, hasComment) {
    var c = el('div', 'ds-table-content-cell ' + cls + (isLink ? ' ds-table-content-cell--link' : ''));
    var box = el('div', 'ds-table-content-cell__element');
    var tui = textUi(text);
    if (isLink) {
      var li = tui.querySelector('.ds-text-ui__list-item');
      if (li) {
        li.setAttribute('role', 'link');
        li.setAttribute('tabindex', '0');
        if (hasComment) {
          li.classList.add('mp-num-link');
          var cmt = el('span', 'mp-num-cmt');
          cmt.setAttribute('title', 'Есть комментарий');
          var ci = el('span', 'ds-icon-size ds-icon-size--4x');
          var cm = el('span', 'material-icons', 'chat_bubble_outline');
          cm.setAttribute('aria-hidden', 'true');
          ci.appendChild(cm);
          cmt.appendChild(ci);
          li.appendChild(cmt);
        }
      }
    }
    box.appendChild(tui);
    c.appendChild(box);
    return c;
  }

  function render() {
    var tb = $('#tbody');
    tb.innerHTML = '';
    buildHeader();
    var rows = sortedRows();
    var vis = visibleCols();

    rows.forEach(function (d, i) {
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : ''));
      vis.forEach(function (col, idx) {
        var grow = idx === vis.length - 1;
        var td;
        if (col.key === 'type') {
          td = el('div', 'ds-table-content-cell ' + col.cls);
          td.appendChild(statusNode(d));
        } else {
          td = tableCell(col.cls, cellValue(d, col.key), col.key === 'num', col.key === 'num' && !!d.cmt);
        }
        td.setAttribute('data-col', col.key);
        colWidthStyle(td, col, grow);
        row.appendChild(td);
      });

      var act = el('div', 'ds-table-content-cell c-actions');
      act.style.flex = '0 0 52px';
      act.style.width = '52px';
      var actWrap = el('div', 'ds-table-content-cell__element row-actions');
      var more = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state');
      more.setAttribute('role', 'button');
      more.setAttribute('tabindex', '0');
      more.setAttribute('aria-label', 'Действия с документом');
      more.appendChild(el('span', 'material-icons', 'more_vert'));
      actWrap.appendChild(more);
      act.appendChild(actWrap);
      row.appendChild(act);
      tb.appendChild(row);
    });

    if (!rows.length) {
      var empty = el('div', 'ds-table-content-row is-last');
      var c = el('div', 'ds-table-content-cell c-type');
      c.style.flex = '1 1 auto';
      c.style.width = 'auto';
      c.appendChild(el('span', 'ds-text-body-s-14-normal-regular', 'Документов по выбранным фильтрам не найдено'));
      empty.appendChild(c);
      tb.appendChild(empty);
    }

    updateCounters(rows);
    updateQuickFields();
    updatePanelFields();
    updateFilterDot();
  }

  function anyFilterActive() {
    return KINDS.some(function (k) { return filter[k].length > 0; });
  }
  function colFilterActive(key) {
    var kinds = CF_COLS[key] || [];
    return kinds.some(function (k) { return filter[k].length > 0; });
  }

  function updateFilterDot() {
    var dot = document.getElementById('filterDot');
    if (dot) dot.hidden = !anyFilterActive();
  }

  function updateCounters(rows) {
    var n = counter();
    $('#nDrafts').textContent = n;
    var btn = $('#btnPost');
    btn.disabled = n === 0 || noRights;
    btn.title = noRights ? 'Нет права проведения' : (n === 0 ? 'Нет черновиков под текущим фильтром' : '');
    $('#tabActive').textContent = 'Активные (' + rows.length + ')';
    /* итог подвала — по всем видимым строкам списка (не только по черновикам):
       черновики под фильтром считает кнопка «Провести черновики (N)» */
    var sum = rows.reduce(function (a, d) { return a + d.s; }, 0);
    $('#pfCount').textContent = rows.length;
    $('#pfSum').textContent = fmt(sum);
  }

  /* ── быстрые фильтры в полосе над таблицей: Select form + Select container ── */
  function buildQuickFilters() {
    var host = $('#quickFilters');
    if (!host) return;
    host.innerHTML = '';
    QUICK.forEach(function (q) {
      var anchor = el('span', 'filter-anchor');
      var form = el('div', 'ds-select-form ds-select-form--xs ds-select-form--empty fsel');
      form.id = 'qf-' + q.kind;
      form.setAttribute('role', 'combobox');
      form.setAttribute('tabindex', '0');
      form.setAttribute('aria-haspopup', 'listbox');
      form.setAttribute('aria-expanded', 'false');
      form.setAttribute('aria-label', q.label);

      var input = el('div', 'ds-input ds-input--xs ds-input--empty');
      var frame = el('div', 'ds-input__frame');
      var content = el('div', 'ds-input__content');
      var value = el('span', 'ds-input__field', q.label);
      content.appendChild(value);

      var icons = el('span', 'ds-input__icon ds-icon-group');
      var clear = el('span', 'ds-icon-group__icon');
      clear.setAttribute('role', 'button');
      clear.setAttribute('tabindex', '0');
      clear.setAttribute('aria-label', 'Сбросить фильтр «' + q.label + '»');
      clear.hidden = true;
      var clearBox = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state');
      var clearGlyph = el('span', 'material-icons', 'close');
      clearGlyph.setAttribute('aria-hidden', 'true');
      clearBox.appendChild(clearGlyph);
      clear.appendChild(clearBox);
      icons.appendChild(clear);

      var arrowBox = el('span', 'ds-icon-group__icon');
      var arrowSize = el('span', 'ds-icon-size ds-icon-size--5x');
      var arrowGlyph = el('span', 'material-icons', 'arrow_drop_down');
      arrowGlyph.setAttribute('aria-hidden', 'true');
      arrowSize.appendChild(arrowGlyph);
      arrowBox.appendChild(arrowSize);
      icons.appendChild(arrowBox);

      frame.appendChild(content);
      frame.appendChild(icons);
      input.appendChild(frame);
      form.appendChild(input);
      anchor.appendChild(form);

      var pop = el('div', 'ds-select-container fpop');
      pop.id = 'qf-' + q.kind + '-pop';
      pop.setAttribute('role', 'listbox');
      pop.setAttribute('aria-multiselectable', 'true');
      pop.setAttribute('aria-label', q.label);
      pop.hidden = true;
      anchor.appendChild(pop);
      host.appendChild(anchor);

      quick[q.kind] = { cfg: q, form: form, input: input, value: value, clear: clear, pop: pop };

      form.addEventListener('click', function (e) {
        e.stopPropagation();
        if (quickPop === pop && !pop.hidden) { closeQuickPop(); return; }
        openQuickPop(q.kind);
      });
      form.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          openQuickPop(q.kind);
        }
      });
      function clearQuick(e) {
        e.stopPropagation();
        filter[q.kind] = [];
        if (quickPop === pop) closeQuickPop();
        render();
      }
      clear.addEventListener('click', clearQuick);
      clear.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clearQuick(e); }
      });
      pop.addEventListener('click', function (e) { e.stopPropagation(); });
    });
    updateQuickFields();
  }

  /* ширина поля — по названию самого селекта (подпись + счётчик «: N» + крестик сброса + стрелка),
     а не по выбранному значению: значение в поле обрезается многоточием, крестик его не перекрывает.
     Меряем временно: подпись со счётчиком и видимый крестик (до 2 цифр). */
  function fitQuickFields() {
    QUICK.forEach(function (q) {
      var f = quick[q.kind];
      if (!f) return;
      var prevText = f.value.textContent;
      var prevHidden = f.clear.hidden;
      f.value.textContent = q.label + ': 99';
      f.clear.hidden = false;
      f.form.style.width = '';
      var w = Math.ceil(f.form.getBoundingClientRect().width);
      f.form.style.width = w + 'px';
      f.value.textContent = prevText;
      f.clear.hidden = prevHidden;
    });
  }

  function updateQuickFields() {
    QUICK.forEach(function (q) {
      var f = quick[q.kind];
      if (!f) return;
      var list = filter[q.kind];
      var on = list.length > 0;
      f.value.textContent = on
        ? q.label + ': ' + list.length
        : q.label;
      f.form.classList.toggle('ds-select-form--empty', !on);
      f.form.classList.toggle('ds-select-form--populated', on);
      f.input.classList.toggle('ds-input--empty', !on);
      f.input.classList.toggle('ds-input--populated', on);
      f.clear.hidden = !on;
    });
  }

  function buildQuickList(pop, kind) {
    var label = '';
    QUICK.forEach(function (q) { if (q.kind === kind) label = q.label; });
    pop.innerHTML = '';
    var title = el('div', 'ds-select-container__title');
    title.appendChild(el('span', 'fpop__title', label));
    pop.appendChild(title);
    pop.appendChild(el('div', 'ds-divider'));

    var content = el('div', 'ds-select-container__content fpop__scroll');
    var options = filterOptions(kind);

    var allItem = el('div', 'ds-select-item');
    allItem.setAttribute('role', 'option');
    allItem.setAttribute('tabindex', '-1');
    var allLeft = el('span', 'ds-select-item__element-left');
    var allLab = el('label', 'ds-checkbox');
    var allInp = document.createElement('input');
    allInp.type = 'checkbox';
    allInp.className = 'ds-checkbox__input';
    allInp.tabIndex = -1;
    allLab.appendChild(allInp);
    allLab.appendChild(el('span', 'ds-checkbox__box'));
    allLeft.appendChild(allLab);
    allItem.appendChild(allLeft);
    allItem.appendChild(el('span', 'ds-select-item__label', 'Все'));
    content.appendChild(allItem);
    content.appendChild(el('div', 'ds-divider'));

    function syncAll() {
      var boxes = content.querySelectorAll('.ds-select-item[data-value] .ds-checkbox__input');
      var picked = 0;
      Array.prototype.forEach.call(boxes, function (b) { if (b.checked) picked++; });
      allInp.checked = boxes.length > 0 && picked === boxes.length;
      allInp.indeterminate = picked > 0 && picked < boxes.length;
    }

    /* быстрый фильтр применяется сразу по клику — без кнопки «Применить» */
    function applyQuick() {
      var pickedNow = [];
      var items = content.querySelectorAll('.ds-select-item[data-value]');
      Array.prototype.forEach.call(items, function (it) {
        if (it.querySelector('.ds-checkbox__input').checked) pickedNow.push(it.getAttribute('data-value'));
      });
      filter[kind] = pickedNow.length === items.length ? [] : pickedNow;
      render();
    }

    options.forEach(function (o) {
      var item = el('div', 'ds-select-item');
      item.setAttribute('data-value', o.v);
      item.setAttribute('role', 'option');
      item.setAttribute('tabindex', '-1');
      var left = el('span', 'ds-select-item__element-left');
      var lab = el('label', 'ds-checkbox');
      var inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.className = 'ds-checkbox__input';
      inp.tabIndex = -1;
      inp.checked = filter[kind].indexOf(o.v) !== -1;
      lab.appendChild(inp);
      lab.appendChild(el('span', 'ds-checkbox__box'));
      left.appendChild(lab);
      item.appendChild(left);
      item.appendChild(el('span', 'ds-select-item__label', o.l));
      item.addEventListener('click', function (e) {
        if (e.target.closest('.ds-checkbox')) return;
        inp.checked = !inp.checked;
        syncAll();
        applyQuick();
      });
      inp.addEventListener('change', function () { syncAll(); applyQuick(); });
      content.appendChild(item);
    });

    allInp.addEventListener('change', function () {
      Array.prototype.forEach.call(content.querySelectorAll('.ds-select-item[data-value] .ds-checkbox__input'), function (b) {
        b.checked = allInp.checked;
      });
      syncAll();
      applyQuick();
    });
    allItem.addEventListener('click', function (e) {
      if (e.target.closest('.ds-checkbox')) return;
      allInp.checked = !allInp.checked;
      allInp.dispatchEvent(new Event('change'));
    });
    syncAll();

    pop.appendChild(content);
  }

  function openQuickPop(kind) {
    var f = quick[kind];
    if (!f) return;
    closeQuickPop();
    buildQuickList(f.pop, kind);
    f.pop.hidden = false;
    f.form.setAttribute('aria-expanded', 'true');
    quickPop = f.pop;
    quickKind = kind;
  }

  function closeQuickPop() {
    if (quickPop) quickPop.hidden = true;
    Object.keys(quick).forEach(function (k) {
      quick[k].form.setAttribute('aria-expanded', 'false');
    });
    quickPop = null;
    quickKind = null;
  }

  /* ── правая панель «Фильтры»: точечные фильтры (Select form M + Select container) ── */
  function buildPanelFilters() {
    var host = $('#panelFilters');
    if (!host) return;
    host.innerHTML = '';
    PANEL_FILTERS.forEach(function (q) {
      var anchor = el('span', 'filter-anchor');
      var form = el('div', 'ds-select-form ds-select-form--empty fp-field');
      form.id = 'pf-' + q.kind;
      form.setAttribute('role', 'combobox');
      form.setAttribute('tabindex', '0');
      form.setAttribute('aria-haspopup', 'listbox');
      form.setAttribute('aria-expanded', 'false');
      form.setAttribute('aria-label', q.label);

      var input = el('div', 'ds-input ds-input--m ds-input--empty');
      var frame = el('div', 'ds-input__frame');
      var content = el('div', 'ds-input__content');
      var label = el('span', 'ds-input__label', q.label);
      label.hidden = true;
      var value = el('span', 'ds-input__field', q.placeholder);
      content.appendChild(label);
      content.appendChild(value);

      var icon = el('span', 'ds-input__icon');
      var size = el('span', 'ds-icon-size ds-icon-size--5x');
      var arrow = el('span', 'material-icons', 'arrow_drop_down');
      arrow.setAttribute('aria-hidden', 'true');
      size.appendChild(arrow);
      icon.appendChild(size);
      frame.appendChild(content);
      frame.appendChild(icon);
      input.appendChild(frame);
      form.appendChild(input);
      anchor.appendChild(form);

      var pop = el('div', 'ds-select-container fpop');
      pop.id = 'pf-' + q.kind + '-pop';
      pop.setAttribute('role', 'listbox');
      pop.setAttribute('aria-multiselectable', 'true');
      pop.setAttribute('aria-label', q.label);
      pop.hidden = true;
      anchor.appendChild(pop);
      host.appendChild(anchor);

      panelFields[q.kind] = { cfg: q, form: form, input: input, label: label, value: value, pop: pop };

      form.addEventListener('click', function (e) {
        e.stopPropagation();
        if (panelPop === pop && !pop.hidden) { closePanelPop(); return; }
        openPanelPop(q.kind);
      });
      form.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          openPanelPop(q.kind);
        }
      });
      pop.addEventListener('click', function (e) { e.stopPropagation(); });
    });
    updatePanelFields();
  }

  function updatePanelFields() {
    PANEL_FILTERS.forEach(function (q) {
      var f = panelFields[q.kind];
      if (!f) return;
      var list = panelPending[q.kind] || [];
      var on = list.length > 0;
      f.label.hidden = !on;
      f.value.textContent = on
        ? (list.length === 1 ? chipText(q.kind, list[0]) : 'Выбрано: ' + list.length)
        : q.placeholder;
      f.form.classList.toggle('ds-select-form--empty', !on);
      f.form.classList.toggle('ds-select-form--populated', on);
      f.input.classList.toggle('ds-input--empty', !on);
      f.input.classList.toggle('ds-input--populated', on);
    });
  }

  function syncAllBoxes(content, allInp) {
    var boxes = content.querySelectorAll('.ds-select-item[data-value] .ds-checkbox__input');
    var picked = 0;
    Array.prototype.forEach.call(boxes, function (b) { if (b.checked) picked++; });
    allInp.checked = boxes.length > 0 && picked === boxes.length;
    allInp.indeterminate = picked > 0 && picked < boxes.length;
  }

  function buildPanelList(pop, kind) {
    var cfg = null;
    PANEL_FILTERS.forEach(function (x) { if (x.kind === kind) cfg = x; });
    pop.innerHTML = '';
    var title = el('div', 'ds-select-container__title');
    title.appendChild(el('span', 'fpop__title', cfg ? cfg.label : ''));
    pop.appendChild(title);
    pop.appendChild(el('div', 'ds-divider'));

    var content = el('div', 'ds-select-container__content fpop__scroll');
    var options = filterOptions(kind);
    var picked = panelPending[kind] || [];

    var allItem = el('div', 'ds-select-item');
    allItem.setAttribute('role', 'option');
    allItem.setAttribute('tabindex', '-1');
    var allLeft = el('span', 'ds-select-item__element-left');
    var allLab = el('label', 'ds-checkbox');
    var allInp = document.createElement('input');
    allInp.type = 'checkbox';
    allInp.className = 'ds-checkbox__input';
    allInp.tabIndex = -1;
    allLab.appendChild(allInp);
    allLab.appendChild(el('span', 'ds-checkbox__box'));
    allLeft.appendChild(allLab);
    allItem.appendChild(allLeft);
    allItem.appendChild(el('span', 'ds-select-item__label', 'Все'));
    content.appendChild(allItem);
    content.appendChild(el('div', 'ds-divider'));

    function applyPending() {
      var pickedNow = [];
      Array.prototype.forEach.call(content.querySelectorAll('.ds-select-item[data-value]'), function (it) {
        if (it.querySelector('.ds-checkbox__input').checked) pickedNow.push(it.getAttribute('data-value'));
      });
      panelPending[kind] = pickedNow.length === options.length ? [] : pickedNow;
      updatePanelFields();
    }

    options.forEach(function (o) {
      var item = el('div', 'ds-select-item');
      item.setAttribute('data-value', o.v);
      item.setAttribute('role', 'option');
      item.setAttribute('tabindex', '-1');
      var left = el('span', 'ds-select-item__element-left');
      var lab = el('label', 'ds-checkbox');
      var inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.className = 'ds-checkbox__input';
      inp.tabIndex = -1;
      inp.checked = picked.indexOf(o.v) !== -1;
      lab.appendChild(inp);
      lab.appendChild(el('span', 'ds-checkbox__box'));
      left.appendChild(lab);
      item.appendChild(left);
      item.appendChild(el('span', 'ds-select-item__label', o.l));
      item.addEventListener('click', function (e) {
        if (e.target.closest('.ds-checkbox')) return;
        inp.checked = !inp.checked;
        syncAllBoxes(content, allInp);
        applyPending();
      });
      inp.addEventListener('change', function () { syncAllBoxes(content, allInp); applyPending(); });
      content.appendChild(item);
    });

    allInp.addEventListener('change', function () {
      Array.prototype.forEach.call(content.querySelectorAll('.ds-select-item[data-value] .ds-checkbox__input'), function (b) {
        b.checked = allInp.checked;
      });
      syncAllBoxes(content, allInp);
      applyPending();
    });
    allItem.addEventListener('click', function (e) {
      if (e.target.closest('.ds-checkbox')) return;
      allInp.checked = !allInp.checked;
      allInp.dispatchEvent(new Event('change'));
    });
    syncAllBoxes(content, allInp);

    pop.appendChild(content);
  }

  function openPanelPop(kind) {
    var f = panelFields[kind];
    if (!f) return;
    closeQuickPop();
    closePanelPop();
    buildPanelList(f.pop, kind);
    f.pop.hidden = false;
    f.form.setAttribute('aria-expanded', 'true');
    panelPop = f.pop;
  }

  function closePanelPop() {
    if (panelPop) panelPop.hidden = true;
    Object.keys(panelFields).forEach(function (k) {
      panelFields[k].form.setAttribute('aria-expanded', 'false');
    });
    panelPop = null;
  }

  function filtersPanel() { return document.querySelector('.app-rp[data-rp="filters"]'); }

  function mountRightPanel(id) {
    var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
    var p = document.querySelector('.app-rp[data-rp="' + id + '"]');
    var sc = document.querySelector('.app-rp-scrim[data-rp-scrim="' + id + '"]');
    if (hostPanel && p && p.parentElement !== hostPanel) hostPanel.appendChild(p);
    if (hostPanel && sc && sc.parentElement !== hostPanel) hostPanel.appendChild(sc);
  }

  function openFiltersPanel() {
    if (!filtersPanel()) return;
    closeQuickPop();
    panelPending = pendingFromFilter();
    closePanelPop();
    mountRightPanel('filters');
    syncPanelTop();
    if (window.AppRightPanel) AppRightPanel.open('filters'); else filtersPanel().hidden = false;
    updatePanelFields();
  }

  function closeFiltersPanel() {
    closePanelPop();
    var p = filtersPanel();
    if (p && !p.hidden) {
      if (window.AppRightPanel) AppRightPanel.close('filters'); else p.hidden = true;
    }
    panelPending = pendingFromFilter();
    updatePanelFields();
  }

  function applyFiltersPanel() {
    KINDS.forEach(function (k) { filter[k] = (panelPending[k] || []).slice(); });
    render();
    closeFiltersPanel();
  }

  function resetAllFilters() {
    KINDS.forEach(function (k) { filter[k] = []; });
    panelPending = emptyPending();
    closeQuickPop();
    closePanelPop();
    render();
    updatePanelFields();
  }

  function clearFilters() {
    KINDS.forEach(function (kind) { filter[kind] = []; });
    panelPending = emptyPending();
    closeQuickPop();
    closePanelPop();
    render();
  }

  function shortDate(v) { return (v || '').split(' ')[0]; }

  /* ── строки таблицы в диалоге — родные ячейки ДС ──────────────────────── */
  function textUi(text, fail) {
    var ui = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', text));
    if (fail) {
      var st = el('span', 'ds-status ds-status--negative ds-status--text');
      st.appendChild(el('span', 'ds-status__label', fail));
      var down = el('span', 'ds-text-ui__label-down');
      down.appendChild(st);
      content.appendChild(down);
    }
    ui.appendChild(content);
    return ui;
  }
  function dlgCell(col, text, fail) {
    var c = el('div', 'ds-table-content-cell ' + col);
    var box = el('div', 'ds-table-content-cell__element');
    box.appendChild(textUi(text, fail));
    c.appendChild(box);
    return c;
  }
  function tRow(name, date, sum, fail, groupKey) {
    var row = el('div', 'ds-table-content-row');
    if (groupKey) row.setAttribute('data-row-group', groupKey);
    row.appendChild(dlgCell('mp-c-doc', name, fail));
    row.appendChild(dlgCell('mp-c-date', date));
    row.appendChild(dlgCell('mp-c-sum', sum));
    return row;
  }
  /* строка-группа — такая же строка таблицы: «Тип: N шт.» в первой ячейке, сумма — в третьей.
     шеврон — родной Button icon XS, как в гайде Table (раздел «Скрытие и раскрытие позиций») */
  function groupRow(name, count, sum, key) {
    var row = el('div', 'ds-table-content-row mp-grp');
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');
    row.setAttribute('aria-expanded', 'true');
    row.setAttribute('data-group', key);
    var first = el('div', 'ds-table-content-cell mp-c-doc');
    var box = el('div', 'ds-table-content-cell__element');
    var caret = el('button', 'ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--text mp-grp__caret');
    caret.type = 'button';
    caret.setAttribute('aria-label', 'Свернуть группу');
    caret.setAttribute('tabindex', '-1');
    var glyph = el('span', 'material-icons');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = 'keyboard_arrow_right';
    caret.appendChild(glyph);
    box.appendChild(caret);
    box.appendChild(el('span', 'ds-table-content-cell__label', name + ': ' + count));
    first.appendChild(box);
    row.appendChild(first);
    row.appendChild(el('div', 'ds-table-content-cell mp-c-date'));
    row.appendChild(dlgCell('mp-c-sum', sum));
    return row;
  }
  /* строка раздела («Не будет проведено») — тоже строка таблицы: три ячейки, без шеврона */
  function sectionRow(title, count, sum) {
    var row = el('div', 'ds-table-content-row mp-grp mp-grp--static');
    row.appendChild(dlgCell('mp-c-doc', title));
    row.appendChild(dlgCell('mp-c-date', count));
    row.appendChild(dlgCell('mp-c-sum', sum));
    return row;
  }
  function toggleGroup(row) {
    var expanded = row.getAttribute('aria-expanded') !== 'false';
    var key = row.getAttribute('data-group');
    row.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    row.classList.toggle('is-collapsed', expanded);
    var tbl = row.parentNode;
    Array.prototype.forEach.call(tbl.querySelectorAll('[data-row-group="' + key + '"]'), function (r) {
      r.hidden = expanded;
    });
  }
  function tableHead() {
    var row = el('div', 'ds-table-header-row');
    ['Документ', 'Дата', 'Сумма'].forEach(function (t, i) {
      var c = el('div', 'ds-table-header-cell ' + ['mp-c-doc', 'mp-c-date', 'mp-c-sum'][i]);
      c.appendChild(el('span', 'ds-table-header-cell__label', t));
      row.appendChild(c);
    });
    return row;
  }
  /* «свернуть / развернуть все» в первой ячейке шапки — как в гайде Table (headerToggleAll) */
  function addToggleAll(head) {
    var cell = head.querySelector('.mp-c-doc');
    if (!cell) return;
    var btn = el('button', 'ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--text mp-dlg-toggleall');
    btn.type = 'button';
    btn.title = 'Свернуть все группы';
    btn.setAttribute('aria-label', 'Свернуть все группы');
    var glyph = el('span', 'material-icons');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = 'unfold_less';
    btn.appendChild(glyph);
    cell.insertBefore(btn, cell.firstChild);
  }
  function toggleAllGroups(btn) {
    var slot = btn.closest('.mp-dlg-slot') || document;
    var groups = [].slice.call(slot.querySelectorAll('.mp-grp'));
    if (!groups.length) return;
    var anyOpen = groups.some(function (g) { return g.getAttribute('aria-expanded') !== 'false'; });
    groups.forEach(function (g) {
      var open = g.getAttribute('aria-expanded') !== 'false';
      if (anyOpen ? open : !open) toggleGroup(g);
    });
    var glyph = btn.querySelector('.material-icons');
    if (glyph) glyph.textContent = anyOpen ? 'unfold_more' : 'unfold_less';
    btn.title = anyOpen ? 'Развернуть все группы' : 'Свернуть все группы';
    btn.setAttribute('aria-label', btn.title);
  }
  /* выравнивание колонок как в обычной таблице: ширину даты и суммы берём по самой широкой ячейке
     и ставим одинаковой во всех строках и во всех таблицах диалога (в ДС ячейка width: fit-content — колонки не связаны) */
  function alignDialogTables() {
    var rows = [];
    [].slice.call(document.querySelectorAll('.mp-overlay.is-open .mp-dlg-tbl, .app-rp .mp-panel-tbl')).forEach(function (t) {
      rows = rows.concat([].slice.call(t.querySelectorAll('.ds-table-header-row, .ds-table-content-row')));
    });
    if (!rows.length) return;
    var maxDate = 0, maxSum = 0;
    rows.forEach(function (r) {
      if (r.children.length < 3) return;
      r.children[1].style.flex = '0 0 auto';
      r.children[2].style.flex = '0 0 auto';
      maxDate = Math.max(maxDate, Math.ceil(r.children[1].getBoundingClientRect().width));
      maxSum = Math.max(maxSum, Math.ceil(r.children[2].getBoundingClientRect().width));
    });
    rows.forEach(function (r) {
      if (r.children.length < 3) return;
      r.children[1].style.flex = '0 0 ' + maxDate + 'px';
      r.children[2].style.flex = '0 0 ' + maxSum + 'px';
    });
  }

  /* ── проверка в правой панели (страница-копия экрана без модального окна) ──
     Состав тот же, что в окне проверки, но разложен на Expansion panel ДС: один тип документа —
     одна панель, «Не будет проведено» — своя панель с красным статусом причины. */
  function panelHost() { return document.querySelector('.app-rp[data-rp="check"]'); }

  function expansionPanel(id, title, open, titleClass) {
    var exp = el('div', 'ds-expansion' + (open ? ' ds-expansion--open' : ''));
    var head = el('div', 'ds-expansion__header');
    head.setAttribute('role', 'button');
    head.setAttribute('tabindex', '0');
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    head.setAttribute('aria-controls', id);
    head.appendChild(el('span', 'ds-expansion__title' + (titleClass ? ' ' + titleClass : ''), title));
    var arrow = el('span', 'ds-expansion__arrow');
    var icon = el('span', 'ds-icon-size ds-icon-size--5x');
    var glyph = el('span', 'material-icons');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = 'keyboard_arrow_down';
    icon.appendChild(glyph);
    arrow.appendChild(icon);
    head.appendChild(arrow);
    var content = el('div', 'ds-expansion__content');
    content.id = id;
    exp.appendChild(head);
    exp.appendChild(content);
    return { root: exp, content: content };
  }
  function toggleExpansion(head) {
    var exp = head.closest('.ds-expansion');
    if (!exp) return;
    var open = !exp.classList.contains('ds-expansion--open');
    exp.classList.toggle('ds-expansion--open', open);
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function panelRow(name, date, sum, fail) {
    var row = el('div', 'ds-table-content-row');
    row.appendChild(dlgCell('mp-c-doc', name, fail));
    row.appendChild(dlgCell('mp-c-date', date));
    row.appendChild(dlgCell('mp-c-sum', sum));
    return row;
  }
  function closePanelCheck() {
    var p = panelHost();
    if (!p) return;
    if (window.AppRightPanel) AppRightPanel.close('check'); else p.hidden = true;
  }
  function openPanelCheck() {
    willPost = postable().sort(byOrder);
    cannot = drafts().filter(function (d) { return d.edo || d.noright; })
      .sort(function (a, b) { return dateKey(a.d) < dateKey(b.d) ? -1 : (dateKey(a.d) > dateKey(b.d) ? 1 : 0); });
    var total = willPost.reduce(function (a, d) { return a + d.s; }, 0);

    var body = $('#panelBody');
    body.innerHTML = '';
    /* описание — первым блоком контента (в макете шапка popup только с заголовком) */
    body.appendChild(el('p', 'ds-text-body-s-14-normal-regular',
      'Будет проведено ' + willPost.length + ' из ' + drafts().length + ' черновиков на ' + fmt(total) +
      '.\nПорядок: сначала складские движения, затем акты услуг; внутри — по дате документа.'));

    var groups = {};
    willPost.forEach(function (d) { (groups[d.t] = groups[d.t] || []).push(d); });
    var order = ['Приходная накладная', 'Расходная накладная', 'Внутреннее перемещение', 'Возврат поставщику', 'Возврат от покупателя', 'Акт списания', 'Акт реализации', 'Акт переработки', 'Акт приготовления', 'Акт разбора', 'Акт приема услуг', 'Акт оказания услуг', 'Инвентаризация'];
    var names = Object.keys(groups).sort(function (a, b) {
      var oa = Math.min.apply(null, groups[a].map(function (x) { return x.o; }));
      var ob = Math.min.apply(null, groups[b].map(function (x) { return x.o; }));
      return oa - ob || order.indexOf(a) - order.indexOf(b);
    });

    var host = el('div', 'ds-expansion-group-panel');
    names.forEach(function (name, gi) {
      var rows = groups[name];
      var sum = rows.reduce(function (a, d) { return a + d.s; }, 0);
      var p = expansionPanel('pg' + gi, name + ': ' + rows.length + ' шт. · ' + (sum ? fmt(sum) : '—'), true);
      var tbl = el('div', 'mp-panel-tbl');
      rows.forEach(function (d) {
        tbl.appendChild(panelRow('№ ' + d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s)));
      });
      p.content.appendChild(tbl);
      host.appendChild(p.root);
    });
    var mainSect = el('div', 'mp-dlg-sect');
    mainSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Будет проведено — ' + willPost.length));
    mainSect.appendChild(host);
    body.appendChild(mainSect);

    if (cannot.length) {
      /* «Не будет проведено» — в том же формате, что и «Будет проведено»: Expansion panel по типам
         документов, заголовок панели красный (Status Text Negative), в строках — причина */
      var cgroups = {};
      cannot.forEach(function (d) { (cgroups[d.t] = cgroups[d.t] || []).push(d); });
      var cnames = Object.keys(cgroups).sort(function (a, b) {
        var oa = Math.min.apply(null, cgroups[a].map(function (x) { return x.o; }));
        var ob = Math.min.apply(null, cgroups[b].map(function (x) { return x.o; }));
        return oa - ob || order.indexOf(a) - order.indexOf(b);
      });
      var wrap = el('div', 'ds-expansion-group-panel');
      cnames.forEach(function (name, gi) {
        var rows = cgroups[name];
        var sum = rows.reduce(function (a, d) { return a + d.s; }, 0);
        var p = expansionPanel('pcf' + gi, name + ': ' + rows.length + ' шт. · ' + (sum ? fmt(sum) : '—'),
          true, 'ds-status--negative ds-status--text');
        var ft = el('div', 'mp-panel-tbl');
        rows.forEach(function (d) {
          ft.appendChild(panelRow('№ ' + d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s),
            'Не будет проведён: ' + cannotWhy(d)));
        });
        p.content.appendChild(ft);
        wrap.appendChild(p.root);
      });
      var failSect = el('div', 'mp-dlg-sect');
      failSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не будет проведено — ' + cannot.length));
      failSect.appendChild(wrap);
      /* подсказка относится именно к этому списку — стоит в секции «Не будет проведено» после панелей,
         вид по образцу ДС: вертикальный Tip с иконкой (Banners, пример #ex-tip) */
      var note = el('div', 'ds-banner ds-banner--tip ds-banner--vertical');
      var noteRow = el('div', 'ds-banner__row');
      var noteIcon = el('span', 'ds-banner__icon');
      var noteIconBox = el('span', 'ds-icon-size ds-icon-size--5x');
      var noteGlyph = el('span', 'material-icons');
      noteGlyph.setAttribute('aria-hidden', 'true');
      noteGlyph.textContent = 'lightbulb';
      noteIconBox.appendChild(noteGlyph);
      noteIcon.appendChild(noteIconBox);
      noteRow.appendChild(noteIcon);
      noteRow.appendChild(el('span', 'ds-banner__text',
        'Эти документы останутся в статусе «Черновик» и попадут в итоговую сводку с причиной.'));
      note.appendChild(noteRow);
      failSect.appendChild(note);
      body.appendChild(failSect);
    }

    $('#panelTotal').textContent = willPost.length + ' док. · ' + fmt(total);
    $('#btnConfirmPanel').textContent = 'Провести ' + willPost.length;
    openPanelNow(0);
  }  /* организм app-right-panel подключает connect.js: на первом кадре его может ещё не быть — ждём его,
     затем открываем панель и считаем верхнюю границу от контентной области (.frame) */
  function openPanelNow(tries) {
    if (window.AppRightPanel) {
      /* панель живёт в макете экрана (.panel), а не в кадре контента: так она выпадает из правого края макета */
      var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
      var p = panelHost();
      var scrim = document.querySelector('.app-rp-scrim[data-rp-scrim="check"]');
      if (hostPanel && p && p.parentElement !== hostPanel) hostPanel.appendChild(p);
      if (hostPanel && scrim && scrim.parentElement !== hostPanel) hostPanel.appendChild(scrim);
      syncPanelTop();
      AppRightPanel.open('check');
      /* раскладка таблиц после открытия: строки уже в ширине панели */
      [60, 300].forEach(function (t) { setTimeout(function () { syncPanelTop(); alignDialogTables(); }, t); });
      if (!window.__mpPanelResize) {
        window.__mpPanelResize = true;
        window.addEventListener('resize', function () {
          if (!panelHost() || panelHost().hidden) return;
          syncPanelTop();
          alignDialogTables();
        });
      }
      return;
    }
    if (tries < 40) { setTimeout(function () { openPanelNow(tries + 1); }, 50); return; }
    var fallback = panelHost();
    if (fallback) fallback.hidden = false;
  }
  /* верх макета и его переполнение справа: панель не уходит ниже окна и не обрезается за правым краем */
  function syncPanelTop() {
    var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
    if (!hostPanel) return;
    var rect = hostPanel.getBoundingClientRect();
    var top = Math.max(0, Math.round(rect.top));
    var overflowRight = Math.max(0, Math.round(rect.right - window.innerWidth));
    document.documentElement.style.setProperty('--app-rp-top', top + 'px');
    document.documentElement.style.setProperty('--app-rp-right', overflowRight + 'px');
    /* высота кадра — ровно видимая область окна; ds-review пишет свой inline-height (814 от макета 1920),
       поэтому ставим размер сами и с !important — иначе кадр и подвал вылезают за окно */
    hostPanel.style.setProperty('height', Math.max(0, Math.round(window.innerHeight - top - 24)) + 'px', 'important');
    /* подвал страницы — в рамках кадра: слева от правого края меню, справа до правого края макета */
    var snav = document.querySelector('.app-snav');
    var pfLeft = (snav && getComputedStyle(snav).display !== 'none')
      ? Math.round(snav.getBoundingClientRect().right)
      : Math.round(rect.left);
    document.documentElement.style.setProperty('--app-pf-left', pfLeft + 'px');
    document.documentElement.style.setProperty('--app-pf-right', Math.max(0, Math.round(window.innerWidth - rect.right)) + 'px');
  }

  /* ── окно проверки ─────────────────────────────────────────────────────── */
  function openCheck() {
    willPost = postable().sort(byOrder);
    cannot = drafts().filter(function (d) { return d.edo || d.noright; })
      .sort(function (a, b) { return dateKey(a.d) < dateKey(b.d) ? -1 : (dateKey(a.d) > dateKey(b.d) ? 1 : 0); });
    var total = willPost.reduce(function (a, d) { return a + d.s; }, 0);

    $('#checkDesc').textContent = 'Будет проведено ' + willPost.length + ' из ' + drafts().length +
      ' черновиков на ' + fmt(total) + '.\nПорядок: сначала складские движения, затем акты услуг; внутри — по дате документа.';

    var body = $('#checkBody');
    body.innerHTML = '';

    var groups = {};
    willPost.forEach(function (d) { (groups[d.t] = groups[d.t] || []).push(d); });
    var order = ['Приходная накладная', 'Расходная накладная', 'Внутреннее перемещение', 'Возврат поставщику', 'Возврат от покупателя', 'Акт списания', 'Акт реализации', 'Акт переработки', 'Акт приготовления', 'Акт разбора', 'Акт приема услуг', 'Акт оказания услуг', 'Инвентаризация'];
    var names = Object.keys(groups).sort(function (a, b) {
      var oa = Math.min.apply(null, groups[a].map(function (x) { return x.o; }));
      var ob = Math.min.apply(null, groups[b].map(function (x) { return x.o; }));
      return oa - ob || order.indexOf(a) - order.indexOf(b);
    });

    /* блок «Будет проведено»: заголовок + своя таблица */
    var mainSect = el('div', 'mp-dlg-sect');
    mainSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Будет проведено — ' + willPost.length));
    var tbl = el('div', 'mp-dlg-tbl');
    var mainHead = tableHead();
    addToggleAll(mainHead);
    tbl.appendChild(mainHead);
    names.forEach(function (name, gi) {
      var rows = groups[name];
      var sum = rows.reduce(function (a, d) { return a + d.s; }, 0);
      var key = 'g' + gi;
      tbl.appendChild(groupRow(name, rows.length + ' шт.', sum ? fmt(sum) : '—', key));
      rows.forEach(function (d) {
        tbl.appendChild(tRow('№ ' + d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s), null, key));
      });
    });
    mainSect.appendChild(tbl);
    body.appendChild(mainSect);

    if (cannot.length) {
      var failSect = el('div', 'mp-dlg-sect');
      failSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не будет проведено — ' + cannot.length));
      var failTbl = el('div', 'mp-dlg-tbl');
      failTbl.appendChild(tableHead());
      var fgroups = {};
      cannot.forEach(function (d) { (fgroups[d.t] = fgroups[d.t] || []).push(d); });
      var fnames = Object.keys(fgroups).sort(function (a, b) {
        var oa = Math.min.apply(null, fgroups[a].map(function (x) { return x.o; }));
        var ob = Math.min.apply(null, fgroups[b].map(function (x) { return x.o; }));
        return oa - ob || order.indexOf(a) - order.indexOf(b);
      });
      fnames.forEach(function (name, gi) {
        var rows = fgroups[name];
        var sum = rows.reduce(function (a, d) { return a + d.s; }, 0);
        var key = 'f' + gi;
        failTbl.appendChild(groupRow(name, rows.length + ' шт.', sum ? fmt(sum) : '—', key));
        rows.forEach(function (d) {
          failTbl.appendChild(tRow('№ ' + d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s),
            'Не будет проведён: ' + cannotWhy(d), key));
        });
      });
      failSect.appendChild(failTbl);
      failSect.appendChild(el('div', 'ds-dialog-content__background mp-dlg-note ds-text-caption-l-12-normal-regular',
        'Останутся в статусе «Черновик» и попадут в итоговую сводку с причиной.'));
      body.appendChild(failSect);
    }

    $('#checkTotal').textContent = willPost.length + ' док. · ' + fmt(total);
    $('#btnConfirm').textContent = 'Провести ' + willPost.length;
    open('ovCheck');
  }

  /* ── прогон и сводка ───────────────────────────────────────────────────── */
  function run() {
    closePanelCheck();
    close('ovCheck');
    var total = willPost.length;
    if (!total) return;
    showSnackLoading(0, total);

    var done = 0, failed = [];
    var timer = setInterval(function () {
      var d = willPost[done];
      done++;
      if (done === total && d) {
        failed.push({ d: d, why: 'документ уже проведён другим пользователем' });
      } else if (d) {
        d.st = 'posted';
      }
      showSnackLoading(done, total);
      if (done >= total) {
        clearInterval(timer);
        setTimeout(function () { finish(failed); }, 400);
      }
    }, 320);
  }

  function finish(failed, persist) {
    render();
    var posted = willPost.length - failed.length;
    var notDone = cannot.length + failed.length;
    $('#sumDesc').textContent = 'Проведено ' + posted + ', не проведено ' + notDone + '.';
    var body = $('#sumBody');
    body.innerHTML = '';
    if (failed.length || cannot.length) {
      /* как в окне проверки: заголовок раздела + своя таблица с шапкой колонок */
      if (failed.length) {
        var fsect = el('div', 'mp-dlg-sect');
        fsect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не проведено при выполнении — ' + failed.length));
        var ft = el('div', 'mp-dlg-tbl');
        ft.appendChild(tableHead());
        failed.forEach(function (f) {
          ft.appendChild(tRow(f.d.t + ' № ' + f.d.n + ' · ' + f.d.rec, shortDate(f.d.d), fmt(f.d.s), 'Не проведён: ' + f.why));
        });
        fsect.appendChild(ft);
        body.appendChild(fsect);
      }
      if (cannot.length) {
        var csect = el('div', 'mp-dlg-sect');
        csect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не проведено до запуска — ' + cannot.length));
        var ct = el('div', 'mp-dlg-tbl');
        ct.appendChild(tableHead());
        cannot.forEach(function (d) {
          ct.appendChild(tRow(d.t + ' № ' + d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s), 'Не будет проведён: ' + cannotWhy(d)));
        });
        csect.appendChild(ct);
        body.appendChild(csect);
      }
    } else {
      body.appendChild(el('div', 'ds-text-body-s-14-normal-regular', 'Все документы проведены.'));
    }
    open('ovSummary');
    /* на странице с полосой Angular Material снекбар не используется: полоса доходит до 100 % и уходит */
    if (setRunProgress(willPost.length, willPost.length)) {
      var runBox = document.getElementById('runProgress');
      setTimeout(function () { if (runBox) runBox.hidden = true; }, 900);
      return;
    }
    showSnackResult('Проведено ' + posted + ' ' + plural(posted, ['документ', 'документа', 'документов'])
      + (notDone ? ', не проведено ' + notDone : ''), persist);
  }

  /* ── снекбар: ход прогона (complex) и результат (single) ───────────────── */
  var snackTimer = null;
  function plural(n, forms) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    return b === 1 ? forms[0] : forms[2];
  }
  /* страница с Linear progress из Angular Material: показываем полосу вместо снекбара */
  function setRunProgress(done, total) {
    var host = document.getElementById('runProgress');
    if (!host) return false;
    var p = total ? Math.round(done / total * 100) : 0;
    var bar = document.getElementById('runBar');
    if (bar) bar.style.transform = 'scaleX(' + (p / 100) + ')';
    var count = document.getElementById('runCount');
    if (count) count.textContent = 'Проведено ' + done + ' из ' + total;
    var pct = document.getElementById('runPct');
    if (pct) pct.textContent = p + ' %';
    var pb = host.querySelector('[role="progressbar"]');
    if (pb) pb.setAttribute('aria-valuenow', String(p));
    host.hidden = false;
    return true;
  }
  function showSnackLoading(done, total) {
    if (setRunProgress(done, total)) return;
    var box = $('#snack');
    if (!box) return;
    clearTimeout(snackTimer);
    var p = total ? Math.round(done / total * 100) : 0;
    $('#snackBox').classList.remove('ds-snackbar--single');
    $('#snackBox').classList.add('ds-snackbar--complex');
    var icon = $('#snackIcon');
    icon.textContent = 'autorenew';
    icon.classList.add('mp-spin');
    $('#snackTitle').textContent = 'Проведение документов';
    var desc = $('#snackDesc');
    desc.hidden = false;
    desc.textContent = 'Проведено ' + done + ' из ' + total + ' · ' + p + ' %';
    var bar = $('#snackBar');
    bar.hidden = false;
    bar.style.width = p + '%';
    box.classList.add('is-open');
  }
  function showSnackResult(text, persist) {
    var box = $('#snack');
    if (!box) return;
    clearTimeout(snackTimer);
    $('#snackBox').classList.remove('ds-snackbar--complex');
    $('#snackBox').classList.add('ds-snackbar--single');
    var icon = $('#snackIcon');
    icon.textContent = 'check_circle';
    icon.classList.remove('mp-spin');
    $('#snackTitle').textContent = text;
    $('#snackDesc').hidden = true;
    var bar = $('#snackBar');
    bar.hidden = true;
    bar.style.width = '0';
    box.classList.add('is-open');
    if (!persist) snackTimer = setTimeout(hideSnack, 5000);
  }
  function hideSnack() {
    clearTimeout(snackTimer);
    var box = $('#snack');
    if (box) box.classList.remove('is-open');
  }

  /* ── оверлеи ───────────────────────────────────────────────────────────── */
  function open(id) {
    var o = document.getElementById(id);
    o.classList.add('is-open');
    var dlg = o.querySelector('.ds-dialog-view');
    var slot = o.querySelector('.mp-dlg-slot');
    if (dlg && slot) {
      var syncScroll = function () {
        alignDialogTables();
        dlg.classList.toggle('is-scroll', slot.scrollHeight > slot.clientHeight + 1);
      };
      setTimeout(syncScroll, 60);
      if (!window.__mpScrollBound) {
        window.__mpScrollBound = true;
        window.addEventListener('resize', function () {
          var o = document.querySelector('.mp-overlay.is-open');
          var d = o && o.querySelector('.ds-dialog-view');
          var s = o && o.querySelector('.mp-dlg-slot');
          if (d && s) {
            alignDialogTables();
            d.classList.toggle('is-scroll', s.scrollHeight > s.clientHeight + 1);
          }
        });
      }
    }
    if (dlg) dlg.focus();
  }
  function close(id) {
    var o = document.getElementById(id);
    if (o) o.classList.remove('is-open');
  }

  /* ── состояния экрана ──────────────────────────────────────────────────── */
  function prepareRun() {
    willPost = postable().sort(byOrder);
    cannot = drafts().filter(function (d) { return d.edo || d.noright; });
  }

  function applyState(id, fromStory) {
    if (!fromStory) stopStory();
    if (id === 'story') { startStory(); return; }
    cloneData();
    emptyState = id === 'empty';
    noRights = id === 'norights';
    willPost = [];
    cannot = [];
    clearFilters();
    /* экран 7 «нет черновиков под фильтром»: показываем список без черновиков — фильтр «Статус: Проведён» */
    if (id === 'empty') filter.status = ['posted'];
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    close('ovCheck');
    closePanelCheck();
    closeFiltersPanel();
    close('ovSummary');
    hideSnack();
    var runBox = document.getElementById('runProgress');
    if (runBox) runBox.hidden = true;
    render();

    if (id === 'panel' && postable().length && panelHost()) {
      openPanelCheck();
    } else if (id === 'check' && postable().length) {
      openCheck();
    } else if (id === 'progress' && postable().length) {
      /* кадр загрузки: снекбар ДС со счётчиком и полосой, без автозавершения */
      prepareRun();
      var shown = Math.max(1, Math.round(willPost.length * 0.44));
      willPost.slice(0, shown).forEach(function (d) { d.st = 'posted'; });
      render();
      showSnackLoading(shown, willPost.length);
    } else if (id === 'summary' && postable().length) {
      prepareRun();
      var failed = [];
      var last = willPost[willPost.length - 1];
      willPost.slice(0, -1).forEach(function (d) { d.st = 'posted'; });
      if (last) failed.push({ d: last, why: 'документ уже проведён другим пользователем' });
      render();
      finish(failed, true);
    }
  }

  /* ── взаимодействие с таблицей: изменение ширины, перетаскивание и настройки столбцов ── */
  function resizeLineEl() {
    var tbl = document.querySelector('.mp-tbl');
    if (!tbl) return null;
    var line = tbl.querySelector('.mp-resizeline');
    if (!line) { line = el('div', 'mp-resizeline'); tbl.appendChild(line); }
    return line;
  }
  function positionResizeLine(thCell) {
    var tbl = document.querySelector('.mp-tbl');
    var line = resizeLineEl();
    if (!tbl || !line || !thCell) return;
    var tr = tbl.getBoundingClientRect();
    var cr = thCell.getBoundingClientRect();
    line.style.left = Math.round(cr.right - tr.left + tbl.scrollLeft - 1) + 'px';
    line.style.top = '0px';
    line.style.height = Math.round(tbl.scrollHeight) + 'px';
    line.classList.add('is-on');
  }
  function hideResizeLine() {
    var line = document.querySelector('.mp-resizeline');
    if (line) line.classList.remove('is-on');
  }
  function startColResize(ev, rz) {
    ev.preventDefault();
    ev.stopPropagation();
    var key = rz.getAttribute('data-resize');
    var col = colByKey(key);
    if (!col) return;
    var thCell = rz.closest('.ds-table-header-cell');
    var startX = ev.clientX;
    var startW = col.w;
    resizeState = { key: key };
    if (thCell) positionResizeLine(thCell);
    function move(e2) {
      var w = Math.max(60, Math.round(startW + e2.clientX - startX));
      col.w = w;
      applyColWidths();
      var th2 = document.querySelector('#thead [data-col="' + key + '"]');
      if (th2) positionResizeLine(th2);
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      resizeState = null;
      hideResizeLine();
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  function closeColMenu() {
    if (!colMenu) return;
    var m = colMenu;
    colMenu = null;
    if (m.parentNode) m.parentNode.removeChild(m);
  }

  function closeCreateMenu() {
    if (!createMenu) return;
    var m = createMenu;
    createMenu = null;
    if (m.parentNode) m.parentNode.removeChild(m);
    var btn = document.getElementById('btnCreate');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  /* ── фильтр столбца в шапке (копия первого экрана): иконка → Menu container ДС ──
     «Выбрать все» + значения столбца с Checkbox; «Сбросить» снимает фильтр столбца сразу,
     «Применить» — по кнопке (неактивна, пока ничего не изменили); закрытие без «Применить»
     отбрасывает правки; при активном фильтре на иконке — синяя точка Badge Point Accent. */
  function closeColFilterMenu() {
    if (!colFilterMenu) return;
    var m = colFilterMenu;
    colFilterMenu = null;
    if (m.parentNode) m.parentNode.removeChild(m);
    if (colFilterAnchor) colFilterAnchor.setAttribute('aria-expanded', 'false');
    colFilterAnchor = null;
  }
  function openColumnFilterMenu(anchor) {
    var key = anchor.getAttribute('data-colfilter');
    if (!key || !CF_COLS[key]) return;
    if (colFilterMenu && colFilterAnchor === anchor) { closeColFilterMenu(); return; }
    closeColFilterMenu();
    closeColMenu();
    closeCreateMenu();
    var kinds = CF_COLS[key];
    var menu = el('div', 'ds-menu-container mp-cfmenu');
    menu.setAttribute('role', 'menu');
    var col = colByKey(key);
    menu.setAttribute('aria-label', 'Фильтр: ' + (col ? col.title : key));

    var allItem = el('div', 'ds-menu-item mp-cfmenu__all');
    var allLab = el('label', 'ds-checkbox');
    var allInp = document.createElement('input');
    allInp.type = 'checkbox';
    allInp.className = 'ds-checkbox__input';
    allInp.tabIndex = -1;
    allLab.appendChild(allInp);
    allLab.appendChild(el('span', 'ds-checkbox__box'));
    var allChk = el('span', 'ds-menu-item__checkbox');
    allChk.appendChild(allLab);
    allItem.appendChild(allChk);
    allItem.appendChild(el('span', 'ds-menu-item__label', 'Выбрать все'));
    menu.appendChild(allItem);
    menu.appendChild(el('div', 'ds-divider'));

    var list = el('div', 'mp-cfmenu__list');
    var boxes = [];
    kinds.forEach(function (kind, gi) {
      if (gi > 0) list.appendChild(el('div', 'ds-divider'));
      var active = filter[kind];
      filterOptions(kind).forEach(function (o) {
        var item = el('div', 'ds-menu-item mp-cfmenu__opt');
        item.setAttribute('data-cfkind', kind);
        item.setAttribute('data-value', o.v);
        item.setAttribute('role', 'menuitemcheckbox');
        var lab = el('label', 'ds-checkbox');
        var inp = document.createElement('input');
        inp.type = 'checkbox';
        inp.className = 'ds-checkbox__input';
        inp.tabIndex = -1;
        inp.checked = !active.length || active.indexOf(o.v) !== -1;
        lab.appendChild(inp);
        lab.appendChild(el('span', 'ds-checkbox__box'));
        var chk = el('span', 'ds-menu-item__checkbox');
        chk.appendChild(lab);
        item.appendChild(chk);
        item.appendChild(el('span', 'ds-menu-item__label', chipText(kind, o.v)));
        list.appendChild(item);
        var rec = { kind: kind, value: o.v, input: inp, item: item };
        boxes.push(rec);
        inp.addEventListener('change', sync);
        item.addEventListener('click', function (e) {
          if (e.target.closest('.ds-checkbox')) return;
          inp.checked = !inp.checked;
          inp.dispatchEvent(new Event('change'));
        });
      });
    });
    menu.appendChild(list);
    menu.appendChild(el('div', 'ds-divider'));
    var grp = el('div', 'ds-menu-container__button-group');
    var reset = el('button', 'ds-btn ds-btn--s ds-btn--neutral ds-btn--outlined');
    reset.type = 'button';
    reset.setAttribute('data-cfreset', '1');
    reset.appendChild(el('span', 'ds-btn__label', 'Сбросить'));
    var apply = el('button', 'ds-btn ds-btn--s ds-btn--accent ds-btn--filled');
    apply.type = 'button';
    apply.setAttribute('data-cfapply', '1');
    apply.appendChild(el('span', 'ds-btn__label', 'Применить'));
    grp.appendChild(reset);
    grp.appendChild(apply);
    menu.appendChild(grp);

    var initial = boxes.map(function (b) { return b.input.checked; });
    function sync() {
      var n = 0;
      boxes.forEach(function (b) {
        if (b.input.checked) n++;
        b.item.classList.toggle('ds-menu-item--checked', b.input.checked);
        b.item.setAttribute('aria-checked', b.input.checked ? 'true' : 'false');
      });
      allInp.checked = boxes.length > 0 && n === boxes.length;
      allInp.indeterminate = n > 0 && n < boxes.length;
      var dirty = boxes.some(function (b, i) { return b.input.checked !== initial[i]; });
      apply.disabled = !dirty;
    }
    allInp.addEventListener('change', function () {
      boxes.forEach(function (b) { b.input.checked = allInp.checked; });
      sync();
    });
    allItem.addEventListener('click', function (e) {
      if (e.target.closest('.ds-checkbox')) return;
      allInp.checked = !allInp.checked;
      allInp.dispatchEvent(new Event('change'));
    });
    menu.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('[data-cfreset]')) {
        kinds.forEach(function (k) { filter[k] = []; });
        closeColFilterMenu();
        render();
        return;
      }
      if (e.target.closest('[data-cfapply]')) {
        if (apply.disabled) return;
        kinds.forEach(function (k) {
          var opts = filterOptions(k);
          var picked = [];
          boxes.forEach(function (b) { if (b.kind === k && b.input.checked) picked.push(b.value); });
          filter[k] = (picked.length === 0 || picked.length === opts.length) ? [] : picked;
        });
        closeColFilterMenu();
        render();
      }
    });

    colFilterMenu = menu;
    colFilterAnchor = anchor;
    document.body.appendChild(menu);
    anchor.setAttribute('aria-expanded', 'true');
    sync();
    var cell = anchor.closest('.ds-table-header-cell') || anchor;
    var cr = cell.getBoundingClientRect();
    var w = menu.offsetWidth || 240;
    var h = menu.offsetHeight || 300;
    var left = Math.min(Math.max(8, cr.left), window.innerWidth - w - 8);
    var top = cr.bottom + 4;
    if (top + h > window.innerHeight - 8) top = Math.max(8, window.innerHeight - h - 8);
    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';
  }

  /* меню кнопки «Создать»: список документов, которые можно создать (Menu container ДС) */
  function openCreateMenu(anchor) {
    if (createMenu) { closeCreateMenu(); return; }
    closeColMenu();
    closeColFilterMenu();
    var menu = el('div', 'ds-menu-container mp-createmenu');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Создать документ');
    CREATE_TYPES.forEach(function (t) {
      var item = el('div', 'ds-menu-item');
      item.setAttribute('role', 'menuitem');
      item.setAttribute('tabindex', '-1');
      item.setAttribute('data-create', t);
      item.appendChild(el('span', 'ds-menu-item__label', t));
      menu.appendChild(item);
    });
    menu.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('.ds-menu-item[data-create]')) closeCreateMenu();
    });
    createMenu = menu;
    document.body.appendChild(menu);
    anchor.setAttribute('aria-expanded', 'true');
    var ar = anchor.getBoundingClientRect();
    var w = menu.offsetWidth || 280;
    var h = menu.offsetHeight || 300;
    var left = Math.min(Math.max(8, ar.right - w), window.innerWidth - w - 8);
    var top = ar.bottom + 4;
    if (top + h > window.innerHeight - 8) top = Math.max(8, ar.top - h - 4);
    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';
  }

  function openColMenu(anchor) {
    if (colMenu) { closeColMenu(); return; }
    closeCreateMenu();
    closeColFilterMenu();
    var order = cols.map(function (c) { return c.key; });
    var vis = {};
    cols.forEach(function (c) { vis[c.key] = c.visible; });
    var dirty = false;

    function getCol(key) {
      for (var i = 0; i < cols.length; i++) if (cols[i].key === key) return cols[i];
      return null;
    }
    function anyVisible() { return order.some(function (k) { return vis[k]; }); }

    var menu = el('div', 'ds-menu-container mp-colmenu');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Настройки столбцов');

    function build() {
      menu.innerHTML = '';
      menu.appendChild(el('div', 'ds-menu-container__title', 'Столбцы'));
      var list = el('div', 'mp-colmenu__list');
      order.forEach(function (key) {
        var c = getCol(key);
        if (!c) return;
        var item = el('div', 'ds-menu-item');
        item.setAttribute('data-colrow', key);
        item.setAttribute('role', 'menuitemcheckbox');
        item.setAttribute('aria-checked', vis[key] ? 'true' : 'false');
        var left = el('span', 'ds-menu-item__element-left');
        var chk = el('span', 'ds-menu-item__checkbox');
        var lab = el('label', 'ds-checkbox');
        var inp = document.createElement('input');
        inp.type = 'checkbox';
        inp.className = 'ds-checkbox__input';
        inp.checked = !!vis[key];
        inp.tabIndex = -1;
        lab.appendChild(inp);
        lab.appendChild(el('span', 'ds-checkbox__box'));
        chk.appendChild(lab);
        left.appendChild(chk);
        item.appendChild(left);
        item.appendChild(el('span', 'ds-menu-item__label', c.title));
        var right = el('span', 'ds-menu-item__element-right');
        var dragBtn = el('button', 'mp-colmenu__drag');
        dragBtn.type = 'button';
        dragBtn.setAttribute('data-cdrag', key);
        dragBtn.setAttribute('title', 'Перетащить столбец');
        dragBtn.setAttribute('aria-label', 'Перетащить столбец «' + c.title + '»');
        var di = el('span', 'ds-icon-size ds-icon-size--5x');
        var dm = el('span', 'material-icons', 'drag_indicator');
        dm.setAttribute('aria-hidden', 'true');
        di.appendChild(dm);
        dragBtn.appendChild(di);
        right.appendChild(dragBtn);
        item.appendChild(right);
        list.appendChild(item);
      });
      menu.appendChild(list);
      menu.appendChild(el('div', 'ds-divider'));
      var grp = el('div', 'ds-menu-container__button-group');
      var reset = el('button', 'ds-btn ds-btn--s ds-btn--neutral ds-btn--text');
      reset.type = 'button';
      reset.setAttribute('data-colreset', '1');
      reset.appendChild(el('span', 'ds-btn__label', 'Сбросить'));
      var apply = el('button', 'ds-btn ds-btn--s ds-btn--accent ds-btn--filled');
      apply.type = 'button';
      apply.setAttribute('data-colapply', '1');
      apply.appendChild(el('span', 'ds-btn__label', 'Применить'));
      apply.disabled = !dirty || !anyVisible();
      grp.appendChild(reset);
      grp.appendChild(apply);
      menu.appendChild(grp);
    }

    menu.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('[data-colapply]')) {
        if (!anyVisible()) return;
        var newCols = [];
        order.forEach(function (key) {
          var c = getCol(key);
          if (!c) return;
          c.visible = !!vis[key];
          newCols.push(c);
        });
        cols = newCols;
        if (sortState && !colByKey(sortState.key)) sortState = null;
        closeColMenu();
        render();
        return;
      }
      if (e.target.closest('[data-colreset]')) {
        order = COLS.map(function (c) { return c.key; });
        cols.forEach(function (c) { vis[c.key] = true; });
        dirty = true;
        build();
        return;
      }
      var row = e.target.closest('.ds-menu-item[data-colrow]');
      if (row && !e.target.closest('[data-cdrag]')) {
        var key = row.getAttribute('data-colrow');
        vis[key] = e.target.matches('input') ? e.target.checked : !vis[key];
        dirty = true;
        build();
      }
    });

    menu.addEventListener('pointerdown', function (ev) {
      var handle = ev.target.closest('[data-cdrag]');
      if (!handle) return;
      ev.preventDefault();
      ev.stopPropagation();
      var key = handle.getAttribute('data-cdrag');
      var startRow = handle.closest('.ds-menu-item');
      if (startRow) startRow.classList.add('is-dragging');
      function clearMarks() {
        Array.prototype.forEach.call(menu.querySelectorAll('.ds-menu-item'), function (n) { n.classList.remove('is-drop'); });
      }
      function move(e2) {
        clearMarks();
        var elUnder = document.elementFromPoint(e2.clientX, e2.clientY);
        var item = elUnder && elUnder.closest ? elUnder.closest('.mp-colmenu .ds-menu-item[data-colrow]') : null;
        if (item && item !== startRow) item.classList.add('is-drop');
      }
      function up(e2) {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        clearMarks();
        if (startRow) startRow.classList.remove('is-dragging');
        var elUnder = document.elementFromPoint(e2.clientX, e2.clientY);
        var item = elUnder && elUnder.closest ? elUnder.closest('.mp-colmenu .ds-menu-item[data-colrow]') : null;
        if (!item || item === startRow) return;
        var targetKey = item.getAttribute('data-colrow');
        var r = item.getBoundingClientRect();
        var before = e2.clientY < r.top + r.height / 2;
        var from = order.indexOf(key);
        if (from >= 0) order.splice(from, 1);
        var ti = order.indexOf(targetKey);
        if (ti >= 0) order.splice(before ? ti : ti + 1, 0, key);
        dirty = true;
        build();
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });

    colMenu = menu;
    document.body.appendChild(menu);
    build();
    var ar = anchor.getBoundingClientRect();
    var w = menu.offsetWidth || 240;
    var h = menu.offsetHeight || 200;
    var left = Math.min(Math.max(8, ar.right - w), window.innerWidth - w - 8);
    var top = ar.bottom + 4;
    if (top + h > window.innerHeight - 8) top = Math.max(8, ar.top - h - 4);
    menu.style.left = Math.round(left) + 'px';
    menu.style.top = Math.round(top) + 'px';
  }

  function startColDrag(ev, handle) {
    ev.preventDefault();
    ev.stopPropagation();
    closeColMenu();
    var key = handle.getAttribute('data-dragcol');
    var thSrc = document.querySelector('#thead [data-col="' + key + '"]');
    var tbl = document.querySelector('.mp-tbl');
    if (!thSrc || !tbl) return;
    var thRect = thSrc.getBoundingClientRect();
    var w = Math.round(thRect.width);

    var ghost = el('div', 'th-ghost');
    ghost.style.width = w + 'px';
    var gh = thSrc.cloneNode(true);
    Array.prototype.forEach.call(gh.querySelectorAll('.th-resizer, .th-drag, .th-ico'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    gh.style.flex = '0 0 auto';
    gh.style.width = w + 'px';
    gh.style.minWidth = '0';
    ghost.appendChild(gh);
    Array.prototype.forEach.call(document.querySelectorAll('#tbody [data-col="' + key + '"]'), function (td) {
      var c = td.cloneNode(true);
      c.style.flex = '0 0 auto';
      c.style.width = w + 'px';
      c.style.minWidth = '0';
      ghost.appendChild(c);
    });
    ghost.style.left = (ev.clientX + 12) + 'px';
    ghost.style.top = (ev.clientY + 12) + 'px';
    document.body.appendChild(ghost);
    thSrc.classList.add('th-dragging');

    var line = el('div', 'th-drop');
    document.body.appendChild(line);
    var targetKey = null;
    var before = false;

    function move(e2) {
      ghost.style.left = (e2.clientX + 12) + 'px';
      ghost.style.top = (e2.clientY + 12) + 'px';
      var elUnder = document.elementFromPoint(e2.clientX, e2.clientY);
      var cell = elUnder && elUnder.closest ? elUnder.closest('#thead [data-col]') : null;
      if (!cell || cell.getAttribute('data-col') === key) { line.style.display = 'none'; targetKey = null; return; }
      targetKey = cell.getAttribute('data-col');
      var r = cell.getBoundingClientRect();
      before = e2.clientX < r.left + r.width / 2;
      var hr = document.querySelector('#thead');
      var tableRect = tbl.getBoundingClientRect();
      var topY = hr ? hr.getBoundingClientRect().top : tableRect.top;
      var bottomY = Math.min(tableRect.bottom, window.innerHeight);
      line.style.display = 'block';
      line.style.left = Math.round((before ? r.left : r.right) - 1) + 'px';
      line.style.top = Math.round(topY) + 'px';
      line.style.height = Math.max(0, Math.round(bottomY - topY)) + 'px';
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      if (line.parentNode) line.parentNode.removeChild(line);
      thSrc.classList.remove('th-dragging');
      if (!targetKey) return;
      var from = -1, i;
      for (i = 0; i < cols.length; i++) if (cols[i].key === key) from = i;
      if (from < 0) return;
      var moved = cols.splice(from, 1)[0];
      var ti = -1;
      for (i = 0; i < cols.length; i++) if (cols[i].key === targetKey) ti = i;
      if (ti >= 0) cols.splice(before ? ti : ti + 1, 0, moved);
      render();
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  /* ── экран 9 «Итог · прогон сценариев» (по образцу КДС kds-grid story) ────
     Рельс пунктов справа: клик по пункту переходит к сценарию; кнопки ▶/■/↻ в панели
     ревью запускают автопрогон; подпись шага — тёмная строка внизу кадра. */
  var story = { on: false, i: 0, timer: null, paused: true, stepId: 0, cue: '' };
  var STORY_STEPS = [
    { ms: 3200, cue: 'Список документов: 26 строк, 13 типов; «Провести черновики (8)»', run: function () { applyState('default', true); } },
    { ms: 3000, cue: 'Быстрый фильтр «Тип документа: Приходная накладная» — 9 строк, провести 6', run: function () { applyState('default', true); filter.type = ['Приходная накладная']; render(); } },
    { ms: 3200, cue: '«Все фильтры» — правая панель со всеми 4 фильтрами, предзаполнена полосой', run: function () { applyState('default', true); filter.type = ['Приходная накладная']; render(); openFiltersPanel(); } },
    { ms: 3000, cue: 'Фильтр «Поставщик: Магнит» — 3 строки, провести 2, точка на «Все фильтры»', run: function () { applyState('default', true); filter.sup = ['Магнит']; render(); } },
    { ms: 4200, cue: 'Проверка перед проведением: «Будет проведено — 8» / «Не будет проведено — 4»', run: function () { applyState('panel', true); } },
    { ms: 3200, cue: 'Проведение: снекбар прогресса «Проведено 4 из 8 · 50 %»', run: function () { applyState('progress', true); } },
    { ms: 4200, cue: 'Сводка: «Проведено 7, не проведено 5»; статусы в списке обновлены', run: function () { applyState('summary', true); } },
    { ms: 2600, cue: 'Нет черновиков под фильтром — кнопка «Провести черновики (0)» неактивна', run: function () { applyState('empty', true); } },
    { ms: 2600, cue: 'Нет права проведения — кнопка массового проведения недоступна', run: function () { applyState('norights', true); } },
    { ms: 4600, cue: 'Таблица: сортировка по «Номеру», настройки столбцов (видимость и порядок)', run: function () {
      applyState('default', true);
      sortState = { key: 'num', dir: 'asc' };
      render();
      var g = document.getElementById('btnColSettings');
      if (g) openColMenu(g);
    } }
  ];

  function storyRail() { return document.querySelector('.mp-rail'); }

  function positionStoryRail() {
    var rail = storyRail();
    if (!rail) return;
    var apph = document.querySelector('#panel .apph') || document.querySelector('.apph');
    var top = apph ? apph.getBoundingClientRect().bottom + 8 : 120;
    rail.style.top = Math.round(top) + 'px';
  }

  function ensureStoryUi() {
    var rail = storyRail();
    if (!rail) {
      rail = document.createElement('aside');
      rail.className = 'mp-rail';
      rail.setAttribute('aria-label', 'Итог · прогон сценариев');
      rail.addEventListener('click', function (e) {
        var it = e.target.closest('[data-story-step]');
        if (it) seekStory(+it.getAttribute('data-story-step'));
      });
      document.body.appendChild(rail);
    }
    rail.innerHTML = '';
    rail.appendChild(el('div', 'mp-rail__title', 'Итог · прогон сценариев'));
    rail.appendChild(el('div', 'mp-rail__sub', 'Пункты: клик — перейти к сценарию; ▶ в панели ревью — автопрогон'));
    STORY_STEPS.forEach(function (s, i) {
      var it = el('div', 'mp-rail__item');
      it.setAttribute('data-story-step', i);
      it.setAttribute('role', 'button');
      it.setAttribute('tabindex', '0');
      it.appendChild(el('span', 'mp-rail__dot'));
      it.appendChild(el('span', 'mp-rail__num', String(i + 1)));
      it.appendChild(el('span', 'mp-rail__label', String(s.cue || '').replace(/<\/?b>/g, '')));
      rail.appendChild(it);
    });
    if (!document.querySelector('.mp-cue')) {
      var cue = document.createElement('div');
      cue.className = 'mp-cue';
      cue.setAttribute('role', 'status');
      document.body.appendChild(cue);
    }
    positionStoryRail();
  }

  function ensureStoryControls() {
    var bar = document.querySelector('.dsr-bar');
    if (!bar) return;
    var box = bar.querySelector('.mp-showbar');
    if (!box) {
      box = document.createElement('span');
      box.className = 'mp-showbar';
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-show]');
        if (b) storyControl(b.getAttribute('data-show'));
      });
      bar.appendChild(box);
    }
    box.innerHTML = '';
    function mk(action, icon, title) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-show', action);
      b.setAttribute('title', title);
      b.setAttribute('aria-label', title);
      var m = document.createElement('span');
      m.className = 'material-icons';
      m.setAttribute('aria-hidden', 'true');
      m.textContent = icon;
      b.appendChild(m);
      return b;
    }
    box.appendChild(mk('toggle', story.paused ? 'play_arrow' : 'pause', story.paused ? 'Продолжить' : 'Пауза'));
    box.appendChild(mk('stop', 'stop', 'Остановить'));
    box.appendChild(mk('restart', 'replay', 'Заново'));
  }

  function renderStoryUi() {
    ensureStoryUi();
    var rail = storyRail();
    if (rail) {
      Array.prototype.forEach.call(rail.querySelectorAll('.mp-rail__item'), function (it, i) {
        it.classList.toggle('is-on', i === story.i);
        it.classList.toggle('is-done', i < story.i);
      });
      var on = rail.querySelector('.is-on');
      if (on) {
        var onTop = on.offsetTop - rail.offsetTop;
        if (onTop < rail.scrollTop + 48) rail.scrollTop = Math.max(0, onTop - 48);
        else if (onTop + on.offsetHeight > rail.scrollTop + rail.clientHeight - 8) rail.scrollTop = onTop + on.offsetHeight - rail.clientHeight + 8;
      }
    }
    var cue = document.querySelector('.mp-cue');
    if (cue) cue.innerHTML = story.cue || '';
    ensureStoryControls();
    positionStoryRail();
  }

  function runStoryStep(i) {
    story.i = i;
    var s = STORY_STEPS[i];
    if (!s) return;
    story.stepId++;
    story.cue = s.cue || '';
    try { if (s.run) s.run(); } catch (err) {}
    renderStoryUi();
  }

  function seekStory(i) {
    if (!story.on) return;
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.paused = true;
    runStoryStep(i);
  }

  function nextStory() {
    if (!story.on || story.paused) return;
    var next = (story.i + 1) % STORY_STEPS.length;
    runStoryStep(next);
    var s = STORY_STEPS[next];
    story.timer = setTimeout(nextStory, (s && s.ms) || 3000);
  }

  function storyControl(action) {
    if (!story.on) return;
    if (action === 'toggle') {
      story.paused = !story.paused;
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
      if (!story.paused) story.timer = setTimeout(nextStory, 700);
      ensureStoryControls();
    } else if (action === 'stop') {
      story.paused = true;
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
      story.cue = 'Остановлено — «Заново» начнёт прогон с начала';
      renderStoryUi();
    } else if (action === 'restart') {
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
      story.paused = true;
      runStoryStep(0);
    }
  }

  function startStory() {
    stopStory();
    story.on = true;
    story.paused = true;
    story.i = 0;
    document.body.classList.add('mp-story');
    ensureStoryUi();
    runStoryStep(0);
    /* панель ревью (.dsr-bar) достраивается асинхронно — добираем кнопки ▶/■/↻, когда она появилась */
    [0, 120, 300, 700, 1200, 2000].forEach(function (t) {
      setTimeout(function () { if (story.on) { ensureStoryControls(); positionStoryRail(); } }, t);
    });
  }

  function stopStory() {
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.on = false;
    story.paused = true;
    document.body.classList.remove('mp-story');
    var r = document.querySelector('.mp-rail'); if (r && r.parentNode) r.parentNode.removeChild(r);
    var c = document.querySelector('.mp-cue'); if (c && c.parentNode) c.parentNode.removeChild(c);
    var b = document.querySelector('.dsr-bar .mp-showbar'); if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  /* ── события ───────────────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    if (quickPop && !e.target.closest('.fpop') && !e.target.closest('.filter-anchor')) closeQuickPop();
    if (panelPop && !e.target.closest('.fpop') && !e.target.closest('.fp .filter-anchor')) closePanelPop();

    var cfBtn = e.target.closest ? e.target.closest('.th-filter') : null;
    if (cfBtn) { openColumnFilterMenu(cfBtn); return; }
    if (colFilterMenu && !(e.target.closest && e.target.closest('.mp-cfmenu'))) closeColFilterMenu();

    var createBtn = e.target.closest ? e.target.closest('#btnCreate') : null;
    if (createBtn) { openCreateMenu(createBtn); return; }
    if (createMenu && !(e.target.closest && e.target.closest('.mp-createmenu'))) closeCreateMenu();
    var setBtn = e.target.closest ? e.target.closest('#btnColSettings') : null;
    if (setBtn) { openColMenu(setBtn); return; }
    if (colMenu && !(e.target.closest && e.target.closest('.mp-colmenu'))) closeColMenu();
    var thSort = e.target.closest ? e.target.closest('#thead .th-sort') : null;
    if (thSort && !e.target.closest('.th-resizer') && !e.target.closest('.th-drag')) {
      toggleSort(thSort.getAttribute('data-col'));
      return;
    }

    var grp = e.target.closest('.mp-grp');
    if (grp) { toggleGroup(grp); return; }

    var expHead = e.target.closest('.ds-expansion__header');
    if (expHead) { toggleExpansion(expHead); return; }

    var toggleAllBtn = e.target.closest('.mp-dlg-toggleall');
    if (toggleAllBtn) { toggleAllGroups(toggleAllBtn); return; }

    var closer = e.target.closest('[data-close]');
    if (closer) { close(closer.getAttribute('data-close')); return; }
    if (e.target.classList.contains('ds-backdrop')) {
      var ov = e.target.parentNode;
      if (ov && ov.classList.contains('mp-overlay')) close(ov.id);
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('mp-grp')) {
      e.preventDefault();
      toggleGroup(e.target);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ds-expansion__header')) {
      e.preventDefault();
      toggleExpansion(e.target);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('th-filter')) {
      e.preventDefault();
      e.stopPropagation();
      openColumnFilterMenu(e.target);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('th-sort')) {
      e.preventDefault();
      toggleSort(e.target.getAttribute('data-col'));
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('mp-rail__item')) {
      e.preventDefault();
      seekStory(+e.target.getAttribute('data-story-step'));
      return;
    }
    if (e.key === 'Escape') {
      closeQuickPop();
      closePanelPop();
      closeColMenu();
      closeCreateMenu();
      closeColFilterMenu();
      ['ovCheck', 'ovSummary'].forEach(function (id) {
        var o = document.getElementById(id);
        if (o && o.classList.contains('is-open')) close(id);
      });
    }
  });

  document.addEventListener('pointerdown', function (e) {
    var rz = e.target.closest ? e.target.closest('.th-resizer') : null;
    if (rz) { closeColFilterMenu(); startColResize(e, rz); return; }
    var dh = e.target.closest ? e.target.closest('.th-drag') : null;
    if (dh) { closeColFilterMenu(); startColDrag(e, dh); return; }
  });
  document.addEventListener('pointerover', function (e) {
    if (resizeState) return;
    var rz = e.target.closest ? e.target.closest('.th-resizer') : null;
    if (rz) {
      var th = rz.closest('.ds-table-header-cell');
      if (th) positionResizeLine(th);
    }
  });
  document.addEventListener('pointerout', function (e) {
    if (resizeState) return;
    var rz = e.target.closest ? e.target.closest('.th-resizer') : null;
    if (rz) hideResizeLine();
  });

  /* «Провести черновики (N)» открывает всплывающую правую панель проверки (организм ДС app-right-panel);
     если организма на странице нет — обычное модальное окно */
  $('#btnPost').addEventListener('click', function () {
    if (!postable().length || noRights) return;
    if (panelHost() && window.AppRightPanel) openPanelCheck(); else openCheck();
  });
  var btnConfirm = document.getElementById('btnConfirm');
  if (btnConfirm) btnConfirm.addEventListener('click', run);
  var btnConfirmPanel = document.getElementById('btnConfirmPanel');
  if (btnConfirmPanel) btnConfirmPanel.addEventListener('click', run);
  var btnPanelCancel = document.getElementById('btnPanelCancel');
  if (btnPanelCancel) btnPanelCancel.addEventListener('click', closePanelCheck);

  /* пока сообщение читают — не скрываем (правило Snackbar) */
  var snackBox = document.getElementById('snack');
  if (snackBox) {
    snackBox.addEventListener('mouseenter', function () { clearTimeout(snackTimer); });
    snackBox.addEventListener('mouseleave', function () { clearTimeout(snackTimer); snackTimer = setTimeout(hideSnack, 2000); });
  }

  /* панель ревью: смена экрана не перезагружает страницу — состояние применяем по событию */
  document.addEventListener('dsreview:state', function (e) {
    applyState((e.detail && e.detail.id) || 'default');
  syncPanelTop();
  });

  buildQuickFilters();
  fitQuickFields();
  buildPanelFilters();
  var btnAllFilters = document.getElementById('btnAllFilters');
  if (btnAllFilters) btnAllFilters.addEventListener('click', function (e) { e.stopPropagation(); openFiltersPanel(); });
  var btnFiltersCancel = document.getElementById('btnFiltersCancel');
  if (btnFiltersCancel) btnFiltersCancel.addEventListener('click', closeFiltersPanel);
  var btnFiltersApply = document.getElementById('btnFiltersApply');
  if (btnFiltersApply) btnFiltersApply.addEventListener('click', applyFiltersPanel);
  var btnResetFilters = document.getElementById('btnResetFilters');
  if (btnResetFilters) btnResetFilters.addEventListener('click', resetAllFilters);
  var filtersPanelEl = filtersPanel();
  if (filtersPanelEl) {
    filtersPanelEl.addEventListener('app-rp-close', function () {
      closePanelPop();
      panelPending = pendingFromFilter();
      updatePanelFields();
    });
  }
  var initial = (location.search.match(/[?&]state=([a-z]+)/) || [])[1] || window.__mpDefaultState || 'default';
  applyState(initial);
  var scrollHost = document.querySelector('#panel .frame') || document.querySelector('.frame');
  if (scrollHost) scrollHost.addEventListener('scroll', function () { closeColMenu(); closeCreateMenu(); closeColFilterMenu(); hideResizeLine(); });
  window.addEventListener('resize', function () { closeColMenu(); closeCreateMenu(); closeColFilterMenu(); hideResizeLine(); positionStoryRail(); });

  /* каркас страницы: переменные CSS для кадра (верх / перелив вправо) нужны на любом экране,
     не только когда открыта правая панель — иначе кадр не знает, сколько ему высоты.
     ds-review достраивает шапку/плашку после загрузки, поэтому пересчитываем ещё несколько раз */
  syncPanelTop();
  [0, 120, 400, 1000].forEach(function (t) { setTimeout(syncPanelTop, t); });
  /* стили ДС подключает connect.js асинхронно — ширину селектов перемеряем, когда они готовы */
  window.addEventListener('load', fitQuickFields);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitQuickFields);
  [0, 120, 400, 1000].forEach(function (t) { setTimeout(fitQuickFields, t); });
  window.addEventListener('resize', syncPanelTop);
})();
