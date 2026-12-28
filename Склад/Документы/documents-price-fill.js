   /* Документы · Расходная накладная: заполнение цен — поведение прототипа (PB-8433 · PB-8434 · PB-8747).
   Группа «Расходная накладная: заполнение цен» = один прототип: массовое изменение цен в табличной части
   «Продукты» карточки расходной накладной — по себестоимости и по прейскуранту (способ «по последнему приходу» не описан — не выводится).
   Строки продуктов не отмечаются: действие применяется ко всем продуктам накладной.
   Состояния в списке «Экраны» (реестр __shipFill): selected, menu, panel (вариант «панель справа»),
   confirm, confirm-price, after, after-markup, after-price, norights, story, whats-done;
   остальные состояния (list, picker, default, deleted, link, posted…) в коде остались скрытыми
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

  /* Колонки журнала — 9 колонок: Номер первой (как было до 24.12.2026), затем Тип документа ·
     Статус (отдельная колонка, сразу после «Тип документа») · Дата · Поставщик · Получатель ·
     Сумма · Концепция · ЭДО */
  var LIST_COLS = [
    { key: 'num', title: 'Номер', cls: 'c-lnum', link: true },
    { key: 'type', title: 'Тип документа', cls: 'c-ltype' },
    { key: 'status', title: 'Статус', cls: 'c-lstatus' },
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

  /* Табличная часть «Продукты» расходной накладной — по демке (расходная накладная № 510058,
     вкладка Products) и спеке 126256757 (колонки РН): 17 колонок + действия (админка добавила колонку «Склад»).
     Не скрываемые: Название, Фасовка, Количество фасовок, Склад, Цена фасовки с НДС, Сумма с НДС;
     скрываемые: Артикул, Размер, Баз. ед. в фасовке, Количество в баз. ед., Ставка НДС, Сумма без НДС,
     Сумма НДС, Коэффициент списания, Себестоимость ед., Сумма себестоимости (включаются в «Столбцы»). */
  var PRODUCT_COLS = [
    /* у колонки «№» сортировки нет (заказчик 24.12.2026) */
    { key: 'num', title: '№', cls: 'c-gnum', num: true, sortable: false },
    { key: 'name', title: 'Название', cls: 'c-gname' },
    { key: 'code', title: 'Артикул', cls: 'c-gcode' },
    { key: 'size', title: 'Размер', cls: 'c-gsize' },
    { key: 'pack', title: 'Фасовка', cls: 'c-gpack' },
    { key: 'qty', title: 'Количество фасовок', cls: 'c-gqty', num: true },
    { key: 'basePack', title: 'Баз. ед. в фасовке', cls: 'c-gbase', num: true },
    { key: 'qtyBase', title: 'Количество в баз. ед.', cls: 'c-gqtybase', num: true },
    { key: 'wh', title: 'Склад', cls: 'c-gwh' },
    { key: 'price', title: 'Цена фасовки с НДС', cls: 'c-gprice', num: true },
    { key: 'vat', title: 'Ставка НДС', cls: 'c-gvat', num: true },
    { key: 'net', title: 'Сумма без НДС', cls: 'c-gnet', num: true },
    { key: 'vatSum', title: 'Сумма НДС', cls: 'c-gvatsum', num: true },
    { key: 'total', title: 'Сумма с НДС', cls: 'c-gtotal', num: true },
    { key: 'ratio', title: 'Коэффициент списания', cls: 'c-gratio', num: true },
    { key: 'cost', title: 'Себестоимость ед.', cls: 'c-gcost', num: true },
    { key: 'costTotal', title: 'Сумма себестоимости', cls: 'c-gcosttotal', num: true }
  ];

  var TABS = [
    { id: 'details', elId: 'tabDetails', label: 'Детали', pane: 'paneDetails' },
    { id: 'products', elId: 'tabProducts', label: 'Продукты', pane: 'paneProducts' },
    { id: 'edo', elId: 'tabEdo', label: 'ЭДО', pane: 'paneEdo' },
    { id: 'marking', elId: 'tabMarking', label: 'Маркировка', pane: 'paneMarking' }
  ];

  /* Номенклатура для диалога «Добавить продукты»: price — цена прейскуранта, cost — себестоимость
     единицы на дату документа, last — цена последнего прихода товара; size — размер, pack — фасовка
     (единица), basePack — базовых ед. в фасовке, vat — ставка НДС, %, ratio — коэффициент списания.
     Числа демо складываются до копейки. */
  /* Вид номенклатуры — фильтр в полосе «Продукты», как в админке (кнопка-иконка filter_list →
     Product / Item / Semi-finished product / Modifier). */
  var PRODUCT_KINDS = [
    { key: 'product', label: 'Товар' },
    { key: 'item', label: 'Изделие' },
    { key: 'semi', label: 'Полуфабрикат' },
    { key: 'modifier', label: 'Модификатор' }
  ];
  var PRODUCT_CATALOG = [
    { name: 'Томаты сладкие 500 г', code: '101', size: '500 г', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 149.00, cost: 132.50, last: 151.00, kind: 'product' },
    { name: 'Моцарелла 2 кг', code: '205', size: '2 кг', pack: 'кг', basePack: 1, vat: 20, ratio: 1, price: 1249.00, cost: 1087.00, last: 1260.00, kind: 'product' },
    { name: 'Мука пшеничная 10 кг', code: '310', size: '10 кг', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 899.00, cost: 812.00, last: 905.00, kind: 'product' },
    { name: 'Пеперони 1 кг', code: '412', size: '1 кг', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 1199.00, cost: 1090.00, last: 1210.00, kind: 'semi' },
    { name: 'Сливки 33% 1 л', code: '507', size: '1 л', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 450.00, cost: 410.00, last: 468.00, kind: 'product' },
    { name: 'Молоко 3,2% 1 л', code: '518', size: '1 л', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 85.00, cost: 79.60, last: 88.00, kind: 'product' }
  ];
  function itemFromCatalog(p, qty) {
    return {
      name: p.name, code: p.code, size: p.size, qty: qty, pack: p.pack, unit: p.pack,
      basePack: p.basePack, vat: p.vat, ratio: p.ratio, price: null, list: p.price, cost: p.cost, last: p.last, kind: p.kind
    };
  }

  /* Карточки РН: 510061 — накладная потока (создаётся из журнала, продукты добавляются в диалоге),
     510057 (черновик с ценами) и 510044 (проведён) — примеры для перехода из журнала.
     price — текущая цена строки (null — не заполнена), list — цена по прейскуранту, cost — себестоимость
     единицы на дату документа, last — цена последнего прихода. */
  var CARD_DOCS = {
    '510061': {
      number: '510061', status: 'draft', date: '15.12.2026', supplier: 'Основной', receiver: 'Точка «Пушкина»', warehouse: 'Склад Авроры_211',
      items: []
    },
    '510057': {
      number: '510057', status: 'draft', date: '14.12.2026', supplier: 'Основной', receiver: 'Точка «Арбат»', warehouse: 'Склад Авроры_211',
      items: [
        { name: 'Томаты сладкие 500 г', code: '101', size: '500 г', qty: 2, pack: 'шт', unit: 'шт', basePack: 1, vat: 20, ratio: 1, price: 149.00, list: 149.00, cost: 132.50, last: 151.00, kind: 'product' },
        { name: 'Моцарелла 2 кг', code: '205', size: '2 кг', qty: 1, pack: 'кг', unit: 'кг', basePack: 1, vat: 20, ratio: 1, price: 1249.00, list: 1249.00, cost: 1087.00, last: 1260.00, kind: 'product' },
        { name: 'Мука пшеничная 10 кг', code: '310', size: '10 кг', qty: 3, pack: 'шт', unit: 'шт', basePack: 1, vat: 20, ratio: 1, price: 899.00, list: 899.00, cost: 812.00, last: 905.00, kind: 'product' },
        { name: 'Пеперони 1 кг', code: '412', size: '1 кг', qty: 2, pack: 'шт', unit: 'шт', basePack: 1, vat: 20, ratio: 1, price: 1199.00, list: 1199.00, cost: 1090.00, last: 1210.00, kind: 'semi' },
        { name: 'Сливки 33% 1 л', code: '507', size: '1 л', qty: 2, pack: 'шт', unit: 'шт', basePack: 1, vat: 20, ratio: 1, price: 450.00, list: 450.00, cost: 410.00, last: 468.00, kind: 'product' },
        { name: 'Молоко 3,2% 1 л', code: '518', size: '1 л', qty: 5, pack: 'шт', unit: 'шт', basePack: 1, vat: 20, ratio: 1, price: 85.00, list: 85.00, cost: 79.60, last: 88.00, kind: 'product' }
      ]
    },
    '510044': {
      number: '510044', status: 'posted', date: '04.05.2026', supplier: 'Склад Авроры_211', receiver: 'Точка «Революционная»', warehouse: 'Склад Авроры_211',
      items: [
        { name: 'Томаты сладкие 500 г', code: '101', size: '500 г', qty: 1, pack: 'шт', unit: 'шт', basePack: 1, vat: 20, ratio: 1, price: 149.00, list: 149.00, cost: 132.50, last: 151.00, kind: 'product' },
        { name: 'Мука пшеничная 10 кг', code: '310', size: '10 кг', qty: 1, pack: 'шт', unit: 'шт', basePack: 1, vat: 20, ratio: 1, price: 899.00, list: 899.00, cost: 812.00, last: 905.00, kind: 'product' }
      ]
    }
  };

  Object.keys(CARD_DOCS).forEach(function (k) {
    var d = CARD_DOCS[k];
    d.reqProfile = 'expense-invoice-admin';
    /* «Детали» — те же поля и в том же порядке, что в админке (расходная накладная № 510058):
       Дата, Номер документа, Склад для всех продуктов, Тип контрагента, Контрагент; Расходный счёт,
       Счёт выручки, Концепция, Комментарий */
    d.reqValues = {
      date: d.date, number: d.number, supplier: d.supplier, warehouse: d.warehouse,
      counterpartyType: 'Внешний поставщик', expenseAccount: 'Расход продуктов', revenueAccount: 'Торговая выручка',
      concept: 'Без концепции', comment: 'Получатель: ' + d.receiver
    };
    d.edo = { note: 'ЭДО не требуется — внутреннее перемещение между точками сети.' };
    d.marks = { note: 'Маркируемых позиций нет.' };
  });

  /* Панель «Заполнить цены» (заказчик 25.12.2026): два способа радиокнопками ДС (ds-radio + ds-radio__support) — по себестоимости
     (условие способа — «Наценка, %») и по прейскуранту ресторана (условие — «Ценовая категория»).
     Третий способ «по последнему приходу» не выводится (PB-8747: не описан и не реализован).
     Категории демонстрационные: «Базовая» — цена прейскуранта, «Оптовая» — −5 %. */
  var SHIP_CATS = [
    { key: 'base', label: 'Базовая', factor: 1 },
    { key: 'opt', label: 'Оптовая', factor: 0.95 }
  ];
  var SHIP_PRICELIST = 'Основной';
  function shipCat(key) {
    for (var i = 0; i < SHIP_CATS.length; i++) if (SHIP_CATS[i].key === key) return SHIP_CATS[i];
    return SHIP_CATS[0];
  }
  function shipPluralLoc(n) { return (n % 10 === 1 && n % 100 !== 11) ? 'позиции' : 'позициях'; }

  var view = {
    page: 'card', selected: {}, prices: 'base', cardNumber: '510061', tab: 'products',
    rights: true, dialogOpen: false, pickerOpen: false, pendingAction: null, query: '', docQuery: '', shipped: 0, priceLink: false, prodKinds: [], prodSelected: {}, prodDeleteOpen: false, prodCell: null,
    shipMode: 'cost', shipMarkup: 0, shipCat: 'base',
    listTab: 'active', listSort: { key: 'date', dir: 'desc' },
    listCols: ['num', 'type', 'status', 'date', 'sup', 'rec', 'sum', 'conc', 'edo'], colsTarget: 'goodsTbl'
  };

  /* ── утилиты ────────────────────────────────────────────────────────────── */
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
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function round2(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }
  function fmtMoney(v) {
    return Number(v).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';
  }
  function fmtQty(v) {
    return Number(v).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  }
  function rowKey(d) { return d.n + '|' + d.t; }
  /* чекбоксы журнала — для массовых действий со всеми документами (Провести, Удалить и др.),
     а не только для изменения цен: доступны у любой строки журнала */
  function canCheck(d) { return !!d; }
  function checkDisabledReason(d) { return ''; }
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
    if (key === 'status') return listStatus(r).label.toLowerCase();
    var v = r[key];
    return (v === undefined || v === null) ? '' : String(v).toLowerCase();
  }
  function visibleRows() {
    var src = view.listTab === 'deleted' ? LIST_DELETED : LIST_ACTIVE;
    var q = norm(view.query).trim();
    var rows = src.filter(function (d) {
      if (!matchesListFilter(d)) return false;
      if (!q) return true;
      return norm([d.n, d.t, listStatus(d).label, d.d, d.sup, d.rec, d.conc, d.s].join(' ')).indexOf(q) !== -1;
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
      var text = q.label + ': ' + list.length;
      host.appendChild(filterChip(text, 'Снять фильтр «' + q.label + '»', function () {
        listFilter[q.kind] = [];
        view.selected = {};
        renderList();
      }));
      any = true;
    });
    host.hidden = !any;
  }
  function currentDoc() { return CARD_DOCS[view.cardNumber] || CARD_DOCS['510061']; }
  function canShip() { return view.rights && currentDoc().status === 'draft'; }
  function priceFor(it) {
    if (it.price === undefined || it.price === null) return null;
    return it.price;
  }
  /* готовность документа к проведению: без продуктов или с незаполненными ценами провести нельзя —
     документ можно только сохранить черновиком (спека 129648958: «сохранить документ как черновик
     можно, но нельзя провести») */
  function docPostBlocker(doc) {
    if (!doc || doc.status !== 'draft') return 'документ уже проведён';
    var items = doc.items || [];
    if (!items.length) return 'не добавлены продукты';
    for (var i = 0; i < items.length; i++) if (priceFor(items[i]) === null) return 'не заполнены цены';
    return '';
  }
  /* причина, по которой нельзя провести отмеченные в журнале строки: черновик расходной накладной
     без продуктов или с незаполненными ценами; прочие документы и уже проведённые не мешают */
  function listPostBlockers() {
    var out = [];
    Object.keys(view.selected).forEach(function (k) {
      var row = null, src = LIST_ACTIVE.concat(LIST_DELETED);
      for (var i = 0; i < src.length; i++) if (rowKey(src[i]) === k) { row = src[i]; break; }
      if (!row || row.st !== 'draft' || row.t !== 'Расходная накладная') return;
      var doc = CARD_DOCS[row.n];
      var why = doc ? docPostBlocker(doc) : '';
      if (why) out.push({ row: row, why: why });
    });
    return out;
  }
  function listPostBlockerText() {
    var b = listPostBlockers();
    if (!b.length) return '';
    return 'Провести нельзя: ' + b.map(function (x) { return '№ ' + x.row.n + ' — ' + x.why; }).join('; ');
  }

  /* ── список документов ──────────────────────────────────────────────────── */
  function checkAllCell() {
    var cell = el('div', 'ds-table-header-cell c-check');
    var elig = visibleRows().filter(canCheck);
    var sel = Object.keys(view.selected).length;
    var all = elig.length > 0 && sel === elig.length;
    var lab = el('label', 'ds-checkbox' + (!elig.length ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.id = 'checkAll';
    inp.disabled = !elig.length;
    inp.checked = all;
    inp.indeterminate = sel > 0 && sel < elig.length;
    inp.setAttribute('aria-label', 'Отметить все документы в списке');
    var tip = !elig.length ? 'Нет документов в списке'
      : (all ? 'Снять отметку со всех документов в списке' : 'Отметить все документы в списке');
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
    var tip = can ? (isSel ? 'Снять отметку' : 'Отметить документ') : checkDisabledReason(d);
    if (tip) { if (!can) lab.setAttribute('data-hint', tip); else lab.setAttribute('title', tip); }
    if (tip) inp.title = tip;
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
    /* у удалённого документа статус — «Удалён» (как в админке iikoWeb) */
    if (view.listTab === 'deleted') return { label: 'Удалён', cls: 'ds-status ds-status--text ds-status--neutral' };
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
      var tui = el('div', 'ds-text-ui');
      var tcontent = el('div', 'ds-text-ui__content');
      var tlabel = el('span', 'ds-text-ui__list-item', r.t);
      if (r.t.length > 18) tlabel.setAttribute('title', r.t);
      tcontent.appendChild(tlabel);
      tui.appendChild(tcontent);
      box.appendChild(tui);
    } else if (col.key === 'status') {
      /* «Статус» — отдельная колонка после «Тип документа» (как в админке iikoWeb) */
      var st = listStatus(r);
      var badge = el('span', st.cls);
      badge.appendChild(el('span', 'ds-status__label', st.label));
      box.appendChild(badge);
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
    if (id === 'goodsTbl' && col.key === 'price' && view.priceLink && canShip() && (currentDoc().items || []).length) {
      th.classList.add('th-link');
      var link = el('span', 'mp-th-link', 'Заполнить цены');
      link.id = 'linkChangePrice';
      link.setAttribute('role', 'button');
      link.setAttribute('tabindex', '0');
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-expanded', isShipDialogOpen() ? 'true' : 'false');
      link.setAttribute('aria-label', 'Заполнить цены в колонке «Цена»');
      link.setAttribute('title', 'Заполнить цены в колонке «Цена»');
      link.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      link.addEventListener('click', function (e) { e.stopPropagation(); openShipDialog({ mode: 'cost' }); });
      link.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openShipDialog({ mode: 'cost' }); }
      });
      th.appendChild(link);
    }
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
      /* пустое состояние — под таблицей (вне её полосы прокрутки), иллюстрация + текст по центру */
      var lq = norm(view.query).trim();
      tableEmptyState(body, 'empty-search.svg',
        view.listTab === 'deleted'
          ? (lq ? 'Удалённых документов по запросу не найдено' : 'Удалённых документов нет')
          : (lq ? 'По запросу документы не найдены' : 'Документов нет'));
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

  function listSelectedCount() { return Object.keys(view.selected).length; }
  /* нижняя консоль выбранных документов журнала — тот же Table action header в режиме selection,
     вынесенный вниз экрана; показывается только при отмеченных чекбоксами строках журнала */
  function listConsoleVisible() {
    return view.page === 'list' && !!view.bottomConsole && listSelectedCount() > 0;
  }
  function listBarConfig() {
    return {
      profile: 'journal',
      parts: { title: false, after: false, filters: false, chips: true, selection: true, actions: true },
      actions: [{
        key: 'delete', action: 'delete', label: 'Удалить', style: 'negative-outlined', elId: 'btnDeleteList'
      }],
      primaryAction: {
        key: 'post', action: 'post', label: 'Провести', countTemplate: null,
        style: 'accent-outlined', showInDefault: false, allowEmpty: false, elId: 'btnPostList'
      },
      ids: { chips: 'activeFilterChips', selection: 'selInfo', count: 'selCount', clear: 'btnClearSel', primary: 'btnPostList' }
    };
  }
  function listBarChipsConfig() {
    return {
      profile: 'journal',
      parts: { title: false, after: false, filters: false, chips: true, selection: false, actions: false },
      ids: { title: '', filters: '', selectionAfter: '', root: '', selection: '', count: '', clear: '', primary: '', chips: 'activeFilterChips' }
    };
  }
  function listConsoleConfig() {
    var sel = listSelectedCount();
    return {
      profile: 'journal', mode: 'selection', count: sel,
      parts: { title: false, after: false, filters: false, chips: false, selection: true, actions: true },
      actions: [{
        key: 'delete', action: 'delete', label: 'Удалить', style: 'negative-filled', elId: 'btnDeleteList'
      }],
      primaryAction: {
        key: 'post', action: 'post', label: 'Провести', countTemplate: null,
        style: 'accent-filled', showInDefault: false, allowEmpty: false, elId: 'btnPostList'
      },
      ids: {
        title: '', filters: '', selectionAfter: '', root: '',
        selection: 'selInfo', count: 'selCount', clear: 'btnClearSel', primary: 'btnPostList'
      }
    };
  }
  function syncListConsole() {
    var host = $('#listConsole');
    if (!host || !window.DocumentsTableToolbar) return;
    var show = listConsoleVisible();
    host.hidden = !show;
    document.body.classList.toggle('mp-listconsole-on', !!show);
    if (!show) { host.innerHTML = ''; return; }
    window.DocumentsTableToolbar.apply(host, listConsoleConfig());
    /* «Провести» недоступна, если среди отмеченных есть черновик расходной накладной без продуктов
       или с незаполненными ценами — причина в подсказке кнопки */
    var postBtn = document.getElementById('btnPostList');
    if (postBtn) {
      var blocker = listPostBlockerText();
      postBtn.disabled = !!blocker;
      if (blocker) {
        postBtn.title = blocker;
        postBtn.setAttribute('aria-label', blocker);
      } else {
        postBtn.removeAttribute('title');
        postBtn.removeAttribute('aria-label');
      }
    }
  }
  function updateSelectionBar() {
    var host = $('#listBar');
    if (!host || !window.DocumentsTableToolbar) return;
    syncListConsole();
    if (listConsoleVisible()) {
      /* демо-экран с нижней консолью: сверху — только чипсы применённых фильтров (id выделения у консоли) */
      window.DocumentsTableToolbar.apply(host, listBarChipsConfig());
      host.hidden = !anyListFilter();
    } else {
      /* обычная полоса Table action header над таблицей журнала */
      window.DocumentsTableToolbar.apply(host, listBarConfig());
      var sel = listSelectedCount();
      window.DocumentsTableToolbar.setSelectedCount(host, sel);
      var postBtn = document.getElementById('btnPostList');
      if (postBtn) {
        var blocker = listPostBlockerText();
        postBtn.disabled = !!blocker || sel === 0;
        if (blocker) {
          postBtn.title = blocker;
          postBtn.setAttribute('aria-label', blocker);
        } else {
          postBtn.removeAttribute('title');
          postBtn.removeAttribute('aria-label');
        }
      }
      host.hidden = sel === 0 && !anyListFilter();
    }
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

  function syncGoodsSticky() {
    var tbl = $('#goodsTbl');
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
    /* заголовок карточки — как в админке: «Расходная накладная № 510061», без даты */
    var title = 'Расходная накладная № ' + doc.number;
    if (doc.status === 'draft') {
      /* «Провести» недоступна, пока в табличной части нет продуктов или не заполнены цены:
         документ можно сохранить черновиком, но не провести (спека 129648958) */
      var blocker = docPostBlocker(doc);
      window.DocumentsHeaderContent.apply(host, {
        mode: 'edit', type: 'expense-invoice', number: doc.number, status: 'draft', title: title,
        disabledActions: blocker ? ['post'] : [],
        actionOverrides: {
          save: { label: 'Сохранить', style: 'neutral-outlined', domId: 'btnSave', primary: false },
          post: {
            label: 'Провести', style: 'accent-filled', domId: 'btnPostDoc', primary: true,
            title: blocker ? ('Провести нельзя: ' + blocker) : 'Провести накладную'
          }
        }
      });
    } else {
      window.DocumentsHeaderContent.apply(host, {
        mode: 'view', type: 'expense-invoice', number: doc.number, status: 'posted', title: title,
        postings: false
      });
    }
  }

  function postDocFromCard() {
    var doc = currentDoc();
    if (view.page !== 'card' || docPostBlocker(doc)) return;
    doc.status = 'posted';
    render();
    showSnack('Накладная № ' + doc.number + ' проведена', !!story.on);
  }

  function postSelectedList() {
    if (listPostBlockerText()) return;
    var keys = Object.keys(view.selected);
    if (!keys.length) return;
    var posted = 0;
    keys.forEach(function (k) {
      var src = LIST_ACTIVE.concat(LIST_DELETED), row = null;
      for (var i = 0; i < src.length; i++) if (rowKey(src[i]) === k) { row = src[i]; break; }
      if (!row || row.st !== 'draft') return;
      row.st = 'posted';
      var doc = CARD_DOCS[row.n];
      if (doc && row.t === 'Расходная накладная') doc.status = 'posted';
      posted++;
    });
    view.selected = {};
    renderList();
    if (posted) showSnack('Проведено: ' + posted + ' ' + plural(posted, 'документ', 'документа', 'документов'), false);
    else showSnack('Все выбранные документы уже проведены — повторно они не проводятся.', false);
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
    /* как в админке: у черновика поля «Деталей» редактируемые, у проведённой накладной — только чтение */
    window.DocumentsRequisites.apply(host, {
      profile: doc.reqProfile || 'expense-invoice-admin',
      values: doc.reqValues || {},
      readonly: doc.status !== 'draft',
      flat: true
    });
  }

  function renderPanes() {
    TABS.forEach(function (t) {
      var pane = document.getElementById(t.pane);
      if (pane) pane.hidden = view.tab !== t.id;
    });
  }

  /* ── изменение цен в табличной части «Продукты» ───────────────────────────
     Строки продуктов не отмечаются: в полосе molecules.documents.table-toolbar у черновика с правом
     «+ Продукт», а когда строки есть — «Заполнить цены» (правая панель способов). Действие
     применяется ко всем продуктам накладной. У проведённой РН и без права кнопок нет. */
  /* ── табличная часть «Продукты»: блок molecules.documents.table-toolbar (Table action header) в двух местах —
     сверху над таблицей (#ptblBar) и как нижняя консоль (#prodConsole) — состав, размеры и кнопки одни и те же.
     Нижняя консоль появляется исключительно при выбранных чекбоксами строках; во всех остальных случаях
     остаётся верхняя полоса (#ptblBar). ── */
  var BAR_IDS = {
    title: 'barTitle', filter: 'btnProdFilter', price: 'btnPrice', add: 'btnAddProducts', primary: 'btnAddProducts',
    selection: 'prodSelInfo', count: 'prodSelCount', clear: 'btnProdClearSel', delete: 'btnProdDelete', actions: 'barActions'
  };
  var CON_IDS = {
    title: 'pconTitle', filter: 'pconFilter', price: 'pconPrice', add: 'pconAdd', primary: 'pconAdd',
    selection: 'pconSel', count: 'pconCount', clear: 'pconClear', delete: 'pconDelete', actions: 'pconActions'
  };
  function productsBarConfig(mode, ids, filled) {
    var can = canShip();
    var doc = currentDoc();
    var hasItems = (doc.items || []).length > 0;
    var sel = prodSelectedCount();
    var cfg = {
      profile: 'table', title: 'Продукты', mode: mode === 'selection' ? 'selection' : 'default',
      count: sel, size: 's',
      selectionLabel: 'Выбрано: {n}', clearLabel: 'Очистить выбор',
      parts: { title: true, after: false, filters: false, chips: false, selection: true, actions: true },
      actions: [],
      ids: {}
    };
    if (mode === 'selection') {
      /* «Заполнить цены» (заказчик 25.12.2026) — только в режиме выбора строк: кнопка рядом с «Удалить»;
         без права на изменение цен кнопка остаётся на месте, но недоступна (причина — в подсказке и баннере) */
      cfg.actions = hasItems ? [{
        key: 'price', action: 'price', label: 'Заполнить цены', style: filled ? 'neutral-filled' : 'neutral-outlined', size: 's', elId: ids.price,
        disabled: !can, title: can ? undefined : 'Нет права на изменение цен',
        attrs: { 'aria-haspopup': 'dialog', 'aria-expanded': isShipDialogOpen() ? 'true' : 'false' }
      }] : [];
      /* надпись «Удалить» без числа: сколько выбрано — уже написано слева («Выбрано: N») */
      cfg.primaryAction = {
        key: 'delete', label: 'Удалить',
        style: filled ? 'negative-filled' : 'negative-outlined', size: 's',
        elId: ids.delete, attrs: { 'aria-haspopup': 'dialog' }
      };
      cfg.ids = { title: ids.title, selection: ids.selection, count: ids.count, clear: ids.clear, primary: ids.delete, actions: ids.actions };
      return cfg;
    }
    /* обычный режим (заказчик 25.12.2026): «Заполнить цены» здесь нет — она появляется только при выборе
       чекбоксов (режим selection, рядом с «Удалить»); в полосе — кнопка-иконка фильтра и «+ Продукт»
       (primaryAction, самая правая) */
    cfg.actions = [{
      key: 'filter', action: 'filter', label: 'Фильтр по виду номенклатуры', style: 'neutral-outlined', iconOnly: true, size: 's',
      icon: { source: 'material', name: 'filter_list' }, elId: ids.filter, disabled: !hasItems,
      ariaLabel: 'Фильтр по виду номенклатуры', title: hasItems ? 'Фильтр по виду номенклатуры' : 'Фильтр недоступен: в накладной нет продуктов',
      attrs: { 'aria-haspopup': 'menu', 'aria-expanded': isProdFilterOpen() ? 'true' : 'false' }
    }];
    if (can) {
      cfg.primaryAction = {
        key: 'add-products', label: 'Продукт', style: 'neutral-outlined', size: 's',
        icon: { source: 'material', name: 'add' }, iconPosition: 'left',
        showInDefault: true, allowEmpty: true, elId: ids.add
      };
    }
    cfg.ids = { title: ids.title, primary: ids.primary };
    return cfg;
  }
  function prodConsoleVisible() {
    if (view.page !== 'card' || view.tab !== 'products') return false;
    return !!view.bottomConsole && prodSelectedCount() > 0 && canDeleteRows();
  }
  function syncProdConsole() {
    var host = $('#prodConsole');
    if (!host) return;
    var show = prodConsoleVisible();
    host.hidden = !show;
    document.body.classList.toggle('mp-prodconsole-on', !!show);
    if (!show || !window.DocumentsTableToolbar) return;
    /* в консоли кнопки заполненные (negative-filled), как у консоли журнала */
    window.DocumentsTableToolbar.apply(host, productsBarConfig('selection', CON_IDS, true));
  }
  function renderProductsBar() {
    var host = document.getElementById('ptblBar');
    if (!host || !window.DocumentsTableToolbar) return;
    syncProdConsole();
    if (prodConsoleVisible()) {
      /* нижняя консоль — тот же Table action header: при выделении чекбоксами верхняя полоса скрыта
         (и очищена, без дублей id) */
      host.hidden = true;
      host.innerHTML = '';
      return;
    }
    host.hidden = false;
    var showSel = prodSelectedCount() > 0 && canDeleteRows();
    window.DocumentsTableToolbar.apply(host, productsBarConfig(showSel ? 'selection' : 'default', BAR_IDS));
  }

  /* ── диалог удаления выбранных позиций (molecules.documents.alert-dialog) ── */
  function applyProdDeleteDialog() {
    var host = document.getElementById('deleteDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.apply(host, {
      profile: 'delete-position',
      description: 'Выбранные позиции (0) будут удалены из документа.',
      actions: [
        { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnProdDeleteCancel', close: false },
        { key: 'delete', label: 'Удалить', style: 'negative-filled', primary: true, elId: 'btnProdDeleteConfirm', close: false }
      ]
    });
  }
  function openProdDeleteDialog() {
    var n = prodSelectedCount();
    if (!n || !canDeleteRows()) return;
    view.prodDeleteOpen = true;
    var host = $('#deleteDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    window.DocumentsAlertDialog.setTitle(host, 'Удалить ' + n + ' ' + plural(n, 'позицию', 'позиции', 'позиций') + '?');
    window.DocumentsAlertDialog.setDescription(host, 'Выбранные позиции (' + n + ') будут удалены из документа.');
    window.DocumentsAlertDialog.open(host);
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) { try { dlg.focus(); } catch (e) {} }
  }
  function closeProdDeleteDialog() {
    if (!view.prodDeleteOpen) return;
    view.prodDeleteOpen = false;
    var host = $('#deleteDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(host, 'cancel');
  }
  function confirmProdDelete() {
    var doc = currentDoc();
    var n = prodSelectedCount();
    if (!n || !canDeleteRows()) { closeProdDeleteDialog(); return; }
    doc.items = doc.items.filter(function (it) { return !view.prodSelected[prodKey(it)]; });
    view.prodSelected = {};
    view.prodDeleteOpen = false;
    var host = $('#deleteDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(host, 'confirm');
    render();
    showSnack(prodDeletedLabel(n), !!story.on);
  }
  /* ── редактируемые ячейки «Продуктов» — атомы ДС, как в «Массовом удалении» (documents-mass-delete):
        Input cell (.ds-input-cell) у «Количество фасовок», «Цена фасовки с НДС», «Ставка НДС» — по клику/Enter
        значение правится в самой ячейке; Select cell (.ds-select-cell) у «Размер» и «Фасовка» — выбор из меню ДС ── */
  /* Профиль редактируемых ячеек — molecules/documents/table-cells (expense-products): какие колонки
     и чем правятся (Input cell / Select cell) и варианты селектов — из профиля раздела; локальная
     копия — только запасной вариант, если модуль не подключён. */
  var CELLS = window.DocumentsTableCells;
  var PROD_EDIT_COLS = CELLS ? CELLS.editable('expense-products') : { size: 'select', pack: 'select', qty: 'input', price: 'input', vat: 'input' };
  var PROD_SIZES = CELLS ? CELLS.options('expense-products', 'size') : ['500 г', '1 кг', '2 кг', '10 кг', '1 л'];
  var PROD_PACKS = CELLS ? CELLS.options('expense-products', 'pack') : ['шт', 'кг', 'л'];
  var prodEdit = null;
  function canEditProdFields() { return currentDoc().status === 'draft' && view.rights !== false; }
  function prodEditValue(colKey, p) {
    if (colKey === 'price') return p.price === null || p.price === undefined ? '' : String(p.price).replace('.', ',');
    if (colKey === 'qty') return String(p.qty).replace('.', ',');
    if (colKey === 'vat') return String(p.vat).replace('.', ',');
    return '';
  }
  function parseNum(v) {
    var s = String(v == null ? '' : v).replace(/[^\d,.\-]/g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) ? n : null;
  }
  function prodApplyEdit(p, colKey, raw) {
    var it = p && p.src;
    if (!it) return;
    var n = parseNum(raw);
    if (colKey === 'qty') it.qty = n === null || n < 0 ? 0 : n;
    else if (colKey === 'price') it.price = n === null || n < 0 ? null : n;
    else if (colKey === 'vat') it.vat = n === null || n < 0 ? 0 : n;
    prodRefreshRow(p);
  }
  /* пересчёт зависимых ячеек строки без перерисовки — фокус остаётся в поле ввода ячейки */
  function prodRefreshRow(p) {
    var body = $('#gtBody');
    if (!body || !p) return;
    var key = prodKey(p);
    var rows = body.querySelectorAll('.ds-table-content-row');
    var row = null;
    for (var i = 0; i < rows.length; i++) if (rows[i].getAttribute('data-prod-row') === key) { row = rows[i]; break; }
    if (!row) return;
    var np = productRow(p.src, p.num - 1);
    patCols('goodsTbl').forEach(function (col) {
      if (PROD_EDIT_COLS[col.key]) return;
      var lbl = row.querySelector('[data-col="' + col.key + '"] .ds-table-content-cell__label');
      if (lbl) lbl.textContent = productCellValue(col, np);
    });
    syncFooters();
  }
  function prodInputCell(col, p) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') + ' ds-element-form-field mp-edit-cell');
    td.setAttribute('data-col', col.key);
    td.setAttribute('data-row', prodKey(p));
    td.setAttribute('tabindex', '0');
    var ic = el('div', 'ds-input-cell');
    var frame = el('div', 'ds-input-cell__frame');
    frame.appendChild(el('span', 'ds-input-cell__label', productCellValue(col, p)));
    ic.appendChild(frame);
    td.appendChild(ic);
    td.addEventListener('click', function () { prodStartEdit(td, p, col, prodEditValue(col.key, p)); });
    td.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); prodStartEdit(td, p, col, prodEditValue(col.key, p)); }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); prodStartEdit(td, p, col, e.key); }
    });
    return td;
  }
  function prodStartEdit(td, p, col, initial) {
    if (!canEditProdFields() || prodEdit) return;
    var ic = td.querySelector('.ds-input-cell');
    var frame = td.querySelector('.ds-input-cell__frame');
    if (!ic || !frame) return;
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'ds-input-cell__label mp-cell-input';
    inp.value = initial === undefined || initial === null ? '' : String(initial);
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('inputmode', 'decimal');
    inp.setAttribute('aria-label', col.title + ' — позиция ' + p.num);
    frame.innerHTML = '';
    frame.appendChild(inp);
    td.classList.add('is-editing');
    td.tabIndex = -1;
    prodEdit = { row: prodKey(p), col: col.key, cell: td, input: inp, p: p };
    inp.addEventListener('input', function () { prodApplyEdit(p, col.key, inp.value); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); prodCommitEdit(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); prodCancelEdit(); }
    });
    inp.addEventListener('blur', function () { prodCommitEdit(); });
    inp.focus();
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (err) {}
  }
  function prodCommitEdit() {
    if (!prodEdit) return;
    var cur = prodEdit;
    prodEdit = null;
    if (cur.input) prodApplyEdit(cur.p, cur.col, cur.input.value);
    renderProductsTable();
    syncFooters();
  }
  function prodCancelEdit() {
    if (!prodEdit) return;
    prodEdit = null;
    renderProductsTable();
    syncFooters();
  }
  function openProdCellMenu(anchor, col, p) {
    var h = $('#prodCellMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    var opts = col.key === 'pack' ? PROD_PACKS : PROD_SIZES;
    view.prodCell = { row: prodKey(p), col: col.key };
    window.Menu.open(h, anchor, {
      ariaLabel: col.title, align: 'start', width: '200px', zIndex: 460, closeOnSelect: true,
      defaults: { value: p[col.key] },
      items: opts.map(function (o) { return { key: o, label: o }; })
    });
    anchor.setAttribute('aria-expanded', 'true');
  }
  function prodSelectCell(col, p) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + ' ds-element-form-field mp-edit-cell mp-select-cell');
    td.setAttribute('data-col', col.key);
    td.setAttribute('data-row', prodKey(p));
    td.setAttribute('role', 'button');
    td.setAttribute('tabindex', '0');
    td.setAttribute('aria-haspopup', 'listbox');
    td.setAttribute('aria-expanded', 'false');
    td.setAttribute('aria-label', col.title + ' — позиция ' + p.num);
    var sc = el('div', 'ds-select-cell');
    var inp = el('div', 'ds-select-cell__input');
    var frame = el('div', 'ds-select-cell__input-frame');
    var val = p[col.key];
    frame.appendChild(el('span', 'ds-select-cell__label', String(val === undefined || val === null || val === '' ? '—' : val)));
    var ico = el('span', 'ds-select-cell__icon');
    var size = el('span', 'ds-icon-size ds-icon-size--5x');
    var gl = el('span', 'material-icons', 'arrow_drop_down');
    gl.setAttribute('aria-hidden', 'true');
    size.appendChild(gl);
    ico.appendChild(size);
    frame.appendChild(ico);
    inp.appendChild(frame);
    sc.appendChild(inp);
    td.appendChild(sc);
    td.addEventListener('click', function (e) { e.stopPropagation(); openProdCellMenu(td, col, p); });
    td.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProdCellMenu(td, col, p); }
    });
    return td;
  }
  function productRow(it, idx) {
    var price = priceFor(it);
    var basePack = it.basePack === undefined ? 1 : it.basePack;
    var qtyBase = round2(it.qty * basePack);
    var total = price === null ? null : round2(price * it.qty);
    var vatRate = it.vat === undefined ? 20 : it.vat;
    var vatSum = total === null ? null : round2(total * vatRate / (100 + vatRate));
    var net = total === null ? null : round2(total - vatSum);
    var costTotal = it.cost === undefined || it.cost === null ? null : round2(it.cost * qtyBase);
    return {
      src: it,
      num: idx + 1, name: it.name, code: it.code, size: it.size || '—', pack: it.pack || it.unit, qty: it.qty,
      wh: (currentDoc() && currentDoc().warehouse) || '—', kind: it.kind || 'product',
      basePack: basePack, qtyBase: qtyBase, price: price, vat: vatRate, net: net, vatSum: vatSum, total: total,
      ratio: it.ratio === undefined ? 1 : it.ratio, cost: it.cost, costTotal: costTotal
    };
  }
  var PRODUCT_MONEY = { price: 1, net: 1, vatSum: 1, total: 1, cost: 1, costTotal: 1 };
  var PRODUCT_QTY = { qty: 1, basePack: 1, qtyBase: 1 };
  /* единицы у количеств и фасовок — molecules.documents.table-cells: «1 шт», «1,5 кг» */
  function qtyUnitText(text, p) {
    var tc = window.DocumentsTableCells;
    return tc && tc.qtyUnit ? tc.qtyUnit(text, tc.unitOf(p)) : text;
  }
  function productCellValue(col, p) {
    if (PRODUCT_MONEY[col.key]) return p[col.key] === null || p[col.key] === undefined ? '—' : fmtMoney(p[col.key]);
    if (PRODUCT_QTY[col.key]) return qtyUnitText(fmtQty(p[col.key]), p);
    if (col.key === 'vat') return fmtQty(p.vat) + ' %';
    if (col.key === 'ratio') return Number(p.ratio).toLocaleString('ru-RU', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    return String(p[col.key] === undefined || p[col.key] === null ? '—' : p[col.key]);
  }
  /* ── чекбоксы строк «Продукты» и массовое удаление позиций (паттерн documents-mass-delete) ── */
  var PROD_DELETE_HINT = 'Проведённую накладную менять нельзя';
  function prodKey(it) { return (it.code || '') + '|' + (it.name || ''); }
  function prodSelectedCount() { return Object.keys(view.prodSelected).length; }
  function prodRowChecked(p) { return !!view.prodSelected[prodKey(p)]; }
  function canDeleteRows() { return currentDoc().status === 'draft'; }
  function prodDeletedLabel(n) {
    var one = n % 10 === 1 && n % 100 !== 11;
    return one ? 'Удалена ' + n + ' позиция' : 'Удалено ' + n + ' ' + plural(n, 'позиция', 'позиции', 'позиций');
  }
  function prodCheckAllCell(rows) {
    var n = rows.length;
    var sel = rows.filter(prodRowChecked).length;
    var all = n > 0 && sel === n;
    var editable = canDeleteRows();
    var disabled = !editable || n === 0;
    var cell = el('div', 'ds-table-header-cell c-check');
    var lab = el('label', 'ds-checkbox' + (disabled ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.id = 'checkAllProducts';
    inp.disabled = disabled;
    inp.checked = all;
    inp.indeterminate = sel > 0 && sel < n;
    inp.setAttribute('aria-label', 'Выбрать все позиции');
    if (!editable) { lab.setAttribute('data-hint', PROD_DELETE_HINT); inp.setAttribute('title', PROD_DELETE_HINT); }
    inp.addEventListener('change', function () {
      if (!editable) return;
      rows.forEach(function (p) { if (inp.checked) view.prodSelected[prodKey(p)] = true; else delete view.prodSelected[prodKey(p)]; });
      renderProductsTable();
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    cell.appendChild(lab);
    return cell;
  }
  function prodCheckCell(p) {
    var td = el('div', 'ds-table-content-cell c-check');
    var editable = canDeleteRows();
    var lab = el('label', 'ds-checkbox' + (editable ? '' : ' ds-checkbox--disabled'));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.setAttribute('data-prod-check', prodKey(p));
    inp.setAttribute('aria-label', 'Выбрать позицию «' + p.name + '»');
    inp.disabled = !editable;
    inp.checked = prodRowChecked(p);
    if (!editable) { lab.setAttribute('data-hint', PROD_DELETE_HINT); inp.setAttribute('title', PROD_DELETE_HINT); }
    inp.addEventListener('change', function () {
      if (!editable) return;
      if (inp.checked) view.prodSelected[prodKey(p)] = true; else delete view.prodSelected[prodKey(p)];
      renderProductsTable();
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    td.appendChild(lab);
    return td;
  }

  /* иконка «Удалить» в закреплённой справа колонке строки — как в «Массовом удалении»:
     клик удаляет одну позицию без подтверждения; у проведённой РН недоступна с подсказкой */
  function prodDeleteCell(p) {
    var td = el('div', 'ds-table-content-cell c-actions');
    var editable = canDeleteRows();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--negative ds-btn-icon--text';
    btn.setAttribute('data-prod-del', prodKey(p));
    btn.setAttribute('aria-label', 'Удалить позицию «' + p.name + '»');
    btn.setAttribute('title', editable ? 'Удалить позицию' : PROD_DELETE_HINT);
    btn.disabled = !editable;
    btn.innerHTML = '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">delete</span></span>';
    if (editable) btn.addEventListener('click', function (e) { e.preventDefault(); deleteProdRow(p); });
    td.appendChild(btn);
    return td;
  }
  function deleteProdRow(p) {
    if (!canDeleteRows()) return;
    var doc = currentDoc();
    var key = prodKey(p);
    doc.items = (doc.items || []).filter(function (it) { return prodKey(it) !== key; });
    delete view.prodSelected[key];
    renderProductsTable();
    syncFooters();
    showSnack(prodDeletedLabel(1), !!story.on);
  }

  function renderProductsTable() {
    var head = $('#gtHead');
    var body = $('#gtBody');
    if (!head || !body) return;
    head.innerHTML = '';
    body.innerHTML = '';
    var cols = patCols('goodsTbl');
    var doc = currentDoc();
    var q = norm(view.docQuery).trim();
    var kinds = view.prodKinds || [];
    var rows = doc.items.map(function (it, idx) { return productRow(it, idx); }).filter(function (p) {
      if (kinds.length && kinds.indexOf(p.kind) === -1) return false;
      if (!q) return true;
      return norm([p.name, p.code, p.size, p.pack, String(p.qty), String(p.price)].join(' ')).indexOf(q) !== -1;
    });
    var emptySearch = !!q || kinds.length > 0;
    rows = patSortRows('goodsTbl', rows);
    head.appendChild(prodCheckAllCell(rows));
    cols.forEach(function (col) { head.appendChild(patHeadCell('goodsTbl', col)); });
    head.appendChild(patGearCell('goodsTbl'));
    if (!rows.length) {
      /* пустое состояние — под таблицей (вне её полосы прокрутки), иллюстрация + текст по центру */
      tableEmptyState(body, 'empty-products.svg',
        emptySearch ? 'По запросу ничего не найдено' : 'В накладной пока нет продуктов — добавьте их кнопкой «+ Продукт»');
      renderProductsBar();
      return;
    }
    rows.forEach(function (p, i) {
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') +
        (prodRowChecked(p) ? ' ds-table-content-row--selected' : ''));
      row.setAttribute('data-prod-row', prodKey(p));
      row.appendChild(prodCheckCell(p));
      cols.forEach(function (col) {
        if (canEditProdFields() && PROD_EDIT_COLS[col.key]) {
          row.appendChild(PROD_EDIT_COLS[col.key] === 'select' ? prodSelectCell(col, p) : prodInputCell(col, p));
          return;
        }
        var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
        td.setAttribute('data-col', col.key);
        var box;
        if (col.key === 'name' && window.DocumentsTableCells && window.DocumentsTableCells.nameCell) {
          /* вид номенклатуры: иконка перед названием — molecules.documents.table-cells */
          box = window.DocumentsTableCells.nameCell(p.kind || 'product', productCellValue(col, p));
        } else {
          box = el('div', 'ds-table-content-cell__element');
          box.appendChild(el('span', 'ds-table-content-cell__label', productCellValue(col, p)));
        }
        td.appendChild(box);
        row.appendChild(td);
      });
      row.appendChild(prodDeleteCell(p));
      body.appendChild(row);
    });
    applyTableColWidths('goodsTbl');
    syncGoodsSticky();
    renderProductsBar();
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
    var total = doc.items.reduce(function (a, it) { var p = priceFor(it); return a + (p === null ? 0 : round2(p * it.qty)); }, 0);
    total = round2(total);
    var vat = round2(total * 20 / 120);
    var net = round2(total - vat);
    /* фиксированный подвал «Документов»: тип документа задаёт профиль итогов (expense-invoice → card) */
    if (window.DocumentsFixedFooter) window.DocumentsFixedFooter.apply(host, {
      docType: 'expense-invoice', values: { sumVat: total, vat: vat, noVat: net }, open: true
    });
    else if (window.DocumentsTotals) window.DocumentsTotals.apply(host, {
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
      var selActive = view.page === 'card' && view.tab === 'products' && prodSelectedCount() > 0 && canDeleteRows();
      var showCard = view.page === 'card' && view.tab === 'products' && ((doc.items || []).length > 0) &&
        (!selActive || !!view.pfUnderConsole);
      cardFoot.hidden = !showCard;
      if (showCard) updateCardTotals();
      else if (window.DocumentsFixedFooter) window.DocumentsFixedFooter.close(cardFoot);
    }
    var anyVisible = (listFoot && !listFoot.hidden) || (cardFoot && !cardFoot.hidden);
    document.body.classList.toggle('mp-pf-on', !!anyVisible);
  }

  function render() {
    var listPage = $('#pageList');
    var cardPage = $('#pageCard');
    var isCard = view.page === 'card';
    if (listPage) listPage.hidden = isCard;
    if (cardPage) cardPage.hidden = !isCard;
    /* нет права на изменение цен — в карточке баннер с причиной (Banners Warning) */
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
    syncProdConsole();
    syncListConsole();
    syncFooters();
    syncPanelTop();
  }

  /* ── диалог «Добавить продукты»: выбор номенклатуры ─────────────────────── */
  var PICK_COLS = [
    { key: 'name', title: 'Название', cls: 'c-pname' },
    { key: 'code', title: 'Код', cls: 'c-pcode' },
    { key: 'unit', title: 'Ед.', cls: 'c-punit' }
  ];
  var pickSelected = {};
  var pickApplied = false;
  function catalogKey(p) { return p.code + '|' + p.name; }
  function pickCount() { return Object.keys(pickSelected).length; }

  function fillPicker() {
    var host = $('#pickDialog');
    if (!host) return;
    var slot = host.querySelector('[data-ad-slot="content"]');
    if (!slot) return;
    slot.innerHTML = '';
    var n = pickCount();
    var btn = host.querySelector('#btnPickAdd');
    if (btn) {
      var lbl = btn.querySelector('.ds-btn__label');
      if (lbl) lbl.textContent = 'Добавить: ' + n;
      btn.disabled = n === 0;
    }
    var wrap = el('div', 'mp-tbl mp-pick');
    wrap.id = 'pickTbl';
    var head = el('div', 'ds-table-header-row');
    var hc = el('div', 'ds-table-header-cell c-check');
    var hlab = el('label', 'ds-checkbox');
    var hinp = document.createElement('input');
    hinp.type = 'checkbox';
    hinp.className = 'ds-checkbox__input';
    hinp.id = 'pickAll';
    hinp.checked = n > 0 && n === PRODUCT_CATALOG.length;
    hinp.indeterminate = n > 0 && n < PRODUCT_CATALOG.length;
    hinp.setAttribute('aria-label', 'Отметить все позиции');
    hinp.addEventListener('change', function () {
      pickSelected = {};
      if (hinp.checked) PRODUCT_CATALOG.forEach(function (p) { pickSelected[catalogKey(p)] = true; });
      fillPicker();
    });
    hlab.appendChild(hinp);
    hlab.appendChild(el('span', 'ds-checkbox__box'));
    hc.appendChild(hlab);
    head.appendChild(hc);
    PICK_COLS.forEach(function (c) {
      var th = el('div', 'ds-table-header-cell ' + c.cls);
      th.appendChild(el('span', 'ds-table-header-cell__label', c.title));
      head.appendChild(th);
    });
    wrap.appendChild(head);
    var body = el('div');
    PRODUCT_CATALOG.forEach(function (p, i) {
      var key = catalogKey(p);
      var row = el('div', 'ds-table-content-row' + (i === PRODUCT_CATALOG.length - 1 ? ' is-last' : ''));
      var cell = el('div', 'ds-table-content-cell c-check');
      var lab = el('label', 'ds-checkbox');
      var inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.className = 'ds-checkbox__input';
      inp.setAttribute('data-pick', key);
      inp.setAttribute('aria-label', 'Выбрать «' + p.name + '»');
      inp.checked = !!pickSelected[key];
      inp.addEventListener('change', function () {
        if (inp.checked) pickSelected[key] = true; else delete pickSelected[key];
        fillPicker();
      });
      lab.appendChild(inp);
      lab.appendChild(el('span', 'ds-checkbox__box'));
      cell.appendChild(lab);
      row.appendChild(cell);
      PICK_COLS.forEach(function (c) {
        var td = el('div', 'ds-table-content-cell ' + c.cls);
        var box;
        /* единица измерения позиции: у каталога поле pack («шт», «кг»), своего unit может не быть */
        var tv = c.key === 'unit' ? (p.unit || p.pack || '—') : p[c.key];
        if (c.key === 'name' && window.DocumentsTableCells && window.DocumentsTableCells.nameCell) {
          box = window.DocumentsTableCells.nameCell(p.kind || 'product', String(tv));
        } else {
          box = el('div', 'ds-table-content-cell__element');
          box.appendChild(el('span', 'ds-table-content-cell__label', String(tv)));
        }
        td.appendChild(box);
        row.appendChild(td);
      });
      body.appendChild(row);
    });
    wrap.appendChild(body);
    slot.appendChild(wrap);
  }

  function openPicker() {
    var host = $('#pickDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    pickSelected = {};
    PRODUCT_CATALOG.forEach(function (p) { pickSelected[catalogKey(p)] = true; });
    view.pickerOpen = true;
    if (!pickApplied) {
      window.DocumentsAlertDialog.apply(host, {
        profile: 'confirm',
        title: 'Добавить продукты',
        description: 'Отметьте позиции номенклатуры — после «Добавить» они появятся в табличной части «Продукты».',
        actions: [
          { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnPickCancel', close: false },
          { key: 'add', label: 'Добавить', style: 'accent-filled', primary: true, elId: 'btnPickAdd', close: false }
        ],
        parts: { close: true, description: true, content: true, footer: true, summary: false }
      });
      pickApplied = true;
    }
    fillPicker();
    window.DocumentsAlertDialog.open(host);
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) { try { dlg.focus(); } catch (e) {} }
  }

  function closePicker() {
    var host = $('#pickDialog');
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'state');
    }
    view.pickerOpen = false;
  }

  function addPickedProducts() {
    var doc = currentDoc();
    var added = 0;
    PRODUCT_CATALOG.forEach(function (p) {
      if (!pickSelected[catalogKey(p)]) return;
      var exists = doc.items.some(function (it) { return it.code === p.code && it.name === p.name; });
      if (exists) return;
      doc.items.push(itemFromCatalog(p, 1));
      added++;
    });
    return added;
  }

  /* ── «Заполнить цены»: диалог ДС (molecules.documents.alert-dialog, основной вариант) и правая панель
        organisms.base.right-panel (вариант, экран panel). Форма одна и та же: Radio button ДС (ds-radio) +
        подпись под ним (ds-radio__support) + поле условия способа ── */
  function isShipDialogOpen() {
    return isShipDialogDlgOpen() || isShipPanelOpen();
  }
  function isShipDialogDlgOpen() {
    var h = document.getElementById('shipDialog');
    return !!(h && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(h));
  }
  var SHIP_PANEL = { title: 'Заполнить цены', ariaLabel: 'Заполнить цены', width: '480px', parts: { close: true, footer: true } };
  function shipPanelHost() { return document.getElementById('shipPanel'); }
  function isShipPanelOpen() {
    var h = shipPanelHost();
    if (!h || h.hidden) return false;
    if (window.RightPanel && h.__rpConfig) return window.RightPanel.isOpen(h);
    return true;
  }
  /* организму нужен connect.js: на первом кадре его может ещё не быть — рендерим хост сами */
  function ensureShipPanel() {
    var host = shipPanelHost();
    if (host && window.RightPanel && !host.__rpConfig) window.RightPanel.render(host, SHIP_PANEL);
    return host;
  }
  function setShipDialogExpanded(on) {
    ['btnPrice', 'linkChangePrice'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  /* каркас диалога ДС: заголовок, описание, слот содержимого, подвал с «Отмена» / «Заполнить» */
  function applyShipDialogCfg() {
    var host = $('#shipDialog');
    if (!host || !window.DocumentsAlertDialog || host.__shipDialogApplied) return;
    window.DocumentsAlertDialog.apply(host, {
      profile: 'confirm',
      title: 'Заполнить цены',
      description: 'Цены будут проставлены в позициях документа.',
      actions: [
        { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnDlgCancel', close: false },
        { key: 'apply', label: 'Заполнить', style: 'accent-filled', primary: true, elId: 'btnDlgConfirm', close: false }
      ],
      parts: { close: true, description: true, content: true, footer: true, summary: false }
    });
    host.__shipDialogApplied = true;
  }
  function shipCostText() {
    return 'Себестоимость единицы без НДС на дату документа, ' + currentDoc().date;
  }
  function shipPriceText() {
    return 'Прейскурант «' + SHIP_PRICELIST + '» на ' + currentDoc().date + ', категория «' + shipCat(view.shipCat).label + '»';
  }
  function shipMarkupField() {
    var box = el('div', 'mp-shipfill__field');
    var inp = el('div', 'ds-input ds-input--m ds-input--populated mp-shipfill__input');
    var frame = el('div', 'ds-input__frame');
    var content = el('div', 'ds-input__content');
    var label = el('label', 'ds-input__label', 'Наценка, %');
    label.setAttribute('for', 'shipMarkup');
    var f = document.createElement('input');
    f.className = 'ds-input__field';
    f.id = 'shipMarkup';
    f.type = 'text';
    f.setAttribute('inputmode', 'decimal');
    f.setAttribute('autocomplete', 'off');
    f.setAttribute('aria-label', 'Наценка, %');
    f.value = String(view.shipMarkup === undefined || view.shipMarkup === null ? 0 : view.shipMarkup).replace('.', ',');
    f.addEventListener('input', function () {
      var v = parseFloat(String(f.value).replace(',', '.'));
      view.shipMarkup = isFinite(v) ? v : 0;
    });
    content.appendChild(label);
    content.appendChild(f);
    frame.appendChild(content);
    inp.appendChild(frame);
    box.appendChild(inp);
    return box;
  }
  function openShipCatMenu(anchor) {
    var h = $('#shipCatMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    window.Menu.open(h, anchor, {
      /* меню поверх диалога «Заполнить цены» (у alert-dialog z-index 1000, у меню по умолчанию 440) */
      ariaLabel: 'Ценовая категория', align: 'start', width: '280px', zIndex: 1010, closeOnSelect: true,
      items: SHIP_CATS.map(function (c) { return { key: c.key, label: c.label }; })
    });
    anchor.setAttribute('aria-expanded', 'true');
  }
  function shipCatField() {
    var box = el('div', 'mp-shipfill__field');
    var cat = shipCat(view.shipCat);
    var form = el('div', 'ds-select-form ds-select-form--m ds-select-form--populated mp-shipfill__select');
    form.id = 'shipCatSelect';
    form.setAttribute('role', 'combobox');
    form.setAttribute('tabindex', '0');
    form.setAttribute('aria-haspopup', 'listbox');
    form.setAttribute('aria-expanded', 'false');
    form.setAttribute('aria-label', 'Ценовая категория');
    var inp = el('div', 'ds-input ds-input--m ds-input--populated');
    var frame = el('div', 'ds-input__frame');
    var content = el('div', 'ds-input__content');
    content.appendChild(el('span', 'ds-input__label', 'Ценовая категория'));
    content.appendChild(el('span', 'ds-input__field', cat.label));
    frame.appendChild(content);
    var ico = el('span', 'ds-input__icon');
    var size = el('span', 'ds-icon-size ds-icon-size--5x');
    var glyph = el('span', 'material-icons', 'arrow_drop_down');
    glyph.setAttribute('aria-hidden', 'true');
    size.appendChild(glyph);
    ico.appendChild(size);
    frame.appendChild(ico);
    inp.appendChild(frame);
    form.appendChild(inp);
    form.addEventListener('click', function () { openShipCatMenu(form); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openShipCatMenu(form); }
    });
    box.appendChild(form);
    return box;
  }
  function shipFillBuild() {
    var n = dialogRowsCount();
    var wrap = el('div', 'mp-shipfill');
    var group = el('div', 'ds-radio-group ds-radio-group--vertical mp-shipfill__opts');
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Способ заполнения цен');
    [['cost', 'По себестоимости'], ['price', 'По прейскуранту ресторана']].forEach(function (m) {
      var key = m[0];
      var on = view.shipMode === key;
      var opt = el('div', 'ds-card ds-card--outlined ds-card--custom mp-shipfill__opt' + (on ? ' mp-shipfill__opt--on' : ''));
      opt.setAttribute('data-ship-opt', key);
      var lab = el('label', 'ds-radio');
      var inp = document.createElement('input');
      inp.type = 'radio';
      inp.className = 'ds-radio__input';
      inp.name = 'shipMode';
      inp.value = key;
      inp.id = 'shipOpt-' + key;
      inp.checked = on;
      inp.addEventListener('change', function () {
        if (!inp.checked) return;
        view.shipMode = key;
        refreshShipFill();
      });
      lab.appendChild(inp);
      lab.appendChild(el('span', 'ds-radio__box'));
      lab.appendChild(el('span', 'ds-radio__label', m[1]));
      opt.appendChild(lab);
      /* подпись способа — вторая строка под радиокнопкой (DS Radio: ds-radio__support) */
      opt.appendChild(el('span', 'ds-radio__support', key === 'cost' ? shipCostText() : shipPriceText()));
      if (key === 'cost' && on) opt.appendChild(shipMarkupField());
      if (key === 'price' && on) opt.appendChild(shipCatField());
      group.appendChild(opt);
    });
    wrap.appendChild(group);
    var info = el('div', 'mp-shipfill__info');
    var ico = el('span', 'ds-icon-size ds-icon-size--5x');
    var glyph = el('span', 'material-icons', 'info');
    glyph.setAttribute('aria-hidden', 'true');
    ico.appendChild(glyph);
    info.appendChild(ico);
    info.appendChild(el('span', 'mp-shipfill__info-txt', 'Цены в ' + n + ' ' + shipPluralLoc(n) + ' будут заменены.'));
    wrap.appendChild(info);
    return wrap;
  }
  /* форма одновременно живёт либо в диалоге, либо в панели — вторую очищаем, чтобы id полей не дублировались */
  function fillShipDialog() {
    var host = $('#shipDialog');
    if (!host) return;
    var slot = host.querySelector('[data-ad-slot="content"]');
    if (!slot) return;
    var panelSlot = $('#shipFillPanel');
    if (panelSlot) panelSlot.innerHTML = '';
    slot.innerHTML = '';
    var wrap = shipFillBuild();
    wrap.id = 'shipFill';
    slot.appendChild(wrap);
  }
  function fillShipPanel() {
    var slot = $('#shipFillPanel');
    if (!slot) return;
    var host = $('#shipDialog');
    if (host) { var dslot = host.querySelector('[data-ad-slot="content"]'); if (dslot) dslot.innerHTML = ''; }
    slot.innerHTML = '';
    slot.appendChild(shipFillBuild());
  }
  function refreshShipFill() {
    if (isShipPanelOpen()) fillShipPanel(); else fillShipDialog();
  }
  function openShipDialog(opts) {
    if (!canShip()) return;
    if (!dialogRowsCount()) return;
    opts = opts || {};
    view.shipMode = opts.mode === 'price' ? 'price' : 'cost';
    view.shipMarkup = opts.markup === undefined ? 0 : opts.markup;
    view.shipCat = opts.cat || 'base';
    view.dialogOpen = true;
    var host = $('#shipDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    applyShipDialogCfg();
    fillShipDialog();
    window.DocumentsAlertDialog.open(host);
    setShipDialogExpanded(true);
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) { try { dlg.focus(); } catch (e) {} }
  }
  /* вариант «панель справа»: та же форма в organisms.base.right-panel (экран panel) */
  function openShipPanel(opts) {
    if (!canShip()) return;
    if (!dialogRowsCount()) return;
    opts = opts || {};
    view.shipMode = opts.mode === 'price' ? 'price' : 'cost';
    view.shipMarkup = opts.markup === undefined ? 0 : opts.markup;
    view.shipCat = opts.cat || 'base';
    view.dialogOpen = true;
    openShipPanelNow(0);
  }
  function openShipPanelNow(tries) {
    var host = ensureShipPanel();
    var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
    if (hostPanel && host && host.parentElement !== hostPanel) hostPanel.appendChild(host);
    fillShipPanel();
    if (host && window.RightPanel && host.__rpConfig) {
      if (!window.RightPanel.isOpen(host)) window.RightPanel.open(host);
      setShipDialogExpanded(true);
      return;
    }
    if (tries < 40) { setTimeout(function () { openShipPanelNow(tries + 1); }, 50); return; }
    if (host) { host.hidden = false; setShipDialogExpanded(true); }
  }

  /* ── фильтр по виду номенклатуры (кнопка-иконка в полосе «Продукты») ───── */
  function isProdFilterOpen() {
    var h = document.getElementById('prodFilterMenu');
    return !!(h && window.Menu && window.Menu.isOpen && window.Menu.isOpen(h));
  }
  /* Виды номенклатуры для фильтра — только те, что реально есть в строках «Продуктов» этого
     документа (заказчик 28.12.2026: «фильтр должен отображать реальное состояние строчек и типов,
     которые есть в продуктах»), в порядке PRODUCT_KINDS. */
  function prodFilterItems() {
    var seen = {};
    ((currentDoc() && currentDoc().items) || []).forEach(function (it) { seen[it.kind || 'product'] = true; });
    return PRODUCT_KINDS.filter(function (k) { return !!seen[k.key]; }).map(function (k) {
      return { key: k.key, label: k.label, checked: (view.prodKinds || []).indexOf(k.key) !== -1 };
    });
  }
  function openProdFilterMenu(anchor) {
    var h = $('#prodFilterMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    window.Menu.open(h, anchor, {
      ariaLabel: 'Фильтр по виду номенклатуры', align: 'end', width: '280px', zIndex: 440,
      checkable: true, markChecked: true, selectAll: true, closeOnReset: false,
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-outlined' },
      defaults: { value: (view.prodKinds || []).slice() },
      items: prodFilterItems()
    });
  }
  function closeProdFilterMenu() {
    var h = $('#prodFilterMenu');
    if (h && window.Menu && window.Menu.isOpen(h)) window.Menu.close(h, 'state');
  }

  /* ── диалог «Заполнить цены»: закрытие и применение ─────────────────────── */
  /* позиции, к которым применяется «Заполнить цены»: отмеченные чекбоксами, а если выбора нет — все
     (вариант «ссылка в шапке»); заказчик 25.12.2026: в обычном режиме кнопки нет — она в режиме выбора строк */
  function shipScopeItems() {
    var items = currentDoc().items || [];
    var sel = view.prodSelected || {};
    var picked = items.filter(function (it) { return sel[prodKey(it)]; });
    return picked.length ? picked : items;
  }
  function dialogRowsCount() {
    return shipScopeItems().length;
  }

  function closeDialog(silent) {
    var host = $('#shipDialog');
    if (host && window.DocumentsAlertDialog) {
      if (silent) window.DocumentsAlertDialog.close(host, 'state');
      else window.DocumentsAlertDialog.close(host, 'cancel');
    }
    var p = shipPanelHost();
    if (p && window.RightPanel && p.__rpConfig) window.RightPanel.close(p, silent ? 'state' : 'cancel');
    view.dialogOpen = false;
    setShipDialogExpanded(false);
  }

  function confirmShip() {
    var host = $('#shipDialog');
    if (host && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(host, 'confirm');
    var p = shipPanelHost();
    if (p && window.RightPanel && p.__rpConfig) window.RightPanel.close(p, 'confirm');
    view.dialogOpen = false;
    setShipDialogExpanded(false);
    var n = applyPrices(view.shipMode, { markup: view.shipMarkup, cat: view.shipCat });
    view.prodSelected = {};
    render();
    showSnack('Цены пересчитаны: ' + n + ' ' + plural(n, 'позиция', 'позиции', 'позиций'), !!story.on);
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
    closeProdFilterMenu();
    closePicker();
    view.page = 'card';
    view.selected = {};
    view.prices = 'base';
    view.cardNumber = '510061';
    view.tab = 'products';
    view.rights = true;
    view.pendingAction = null;
    view.pickerOpen = false;
    view.query = '';
    view.docQuery = '';
    view.listTab = 'active';
    view.listSort = { key: 'date', dir: 'desc' };
    view.listCols = ['num', 'type', 'status', 'date', 'sup', 'rec', 'sum', 'conc', 'edo'];
    view.colsTarget = 'goodsTbl';
    view.shipped = 0;
    view.priceLink = false;
    view.shipMode = 'cost';
    view.shipMarkup = 0;
    view.shipCat = 'base';
    view.prodKinds = [];
    view.prodSelected = {};
    view.prodDeleteOpen = false;
    var delHost = document.getElementById('deleteDialog');
    if (delHost && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(delHost, 'state');
    LIST_FILTER_KINDS.forEach(function (q) { listFilter[q.kind] = []; });
    listColW = {};
    CARD_DOCS['510061'].status = 'draft';
    CARD_DOCS['510061'].items = [];
    if (TABLE_PAT.goodsTbl) { TABLE_PAT.goodsTbl.sort = null; TABLE_PAT.goodsTbl.order = null; TABLE_PAT.goodsTbl.visible = {}; TABLE_PAT.goodsTbl.widths = {}; }
    closeListFilters();
    hideSnack();
    closeDialog(true);
  }

  function addCatalogToDoc() {
    var doc = CARD_DOCS['510061'];
    doc.status = 'draft';
    doc.items = PRODUCT_CATALOG.map(function (p) { return itemFromCatalog(p, 1); });
  }

  /* наценка (%) — только для способа «по себестоимости»: цена = себестоимость × (1 + наценка / 100);
     ценовая категория — только для «по прейскуранту»: цена = прейскурант × коэффициент категории */
  function applyPrices(key, opts) {
    opts = opts || {};
    var markup = Number(opts.markup) || 0;
    var factor = key === 'price' ? shipCat(opts.cat || view.shipCat || 'base').factor : 1;
    var items = shipScopeItems();
    items.forEach(function (it) {
      if (key === 'cost') it.price = round2(it.cost * (1 + markup / 100));
      else it.price = round2(it.list * factor);
    });
    return items.length;
  }

  var currentState = 'default';

  function applyState(id, fromStory) {
    if (!fromStory) stopStory();
    resetDefaults();
    currentState = id;
    /* подвал итогов под нижней консолью остаётся только на демо-экране 9 (selected); в остальных состояниях
       с выделением подвал скрыт, как было до консоли */
    view.pfUnderConsole = id === 'selected';
    /* нижняя консоль — ровно два демо-экрана, где её попросил заказчик: 4-й (журнал с отмеченными
       чекбоксами, меню «Создать») и 10-й (диалог «Удалить 3 позиции?» — «Продукты» с отмеченными
       строками); на всех остальных экранах — обычный Table action header сверху */
    view.bottomConsole = id === 'create-menu' || id === 'delete-confirm';
    if (id === 'story' || id === 'story-viewer') { startStory(STORY_STATES[id] || 's71'); return; }
    if (id === 'list' || id === 'create-menu' || id === 'list-selected' || id === 'list-post-ready') {
      view.page = 'list';
      if (id === 'list-selected' || id === 'list-post-ready' || id === 'create-menu') {
        LIST_ACTIVE.forEach(function (d) {
          if (d.t === 'Расходная накладная' && d.st === 'draft') view.selected[rowKey(d)] = true;
        });
      }
      /* в list-post-ready и create-menu оба черновика РН заполнены продуктами и ценами — «Провести» активна (кнопка заполненная) */
      if (id === 'list-post-ready' || id === 'create-menu') { addCatalogToDoc(); applyPrices('price'); }
    } else if (id === 'details') {
      /* вкладка «Детали» новой РН — форма реквизитов как в админке (расходная накладная № 510058) */
      view.page = 'card';
      view.cardNumber = '510061';
      view.tab = 'details';
    } else if (id === 'new' || id === 'picker') {
      view.page = 'card';
      view.cardNumber = '510061';
    } else {
      view.page = 'card';
      view.cardNumber = '510061';
      addCatalogToDoc();
      /* «Заполнить цены» есть только при выборе чекбоксов (заказчик 25.12.2026): на экранах с диалогом
         и с результатом отмечаем все 6 строк — «Выбрано: 6», «Цены в 6 позициях будут заменены.» */
      if (id === 'menu' || id === 'confirm' || id === 'confirm-price' || id === 'panel' || id === 'after' || id === 'after-markup' || id === 'after-price' || id === 'norights') {
        (CARD_DOCS['510061'].items || []).forEach(function (it) { view.prodSelected[prodKey(it)] = true; });
      }
      if (id === 'link' || id === 'link-menu') view.priceLink = true;
      if (id === 'norights') view.rights = false;
      if (id === 'posted') {
        CARD_DOCS['510061'].status = 'posted';
        CARD_DOCS['510061'].items.forEach(function (it) { it.price = it.list; });
      }
      if (id === 'after') applyPrices('cost', { markup: 0 });
      else if (id === 'after-markup') applyPrices('cost', { markup: 15 });
      else if (id === 'after-price') applyPrices('price', { cat: 'base' });
      /* после «Заполнить» выбор снимается — как в confirmShip */
      if (id === 'after' || id === 'after-markup' || id === 'after-price') view.prodSelected = {};
      /* выбор строк «Продукты»: selected — отмечены 3 позиции; delete-confirm — диалог удаления;
         deleted — 3 позиции удалены, снекбар */
      if (id === 'selected' || id === 'delete-confirm') {
        var selItems = CARD_DOCS['510061'].items || [];
        selItems.slice(0, 3).forEach(function (it) { view.prodSelected[prodKey(it)] = true; });
      }
      if (id === 'deleted') {
        CARD_DOCS['510061'].items = (CARD_DOCS['510061'].items || []).slice(3);
      }
    }
    render();
    if (id === 'link' || id === 'link-menu') {
      /* таблица «Продукты» везде одна и та же (17 колонок, как в админке); колонку «Цена фасовки с НДС» со ссылкой
         прокручиваем в видимую область, чтобы ссылка была видна */
      var linkTbl = document.getElementById('goodsTbl');
      var linkTh = document.querySelector('#gtHead [data-col="price"]');
      if (linkTbl && linkTh) {
        var tr = linkTbl.getBoundingClientRect();
        var hr = linkTh.getBoundingClientRect();
        linkTbl.scrollLeft += Math.round(hr.left - tr.left) - 48;
        syncGoodsSticky();
      }
    }
    if (id === 'delete-confirm') {
      openProdDeleteDialog();
    } else if (id === 'deleted') {
      showSnack(prodDeletedLabel(3), true);
    } else if (id === 'create-menu') {
      openCreateMenu();
    } else if (id === 'picker') {
      openPicker();
    } else if (id === 'menu' || id === 'confirm') {
      /* menu — панель «Заполнить цены» с выбранным «По себестоимости» (наценка 0);
         confirm — та же панель с заполненной наценкой 15 % */
      openShipDialog({ mode: 'cost', markup: id === 'confirm' ? 15 : 0 });
    } else if (id === 'confirm-price' || id === 'link-menu') {
      openShipDialog({ mode: 'price', cat: 'base' });
    } else if (id === 'panel') {
      /* вариант «панель справа»: та же форма «Заполнить цены» в organisms.base.right-panel */
      openShipPanel({ mode: 'cost' });
    } else if (id === 'prod-filter') {
      var fb = document.getElementById('btnProdFilter');
      if (fb) openProdFilterMenu(fb);
    } else if (id === 'after' || id === 'after-price' || id === 'after-markup') {
      var nAll = currentDoc().items.length;
      showSnack('Цены пересчитаны: ' + nAll + ' ' + plural(nAll, 'позиция', 'позиции', 'позиций'), true);
    }
    syncPanelTop();
  }

  /* ── story: сценарии по ролям — отдельный экран на сценарий ───────────────
     Сценарии разные — поэтому два экрана:
       state=story        — С7.1 Бухгалтер: создать РН и изменить цены (12 шагов);
       state=story-viewer — С7.2 Просмотрщик / аудитор: нет права — изменение цен недоступно (2 шага).
     Строка шагов — как в других прототипах раздела, только нумерованные шаги (.mp-rail__item). */
  var story = { on: false, i: 0, timer: null, paused: true, id: 's71' };

  function storyReset() {
    hideSnack();
    closeDialog(true);
    closePicker();
    view.cardNumber = '510061';
    view.tab = 'products';
    view.rights = true;
    CARD_DOCS['510061'].status = 'draft';
    CARD_DOCS['510061'].items = [];
  }
  function storyList() {
    storyReset();
    view.page = 'list';
    render();
  }
  function storyCard(step) {
    storyReset();
    view.page = 'card';
    if (step === 'picker') { render(); openPicker(); return; }
    if (step !== 'new') addCatalogToDoc();
    /* «Заполнить цены» — только при выборе чекбоксов: в шагах с диалогом отмечаем все строки */
    if (step === 'menu' || step === 'confirm' || step === 'confirm-price') {
      (CARD_DOCS['510061'].items || []).forEach(function (it) { view.prodSelected[prodKey(it)] = true; });
    }
    if (step === 'posted') {
      CARD_DOCS['510061'].status = 'posted';
      CARD_DOCS['510061'].items.forEach(function (it) { it.price = it.list; });
    }
    if (step === 'norights') view.rights = false;
    render();
    if (step === 'menu') openShipDialog({ mode: 'cost', markup: 0 });
    if (step === 'confirm') openShipDialog({ mode: 'cost', markup: 15 });
    if (step === 'confirm-price') openShipDialog({ mode: 'price', cat: 'base' });
  }
  var STORY_GROUPS = [
    {
      key: 's71', role: 'Бухгалтер', title: 'Создать РН и изменить цены отгрузкой',
      goal: 'создать расходную накладную, добавить продукты и проставить цены одним действием', how: 'как будет',
      steps: [
        { ms: 2800, cue: 'Журнал «Документы» — кнопка «Создать»', run: function () { storyList(); } },
        { ms: 2600, cue: '«Создать» → меню типов документов — «Расходная накладная»', run: function () { storyList(); openCreateMenu(); } },
        { ms: 2800, cue: 'Новая РН: «Продукты» пусто — «Добавить продукты»', run: function () { storyCard('new'); } },
        { ms: 3000, cue: '«Добавить продукты» → выбор номенклатуры', run: function () { storyCard('picker'); } },
        { ms: 3000, cue: 'Позиции добавлены: себестоимость есть, «Цена» пустая', run: function () { storyCard('filled'); } },
        { ms: 2600, cue: '«Заполнить цены» → панель справа: способ и «Наценка, %»', run: function () { storyCard('menu'); } },
        { ms: 2800, cue: 'По себестоимости, наценка 15 %', run: function () { storyCard('confirm'); } },
        { ms: 3200, cue: '«Заполнить» → цены по себестоимости с наценкой, снекбар', run: function () { confirmShip(); } },
        { ms: 3000, cue: 'Способ «По прейскуранту ресторана» → «Ценовая категория»', run: function () { storyCard('confirm-price'); } },
        { ms: 3200, cue: '«Заполнить» → цены из прейскуранта, снекбар', run: function () { confirmShip(); } },
        { ms: 3000, cue: '«Провести» → проведённая РН: кнопок нет', run: function () { storyCard('filled'); applyPrices('price'); render(); postDocFromCard(); } }
      ]
    },
    {
      key: 's72', role: 'Просмотрщик / аудитор', title: 'Нет права — изменение цен недоступно',
      goal: 'убедиться, что без права изменения цен действий нет', how: 'как будет',
      steps: [
        { ms: 2800, cue: 'Черновик РН: баннер «нет права», кнопок нет', run: function () { storyCard('norights'); } },
        { ms: 3000, cue: 'Проведённая РН: кнопок нет', run: function () { storyCard('posted'); } }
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
  function storyShowCard(num, rights) {
    hideSnack();
    closeDialog(true);
    view.cardNumber = num;
    view.tab = 'products';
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
    syncGoodsSticky();
  }

  /* ── шапки, вкладки, блоки ─────────────────────────────────────────────── */
  function applyListHeader() {
    var host = document.getElementById('listHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    /* шапка журнала статична (режим journal + стили кнопок): применяем один раз — повторный apply
       пересобирает разметку и закрывает открытое поле поиска (зависимость: поиск живёт, пока его не закроют) */
    if (host.__listHeaderApplied) return;
    host.__listHeaderApplied = true;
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
        var v = (e.detail && (e.detail.value || '')) || '';
        /* событие приходит и на открытие поля с прежним значением — реагируем только на смену запроса */
        if (v === view.query) return;
        view.query = v;
        /* зависимость поиск -> отметки: запрос меняет набор видимых строк — отметки сбрасываются
           (как в «Массовом удалении»), чтобы под действие не попали строки, которых не видно */
        view.selected = {};
        renderList();
        syncFooters();
      });
    }

    var listTabs = document.getElementById('listTabs');
    if (listTabs) {
      listTabs.addEventListener('documents-tabs-change', function (e) {
        view.listTab = (e.detail && e.detail.id) || 'active';
        /* зависимость вкладки -> отметки: смена вкладки сбрасывает выбор (как в журналах разделa) */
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
      });
      lbody.addEventListener('click', function (e) {
        var link = e.target && e.target.closest ? e.target.closest('[data-open-doc]') : null;
        if (link) { openCard(link.getAttribute('data-open-doc')); return; }
      });
      lbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var link = e.target && e.target.closest ? e.target.closest('[data-open-doc]') : null;
        if (link) { e.preventDefault(); openCard(link.getAttribute('data-open-doc')); }
      });
    }

    /* действия выделения журнала — в нижней консоли #listConsole (та же полоса Table action header внизу) */
    ['listBar', 'listConsole'].forEach(function (hostId) {
      var host = document.getElementById(hostId);
      if (!host) return;
      host.addEventListener('documents-toolbar-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'post') { postSelectedList(); return; }
        if (a !== 'delete') return;
        var n = listSelectedCount();
        if (!n) return;
        view.selected = {};
        renderList();
        showSnack('Удалено: ' + n + ' ' + plural(n, 'документ', 'документа', 'документов'), false);
      });
      host.addEventListener('documents-toolbar-clear-selection', function () {
        view.selected = {};
        renderList();
      });
    });

    var createMenu = document.getElementById('createMenu');
    if (createMenu) {
      createMenu.addEventListener('menu-select', function (e) {
        var key = e.detail && e.detail.key;
        if (key === 'Расходная накладная') newExpenseDoc();
      });
    }

    var docHeader = document.getElementById('docHeader');
    if (docHeader) {
      docHeader.addEventListener('documents-header-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'back') applyState('list');
        else if (a === 'post') postDocFromCard();
      });
      docHeader.addEventListener('header-content-search', function (e) {
        var v = (e.detail && (e.detail.value || '')) || '';
        /* событие приходит и на открытие поля с прежним значением — реагируем только на смену запроса */
        if (v === view.docQuery) return;
        view.docQuery = v;
        /* зависимость поиск -> отметки: смена запроса сбрасывает отметки строк «Продукты» */
        view.prodSelected = {};
        if (view.page === 'card') {
          renderProductsTable();
          syncFooters();
        }
      });
    }

    var ptblBar = document.getElementById('ptblBar');
    if (ptblBar) {
      ptblBar.addEventListener('documents-toolbar-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'price') {
          openShipDialog({ mode: 'cost' });
        } else if (a === 'filter') {
          var fb = document.getElementById('btnProdFilter');
          if (fb) openProdFilterMenu(fb);
        } else if (a === 'add-products') {
          openPicker();
        } else if (a === 'delete') {
          openProdDeleteDialog();
        }
      });
      ptblBar.addEventListener('documents-toolbar-clear-selection', function () {
        view.prodSelected = {};
        renderProductsTable();
      });
    }

    /* нижняя консоль выбранных строк «Продукты» — блок molecules.documents.table-toolbar:
       действие «Удалить» и очистка выбора крестиком (как у полосы над таблицей) */
    var pcon = document.getElementById('prodConsole');
    if (pcon) {
      pcon.addEventListener('documents-toolbar-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'price') openShipDialog({ mode: 'cost' });
        else if (a === 'filter') { var fb = pcon.querySelector('[data-tt-action="filter"]'); if (fb) openProdFilterMenu(fb); }
        else if (a === 'add-products') openPicker();
        else if (a === 'delete') openProdDeleteDialog();
      });
      pcon.addEventListener('documents-toolbar-clear-selection', function () {
        view.prodSelected = {};
        renderProductsTable();
        syncFooters();
      });
    }

    var delDialog = document.getElementById('deleteDialog');
    if (delDialog) {
      delDialog.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'delete') confirmProdDelete();
        else if (a === 'cancel') closeProdDeleteDialog();
      });
      delDialog.addEventListener('documents-dialog-close', function () {
        if (view.prodDeleteOpen) view.prodDeleteOpen = false;
      });
    }

    var docTabs = document.getElementById('docTabs');
    if (docTabs) {
      docTabs.addEventListener('documents-tabs-change', function (e) {
        var id = e.detail && e.detail.id;
        if (!id || view.tab === id) return;
        view.tab = id;
        /* зависимость вкладки -> отметки: смена вкладки карточки сбрасывает выбор строк «Продукты» */
        view.prodSelected = {};
        var host = document.getElementById('docTabs');
        if (host && window.DocumentsTabsBar && window.DocumentsTabsBar.setActive) window.DocumentsTabsBar.setActive(host, view.tab);
        renderPanes();
        syncProdConsole();
        syncFooters();
      });
    }

    /* меню «Ценовая категория» в панели «Заполнить цены» */
    var shipCatMenu = document.getElementById('shipCatMenu');
    if (shipCatMenu) {
      shipCatMenu.addEventListener('menu-select', function (e) {
        var key = e.detail && e.detail.key;
        if (!key) return;
        view.shipCat = key;
        refreshShipFill();
        var sel = document.getElementById('shipCatSelect');
        if (sel) sel.setAttribute('aria-expanded', 'false');
      });
      shipCatMenu.addEventListener('menu-close', function () {
        var sel = document.getElementById('shipCatSelect');
        if (sel) sel.setAttribute('aria-expanded', 'false');
      });
    }

    /* меню выбора значения в редактируемых ячейках «Продуктов» (Размер, Фасовка) */
    var prodCellMenu = document.getElementById('prodCellMenu');
    if (prodCellMenu) {
      prodCellMenu.addEventListener('menu-select', function (e) {
        var key = e.detail && e.detail.key;
        var cell = view.prodCell;
        view.prodCell = null;
        if (!key || !cell) return;
        var doc = currentDoc();
        (doc.items || []).forEach(function (it) {
          if (prodKey(it) === cell.row) it[cell.col] = key;
        });
        renderProductsTable();
        syncFooters();
      });
      prodCellMenu.addEventListener('menu-close', function () {
        view.prodCell = null;
        Array.prototype.forEach.call(document.querySelectorAll('#gtBody [data-col="size"], #gtBody [data-col="pack"]'), function (c) {
          c.setAttribute('aria-expanded', 'false');
        });
      });
    }

    var prodFilterMenu = document.getElementById('prodFilterMenu');
    if (prodFilterMenu) {
      prodFilterMenu.addEventListener('menu-apply', function (e) {
        var val = (e.detail && e.detail.value) || [];
        view.prodKinds = val.slice();
        renderProductsTable();
        var fb = document.getElementById('btnProdFilter');
        if (fb) fb.setAttribute('aria-expanded', 'false');
      });
      prodFilterMenu.addEventListener('menu-reset', function () {
        view.prodKinds = [];
        renderProductsTable();
      });
      prodFilterMenu.addEventListener('menu-close', function () {
        var fb = document.getElementById('btnProdFilter');
        if (fb) fb.setAttribute('aria-expanded', 'false');
      });
    }

    var shipDialog = document.getElementById('shipDialog');
    if (shipDialog) {
      shipDialog.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'apply') confirmShip();
        else if (a === 'cancel') closeDialog(false);
      });
      shipDialog.addEventListener('documents-dialog-close', function () {
        view.dialogOpen = false;
        view.pendingAction = null;
        setShipDialogExpanded(false);
      });
    }

    /* вариант «панель справа»: крестик / Esc / клик по затемнению и кнопки подвала */
    var shipPanel = document.getElementById('shipPanel');
    if (shipPanel) {
      shipPanel.addEventListener('right-panel-close', function () {
        view.dialogOpen = false;
        view.pendingAction = null;
        setShipDialogExpanded(false);
      });
    }
    var btnPanelCancel = document.getElementById('btnPanelCancel');
    if (btnPanelCancel) btnPanelCancel.addEventListener('click', function () { closeDialog(false); });
    var btnPanelApply = document.getElementById('btnPanelApply');
    if (btnPanelApply) btnPanelApply.addEventListener('click', function () { confirmShip(); });

    var pickDialog = document.getElementById('pickDialog');
    if (pickDialog) {
      pickDialog.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'add') {
          var added = addPickedProducts();
          closePicker();
          render();
          if (added) showSnack('Добавлено ' + added + ' ' + plural(added, 'позиция', 'позиции', 'позиций'), false);
        } else if (a === 'cancel') {
          closePicker();
        }
      });
      pickDialog.addEventListener('documents-dialog-close', function () {
        view.pickerOpen = false;
      });
    }

    var colsMenu = document.getElementById('colsMenu');
    if (colsMenu) {
      colsMenu.addEventListener('menu-apply', function (e) {
        var d = e.detail || {};
        var values = d.value || [];
        var keys = (d.order && d.order.length) ? d.order.filter(function (k) { return values.indexOf(k) !== -1; }) : values.slice();
        if (!keys.length) return;
        var p = TABLE_PAT.goodsTbl;
        if (!p) return;
        p.order = keys;
        p.visible = {};
        p.cols.forEach(function (c) { p.visible[c.key] = keys.indexOf(c.key) !== -1; });
        renderProductsTable();
      });
    }

    /* перетаскивание колонок за шапку: список документов и продукты —
       порядок тот же, что у меню «Столбцы» */
    if (window.DSPatterns && window.DSPatterns.colDrag) {
      window.DSPatterns.colDrag.register('ltbl', {
        move: function (key, targetKey, before) {
          var keys = view.listCols.slice();
          var from = keys.indexOf(key), ti = keys.indexOf(targetKey);
          if (from < 0 || ti < 0) return;
          keys.splice(from, 1);
          ti = keys.indexOf(targetKey);
          keys.splice(before ? ti : ti + 1, 0, key);
          view.listCols = keys;
          renderListTable();
        }
      });
      var gp = TABLE_PAT.goodsTbl;
      window.DSPatterns.colDrag.register('goodsTbl', {
        move: function (key, targetKey, before) {
          var keys = (gp.order && gp.order.length) ? gp.order.slice() : gp.cols.map(function (c) { return c.key; });
          var from = keys.indexOf(key), ti = keys.indexOf(targetKey);
          if (from < 0 || ti < 0) return;
          keys.splice(from, 1);
          ti = keys.indexOf(targetKey);
          keys.splice(before ? ti : ti + 1, 0, key);
          gp.order = keys;
          renderProductsTable();
        }
      });
    }

    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.frame')) storyPauseOnUser(e);
    });
    document.addEventListener('keydown', function (e) {
      if (view.dialogOpen) return;
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target && e.target.classList && e.target.classList.contains('mp-rail__item')) {
        var railItems = [].slice.call(document.querySelectorAll('.mp-rail__item'));
        var ri = railItems.indexOf(e.target);
        var rnext = railItems[ri + (e.key === 'ArrowRight' ? 1 : -1)];
        if (rnext) { e.preventDefault(); rnext.focus(); }
      }
    });
  }

  function newExpenseDoc() {
    view.page = 'card';
    view.cardNumber = '510061';
    view.tab = 'products';
    view.rights = true;
    view.docQuery = '';
    CARD_DOCS['510061'].status = 'draft';
    CARD_DOCS['510061'].items = [];
    render();
  }

  function openCard(number) {
    if (!CARD_DOCS[number]) return;
    view.page = 'card';
    view.cardNumber = number;
    view.tab = 'products';
    view.docQuery = '';
    render();
  }

  /* ── загрузка ───────────────────────────────────────────────────────────── */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    applyListHeader();
    applyListTabs();
    applyProdDeleteDialog();
    initListFilters();
    bindEvents();
    var initial = (location.search.match(/[?&]state=([a-z0-9-]+)/) || [])[1] || window.__mpDefaultState || 'default';
    applyState(initial);
    syncPanelTop();
    [0, 120, 400, 1000].forEach(function (t) { setTimeout(syncPanelTop, t); });
    window.addEventListener('resize', syncPanelTop);
    var goodsTblEl = document.getElementById('goodsTbl');
    if (goodsTblEl) goodsTblEl.addEventListener('scroll', syncGoodsSticky);
    window.addEventListener('load', syncPanelTop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncPanelTop);
  }
  document.addEventListener('dsreview:state', function (e) {
    if (!booted) return;
    applyState((e.detail && e.detail.id) || 'default');
    syncPanelTop();
  });

  document.addEventListener('dsblocks:ready', boot);
  var bootPoll = setInterval(function () {
    var loaded = window.DSConnect && window.DSConnect.blocks && window.DSConnect.blocks.length > 0 &&
      window.DocumentsHeaderContent && window.DocumentsTableToolbar && window.DocumentsTabsBar &&
      window.DocumentsAlertDialog && window.DocumentsTotals && window.DocumentsFixedFooter && window.Menu && window.Snackbar && window.RightPanel &&
      window.DocumentsRequisites && window.FilterPanel && window.DocumentsFilterPanel;
    if (loaded) { clearInterval(bootPoll); boot(); }
  }, 40);
  setTimeout(function () { clearInterval(bootPoll); boot(); }, 15000);
})();
