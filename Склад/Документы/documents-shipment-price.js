/* Документы · Расходная накладная: отгрузка — поведение прототипа (PB-8433 · PB-8434 · PB-8747).
   Группа «Расходная накладная: отгрузка» = один прототип: отгрузка по себестоимости, по прейскуранту,
   по последнему приходу — из списка документов и из карточки расходной накладной.
   Состояния: ?state=list|menu|confirm|confirm-price|confirm-last|after|card|card-price|card-last|readonly|norights|story|story-viewer|whats-done
   ТЗ: Docs-App/Документы/tz/TZ-documents-shipment-price.md */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };

  /* ── данные ─────────────────────────────────────────────────────────────── */

  /* Журнал «Документы»: 26 документов демо-базы + РН № 510061 (черновик).
     Черновики РН (№ 510061, № 510057) — доступные для отгрузки; проведённая РН № 510044 — пример
     недоступной строки и карточки «только чтение». */
  var LIST_ACTIVE = [
    { t: 'Расходная накладная', n: '510061', sup: 'Основной', rec: 'Точка «Пушкина»', d: '15.12.2026 10:20', conc: 'Без концепции', s: 2297, st: 'draft', edo: 0 },
    { t: 'Расходная накладная', n: '510057', sup: 'Основной', rec: 'Точка «Арбат»', d: '14.12.2026 09:00', conc: 'Без концепции', s: 4244, st: 'draft', edo: 0 },
    { t: 'Приходная накладная', n: '510108', sup: 'ООО «Пряники»', rec: 'Основной', d: '14.12.2026 10:00', conc: 'Пицца', s: 6642, st: 'posted', edo: 1 },
    { t: 'Инвентаризация', n: '510056', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '10.11.2026 23:59', conc: 'Без концепции', s: 137921.96, st: 'posted', edo: 0 },
    { t: 'Приходная накладная', n: '510291', sup: 'Магнит', rec: 'Склад Авроры_211', d: '25.09.2026 14:46', conc: 'Без концепции', s: 450, st: 'posted', edo: 0 },
    { t: 'Акт реализации', n: '510107', sup: 'Склад Авроры_211', rec: '—', d: '08.09.2026 23:00', conc: 'Без концепции', s: 908, st: 'posted', edo: 0 },
    { t: 'Инвентаризация', n: '510055', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '12.08.2026 23:59', conc: 'Без концепции', s: 0, st: 'draft', edo: 0 },
    { t: 'Возврат от покупателя', n: '510017', sup: '—', rec: 'Склад Авроры_211', d: '28.07.2026 13:17', conc: 'Без концепции', s: 240, st: 'posted', edo: 0 },
    { t: 'Акт списания', n: '510113', sup: 'Склад кухни', rec: '—', d: '06.07.2026 23:00', conc: 'Без концепции', s: 0, st: 'draft', edo: 1 },
    { t: 'Приходная накладная', n: '510287', sup: 'ИП Агеев Денис Александрович', rec: 'Склад Авроры_211', d: '06.07.2026 09:57', conc: 'Без концепции', s: 0, st: 'draft', edo: 0 },
    { t: 'Акт списания', n: '510112', sup: 'Склад Авроры_211', rec: '—', d: '26.06.2026 23:00', conc: 'Без концепции', s: 2078.89, st: 'posted', edo: 0 },
    { t: 'Акт реализации', n: '510081', sup: 'Склад Авроры_211', rec: '—', d: '26.05.2026 23:00', conc: 'Без концепции', s: 3325, st: 'draft', edo: 1 },
    { t: 'Акт приема услуг', n: '510030', sup: '—', rec: '—', d: '22.05.2026 09:00', conc: 'Без концепции', s: 0.55, st: 'posted', edo: 0 },
    { t: 'Приходная накладная', n: '510271', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '20.05.2026 09:39', conc: 'Без концепции', s: 122, st: 'draft', edo: 0 },
    { t: 'Акт разбора', n: '510005', sup: 'Бар', rec: 'Бар', d: '08.05.2026 23:59', conc: 'Без концепции', s: 122, st: 'posted', edo: 0 },
    { t: 'Внутреннее перемещение', n: '510013', sup: 'Бар', rec: 'Новый склад Мишаня', d: '08.05.2026 14:40', conc: 'Без концепции', s: 15006, st: 'posted', edo: 0 },
    { t: 'Возврат поставщику', n: '510010', sup: 'Бар', rec: 'манты', d: '08.05.2026 14:14', conc: 'Закупщик БИКО', s: 144, st: 'posted', edo: 0 },
    { t: 'Приходная накладная', n: '510265', sup: 'Магнит', rec: 'Бар', d: '08.05.2026 14:02', conc: 'Закупщик БИКО', s: 1230, st: 'draft', edo: 0 },
    { t: 'Акт приготовления', n: '510007', sup: 'Бар', rec: 'Новый склад Мишаня', d: '08.05.2026 11:00', conc: 'Без концепции', s: 122, st: 'posted', edo: 0 },
    { t: 'Приходная накладная', n: '510259', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '04.05.2026 11:01', conc: 'Без концепции', s: 1252, st: 'draft', edo: 0 },
    { t: 'Расходная накладная', n: '510044', sup: 'Склад Авроры_211', rec: 'Demka-revolution-2: Революционная_133', d: '04.05.2026 09:42', conc: 'Без концепции', s: 651, st: 'posted', edo: 0 },
    { t: 'Акт переработки', n: '510023', sup: 'Склад кухни', rec: 'Склад кухни', d: '22.04.2026 08:00', conc: 'Без концепции', s: 95, st: 'posted', edo: 0 },
    { t: 'Приходная накладная', n: '510206', sup: 'Еда Века, ООО', rec: 'Новый склад Мишаня', d: '08.04.2026 08:00', conc: 'Без концепции', s: 950, st: 'draft', edo: 0 },
    { t: 'Приходная накладная', n: '510154', sup: 'Магнит', rec: 'Склад Авроры_211', d: '16.03.2026 14:16', conc: 'Без концепции', s: 500, st: 'draft', edo: 0 },
    { t: 'Акт оказания услуг', n: '510004', sup: '—', rec: 'Mikki', d: '02.03.2026 23:00', conc: 'Без концепции', s: 0, st: 'posted', edo: 0 },
    { t: 'Возврат поставщику', n: '510004', sup: 'Склад Авроры_211', rec: 'Test test 1', d: '20.02.2026 17:44', conc: 'Без концепции', s: 2, st: 'draft', edo: 0 },
    { t: 'Приходная накладная', n: '510090', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '09.02.2026 09:00', conc: 'Без концепции', s: 5000, st: 'draft', edo: 0 }
  ];

  var LIST_DELETED = [
    { t: 'Приходная накладная', n: '510301', sup: 'Магнит', rec: 'Склад Авроры_211', d: '15.12.2026 10:20', conc: 'Без концепции', s: 1840, st: 'posted', edo: 0 },
    { t: 'Акт списания', n: '510302', sup: 'Склад кухни', rec: '—', d: '10.12.2026 18:05', conc: 'Без концепции', s: 0, st: 'posted', edo: 0 }
  ];

  var LIST_COLS = [
    { key: 'num', title: 'Номер', cls: 'c-lnum', link: true },
    { key: 'type', title: 'Тип документа', cls: 'c-ltype' },
    { key: 'date', title: 'Дата', cls: 'c-ldate' },
    { key: 'sup', title: 'Поставщик', cls: 'c-lsup' },
    { key: 'rec', title: 'Получатель', cls: 'c-lrec' },
    { key: 'sum', title: 'Сумма', cls: 'c-lsum', num: true },
    { key: 'conc', title: 'Концепция', cls: 'c-lconc' },
    { key: 'edo', title: 'ЭДО', cls: 'c-ledo', sortable: false }
  ];

  var LIST_STATUS = [{ value: 'draft', label: 'Черновик' }, { value: 'posted', label: 'Проведён' }];
  var listFilter = { type: [], status: [], sup: [], rec: [] };

  var CREATE_TYPES = ['Приходная накладная', 'Расходная накладная', 'Возврат поставщику',
    'Возврат от покупателя', 'Внутреннее перемещение', 'Акт списания', 'Акт реализации',
    'Акт переработки', 'Акт приготовления', 'Акт разбора', 'Акт приема услуг', 'Акт оказания услуг',
    'Инвентаризация'];

  var PRODUCT_COLS = [
    { key: 'name', title: 'Название', cls: 'c-gname' },
    { key: 'code', title: 'Код', cls: 'c-gcode' },
    { key: 'qty', title: 'Кол-во', cls: 'c-gqty', num: true },
    { key: 'unit', title: 'Ед.', cls: 'c-gunit' },
    { key: 'price', title: 'Цена', cls: 'c-gprice', num: true },
    { key: 'sum', title: 'Сумма', cls: 'c-gsum', num: true }
  ];

  var TABS = [
    { id: 'details', elId: 'tabDetails', label: 'Детали', pane: 'paneDetails' },
    { id: 'products', elId: 'tabProducts', label: 'Продукты', pane: 'paneProducts' },
    { id: 'edo', elId: 'tabEdo', label: 'ЭДО', pane: 'paneEdo' },
    { id: 'marking', elId: 'tabMarking', label: 'Маркировка', pane: 'paneMarking' }
  ];

  /* Карточки РН: 510057 (черновик, 3 позиции), 510061 (черновик, 3 позиции) и 510044 (проведён, 2 позиции).
     price — цена из прейскуранта (совпадает с текущей ценой строки), cost — себестоимость на дату
     документа, last — цена из последнего прихода товара. Числа демо: складываются до копейки. */
  var CARD_DOCS = {
    '510057': {
      number: '510057', status: 'draft', date: '14.12.2026', supplier: 'Основной', receiver: 'Точка «Арбат»', warehouse: 'Склад Авроры_211',
      items: [
        { name: 'Томаты сладкие 500 г', code: '101', qty: 2, unit: 'шт', price: 149.00, cost: 132.50, last: 151.00 },
        { name: 'Моцарелла 2 кг', code: '205', qty: 1, unit: 'кг', price: 1249.00, cost: 1087.00, last: 1260.00 },
        { name: 'Мука пшеничная 10 кг', code: '310', qty: 3, unit: 'шт', price: 899.00, cost: 812.00, last: 905.00 }
      ]
    },
    '510061': {
      number: '510061', status: 'draft', date: '15.12.2026', supplier: 'Основной', receiver: 'Точка «Пушкина»', warehouse: 'Склад Авроры_211',
      items: [
        { name: 'Томаты сладкие 500 г', code: '101', qty: 1, unit: 'шт', price: 149.00, cost: 132.50, last: 151.00 },
        { name: 'Моцарелла 2 кг', code: '205', qty: 1, unit: 'кг', price: 1249.00, cost: 1087.00, last: 1260.00 },
        { name: 'Мука пшеничная 10 кг', code: '310', qty: 1, unit: 'шт', price: 899.00, cost: 812.00, last: 905.00 }
      ]
    },
    '510044': {
      number: '510044', status: 'posted', date: '04.05.2026', supplier: 'Склад Авроры_211', receiver: 'Точка «Революционная»', warehouse: 'Склад Авроры_211',
      items: [
        { name: 'Томаты сладкие 500 г', code: '101', qty: 1, unit: 'шт', price: 149.00, cost: 132.50, last: 151.00 },
        { name: 'Мука пшеничная 10 кг', code: '310', qty: 1, unit: 'шт', price: 899.00, cost: 812.00, last: 905.00 }
      ]
    }
  };

  Object.keys(CARD_DOCS).forEach(function (k) {
    var d = CARD_DOCS[k];
    d.reqProfile = 'expense-invoice';
    d.reqValues = {
      date: d.date, number: d.number, supplier: d.supplier, warehouse: d.warehouse,
      counterpartyType: 'Внешний поставщик', revenueAccount: 'Торговая выручка', expenseAccount: 'Расход продуктов',
      paymentAccountNumber: '—', concept: 'Без концепции', comment: 'Получатель: ' + d.receiver
    };
    d.edo = { note: 'ЭДО не требуется — внутреннее перемещение между точками сети.' };
    d.marks = { note: 'Маркируемых позиций нет.' };
  });

  var SHIP_ITEMS = [
    { key: 'cost', label: 'Отгрузить по себестоимости', icon: 'calculate' },
    { key: 'price', label: 'Отгрузить по прейскуранту', icon: 'sell' },
    { key: 'last', label: 'Отгрузить по последнему приходу', icon: 'history' }
  ];

  var SHIP_META = {
    cost: { question: 'Отгрузить по себестоимости?', phrase: 'будут пересчитаны по себестоимости на дату документа' },
    price: { question: 'Отгрузить по прейскуранту?', phrase: 'будут подставлены из прейскуранта выбранного ресторана' },
    last: { question: 'Отгрузить по последнему приходу?', phrase: 'будут подставлены из последнего прихода товара' }
  };

  var view = {
    page: 'list', selected: {}, prices: 'base', cardNumber: '510057', tab: 'products',
    rights: true, dialogOpen: false, pendingAction: null, query: '', docQuery: '', shipped: 0,
    listTab: 'active', listSort: { key: 'date', dir: 'desc' },
    listCols: ['num', 'type', 'date', 'sup', 'rec', 'sum', 'conc', 'edo'], colsTarget: 'ltbl'
  };

  /* ── утилиты ────────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function round2(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function fmtMoney(v) {
    return Number(v).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';
  }
  function fmtQty(v) {
    return Number(v).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  }
  function rowKey(d) { return d.n + '|' + d.t; }
  function canCheck(d) { return view.listTab === 'active' && d.t === 'Расходная накладная' && d.st !== 'posted'; }
  function checkDisabledReason(d) {
    if (d.t !== 'Расходная накладная') return 'Отгрузка доступна только для расходных накладных';
    if (d.st === 'posted') return 'Документ проведён — отгрузка доступна только для черновиков';
    return '';
  }
  function norm(v) { return String(v == null ? '' : v).toLowerCase().replace(/ё/g, 'е'); }
  function listDateKey(d) {
    var m = String(d || '').match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
    if (!m) return '';
    return m[3] + m[2] + m[1] + (m[4] || '00') + (m[5] || '00');
  }
  function listSortValue(r, key) {
    if (key === 'date') return listDateKey(r.d);
    if (key === 'sum') return r.s || 0;
    if (key === 'edo') return r.edo ? 1 : 0;
    var v = r[key];
    return (v === undefined || v === null) ? '' : String(v).toLowerCase();
  }
  function visibleRows() {
    var src = view.listTab === 'deleted' ? LIST_DELETED : LIST_ACTIVE;
    var q = norm(view.query).trim();
    var rows = src.filter(function (d) {
      if (!matchesListFilter(d)) return false;
      if (!q) return true;
      return norm([d.n, d.t, d.d, d.sup, d.rec, d.conc, d.s].join(' ')).indexOf(q) !== -1;
    });
    var s = view.listSort;
    return rows.slice().sort(function (a, b) {
      var av = listSortValue(a, s.key), bv = listSortValue(b, s.key);
      if (av === bv) return 0;
      return (av > bv ? 1 : -1) * (s.dir === 'desc' ? -1 : 1);
    });
  }
  function toggleListSort(key) {
    var s = view.listSort;
    view.listSort = (s.key === key) ? { key: key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: key, dir: 'asc' };
    renderList();
  }

  /* ── фильтры журнала (organisms.documents.filter-panel) + чипсы отбора (Chips) ── */
  var LIST_FILTER_KINDS = [
    { kind: 'type', label: 'Тип документа' },
    { kind: 'status', label: 'Статус документа' },
    { kind: 'sup', label: 'Поставщик' },
    { kind: 'rec', label: 'Получатель' }
  ];
  function uniqueOptions(rows, key) {
    var seen = {}, out = [];
    rows.forEach(function (r) {
      var v = r[key];
      if (v === undefined || v === null || v === '' || v === '—' || seen[v]) return;
      seen[v] = 1;
      out.push({ value: v, label: v });
    });
    return out.sort(function (a, b) { return a.label.localeCompare(b.label, 'ru'); });
  }
  function listFilterOptions(kind) {
    if (kind === 'status') return LIST_STATUS.slice();
    if (kind === 'type') return uniqueOptions(LIST_ACTIVE, 't');
    if (kind === 'sup') return uniqueOptions(LIST_ACTIVE, 'sup');
    return uniqueOptions(LIST_ACTIVE, 'rec');
  }
  function anyListFilter() {
    return LIST_FILTER_KINDS.some(function (q) { return listFilter[q.kind].length > 0; });
  }
  function matchesListFilter(r) {
    if (listFilter.type.length && listFilter.type.indexOf(r.t) === -1) return false;
    if (listFilter.status.length && listFilter.status.indexOf(r.st) === -1) return false;
    if (listFilter.sup.length && listFilter.sup.indexOf(r.sup) === -1) return false;
    if (listFilter.rec.length && listFilter.rec.indexOf(r.rec) === -1) return false;
    return true;
  }
  function listFilterValueLabels(kind, list) {
    var opts = listFilterOptions(kind);
    return list.map(function (v) {
      var hit = null;
      opts.forEach(function (o) { if (String(o.value) === String(v)) hit = o; });
      return hit ? hit.label : String(v);
    }).join(', ');
  }
  function filterChip(label, aria, onClear) {
    var chip = el('span', 'ds-chips ds-chips--filled ds-chips--s');
    var box = el('span', 'ds-chips__chip-container');
    box.appendChild(el('span', 'ds-chips__chip-text', label));
    chip.appendChild(box);
    var close = el('span', 'ds-chips__close');
    close.setAttribute('role', 'button');
    close.setAttribute('tabindex', '0');
    close.setAttribute('aria-label', aria);
    var icon = el('span', 'ds-chips__icon');
    var glyph = el('span', 'material-icons', 'close');
    glyph.setAttribute('aria-hidden', 'true');
    icon.appendChild(glyph);
    close.appendChild(icon);
    chip.appendChild(close);
    function act(e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      onClear();
    }
    close.addEventListener('click', act);
    close.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); });
    return chip;
  }
  function updateListChips() {
    var host = document.getElementById('activeFilterChips');
    if (!host) return;
    host.innerHTML = '';
    var any = false;
    LIST_FILTER_KINDS.forEach(function (q) {
      var list = listFilter[q.kind] || [];
      if (!list.length) return;
      var text = q.label + ': ' + listFilterValueLabels(q.kind, list);
      host.appendChild(filterChip(text, 'Снять фильтр «' + q.label + '»', function () {
        listFilter[q.kind] = [];
        view.selected = {};
        renderList();
      }));
      any = true;
    });
    host.hidden = !any;
  }
  function selectedDocs() {
    return LIST_ACTIVE.filter(function (d) { return canCheck(d) && !!view.selected[rowKey(d)]; });
  }
  function selectedCount() { return selectedDocs().length; }
  function currentDoc() { return CARD_DOCS[view.cardNumber] || CARD_DOCS['510057']; }
  function priceFor(it) {
    if (view.prices === 'cost') return it.cost;
    if (view.prices === 'last') return it.last;
    return it.price;
  }

  /* ── DS Hint у недоступного чекбокса (компонент Hint: container + content --single) ── */
  var checkHintEl = null;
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

  /* ── список документов ──────────────────────────────────────────────────── */
  function checkAllCell() {
    var cell = el('div', 'ds-table-header-cell c-check');
    var elig = visibleRows().filter(canCheck);
    var sel = selectedCount();
    var all = elig.length > 0 && sel === elig.length;
    var lab = el('label', 'ds-checkbox' + (!elig.length ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.id = 'checkAll';
    inp.disabled = !elig.length;
    inp.checked = all;
    inp.indeterminate = sel > 0 && sel < elig.length;
    inp.setAttribute('aria-label', 'Отметить все черновики расходных накладных');
    var tip = !elig.length ? 'Нет черновиков расходных накладных'
      : (all ? 'Снять отметку со всех черновиков' : 'Отметить все черновики расходных накладных');
    if (!elig.length) lab.setAttribute('data-hint', tip); else lab.setAttribute('title', tip);
    inp.addEventListener('change', function () {
      var on = inp.checked;
      visibleRows().forEach(function (d) {
        if (!canCheck(d)) return;
        if (on) view.selected[rowKey(d)] = true; else delete view.selected[rowKey(d)];
      });
      renderList();
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    cell.appendChild(lab);
    return cell;
  }

  function checkCell(d, can, isSel) {
    var td = el('div', 'ds-table-content-cell c-check');
    var lab = el('label', 'ds-checkbox' + (!can ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.setAttribute('data-check-row', rowKey(d));
    inp.setAttribute('aria-label', 'Выбрать документ № ' + d.n);
    inp.disabled = !can;
    inp.checked = isSel;
    var tip = can ? (isSel ? 'Снять отметку' : 'Отметить для отгрузки') : checkDisabledReason(d);
    if (!can) lab.setAttribute('data-hint', tip); else lab.setAttribute('title', tip);
    inp.title = tip;
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    td.appendChild(lab);
    return td;
  }

  /* ── таблица списка: сортировка, «Столбцы», ресайз — паттерны журнала «Документы» ── */
  function sortHeaderCell(col, sortState, onToggle) {
    var sortable = col.sortable !== false;
    var active = sortable && sortState.key === col.key;
    var th = el('div', 'ds-table-header-cell ' + (sortable ? 'th-sort ' : '') + col.cls + (col.num ? ' is-num' : ''));
    th.setAttribute('data-col', col.key);
    if (sortable) {
      th.setAttribute('role', 'button');
      th.setAttribute('tabindex', '0');
      th.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
      if (active) th.setAttribute('aria-sort', sortState.dir === 'asc' ? 'ascending' : 'descending');
    }
    var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
    var ui = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
    var right = el('span', 'ds-text-ui__element-right');
    if (sortable) {
      var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (active ? ' is-on' : ''));
      var glyph = el('span', 'material-icons', active && sortState.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
      glyph.setAttribute('aria-hidden', 'true');
      ico.appendChild(glyph);
      right.appendChild(ico);
    }
    ui.appendChild(content);
    ui.appendChild(right);
    ec.appendChild(ui);
    th.appendChild(ec);
    if (sortable) {
      th.addEventListener('click', function () { onToggle(col.key); });
      th.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(col.key); }
      });
    }
    return th;
  }
  function listStatus(d) {
    return d.st === 'draft'
      ? { label: 'Черновик', cls: 'ds-status ds-status--text ds-status--warning' }
      : { label: 'Проведён', cls: 'ds-status ds-status--text ds-status--positive' };
  }
  function listCell(r, col) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') +
      (col.link ? ' ds-table-content-cell--link' : ''));
    td.setAttribute('data-col', col.key);
    var box = el('div', 'ds-table-content-cell__element');
    if (col.key === 'num') {
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      var link = el('span', 'ds-text-ui__list-item mp-num-link', String(r.n));
      link.setAttribute('role', 'link');
      link.setAttribute('tabindex', '0');
      link.setAttribute('aria-label', 'Открыть документ № ' + r.n);
      link.setAttribute('title', 'Открыть документ № ' + r.n);
      if (CARD_DOCS[r.n]) link.setAttribute('data-open-doc', r.n);
      content.appendChild(link);
      ui.appendChild(content);
      box.appendChild(ui);
    } else if (col.key === 'type') {
      var st = listStatus(r);
      var tui = el('div', 'ds-text-ui');
      var tcontent = el('div', 'ds-text-ui__content');
      tcontent.appendChild(el('span', 'ds-text-ui__list-item', r.t));
      var down = el('span', 'ds-text-ui__label-down');
      var badge = el('span', st.cls);
      badge.appendChild(el('span', 'ds-status__label', st.label));
      down.appendChild(badge);
      tcontent.appendChild(down);
      tui.appendChild(tcontent);
      box.appendChild(tui);
    } else if (col.key === 'sum') {
      box.appendChild(el('span', 'ds-table-content-cell__label', r.s ? fmtMoney(r.s) : '—'));
    } else if (col.key === 'edo') {
      if (r.edo) box.appendChild(el('span', 'ds-table-content-cell__label', 'УПД'));
    } else {
      var v = col.key === 'date' ? r.d : r[col.key];
      var text = (v === undefined || v === null || v === '') ? '—' : String(v);
      var label = el('span', 'ds-table-content-cell__label', text);
      if (text.length > 12) label.setAttribute('title', text);
      box.appendChild(label);
    }
    td.appendChild(box);
    return td;
  }
  function visibleListCols() {
    var out = [];
    view.listCols.forEach(function (key) {
      LIST_COLS.forEach(function (c) { if (c.key === key) out.push(c); });
    });
    return out.length ? out : LIST_COLS.slice();
  }

  var TABLE_PAT = {
    goodsTbl: { cols: PRODUCT_COLS, locked: ['name'], visible: {}, order: null, widths: {}, sort: null }
  };
  var listColW = {};
  function patCols(id) {
    var p = TABLE_PAT[id];
    if (!p) return [];
    var keys = p.order && p.order.length ? p.order : p.cols.map(function (c) { return c.key; });
    var out = [];
    keys.forEach(function (k) {
      p.cols.forEach(function (c) { if (c.key === k && p.visible[k] !== false) out.push(c); });
    });
    return out.length ? out : p.cols.slice();
  }
  function patSortValue(row, col) {
    if (col.money || col.num) return Number(row[col.key]) || 0;
    var v = row[col.key];
    var s = (v === undefined || v === null) ? '' : String(v);
    if (/^\d{2}\.\d{2}\.\d{4}/.test(s)) return listDateKey(s);
    return s.toLowerCase();
  }
  function patSortRows(id, rows) {
    var p = TABLE_PAT[id];
    if (!p || !p.sort) return rows;
    var col = null;
    p.cols.forEach(function (c) { if (c.key === p.sort.key) col = c; });
    if (!col) return rows;
    var dir = p.sort.dir === 'asc' ? 1 : -1;
    return rows.slice().sort(function (a, b) {
      var va = patSortValue(a, col), vb = patSortValue(b, col);
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb), 'ru') * dir;
    });
  }
  function togglePatSort(id, key) {
    var p = TABLE_PAT[id];
    if (!p) return;
    if (p.sort && p.sort.key === key) p.sort.dir = p.sort.dir === 'asc' ? 'desc' : 'asc';
    else p.sort = { key: key, dir: 'asc' };
    if (id === 'goodsTbl') renderProductsTable();
  }
  function patHeadCell(id, col) {
    var p = TABLE_PAT[id];
    var sortable = col.sortable !== false;
    var active = sortable && p.sort && p.sort.key === col.key;
    var th = el('div', 'ds-table-header-cell ' + (sortable ? 'th-sort ' : '') + col.cls + (col.num ? ' is-num' : ''));
    th.setAttribute('data-col', col.key);
    if (sortable) {
      th.setAttribute('role', 'button');
      th.setAttribute('tabindex', '0');
      th.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
      if (active) th.setAttribute('aria-sort', p.sort.dir === 'asc' ? 'ascending' : 'descending');
    }
    var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
    var ui = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
    var right = el('span', 'ds-text-ui__element-right');
    if (sortable) {
      var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (active ? ' is-on' : ''));
      var glyph = el('span', 'material-icons', active && p.sort.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
      glyph.setAttribute('aria-hidden', 'true');
      ico.appendChild(glyph);
      right.appendChild(ico);
    }
    ui.appendChild(content);
    ui.appendChild(right);
    ec.appendChild(ui);
    th.appendChild(ec);
    var rz = el('span', 'th-resizer');
    rz.setAttribute('data-resize', col.key);
    rz.setAttribute('title', 'Изменить ширину столбца');
    th.appendChild(rz);
    if (sortable) {
      th.addEventListener('click', function () { togglePatSort(id, col.key); });
      th.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePatSort(id, col.key); } });
    }
    return th;
  }
  function patGearCell(id, cellCls) {
    var cell = el('div', 'ds-table-header-cell ' + (cellCls || 'c-actions'));
    var gear = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state mp-colsettings');
    gear.id = 'btnColSettings-' + id;
    gear.setAttribute('role', 'button');
    gear.setAttribute('tabindex', '0');
    gear.setAttribute('aria-haspopup', 'menu');
    gear.setAttribute('aria-label', 'Настройки столбцов');
    gear.setAttribute('title', 'Настройки столбцов');
    var glyph = el('span', 'material-icons', 'settings');
    glyph.setAttribute('aria-hidden', 'true');
    gear.appendChild(glyph);
    gear.addEventListener('click', function (e) { e.stopPropagation(); openColumnsMenu(gear, id); });
    gear.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openColumnsMenu(gear, id); }
    });
    cell.appendChild(gear);
    return cell;
  }
  function tableColWidths(tblId) { return tblId === 'ltbl' ? listColW : (TABLE_PAT[tblId] ? TABLE_PAT[tblId].widths : null); }
  function applyTableColWidth(tblId, key) {
    var widths = tableColWidths(tblId);
    var w = widths && widths[key];
    if (!w) return;
    var nodes = document.querySelectorAll('#' + tblId + ' [data-col="' + key + '"]');
    Array.prototype.forEach.call(nodes, function (n) {
      n.style.flex = '0 0 ' + w + 'px';
      n.style.width = w + 'px';
      n.style.minWidth = w + 'px';
    });
  }
  function applyTableColWidths(tblId) {
    var widths = tableColWidths(tblId);
    if (widths) Object.keys(widths).forEach(function (k) { applyTableColWidth(tblId, k); });
  }
  var patResizeState = null;
  function resizeLineEl(tbl) {
    if (!tbl) return null;
    var line = tbl.querySelector('.mp-resizeline');
    if (!line) { line = el('div', 'mp-resizeline'); tbl.appendChild(line); }
    return line;
  }
  function positionResizeLine(tbl, thCell) {
    var line = resizeLineEl(tbl);
    if (!tbl || !line || !thCell) return;
    var tr = tbl.getBoundingClientRect();
    var cr = thCell.getBoundingClientRect();
    line.style.left = Math.round(cr.right - tr.left + tbl.scrollLeft - 1) + 'px';
    line.style.top = '0px';
    line.style.height = Math.round(tbl.scrollHeight) + 'px';
    line.classList.add('is-on');
  }
  function hideResizeLine(tbl) {
    var line = tbl ? tbl.querySelector('.mp-resizeline') : null;
    if (line) line.classList.remove('is-on');
  }
  function startTableColResize(ev, rz) {
    ev.preventDefault();
    ev.stopPropagation();
    var tbl = rz.closest('.mp-tbl');
    var key = rz.getAttribute('data-resize');
    var thCell = rz.closest('.ds-table-header-cell');
    if (!tbl || !key || !thCell) return;
    var tblId = tbl.id;
    var startX = ev.clientX;
    var startW = Math.round(thCell.getBoundingClientRect().width);
    patResizeState = { key: key, tblId: tblId };
    positionResizeLine(tbl, thCell);
    function move(e2) {
      var w = Math.max(60, Math.round(startW + e2.clientX - startX));
      var widths = tableColWidths(tblId);
      if (!widths) return;
      widths[key] = w;
      applyTableColWidth(tblId, key);
      var th2 = tbl.querySelector('.ds-table-header-row [data-col="' + key + '"]');
      if (th2) positionResizeLine(tbl, th2);
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      patResizeState = null;
      hideResizeLine(tbl);
      if (tblId === 'ltbl') syncListSticky();
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }
  document.addEventListener('pointerdown', function (e) {
    var rz = e.target.closest ? e.target.closest('.mp-tbl .th-resizer') : null;
    if (rz) startTableColResize(e, rz);
  });
  document.addEventListener('pointerover', function (e) {
    if (patResizeState) return;
    var rz = e.target.closest ? e.target.closest('.mp-tbl .th-resizer') : null;
    if (rz) positionResizeLine(rz.closest('.mp-tbl'), rz.closest('.ds-table-header-cell'));
  });
  document.addEventListener('pointerout', function (e) {
    if (patResizeState) return;
    var rz = e.target.closest ? e.target.closest('.mp-tbl .th-resizer') : null;
    if (rz) hideResizeLine(rz.closest('.mp-tbl'));
  });

  function renderListTable() {
    var head = $('#lhead');
    var body = $('#lbody');
    if (!head || !body) return;
    head.innerHTML = '';
    body.innerHTML = '';
    var cols = visibleListCols();
    var rows = visibleRows();
    head.appendChild(checkAllCell());
    cols.forEach(function (col) {
      var th = sortHeaderCell(col, view.listSort, toggleListSort);
      var rz = el('span', 'th-resizer');
      rz.setAttribute('data-resize', col.key);
      rz.setAttribute('title', 'Изменить ширину столбца');
      th.appendChild(rz);
      head.appendChild(th);
    });
    head.appendChild(patGearCell('ltbl'));
    if (!rows.length) {
      var emptyRow = el('div', 'ds-table-content-row is-last');
      var ec = el('div', 'ds-table-content-cell mp-empty-cell');
      var ebox = el('div', 'ds-table-content-cell__element mp-empty-box');
      ebox.appendChild(el('span', 'ds-table-content-cell__label mp-empty-title', 'Документов нет'));
      ebox.appendChild(el('span', 'ds-table-content-cell__label mp-empty-text',
        view.listTab === 'deleted' ? 'Удалённых документов нет' : 'По запросу документы не найдены'));
      ec.appendChild(ebox);
      emptyRow.appendChild(ec);
      body.appendChild(emptyRow);
      updateSelectionBar();
      syncListSticky();
      return;
    }
    rows.forEach(function (r, i) {
      var key = rowKey(r);
      var can = canCheck(r);
      var isSel = can && !!view.selected[key];
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') +
        (isSel ? ' ds-table-content-row--selected' : ''));
      row.setAttribute('data-list-row', key);
      row.setAttribute('data-uid', key);
      row.appendChild(checkCell(r, can, isSel));
      cols.forEach(function (col) { row.appendChild(listCell(r, col)); });
      var act = el('div', 'ds-table-content-cell c-actions');
      var actWrap = el('div', 'ds-table-content-cell__element row-actions');
      var more = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state');
      more.setAttribute('role', 'button');
      more.setAttribute('tabindex', '0');
      more.setAttribute('aria-label', 'Действия с документом');
      more.appendChild(el('span', 'material-icons', 'more_vert'));
      actWrap.appendChild(more);
      act.appendChild(actWrap);
      row.appendChild(act);
      body.appendChild(row);
    });
    applyTableColWidths('ltbl');
    updateSelectionBar();
    syncListSticky();
  }

  var LIST_TOTALS_BY_TYPE = {
    'Приходная накладная': ['sum'], 'Расходная накладная': ['sum'], 'Возврат поставщику': ['sum'],
    'Возврат от покупателя': ['sum'], 'Внутреннее перемещение': ['sum'], 'Акт списания': ['sum'],
    'Акт реализации': ['sum'], 'Акт переработки': ['sum'], 'Акт приготовления': ['sum'], 'Акт разбора': ['sum'],
    'Акт приема услуг': ['sum'], 'Акт оказания услуг': ['sum'], 'Инвентаризация': ['sum']
  };
  function updateListTotals() {
    var host = $('#tblFooter');
    if (!host) return;
    var rows = visibleRows();
    var onlyType = null, mixed = false;
    rows.forEach(function (r) { if (onlyType === null) onlyType = r.t; else if (r.t !== onlyType) mixed = true; });
    var visKeys = {};
    visibleListCols().forEach(function (c) { visKeys[c.key] = true; });
    var sumCol = null;
    LIST_COLS.forEach(function (c) { if (c.key === 'sum') sumCol = c; });
    var keys = (LIST_TOTALS_BY_TYPE[onlyType] || []).filter(function (k) { return !!visKeys[k]; });
    var show = rows.length > 0 && !mixed && !!onlyType && keys.length > 0;
    host.hidden = !show;
    if (!show) return;
    var items = [{ kind: 'head', text: 'Итого:' }];
    keys.forEach(function (k) {
      var total = rows.reduce(function (a, r) { return a + (Number(r[k === 'sum' ? 's' : k]) || 0); }, 0);
      items.push({ kind: 'cell', col: k, label: sumCol ? sumCol.title : k, value: fmtMoney(round2(total)) });
    });
    if (window.DocumentsTotals && window.DocumentsTotals.setItems) window.DocumentsTotals.setItems(host, items);
    else if (window.DocumentsTotals) window.DocumentsTotals.apply(host, { profile: 'journal', values: { sum: round2(rows.reduce(function (a, r) { return a + (Number(r.s) || 0); }, 0)) } });
  }

  function updateSelectionBar() {
    var host = $('#listBar');
    if (!host || !window.DocumentsTableToolbar) return;
    if (!host.__ttApplied) {
      var res = window.DocumentsTableToolbar.apply(host, {
        profile: 'journal',
        parts: { title: false, after: false, filters: false, chips: true, selection: true, actions: true },
        primaryAction: {
          key: 'ship', label: 'Отгрузить', countTemplate: 'Отгрузить',
          style: 'neutral-outlined', icon: { source: 'material', name: 'arrow_drop_down' }, iconPosition: 'left',
          showInDefault: false, allowEmpty: false, elId: 'btnShipList',
          attrs: { 'aria-haspopup': 'menu', 'aria-expanded': 'false' }
        },
        ids: { selection: 'selInfo', count: 'selCount', clear: 'btnClearSel', primary: 'btnShipList', selectionAfter: 'selAfter' }
      });
      if (res) host.__ttApplied = true;
    }
    var sel = selectedCount();
    window.DocumentsTableToolbar.setSelectedCount(host, sel);
    var btn = document.getElementById('btnShipList');
    if (btn) btn.hidden = !view.rights || sel === 0;
    host.hidden = sel === 0 && !anyListFilter();
    var live = document.getElementById('searchStatus');
    if (live) live.textContent = norm(view.query).trim() ? ('Найдено документов: ' + visibleRows().length) : '';
    syncPanelTop();
  }

  function syncListSticky() {
    var tbl = $('#ltbl');
    if (!tbl) return;
    tbl.classList.add('is-sticky-actions');
    var rest = tbl.scrollWidth - tbl.clientWidth - Math.max(0, Math.round(tbl.scrollLeft));
    tbl.classList.toggle('is-xr', rest > 1);
  }

  function renderList() {
    applyListHeader();
    applyListTabs();
    updateListChips();
    renderListTable();
    updateListTotals();
  }

  /* ── карточка РН ────────────────────────────────────────────────────────── */
  function applyCardHeader() {
    var host = $('#docHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    var doc = currentDoc();
    var title = 'Расходная накладная № ' + doc.number + ' от ' + doc.date;
    if (doc.status === 'draft') {
      window.DocumentsHeaderContent.apply(host, {
        mode: 'edit', type: 'expense-invoice', number: doc.number, status: 'draft', title: title,
        actionOverrides: {
          save: { label: 'Сохранить', style: 'neutral-outlined', domId: 'btnSave', primary: false },
          post: { label: 'Провести', style: 'accent-filled', domId: 'btnPostDoc', primary: true }
        }
      });
      if (view.rights) addShipButton(host);
    } else {
      window.DocumentsHeaderContent.apply(host, {
        mode: 'view', type: 'expense-invoice', number: doc.number, status: 'posted', title: title,
        postings: false
      });
    }
  }

  function addShipButton(host) {
    var actions = host.querySelector('.hc__actions');
    if (!actions || actions.querySelector('#btnShip')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnShip';
    /* Button icon: четвёртое действие в группе уходит в иконку (гайд Button: «четвёртая кнопка —
       в меню или в иконку»); «Сохранить» и «Провести» остаются текстовыми кнопками ДС.
       Две иконки: сама отгрузка (all_out — отправка из склада, не «доставка»-грузовик)
       + стрелка вниз, чтобы читался выбор из меню. */
    btn.className = 'ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--outlined mp-ship-btn';
    btn.setAttribute('aria-label', 'Отгрузить');
    btn.setAttribute('title', 'Отгрузить');
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="ds-btn-icon__icon mp-ship-btn__icon">' +
      '<span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">all_out</span></span>' +
      '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">arrow_drop_down</span></span>' +
      '</span>';
    btn.addEventListener('click', function () { openShipMenu(btn); });
    /* порядок кнопок по важности: справа — акцентная «Провести», перед ней — «Отгрузить»
       (ключевое действие сценария), левее — служебная «Сохранить»; меню ⋮ последнее */
    var primary = actions.querySelector('[data-doc-primary="true"]');
    var menu = actions.querySelector('.hc__menu');
    actions.insertBefore(btn, primary || menu || null);
  }

  function applyCardTabs() {
    var host = $('#docTabs');
    if (!host || !window.DocumentsTabsBar) return;
    window.DocumentsTabsBar.apply(host, {
      profile: 'card', items: TABS.map(function (t) { return { id: t.id, elId: t.elId, label: t.label }; }),
      active: view.tab, counters: false, ariaLabel: 'Документ'
    });
  }

  function renderDetails() {
    var host = document.getElementById('docDetails');
    if (!host || !window.DocumentsRequisites) return;
    var doc = currentDoc();
    window.DocumentsRequisites.apply(host, {
      profile: doc.reqProfile || 'expense-invoice',
      values: doc.reqValues || {},
      readonly: true,
      flat: true
    });
  }

  function renderPanes() {
    TABS.forEach(function (t) {
      var pane = document.getElementById(t.pane);
      if (pane) pane.hidden = view.tab !== t.id;
    });
  }

  function renderProductsTable() {
    var bar = document.getElementById('ptblBar');
    if (bar && window.DocumentsTableToolbar && !bar.__ttApplied) {
      window.DocumentsTableToolbar.apply(bar, { profile: 'table', title: 'Продукты' });
      bar.__ttApplied = true;
    }
    var head = $('#gtHead');
    var body = $('#gtBody');
    if (!head || !body) return;
    head.innerHTML = '';
    body.innerHTML = '';
    var cols = patCols('goodsTbl');
    cols.forEach(function (col) { head.appendChild(patHeadCell('goodsTbl', col)); });
    head.appendChild(patGearCell('goodsTbl'));
    var doc = currentDoc();
    var q = norm(view.docQuery).trim();
    var rows = doc.items.map(function (it) {
      var price = priceFor(it);
      return { name: it.name, code: it.code, qty: it.qty, unit: it.unit, price: price, sum: round2(price * it.qty) };
    }).filter(function (it) {
      if (!q) return true;
      return norm([it.name, it.code, it.unit, String(it.qty), String(it.price)].join(' ')).indexOf(q) !== -1;
    });
    rows = patSortRows('goodsTbl', rows);
    if (!rows.length) {
      var emptyRow = el('div', 'ds-table-content-row is-last');
      var ec = el('div', 'ds-table-content-cell mp-empty-cell');
      var ebox = el('div', 'ds-table-content-cell__element mp-empty-box');
      ebox.appendChild(el('span', 'ds-table-content-cell__label mp-empty-title', 'Позиций нет'));
      ebox.appendChild(el('span', 'ds-table-content-cell__label mp-empty-text',
        q ? 'По запросу ничего не найдено' : 'В документе нет продуктов'));
      ec.appendChild(ebox);
      emptyRow.appendChild(ec);
      body.appendChild(emptyRow);
      return;
    }
    rows.forEach(function (p, i) {
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : ''));
      cols.forEach(function (col) {
        var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
        td.setAttribute('data-col', col.key);
        var box = el('div', 'ds-table-content-cell__element');
        var val;
        if (col.key === 'price' || col.key === 'sum') val = fmtMoney(p[col.key]);
        else if (col.key === 'qty') val = fmtQty(p.qty);
        else val = String(p[col.key] === undefined || p[col.key] === null ? '—' : p[col.key]);
        box.appendChild(el('span', 'ds-table-content-cell__label', val));
        td.appendChild(box);
        row.appendChild(td);
      });
      row.appendChild(el('div', 'ds-table-content-cell c-actions'));
      body.appendChild(row);
    });
    applyTableColWidths('goodsTbl');
  }

  function renderEdo() {
    var host = $('#paneEdo');
    if (!host) return;
    host.innerHTML = '';
    var doc = currentDoc();
    if (window.TableToolbar) {
      var bar = el('div', 'mp-pane__bar');
      host.appendChild(bar);
      window.TableToolbar.render(bar, {
        title: 'ЭДО', mode: 'default',
        parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: false }
      });
    }
    host.appendChild(el('div', 'ds-text-body-s-14-normal-regular mp-tab-note', (doc.edo && doc.edo.note) || 'ЭДО не требуется.'));
  }
  function renderMarking() {
    var host = $('#paneMarking');
    if (!host) return;
    host.innerHTML = '';
    var doc = currentDoc();
    if (window.TableToolbar) {
      var bar = el('div', 'mp-pane__bar');
      host.appendChild(bar);
      window.TableToolbar.render(bar, {
        title: 'Маркировка', mode: 'default',
        parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: false }
      });
    }
    host.appendChild(el('div', 'ds-text-body-s-14-normal-regular mp-tab-note', (doc.marks && doc.marks.note) || 'Маркируемых позиций нет.'));
  }

  function updateCardTotals() {
    var host = $('#goodsTotals');
    if (!host) return;
    var doc = currentDoc();
    var total = doc.items.reduce(function (a, it) { return a + round2(priceFor(it) * it.qty); }, 0);
    total = round2(total);
    var vat = round2(total * 20 / 120);
    var net = round2(total - vat);
    if (window.DocumentsTotals) window.DocumentsTotals.apply(host, {
      profile: 'card', values: { sumVat: total, vat: vat, noVat: net }
    });
  }

  function syncFooters() {
    var listFoot = $('#tblFooter');
    var cardFoot = $('#goodsTotals');
    if (listFoot) {
      if (view.page === 'list') updateListTotals();
      else listFoot.hidden = true;
    }
    if (cardFoot) {
      var doc = currentDoc();
      var showCard = view.page === 'card' && view.tab === 'products' && ((doc.items || []).length > 0);
      cardFoot.hidden = !showCard;
      if (showCard) updateCardTotals();
    }
    var anyVisible = (listFoot && !listFoot.hidden) || (cardFoot && !cardFoot.hidden);
    document.body.classList.toggle('mp-pf-on', !!anyVisible);
  }

  function render() {
    hideCheckHint();
    var listPage = $('#pageList');
    var cardPage = $('#pageCard');
    var isCard = view.page === 'card';
    if (listPage) listPage.hidden = isCard;
    if (cardPage) cardPage.hidden = !isCard;
    /* нет права на изменение цен — на экране баннер с причиной (Banners Warning) */
    var bList = document.getElementById('noRightsBanner');
    if (bList) bList.hidden = !(!isCard && !view.rights);
    var bCard = document.getElementById('noRightsBannerCard');
    if (bCard) bCard.hidden = !(isCard && !view.rights);
    if (!isCard) {
      renderList();
    } else {
      applyCardHeader();
      applyCardTabs();
      renderDetails();
      renderPanes();
      renderProductsTable();
      renderEdo();
      renderMarking();
    }
    syncFooters();
    syncPanelTop();
  }

  /* ── меню «Отгрузить» ───────────────────────────────────────────────── */
  function openShipMenu(anchor) {
    var h = $('#shipMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    window.Menu.open(h, anchor, {
      ariaLabel: 'Отгрузить', align: 'end', width: '320px', zIndex: 440, closeOnSelect: true,
      items: SHIP_ITEMS.map(function (it) { return { key: it.key, label: it.label, icon: it.icon }; })
    });
    anchor.setAttribute('aria-expanded', 'true');
  }
  function closeShipMenu() {
    var h = $('#shipMenu');
    if (h && window.Menu && window.Menu.isOpen(h)) window.Menu.close(h, 'state');
  }

  /* ── диалог подтверждения ───────────────────────────────────────────────── */
  function applyDialog() {
    var host = $('#shipDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    window.DocumentsAlertDialog.apply(host, {
      profile: 'confirm',
      title: 'Отгрузить по себестоимости?',
      description: 'Цены в выбранных строках будут пересчитаны. Действие отменить нельзя.',
      actions: [
        { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnDlgCancel', close: false },
        { key: 'ship', label: 'Отгрузить', style: 'accent-filled', primary: true, elId: 'btnDlgConfirm', close: false }
      ]
    });
  }

  function dialogRowsCount() {
    if (view.page === 'card') return currentDoc().items.length;
    return selectedDocs().reduce(function (a, d) {
      var card = CARD_DOCS[d.n];
      return a + (card ? card.items.length : 1);
    }, 0);
  }

  function openConfirm(key) {
    if (!view.rights) return;
    var meta = SHIP_META[key] || SHIP_META.cost;
    view.pendingAction = key;
    view.dialogOpen = true;
    var host = $('#shipDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    var n = dialogRowsCount();
    window.DocumentsAlertDialog.setTitle(host, meta.question);
    window.DocumentsAlertDialog.setDescription(host, 'Цены в ' + n + ' строках ' + meta.phrase + '. Действие отменить нельзя.');
    window.DocumentsAlertDialog.open(host);
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) { try { dlg.focus(); } catch (e) {} }
  }

  function closeDialog(silent) {
    var host = $('#shipDialog');
    if (host && window.DocumentsAlertDialog) {
      if (silent) window.DocumentsAlertDialog.close(host, 'state');
      else window.DocumentsAlertDialog.close(host, 'cancel');
    }
    view.dialogOpen = false;
    view.pendingAction = null;
  }

  function confirmShip() {
    var key = view.pendingAction || 'cost';
    var host = $('#shipDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(host, 'confirm');
    view.dialogOpen = false;
    view.pendingAction = null;
    if (view.page === 'card') {
      view.prices = key === 'cost' ? 'cost' : (key === 'last' ? 'last' : 'base');
      render();
      showSnack('Цены пересчитаны: ' + currentDoc().items.length + ' позиции', !!story.on);
    } else {
      var n = selectedCount();
      view.selected = {};
      view.shipped = n;
      render();
      showSnack('Отгружено: ' + n + ' документа, цены пересчитаны', !!story.on);
    }
  }

  /* ── снекбар ────────────────────────────────────────────────────────────── */
  function showSnack(text, persist) {
    var host = $('#snack');
    if (!host || !window.Snackbar) return;
    window.Snackbar.show(host, {
      kind: 'single', title: text, status: 'success', spin: false,
      ids: { box: 'snackBox', title: 'snackTitle', description: 'snackDesc', icon: 'snackIcon', progress: 'snackBar' },
      duration: persist ? 0 : 5000
    });
  }
  function hideSnack() {
    var host = $('#snack');
    if (host && window.Snackbar) window.Snackbar.hide(host);
  }

  /* ── состояния экрана ───────────────────────────────────────────────────── */
  function resetDefaults() {
    hideCheckHint();
    closeShipMenu();
    view.page = 'list';
    view.selected = {};
    view.prices = 'base';
    view.cardNumber = '510057';
    view.tab = 'products';
    view.rights = true;
    view.pendingAction = null;
    view.query = '';
    view.docQuery = '';
    view.listTab = 'active';
    view.listSort = { key: 'date', dir: 'desc' };
    view.listCols = ['num', 'type', 'date', 'sup', 'rec', 'sum', 'conc', 'edo'];
    view.colsTarget = 'ltbl';
    view.shipped = 0;
    LIST_FILTER_KINDS.forEach(function (q) { listFilter[q.kind] = []; });
    listColW = {};
    if (TABLE_PAT.goodsTbl) { TABLE_PAT.goodsTbl.sort = null; TABLE_PAT.goodsTbl.order = null; TABLE_PAT.goodsTbl.visible = {}; TABLE_PAT.goodsTbl.widths = {}; }
    closeListFilters();
    hideSnack();
    closeDialog(true);
  }

  function selectDrafts() {
    view.selected = {};
    ['510057', '510061'].forEach(function (n) {
      var d = LIST_ACTIVE.filter(function (x) { return x.n === n && x.t === 'Расходная накладная'; })[0];
      if (d) view.selected[rowKey(d)] = true;
    });
  }

  var currentState = 'list';

  function applyState(id, fromStory) {
    if (!fromStory) stopStory();
    resetDefaults();
    currentState = id;
    if (id === 'story' || id === 'story-viewer') { startStory(STORY_STATES[id] || 's71'); return; }
    if (id === 'list' || id === 'menu' || id === 'confirm' || id === 'confirm-price' || id === 'confirm-last') {
      view.page = 'list';
      selectDrafts();
    } else if (id === 'after') {
      view.page = 'list';
    } else if (id === 'card' || id === 'card-price' || id === 'card-last') {
      view.page = 'card';
      view.cardNumber = '510057';
      view.prices = id === 'card' ? 'cost' : (id === 'card-last' ? 'last' : 'base');
    } else if (id === 'readonly') {
      view.page = 'card';
      view.cardNumber = '510044';
      view.prices = 'base';
    } else if (id === 'norights') {
      view.page = 'list';
      view.rights = false;
      selectDrafts();
    } else if (id === 'whats-done') {
      view.page = 'list';
    }
    render();
    if (id === 'menu') {
      var b = document.getElementById('btnShipList');
      if (b) openShipMenu(b);
    } else if (id === 'confirm') {
      openConfirm('cost');
    } else if (id === 'confirm-price') {
      openConfirm('price');
    } else if (id === 'confirm-last') {
      openConfirm('last');
    } else if (id === 'after') {
      showSnack('Отгружено: 2 документа, цены пересчитаны', true);
    } else if (id === 'card-price' || id === 'card-last') {
      showSnack('Цены пересчитаны: 3 позиции', true);
    }
    syncPanelTop();
  }

  /* ── story: сценарии по ролям — отдельный экран на сценарий ───────────────
     Новый процесс (23.12.2026): объединять роли можно, только если у них один и тот же сценарий;
     здесь сценарии разные — поэтому два экрана:
       state=story        — С7.1 Бухгалтер: отгрузить накладную по цене (10 шагов);
       state=story-viewer — С7.2 Просмотрщик / аудитор: нет права — отгрузка недоступна (3 шага).
     Строка шагов — как в других прототипах раздела, только нумерованные шаги (.mp-rail__item). */
  var story = { on: false, i: 0, timer: null, paused: true, id: 's71' };
  var STORY_GROUPS = [
    {
      key: 's71', role: 'Бухгалтер', title: 'Отгрузить накладную по цене',
      goal: 'проставить цены отгрузки во всех строках одним действием', how: 'как будет',
      steps: [
        { ms: 2800, cue: 'Список документов — отмечены 2 черновика РН',
          run: function () { applyState('list', true); } },
        { ms: 2600, cue: '«Отгрузить» → меню из трёх действий',
          run: function () { var b = document.getElementById('btnShipList'); if (b) openShipMenu(b); } },
        { ms: 2800, cue: '«По себестоимости» → диалог подтверждения',
          run: function () { openConfirm('cost'); } },
        { ms: 3200, cue: '«Отгрузить» → цены пересчитаны, снекбар',
          run: function () { confirmShip(); } },
        { ms: 3000, cue: 'Карточка РН — цены по себестоимости',
          run: function () { storyShowCard('510057', 'cost'); } },
        { ms: 3000, cue: '«Отгрузить» → «По прейскуранту» → диалог',
          run: function () { storyShowCard('510057', 'base'); openConfirm('price'); } },
        { ms: 3200, cue: '«Отгрузить» → цены из прейскуранта, снекбар',
          run: function () { confirmShip(); } },
        { ms: 3000, cue: '«Отгрузить» → «По последнему приходу» → диалог',
          run: function () { storyShowCard('510057', 'base'); openConfirm('last'); } },
        { ms: 3200, cue: '«Отгрузить» → цены последнего прихода, снекбар',
          run: function () { confirmShip(); } },
        { ms: 3000, cue: 'Проведённая РН — кнопки «Отгрузить» нет',
          run: function () { storyShowCard('510044', 'base'); } }
      ]
    },
    {
      key: 's72', role: 'Просмотрщик / аудитор', title: 'Нет права — отгрузка недоступна',
      goal: 'убедиться, что без права изменения цен действий отгрузки нет', how: 'как будет',
      steps: [
        { ms: 2800, cue: 'Список: черновики отмечены — «Отгрузить» нет',
          run: function () { applyState('norights', true); } },
        { ms: 3000, cue: 'Черновик РН: в шапке нет «Отгрузить»',
          run: function () { storyShowCard('510057', 'base', false); } },
        { ms: 2800, cue: 'Проведённая РН: действий отгрузки нет',
          run: function () { storyShowCard('510044', 'base'); } }
      ]
    }
  ];
  var STORY_STATES = { 'story': 's71', 'story-viewer': 's72' };
  STORY_GROUPS.forEach(function (g) {
    g.steps.forEach(function (s, si) {
      s.group = g;
      s.first = si === 0;
    });
  });
  function storyGroup(key) {
    for (var i = 0; i < STORY_GROUPS.length; i++) if (STORY_GROUPS[i].key === key) return STORY_GROUPS[i];
    return STORY_GROUPS[0];
  }
  function storyShowCard(num, prices, rights) {
    hideSnack();
    closeDialog(true);
    closeShipMenu();
    view.page = 'card';
    view.cardNumber = num;
    view.prices = prices;
    view.tab = 'products';
    view.selected = {};
    view.rights = rights !== false;
    render();
  }
  function storySteps() { return storyGroup(story.id).steps; }
  function storyClick(sel) { var e = document.querySelector(sel); if (e) e.click(); }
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
        b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + icon + '</span></span></span>';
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
        '<span>' + esc(s.cue) + '</span></button>');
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
      b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + icon + '</span></span></span>';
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
  function startStory(groupKey) {
    stopStory();
    story.on = true;
    story.id = groupKey || 's71';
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

  /* ── каркас страницы: границы кадра и панели ────────────────────────────── */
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
  function syncPanelTop() {
    var hostPanel = panelEl();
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
    var frameEl0 = hostPanel.querySelector('.frame');
    var frameLeft = frameEl0 ? Math.max(0, Math.round(frameEl0.getBoundingClientRect().left)) : panelLeft;
    document.documentElement.style.setProperty('--app-pf-left', frameLeft + 'px');
    document.documentElement.style.setProperty('--app-pf-right', panelRight + 'px');
    hostPanel.style.setProperty('height', Math.max(0, Math.round(window.innerHeight - top - 24)) + 'px', 'important');
    observeLayoutEl(hostPanel);
    observeLayoutEl(hostPanel.querySelector('.frame'));
    observeLayoutEl(document.querySelector('.dsr-bar'));
    observeLayoutEl(document.querySelector('.dsr-chrome'));
    observeLayoutEl(document.querySelector('.mp-railbar'));
    syncListSticky();
  }

  /* ── шапки, вкладки, блоки ─────────────────────────────────────────────── */
  function applyListHeader() {
    var host = document.getElementById('listHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    window.DocumentsHeaderContent.apply(host, {
      mode: 'journal',
      actionOverrides: {
        refresh: { style: 'neutral-outlined', icon: 'refresh', iconSource: 'material' },
        filters: { style: 'neutral-outlined', ariaLabel: 'Все фильтры', title: 'Все фильтры' },
        create: { style: 'accent-filled' }
      }
    });
  }
  function applyListTabs() {
    var host = document.getElementById('listTabs');
    if (!host || !window.DocumentsTabsBar) return;
    window.DocumentsTabsBar.apply(host, {
      profile: 'journal', counters: false, active: view.listTab,
      items: [
        { id: 'active', elId: 'tabActive', label: 'Активные (' + LIST_ACTIVE.length + ')' },
        { id: 'deleted', elId: 'tabDeleted', label: 'Удалённые (' + LIST_DELETED.length + ')' }
      ]
    });
  }

  /* ── панель «Фильтры» журнала — organisms.documents.filter-panel (journal-extended) ── */
  function listFiltersHost() { return document.getElementById('listFilters'); }
  function initListFilters() {
    var host = listFiltersHost();
    if (!host || !window.DocumentsFilterPanel) return;
    window.DocumentsFilterPanel.apply(host, {
      profile: 'journal-extended',
      options: {
        documentType: listFilterOptions('type'),
        status: LIST_STATUS,
        supplier: listFilterOptions('sup'),
        recipient: listFilterOptions('rec')
      },
      values: {}
    });
    host.addEventListener('documents-filters-apply', function (e) {
      var v = (e.detail && e.detail.values) || {};
      listFilter.type = (v.documentType || []).slice();
      listFilter.status = (v.status || []).slice();
      listFilter.sup = (v.supplier || []).slice();
      listFilter.rec = (v.recipient || []).slice();
      view.selected = {};
      renderList();
      syncFooters();
    });
    host.addEventListener('documents-filters-reset', function () {
      LIST_FILTER_KINDS.forEach(function (q) { listFilter[q.kind] = []; });
      view.selected = {};
      renderList();
      syncFooters();
    });
    host.addEventListener('filter-panel-cancel', function () { syncPanelTop(); });
    host.addEventListener('filter-panel-apply', function () { syncPanelTop(); });
    host.addEventListener('right-panel-close', function () { syncPanelTop(); });
  }
  function openListFilters() {
    var host = listFiltersHost();
    if (!host || !window.DocumentsFilterPanel) return;
    var container = document.getElementById('panel') || document.querySelector('.panel');
    if (container && host.parentElement !== container) container.appendChild(host);
    if (window.DocumentsFilterPanel.setValues) {
      window.DocumentsFilterPanel.setValues(host, {
        documentType: listFilter.type.slice(), status: listFilter.status.slice(),
        supplier: listFilter.sup.slice(), recipient: listFilter.rec.slice()
      });
    }
    window.DocumentsFilterPanel.open(host);
    syncPanelTop();
  }
  function closeListFilters() {
    var host = listFiltersHost();
    if (host && window.FilterPanel && window.FilterPanel.isOpen && window.FilterPanel.isOpen(host)) {
      window.FilterPanel.close(host, 'state');
    }
  }
  function openCreateMenu() {
    var host = document.getElementById('createMenu');
    var anchor = document.querySelector('#listHeader button[data-hc-action="create"]') ||
      document.querySelector('#listHeader button[data-doc-action="create"]');
    if (!host || !anchor || !window.Menu) return;
    window.Menu.open(host, anchor, {
      ariaLabel: 'Создать документ', align: 'end',
      items: CREATE_TYPES.map(function (t) { return { key: t, label: t }; })
    });
  }
  function openColumnsMenu(anchor, id) {
    var host = document.getElementById('colsMenu');
    if (!host || !anchor || !window.Menu) return;
    var target = (id && (id === 'ltbl' || TABLE_PAT[id])) ? id : 'ltbl';
    view.colsTarget = target;
    var p = target === 'ltbl' ? null : TABLE_PAT[target];
    var cols = p ? p.cols : LIST_COLS;
    var locked = p ? p.locked : ['num'];
    window.Menu.open(host, anchor, {
      title: 'Столбцы', align: 'end', checkable: true, reorderable: true, requireOne: true,
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-text' },
      closeOnReset: false,
      items: cols.map(function (c) {
        var checked = p ? (p.visible[c.key] !== false) : (view.listCols.indexOf(c.key) !== -1);
        return { key: c.key, label: c.title, checked: checked, disabled: locked.indexOf(c.key) !== -1 };
      })
    });
  }

  /* ── события ────────────────────────────────────────────────────────────── */
  function bindEvents() {
    var listHeader = document.getElementById('listHeader');
    if (listHeader) {
      listHeader.addEventListener('documents-header-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'create') openCreateMenu();
        else if (a === 'filters') openListFilters();
        else if (a === 'refresh') { renderList(); syncFooters(); }
      });
      listHeader.addEventListener('header-content-search', function (e) {
        view.query = (e.detail && (e.detail.value || '')) || '';
        view.selected = {};
        renderList();
        syncFooters();
      });
    }
    var listTabs = document.getElementById('listTabs');
    if (listTabs) {
      listTabs.addEventListener('documents-tabs-change', function (e) {
        view.listTab = (e.detail && e.detail.id) || 'active';
        view.selected = {};
        renderList();
        syncFooters();
      });
    }

    var lbody = document.getElementById('lbody');
    if (lbody) {
      lbody.addEventListener('change', function (e) {
        var inp = e.target && e.target.closest ? e.target.closest('input[data-check-row]') : null;
        if (!inp) return;
        var key = inp.getAttribute('data-check-row');
        if (inp.checked) view.selected[key] = true; else delete view.selected[key];
        renderList();
        syncFooters();
      });
      lbody.addEventListener('click', function (e) {
        var link = e.target && e.target.closest ? e.target.closest('[data-open-doc]') : null;
        if (link) {
          openCard(link.getAttribute('data-open-doc'));
          return;
        }
      });
      lbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var link = e.target && e.target.closest ? e.target.closest('[data-open-doc]') : null;
        if (link) { e.preventDefault(); openCard(link.getAttribute('data-open-doc')); }
      });
    }

    var listBar = document.getElementById('listBar');
    if (listBar) {
      listBar.addEventListener('documents-toolbar-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'ship') {
          var b = document.getElementById('btnShipList');
          if (b) openShipMenu(b);
        }
      });
      listBar.addEventListener('documents-toolbar-clear-selection', function () {
        view.selected = {};
        renderList();
        syncFooters();
      });
    }

    var docHeader = document.getElementById('docHeader');
    if (docHeader) {
      docHeader.addEventListener('documents-header-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'back') applyState('list');
      });
      docHeader.addEventListener('header-content-search', function (e) {
        view.docQuery = (e.detail && (e.detail.value || '')) || '';
        if (view.page === 'card') {
          renderProductsTable();
          syncFooters();
        }
      });
    }

    var docTabs = document.getElementById('docTabs');
    if (docTabs) {
      docTabs.addEventListener('documents-tabs-change', function (e) {
        var id = e.detail && e.detail.id;
        if (!id || view.tab === id) return;
        view.tab = id;
        var host = document.getElementById('docTabs');
        if (host && window.DocumentsTabsBar && window.DocumentsTabsBar.setActive) window.DocumentsTabsBar.setActive(host, view.tab);
        renderPanes();
        syncFooters();
      });
    }

    var shipMenu = document.getElementById('shipMenu');
    if (shipMenu) {
      shipMenu.addEventListener('menu-select', function (e) {
        var key = e.detail && e.detail.key;
        if (key) openConfirm(key);
      });
      shipMenu.addEventListener('menu-close', function () {
        var ids = ['btnShipList', 'btnShip'];
        ids.forEach(function (id) {
          var b = document.getElementById(id);
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      });
    }

    var dialog = document.getElementById('shipDialog');
    if (dialog) {
      dialog.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'ship') confirmShip();
        else if (a === 'cancel') closeDialog(false);
      });
      dialog.addEventListener('documents-dialog-close', function () {
        view.dialogOpen = false;
        view.pendingAction = null;
      });
    }

    var colsMenu = document.getElementById('colsMenu');
    if (colsMenu) {
      colsMenu.addEventListener('menu-apply', function (e) {
        var d = e.detail || {};
        var values = d.value || [];
        var keys = (d.order && d.order.length) ? d.order.filter(function (k) { return values.indexOf(k) !== -1; }) : values.slice();
        if (!keys.length) return;
        var target = view.colsTarget || 'ltbl';
        if (target === 'ltbl') {
          view.listCols = keys;
          renderList();
          return;
        }
        var p = TABLE_PAT[target];
        if (!p) return;
        p.order = keys;
        p.visible = {};
        p.cols.forEach(function (c) { p.visible[c.key] = keys.indexOf(c.key) !== -1; });
        if (target === 'goodsTbl') renderProductsTable();
      });
    }
    var listTbl = document.getElementById('ltbl');
    if (listTbl) listTbl.addEventListener('scroll', syncListSticky);

    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.frame')) storyPauseOnUser(e);
    });
    document.addEventListener('mouseover', function (e) {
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
    window.addEventListener('scroll', function () { hideCheckHint(); }, true);
    window.addEventListener('resize', hideCheckHint);
    document.addEventListener('keydown', function (e) {
      if (view.dialogOpen) return;
      if (e.key === 'Escape') hideCheckHint();
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target && e.target.classList && e.target.classList.contains('mp-rail__item')) {
        var railItems = [].slice.call(document.querySelectorAll('.mp-rail__item'));
        var ri = railItems.indexOf(e.target);
        var rnext = railItems[ri + (e.key === 'ArrowRight' ? 1 : -1)];
        if (rnext) { e.preventDefault(); rnext.focus(); }
      }
    });
  }

  function openCard(number) {
    if (!CARD_DOCS[number]) return;
    view.page = 'card';
    view.cardNumber = number;
    view.prices = 'base';
    view.tab = 'products';
    view.docQuery = '';
    view.selected = {};
    render();
  }

  /* ── загрузка ───────────────────────────────────────────────────────────── */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    applyListHeader();
    applyListTabs();
    applyDialog();
    initListFilters();
    bindEvents();
    var initial = (location.search.match(/[?&]state=([a-z0-9-]+)/) || [])[1] || window.__mpDefaultState || 'list';
    applyState(initial);
    syncPanelTop();
    [0, 120, 400, 1000].forEach(function (t) { setTimeout(syncPanelTop, t); });
    window.addEventListener('resize', syncPanelTop);
    window.addEventListener('load', syncPanelTop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncPanelTop);
  }
  document.addEventListener('dsreview:state', function (e) {
    if (!booted) return;
    applyState((e.detail && e.detail.id) || 'list');
    syncPanelTop();
  });

  document.addEventListener('dsblocks:ready', boot);
  var bootPoll = setInterval(function () {
    var loaded = window.DSConnect && window.DSConnect.blocks && window.DSConnect.blocks.length > 0 &&
      window.DocumentsHeaderContent && window.DocumentsTableToolbar && window.DocumentsTabsBar &&
      window.DocumentsAlertDialog && window.DocumentsTotals && window.Menu && window.Snackbar &&
      window.DocumentsRequisites && window.FilterPanel && window.DocumentsFilterPanel;
    if (loaded) { clearInterval(bootPoll); boot(); }
  }, 40);
  setTimeout(function () { clearInterval(bootPoll); boot(); }, 15000);
})();
