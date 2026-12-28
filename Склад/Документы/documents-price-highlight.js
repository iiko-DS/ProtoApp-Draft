/* Документы · подсветка позиций с ценой вне прайс-листа (PB-8307) + переход в «Движение товара» (PB-8424).
   База — общий каркас карточки ПН «Документов» (как documents-mass-delete / documents-mass-post):
   та же шапка, вкладки, таблица «Продукты» (сортировка, ресайз, «Столбцы», чекбоксы, «Удалить»,
   правка ячеек, клавиатура), итоги, «Детали», диалог, снекбар, меню.
   Состояния: ?state=default|highlighted|outofpl|nopricelist|posted|norights|serviceact|menu|item|
   movement|movement-empty|nomove|story и панель ревью (событие dsreview:state); также ?state=… */
(function () {
  'use strict';

  var WH_NAME = 'Основной';
  var READONLY_TIP = 'Документ проведён — редактирование недоступно';
  var SUPPLIER = 'ООО «Пряники»';
  var PL_DATE = '01.12.2026';
  var DOC_DATE = '14.12.2026';
  var PN_NUM = '510108';
  var ACT_NUM = '410257';

  /* Позиции ПН № 510108 (14.12.2026) — состав из documents-accounts-postings; цена — за выбранную
     фасовку с НДС; pl — цена прайс-листа поставщика на дату документа (PL_DATE), tol — допустимое
     отклонение, % (null — позиции нет в прайс-листе). */
  var PRODUCTS = [
    { id: 1, name: 'Томаты сладкие 500 г', code: '20210-003', art: '', sup: 'Томаты сладкие 500 г', unit: 'шт', pack: 1, price: 149, vat: 10, qty: 2, fact: 2, pl: 149, tol: 5 },
    { id: 2, name: 'Моцарелла 2 кг',       code: '20211-001', art: '', sup: 'Сыр Моцарелла 2 кг',   unit: 'шт', pack: 2, price: 1249, vat: 10, qty: 1, fact: 1, pl: 1249, tol: 5 },
    { id: 3, name: 'Мука пшеничная 10 кг', code: '20300-007', art: '', sup: 'Мука пшеничная 10 кг', unit: 'шт', pack: 10, price: 899, vat: 10, qty: 3, fact: 3, pl: 899, tol: 5 },
    { id: 4, name: 'Пеперони 1 кг',        code: '20215-004', art: '', sup: 'Пеперони 1 кг',        unit: 'шт', pack: 1, price: 1199, vat: 10, qty: 2, fact: 2, pl: 1199, tol: 5 }
  ];
  /* Цены накладной в состоянии с отклонением: Томаты дороже прайс-листа (+6,7 %), Моцарелла в допуске
     (+4,1 %); Пеперони — позиции нет в прайс-листе (pl: null). */
  var DEV_PRICES = { 1: 159, 2: 1300, 4: null };

  /* Накладная с большим числом позиций с отклонениями (состояния many / many-post): 18 позиций —
     12 с ценой вне допуска (в том числе ниже прайс-листа), одна вне прайс-листа, остальные в допуске */
  var MANY_PRODUCTS = [
    { id: 1,  name: 'Томаты сладкие 500 г',          code: '20210-003', art: '', sup: 'Томаты сладкие 500 г',          unit: 'шт', pack: 1,  price: 159,  vat: 10, qty: 2, fact: 2, pl: 149, tol: 5 },
    { id: 2,  name: 'Моцарелла 2 кг',                code: '20211-001', art: '', sup: 'Сыр Моцарелла 2 кг',           unit: 'шт', pack: 2,  price: 1249, vat: 10, qty: 1, fact: 1, pl: 1249, tol: 5 },
    { id: 3,  name: 'Мука пшеничная 10 кг',          code: '20300-007', art: '', sup: 'Мука пшеничная 10 кг',         unit: 'шт', pack: 10, price: 899,  vat: 10, qty: 3, fact: 3, pl: 899, tol: 5, kind: 'item' },
    { id: 4,  name: 'Пеперони 1 кг',                 code: '20215-004', art: '', sup: 'Пеперони 1 кг',                unit: 'шт', pack: 1,  price: 1199, vat: 10, qty: 2, fact: 2, pl: null, tol: null },
    { id: 5,  name: 'Сливки 33 % 1 л',               code: '20310-012', art: '', sup: 'Сливки 33 % 1 л',              unit: 'шт', pack: 1,  price: 290,  vat: 10, qty: 4, fact: 4, pl: 320, tol: 5 },
    { id: 6,  name: 'Масло подсолнечное 5 л',        code: '20320-005', art: '', sup: 'Масло подсолнечное 5 л',       unit: 'шт', pack: 1,  price: 760,  vat: 10, qty: 2, fact: 2, pl: 690, tol: 5 },
    { id: 7,  name: 'Сахар-песок 1 кг',              code: '20330-002', art: '', sup: 'Сахар-песок 1 кг',             unit: 'шт', pack: 1,  price: 82,   vat: 10, qty: 10, fact: 10, pl: 75, tol: 5 },
    { id: 8,  name: 'Филе куриное охл. 1 кг',        code: '20340-018', art: '', sup: 'Филе куриное охл. 1 кг',       unit: 'кг', pack: 1,  price: 438,  vat: 10, qty: 5, fact: 5, pl: 420, tol: 5 },
    { id: 9,  name: 'Сыр Гауда 1 кг',                code: '20350-009', art: '', sup: 'Сыр Гауда 1 кг',               unit: 'шт', pack: 1,  price: 1099, vat: 10, qty: 3, fact: 3, pl: 980, tol: 5 },
    { id: 10, name: 'Паста томатная 1 кг',           code: '20360-011', art: '', sup: 'Паста томатная 1 кг',          unit: 'шт', pack: 1,  price: 236,  vat: 10, qty: 6, fact: 6, pl: 210, tol: 5 },
    { id: 11, name: 'Бекон сырокопчёный 500 г',      code: '20370-003', art: '', sup: 'Бекон сырокопчёный 500 г',     unit: 'шт', pack: 1,  price: 525,  vat: 10, qty: 2, fact: 2, pl: 480, tol: 5, kind: 'semi' },
    { id: 12, name: 'Соль пищевая 1 кг',             code: '20380-001', art: '', sup: 'Соль пищевая 1 кг',            unit: 'шт', pack: 1,  price: 22,   vat: 10, qty: 8, fact: 8, pl: 22, tol: 5 },
    { id: 13, name: 'Кетчуп томатный 1 кг',          code: '20390-006', art: '', sup: 'Кетчуп томатный 1 кг',         unit: 'шт', pack: 1,  price: 199,  vat: 10, qty: 3, fact: 3, pl: 180, tol: 5 },
    { id: 14, name: 'Майонез 1 л',                   code: '20400-004', art: '', sup: 'Майонез 1 л',                  unit: 'шт', pack: 1,  price: 158,  vat: 10, qty: 4, fact: 4, pl: 145, tol: 5 },
    { id: 15, name: 'Лук репчатый 1 кг',             code: '20410-002', art: '', sup: 'Лук репчатый 1 кг',            unit: 'кг', pack: 1,  price: 42,   vat: 10, qty: 6, fact: 6, pl: 35, tol: 5 },
    { id: 16, name: 'Картофель 1 кг',                code: '20420-001', art: '', sup: 'Картофель 1 кг',               unit: 'кг', pack: 1,  price: 30,   vat: 10, qty: 15, fact: 15, pl: 28, tol: 5 },
    { id: 17, name: 'Морковь 1 кг',                  code: '20430-003', art: '', sup: 'Морковь 1 кг',                 unit: 'кг', pack: 1,  price: 36,   vat: 10, qty: 8, fact: 8, pl: 32, tol: 5 },
    { id: 18, name: 'Чеснок 1 кг',                   code: '20440-007', art: '', sup: 'Чеснок 1 кг',                  unit: 'кг', pack: 1,  price: 265,  vat: 10, qty: 2, fact: 2, pl: 260, tol: 5 }
  ];

  /* ещё 12 позиций с отклонением — для экрана «много позиций в окне проведения»: в окно не помещаются,
     список прокручивается, шапка и кнопки «Отмена» / «Провести» остаются на месте */
  var MANY_MORE = [
    { id: 19, name: 'Говядина вырезка 1 кг', code: '20450-001', art: '', sup: 'Говядина вырезка 1 кг', unit: 'кг', pack: 1, price: 980, vat: 10, qty: 4, fact: 4, pl: 890, tol: 5 },
    { id: 20, name: 'Свинина шея 1 кг', code: '20460-004', art: '', sup: 'Свинина шея 1 кг', unit: 'кг', pack: 1, price: 640, vat: 10, qty: 3, fact: 3, pl: 560, tol: 5 },
    { id: 21, name: 'Лосось стейк 1 кг', code: '20470-002', art: '', sup: 'Лосось стейк 1 кг', unit: 'кг', pack: 1, price: 1890, vat: 10, qty: 2, fact: 2, pl: 1690, tol: 5 },
    { id: 22, name: 'Креветки тигровые 1 кг', code: '20480-006', art: '', sup: 'Креветки тигровые 1 кг', unit: 'кг', pack: 1, price: 1450, vat: 10, qty: 1, fact: 1, pl: 1290, tol: 5 },
    { id: 23, name: 'Масло сливочное 82,5 % 1 кг', code: '20490-003', art: '', sup: 'Масло сливочное 82,5 % 1 кг', unit: 'шт', pack: 1, price: 1120, vat: 10, qty: 4, fact: 4, pl: 980, tol: 5 },
    { id: 24, name: 'Сметана 20 % 1 кг', code: '20500-005', art: '', sup: 'Сметана 20 % 1 кг', unit: 'шт', pack: 1, price: 290, vat: 10, qty: 3, fact: 3, pl: 245, tol: 5 },
    { id: 25, name: 'Творог 9 % 1 кг', code: '20510-007', art: '', sup: 'Творог 9 % 1 кг', unit: 'шт', pack: 1, price: 420, vat: 10, qty: 2, fact: 2, pl: 370, tol: 5 },
    { id: 26, name: 'Рис длиннозёрный 5 кг', code: '20520-002', art: '', sup: 'Рис длиннозёрный 5 кг', unit: 'шт', pack: 5, price: 690, vat: 10, qty: 2, fact: 2, pl: 590, tol: 5 },
    { id: 27, name: 'Спагетти 5 кг', code: '20530-008', art: '', sup: 'Спагетти 5 кг', unit: 'шт', pack: 5, price: 540, vat: 10, qty: 2, fact: 2, pl: 470, tol: 5 },
    { id: 28, name: 'Кофе в зёрнах 1 кг', code: '20540-001', art: '', sup: 'Кофе в зёрнах 1 кг', unit: 'шт', pack: 1, price: 2650, vat: 10, qty: 2, fact: 2, pl: 2300, tol: 5 },
    { id: 29, name: 'Чай чёрный листовой 500 г', code: '20550-004', art: '', sup: 'Чай чёрный листовой 500 г', unit: 'шт', pack: 1, price: 620, vat: 10, qty: 3, fact: 3, pl: 540, tol: 5 },
    { id: 30, name: 'Мёд цветочный 1 кг', code: '20560-002', art: '', sup: 'Мёд цветочный 1 кг', unit: 'шт', pack: 1, price: 780, vat: 10, qty: 2, fact: 2, pl: 690, tol: 5 }
  ];
  /* Колонки табличной части — состав из WEB-25196 v91 («все строки»); служебная колонка выбора
     .c-check (44 px) добавляется первой и в этот список не входит. */
  var COLS = [
    { key: 'num',     title: '№',                        cls: 'c-idx',   sortable: false },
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
  /* Профиль molecules/documents/table-cells (сверено с админкой iikoWeb): какие колонки «Продукты»
     правятся и каким контролом. ПН — purchase-products: «Packing unit» (фасовка — Select cell:
     шт/кг/л/уп), «Number of packing units» (кол-во фасовок), «Actual quantity» (факт. кол-во),
     «Packaging price incl. VAT» (цена), «VAT Rate» (ставка НДС) — Input cell; суммы, количество в
     баз. ед., склад — только текст. Акт услуг — service-acceptance: кол-во, цена, ставка НДС.
     В профиле ДС ключ pack — это «Packing unit» (строка), в нашей таблице это колонка unit; наша
     колонка pack — число «Base units per packing unit» — не редактируется. */
  var EDITABLE = {};
  function cellProfile() { return state.docType === 'service' ? 'service-acceptance' : 'purchase-products'; }
  function editMap() {
    var TC = window.DocumentsTableCells;
    var o = {};
    if (TC) {
      var m = TC.editable(cellProfile());
      for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) o[k === 'pack' ? 'unit' : k] = m[k];
      return o;
    }
    return state.docType === 'service'
      ? { qty: 'input', price: 'input', vat: 'input' }
      : { unit: 'select', qty: 'input', fact: 'input', price: 'input', vat: 'input' };
  }
  /* варианты Select cell: в профиле ДС ключ «unit» — это pack (шт/кг/л/уп) */
  function cellOptions(key) {
    var TC = window.DocumentsTableCells;
    var name = key === 'unit' ? 'pack' : key;
    var list = TC ? TC.options(cellProfile(), name) : null;
    return (list && list.length) ? list : ['шт', 'кг', 'л', 'уп'];
  }

  var state = {
    rows: [], selected: {}, readonly: false, tab: 'products', dialogOpen: false, query: '',
    docType: 'purchase', rights: 'edit', goodsMove: true, viewInventory: true, menuRow: null, moveRowId: null, itemRowId: null, moveFrom: null, prodKinds: [],
    onlyDev: false
  };
  var screenState = 'default';
  var dialogOpener = null;
  var rowSeq = 4;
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
  var SERVICES = [
    { id: 1, name: 'Доставка до ресторана', code: '90001-001', art: '', sup: 'Доставка до ресторана', unit: 'шт', pack: 1, price: 3200, vat: 20, qty: 1, fact: 1, pl: 2900, tol: 5 },
    { id: 2, name: 'Аренда паллет', code: '90002-001', art: '', sup: 'Аренда паллет', unit: 'шт', pack: 1, price: 600, vat: 20, qty: 4, fact: 4, pl: 600, tol: 5 },
    { id: 3, name: 'Вывоз мусора', code: '90003-001', art: '', sup: 'Вывоз мусора', unit: 'шт', pack: 1, price: 900, vat: 20, qty: 2, fact: 2, pl: null, tol: null }
  ];
  function baseRows() {
    var src = state.docType === 'service' ? SERVICES : PRODUCTS;
    return src.map(function (p) {
      var r = copy(p);
      r.uid = p.id;
      r.wh = WH_NAME;
      return r;
    });
  }
  /* строки состояния с отклонением: Томаты дороже прайс-листа (+6,7 %), Моцарелла в допуске (+4,1 %),
     Пеперони нет в прайс-листе (pl: null) */
  function devRows() {
    var rows = baseRows();
    rows.forEach(function (r) {
      if (r.uid === 1) r.price = 159;
      if (r.uid === 2) r.price = 1300;
      if (r.uid === 4) { r.pl = null; r.tol = null; }
    });
    return rows;
  }
  function manyRows() {
    return MANY_PRODUCTS.map(function (p) {
      var r = copy(p);
      r.uid = p.id;
      r.wh = WH_NAME;
      return r;
    });
  }
  /* 30 позиций (18 + 12), 24 из них с отклонением — экран «много отклонений»: окно проведения со счётчиком */
  function manyMoreRows() {
    return manyRows().concat(MANY_MORE.map(function (p) {
      var r = copy(p);
      r.uid = p.id;
      r.wh = WH_NAME;
      return r;
    }));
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
  /* единицы у количеств и фасовок — molecules.documents.table-cells: «2,000 шт», «1 кг»;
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
  /* ── PB-8307: сверка с прайс-листом (правила спеки §7) ──────────────────────
     Позиция с отклонением — цена отличается от прайс-листа больше чем на допуск; сравнение по модулю,
     равенство границе допуска отклонением не считается; пока цена не введена — строка не проверяется;
     у проведённого документа и без прайс-листа индикации нет. */
  /* виды номенклатуры для фильтра в полосе «Продукты» — как в documents-price-fill */
  var PRODUCT_KINDS = [
    { key: 'product', label: 'Товар' },
    { key: 'item', label: 'Изделие' },
    { key: 'semi', label: 'Полуфабрикат' },
    { key: 'modifier', label: 'Модификатор' }
  ];
  function isProdFilterOpen() {
    var h = document.getElementById('prodFilterMenu');
    return !!(h && window.Menu && window.Menu.isOpen && window.Menu.isOpen(h));
  }
  /* Виды номенклатуры для фильтра — только те, что реально есть в строках «Продуктов» этого
     документа (заказчик 28.12.2026: «фильтр должен отображать реальное состояние строчек и типов,
     которые есть в продуктах»), в порядке PRODUCT_KINDS. */
  function prodFilterItems() {
    var seen = {};
    (state.rows || []).forEach(function (r) { seen[r.kind || 'product'] = true; });
    return PRODUCT_KINDS.filter(function (k) { return !!seen[k.key]; }).map(function (k) {
      return { key: k.key, label: k.label, checked: (state.prodKinds || []).indexOf(k.key) !== -1 };
    });
  }
  function openProdFilterMenu(anchor) {
    var h = document.getElementById('prodFilterMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    window.Menu.open(h, anchor, {
      ariaLabel: 'Фильтр по виду номенклатуры', align: 'end', width: '280px', zIndex: 440,
      checkable: true, markChecked: true, selectAll: true, closeOnReset: false,
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-outlined' },
      defaults: { value: (state.prodKinds || []).slice() },
      items: prodFilterItems()
    });
  }
  /* дата документа в виде числа дней (дд.мм.гггг) — для сравнения с датой начала прайс-листа */
  function dateKey(v) {
    var m = String(v || '').match(/(\d{2})\.(\d{2})\.(\d{4})/);
    return m ? Number(m[3] + m[2] + m[1]) : 0;
  }
  /* прайс-лист есть, только если поставщик — тот, у кого он есть, и на дату документа он действует
     (спека 192813550: смена даты или поставщика пересчитывает сверку сразу; нет прайс-листа — индикаций нет) */
  function hasPriceList() {
    if (detailsValues) {
      var sup = String(detailsValues.supplier || '').trim();
      if (sup && sup !== SUPPLIER) return false;
      var dk = dateKey(detailsValues.date);
      if (dk && dk < dateKey(PL_DATE)) return false;
    }
    for (var i = 0; i < state.rows.length; i++) if (state.rows[i].pl != null) return true;
    return false;
  }
  function dev(r) {
    if (state.readonly || !hasPriceList()) return null;
    if (r.pl == null) return { kind: 'absent' };
    if (r.price == null || r.price === '' || !isFinite(r.price)) return { kind: 'empty' };
    var tol = r.tol == null ? 0 : r.tol;
    var diff = round2(r.price - r.pl);
    var pct = r.pl ? diff / r.pl * 100 : 0;
    var bad = Math.abs(pct) > tol + 1e-9;
    return { kind: 'ok', pl: r.pl, tol: tol, diff: diff, pct: pct, bad: bad };
  }
  function anyBad() {
    for (var i = 0; i < state.rows.length; i++) {
      var d = dev(state.rows[i]);
      if (d && d.kind === 'ok' && d.bad) return true;
    }
    return false;
  }
  function fmtDiff(d) {
    /* процент, потом рубли — как у строки «Допуск: 5 %, ±7,45 ₽» (заказчик 28.12.2026) */
    var sign = d.diff > 0 ? '+' : '';
    var ps = d.pct > 0 ? '+' : '';
    return ps + fmtNum(d.pct, 1, 1) + ' % (' + sign + fmtNum(d.diff, 2, 2) + ' ₽)';
  }
  /* пометка у названия (элемент же якорь подсказки Hint ДС): цена вне прайс-листа — Status ДС
     Filled (Warning) «+6,7 %»; позиции нет в прайс-листе — иконка «i» Button icon ДС (S, Neutral, Text)
     без фона; и она же кнопка подсказки (наведение / фокус / клик) — Hint ДС со строками ниже */
  function markButton(r, d) {
    if (d.kind === 'absent') {
      /* позиции нет в прайс-листе — иконка «i» без фона: Button icon ДС (S, Neutral, Text);
         она же кнопка подсказки (наведение / фокус / клик) — Hint ДС со строками ниже */
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mp-hl ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text';
      b.setAttribute('data-mark-id', String(r.uid));
      b.setAttribute('aria-label', 'Позиции нет в прайс-листе поставщика — подробнее');
      b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' +
        '<span class="material-icons" aria-hidden="true">info</span></span></span>';
      return b;
    }
    var s = el('span', 'mp-hl ds-status ds-status--filled ds-status--warning');
    s.setAttribute('data-mark-id', String(r.uid));
    /* статус отклонения — кнопка перехода к цене; подсказка открывается наведением и фокусом */
    s.setAttribute('role', 'button');
    s.setAttribute('tabindex', '0');
    s.setAttribute('aria-label', 'Отклонение ' + (d.pct > 0 ? '+' : '') + fmtNum(d.pct, 1, 1) + ' % — перейти к цене');
    s.appendChild(el('span', 'ds-status__label', (d.pct > 0 ? '+' : '') + fmtNum(d.pct, 1, 1) + ' %'));
    return s;
  }
  /* подсказка — Hint ДС (ds-hint-content ds-hint-content--group + __block: строки __text):
     у отклонения — цена по прайс-листу, цена в накладной, допуск, отклонение; у позиции вне
     прайс-листа — почему нет расчёта, цена в накладной, пояснение */
  function tipLines(r, d) {
    if (d.kind === 'absent') {
      return [
        'Позиции нет в прайс-листе поставщика',
        'Цена в накладной: ' + fmtMoney(r.price),
        'Отклонение цены по этой позиции не проверяется.'
      ];
    }
    /* три строки (заказчик 28.12.2026: «слишком много информации… сложно считывать»):
       с чем сравниваем → допуск в процентах и рублях → отклонение в процентах и рублях;
       границы допуска в рублях убраны (заказчик 28.12.2026: «оставь только то, что в процентах
       и дельта в рублях в скобках») */
    var tolRub = round2(d.pl * d.tol / 100);
    return [
      'Цена по прайс-листу: ' + fmtMoney(d.pl),
      'Допуск: ' + fmtNum(d.tol, 0, 2) + ' % (±' + fmtMoney(tolRub) + ')',
      'Отклонение: ' + fmtDiff(d)
    ];
  }
  function fillNameLabel(label, r) {
    label.innerHTML = '';
    var wrap = el('span', 'mp-name ds-prod-name');
    /* вид номенклатуры: иконка перед названием — molecules.documents.table-cells */
    if (window.DocumentsTableCells && window.DocumentsTableCells.kindIcon) {
      var ki = window.DocumentsTableCells.kindIcon(r.kind || 'product');
      if (ki) wrap.appendChild(ki);
    }
    wrap.appendChild(el('span', 'mp-name__text', r.name));
    var d = dev(r);
    if (d && (d.kind === 'absent' || (d.kind === 'ok' && d.bad))) wrap.appendChild(markButton(r, d));
    /* PB-8424: меню действий по строке «⋮» после названия позиции — у складских документов
       (у акта приёма услуг вкладки «Продукты» нет) */
    if (state.docType !== 'service') {
      var kb = document.createElement('button');
      kb.type = 'button';
      kb.className = 'mp-rowmenu ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text';
      kb.setAttribute('data-rowmenu-id', String(r.uid));
      kb.setAttribute('aria-haspopup', 'menu');
      kb.setAttribute('aria-label', 'Действия с позицией «' + r.name + '»');
      kb.setAttribute('title', 'Действия с позицией');
      kb.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">more_vert</span></span></span>';
      wrap.appendChild(kb);
    }
    label.appendChild(wrap);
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
    var rows = q ? state.rows.filter(function (r) { return matchesQuery(r, q); }) : state.rows.slice();
    var kinds = state.prodKinds || [];
    if (kinds.length) rows = rows.filter(function (r) { return kinds.indexOf(r.kind || 'product') !== -1; });
    if (state.onlyDev) rows = rows.filter(function (r) { var d = dev(r); return !!(d && d.kind === 'ok' && d.bad); });
    return rows;
  }
  /* позиции с ценой вне прайс-листа (отклонение больше допуска) */
  function badRows() {
    var out = [];
    state.rows.forEach(function (r) { var d = dev(r); if (d && d.kind === 'ok' && d.bad) out.push(r); });
    return out;
  }
  /* Table action header (molecules.documents.table-toolbar): сколько позиций с ценой вне
     прайс-листа + кнопка фильтра «Показать только эти позиции» ↔ «Показать все позиции» */
  function plFilterState() {
    var n = badRows().length;
    var show = n > 0 && !state.readonly && hasPriceList() && state.tab === 'products';
    if (!show) state.onlyDev = false;
    return { n: n, show: show };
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
    for (var i = 0; i < PAT.cols.length; i++) {
      if (PAT.cols[i].key === key && PAT.cols[i].sortable === false) return;
    }
    if (PAT.sort && PAT.sort.key === key) PAT.sort.dir = PAT.sort.dir === 'asc' ? 'desc' : 'asc';
    else PAT.sort = { key: key, dir: 'asc' };
    flushEdit();
    render();
  }
  function patHeadCell(col) {
    /* сортируемость — как в журнале и остальных макетах раздела: у «№» (sortable: false) стрелки и
       сортировки нет (заказчик 28.12.2026) */
    var sortable = col.sortable !== false;
    var active = sortable && PAT.sort && PAT.sort.key === col.key;
    var th = el('div', 'ds-table-header-cell ' + (sortable ? 'th-sort ' : '') + col.cls + (col.num ? ' is-num' : ''));
    th.setAttribute('data-col', col.key);
    if (sortable) {
      th.setAttribute('role', 'button');
      th.setAttribute('tabindex', '0');
      th.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
      if (active) th.setAttribute('aria-sort', PAT.sort.dir === 'asc' ? 'ascending' : 'descending');
    }
    var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
    var ui = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
    var right = el('span', 'ds-text-ui__element-right');
    if (sortable) {
      var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (active ? ' is-on' : ''));
      var glyph = el('span', 'material-icons', active && PAT.sort.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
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
      th.addEventListener('click', function () { togglePatSort(col.key); });
      th.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePatSort(col.key); }
      });
    }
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
    /* контрол ячейки — из профиля ДС: 'input' (Input cell) / 'select' (Select cell) / null — текст */
    var control = state.readonly ? null : (EDITABLE[col.key] || null);
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') +
      (control ? ' ds-element-form-field mp-edit-cell' : '') + (control === 'select' ? ' mp-select-cell' : ''));
    td.setAttribute('data-nav-cell', '');
    td.setAttribute('data-row', String(r.uid));
    td.setAttribute('data-col', col.key);
    if (col.key === 'name') {
      td.tabIndex = -1;
      var boxN = el('div', 'ds-table-content-cell__element');
      var labN = el('span', 'ds-table-content-cell__label');
      fillNameLabel(labN, r);
      boxN.appendChild(labN);
      td.appendChild(boxN);
      return td;
    }
    if (control === 'select') {
      td.tabIndex = 0;
      td.setAttribute('role', 'button');
      td.setAttribute('aria-haspopup', 'listbox');
      td.setAttribute('aria-expanded', 'false');
      td.setAttribute('aria-label', col.title + ': ' + cellText(r, col.key, i));
      var sc = el('div', 'ds-select-cell');
      var inpS = el('div', 'ds-select-cell__input');
      var frameS = el('div', 'ds-select-cell__input-frame');
      frameS.appendChild(el('span', 'ds-select-cell__label', cellText(r, col.key, i)));
      var ico = el('span', 'ds-select-cell__icon');
      var sz = el('span', 'ds-icon-size ds-icon-size--5x');
      var gl = el('span', 'material-icons', 'arrow_drop_down');
      gl.setAttribute('aria-hidden', 'true');
      sz.appendChild(gl);
      ico.appendChild(sz);
      frameS.appendChild(ico);
      inpS.appendChild(frameS);
      sc.appendChild(inpS);
      td.appendChild(sc);
      td.addEventListener('click', function (e) { e.stopPropagation(); openCellMenu(td, r, col); });
      td.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openCellMenu(td, r, col); }
      });
      return td;
    }
    if (control === 'input') {
      td.tabIndex = 0;
      var cell = el('div', 'ds-input-cell');
      var frame = el('div', 'ds-input-cell__frame');
      frame.appendChild(el('span', 'ds-input-cell__label', cellText(r, col.key, i)));
      cell.appendChild(frame);
      td.appendChild(cell);
      td.addEventListener('click', function () { startEdit(td, null); });
      td.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); startEdit(td, null); }
      });
    } else {
      td.tabIndex = -1;
      var box = el('div', 'ds-table-content-cell__element');
      box.appendChild(el('span', 'ds-table-content-cell__label', cellText(r, col.key, i)));
      td.appendChild(box);
    }
    return td;
  }
  /* Select cell: меню выбора из molecules.base.menu (хост #cellMenu), выбор — сразу в строку */
  var cellMenuTarget = null;
  function openCellMenu(td, r, col) {
    var h = document.getElementById('cellMenu');
    var opts = cellOptions(col.key);
    if (!h || !window.Menu || !opts.length) return;
    cellMenuTarget = { uid: r.uid, key: col.key };
    window.Menu.open(h, td, {
      ariaLabel: col.title, align: 'end', closeOnSelect: true, markChecked: true,
      defaults: { value: r[col.key] || '' },
      items: opts.map(function (v) { return { key: v, label: v, checked: r[col.key] === v }; })
    });
    td.setAttribute('aria-expanded', 'true');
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
      var filtered = String(state.query || '').trim() || (state.prodKinds || []).length;
      var emptyText = state.rows.length === 0
        ? 'Добавьте продукты'
        : (filtered ? 'По запросу ничего не найдено' : 'Добавьте продукты');
      tableEmptyState(tb, 'empty-search.svg', emptyText);
      return;
    }
    var cols = patCols();
    rows.forEach(function (r, i) {
      var isSel = !state.readonly && !!state.selected[String(r.uid)];
      var dRow = dev(r);
      /* жёлтый фон строки — только у позиции с отклонением цены; у позиции вне прайс-листа фон обычный (ТЗ: расхождения по цене нет, сравнивать не с чем) */
      var warnCls = dRow && dRow.kind === 'ok' && dRow.bad ? ' mp-hl-row' : '';
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') + warnCls +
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
  function tabsFor() {
    if (state.docType === 'service') {
      return [
        { id: 'details',  elId: 'tabDetails',  label: 'Детали' },
        { id: 'products', elId: 'tabProducts', label: 'Услуги' },
        { id: 'edo',      elId: 'tabEdo',      label: 'ЭДО' }
      ];
    }
    return MASS_TABS;
  }
  function headerInput() {
    /* состав шапки — из продуктовых правил molecules.documents.header-content: карточка черновика ПН
       (draft-standard) — стрелка назад, статус, поиск, «Сохранить» / «Провести», меню ⋮ */
    var svc = state.docType === 'service';
    return {
      mode: state.readonly ? 'view' : 'edit',
      type: svc ? 'service-acceptance' : 'purchase-invoice',
      number: svc ? ACT_NUM : PN_NUM,
      status: state.readonly ? 'posted' : 'draft',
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
      profile: 'card', items: tabsFor(), active: state.tab, counters: false, ariaLabel: 'Документ'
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
  /* ── «Провести»: предупреждение, если цена позиции выходит за допустимое отклонение (PB-8307).
     Текст предупреждения — из спеки 192813550; вопрос ревью 192819633 (варианты предупреждения) открыт,
     поэтому поведение — как в спеке: Отмена · Провести; после подтверждения документ проведён. ── */
  var POST_WARN = 'В документе присутствуют позиции, отклонение цены которых выходит за пределы допустимых пределов.';
  function applyPostDialog() {
    var host = document.getElementById('postDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.apply(host, {
      profile: 'post-invoice',
      description: POST_WARN
    });
  }
  /* счётчик позиций для предупреждения при проведении: таблицу в окне не дублируем (она уже есть
     на экране «Продукты»); отклонение считается в обе стороны, поэтому направление не выделяем —
     только сколько позиций с отклонением из всех позиций документа */
  function postSummary() {
    return 'Позиций с отклонением цены: ' + badRows().length + ' из\u00A0' + state.rows.length + '.';
  }
  function doPost() {
    if (state.readonly) return;
    flushEdit();
    if (state.docType !== 'service' && anyBad()) {
      var host = document.getElementById('postDialog');
      if (host && window.DocumentsAlertDialog) {
        window.DocumentsAlertDialog.setDescription(host, POST_WARN + '\n' + postSummary());
        window.DocumentsAlertDialog.open(host);
        var dlg = host.querySelector('.ds-dialog-view');
        if (dlg) { try { dlg.focus(); } catch (e) {} }
      }
      return;
    }
    confirmPost();
  }
  function confirmPost() {
    var host = document.getElementById('postDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(host, 'confirm');
    if (state.readonly) return;
    state.readonly = true;
    state.selected = {};
    lastCheckedUid = null;
    applyHeader();
    render();
    showSnack('Документ проведён', !!story.on);
  }
  function doSave() {
    if (state.readonly) return;
    flushEdit();
    showSnack('Изменения сохранены', !!story.on);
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
    var svc = state.docType === 'service';
    var num = svc ? ACT_NUM : PN_NUM;
    return {
      date: DOC_DATE, number: num,
      address: DETAILS_ADDRESS,
      supplier: SUPPLIER, warehouse: WH_NAME,
      vatInvoice: 'СФ-0212-' + num, vatDate: DOC_DATE,
      incomingNumber: 'ВХ-' + num, ttn: '003-0000' + num,
      paymentAccountNumber: '002-047', orderNumber: '002-047',
      comment: svc ? 'Услуги по договору' : 'Поставка недели 50'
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
      if (pane) pane.hidden = state.tab !== t.key || (t.key === 'marking' && state.docType === 'service');
    });
  }
  function renderBar() {
    var host = document.getElementById('tblBar');
    if (!host || !window.DocumentsTableToolbar) return;
    var svc = state.docType === 'service';
    var n = selectedCount();
    var showSel = n > 0 && !state.readonly;
    var plf = plFilterState();
    var actions = [];
    if (!showSel) {
      if (!svc) actions.push({
        key: 'filter', action: 'filter', label: 'Фильтр по виду номенклатуры', style: 'neutral-outlined', iconOnly: true, size: 's',
        icon: { source: 'material', name: 'filter_list' }, elId: 'btnProdFilter', disabled: state.rows.length === 0,
        ariaLabel: 'Фильтр по виду номенклатуры', title: state.rows.length ? 'Фильтр по виду номенклатуры' : 'Фильтр недоступен: в накладной нет продуктов',
        attrs: { 'aria-haspopup': 'menu', 'aria-expanded': isProdFilterOpen() ? 'true' : 'false' }
      });
      actions.push(svc
        ? { key: 'add-service', action: 'add-service', label: 'Услуга', style: 'neutral-outlined', size: 's',
            icon: { source: 'material', name: 'add' }, iconPosition: 'left', priority: 10,
            elId: 'btnAddService', disabled: state.readonly, title: state.readonly ? READONLY_TIP : '' }
        : { key: 'add-product', action: 'add-product', label: 'Продукт', style: 'neutral-outlined', size: 's',
            icon: { source: 'material', name: 'add' }, iconPosition: 'left', priority: 10,
            elId: 'btnAddProduct', disabled: state.readonly, title: state.readonly ? READONLY_TIP : '' });
    }
    window.DocumentsTableToolbar.apply(host, {
      profile: 'table', title: svc ? 'Услуги' : 'Продукты', mode: showSel ? 'selection' : 'default', count: n,
      parts: { title: true, after: plf.show, filters: false, chips: false, selection: true, actions: true },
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
    if (plf.show) fillPlAfterTitle(host, plf.n);
    syncProdFilterDot();
  }
  /* слот «После заголовка» полосы таблицы: Divider и Slide toggle ДС «Только отклонения»
     (как «Показывать удалённые» в «Счетах»); слот принимает узлы DOM, поэтому кладём их после
     отрисовки полосы */
  /* фильтр по виду номенклатуры применён — на кнопке-иконке фильтра точка Badge ДС (ds-badge--point,
     accent — как у фильтра в шапке столбца в других прототипах раздела) */
  function syncProdFilterDot() {
    var btn = document.getElementById('btnProdFilter');
    if (!btn) return;
    var on = (state.prodKinds || []).length > 0;
    var dot = btn.querySelector('.filter-dot');
    if (!dot) {
      dot = el('span', 'ds-badge ds-badge--point ds-badge--accent filter-dot');
      dot.setAttribute('aria-hidden', 'true');
      btn.appendChild(dot);
    }
    dot.hidden = !on;
    btn.title = on ? 'Фильтр по виду номенклатуры — применён' : 'Фильтр по виду номенклатуры';
  }
  function fillPlAfterTitle(host, nBad) {
    var afterSlot = host.querySelector('[data-tt-slot="afterTitle"]');
    if (!afterSlot) return;
    afterSlot.innerHTML = '';
    afterSlot.appendChild(el('span', 'ds-divider tha__divider'));
    var toggle = document.createElement('label');
    toggle.className = 'ds-slide-toggle tha__toggle';
    toggle.innerHTML = '<span class="ds-slide-toggle__row">' +
      '<input class="ds-slide-toggle__input" type="checkbox" id="plOnlyDev"' + (state.onlyDev ? ' checked' : '') + '>' +
      '<span class="ds-slide-toggle__track"></span>' +
      '<span class="ds-slide-toggle__title">Только отклонения</span></span>';
    var inp = toggle.querySelector('#plOnlyDev');
    inp.addEventListener('change', function () {
      state.onlyDev = inp.checked;
      /* как при поиске: набор видимых строк изменился — отметки сбрасываем, чтобы под удаление не попали скрытые строки */
      state.selected = {};
      lastCheckedUid = null;
      render();
    });
    afterSlot.appendChild(toggle);
  }

  function render() {
    hideCheckHint();
    EDITABLE = editMap();
    renderHeaderState();
    renderTabs();
    renderDetails();
    renderBar();
    buildHeader();
    buildBody();
    fitNumCol();
    buildFooter();
    syncTableSticky();
  }

  /* Колонка «№» — ширина по контенту (заказчик 28.12.2026): меряем самую широкую ячейку (шапка и
     строки с номерами) и ставим эту ширину одинаковой во всех строках; ручной ресайз важнее */
  function fitNumCol() {
    if (PAT.widths && PAT.widths.num) return;
    var nodes = document.querySelectorAll('#tbl [data-col="num"]');
    if (!nodes.length) return;
    var i, max = 0;
    for (i = 0; i < nodes.length; i++) { nodes[i].style.width = ''; nodes[i].style.minWidth = ''; }
    for (i = 0; i < nodes.length; i++) {
      var w = nodes[i].getBoundingClientRect().width;
      if (w > max) max = w;
    }
    max = Math.ceil(max);
    for (i = 0; i < nodes.length; i++) {
      nodes[i].style.width = max + 'px';
      nodes[i].style.minWidth = max + 'px';
    }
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
    var src = state.docType === 'service' ? SERVICES : PRODUCTS;
    var t = src[state.rows.length % src.length];
    var r = copy(t);
    r.uid = ++rowSeq;
    r.wh = WH_NAME;
    state.rows.push(r);
    render();
    /* фокус остаётся на «+ Продукт»: кнопка перерисовывается вместе с таблицей, без этого фокус падал в body */
    var againBtn = document.getElementById(state.docType === 'service' ? 'btnAddService' : 'btnAddProduct');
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
    } else if (key === 'vat') {
      row.vat = v > 100 ? 100 : Math.round(v);
    } else {
      return false;
    }
    return true;
  }
  /* текущее значение ячейки для начала правки (клик/Enter) — в поле ввода без форматирования */
  function editRaw(r, key) {
    if (!r) return '';
    if (key === 'vat') return String(r.vat == null ? '' : r.vat);
    return String(r[key] == null ? '' : r[key]);
  }
  /* клик по статусу отклонения — к ячейке «Цена»: колонок много, «Цена» (12-я) уходит за горизонтальный
     скролл, поэтому статус у названия доводит до нужной ячейки — таблица прокручивается к «Цене» и ячейка
     открывается на правку (колонка остаётся на своём 12-м месте; заказчик 28.12.2026: «мне идея понравилась,
     реально кажется удобно») */
  function goToPriceEdit(r) {
    if (!r || state.readonly) return;
    var rowEl = document.querySelector('#tbody .ds-table-content-row[data-row-id="' + r.uid + '"]');
    if (!rowEl) return;
    var td = rowEl.querySelector('.c-price');
    if (!td) return;
    var sc = document.getElementById('tbl');
    if (sc) {
      var scRect = sc.getBoundingClientRect();
      var tdRect = td.getBoundingClientRect();
      var shift = (tdRect.left - scRect.left) + tdRect.width / 2 - scRect.width / 2;
      sc.scrollLeft = Math.max(0, Math.round(sc.scrollLeft + shift));
      syncTableSticky();
    }
    hideTip();
    startEdit(td, null);
  }
  function startEdit(cell, ch) {
    if (state.readonly || edit) return;
    var key = cell.getAttribute('data-col');
    if (EDITABLE[key] !== 'input') return;
    var ic = cell.querySelector('.ds-input-cell');
    var frame = cell.querySelector('.ds-input-cell__frame');
    if (!ic || !frame) return;
    ic.classList.remove('ds-input-cell--error');
    var rowE = rowById(cell.getAttribute('data-row'));
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'ds-input-cell__label mp-cell-input';
    inp.value = (ch === null || ch === undefined) ? editRaw(rowE, key) : ch;
    inp.autocomplete = 'off';
    inp.setAttribute('inputmode', 'decimal');
    inp.setAttribute('aria-label', key === 'qty' ? 'Количество фасовок' : key === 'fact' ? 'Фактическое количество' : key === 'vat' ? 'Ставка НДС' : 'Цена');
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
  function tryCommitEdit(keepPriceTip) {
    if (!edit) return true;
    var cur = edit;
    if (!commitValue(cur.uid, cur.key, cur.input.value)) {
      var ic = cur.cell.querySelector('.ds-input-cell');
      if (ic) ic.classList.add('ds-input-cell--error');
      return false;
    }
    edit = null;
    var done = cur;
    render();
    if (done.key === 'price' && keepPriceTip) {
      /* после правки цены подсказка у ячейки «Цена» — с новыми цифрами (или закрывается, если в допуске);
         следующий кадр — после переноса фокуса (он закрывает подсказку) */
      requestAnimationFrame(function () {
        var rowF = rowById(done.uid);
        var dF = rowF ? dev(rowF) : null;
        var tdF = document.querySelector('#tbody .ds-table-content-row[data-row-id="' + done.uid + '"] .c-price');
        if (tdF && dF && dF.kind === 'ok' && dF.bad) showTip(rowF, tdF);
        else hideTip();
      });
    } else {
      hideTip();
    }
    return true;
  }
  function cancelEdit() {
    if (!edit) return;
    var cur = edit;
    edit = null;
    hideTip();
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
      if (tryCommitEdit(true)) focusTabFrom(cur.uid, cur.key, e.shiftKey ? -1 : 1);
      return;
    }
    if (key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (tryCommitEdit(true)) focusSignificantFrom(cur.uid, cur.key, 1);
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
      if (tryCommitEdit(true)) moveFromCoords(cur.uid, cur.key, key);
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
    /* пометка у названия (Status ДС — не кнопка): Enter и Пробел открывают подсказку */
    var mkKey = t.closest('.mp-hl');
    if (mkKey) {
      if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
        e.preventDefault();
        var mkRow = rowById(+mkKey.getAttribute('data-mark-id'));
        var mkDev = mkRow ? dev(mkRow) : null;
        if (mkDev && mkDev.kind === 'ok' && mkDev.bad) goToPriceEdit(mkRow);
        else showTip(mkRow, mkKey);
      }
      return;
    }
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
    if (EDITABLE[col] === 'input') {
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
  /* ── подсказка к позиции (Hint ДС; короткая — по комментариям ревью 25.12) ───────────── */
  var tipEl = null, tipRid = null, tipHideTimer = null;
  function ensureTip() {
    if (tipEl && tipEl.parentNode) return tipEl;
    var h = el('div', 'ds-hint-container mp-pop');
    h.id = 'mpTip';
    h.setAttribute('role', 'tooltip');
    h.hidden = true;
    var arrow = el('span', 'ds-hint-container__arrow');
    arrow.setAttribute('aria-hidden', 'true');
    var body = el('div', 'ds-hint-container__body');
    var content = el('div', 'ds-hint-content ds-hint-content--group');
    var block = el('span', 'ds-hint-content__block');
    content.appendChild(block);
    body.appendChild(content);
    h.appendChild(arrow);
    h.appendChild(body);
    document.body.appendChild(h);
    h._arrow = arrow;
    h._block = block;
    h.addEventListener('mouseenter', function () { cancelTipHide(); });
    h.addEventListener('mouseleave', function () { scheduleTipHide(); });
    tipEl = h;
    return h;
  }
  function cancelTipHide() { if (tipHideTimer) { clearTimeout(tipHideTimer); tipHideTimer = null; } }
  function hideTip() {
    cancelTipHide();
    tipRid = null;
    if (tipEl && !tipEl.hidden) tipEl.hidden = true;
  }
  function scheduleTipHide() {
    cancelTipHide();
    tipHideTimer = setTimeout(function () { tipHideTimer = null; hideTip(); }, 140);
  }
  function showTip(r, anchor) {
    if (!r || !anchor) return;
    var d = dev(r);
    if (!d || (d.kind === 'ok' && !d.bad)) return;
    var t = ensureTip();
    cancelTipHide();
    t._block.innerHTML = '';
    tipLines(r, d).forEach(function (line) { t._block.appendChild(el('span', 'ds-hint-content__text', line)); });
    t.hidden = false;
    tipRid = r.uid;
    var hr = t.getBoundingClientRect();
    var ar = anchor.getBoundingClientRect();
    var gap = 8;
    var below = ar.bottom + gap + hr.height <= window.innerHeight - 8;
    var top = below ? ar.bottom + gap : ar.top - gap - hr.height;
    top = Math.max(8, top);
    var left = ar.left + ar.width / 2 - hr.width / 2;
    left = Math.max(8, Math.min(window.innerWidth - hr.width - 8, left));
    t.style.left = Math.round(left) + 'px';
    t.style.top = Math.round(top) + 'px';
    t._arrow.className = 'ds-hint-container__arrow ' + (below ? 'ds-hint-container__arrow--up' : 'ds-hint-container__arrow--down');
    t.classList.toggle('ds-hint-container--up', below);
    t.classList.toggle('ds-hint-container--down', !below);
    if (below) t.insertBefore(t._arrow, t.firstChild); else t.appendChild(t._arrow);
    var cx = ar.left + ar.width / 2;
    var shift = Math.round(cx - (left + hr.width / 2));
    var maxShift = Math.max(0, Math.round(hr.width / 2 - 16));
    shift = Math.max(-maxShift, Math.min(maxShift, shift));
    t._arrow.style.transform = shift ? 'translateX(' + shift + 'px)' : '';
  }
  function rowById(id) {
    for (var i = 0; i < state.rows.length; i++) if (String(state.rows[i].uid) === String(id)) return state.rows[i];
    return null;
  }
  function showTipRow(id) {
    var mk = document.querySelector('#tbody .mp-hl[data-mark-id="' + id + '"]');
    var r = rowById(id);
    if (mk && r) showTip(r, mk);
  }

  /* ── PB-8424: меню строки «⋮» — «Элемент номенклатуры» / «Движение товара» ──────────────
     Пункт «Движение товара» — при фича-флаге GoodsMove (ModuleId 21156009) и праве
     «Просмотр складских остатков» (VIEW_INVENTORY); без них — только «Элемент номенклатуры». */
  function canMove() { return state.docType !== 'service' && state.goodsMove && state.viewInventory; }
  function rowMenuItems() {
    var items = [{ key: 'nomenclature', label: 'Элемент номенклатуры', icon: 'package' }];
    if (canMove()) items.push({ key: 'movement', label: 'Движение товара', icon: 'show_chart' });
    return items;
  }
  /* «откроется на другой странице / в новой вкладке браузера» — акцентная open_in_new справа после
     подписи пункта (у «Элемента номенклатуры» и «Движения товара» — обе ссылки); Menu ДС правой
     иконки пункта не имеет, поэтому дописываем её в отрисованное меню */
  function decorateRowMenu() {
    var items = document.querySelectorAll('#colsMenu .ds-menu-item[data-mn-key]');
    for (var i = 0; i < items.length; i++) {
      var key = items[i].getAttribute('data-mn-key');
      if (key !== 'nomenclature' && key !== 'movement') continue;
      if (items[i].querySelector('.ds-menu-item__element-right')) continue;
      /* правый слот пункта Menu ДС (ds-menu-item__element-right + ds-menu-item__icon): стрелка
         перехода — акцентная open_in_new; сам слот и иконка — классы и токены ДС */
      var right = el('span', 'ds-menu-item__element-right');
      right.setAttribute('aria-hidden', 'true');
      var ico = el('span', 'ds-menu-item__icon');
      ico.innerHTML = '<span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">open_in_new</span></span>';
      right.appendChild(ico);
      items[i].appendChild(right);
      items[i].setAttribute('title', 'Откроется в новой вкладке браузера');
    }
  }
  function openRowMenu(r, anchor) {
    var h = document.getElementById('colsMenu');
    if (!h || !window.Menu || !anchor) return;
    state.menuRow = r ? r.uid : null;
    anchor.classList.add('is-on');
    h.classList.add('mp-rm-open');
    window.Menu.open(h, anchor, {
      ariaLabel: 'Действия с позицией', align: 'end', closeOnSelect: true,
      width: '288px', /* чуть шире базовых 240: подпись «Элемент номенклатуры» + правая иконка в одну строку */
      items: rowMenuItems()
    });
  }
  function clearRowMenuMarks() {
    var bs = document.querySelectorAll('#tbody .mp-rowmenu.is-on');
    for (var i = 0; i < bs.length; i++) bs[i].classList.remove('is-on');
    var h = document.getElementById('colsMenu');
    if (h) h.classList.remove('mp-rm-open');
  }
  /* PB-8424: пункты меню строки «⋮» — ссылки, которые открываются в новой вкладке браузера:
     «Элемент номенклатуры» — карточка позиции, «Движение товара» — отчёт с параметрами документа.
     Новая вкладка — этот же прототип с экраном item / movement и позицией строки (row). */
  function urlParam(name) {
    var m = location.search.match(new RegExp('[?&]' + name + '=([^&]+)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  function pageUrl(st, uid) {
    return location.href.split('#')[0].split('?')[0] + '?state=' + st + '&row=' + encodeURIComponent(uid);
  }
  function openInNewTab(st, uid) {
    var w = window.open(pageUrl(st, uid), '_blank');
    if (w && w.focus) { try { w.focus(); } catch (e) {} }
  }
  /* экран отчёта «Движение товара» (state=movement — новая вкладка из меню «⋮») */
  var MV_COLS = [
    { key: 'date', title: 'Дата', cls: 'c-date' },
    { key: 'doc', title: 'Документ', cls: 'c-doc' },
    { key: 'op', title: 'Операция', cls: 'c-op' },
    { key: 'in', title: 'Приход', cls: 'c-num', num: true },
    { key: 'out', title: 'Расход', cls: 'c-num', num: true },
    { key: 'rest', title: 'Остаток', cls: 'c-num', num: true }
  ];
  function mvHeadCell(col) {
    var th = el('div', 'ds-table-header-cell ' + col.cls + (col.num ? ' is-num' : ''));
    th.setAttribute('data-col', col.key);
    var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
    var ui = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
    ui.appendChild(content);
    ec.appendChild(ui);
    th.appendChild(ec);
    return th;
  }
  function mvCell(data, col) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
    var box = el('div', 'ds-table-content-cell__element');
    box.appendChild(el('span', 'ds-table-content-cell__label', data[col.key]));
    td.appendChild(box);
    return td;
  }
  /* параметры экрана — organisms.base.requisites: поля только чтение, type: 'static', без своих
     секций и оформления (оформление страниц других разделов не выдумываем) */
  function renderParams(hostId, fields) {
    var host = document.getElementById(hostId);
    if (!host || !window.Requisites) return;
    window.Requisites.render(host, { readonly: true, flat: true, columns: 2, sections: [{ key: 'main', fields: fields }] });
  }
  function openMovement(r, empty) {
    if (!r) return;
    renderParams('moveParams', [
      { id: 'product', type: 'static', label: 'Товар', value: r.name },
      { id: 'restaurant', type: 'static', label: 'Ресторан', value: 'Все рестораны (5)' },
      { id: 'warehouse', type: 'static', label: 'Склад', value: 'Основной' },
      { id: 'period', type: 'static', label: 'Период', value: DOC_DATE }
    ]);
    var tbl = document.getElementById('mvTbl');
    var emp = document.getElementById('mvEmpty');
    if (emp) emp.hidden = !empty;
    if (tbl) tbl.hidden = !!empty;
    if (!empty) {
      var head = document.getElementById('mvHead');
      var body = document.getElementById('mvBody');
      head.innerHTML = '';
      MV_COLS.forEach(function (c) { head.appendChild(mvHeadCell(c)); });
      body.innerHTML = '';
      var row = el('div', 'ds-table-content-row is-last');
      var data = {
        date: DOC_DATE, doc: 'Приходная накладная № ' + PN_NUM, op: 'Приход',
        'in': qtyUnitText(fmtQty(r.qty), r), 'out': '—', rest: qtyUnitText(fmtQty(r.qty), r)
      };
      MV_COLS.forEach(function (c) { row.appendChild(mvCell(data, c)); });
      body.appendChild(row);
    }
    var d = document.getElementById('pageDoc');
    if (d) d.hidden = true;
    var m = document.getElementById('pageMove');
    if (m) m.hidden = false;
    var it = document.getElementById('pageItem');
    if (it) it.hidden = true;
    var f = document.getElementById('tblFooter');
    if (f) f.hidden = true;
    document.body.classList.remove('mp-pf-on');
    syncPanelTop();
  }
  /* PB-8424: «Элемент номенклатуры» — ссылка на карточку элемента номенклатуры (открывается в новом
     окне браузера); в прототипе имитируется экраном #pageItem с данными позиции строки */
  function openItem(r) {
    if (!r) return;
    renderParams('itemParams', [
      { id: 'name', type: 'static', label: 'Название', value: r.name },
      { id: 'code', type: 'static', label: 'Код поставщика', value: r.code || '—' },
      { id: 'art', type: 'static', label: 'Артикул поставщика', value: r.art || '—' },
      { id: 'sup', type: 'static', label: 'Название позиции поставщика', value: r.sup || '—' },
      { id: 'unit', type: 'static', label: 'Базовая единица', value: r.unit || '—' },
      { id: 'pack', type: 'static', label: 'Фасовка', value: r.pack != null ? qtyUnitText(String(r.pack), r) : '—' }
    ]);
    var d = document.getElementById('pageDoc');
    if (d) d.hidden = true;
    var m = document.getElementById('pageMove');
    if (m) m.hidden = true;
    var it = document.getElementById('pageItem');
    if (it) it.hidden = false;
    var f = document.getElementById('tblFooter');
    if (f) f.hidden = true;
    document.body.classList.remove('mp-pf-on');
    syncPanelTop();
  }
  function goBackFromMove() {
    var back = state.moveFrom || 'default';
    state.moveFrom = null;
    if (window.DSReview && typeof window.DSReview.setState === 'function') window.DSReview.setState(back);
    else applyState(back);
  }

  function closeRowMenu() {
    var h = document.getElementById('colsMenu');
    if (h && window.Menu && window.Menu.isOpen && window.Menu.isOpen(h)) window.Menu.close(h, 'state');
    clearRowMenuMarks();
  }
  function showDocPage() {
    var d = document.getElementById('pageDoc');
    var m = document.getElementById('pageMove');
    var it = document.getElementById('pageItem');
    if (d) d.hidden = false;
    if (m) m.hidden = true;
    if (it) it.hidden = true;
  }
  function resetToDefaults() {
    edit = null;
    var dialogHost = document.getElementById('deleteDialog');
    if (dialogHost && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(dialogHost, 'state');
    var postHost0 = document.getElementById('postDialog');
    if (postHost0 && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(postHost0, 'state');
    closeRowMenu();
    showDocPage();
    state.docType = 'purchase';
    state.rows = baseRows();
    state.selected = {};
    lastCheckedUid = null;
    state.readonly = false;
    state.rights = 'edit';
    state.goodsMove = true;
    state.viewInventory = true;
    state.menuRow = null;
    state.moveRowId = null;
    state.itemRowId = null;
    state.onlyDev = false;
    state.prodKinds = [];
    state.moveFrom = null;
    state.tab = 'products';
    state.dialogOpen = false;
    state.query = '';
    detailsValues = detailsBaseValues();
    if (searchUi) searchUi.reset();
    rowSeq = 4;
    dialogOpener = null;
    hideSnack();
  }
  function applyState(id, fromStory) {
    hideTip();
    if (!fromStory) stopStory();
    var prev = screenState;
    var keepMoveRow = state.moveRowId || state.menuRow || 1;
    screenState = id;
    resetToDefaults();
    if (STORY[id] || id === 'story') { startStory(STORY[id] ? id : STORY_DEFAULT); return; }
    if (id === 'highlighted' || id === 'filtered') {
      state.rows = manyRows();
      if (id === 'filtered') state.onlyDev = true;
    } else if (id === 'outofpl' || id === 'posted' || id === 'norights') {
      state.rows = devRows();
    } else if (id === 'many-post') {
      state.rows = manyMoreRows();
    } else if (id === 'fixed') {
      /* цену исправили вручную: 159 → 149 (по прайс-листу) — у позиции нет ни статуса, ни жёлтого фона */
      state.rows = manyRows();
      if (state.rows[0]) state.rows[0].price = state.rows[0].pl;
    } else if (id === 'dateearly') {
      /* дата документа раньше начала прайс-листа (01.12.2026) — на дату прайс-лист не действует, сверки нет */
      state.rows = manyRows();
      detailsValues.date = '10.11.2026';
      state.tab = 'details';
    } else if (id === 'empty') {
      /* пустая накладная — 0 позиций: в таблице пустое состояние, тумблера и итогов нет */
      state.rows = [];
    } else if (id === 'onedev-post') {
      /* одно отклонение — окно проведения со счётчиком «1 из 4» (мало контента) */
      state.rows = devRows();
    } else if (id === 'nopricelist') {
      state.rows = devRows();
      state.rows.forEach(function (r) { r.pl = null; r.tol = null; });
    } else if (id === 'serviceact') {
      state.docType = 'service';
      state.rows = baseRows();
      state.rows.forEach(function (r) { if (r.uid === 1 && r.price == null) r.price = 3200; });
    } else if (id === 'nomove') {
      state.goodsMove = false;
    } else if (id === 'movement' || id === 'movement-empty') {
      state.moveFrom = (prev === 'menu' || prev === 'nomove' || prev === 'item' || prev === 'movement' || prev === 'movement-empty') ? 'default' : (prev || 'default');
      state.moveRowId = urlParam('row') || keepMoveRow;
    } else if (id === 'item') {
      state.moveFrom = (prev === 'menu' || prev === 'nomove' || prev === 'movement' || prev === 'movement-empty' || prev === 'item') ? 'default' : (prev || 'default');
      state.itemRowId = urlParam('row') || keepMoveRow;
    }
    if (id === 'posted') state.readonly = true;
    if (id === 'norights') state.rights = 'none';
    applyHeader();
    applyTabs();
    render();
    if (id === 'highlighted') showTipRow(1);
    else if (id === 'outofpl') showTipRow(4);
    else if (id === 'norights') showTipRow(1);
    else if (id === 'menu' || id === 'nomove') {
      var anchor = document.querySelector('#tbody .mp-rowmenu[data-rowmenu-id="1"]');
      openRowMenu(rowById(1), anchor);
    } else if (id === 'movement' || id === 'movement-empty') {
      openMovement(rowById(state.moveRowId || 1), id === 'movement-empty');
    } else if (id === 'item') {
      openItem(rowById(state.itemRowId || 1));
    } else if (id === 'many-post' || id === 'onedev-post') {
      doPost();
    }
    syncPanelTop();
  }

  /* ── экран story «Прогон сценариев» ────────────────────────────────────────
     Строка шагов — между шапкой ревью (.dsr-bar) и макетом (.dsr-chrome + #panel), вне макета:
     без фона и рамки; пункт — точка, номер, подпись. Клик по пункту проходит шаги 1…N и встаёт
     на паузу; ▶ в .dsr-bar запускает автопрогон по кругу, ■ — пауза, ↻ — заново. */
  var story = { on: false, i: 0, timer: null, paused: true, id: 'story-price' };
  /* Сценарий Бухгалтера: накладная без отклонений → цены вне прайс-листа (жёлтая строка и значок) →
     подсказка → меню «⋮» → «Элемент номенклатуры» (карточка в новом окне) → отчёт «Движение
     товара» → назад → нет прайс-листа → документ проведён. */
  var STORY = {
    'story-price': {
      role: 'Бухгалтер', title: 'Проверить цены перед проведением накладной',
      goal: 'увидеть позиции с ценой вне прайс-листа, исправить цену и провести документ',
      steps: [
        { ms: 2400, cue: 'Накладная без отклонений', run: function () { storyReset(); } },
        { ms: 3000, cue: 'Цены вне прайс-листа — статус «+6,7 %» у названия и тумблер «Только отклонения»', run: function () { storyHighlight(); } },
        { ms: 3000, cue: 'Наведение на статус — подсказка с прайс-листом', run: function () { storyTip(); } },
        { ms: 2800, cue: 'Цену исправили — статус и жёлтый фон у позиции исчезли', run: function () { storyFixed(); } },
        { ms: 2800, cue: 'Тумблер «Только отклонения» — в таблице только отклонения', run: function () { storyFilter(); } },
        { ms: 2600, cue: 'Меню «⋮» строки — «Элемент номенклатуры» и «Движение товара»', run: function () { storyMenu(); } },
        { ms: 2800, cue: 'Сменили дату документа — прайс-лист на дату не действует, сверки нет', run: function () { storyDateEarly(); } },
        { ms: 2800, cue: 'Позиции нет в прайс-листе — иконка «i» без фона', run: function () { storyOutOfPl(); } },
        { ms: 2600, cue: 'У поставщика нет прайс-листа — индикации нет', run: function () { storyNoPriceList(); } },
        { ms: 2600, cue: 'Документ проведён — индикации нет', run: function () { storyPosted(); } },
        { ms: 2800, cue: 'Одно отклонение — окно проведения: «Позиций с отклонением цены: 1 из 4.»', run: function () { storyOneDev(); } },
        { ms: 2600, cue: 'В накладной нет позиций — пустое состояние', run: function () { storyEmpty(); } }
      ]
    },
    'story-store': {
      role: 'Кладовщик', title: 'Принять товар: позиция вне прайс-листа',
      goal: 'принять товар и увидеть, по каким позициям нет цены в прайс-листе поставщика',
      steps: [
        { ms: 2600, cue: 'Накладная к приёмке: цены в пределах допуска — индикаций нет', run: function () { storyReset(); } },
        { ms: 3200, cue: 'Позиция вне прайс-листа — иконка «i» без фона, строка обычная', run: function () { storyOutOfPl(); } },
        { ms: 2600, cue: 'Документ проведён — индикаций нет', run: function () { storyPosted(); } }
      ]
    },
    'story-purchase': {
      role: 'Менеджер по закупкам', title: 'Разобрать отклонения цен перед проведением',
      goal: 'найти позиции с ценой вне прайс-листа, отфильтровать их и перейти к движению товара',
      steps: [
        { ms: 3000, cue: 'Накладная: цены вне прайс-листа — статусы и жёлтые строки', run: function () { storyHighlight(); } },
        { ms: 2800, cue: 'Тумблер «Только отклонения» — в таблице только проблемные', run: function () { storyFilter(); } },
        { ms: 2800, cue: 'Меню «⋮» строки — «Элемент номенклатуры» и «Движение товара»', run: function () { storyMenu(); } },
        { ms: 3000, cue: 'Много отклонений — окно проведения: «Позиций с отклонением цены: 24 из 30.»', run: function () { storyManyPost(); } },
        { ms: 2600, cue: 'Документ проведён — индикаций нет', run: function () { storyPosted(); } }
      ]
    },
    'story-audit': {
      role: 'Просмотрщик / аудитор', title: 'Проведённая накладная: подсветки нет, переходы остаются',
      goal: 'проверить проведённый документ и перейти к движению товара',
      steps: [
        { ms: 2800, cue: 'Проведённая накладная — подсветки, статусов и тумблера нет', run: function () { storyPosted(); } },
        { ms: 3000, cue: 'Меню «⋮» в проведённом документе — «Элемент номенклатуры» и «Движение товара»', run: function () { storyMenu(); } }
      ]
    }
  };
  var STORY_DEFAULT = 'story-price';
  function storyById(id) { return STORY[id] || STORY[STORY_DEFAULT]; }
  function storySteps() { return storyById(story.id).steps; }
  function storyClick(sel) { var e = document.querySelector(sel); if (e) e.click(); }
  function storyReset() { applyState('default', true); }
  function storyHighlight() { applyState('highlighted', true); hideTip(); }
  function storyTip() { showTipRow(1); }
  function storyFilter() { applyState('filtered', true); }
  /* меню открывается после того, как завершится клик по шагу сценария (иначе клик «снаружи»
     сразу закрывает только что открытое меню) */
  function storyMenu() {
    applyState('menu', true);
    setTimeout(function () {
      if (story.on && screenState === 'menu') applyState('menu', true);
    }, 0);
  }
  function storyItem() { applyState('item', true); }
  function storyMovement() { applyState('movement', true); }
  function storyBack() { applyState('default', true); }
  function storyFixed() { applyState('fixed', true); }
  function storyDateEarly() { applyState('dateearly', true); }
  function storyOutOfPl() { applyState('outofpl', true); }
  function storyNoPriceList() { applyState('nopricelist', true); }
  function storyPosted() { applyState('posted', true); }
  function storyManyPost() { applyState('many-post', true); }
  function storyEmpty() { applyState('empty', true); }
  function storyOneDev() { applyState('onedev-post', true); }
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
    /* PB-8307: подсказка к пометке у названия (наведение/фокус/клик) и PB-8424: меню строки «⋮» */
    tbodyEl.addEventListener('mouseover', function (e) {
      var mk = e.target && e.target.closest ? e.target.closest('.mp-hl') : null;
      if (mk) { showTip(rowById(+mk.getAttribute('data-mark-id')), mk); return; }
      /* ячейка «Цена» строки с отклонением — та же подсказка Hint ДС (наведение) */
      var pc = e.target && e.target.closest ? e.target.closest('.c-price') : null;
      var pr = pc ? rowById(pc.getAttribute('data-row')) : null;
      var pd = pr ? dev(pr) : null;
      if (pc && pd && pd.kind === 'ok' && pd.bad) { showTip(pr, pc); return; }
      /* курсор ушёл с пометки на другое место таблицы — подсказка закрывается */
      scheduleTipHide();
    });
    tbodyEl.addEventListener('mouseleave', function () { scheduleTipHide(); });
    tbodyEl.addEventListener('mouseout', function (e) {
      var mk = e.target && e.target.closest ? e.target.closest('.mp-hl') : null;
      var anchor = mk || (e.target && e.target.closest ? e.target.closest('.c-price') : null);
      if (!anchor) return;
      if (e.relatedTarget && (anchor.contains(e.relatedTarget) || (tipEl && tipEl.contains(e.relatedTarget)))) return;
      scheduleTipHide();
    });
    tbodyEl.addEventListener('focusin', function (e) {
      var mk = e.target && e.target.closest ? e.target.closest('.mp-hl') : null;
      if (mk) { showTip(rowById(+mk.getAttribute('data-mark-id')), mk); return; }
      /* фокус на ячейке «Цена» строки с отклонением (Tab/стрелки/клик) — та же подсказка */
      var pc = e.target && e.target.closest ? e.target.closest('.c-price') : null;
      if (pc) {
        var pr = rowById(pc.getAttribute('data-row'));
        var pd = pr ? dev(pr) : null;
        if (pd && pd.kind === 'ok' && pd.bad) { showTip(pr, pc); return; }
      }
      hideTip();
    });
    tbodyEl.addEventListener('focusout', function (e) {
      var mk = e.target && e.target.closest ? e.target.closest('.mp-hl') : null;
      var anchor = mk || (e.target && e.target.closest ? e.target.closest('.c-price') : null);
      if (!anchor) return;
      if (e.relatedTarget && tipEl && tipEl.contains(e.relatedTarget)) return;
      scheduleTipHide();
    });
    tbodyEl.addEventListener('click', function (e) {
      var mk = e.target && e.target.closest ? e.target.closest('.mp-hl') : null;
      if (mk) {
        e.preventDefault();
        var mr = rowById(+mk.getAttribute('data-mark-id'));
        var md = mr ? dev(mr) : null;
        /* статус отклонения — переход к ячейке «Цена» и правка; иконка «i» — подсказка */
        if (md && md.kind === 'ok' && md.bad) { goToPriceEdit(mr); return; }
        showTip(mr, mk);
        return;
      }
      var rm = e.target && e.target.closest ? e.target.closest('.mp-rowmenu') : null;
      if (rm) {
        e.preventDefault();
        var h = document.getElementById('colsMenu');
        if (h && window.Menu && window.Menu.isOpen && window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); clearRowMenuMarks(); return; }
        openRowMenu(rowById(+rm.getAttribute('data-rowmenu-id')), rm);
      }
    });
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
  window.addEventListener('scroll', function (e) {
    hintScrollAt = Date.now();
    hideCheckHint();
    var t = e.target;
    if (t && t.closest && t.closest('.mp-railbar')) return; /* прокрутка ленты сценариев не прячет подсказку */
    hideTip();
  }, true);
  window.addEventListener('resize', hideCheckHint);
  /* подсказка закрывается кликом вне пометки и вне самой подсказки (в т.ч. открытая кликом или по состоянию) */
  document.addEventListener('pointerdown', function (e) {
    if (!tipEl || tipEl.hidden) return;
    var t = e.target;
    if (tipEl.contains(t)) return;
    if (t && t.closest && t.closest('.mp-hl')) return;
    hideTip();
  }, true);
  document.addEventListener('keydown', function (e) {
    /* Esc и ловушка фокуса внутри открытого диалога — у molecules.documents.alert-dialog */
    if (state.dialogOpen) return;
    if (e.key === 'Escape') { hideCheckHint(); hideTip(); }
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
        else if (a === 'post') doPost();
        else if (a === 'save') doSave();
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
        if (a === 'add-product' || a === 'add-service') addRow();
        else if (a === 'filter') openProdFilterMenu(document.getElementById('btnProdFilter'));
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
    var prodFilterMenu = document.getElementById('prodFilterMenu');
    if (prodFilterMenu) {
      prodFilterMenu.addEventListener('menu-apply', function (e) {
        state.prodKinds = ((e.detail && e.detail.value) || []).slice();
        state.selected = {};
        lastCheckedUid = null;
        render();
        var fb = document.getElementById('btnProdFilter');
        if (fb) fb.setAttribute('aria-expanded', 'false');
      });
      prodFilterMenu.addEventListener('menu-reset', function () {
        state.prodKinds = [];
        render();
      });
      prodFilterMenu.addEventListener('menu-close', function () {
        var fb = document.getElementById('btnProdFilter');
        if (fb) fb.setAttribute('aria-expanded', 'false');
      });
    }
    var postHost = document.getElementById('postDialog');
    if (postHost) {
      postHost.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'post') confirmPost();
        else if (a === 'cancel') {
          if (window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(postHost, 'cancel');
        }
      });
    }
    /* «Детали»: правки полей черновика сохраняются между перерисовками (смена вкладки, выбор строк) */
    var detailsHost = document.getElementById('docDetails');
    if (detailsHost) {
      detailsHost.addEventListener('documents-requisites-change', function (e) {
        var v = e.detail && e.detail.values;
        if (!v || typeof v !== 'object') return;
        var prev = detailsValues || {};
        detailsValues = v;
        /* смена даты или поставщика — сверка с прайс-листом пересчитывается сразу (спека 192813550,
           «Момент проверки»): подсветка, статусы, иконка «i» и тумблер обновляются без сохранения */
        if (String(prev.date || '') !== String(v.date || '') || String(prev.supplier || '') !== String(v.supplier || '')) {
          flushEdit();
          render();
          if (state.tab === 'details') applyTabs();
        }
      });
    }
    /* PB-8424: выбор пункта меню строки «⋮»; «Движение товара» — экран отчёта с параметрами документа */
    var menuHost = document.getElementById('colsMenu');
    if (menuHost) {
      menuHost.addEventListener('menu-open', function () { decorateRowMenu(); });
      menuHost.addEventListener('menu-close', function () { clearRowMenuMarks(); });
      menuHost.addEventListener('menu-select', function (e) {
        var key = e.detail && e.detail.key;
        var uid = state.menuRow || 1;
        /* пункты меню — ссылки: открываются в новой вкладке браузера (как в iikoWeb) */
        if (key === 'movement') openInNewTab('movement', uid);
        else if (key === 'nomenclature') openInNewTab('item', uid);
      });
    }
    /* «Назад» на экранах отчёта и карточки — стрелка molecules.base.header-content (событие back) */
    var moveHead = document.getElementById('moveHeader');
    if (moveHead) moveHead.addEventListener('header-content-action', function (e) {
      if (e.detail && e.detail.action === 'back') goBackFromMove();
    });
    var itemHead = document.getElementById('itemHeader');
    if (itemHead) itemHead.addEventListener('header-content-action', function (e) {
      if (e.detail && e.detail.action === 'back') goBackFromMove();
    });
    /* Select cell таблицы «Продукты»: выбор из меню сразу пишется в строку и пересчитывает таблицу */
    var cellMenuHost = document.getElementById('cellMenu');
    if (cellMenuHost) {
      cellMenuHost.addEventListener('menu-select', function (e) {
        var tgt = cellMenuTarget; var key = e.detail && e.detail.key;
        cellMenuTarget = null;
        if (!tgt || !key) return;
        var row = rowById(tgt.uid);
        if (!row) return;
        row[tgt.key] = key;
        render();
      });
      cellMenuHost.addEventListener('menu-close', function () {
        cellMenuTarget = null;
        var tds = document.querySelectorAll('#tbody .mp-select-cell[aria-expanded="true"]');
        for (var i = 0; i < tds.length; i++) tds[i].setAttribute('aria-expanded', 'false');
      });
    }
  }
  function boot() {
    if (booted) return;
    booted = true;
    applyHeader();
    applyTabs();
    applyDialog();
    applyPostDialog();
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

