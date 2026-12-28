/* Документы · массовое удаление позиций из табличной части — поведение прототипа.
   Состояния: ?state=default|checked|allchecked|confirm|afterdelete|empty|readonly|story-delete|story-cancel|story-search
   и панель ревью (событие dsreview:state); переключаются также параметром ?state=… */
(function () {
  'use strict';

  var WH_NAME = 'Основной склад';
  var READONLY_TIP = 'Документ проведён — редактирование недоступно';

  /* Позиции: 5 — из прототипа WEB-25196 (PRODUCTS: pack, price, vat; qty/fact первых трёх — как в его
     демо [1,2,1], у остальных — дефолт addRow: qty 1, fact 1). «Лосось» — позиция из задач встреч,
     её unit/pack/price/vat в источниках не заданы (допущение, согласовать с дизайнером). Пустые поля
     показываются «—», как в прототипе. */
  var PRODUCTS = [
    { id: 1, name: 'Картофель',      code: '00032', art: '',       sup: '',            unit: 'кг', pack: 1,   price: 100,  vat: 5,  qty: 1, fact: 1, kind: 'product' },
    { id: 2, name: 'Молоко 3,2%',    code: '00045', art: 'МЛ-32',  sup: 'Молоко 1 л',  unit: 'л',  pack: 12,  price: 75,   vat: 10, qty: 2, fact: 2, kind: 'product' },
    { id: 3, name: 'Сироп Карамель', code: '00078', art: '',       sup: '',            unit: 'л',  pack: 6,   price: 640,  vat: 20, qty: 1, fact: 1, kind: 'product' },
    { id: 4, name: 'Стакан 300 мл',  code: '00112', art: 'СТ-300', sup: 'Стакан бум.', unit: 'шт', pack: 100, price: 2.4,  vat: 20, qty: 1, fact: 1, kind: 'product' },
    { id: 5, name: 'Круассан зам.',  code: '00130', art: '',       sup: '',            unit: 'уп', pack: 1,   price: 380,  vat: 10, qty: 1, fact: 1, kind: 'semi' },
    { id: 6, name: 'Лосось',         code: '',      art: '',       sup: '',            unit: 'кг', pack: 1,   price: 1200, vat: 10, qty: 1, fact: 1, kind: 'product' }
  ];

  /* Колонки табличной части — состав из WEB-25196 v91 («все строки»); служебная колонка выбора
     .c-check (44 px) добавляется первой и в этот список не входит. */
  var COLS = [
    { key: 'num',     title: '№',                        cls: 'c-idx' },
    { key: 'name',    title: 'Название',                 cls: 'c-name' },
    { key: 'code',    title: 'Код поставщика',           cls: 'c-code' },
    { key: 'art',     title: 'Артикул поставщика',       cls: 'c-art' },
    { key: 'supname', title: 'Название позиции поставщика', cls: 'c-supname' },
    { key: 'unit',    title: 'Баз. ед. в фасовке',       cls: 'c-unit' },
    { key: 'pack',    title: 'Фасовка',                  cls: 'c-pack',   num: true },
    { key: 'qty',     title: 'Количество фасовок',       cls: 'c-qty',    num: true },
    { key: 'qty2',    title: 'Количество в баз. ед.',    cls: 'c-qty2',   num: true },
    { key: 'fact',    title: 'Фактическое количество',   cls: 'c-fact',   num: true },
    { key: 'wh',      title: 'Склад',                    cls: 'c-wh' },
    { key: 'price',   title: 'Цена',                     cls: 'c-price',  num: true },
    { key: 'vat',     title: 'Ставка НДС',               cls: 'c-vat',    num: true },
    { key: 'net',     title: 'Сумма без НДС',            cls: 'c-net',    num: true },
    { key: 'vatsum',  title: 'Сумма НДС',                cls: 'c-vatsum', num: true },
    { key: 'total',   title: 'Сумма с НДС',              cls: 'c-total',  num: true }
  ];

  var TABS = [
    { key: 'details',  id: 'tabDetails',  pane: 'paneDetails' },
    { key: 'products', id: 'tabProducts', pane: 'paneProducts' },
    { key: 'edo',      id: 'tabEdo',      pane: 'paneEdo' },
    { key: 'marking',  id: 'tabMarking',  pane: 'paneMarking' }
  ];

  /* Редактируемые ячейки табличной части (Input cell ДС): фасовка, количество фасовок,
     фактическое количество, цена, ставка НДС — профиль molecules/documents/table-cells
     (purchase-products, сверено с админкой iikoWeb: Purchase Invoice); остальные колонки —
     нередактируемые. Локальная копия — запасной вариант, если модуль не подключён. */
  var EDITABLE = (function () {
    var TC = window.DocumentsTableCells;
    if (TC) {
      var m = TC.editable('purchase-products'), o = {};
      for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) o[k] = true;
      return o;
    }
    return { pack: true, qty: true, fact: true, price: true, vat: true };
  })();

  var state = { rows: [], selected: {}, readonly: false, tab: 'products', dialogOpen: false, query: '' };
  var screenState = 'default';
  var dialogOpener = null;
  var rowSeq = 6;
  var edit = null;   // текущее редактирование ячейки: { uid, key, cell, input }
  var lastCheckedUid = null;   // опора Shift-диапазона: последняя отмеченная строка (как в documents-mass-post)

  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  /* пустое состояние таблицы — под таблицей, вне её полосы прокрутки: таблица остаётся с одной
     шапкой (под ней её горизонтальный скролл), а иллюстрация и текст стоят ниже и по центру */
  function tableEmptyState(body, pic, text) {
    var tbl = body.closest ? body.closest('.mp-tbl') : null;
    if (!tbl) return;
    var host = tbl.nextElementSibling;
    if (!host || !host.classList.contains('mp-empty-host')) {
      host = el('div', 'mp-empty-host');
      tbl.parentNode.insertBefore(host, tbl.nextSibling);
    }
    host.innerHTML = '';
    var state = el('div', 'mp-empty-state');
    var img = document.createElement('img');
    img.className = 'mp-empty-state__pic';
    img.src = 'assets/' + pic;
    img.alt = '';
    img.width = 194;
    img.height = 120;
    state.appendChild(img);
    state.appendChild(el('span', 'mp-empty-state__text', text));
    host.appendChild(state);
  }
  function copy(o) {
    var r = {};
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k];
    return r;
  }
  function baseRows() {
    return PRODUCTS.map(function (p) {
      var r = copy(p);
      r.uid = p.id;
      r.wh = WH_NAME;
      return r;
    });
  }
  function pluralPos(n) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return 'позиция';
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'позиции';
    return 'позиций';
  }
  /* «Удалена 1 позиция» — согласование глагола при одной позиции; дальше «Удалено N позиции/позиций» */
  function deletedLabel(n) {
    return pluralPos(n) === 'позиция' ? 'Удалена ' + n + ' позиция' : 'Удалено ' + n + ' ' + pluralPos(n);
  }

  /* ── формат и расчёт ─────────────────────────────────────────────────────
     Форматы — как в WEB-25196: количества 3 знака, деньги 2 знака + «₽», НДС 2 знака + «%».
     Строка: total = fact × price; net = total / (1 + vat/100); vatSum = total − net (до копеек).
     Итоги по колонкам — сумма по строкам. */
  function fmtNum(v, min, max) {
    return Number(v).toLocaleString('ru-RU', { minimumFractionDigits: min, maximumFractionDigits: max });
  }
  function fmtQty(v) { return fmtNum(v, 3, 3); }
  function fmtMoney(v) { return fmtNum(v, 2, 2) + ' ₽'; }
  function fmtPct(v) { return fmtNum(v, 2, 2) + ' %'; }
  function money2(v) { return fmtNum(v, 2, 2); }
  /* единицы у количеств и фасовок — molecules.documents.table-cells: «1,000 кг», «1 шт»;
     у денег — «₽» (fmtMoney), у ставки НДС — «%» (fmtPct) */
  function qtyUnitText(text, r) {
    var tc = window.DocumentsTableCells;
    return tc && tc.qtyUnit ? tc.qtyUnit(text, tc.unitOf(r)) : text;
  }
  function round2(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function calcRow(r) {
    var total = round2((r.fact || 0) * (r.price || 0));
    var net = round2(total / (1 + (r.vat || 0) / 100));
    var vatSum = round2(total - net);
    return { base: (r.qty || 0) * (r.pack || 1), total: total, net: net, vatSum: vatSum };
  }
  function calcTotals(rows) {
    var net = 0, vat = 0, total = 0;
    rows.forEach(function (r) {
      var c = calcRow(r);
      net += c.net; vat += c.vatSum; total += c.total;
    });
    return { net: round2(net), vat: round2(vat), total: round2(total) };
  }
  function cellText(r, key, i) {
    var c = calcRow(r);
    switch (key) {
      case 'num': return String(i + 1);
      case 'name': return r.name;
      case 'code': return r.code || '—';
      case 'art': return r.art || '—';
      case 'supname': return r.sup || '—';
      case 'unit': return r.unit;
      case 'pack': return qtyUnitText(String(r.pack), r);
      case 'qty': return qtyUnitText(fmtQty(r.qty), r);
      case 'qty2': return qtyUnitText(fmtQty(c.base), r);
      case 'fact': return qtyUnitText(fmtQty(r.fact), r);
      case 'wh': return r.wh || WH_NAME;
      case 'price': return fmtMoney(r.price);
      case 'vat': return fmtPct(r.vat);
      case 'net': return fmtMoney(c.net);
      case 'vatsum': return fmtMoney(c.vatSum);
      case 'total': return fmtMoney(c.total);
    }
    return '';
  }
  /* «Выбрать все» работает по видимым строкам: без поиска — все строки документа, при поиске — только найденные
     (как в массовом проведении: выбор идёт по отфильтрованному списку). Счётчик тоже считает видимые отмеченные. */
  function visibleRows() { return queryRows(); }
  function selectedCount() {
    var n = 0;
    visibleRows().forEach(function (r) { if (state.selected[String(r.uid)]) n++; });
    return n;
  }
  function selectUids(ids) {
    state.selected = {};
    lastCheckedUid = null;
    ids.forEach(function (id) { state.selected[String(id)] = true; });
  }
  /* Shift-клик: диапазон по видимому порядку строк — от последней отмеченной строки до нажатой включительно
     (как в массовом проведении, documents-mass-post). Опоры нет (отметок не было или их сбросили) — отмечается
     только нажатая строка. Диапазон строки только отмечает, отметки не снимает. */
  function selectRangeByUids(anchorUid, targetUid) {
    var rows = document.querySelectorAll('#tbody .ds-table-content-row[data-row-id]');
    var uids = [];
    for (var i = 0; i < rows.length; i++) uids.push(rows[i].getAttribute('data-row-id'));
    var b = uids.indexOf(String(targetUid));
    if (b < 0) return false;
    var a = anchorUid == null ? -1 : uids.indexOf(String(anchorUid));
    if (a < 0) a = b;
    if (a > b) { var t = a; a = b; b = t; }
    for (var j = a; j <= b; j++) state.selected[uids[j]] = true;
    return true;
  }

  /* ── чекбоксы выбора (гайд Table: первая колонка, 44 px, служебная) ────── */
  function checkAllCell() {
    var n = visibleRows().length;
    var sel = selectedCount();
    var all = n > 0 && sel === n;
    var disabled = state.readonly || n === 0;
    var cell = el('div', 'ds-table-header-cell c-check');
    var lab = el('label', 'ds-checkbox' + (disabled ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.id = 'checkAll';
    inp.disabled = disabled;
    inp.checked = all;
    inp.indeterminate = sel > 0 && sel < n;
    inp.setAttribute('aria-label', 'Выбрать все позиции');
    if (state.readonly) {
      lab.setAttribute('data-hint', READONLY_TIP);
      inp.setAttribute('title', READONLY_TIP);
    }
    inp.addEventListener('change', function () {
      if (state.readonly) return;
      flushEdit();
      visibleRows().forEach(function (r) {
        if (inp.checked) state.selected[String(r.uid)] = true;
        else delete state.selected[String(r.uid)];
      });
      lastCheckedUid = null;   /* после «выбрать все» опоры диапазона нет */
      render();
      var again = document.getElementById('checkAll');
      if (again && !again.disabled) again.focus();
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    cell.appendChild(lab);
    return cell;
  }
  function checkCell(r) {
    var td = el('div', 'ds-table-content-cell c-check');
    var isSel = !!state.selected[String(r.uid)];
    var lab = el('label', 'ds-checkbox' + (state.readonly ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.setAttribute('data-check-id', String(r.uid));
    inp.setAttribute('data-nav-cell', '');
    inp.setAttribute('data-row', String(r.uid));
    inp.setAttribute('data-col', 'check');
    inp.setAttribute('aria-label', 'Выбрать позицию «' + r.name + '»');
    inp.disabled = state.readonly;
    inp.checked = isSel;
    /* у недоступного чекбокса причина — в DS Hint (тёмная подсказка при наведении), как в documents-mass-post */
    if (state.readonly) {
      lab.setAttribute('data-hint', READONLY_TIP);
      inp.setAttribute('title', READONLY_TIP);
    }
    inp.addEventListener('change', function () {
      if (state.readonly) return;
      flushEdit();
      if (inp.checked) state.selected[String(r.uid)] = true;
      else delete state.selected[String(r.uid)];
      lastCheckedUid = String(r.uid);   /* опора Shift-диапазона — последняя отмеченная строка */
      render();
      var again = document.querySelector('#tbody input[data-check-id="' + r.uid + '"]');
      if (again) again.focus();
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    td.appendChild(lab);
    return td;
  }

  /* ── DS Hint у недоступного чекбокса (компонент Hint: container + content --single) ──
     Одна подсказка на страницу, position: fixed — её не срезает таблица; хвостик смотрит на чекбокс.
     Появляется по наведению, прячется при уходе курсора, прокрутке, ресайзе и Esc. */
  var checkHintEl = null;
  var hintScrollAt = 0;
  function ensureCheckHint() {
    if (checkHintEl && checkHintEl.parentNode) return checkHintEl;
    var h = el('div', 'ds-hint-container ds-hint-container--up mp-check-hint');
    h.id = 'mpCheckHint';
    h.setAttribute('role', 'tooltip');
    h.hidden = true;
    var arrow = el('span', 'ds-hint-container__arrow ds-hint-container__arrow--up');
    arrow.setAttribute('aria-hidden', 'true');
    var body = el('div', 'ds-hint-container__body');
    var content = el('div', 'ds-hint-content ds-hint-content--single');
    var text = el('span', 'ds-hint-content__text');
    content.appendChild(text);
    body.appendChild(content);
    h.appendChild(arrow);
    h.appendChild(body);
    document.body.appendChild(h);
    h._arrow = arrow;
    h._text = text;
    checkHintEl = h;
    return h;
  }
  function hideCheckHint() {
    if (checkHintEl && !checkHintEl.hidden) checkHintEl.hidden = true;
  }
  function showCheckHint(lab) {
    var text = lab.getAttribute('data-hint') || '';
    if (!text) return;
    var h = ensureCheckHint();
    h._text.textContent = text;
    h.hidden = false;
    var box = lab.querySelector('.ds-checkbox__box') || lab;
    var r = box.getBoundingClientRect();
    var hr = h.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var gap = 8;
    var below = r.bottom + gap + hr.height <= window.innerHeight - 8;
    var top = below ? r.bottom + gap : r.top - gap - hr.height;
    var left = Math.max(8, Math.min(window.innerWidth - hr.width - 8, Math.round(cx - hr.width / 2)));
    /* подсказка ниже чекбокса — хвостик сверху (--up); выше — хвостик снизу (--down) */
    h.classList.toggle('ds-hint-container--up', below);
    h.classList.toggle('ds-hint-container--down', !below);
    h._arrow.classList.toggle('ds-hint-container__arrow--up', below);
    h._arrow.classList.toggle('ds-hint-container__arrow--down', !below);
    if (below) { if (h.firstChild !== h._arrow) h.insertBefore(h._arrow, h.firstChild); }
    else if (h.lastChild !== h._arrow) h.appendChild(h._arrow);
    h.style.left = Math.round(left) + 'px';
    h.style.top = Math.round(top) + 'px';
    var shift = Math.round(cx - (left + hr.width / 2));
    var maxShift = Math.max(0, Math.round(hr.width / 2 - 8));
    shift = Math.max(-maxShift, Math.min(maxShift, shift));
    h._arrow.style.transform = shift ? 'translateX(' + shift + 'px)' : '';
  }

  /* ── паттерны таблицы ДС (как у журнала documents.html): сортировка по клику на шапку,
     «Столбцы» (шестерёнка + molecules.base.menu), изменение ширины столбцов (th-resizer) ── */
  var PAT = { cols: COLS, locked: ['num'], visible: {}, order: null, widths: {}, sort: null };
  function patCols() {
    var keys = PAT.order && PAT.order.length ? PAT.order : PAT.cols.map(function (c) { return c.key; });
    var out = [];
    keys.forEach(function (k) {
      PAT.cols.forEach(function (c) { if (c.key === k && PAT.visible[k] !== false) out.push(c); });
    });
    return out.length ? out : PAT.cols.slice();
  }
  function patSortValue(r, col, origIdx) {
    if (col.key === 'num') return origIdx;
    if (col.num) {
      var c = calcRow(r);
      if (col.key === 'qty2') return c.base;
      if (col.key === 'net') return c.net;
      if (col.key === 'vatsum') return c.vatSum;
      if (col.key === 'total') return c.total;
      return Number(r[col.key]) || 0;
    }
    return cellText(r, col.key, 0).toLowerCase();
  }
  /* поиск в шапке карточки (лупа): строка табличной части остаётся, если запрос встречается
     в реквизитах позиции — название, код поставщика, артикул поставщика, название позиции поставщика.
     Склад и суммы в поиск не входят: «Склад» одинаков у всех строк документа, и по нему находилось бы всё
     (запрос «к» / «с» показывал все строки); служебные поля (uid) и числа — тоже не входят */
  var SEARCH_FIELDS = ['name', 'code', 'art', 'sup'];
  function matchesQuery(r, q) {
    if (!q) return true;
    var hay = SEARCH_FIELDS.map(function (k) { return r[k] || ''; }).join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  }
  function queryRows() {
    var q = String(state.query || '').trim().toLowerCase();
    return q ? state.rows.filter(function (r) { return matchesQuery(r, q); }) : state.rows.slice();
  }
  function patRows() {
    var rows = queryRows();
    if (!PAT.sort) return rows;
    var col = null;
    PAT.cols.forEach(function (c) { if (c.key === PAT.sort.key) col = c; });
    if (!col) return rows;
    var idx = {};
    state.rows.forEach(function (r, i) { idx[String(r.uid)] = i; });
    var dir = PAT.sort.dir === 'asc' ? 1 : -1;
    return rows.sort(function (a, b) {
      var va = patSortValue(a, col, idx[String(a.uid)]), vb = patSortValue(b, col, idx[String(b.uid)]);
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb), 'ru') * dir;
    });
  }

  /* ── поиск в шапке карточки (лупа) — компонент molecules.base.header-content: открытие, очистка,
     закрытие и Esc — поведение блока; страница слушает header-content-search и фильтрует строки
     табличной части. Поле поиска — фильтр таблицы, а не всплывающее меню: пока пользователь работает
     с таблицей (отмечает строки, «выбрать все», сортирует, удаляет корзиной, подтверждает окно),
     поиск остаётся открытым и запрос не сбрасывается. Запрос меняется только в самом поле (ввод,
     «Очистить», закрытие), а также при смене вкладки, экрана и добавлении продукта. Изменение запроса
     меняет набор видимых строк — отметки сбрасываются (чтобы под удаление не попали строки, которых
     не видно); сортировка — нет. */
  var searchUi = null;
  function resetSearch() {
    state.query = '';
    if (searchUi) searchUi.reset();
  }
  function initSearch() {
    var host = document.getElementById('docHeader');
    if (!host || searchUi) return;
    var field = document.getElementById('docSearch');
    if (!field) return;
    var btn = host.querySelector('.hc__search');
    var input = field.querySelector('.hc-search__input');
    var clear = field.querySelector('.hc-search__clear');
    if (!input) return;
    /* подсказка поля — из атрибута хоста (у блока карточки своего placeholder нет: по умолчанию он журнальный
       «Номер, поставщик, товар, сумма») */
    var hostPh = host.getAttribute('data-hc-search-placeholder');
    if (hostPh) input.setAttribute('placeholder', hostPh);
    function syncClear() { if (clear) clear.hidden = !input.value; }
    function applySearch() {
      var v = input.value || '';
      syncClear();
      if (v === state.query) return;
      state.query = v;
      state.selected = {};
      lastCheckedUid = null;
      flushEdit();
      render();
    }
    host.addEventListener('header-content-search', function (e) {
      var d = e.detail || {};
      input.value = d.value || '';
      applySearch();
    });
    searchUi = {
      open: function () { if (btn && !btn.hidden) btn.click(); },
      /* очистить поле, оставив его открытым (добавление продукта) */
      clear: function () { input.value = ''; syncClear(); },
      /* сбросить поле и свернуть поиск (смена вкладки, экрана, сброс состояния) */
      reset: function () { input.value = ''; syncClear(); field.hidden = true; if (btn) btn.hidden = false; }
    };
  }
  function togglePatSort(key) {
    if (PAT.sort && PAT.sort.key === key) PAT.sort.dir = PAT.sort.dir === 'asc' ? 'desc' : 'asc';
    else PAT.sort = { key: key, dir: 'asc' };
    flushEdit();
    render();
  }
  function patHeadCell(col) {
    var active = PAT.sort && PAT.sort.key === col.key;
    var th = el('div', 'ds-table-header-cell th-sort ' + col.cls + (col.num ? ' is-num' : ''));
    th.setAttribute('data-col', col.key);
    th.setAttribute('role', 'button');
    th.setAttribute('tabindex', '0');
    th.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
    if (active) th.setAttribute('aria-sort', PAT.sort.dir === 'asc' ? 'ascending' : 'descending');
    var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
    var ui = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
    var right = el('span', 'ds-text-ui__element-right');
    var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (active ? ' is-on' : ''));
    var glyph = el('span', 'material-icons', active && PAT.sort.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
    glyph.setAttribute('aria-hidden', 'true');
    ico.appendChild(glyph);
    right.appendChild(ico);
    ui.appendChild(content);
    ui.appendChild(right);
    ec.appendChild(ui);
    th.appendChild(ec);
    var rz = el('span', 'th-resizer');
    rz.setAttribute('data-resize', col.key);
    rz.setAttribute('title', 'Изменить ширину столбца');
    th.appendChild(rz);
    th.addEventListener('click', function () { togglePatSort(col.key); });
    th.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePatSort(col.key); }
    });
    return th;
  }
  function patGearCell() {
    var cell = el('div', 'ds-table-header-cell c-actions');
    var gear = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state mp-colsettings');
    gear.id = 'btnColSettings';
    gear.setAttribute('role', 'button');
    gear.setAttribute('tabindex', '0');
    gear.setAttribute('aria-haspopup', 'menu');
    gear.setAttribute('aria-label', 'Настройки столбцов');
    gear.setAttribute('title', 'Настройки столбцов');
    var glyph = el('span', 'material-icons', 'settings');
    glyph.setAttribute('aria-hidden', 'true');
    gear.appendChild(glyph);
    gear.addEventListener('click', function (e) { e.stopPropagation(); openColumnsMenu(gear); });
    gear.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openColumnsMenu(gear); }
    });
    cell.appendChild(gear);
    return cell;
  }
  function openColumnsMenu(anchor) {
    var host = document.getElementById('colsMenu');
    if (!host || !anchor || !window.Menu) return;
    window.Menu.open(host, anchor, {
      title: 'Столбцы', align: 'end', checkable: true, reorderable: true, requireOne: true,
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-text' },
      closeOnReset: false,
      items: COLS.map(function (c) {
        return { key: c.key, label: c.title, checked: PAT.visible[c.key] !== false, disabled: PAT.locked.indexOf(c.key) !== -1 };
      })
    });
  }
  function applyPatColWidth(key) {
    var w = PAT.widths[key];
    if (!w) return;
    var nodes = document.querySelectorAll('#tbl [data-col="' + key + '"]');
    Array.prototype.forEach.call(nodes, function (n) {
      n.style.flex = '0 0 ' + w + 'px';
      n.style.width = w + 'px';
      n.style.minWidth = w + 'px';
    });
  }
  function applyPatColWidths() {
    Object.keys(PAT.widths).forEach(applyPatColWidth);
  }
  var patResize = null;
  function resizeLine(thCell) {
    var tbl = document.getElementById('tbl');
    if (!tbl || !thCell) return null;
    var line = tbl.querySelector('.mp-resizeline');
    if (!line) { line = el('div', 'mp-resizeline'); tbl.appendChild(line); }
    var tr = tbl.getBoundingClientRect();
    var cr = thCell.getBoundingClientRect();
    line.style.left = Math.round(cr.right - tr.left + tbl.scrollLeft - 1) + 'px';
    line.style.top = '0px';
    line.style.height = Math.round(tbl.scrollHeight) + 'px';
    line.classList.add('is-on');
    return line;
  }
  function hideResizeLine() {
    var tbl = document.getElementById('tbl');
    var line = tbl ? tbl.querySelector('.mp-resizeline') : null;
    if (line) line.classList.remove('is-on');
  }
  function startPatResize(ev, rz) {
    ev.preventDefault();
    ev.stopPropagation();
    var key = rz.getAttribute('data-resize');
    var thCell = rz.closest('.ds-table-header-cell');
    if (!key || !thCell) return;
    var startX = ev.clientX;
    var startW = Math.round(thCell.getBoundingClientRect().width);
    patResize = { key: key };
    resizeLine(thCell);
    function move(e2) {
      PAT.widths[key] = Math.max(60, Math.round(startW + e2.clientX - startX));
      applyPatColWidth(key);
      var th2 = document.querySelector('#thead [data-col="' + key + '"]');
      if (th2) resizeLine(th2);
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      patResize = null;
      hideResizeLine();
      syncTableSticky();
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  /* ── таблица ───────────────────────────────────────────────────────────── */
  function buildHeader() {
    var head = document.getElementById('thead');
    if (!head) return;
    head.innerHTML = '';
    head.appendChild(checkAllCell());
    patCols().forEach(function (col) { head.appendChild(patHeadCell(col)); });
    head.appendChild(patGearCell());
    applyPatColWidths();
  }
  /* ячейка данных: редактируемая (Input cell ДС) или нередактируемая; обе доступны стрелкам,
     в Tab-порядок входят только редактируемые (tabindex 0) */
  function dataCell(r, col, i) {
    var editable = !!EDITABLE[col.key] && !state.readonly;
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') +
      (editable ? ' ds-element-form-field mp-edit-cell' : ''));
    td.setAttribute('data-nav-cell', '');
    td.setAttribute('data-row', String(r.uid));
    td.setAttribute('data-col', col.key);
    if (editable) {
      td.tabIndex = 0;
      if (state.readonly) td.setAttribute('aria-readonly', 'true');
      var cell = el('div', 'ds-input-cell');
      var frame = el('div', 'ds-input-cell__frame');
      frame.appendChild(el('span', 'ds-input-cell__label', cellText(r, col.key, i)));
      cell.appendChild(frame);
      td.appendChild(cell);
    } else {
      td.tabIndex = -1;
      var text = cellText(r, col.key, i);
      var box;
      if (col.key === 'name' && window.DocumentsTableCells && window.DocumentsTableCells.nameCell) {
        /* вид номенклатуры: иконка перед названием — molecules.documents.table-cells */
        box = window.DocumentsTableCells.nameCell(r.kind || 'product', text);
      } else {
        box = el('div', 'ds-table-content-cell__element');
        box.appendChild(el('span', 'ds-table-content-cell__label', text));
      }
      td.appendChild(box);
    }
    return td;
  }
  /* иконка «Удалить» в строке (спека 181776552): Enter/клик удаляют одну строку без подтверждения */
  function rowActionsCell(r) {
    var td = el('div', 'ds-table-content-cell c-actions');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--negative ds-btn-icon--text mp-rowdel';
    btn.setAttribute('data-nav-cell', '');
    btn.setAttribute('data-row', String(r.uid));
    btn.setAttribute('data-col', 'actions');
    btn.setAttribute('data-row-del', String(r.uid));
    btn.setAttribute('aria-label', 'Удалить позицию «' + r.name + '»');
    btn.setAttribute('title', state.readonly ? READONLY_TIP : 'Удалить позицию');
    btn.innerHTML = '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">delete</span></span>';
    if (state.readonly) btn.disabled = true;
    td.appendChild(btn);
    return td;
  }
  function buildBody() {
    var tb = document.getElementById('tbody');
    if (!tb) return;
    tb.innerHTML = '';
    var rows = patRows();
    if (!rows.length) {
      /* пустое состояние — под таблицей (вне её полосы прокрутки), иллюстрация + текст по центру */
      /* нет позиций в документе вовсе — «Добавьте продукты» (даже если в поиске есть запрос);
         позиции есть, но под запрос не подошли — «По запросу ничего не найдено» */
      var emptyText = state.rows.length === 0
        ? 'Добавьте продукты'
        : (String(state.query || '').trim() ? 'По запросу ничего не найдено' : 'Добавьте продукты');
      tableEmptyState(tb, 'empty-search.svg', emptyText);
      return;
    }
    var cols = patCols();
    rows.forEach(function (r, i) {
      var isSel = !state.readonly && !!state.selected[String(r.uid)];
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') +
        (isSel ? ' ds-table-content-row--selected' : ''));
      row.setAttribute('data-row-id', String(r.uid));
      row.appendChild(checkCell(r));
      cols.forEach(function (col) {
        row.appendChild(dataCell(r, col, i));
      });
      row.appendChild(rowActionsCell(r));
      tb.appendChild(row);
    });
    applyPatColWidths();
  }
  function buildFooter() {
    /* итоги табличной части — фиксированный подвал molecules.documents.totals (профиль card:
       Сумма (с НДС) · Сумма НДС · Сумма без НДС), как в журнале documents.html; считаются по
       видимым строкам (при поиске — по найденным) */
    var host = document.getElementById('tblFooter');
    if (!host) return;
    var rows = queryRows();
    var show = rows.length > 0;
    host.hidden = !show;
    document.body.classList.toggle('mp-pf-on', show);
    if (!show) return;
    var tot = calcTotals(rows);
    if (window.DocumentsTotals) window.DocumentsTotals.apply(host, {
      profile: 'card', values: { sumVat: tot.total, vat: tot.vat, noVat: tot.net }
    });
  }

  /* ── DSBlocks-хосты: шапка, вкладки, полоса действий, диалог ───────────── */
  var MASS_TABS = [
    { id: 'details',  elId: 'tabDetails',  label: 'Детали' },
    { id: 'products', elId: 'tabProducts', label: 'Продукты' },
    { id: 'edo',      elId: 'tabEdo',      label: 'ЭДО' },
    { id: 'marking',  elId: 'tabMarking',  label: 'Маркировка' }
  ];
  var DIALOG_ACTIONS = [
    { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnDlgCancel', close: false },
    { key: 'delete', label: 'Удалить', style: 'negative-filled', primary: true, elId: 'btnDlgConfirm', close: false }
  ];
  function headerInput() {
    /* состав шапки — из продуктовых правил molecules.documents.header-content: карточка черновика ПН
       (draft-standard) — стрелка назад, статус, поиск, «Сохранить» / «Провести», меню ⋮ */
    return {
      mode: 'edit', type: 'purchase-invoice', number: '23460', status: 'draft',
      actionOverrides: {
        save: { label: 'Сохранить', style: 'neutral-outlined', domId: 'btnSave', primary: false },
        post: { label: 'Провести', style: 'accent-filled', domId: 'btnPostDoc' }
      }
    };
  }
  function applyHeader() {
    var host = document.getElementById('docHeader');
    if (host && window.DocumentsHeaderContent) window.DocumentsHeaderContent.apply(host, headerInput());
  }
  function applyTabs() {
    var host = document.getElementById('docTabs');
    if (host && window.DocumentsTabsBar) window.DocumentsTabsBar.apply(host, {
      profile: 'card', items: MASS_TABS, active: state.tab, counters: false, ariaLabel: 'Документ'
    });
  }
  function applyDialog() {
    var host = document.getElementById('deleteDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.apply(host, {
      profile: 'delete-position',
      description: 'Выбранные позиции (0) будут удалены из документа.',
      actions: DIALOG_ACTIONS
    });
  }

  /* ── вкладка «Детали»: organisms.documents.requisites — секции и поля по фрейму Figma 13098:122857,
     как в других прототипах раздела (documents-accounts-postings, documents-mass-post): «Основная
     информация» (Дата, Номер накладной, Адрес ресторана, Поставщик, Склад ресторана*) и
     «Дополнительные данные» (Счёт фактура, От, Входящий номер, ТТН, Номер счета оплаты, Номер заказа,
     Комментарий) + «Скачать». Значения — накладной № 23460; доп. данные — по тем же правилам, что
     в documents-mass-post (СФ-0212-<номер>, ВХ-<номер>, ТТН 003-…, счета 002-…, адрес ресторана) ── */
  var DETAILS_ADDRESS = 'Россия, Москва, ул. Орджоникидзе, д. 14, оф. 12';
  var DETAILS_OPTIONS = { warehouses: [WH_NAME, 'Кухня', 'Склад выпечки'] };
  function detailsBaseValues() {
    return {
      date: '30.11.2026', number: '23460',
      address: DETAILS_ADDRESS,
      supplier: 'ООО «Кофе Трейд»', warehouse: WH_NAME,
      vatInvoice: 'СФ-0212-23460', vatDate: '30.11.2026',
      incomingNumber: 'ВХ-23460', ttn: '003-000023460',
      paymentAccountNumber: '002-460', orderNumber: '002-460',
      comment: 'Удаление лишних позиций накладной'
    };
  }
  var detailsValues = detailsBaseValues();
  function detailsSections() {
    return [
      { key: 'main', title: 'Основная информация', fields: [
        { id: 'date', type: 'datetime', label: 'Дата', trailingIcon: '' },
        { id: 'number', type: 'input', label: 'Номер накладной' },
        { id: 'address', type: 'input', label: 'Адрес ресторана', span: 2 },
        { id: 'supplier', type: 'input', label: 'Поставщик' },
        { id: 'warehouse', type: 'select', label: 'Склад ресторана', optionsKey: 'warehouses', required: true }
      ] },
      { key: 'extra', title: 'Дополнительные данные', fields: [
        { id: 'vatInvoice', type: 'input', label: 'Счёт фактура' },
        { id: 'vatDate', type: 'date', label: 'От', trailingIcon: '' },
        { id: 'incomingNumber', type: 'input', label: 'Входящий номер' },
        { id: 'ttn', type: 'input', label: 'ТТН' },
        { id: 'paymentAccountNumber', type: 'input', label: 'Номер счета оплаты' },
        { id: 'orderNumber', type: 'input', label: 'Номер заказа' },
        { id: 'comment', type: 'textarea', label: 'Комментарий' }
      ] }
    ];
  }
  function renderDetails() {
    var host = document.getElementById('docDetails');
    if (!host || !window.DocumentsRequisites) return;
    /* черновик — поля редактируемые (как в documents-price-fill), проведённый документ — только чтение */
    window.DocumentsRequisites.apply(host, {
      profile: 'purchase-invoice',
      sections: detailsSections(),
      values: detailsValues,
      options: DETAILS_OPTIONS,
      readonly: state.readonly,
      flat: true,
      actions: [{ key: 'download', label: 'Скачать', icon: 'download', style: 'neutral-text', size: 's' }],
      actionsPlacement: 'top'
    });
  }

  /* ── шапка, вкладки, полоса действий ───────────────────────────────────── */
  function renderHeaderState() {
    var host = document.getElementById('docHeader');
    var st = host && host.querySelector('.hc__status');
    var lbl = st && st.querySelector('.ds-status__label');
    if (st && lbl) {
      if (state.readonly) {
        st.className = 'ds-status ds-status--positive ds-status--filled hc__status';
        lbl.textContent = 'Проведён';
      } else {
        st.className = 'ds-status ds-status--warning ds-status--filled hc__status';
        lbl.textContent = 'Черновик';
      }
    }
    ['btnSave', 'btnPostDoc'].forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) return;
      b.disabled = state.readonly;
      if (state.readonly) b.setAttribute('title', READONLY_TIP);
      else b.removeAttribute('title');
    });
  }
  function renderTabs() {
    var host = document.getElementById('docTabs');
    if (host && window.DocumentsTabsBar) window.DocumentsTabsBar.setActive(host, state.tab);
    TABS.forEach(function (t) {
      var pane = document.getElementById(t.pane);
      if (pane) pane.hidden = state.tab !== t.key;
    });
  }
  function renderBar() {
    var host = document.getElementById('tblBar');
    if (!host || !window.DocumentsTableToolbar) return;
    var n = selectedCount();
    var showSel = n > 0 && !state.readonly;
    var actions = [];
    if (!showSel) {
      actions.push({
        key: 'add-product', action: 'add-product', label: 'Продукт', style: 'neutral-outlined', size: 's',
        icon: { source: 'material', name: 'add' }, iconPosition: 'left', priority: 10,
        elId: 'btnAddProduct', disabled: state.readonly, title: state.readonly ? READONLY_TIP : ''
      });
    }
    window.DocumentsTableToolbar.apply(host, {
      profile: 'table', title: 'Продукты', mode: showSel ? 'selection' : 'default', count: n,
      parts: { title: true, after: false, filters: false, chips: false, selection: true, actions: true },
      actions: actions,
      primaryAction: {
        /* надпись «Удалить» без числа: сколько выбрано — уже написано слева («Выбрано: N») */
        key: 'delete', label: 'Удалить', style: 'negative-outlined',
        showInDefault: false, allowEmpty: false, attrs: { 'aria-haspopup': 'dialog' }
      },
      ids: {
        title: 'barTitle', selection: 'selInfo', count: 'selCount', clear: 'btnClearSel',
        selectionAfter: 'selAfter', primary: 'btnDelete'
      }
    });
  }

  function render() {
    hideCheckHint();
    renderHeaderState();
    renderTabs();
    renderDetails();
    renderBar();
    buildHeader();
    buildBody();
    buildFooter();
    syncTableSticky();
  }

  /* ── вкладки: смена вкладки сбрасывает выбор и поиск ───────────────────── */
  function switchTab(key) {
    if (state.tab === key) return;
    flushEdit();
    state.tab = key;
    state.selected = {};
    lastCheckedUid = null;
    resetSearch();
    if (state.dialogOpen) closeDialog(false);
    render();
  }

  /* ── диалог подтверждения (molecules.documents.alert-dialog) ─────────── */
  function openDialog(opener) {
    var n = selectedCount();
    if (!n || state.readonly) return;
    flushEdit();
    dialogOpener = opener || document.getElementById('btnDelete');
    state.dialogOpen = true;
    var host = document.getElementById('deleteDialog');
    if (host && window.DocumentsAlertDialog) {
      window.DocumentsAlertDialog.setDescription(host, 'Выбранные позиции (' + n + ') будут удалены из документа.');
      window.DocumentsAlertDialog.open(host);
      var dlg = host.querySelector('.ds-dialog-view');
      if (dlg) { try { dlg.focus(); } catch (e) {} }
    }
  }
  function closeDialog(refocus) {
    if (!state.dialogOpen) return;
    state.dialogOpen = false;
    var host = document.getElementById('deleteDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(host, 'cancel');
    if (refocus !== false) {
      var del = document.getElementById('btnDelete');
      if (del && !del.hidden && !del.disabled) del.focus();
    }
    dialogOpener = null;
  }
  function confirmDelete() {
    var ids = Object.keys(state.selected);
    var n = ids.length;
    if (!n) { closeDialog(false); return; }
    state.rows = state.rows.filter(function (r) { return !state.selected[String(r.uid)]; });
    state.selected = {};
    lastCheckedUid = null;
    state.dialogOpen = false;
    var host = document.getElementById('deleteDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(host, 'confirm');
    dialogOpener = null;
    render();
    showSnack(deletedLabel(n), !!story.on);
    var add = document.getElementById('btnAddProduct');
    if (add && !add.disabled) { try { add.focus(); } catch (e) {} }
  }

  /* ── снекбар — molecules.base.snackbar (разметка, таймер и иконка в блоке) ── */
  function showSnack(text, persist) {
    var host = document.getElementById('snack');
    if (!host || !window.Snackbar) return;
    window.Snackbar.show(host, {
      kind: 'single', title: text, status: 'success', spin: false,
      ids: { box: 'snackBox', title: 'snackTitle', description: 'snackDesc', icon: 'snackIcon', progress: 'snackBar' },
      duration: persist ? 0 : 5000
    });
  }
  function hideSnack() {
    var host = document.getElementById('snack');
    if (host && window.Snackbar) window.Snackbar.hide(host);
  }

  /* ── добавление позиции (кнопка «+ Продукт»): следующая из PRODUCTS ── */
  function addRow() {
    if (state.readonly) return;
    flushEdit();
    /* при активном поиске добавление позиции очищает запрос — новая строка должна быть видна */
    if (state.query) { state.query = ''; if (searchUi) searchUi.clear(); }
    var t = PRODUCTS[state.rows.length % PRODUCTS.length];
    var r = copy(t);
    r.uid = ++rowSeq;
    r.wh = WH_NAME;
    state.rows.push(r);
    render();
    /* фокус остаётся на «+ Продукт»: кнопка перерисовывается вместе с таблицей, без этого фокус падал в body */
    var againBtn = document.getElementById('btnAddProduct');
    if (againBtn && !againBtn.disabled) { try { againBtn.focus(); } catch (e) {} }
  }

  /* ── табличная часть: клавиатура и редактирование (спека 181776552) ──────
     Стрелки перемещают фокус по ячейкам и не меняют значения. Tab идёт по порядку:
     чекбокс строки → редактируемые ячейки → иконка «Удалить» → следующая строка.
     Ввод цифры/минуса/разделителя открывает редактирование (старое значение затирается);
     Пробел в ячейке ввода ничего не делает. Enter фиксирует значение и переводит фокус на
     следующую значимую ячейку; на иконке «Удалить» — удаляет строку без подтверждения
     (фокус на ту же позицию соседней строки, AC14–AC16). Esc отменяет ввод. Некорректное
     значение не фиксируется: ячейка краснеет, фокус остаётся в ней. В проведённом документе
     навигация работает, ввод игнорируется. */
  function round3(v) { return Math.round((v + Number.EPSILON) * 1000) / 1000; }
  function navCells() {
    return Array.prototype.filter.call(document.querySelectorAll('#tbody [data-nav-cell]'), function (n) {
      return !n.disabled;
    });
  }
  function tabbableAll() {
    var sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.prototype.filter.call(document.querySelectorAll(sel), function (n) {
      if (n.disabled) return false;
      if (n.closest('[hidden]')) return false;
      var cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      return n.getClientRects().length > 0;
    });
  }
  function findCell(uid, col) {
    var list = document.querySelectorAll('#tbody [data-nav-cell]');
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute('data-row') === String(uid) && list[i].getAttribute('data-col') === col) return list[i];
    }
    return null;
  }
  function focusNode(node) {
    if (!node) return false;
    try { node.focus(); } catch (e) { return false; }
    if (node.scrollIntoView) {
      try { node.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    }
    return true;
  }
  function focusCell(uid, col) { return focusNode(findCell(uid, col)); }
  function moveFocus(fromNode, dir) {
    var list = navCells();
    var i = list.indexOf(fromNode);
    if (i < 0) return false;
    var target = null;
    if (dir === 'left' || dir === 'right') {
      var j = i + (dir === 'right' ? 1 : -1);
      if (j < 0 || j >= list.length) return false;
      target = list[j];
    } else {
      var rowEl = fromNode.closest('.ds-table-content-row');
      var rows = Array.prototype.slice.call(document.querySelectorAll('#tbody .ds-table-content-row[data-row-id]'));
      var ri = rows.indexOf(rowEl);
      var nr = rows[ri + (dir === 'down' ? 1 : -1)];
      if (!nr) return false;
      var col = fromNode.getAttribute('data-col');
      var cand = nr.querySelectorAll('[data-nav-cell]');
      for (var k = 0; k < cand.length; k++) {
        if (cand[k].getAttribute('data-col') === col && !cand[k].disabled) { target = cand[k]; break; }
      }
      if (!target) return false;
    }
    return focusNode(target);
  }
  function moveFromCoords(uid, col, key) {
    var node = findCell(uid, col);
    if (!node) return;
    moveFocus(node, key === 'ArrowLeft' ? 'left' : key === 'ArrowRight' ? 'right' : key === 'ArrowUp' ? 'up' : 'down');
  }
  function focusTabFrom(uid, col, dir) {
    var cur = findCell(uid, col);
    if (!cur) return;
    var all = tabbableAll();
    var i = all.indexOf(cur);
    if (i >= 0 && all[i + dir]) { focusNode(all[i + dir]); return; }
  }
  function focusSignificantFrom(uid, col, dir) {
    var cur = findCell(uid, col);
    if (!cur) return;
    var cells = navCells();
    var ci = cells.indexOf(cur);
    for (var k = ci + dir; k >= 0 && k < cells.length; k += dir) {
      if (cells[k].classList.contains('mp-edit-cell')) { focusNode(cells[k]); return; }
    }
  }
  function flushEdit() {
    if (!edit) return;
    var cur = edit;
    edit = null;
    commitValue(cur.uid, cur.key, cur.input.value);
  }
  function parseNum(raw) {
    if (raw == null) return NaN;
    var s = String(raw).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
    if (!/^-?\d+(\.\d*)?$|^-?\.\d+$/.test(s)) return NaN;
    var v = parseFloat(s);
    return isFinite(v) ? v : NaN;
  }
  function commitValue(uid, key, raw) {
    var row = null;
    state.rows.forEach(function (r) { if (String(r.uid) === String(uid)) row = r; });
    if (!row) return false;
    var v = parseNum(raw);
    if (!(v > 0)) return false;
    if (key === 'qty') {
      row.qty = round3(v);
      var base = round3(row.qty * (row.pack || 1));
      if (row.fact > base) row.fact = base;
    } else if (key === 'fact') {
      var maxBase = round3((row.qty || 0) * (row.pack || 1));
      row.fact = v > maxBase ? maxBase : round3(v);
    } else if (key === 'price') {
      row.price = round2(v);
    }
    return true;
  }
  function startEdit(cell, ch) {
    if (state.readonly || edit) return;
    var key = cell.getAttribute('data-col');
    if (!EDITABLE[key]) return;
    var ic = cell.querySelector('.ds-input-cell');
    var frame = cell.querySelector('.ds-input-cell__frame');
    if (!ic || !frame) return;
    ic.classList.remove('ds-input-cell--error');
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'ds-input-cell__label mp-cell-input';
    inp.value = ch;
    inp.autocomplete = 'off';
    inp.setAttribute('inputmode', 'decimal');
    inp.setAttribute('aria-label', key === 'qty' ? 'Количество фасовок' : key === 'fact' ? 'Фактическое количество' : 'Цена');
    frame.innerHTML = '';
    frame.appendChild(inp);
    cell.classList.add('is-editing');
    cell.tabIndex = -1;
    edit = { uid: cell.getAttribute('data-row'), key: key, cell: cell, input: inp };
    inp.addEventListener('keydown', onEditKeyDown);
    inp.addEventListener('input', onEditInput);
    inp.addEventListener('blur', onEditBlur);
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
  }
  function onEditInput(e) {
    var inp = e.target;
    var raw = inp.value.replace(/\s/g, '');
    var neg = raw.charAt(0) === '-';
    raw = raw.replace(/-/g, '').replace(/[^\d.,]/g, '');
    var seen = false;
    raw = raw.split('').filter(function (c) {
      if (c === ',' || c === '.') { if (seen) return false; seen = true; }
      return true;
    }).join('');
    var out = (neg ? '-' : '') + raw;
    if (inp.value !== out) inp.value = out;
  }
  function tryCommitEdit() {
    if (!edit) return true;
    var cur = edit;
    if (!commitValue(cur.uid, cur.key, cur.input.value)) {
      var ic = cur.cell.querySelector('.ds-input-cell');
      if (ic) ic.classList.add('ds-input-cell--error');
      return false;
    }
    edit = null;
    render();
    return true;
  }
  function cancelEdit() {
    if (!edit) return;
    var cur = edit;
    edit = null;
    render();
    focusCell(cur.uid, cur.key);
  }
  function onEditKeyDown(e) {
    if (!edit || e.target !== edit.input) return;
    var cur = edit;
    var key = e.key;
    if (key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      if (tryCommitEdit()) focusTabFrom(cur.uid, cur.key, e.shiftKey ? -1 : 1);
      return;
    }
    if (key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (tryCommitEdit()) focusSignificantFrom(cur.uid, cur.key, 1);
      return;
    }
    if (key === 'Escape' || key === 'Esc') {
      e.preventDefault();
      e.stopPropagation();
      cancelEdit();
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      if (tryCommitEdit()) moveFromCoords(cur.uid, cur.key, key);
    }
  }
  function onEditBlur(e) {
    var inp = e.target;
    if (!edit || edit.input !== inp) return;
    setTimeout(function () {
      if (!edit || edit.input !== inp || !document.contains(inp)) return;
      if (document.activeElement === inp) return;
      var ae = document.activeElement;
      var nav = ae && ae.closest ? ae.closest('#tbody [data-nav-cell]') : null;
      var coords = nav ? { row: nav.getAttribute('data-row'), col: nav.getAttribute('data-col') } : null;
      if (tryCommitEdit()) {
        if (coords) focusCell(coords.row, coords.col);
      } else {
        edit = null;
        render();
        if (coords) focusCell(coords.row, coords.col);
      }
    }, 0);
  }
  /* удаление одной строки (иконка «Удалить» в строке): без подтверждения; фокус — на ту же
     позицию соседней строки (выше, а если удалена первая — ниже); пустая таблица — без фокуса */
  function deleteRow(uid) {
    if (state.readonly) return;
    var key = String(uid);
    var idx = -1;
    state.rows.forEach(function (r, i) { if (String(r.uid) === key) idx = i; });
    if (idx < 0) return;
    edit = null;
    delete state.selected[key];
    state.rows.splice(idx, 1);
    render();
    if (!state.rows.length) {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      return;
    }
    var target = state.rows[Math.max(0, idx - 1)];
    focusCell(target.uid, 'actions');
  }
  function onTableKeyDown(e) {
    if (state.dialogOpen) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.classList && t.classList.contains('mp-cell-input')) return;
    var cell = t.closest('[data-nav-cell]');
    if (!cell) return;
    var key = e.key;
    if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(cell, key === 'ArrowLeft' ? 'left' : key === 'ArrowRight' ? 'right' : key === 'ArrowUp' ? 'up' : 'down');
      return;
    }
    if ((t.matches && t.matches('input[type=checkbox]')) || (t.matches && t.matches('button'))) return;
    var col = cell.getAttribute('data-col');
    if (key === 'Enter') {
      e.preventDefault();
      focusSignificantFrom(cell.getAttribute('data-row'), col, 1);
      return;
    }
    if (EDITABLE[col]) {
      if (key === ' ' || key === 'Spacebar') { e.preventDefault(); return; }
      if (!state.readonly && key.length === 1 && /[0-9.,-]/.test(key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        startEdit(cell, key);
      }
    }
  }
  function onTableClick(e) {
    var del = e.target && e.target.closest ? e.target.closest('[data-row-del]') : null;
    if (del) { e.preventDefault(); deleteRow(del.getAttribute('data-row-del')); }
  }
  /* закреплённая справа колонка действий: тень появляется, пока таблица прокручена не до конца */
  function syncTableSticky() {
    var tbl = document.getElementById('tbl');
    if (!tbl) return;
    var rest = tbl.scrollWidth - tbl.clientWidth - Math.max(0, Math.round(tbl.scrollLeft));
    tbl.classList.toggle('is-xr', rest > 1);
  }

  /* ── состояния экрана ──────────────────────────────────────────────────── */
  function resetToDefaults() {
    edit = null;
    var dialogHost = document.getElementById('deleteDialog');
    if (dialogHost && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(dialogHost, 'state');
    state.rows = baseRows();
    state.selected = {};
    lastCheckedUid = null;
    state.readonly = false;
    state.tab = 'products';
    state.dialogOpen = false;
    state.query = '';
    detailsValues = detailsBaseValues();
    if (searchUi) searchUi.reset();
    rowSeq = 6;
    dialogOpener = null;
    hideSnack();
  }
  function applyState(id, fromStory) {
    if (!fromStory) stopStory();
    screenState = id;
    resetToDefaults();
    if (STORY[id] || id === 'story') { startStory(STORY[id] ? id : STORY_DEFAULT); return; }
    if (id === 'checked' || id === 'confirm') selectUids([1, 2, 3]);
    else if (id === 'allchecked') selectUids([1, 2, 3, 4, 5, 6]);
    else if (id === 'afterdelete') {
      state.rows = state.rows.filter(function (r) { return r.uid > 3; });
    } else if (id === 'empty') {
      state.rows = [];
    } else if (id === 'readonly') {
      state.readonly = true;
    }
    render();
    if (id === 'confirm') openDialog();
    else if (id === 'afterdelete') showSnack('Удалено 3 позиции', true);
    syncPanelTop();
  }

  /* ── экран story «Прогон сценариев» ────────────────────────────────────────
     Строка шагов — между шапкой ревью (.dsr-bar) и макетом (.dsr-chrome + #panel), вне макета:
     без фона и рамки; пункт — точка, номер, подпись. Клик по пункту проходит шаги 1…N и встаёт
     на паузу; ▶ в .dsr-bar запускает автопрогон по кругу, ■ — пауза, ↻ — заново. */
  var story = { on: false, i: 0, timer: null, paused: true, id: 'story-delete' };
  /* Экраны story по ролям — три сценария Бухгалтера сети (PB-8594) по спеке:
     1) исключить отдельные продукты из поставки, 2) отмена удаления, 3) удалить лишнюю позицию, найденную поиском. */
  var STORY = {
    'story-delete': {
      role: 'Бухгалтер', title: 'Исключить отдельные продукты из поставки',
      goal: 'отметить непоступившие позиции и удалить их одной кнопкой',
      steps: [
        { ms: 2400, cue: 'Карточка накладной: 6 позиций',
          run: function () { storyReset(); } },
        { ms: 2800, cue: 'Отмечены 3 непоступившие позиции — «Выбрано: 3»',
          run: function () { storySelectThree(); } },
        { ms: 2600, cue: '«Удалить» — окно «Удалить позиции?»',
          run: function () { storyClick('#btnDelete'); } },
        { ms: 3200, cue: '«Удалить» — 3 позиции удалены, итоги пересчитаны, «Удалено 3 позиции»',
          run: function () { storyClick('#btnDlgConfirm'); } }
      ]
    },
    'story-cancel': {
      role: 'Бухгалтер', title: 'Отмена удаления',
      goal: 'закрыть окно «Удалить позиции?» — ничего не удалено, отметки сохранены',
      steps: [
        { ms: 2200, cue: 'Карточка накладной: 6 позиций',
          run: function () { storyReset(); } },
        { ms: 2400, cue: 'Отмечены 3 позиции — «Выбрано: 3»',
          run: function () { storySelectThree(); } },
        { ms: 2400, cue: '«Удалить» — окно «Удалить позиции?»',
          run: function () { storyClick('#btnDelete'); } },
        { ms: 3000, cue: '«Отмена» — окно закрыто, ничего не удалено, отметки сохранены',
          run: function () { storyClick('#btnDlgCancel'); } }
      ]
    },
    'story-search': {
      role: 'Бухгалтер', title: 'Удалить лишнюю позицию, найденную поиском',
      goal: 'найти позицию поиском, удалить её и вернуться к полной таблице',
      steps: [
        { ms: 2200, cue: 'Карточка накладной: 6 позиций',
          run: function () { storyReset(); } },
        { ms: 2600, cue: 'Поиск «Молоко» — в таблице одна строка',
          run: function () { storySearch('Молоко'); } },
        { ms: 2600, cue: 'Строка отмечена — «Выбрано: 1», поиск открыт',
          run: function () { storySelectHit('Молоко'); } },
        { ms: 2400, cue: '«Удалить» — окно «Удалить позиции?»',
          run: function () { storyClick('#btnDelete'); } },
        { ms: 3000, cue: '«Удалить» — строка удалена, «По запросу ничего не найдено», итоги скрыты',
          run: function () { storyClick('#btnDlgConfirm'); } },
        { ms: 2800, cue: '«Очистить» в поиске — оставшиеся 5 строк, итоги пересчитаны',
          run: function () { storySearch(''); } }
      ]
    }
  };
  var STORY_DEFAULT = 'story-delete';
  function storyById(id) { return STORY[id] || STORY[STORY_DEFAULT]; }
  function storySteps() { return storyById(story.id).steps; }
  function storyClick(sel) { var e = document.querySelector(sel); if (e) e.click(); }
  function storyReset() { applyState('default', true); }
  function storySelectThree() {
    state.selected = {};
    lastCheckedUid = null;
    state.rows.forEach(function (r) { if (r.uid <= 3) state.selected[String(r.uid)] = true; });
    render();
  }
  function storySearch(v) {
    var host = document.getElementById('docHeader');
    var field = document.getElementById('docSearch');
    if (!host || !field) return;
    if (field.hidden) { var b = host.querySelector('.hc__search'); if (b) b.click(); }
    var input = field.querySelector('.hc-search__input');
    if (input) input.value = v;
    try { host.dispatchEvent(new CustomEvent('header-content-search', { detail: { value: v } })); } catch (e) {}
  }
  function storySelectHit(name) {
    state.selected = {};
    lastCheckedUid = null;
    state.rows.forEach(function (r) { if (String(r.name || '').toLowerCase().indexOf(String(name).toLowerCase()) >= 0) state.selected[String(r.uid)] = true; });
    render();
  }
  function storyRailBar() { return document.querySelector('.mp-railbar'); }
  function storyRail() { return document.querySelector('.mp-rail'); }

  function railStep(dir) {
    var rail = storyRail();
    if (!rail) return;
    var d = Math.max(160, Math.round(rail.clientWidth * 0.6));
    if (rail.scrollBy) rail.scrollBy({ left: dir * d, behavior: 'smooth' });
    else rail.scrollLeft += dir * d;
  }
  function syncRailNav() {
    var rail = storyRail();
    var wrap = storyRailBar();
    if (!rail || !wrap) return;
    var prev = wrap.querySelector('.mp-railnav--prev');
    var next = wrap.querySelector('.mp-railnav--next');
    var more = rail.scrollWidth > rail.clientWidth + 1;
    if (prev) prev.disabled = !more || rail.scrollLeft <= 1;
    if (next) next.disabled = !more || rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
  }
  function ensureStoryUi() {
    var wrap = storyRailBar();
    var rail = storyRail();
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'mp-railbar';
      function navBtn(dir, icon, title) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text mp-railnav mp-railnav--' + (dir < 0 ? 'prev' : 'next');
        b.title = title;
        b.setAttribute('aria-label', title);
        b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">' + icon + '</span></span></span>';
        b.addEventListener('click', function () { railStep(dir); });
        return b;
      }
      wrap.appendChild(navBtn(-1, 'keyboard_arrow_left', 'Предыдущие этапы'));
      rail = document.createElement('div');
      rail.className = 'mp-rail';
      rail.setAttribute('role', 'group');
      rail.setAttribute('aria-label', 'Сценарии экрана');
      rail.addEventListener('click', function (e) {
        var it = e.target.closest('[data-story-step]');
        if (it) seekStory(+it.getAttribute('data-story-step'));
      });
      rail.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && rail.scrollWidth > rail.clientWidth) {
          e.preventDefault();
          rail.scrollLeft += e.deltaY;
        }
      }, { passive: false });
      rail.addEventListener('scroll', syncRailNav);
      wrap.appendChild(rail);
      wrap.appendChild(navBtn(1, 'keyboard_arrow_right', 'Следующие этапы'));
    } else if (!rail) {
      rail = wrap.querySelector('.mp-rail');
    }
    var bar = document.querySelector('.dsr-bar');
    var chrome = document.querySelector('.dsr-chrome');
    var panel = document.getElementById('panel') || document.querySelector('.panel');
    var host = chrome || panel;
    if (host && host.parentNode) {
      if (!(wrap.parentNode === host.parentNode && wrap.nextElementSibling === host)) {
        host.parentNode.insertBefore(wrap, host);
      }
    } else if (bar && bar.parentNode) {
      if (!(wrap.parentNode === bar.parentNode && wrap.previousElementSibling === bar)) {
        bar.parentNode.insertBefore(wrap, bar.nextSibling);
      }
    } else if (wrap.parentNode !== document.body) {
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    var railHtml = [];
    storySteps().forEach(function (s, i) {
      var on = i === story.i;
      var cls = 'mp-rail__item' + (i < story.i ? ' is-done' : '') + (on ? ' is-on' : '');
      railHtml.push('<button type="button" class="' + cls + '" data-story-step="' + i + '"' + (on ? ' aria-current="step"' : '') + '>' +
        '<span class="mp-rail__dot" aria-hidden="true"></span>' +
        '<span class="mp-rail__num">' + (i + 1) + '</span>' +
        '<span>' + s.cue + '</span></button>');
    });
    rail.innerHTML = railHtml.join('');
    syncRailNav();
    syncPanelTop();
  }
  function railToActive() {
    var rail = storyRail();
    if (!rail) return;
    var on = rail.querySelector('.is-on');
    if (!on) { syncRailNav(); return; }
    var maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    if (maxScroll <= 0) { syncRailNav(); return; }
    var left = on.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
    var target = Math.max(0, Math.min(maxScroll, Math.round(left + on.offsetWidth / 2 - rail.clientWidth / 2)));
    if (rail.scrollTo) rail.scrollTo({ left: target, behavior: 'smooth' });
    else rail.scrollLeft = target;
    syncRailNav();
  }
  function ensureStoryControls() {
    var bar = document.querySelector('.dsr-bar');
    if (!bar) return;
    var box = bar.querySelector('.mp-showbar');
    if (!box) {
      box = document.createElement('span');
      box.className = 'ds-btn-icon-group mp-showbar';
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-show]');
        if (b) storyControl(b.getAttribute('data-show'));
      });
      bar.appendChild(box);
    }
    box.className = 'ds-btn-icon-group mp-showbar';
    box.innerHTML = '';
    function mk(action, icon, title) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text';
      b.setAttribute('data-show', action);
      b.setAttribute('title', title);
      b.setAttribute('aria-label', title);
      b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">' + icon + '</span></span></span>';
      return b;
    }
    box.appendChild(mk('toggle', story.paused ? 'play_arrow' : 'pause', story.paused ? 'Продолжить' : 'Пауза'));
    box.appendChild(mk('stop', 'stop', 'Остановить'));
    box.appendChild(mk('restart', 'replay', 'Заново'));
  }
  function renderStoryUi() {
    ensureStoryUi();
    ensureStoryControls();
    railToActive();
  }
  function runStoryStep(i, instant) {
    story.i = i;
    var s = storySteps()[i];
    if (!s) return;
    try { if (s.run) s.run(!!instant); } catch (err) {}
    renderStoryUi();
  }
  function seekStory(i) {
    if (!story.on) return;
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.paused = true;
    var steps = storySteps();
    for (var k = 0; k <= i; k++) {
      try { if (steps[k] && steps[k].run) steps[k].run(true); } catch (err) {}
    }
    story.i = i;
    renderStoryUi();
  }
  function nextStory() {
    story.timer = null;
    if (!story.on || story.paused) return;
    var steps = storySteps();
    var next = (story.i + 1) % steps.length;
    runStoryStep(next, false);
    story.timer = setTimeout(nextStory, steps[next].ms || 3000);
  }
  function storyControl(action) {
    if (!story.on) return;
    if (action === 'toggle') {
      story.paused = !story.paused;
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
      if (!story.paused) story.timer = setTimeout(nextStory, 700);
    } else if (action === 'stop') {
      story.paused = true;
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
    } else if (action === 'restart') {
      if (story.timer) clearTimeout(story.timer);
      story.timer = null;
      story.paused = true;
      runStoryStep(0, true);
    }
    ensureStoryControls();
  }
  function startStory(id) {
    stopStory();
    story.on = true;
    story.id = STORY[id] ? id : STORY_DEFAULT;
    story.paused = true;
    story.i = 0;
    document.body.classList.add('mp-story');
    ensureStoryUi();
    runStoryStep(0, true);
    [0, 120, 300, 700, 1200, 2000].forEach(function (t) {
      setTimeout(function () { if (story.on) renderStoryUi(); }, t);
    });
  }
  function stopStory() {
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.on = false;
    story.paused = true;
    document.body.classList.remove('mp-story');
    var w = storyRailBar();
    var p = storyRail();
    var r = w || p;
    if (r && r.parentNode) { r.parentNode.removeChild(r); syncPanelTop(); }
    var b = document.querySelector('.dsr-bar .mp-showbar');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }
  function storyPauseOnUser(e) {
    if (e && e.isTrusted === false) return;
    if (!story.on || story.paused) return;
    story.paused = true;
    if (story.timer) { clearTimeout(story.timer); story.timer = null; }
    ensureStoryControls();
  }

  /* ── каркас страницы: границы кадра и панели (для оверлея и высоты кадра) ── */
  function syncPanelTop() {
    var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
    if (!hostPanel) return;
    var rect = hostPanel.getBoundingClientRect();
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var top = Math.max(0, Math.round(rect.top + scrollY));
    var panelLeft = Math.max(0, Math.round(rect.left));
    var panelRight = Math.max(0, Math.round(window.innerWidth - rect.right));
    var panelBottom = 24;
    var visW = Math.max(0, Math.round(Math.min(window.innerWidth, rect.right) - Math.max(0, rect.left)));
    var visH = Math.max(0, Math.round(window.innerHeight - top - panelBottom));
    document.documentElement.style.setProperty('--app-rp-top', top + 'px');
    document.documentElement.style.setProperty('--app-panel-top', top + 'px');
    document.documentElement.style.setProperty('--app-panel-left', panelLeft + 'px');
    document.documentElement.style.setProperty('--app-panel-right', panelRight + 'px');
    document.documentElement.style.setProperty('--app-panel-bottom', panelBottom + 'px');
    document.documentElement.style.setProperty('--app-panel-w', visW + 'px');
    document.documentElement.style.setProperty('--app-panel-h', visH + 'px');
  /* подвал с итогами (molecules.documents.totals) — fixed по границам кадра: слева — правый край
     левого меню (левая граница .frame), справа — до правого края кадра (как в журнале documents.html) */
  var frameEl0 = hostPanel.querySelector('.frame');
  var frameLeft = frameEl0 ? Math.max(0, Math.round(frameEl0.getBoundingClientRect().left)) : panelLeft;
  document.documentElement.style.setProperty('--app-pf-left', frameLeft + 'px');
  document.documentElement.style.setProperty('--app-pf-right', panelRight + 'px');
    hostPanel.style.setProperty('height', Math.max(0, Math.round(window.innerHeight - top - 24)) + 'px', 'important');
    observeLayoutEl(panelEl());
    observeLayoutEl(hostPanel.querySelector('.frame'));
    observeLayoutEl(document.querySelector('.dsr-bar'));
    observeLayoutEl(document.querySelector('.dsr-chrome'));
    observeLayoutEl(document.querySelector('.mp-railbar'));
    syncTableSticky();
  }
  function panelEl() { return document.getElementById('panel') || document.querySelector('.panel'); }
  var layoutObserver = null;
  var layoutObserved = [];
  function observeLayoutEl(node) {
    if (!node || typeof ResizeObserver === 'undefined') return;
    if (!layoutObserver) layoutObserver = new ResizeObserver(function () { syncPanelTop(); });
    if (layoutObserved.indexOf(node) >= 0) return;
    layoutObserved.push(node);
    layoutObserver.observe(node);
  }

  /* ── события ───────────────────────────────────────────────────────────── */
  var tbodyEl = document.getElementById('tbody');
  if (tbodyEl) {
    tbodyEl.addEventListener('keydown', onTableKeyDown);
    tbodyEl.addEventListener('click', onTableClick);
    /* Shift-клик по чекбоксу строки — диапазон от последней отмеченной строки до нажатой (как в массовом
       проведении). Перехват в capture-фазе гасит обычный toggle одиночного чекбокса. */
    tbodyEl.addEventListener('click', function (e) {
      if (!e.shiftKey || state.readonly) return;
      var lab = e.target && e.target.closest ? e.target.closest('.c-check .ds-checkbox') : null;
      if (!lab || !tbodyEl.contains(lab)) return;
      var inp = lab.querySelector('input[data-check-id]');
      if (!inp || inp.disabled) return;
      e.preventDefault();
      e.stopPropagation();
      var id = inp.getAttribute('data-check-id');
      flushEdit();
      if (selectRangeByUids(lastCheckedUid, id)) {
        lastCheckedUid = id;
        render();
        var again = document.querySelector('#tbody input[data-check-id="' + id + '"]');
        if (again) again.focus({ preventScroll: true });
      }
    }, true);
  }
  var tblEl = document.getElementById('tbl');
  if (tblEl) tblEl.addEventListener('scroll', syncTableSticky);

  /* ресайз столбцов — паттерн журнала documents.html: зона захвата .th-resizer + синяя линия */
  document.addEventListener('pointerdown', function (e) {
    var rz = e.target.closest ? e.target.closest('#tbl .th-resizer') : null;
    if (rz) startPatResize(e, rz);
  });
  document.addEventListener('pointerover', function (e) {
    if (patResize) return;
    var rz = e.target.closest ? e.target.closest('#tbl .th-resizer') : null;
    if (rz) resizeLine(rz.closest('.ds-table-header-cell'));
  });
  document.addEventListener('pointerout', function (e) {
    if (patResize) return;
    var rz = e.target.closest ? e.target.closest('#tbl .th-resizer') : null;
    if (rz) hideResizeLine();
  });
  /* меню «Столбцы» — molecules.base.menu: порядок и видимость колонок табличной части */
  var colsHost = document.getElementById('colsMenu');
  if (colsHost) {
    colsHost.addEventListener('menu-apply', function (e) {
      var d = e.detail || {};
      var values = d.value || [];
      var keys = (d.order && d.order.length) ? d.order.filter(function (k) { return values.indexOf(k) !== -1; }) : values.slice();
      if (!keys.length) return;
      flushEdit();
      PAT.order = keys;
      PAT.visible = {};
      COLS.forEach(function (c) { PAT.visible[c.key] = keys.indexOf(c.key) !== -1; });
      render();
    });
  }

  /* перетаскивание колонок за шапку: порядок — тот же, что у меню «Столбцы» (PAT.order) */
  if (window.DSPatterns && window.DSPatterns.colDrag) {
    window.DSPatterns.colDrag.register('tbl', {
      move: function (key, targetKey, before) {
        var keys = (PAT.order && PAT.order.length) ? PAT.order.slice() : COLS.map(function (c) { return c.key; });
        var from = keys.indexOf(key), ti = keys.indexOf(targetKey);
        if (from < 0 || ti < 0) return;
        keys.splice(from, 1);
        ti = keys.indexOf(targetKey);
        keys.splice(before ? ti : ti + 1, 0, key);
        flushEdit();
        PAT.order = keys;
        render();
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.frame')) storyPauseOnUser(e);
  });
  /* DS Hint у недоступного чекбокса: показываем по наведению, прячем при уходе/прокрутке/ресайзе/Esc */
  document.addEventListener('mouseover', function (e) {
    if (Date.now() - hintScrollAt < 250) return;
    var lab = e.target && e.target.closest ? e.target.closest('.c-check .ds-checkbox--disabled') : null;
    if (lab) { showCheckHint(lab); return; }
    hideCheckHint();
  });
  document.addEventListener('mouseout', function (e) {
    var lab = e.target && e.target.closest ? e.target.closest('.c-check .ds-checkbox--disabled') : null;
    if (!lab) return;
    if (e.relatedTarget && lab.contains(e.relatedTarget)) return;
    hideCheckHint();
  });
  window.addEventListener('scroll', function () { hintScrollAt = Date.now(); hideCheckHint(); }, true);
  window.addEventListener('resize', hideCheckHint);
  document.addEventListener('keydown', function (e) {
    /* Esc и ловушка фокуса внутри открытого диалога — у molecules.documents.alert-dialog */
    if (state.dialogOpen) return;
    if (e.key === 'Escape') hideCheckHint();
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target && e.target.classList && e.target.classList.contains('mp-rail__item')) {
      var railItems = [].slice.call(document.querySelectorAll('.mp-rail__item'));
      var ri = railItems.indexOf(e.target);
      var rnext = railItems[ri + (e.key === 'ArrowRight' ? 1 : -1)];
      if (rnext) { e.preventDefault(); rnext.focus(); }
    }
  });

  var booted = false;
  function bindBlocks() {
    var headerHost = document.getElementById('docHeader');
    if (headerHost) {
      headerHost.addEventListener('documents-header-action', function (e) {
        var a = e.detail && e.detail.action;
        /* стрелка назад — внутри этого же прототипа: экран 1 «Карточка ПН — 6 позиций»
           (исходное состояние, без выбора и поиска); на другие файлы не уводим */
        if (a === 'back') {
          if (window.DSReview && typeof window.DSReview.setState === 'function') window.DSReview.setState('default');
          else applyState('default');
        }
      });
    }
    initSearch();
    var tabsHost = document.getElementById('docTabs');
    if (tabsHost) tabsHost.addEventListener('documents-tabs-change', function (e) {
      switchTab(e.detail && e.detail.id);
    });
    var barHost = document.getElementById('tblBar');
    if (barHost) {
      barHost.addEventListener('documents-toolbar-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'add-product') addRow();
        else if (a === 'delete') openDialog(document.getElementById('btnDelete'));
      });
      barHost.addEventListener('documents-toolbar-clear-selection', function () {
        if (state.readonly) return;
        state.selected = {};
        lastCheckedUid = null;
        render();
        var ca = document.getElementById('checkAll');
        if (ca && !ca.disabled) ca.focus();
      });
    }
    var dialogHost = document.getElementById('deleteDialog');
    if (dialogHost) {
      dialogHost.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'delete') confirmDelete();
        else if (a === 'cancel') closeDialog();
      });
      dialogHost.addEventListener('documents-dialog-close', function () {
        if (state.dialogOpen) { state.dialogOpen = false; dialogOpener = null; }
      });
    }
    /* «Детали»: правки полей черновика сохраняются между перерисовками (смена вкладки, выбор строк) */
    var detailsHost = document.getElementById('docDetails');
    if (detailsHost) {
      detailsHost.addEventListener('documents-requisites-change', function (e) {
        var v = e.detail && e.detail.values;
        if (v && typeof v === 'object') detailsValues = v;
      });
    }
  }
  function boot() {
    if (booted) return;
    booted = true;
    applyHeader();
    applyTabs();
    applyDialog();
    bindBlocks();
    /* без ?state=… — экран 1 «Карточка накладной: 6 позиций» (state=default) */
    var initial = (location.search.match(/[?&]state=([a-z0-9-]+)/) || [])[1] || window.__mpDefaultState || 'default';
    applyState(initial);
    syncPanelTop();
    [0, 120, 400, 1000].forEach(function (t) { setTimeout(syncPanelTop, t); });
    window.addEventListener('resize', syncPanelTop);
    window.addEventListener('load', syncPanelTop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncPanelTop);
  }
  /* панель ревью: смена экрана не перезагружает страницу — состояние применяем по событию */
  document.addEventListener('dsreview:state', function (e) {
    if (!booted) return;
    applyState((e.detail && e.detail.id) || 'default');
    syncPanelTop();
  });

  document.addEventListener('dsblocks:ready', boot);
  var bootPoll = setInterval(function () {
    var loaded = window.DSConnect && window.DSConnect.blocks && window.DSConnect.blocks.length > 0;
    var done = loaded && window.DocumentsRequisites && document.getElementById('docHeader') && document.getElementById('docHeader').hasAttribute('data-hc-rendered') &&
      document.getElementById('tblBar') && document.getElementById('tblBar').hasAttribute('data-tt-rendered');
    if (done) { clearInterval(bootPoll); boot(); }
  }, 40);
  setTimeout(function () { clearInterval(bootPoll); boot(); }, 4000);
})();
