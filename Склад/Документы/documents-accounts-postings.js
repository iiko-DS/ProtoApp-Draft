/* Документы · Счета и проводки — переходы-мосты документ ↔ проводки, удаление проводки оплаты,
   мост из ОПиУ (PB-4641 · PB-8725 · PB-8682 · PB-4671). ТЗ: TZ-documents-accounts-postings.md.
   Состояния (?state=): accounts | list | doc | docmenu | draft | postings | allpostings | delconfirm |
   afterdelete | nodel | opiu | empty | norights | story.
   Каркас — Design-System/connect.js; блоки ДС (data-blocks): molecules.base.page-grid,
   molecules.documents.header-content, molecules.documents.tabs-bar, molecules.documents.table-toolbar,
   molecules.documents.totals, molecules.documents.alert-dialog, molecules.base.snackbar,
   organisms.documents.requisites, organisms.documents.filter-panel, molecules.base.menu. */
(function () {
  'use strict';

  var DOCS = {
    pn: {
      headerType: 'purchase-invoice',
      typeLabel: 'Приходная накладная',
      number: '510108',
      date: '14.12.2026',
      headerTitle: 'Приходная накладная № 510108 от 14.12.2026',
      reqProfile: 'purchase-invoice',
      reqValues: {
        date: '14.12.2026',
        number: '510108',
        supplier: 'ООО «Пряники»',
        warehouse: 'Основной',
        address: 'Россия, Москва, ул. Орджоникидзе, д. 14, оф. 12',
        orderLink: '002-047',
        orderNumber: '002-047',
        vatInvoice: 'СФ-0212-510108',
        vatDate: '14.12.2026',
        incomingNumber: 'ВХ-510108',
        ttn: '003-000000001',
        paymentAccountNumber: '002-047',
        concept: 'Пицца',
        creditEmployee: false,
        comment: 'Поставка недели 50',
        vatRate: '20 %'
      },
      products: [
        { name: 'Томаты сладкие 500 г', code: '20210-003', qty: 2, unit: 'шт', price: 149,  sum: 298,  kind: 'product' },
        { name: 'Моцарелла 2 кг',       code: '20211-001', qty: 1, unit: 'шт', price: 1249, sum: 1249, kind: 'product' },
        { name: 'Мука пшеничная 10 кг', code: '20300-007', qty: 3, unit: 'шт', price: 899,  sum: 2697, kind: 'product' },
        { name: 'Пеперони 1 кг',        code: '20215-004', qty: 2, unit: 'шт', price: 1199, sum: 2398, kind: 'semi' }
      ],
      totals: { sumVat: 6642, vat: 1107, noVat: 5535 },
      edo: {
        title: 'УПД № 510108-УПД от 14.12.2026',
        status: 'Подписан', tone: 'positive',
        note: 'Документ подписан в ЭДО — редактирование заблокировано'
      },
      marks: {
        summary: 'Промаркировано 2 из 4 позиций',
        rows: [
          { name: 'Томаты сладкие 500 г', status: 'промаркирован' },
          { name: 'Моцарелла 2 кг',       status: 'промаркирован' },
          { name: 'Мука пшеничная 10 кг', status: 'не требуется' },
          { name: 'Пеперони 1 кг',        status: 'не требуется' }
        ]
      }
    },
    rn: {
      headerType: 'expense-invoice',
      typeLabel: 'Расходная накладная',
      number: '510057',
      date: '14.12.2026',
      headerTitle: 'Расходная накладная № 510057 от 14.12.2026',
      reqProfile: 'expense-invoice-admin',
      reqValues: {
        date: '14.12.2026',
        number: '510057',
        supplier: 'ООО «Продавцы кваса»',
        warehouse: 'Основной',
        counterpartyType: 'Внешний поставщик',
        revenueAccount: 'Торговая выручка',
        expenseAccount: 'Расход продуктов',
        paymentAccountNumber: '002-048',
        concept: 'Без концепции',
        comment: 'Реализация по накладной',
        vatRate: '20 %'
      },
      products: [
        { name: 'Американо', code: '00101', qty: 1, unit: 'шт', price: 250, sum: 250, kind: 'item' },
        { name: 'Капучино',  code: '00102', qty: 1, unit: 'шт', price: 250, sum: 250, kind: 'item' }
      ],
      totals: { sumVat: 500, vat: 83.33, noVat: 416.67 },
      edo: {
        title: 'УПД № 510057-УПД от 14.12.2026',
        status: 'Отправлен', tone: 'warning',
        note: 'УПД отправлен получателю — ожидается подпись'
      },
      marks: {
        summary: 'Промаркировано 1 из 2 позиций',
        rows: [
          { name: 'Американо', status: 'промаркирован' },
          { name: 'Капучино',  status: 'не требуется' }
        ]
      }
    },
    /* документы для экрана «Проводки по счёту из ОПиУ» (PB-8682): номера 510052 и 510044 */
    pn052: {
      headerType: 'purchase-invoice',
      typeLabel: 'Приходная накладная',
      number: '510052',
      date: '05.12.2026',
      headerTitle: 'Приходная накладная № 510052 от 05.12.2026',
      reqProfile: 'purchase-invoice',
      reqValues: {
        date: '05.12.2026',
        number: '510052',
        supplier: 'ООО «Молочный дом»',
        warehouse: 'Основной',
        address: 'Россия, Москва, ул. Орджоникидзе, д. 14, оф. 12',
        orderLink: '002-041',
        orderNumber: '002-041',
        vatInvoice: 'СФ-0212-510052',
        vatDate: '05.12.2026',
        incomingNumber: 'ВХ-510052',
        ttn: '003-000000002',
        paymentAccountNumber: '002-041',
        concept: 'Пицца',
        creditEmployee: false,
        comment: 'Поставка молочной продукции',
        vatRate: '20 %'
      },
      products: [
        { name: 'Молоко 3,2% 1 л', code: '20101-004', qty: 10, unit: 'шт', price: 85,  sum: 850,  kind: 'product' },
        { name: 'Сливки 33% 1 л',  code: '20104-002', qty: 5,  unit: 'шт', price: 450, sum: 2250, kind: 'product' }
      ],
      totals: { sumVat: 3100, vat: 516.67, noVat: 2583.33 },
      edo: {
        title: 'УПД № 510052-УПД от 05.12.2026',
        status: 'Подписан', tone: 'positive',
        note: 'Документ подписан в ЭДО — редактирование заблокировано'
      },
      marks: {
        summary: 'Промаркировано 2 из 2 позиций',
        rows: [
          { name: 'Молоко 3,2% 1 л', status: 'промаркирован' },
          { name: 'Сливки 33% 1 л',  status: 'промаркирован' }
        ]
      }
    },
    pn044: {
      headerType: 'purchase-invoice',
      typeLabel: 'Приходная накладная',
      number: '510044',
      date: '12.12.2026',
      headerTitle: 'Приходная накладная № 510044 от 12.12.2026',
      reqProfile: 'purchase-invoice',
      reqValues: {
        date: '12.12.2026',
        number: '510044',
        supplier: 'ООО «Пряники»',
        warehouse: 'Основной',
        address: 'Россия, Москва, ул. Орджоникидзе, д. 14, оф. 12',
        orderLink: '002-043',
        orderNumber: '002-043',
        vatInvoice: 'СФ-0212-510044',
        vatDate: '12.12.2026',
        incomingNumber: 'ВХ-510044',
        ttn: '003-000000003',
        paymentAccountNumber: '002-043',
        concept: 'Пицца',
        creditEmployee: false,
        comment: 'Допоставка сырья',
        vatRate: '20 %'
      },
      products: [
        { name: 'Томаты сладкие 500 г', code: '20210-003', qty: 8, unit: 'шт', price: 160, sum: 1280, kind: 'product' }
      ],
      totals: { sumVat: 1280, vat: 213.33, noVat: 1066.67 },
      edo: {
        title: 'УПД № 510044-УПД от 12.12.2026',
        status: 'Подписан', tone: 'positive',
        note: 'Документ подписан в ЭДО — редактирование заблокировано'
      },
      marks: {
        summary: 'Промаркировано 1 из 1 позиции',
        rows: [
          { name: 'Томаты сладкие 500 г', status: 'промаркирован' }
        ]
      }
    },
    /* черновик (ПН № 510090, в журнале — «Черновик»): карточка та же, разница только в статусе —
       правило черновика draft-standard («Сохранить» / «Провести», меню «Копировать» / «Удалить»);
       после «Провести» документ становится проведённым и в меню ⋮ появляется «Проводки» */
    pnEmpty: {
      headerType: 'purchase-invoice',
      typeLabel: 'Приходная накладная',
      status: 'draft',
      number: '510090',
      account: 'Задолженность перед поставщиками',
      date: '09.02.2026',
      headerTitle: 'Приходная накладная № 510090 от 09.02.2026',
      reqProfile: 'purchase-invoice',
      reqValues: {
        date: '09.02.2026',
        number: '510090',
        supplier: 'Demka-victory-3: Склад НКБШ_Победы_37',
        warehouse: 'Склад Авроры_211',
        address: 'Россия, Москва, ул. Орджоникидзе, д. 14, оф. 12',
        orderLink: '002-012',
        orderNumber: '002-012',
        vatInvoice: 'СФ-0212-510090',
        vatDate: '09.02.2026',
        incomingNumber: 'ВХ-510090',
        ttn: '003-000000004',
        paymentAccountNumber: '002-012',
        concept: 'Без концепции',
        creditEmployee: false,
        comment: '',
        vatRate: '20 %'
      },
      products: [
        { name: 'Молоко 3,2 % 1 л',   code: '20101-001', qty: 20, unit: 'шт', price: 89,  sum: 1780, kind: 'product' },
        { name: 'Сметана 20 % 0,5 кг', code: '20102-004', qty: 10, unit: 'шт', price: 149, sum: 1490, kind: 'product' },
        { name: 'Творог 9 % 0,2 кг',  code: '20103-002', qty: 10, unit: 'шт', price: 173, sum: 1730, kind: 'product' }
      ],
      totals: { sumVat: 5000, vat: 833.33, noVat: 4166.67 },
      edo: {
        title: 'УПД по документу не формировался',
        status: 'Не сформирован', tone: '',
        note: 'Документ не проведён — УПД в ЭДО не отправлялся'
      },
      marks: {
        summary: 'Маркировки нет',
        rows: []
      }
    }
  };

  /* Колонки таблицы проводок — 14 колонок Figma «Финансы» 1:1 и ширины из ТЗ v3 */
  var POSTING_COLS = [
    { key: 'accDate',  title: 'Учётная дата',     cls: 'c-accdate' },
    { key: 'postDate', title: 'Дата проводки',    cls: 'c-postdate' },
    { key: 'type',     title: 'Тип',              cls: 'c-ptype' },
    { key: 'number',   title: 'Номер',            cls: 'c-pnum', link: true },
    { key: 'orderNo',  title: 'Номер ордера',     cls: 'c-order' },
    { key: 'corrAcc',  title: 'Корр. счёт',       cls: 'c-corracc' },
    { key: 'chief',    title: 'Шеф-контрагент',   cls: 'c-chief' },
    { key: 'corrCpty', title: 'Корр.-контрагент', cls: 'c-corr' },
    { key: 'comment',  title: 'Комментарий',      cls: 'c-comment' },
    { key: 'debit',    title: 'Дебет',            cls: 'c-debit',   num: true, money: true },
    { key: 'credit',   title: 'Кредит',           cls: 'c-credit',  num: true, money: true },
    { key: 'balance',  title: 'Остаток',          cls: 'c-balance', num: true, money: true },
    { key: 'concept',  title: 'Концепция',        cls: 'c-concept' },
    { key: 'ddvs',     title: 'Статья ДДС',       cls: 'c-ddvs' }
  ];

  /* Проводки — таблица из ТЗ v3 (Дебет = Кредит в строке, Остаток нарастающий: 6 642,00 → 4 642,00 → 0,00).
     dir: 1 — приход (остаток растёт), -1 — оплата/зачёт (остаток уменьшается). */
  var POSTINGS = [
    { doc: 'pn', accDate: '14.12.2026', postDate: '14.12.2026', type: 'Приход', number: '510108',
      orderNo: '—', corrAcc: 'Задолженность перед поставщиками', chief: '—', corrCpty: 'ООО «Пряники»',
      comment: 'Поставка недели 50', debit: 6642, credit: 6642, dir: 1, concept: 'Пицца', restaurant: 'Основной', opiu: true },
    { doc: 'pn', accDate: '15.12.2026', postDate: '15.12.2026', type: 'Зачет оплаты накладной', number: '510108',
      orderNo: '—', corrAcc: 'Денежные средства, безналичные', chief: '—', corrCpty: 'ООО «Пряники»',
      comment: 'Аванс по счёту № 45', debit: 2000, credit: 2000, dir: -1, concept: 'Пицца', restaurant: 'Основной' },
    { doc: 'pn', accDate: '20.12.2026', postDate: '20.12.2026', type: 'Оплата накладной', number: '510108',
      orderNo: '—', corrAcc: 'Денежные средства, безналичные', chief: '—', corrCpty: 'ООО «Пряники»',
      comment: 'Оплата остатка, статья ДДС «Оплата накладных»', debit: 4642, credit: 4642, dir: -1,
      concept: 'Пицца', restaurant: 'Основной', ddvs: 'Оплата накладных' },
    /* проводки по счёту для моста из ОПиУ (PB-8682): «Задолженность перед поставщиками», период 01–31.12.2026 */
    { doc: 'pn052', accDate: '05.12.2026', postDate: '05.12.2026', type: 'Приход', number: '510052',
      orderNo: '—', corrAcc: 'Задолженность перед поставщиками', chief: '—', corrCpty: 'ООО «Молочный дом»',
      comment: 'Поставка молочной продукции', debit: 3100, credit: 3100, dir: 1, concept: 'Пицца', restaurant: 'Основной', opiu: true },
    { doc: 'pn044', accDate: '12.12.2026', postDate: '12.12.2026', type: 'Приход', number: '510044',
      orderNo: '—', corrAcc: 'Задолженность перед поставщиками', chief: '—', corrCpty: 'ООО «Пряники»',
      comment: 'Допоставка сырья', debit: 1280, credit: 1280, dir: 1, concept: 'Пицца', restaurant: 'Основной', opiu: true },
    { doc: 'rn', accDate: '14.12.2026', postDate: '14.12.2026', type: 'Расход', number: '510057',
      orderNo: '—', corrAcc: 'Товары', chief: '—', corrCpty: 'ООО «Продавцы кваса»',
      comment: 'Реализация по накладной', debit: 500, credit: 500, dir: 1, concept: 'Без концепции', restaurant: 'Основной' },
    { doc: 'rn', accDate: '14.12.2026', postDate: '14.12.2026', type: 'Оплата накладной', number: '510057',
      orderNo: '—', corrAcc: 'Денежные средства, безналичные', chief: '—', corrCpty: 'ООО «Продавцы кваса»',
      comment: 'Оплата накладной', debit: 500, credit: 500, dir: -1, concept: 'Без концепции', restaurant: 'Основной' }
  ];

  /* Панель «Фильтры» проводок — organisms.documents.filter-panel, 6 полей из ТЗ v3 (каркас) */
  var POSTING_FILTER_KEYS = ['type', 'corrAcc', 'chief', 'corrCpty', 'concept', 'ddvs'];
  function postingFieldOptions(key) {
    var seen = {}, out = [];
    POSTINGS.forEach(function (p) {
      var v = p[key];
      if (v === undefined || v === null || v === '' || seen[v]) return;
      seen[v] = 1;
      out.push({ value: v, label: v });
    });
    return out;
  }
  function postingFilterFields() {
    return [
      { id: 'type', type: 'multiselect', label: 'Тип', placeholder: 'Тип', options: postingFieldOptions('type') },
      { id: 'corrAcc', type: 'multiselect', label: 'Корр. счёт', placeholder: 'Корр. счёт', options: postingFieldOptions('corrAcc') },
      { id: 'chief', type: 'multiselect', label: 'Шеф-контрагент', placeholder: 'Шеф-контрагент', options: postingFieldOptions('chief') },
      { id: 'corrCpty', type: 'multiselect', label: 'Корр.-контрагент', placeholder: 'Корр.-контрагент', options: postingFieldOptions('corrCpty') },
      { id: 'concept', type: 'multiselect', label: 'Концепции', placeholder: 'Концепции', options: postingFieldOptions('concept') },
      { id: 'ddvs', type: 'multiselect', label: 'Статья ДДС', placeholder: 'Статья ДДС', options: postingFieldOptions('ddvs') }
    ];
  }
  /* применённые фильтры панели проводок (6 полей) */
  var postingFilter = {};

  /* Вкладки карточки — 4 вкладки ТЗ v3 */
  var TABS = [
    { id: 'details',  elId: 'tabDetails',  label: 'Детали',     pane: 'paneDetails' },
    { id: 'products', elId: 'tabProducts', label: 'Продукты',   pane: 'paneProducts' },
    { id: 'edo',      elId: 'tabEdo',      label: 'ЭДО',        pane: 'paneEdo' },
    { id: 'marking',  elId: 'tabMarking',  label: 'Маркировка', pane: 'paneMarking' }
  ];

  /* Колонки таблицы «Продукты» — те же 17 колонок, что в «Расходной накладной» (демка 510058, вкладка
     Products) и «Массовом удалении»: одна таблица «Продукты» на все прототипы (заказчик 25.12.2026:
     «она должна выглядеть одинаково везде»; 28.12.2026: «Где все колонки???») */
  var PRODUCT_COLS = [
    { key: 'num',       title: '№',                      cls: 'c-gnum',      num: true, sortable: false },
    { key: 'name',      title: 'Название',               cls: 'c-gname' },
    { key: 'code',      title: 'Артикул',                cls: 'c-gcode' },
    { key: 'size',      title: 'Размер',                 cls: 'c-gsize' },
    { key: 'pack',      title: 'Фасовка',                cls: 'c-gpack' },
    { key: 'qty',       title: 'Количество фасовок',     cls: 'c-gqty',      num: true },
    { key: 'basePack',  title: 'Баз. ед. в фасовке',     cls: 'c-gbase',     num: true },
    { key: 'qtyBase',   title: 'Количество в баз. ед.',  cls: 'c-gqtybase',  num: true },
    { key: 'wh',        title: 'Склад',                  cls: 'c-gwh' },
    { key: 'price',     title: 'Цена фасовки с НДС',     cls: 'c-gprice',    num: true, money: true },
    { key: 'vat',       title: 'Ставка НДС',             cls: 'c-gvat',      num: true },
    { key: 'net',       title: 'Сумма без НДС',          cls: 'c-gnet',      num: true, money: true },
    { key: 'vatSum',    title: 'Сумма НДС',              cls: 'c-gvatsum',   num: true, money: true },
    { key: 'total',     title: 'Сумма с НДС',            cls: 'c-gtotal',    num: true, money: true },
    { key: 'ratio',     title: 'Коэффициент списания',   cls: 'c-gratio',    num: true },
    { key: 'cost',      title: 'Себестоимость ед.',      cls: 'c-gcost',     num: true, money: true },
    { key: 'costTotal', title: 'Сумма себестоимости',    cls: 'c-gcosttotal', num: true, money: true }
  ];

  /* Колонки списка документов (журнал) — 9 колонок: Номер первой (как было до 24.12.2026), затем
     Тип документа · Статус (отдельная колонка, сразу после «Тип документа») · Дата · Поставщик ·
     Получатель · Сумма · Концепция · ЭДО; перед ними колонка выбора (чекбоксы).
     Ширины (documents-accounts-postings.html, #ltbl) — как у тех же колонок журнала documents.html:
     c-lnum 96, c-ltype 180, c-lstatus 120, c-ldate 140, c-lsup 152, c-lrec 154, c-lsum 112, c-lconc 150, c-ledo 62, c-actions 52.
     «ЭДО» не сортируется (sortable: false) — как в журнале, у заголовка нет стрелки */
  var LIST_COLS = [
    { key: 'num',    title: 'Номер',         cls: 'c-lnum', link: true },
    { key: 'type',   title: 'Тип документа', cls: 'c-ltype' },
    { key: 'status', title: 'Статус',        cls: 'c-lstatus' },
    { key: 'date',   title: 'Дата',          cls: 'c-ldate' },
    { key: 'sup',    title: 'Поставщик',     cls: 'c-lsup' },
    { key: 'rec',    title: 'Получатель',    cls: 'c-lrec' },
    { key: 'sum',    title: 'Сумма',         cls: 'c-lsum', num: true },
    { key: 'conc',   title: 'Концепция',     cls: 'c-lconc' },
    { key: 'edo',    title: 'ЭДО',           cls: 'c-ledo', sortable: false }
  ];

  /* 13 типов документов для меню «Создать» — как в documents.html (демо-база iikoWeb) */
  var CREATE_TYPES = ['Приходная накладная', 'Расходная накладная', 'Возврат поставщику',
    'Возврат от покупателя', 'Внутреннее перемещение', 'Акт списания', 'Акт реализации',
    'Акт переработки', 'Акт приготовления', 'Акт разбора', 'Акт приема услуг', 'Акт оказания услуг',
    'Инвентаризация'];

  /* Данные журнала: 26 активных + 2 удалённых документа демо-базы iikoWeb (documents-mass-post.js);
     ПН № 510108 и РН № 510057 — в верхних строках (дата 14.12.2026, сортировка «Дата» по убыванию) */
  var LIST_ACTIVE = [
    {"t":"Приходная накладная","n":"510108","sup":"ООО «Пряники»","rec":"Основной","d":"14.12.2026 10:00","conc":"Пицца","s":6642,"st":"posted","edo":1,"del":0},
    {"t":"Инвентаризация","n":"510056","sup":"Склад Авроры_211","rec":"Склад Авроры_211","d":"10.11.2026 23:59","conc":"Без концепции","s":137921.96,"st":"posted","edo":0,"del":0},
    {"t":"Приходная накладная","n":"510291","sup":"Магнит","rec":"Склад Авроры_211","d":"25.09.2026 14:46","conc":"Без концепции","s":450,"st":"posted","edo":0,"del":0},
    {"t":"Акт реализации","n":"510107","sup":"Склад Авроры_211","rec":"—","d":"08.09.2026 23:00","conc":"Без концепции","s":908,"st":"posted","edo":0,"del":0},
    {"t":"Инвентаризация","n":"510055","sup":"Склад Авроры_211","rec":"Склад Авроры_211","d":"12.08.2026 23:59","conc":"Без концепции","s":0,"st":"draft","edo":0,"del":0},
    {"t":"Возврат от покупателя","n":"510017","sup":"—","rec":"Склад Авроры_211","d":"28.07.2026 13:17","conc":"Без концепции","s":240,"st":"posted","edo":0,"del":0},
    {"t":"Акт списания","n":"510113","sup":"Склад кухни","rec":"—","d":"06.07.2026 23:00","conc":"Без концепции","s":0,"st":"draft","edo":1,"del":0},
    {"t":"Приходная накладная","n":"510287","sup":"ИП Агеев Денис Александрович","rec":"Склад Авроры_211","d":"06.07.2026 09:57","conc":"Без концепции","s":0,"st":"draft","edo":0,"del":0},
    {"t":"Акт списания","n":"510112","sup":"Склад Авроры_211","rec":"—","d":"26.06.2026 23:00","conc":"Без концепции","s":2078.89,"st":"posted","edo":0,"del":0},
    {"t":"Расходная накладная","n":"510057","sup":"Основной","rec":"ООО «Продавцы кваса»","d":"14.12.2026 09:00","conc":"Без концепции","s":500,"st":"posted","edo":1,"del":0},
    {"t":"Акт реализации","n":"510081","sup":"Склад Авроры_211","rec":"—","d":"26.05.2026 23:00","conc":"Без концепции","s":3325,"st":"draft","edo":1,"del":0},
    {"t":"Акт приема услуг","n":"510030","sup":"—","rec":"—","d":"22.05.2026 09:00","conc":"Без концепции","s":0.55,"st":"posted","edo":0,"del":0},
    {"t":"Приходная накладная","n":"510271","sup":"Demka-victory-3: Склад НКБШ_Победы_37","rec":"Склад Авроры_211","d":"20.05.2026 09:39","conc":"Без концепции","s":122,"st":"draft","edo":0,"del":0},
    {"t":"Акт разбора","n":"510005","sup":"Бар","rec":"Бар","d":"08.05.2026 23:59","conc":"Без концепции","s":122,"st":"posted","edo":0,"del":0},
    {"t":"Внутреннее перемещение","n":"510013","sup":"Бар","rec":"Новый склад Мишаня","d":"08.05.2026 14:40","conc":"Без концепции","s":15006,"st":"posted","edo":0,"del":0},
    {"t":"Возврат поставщику","n":"510010","sup":"Бар","rec":"манты","d":"08.05.2026 14:14","conc":"Закупщик БИКО","s":144,"st":"posted","edo":0,"del":0},
    {"t":"Приходная накладная","n":"510265","sup":"Магнит","rec":"Бар","d":"08.05.2026 14:02","conc":"Закупщик БИКО","s":1230,"st":"draft","edo":0,"del":0},
    {"t":"Акт приготовления","n":"510007","sup":"Бар","rec":"Новый склад Мишаня","d":"08.05.2026 11:00","conc":"Без концепции","s":122,"st":"posted","edo":0,"del":0},
    {"t":"Приходная накладная","n":"510259","sup":"Demka-victory-3: Склад НКБШ_Победы_37","rec":"Склад Авроры_211","d":"04.05.2026 11:01","conc":"Без концепции","s":1252,"st":"draft","edo":0,"del":0},
    {"t":"Расходная накладная","n":"510044","sup":"Склад Авроры_211","rec":"Demka-revolution-2: Революционная_133","d":"04.05.2026 09:42","conc":"Без концепции","s":651,"st":"draft","edo":0,"del":0},
    {"t":"Акт переработки","n":"510023","sup":"Склад кухни","rec":"Склад кухни","d":"22.04.2026 08:00","conc":"Без концепции","s":95,"st":"posted","edo":0,"del":0},
    {"t":"Приходная накладная","n":"510206","sup":"Еда Века, ООО","rec":"Новый склад Мишаня","d":"08.04.2026 08:00","conc":"Без концепции","s":950,"st":"draft","edo":0,"del":0},
    {"t":"Приходная накладная","n":"510154","sup":"Магнит","rec":"Склад Авроры_211","d":"16.03.2026 14:16","conc":"Без концепции","s":500,"st":"draft","edo":0,"del":0},
    {"t":"Акт оказания услуг","n":"510004","sup":"—","rec":"Mikki","d":"02.03.2026 23:00","conc":"Без концепции","s":0,"st":"posted","edo":0,"del":0},
    {"t":"Возврат поставщику","n":"510004","sup":"Склад Авроры_211","rec":"Test test 1","d":"20.02.2026 17:44","conc":"Без концепции","s":2,"st":"draft","edo":0,"del":0},
    {"t":"Приходная накладная","n":"510090","sup":"Demka-victory-3: Склад НКБШ_Победы_37","rec":"Склад Авроры_211","d":"09.02.2026 09:00","conc":"Без концепции","s":5000,"st":"draft","edo":0,"del":0}
  ];
  var LIST_DELETED = [
    {"t":"Приходная накладная","n":"510301","sup":"Магнит","rec":"Склад Авроры_211","d":"15.12.2026 10:20","conc":"Без концепции","s":1840,"st":"posted","edo":0,"del":1},
    {"t":"Акт списания","n":"510302","sup":"Склад кухни","rec":"—","d":"10.12.2026 18:05","conc":"Без концепции","s":0,"st":"posted","edo":0,"del":1}
  ];

  var view = {
    screen: 'list', docKey: 'pn', rights: true, tab: 'details',
    filter: null, listTab: 'active', listQuery: '', docQuery: '', selected: {},
    listSort: { key: 'date', dir: 'desc' }, listCols: ['num', 'type', 'status', 'date', 'sup', 'rec', 'sum', 'conc', 'edo'],
    colsTarget: 'ltbl',
    /* проводки: право удаления (nodel — нет), удалённые проводки, проводка в диалоге удаления */
    canDeletePostings: true, deletedPostings: {}, pendingPosting: null,
    postingsQuery: '',
    /* черновик проводки по «+ Проводка» (Начальный баланс / Ручная проводка) — последняя строка таблицы */
    draft: null,
    /* раздел «Счета и проводки» (план счетов): раскрытые узлы дерева, сортировка, «Показывать удалённые» */
    accountsOpen: { assets: true, liab: true }, accountsSort: { key: '', dir: 'asc' }, accountsShowDeleted: false,
    accountsQuery: '', accountsSearchClosed: {}
  };

  /* фильтры списка (иконка в шапке → organisms.documents.filter-panel, вывод — чипсами) */
  var LIST_STATUS = [{ value: 'draft', label: 'Черновик' }, { value: 'posted', label: 'Проведён' }];
  var listFilter = { type: [], status: [], sup: [], rec: [] };

  /* предустановленный отбор экрана «Проводки по счёту из ОПиУ» (спека P&L 2.5, PB-8682) */
  var OPIU_FILTER = {
    account: 'Задолженность перед поставщиками',
    period: '01.12.2026 — 31.12.2026',
    restaurant: 'Основной'
  };
  var PAYMENT_TYPES = ['Оплата накладной', 'Зачет оплаты накладной', 'Зачёт оплаты накладной'];

  /* ── экран «Счета и проводки» (раздел «Финансы») — план счетов: Figma «Финансы», фрейм
     «Счета и проводки» 4729:17434 и WebE «Accounts & Transactions → Accounts»
     (Name / Code / Account type / Balance, группы-папки, у счёта — «Проводки по счету») ────────── */
  var ACCOUNTS = [
    { id: 'assets', kind: 'group', name: 'Активы', balance: 0, children: [
      { id: 'acc-1.06', kind: 'account', name: 'Денежные средства, безналичные', code: '1.06', type: 'Денежные средства', balance: 0 },
      { id: 'acc-1.12', kind: 'account', name: 'Торговые кассы', code: '1.12', type: 'Денежные средства', balance: 0 },
      { id: 'acc-1.13', kind: 'account', name: 'Главная касса', code: '1.13', type: 'Денежные средства', balance: 0 }
    ] },
    { id: 'liab', kind: 'group', name: 'Обязательства', balance: 0, children: [
      { id: 'acc-2.05', kind: 'account', name: 'Задолженность перед поставщиками', code: '2.05', type: 'Обязательства перед поставщиками', balance: 0 }
    ] },
    { id: 'inc', kind: 'group', name: 'Доходы/Расходы', balance: 0 },
    { id: 'cap', kind: 'group', name: 'Капитал', balance: 0, children: [
      { id: 'acc-del-1', kind: 'account', name: 'Торговые кассы Капитал', code: '1.12', type: '', balance: 0, deleted: true },
      { id: 'acc-del-2', kind: 'account', name: 'Торговые кассы Капитал', code: '1.12', type: '', balance: 0, deleted: true }
    ] }
  ];
  var ACC_COLS = [
    { key: 'name', title: 'Название', cls: 'c-accname' },
    { key: 'code', title: 'Код', cls: 'c-acccode' },
    { key: 'type', title: 'Тип', cls: 'c-acctype' },
    { key: 'balance', title: 'Баланс', cls: 'c-accbal', num: true }
  ];
  function accSortValue(n, key) {
    if (key === 'balance') return Number(n.balance) || 0;
    return String(n[key] || '').toLowerCase();
  }
  function accSorted(list) {
    var s = view.accountsSort || { key: '', dir: 'asc' };
    if (!s.key) return list;             /* по умолчанию — порядок плана счетов (как в Figma) */
    var dir = s.dir === 'desc' ? -1 : 1;
    return list.slice().sort(function (a, b) {
      var va = accSortValue(a, s.key), vb = accSortValue(b, s.key);
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb), 'ru') * dir;
    });
  }
  function accountsRows() {
    var rows = [];
    var open = view.accountsOpen || {};
    var closed = view.accountsSearchClosed || {};
    var q = String(view.accountsQuery || '').trim().toLowerCase();
    /* при поиске ветки раскрыты; пользователь может свернуть любую из них — сворачивание живёт до смены запроса */
    var isOpen = function (n) { return q ? !closed[n.id] : !!open[n.id]; };
    (function walk(list, depth) {
      accSorted(list || []).forEach(function (n) {
        var kids = n.children || [];
        var rowOpen = isOpen(n);
        rows.push({ node: n, depth: depth, hasKids: kids.length > 0, open: rowOpen });
        if (kids.length && rowOpen) walk(kids, depth + 1);
      });
    })(accVisibleList(ACCOUNTS, q), 0);
    return rows;
  }
  /* фильтр дерева: удалённые счета — только при «Показывать удалённые»; поиск оставляет ветки с совпадением:
     совпал счёт — он сам; совпала группа — вся её ветка (видимые счета группы) */
  function accMatchesQuery(n, q) {
    return [n.name, n.code, n.type].join(' ').toLowerCase().indexOf(q) !== -1;
  }
  function accVisibleList(list, q) {
    var out = [];
    (list || []).forEach(function (n) {
      if (n.deleted && !view.accountsShowDeleted) return;
      var self = !!q && accMatchesQuery(n, q);
      var kids = accVisibleList(n.children || [], self ? '' : q);
      if (!q || self || kids.length) {
        var c = copy(n);
        if (n.children) c.children = kids;   /* важно: пустой массив, а не исходные children — иначе удалённые/отфильтрованные дети остаются в узле */
        out.push(c);
      }
    });
    return out;
  }
  /* есть ли совпадения с запросом среди удалённых счетов — подсказка в пустом состоянии при выключенном тумблере */
  function accDeletedMatches(q) {
    var found = false;
    q = String(q || '').trim().toLowerCase();
    (function walk(list) {
      (list || []).forEach(function (n) {
        if (n.deleted && accMatchesQuery(n, q)) found = true;
        if (n.children) walk(n.children);
      });
    })(ACCOUNTS);
    return found;
  }
  function toggleAccountsSort(key) {
    var s = view.accountsSort;
    view.accountsSort = (s.key === key) ? { key: key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: key, dir: 'asc' };
    renderAccounts();
  }
  function toggleAccountNode(id) {
    var q = String(view.accountsQuery || '').trim();
    if (q) {
      view.accountsSearchClosed = view.accountsSearchClosed || {};
      view.accountsSearchClosed[id] = !view.accountsSearchClosed[id];
    } else {
      view.accountsOpen = view.accountsOpen || {};
      view.accountsOpen[id] = !view.accountsOpen[id];
    }
    renderAccounts();
  }
  /* «Развернуть все / Свернуть все» в шапке колонки стрелок: есть хоть одна раскрытая ветка — сворачиваем
     все, иначе раскрываем все (при поиске состояние живёт в accountsSearchClosed, как у одиночной стрелки) */
  function toggleAllAccounts() {
    var q = String(view.accountsQuery || '').trim();
    var anyOpen = accountsRows().some(function (r) { return r.hasKids && r.open; });
    var groups = [];
    (function walk(list) {
      (list || []).forEach(function (n) {
        if ((n.children || []).length) groups.push(n);
        walk(n.children);
      });
    })(ACCOUNTS);
    if (q) {
      view.accountsSearchClosed = view.accountsSearchClosed || {};
      groups.forEach(function (n) { view.accountsSearchClosed[n.id] = anyOpen; });
    } else {
      view.accountsOpen = view.accountsOpen || {};
      groups.forEach(function (n) { view.accountsOpen[n.id] = !anyOpen; });
    }
    renderAccounts();
  }

  /* ── утилиты ────────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  /* пустое состояние таблицы — единый канон раздела и вне её полосы прокрутки: таблица остаётся
     с одной шапкой (под ней её горизонтальный скролл), а иллюстрация 194×120 и текст стоят ниже,
     по центру видимой части, и при скролле таблицы не двигаются */
  function tableEmptyState(body, pic, text) {
    var tbl = body.closest ? body.closest('.mp-tbl') : null;
    if (!tbl) return;
    var host = tbl.nextElementSibling;
    if (!host || !host.classList.contains('mp-empty-host')) {
      host = el('div', 'mp-empty-host');
      tbl.parentNode.insertBefore(host, tbl.nextSibling);
    }
    host.innerHTML = '';
    var box = el('div', 'mp-empty-state');
    var img = document.createElement('img');
    img.className = 'mp-empty-state__pic';
    img.src = 'assets/' + pic;
    img.alt = '';
    img.width = 194;
    img.height = 120;
    box.appendChild(img);
    box.appendChild(el('span', 'mp-empty-state__text', text));
    host.appendChild(box);
  }
  function copy(o) {
    var r = {};
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k];
    return r;
  }
  function round2(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function fmtNum(v, min, max) {
    return Number(v).toLocaleString('ru-RU', { minimumFractionDigits: min, maximumFractionDigits: max });
  }
  function fmtMoney(v) { return fmtNum(v, 2, 2) + ' ₽'; }
  function listDateKey(d) {
    var m = String(d || '').match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
    if (!m) return '';
    return m[3] + m[2] + m[1] + (m[4] || '00') + (m[5] || '00');
  }
  function panelEl() { return document.getElementById('panel') || document.querySelector('.panel'); }

  /* ── экран 1: список документов (журнал «Документы») ────────────────────── */
  function listRows() {
    var src = view.listTab === 'deleted' ? LIST_DELETED : LIST_ACTIVE;
    var q = view.listQuery.trim().toLowerCase();
    var rows = src.filter(function (r) {
      if (!matchesListFilter(r)) return false;
      if (!q) return true;
      var hay = [r.t, listStatus(r).label, r.n, r.d, r.sup, r.rec, r.conc, String(r.s)].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var s = view.listSort;
    return rows.slice().sort(function (a, b) {
      var av = listSortValue(a, s.key), bv = listSortValue(b, s.key);
      if (av === bv) return 0;
      return (av > bv ? 1 : -1) * (s.dir === 'desc' ? -1 : 1);
    });
  }
  function listSortValue(r, key) {
    if (key === 'date') return listDateKey(r.d);
    if (key === 'sum') return r.s || 0;
    if (key === 'edo') return r.edo ? 1 : 0;
    if (key === 'status') return listStatus(r).label.toLowerCase();
    var v = r[key];
    return (v === undefined || v === null) ? '' : String(v).toLowerCase();
  }
  function toggleListSort(key) {
    var s = view.listSort;
    view.listSort = (s.key === key) ? { key: key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: key, dir: 'asc' };
    renderListTable();
  }
  function sortHeaderCell(col, sortState, onToggle) {
    /* как в журнале documents.html: у столбца с sortable: false (ЭДО) стрелки нет — заголовок без сортировки */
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
  function listStatus(r) {
    /* у удалённого документа статус — «Удалён» (как в админке iikoWeb) */
    if (view.listTab === 'deleted') return { label: 'Удалён', cls: 'ds-status ds-status--text ds-status--neutral' };
    return r.st === 'draft'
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
      /* колонка узкая — полное значение в подсказке (иначе обрезается многоточием) */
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
  function rowKey(r) { return r.n + '|' + r.t; }

  /* ── выбор строк чекбоксами (как в массовом проведении документов: колонка 44 px,
     чекбокс в шапке — «отметить все»; полоса molecules.documents.table-toolbar) ────────── */
  function checkCell(r) {
    var key = rowKey(r);
    var td = el('div', 'ds-table-content-cell c-check');
    var lab = el('label', 'ds-checkbox');
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.setAttribute('data-check-row', key);
    inp.setAttribute('aria-label', 'Выбрать документ № ' + r.n);
    inp.checked = !!view.selected[key];
    inp.addEventListener('change', function () {
      if (inp.checked) view.selected[key] = 1; else delete view.selected[key];
      syncSelectionUi();
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    td.appendChild(lab);
    return td;
  }
  function checkHeadCell(rows) {
    var total = rows.length;
    var sel = 0;
    rows.forEach(function (r) { if (view.selected[rowKey(r)]) sel++; });
    var all = total > 0 && sel === total;
    var th = el('div', 'ds-table-header-cell c-check');
    var lab = el('label', 'ds-checkbox' + (total ? '' : ' ds-checkbox--disabled'));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.id = 'checkAll';
    inp.disabled = !total;
    inp.checked = all;
    inp.indeterminate = sel > 0 && sel < total;
    inp.setAttribute('aria-label', 'Отметить все документы в списке');
    inp.setAttribute('title', total
      ? (all ? 'Снять отметку со всех документов в списке' : 'Отметить все документы в списке')
      : 'Нет документов для выбора');
    inp.addEventListener('change', function () {
      rows.forEach(function (r) { if (inp.checked) view.selected[rowKey(r)] = 1; else delete view.selected[rowKey(r)]; });
      syncSelectionUi();
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    th.appendChild(lab);
    return th;
  }
  /* состояние выбора: подсветка строк, чекбокс шапки и полоса molecules.documents.table-toolbar
     (профиль journal: «Выбрано: N» + «Очистить выбор»; в покое — только чипсы применённых фильтров) */
  function syncSelectionUi() {
    var rows = listRows();
    var sel = 0;
    rows.forEach(function (r) { if (view.selected[rowKey(r)]) sel++; });
    var body = document.getElementById('lbody');
    if (body) {
      [].forEach.call(body.querySelectorAll('.ds-table-content-row'), function (row) {
        var on = !!view.selected[row.getAttribute('data-list-row')];
        row.classList.toggle('ds-table-content-row--selected', on);
        var cb = row.querySelector('input[data-check-row]');
        if (cb) cb.checked = on;
      });
    }
    var all = document.getElementById('checkAll');
    if (all) {
      all.checked = rows.length > 0 && sel === rows.length;
      all.indeterminate = sel > 0 && sel < rows.length;
    }
    applySelectionBar(sel);
  }
  function selectedListRows() {
    return listRows().filter(function (r) { return !!view.selected[rowKey(r)]; });
  }
  function postableSelectedCount() {
    return selectedListRows().filter(function (r) { return r.st === 'draft'; }).length;
  }
  function applySelectionBar(n) {
    var host = document.getElementById('listBar');
    if (!host || !window.DocumentsTableToolbar) return;
    if (!host.__ttApplied) {
      /* профиль journal — как в журнале documents.html: «Выбрано: N» + «Очистить выбор» +
         «Провести»; в покое полоса не занимает место (показывается при выбранных строках
         или применённых фильтрах — тогда в ней чипсы отбора) */
      window.DocumentsTableToolbar.apply(host, {
        profile: 'journal',
        parts: { title: false, after: false, filters: false, chips: true, selection: true, actions: true }
      });
      host.__ttApplied = true;
    }
    window.DocumentsTableToolbar.setSelectedCount(host, n);
    window.DocumentsTableToolbar.setMode(host, n > 0 ? 'selection' : 'default');
    /* «Провести» — сколько выбранных документов пойдёт в проведение сейчас (только черновики) */
    var btn = host.querySelector('[data-tt-primary]');
    if (btn) {
      var lbl = btn.querySelector('.ds-btn__label');
      if (lbl) lbl.textContent = 'Провести';
      btn.disabled = n === 0;
    }
    host.hidden = n === 0 && !anyListFilter();
    syncPanelTop();
  }
  /* «Провести» — проводит отмеченные черновики, как в журнале documents.html:
     проведённые повторно не проводятся, об этом сообщает снекбар */
  function postSelectedDocs() {
    var rows = selectedListRows();
    var drafts = rows.filter(function (r) { return r.st === 'draft'; });
    if (!drafts.length) {
      showSnack('Все выбранные документы уже проведены — повторно они не проводятся.');
      return;
    }
    drafts.forEach(function (r) { r.st = 'posted'; });
    view.selected = {};
    renderListTable();
    syncFooters();
    showSnack('Проведено документов: ' + drafts.length);
  }

  /* ── фильтр списка: иконка в шапке → organisms.documents.filter-panel; применённые фильтры
     выводятся чипсами в полосе molecules.documents.table-toolbar ──────────────────────────── */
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
  function updateListChips() {
    var host = document.getElementById('activeFilterChips');
    if (!host) return;
    host.innerHTML = '';
    var any = false;
    LIST_FILTER_KINDS.forEach(function (q) {
      var list = listFilter[q.kind] || [];
      if (!list.length) return;
      var text = q.label + ': ' + list.length;
      var chip = filterChip(text, 'Снять фильтр «' + q.label + '»', function () {
        listFilter[q.kind] = [];
        view.selected = {};
        renderList();
      });
      host.appendChild(chip);
      any = true;
    });
    host.hidden = !any;
    var dot = document.getElementById('filterDotHeader');
    if (dot) dot.hidden = !any;
  }  function renderListTable() {
    var head = document.getElementById('lhead');
    var body = document.getElementById('lbody');
    if (!head || !body) return;
    head.innerHTML = '';
    body.innerHTML = '';
    var cols = visibleListCols();
    var rows = listRows();
    head.appendChild(checkHeadCell(rows));
    cols.forEach(function (col) {
      var th = sortHeaderCell(col, view.listSort, toggleListSort);
      /* ручка изменения ширины столбца — паттерн журнала documents.html (th-resizer на стыке колонок) */
      var rz = el('span', 'th-resizer');
      rz.setAttribute('data-resize', col.key);
      rz.setAttribute('title', 'Изменить ширину столбца');
      th.appendChild(rz);
      head.appendChild(th);
    });
    /* шестерёнка «Столбцы» — ячейка шапки c-actions, слот иконки 20 px как в таблице Документов
       (иначе ячейка шапки 44 вместо 36); меню — molecules.base.menu */
    var gearCell = el('div', 'ds-table-header-cell c-actions');
    var gear = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state mp-colsettings');
    gear.id = 'btnColSettings';
    gear.setAttribute('role', 'button');
    gear.setAttribute('tabindex', '0');
    gear.setAttribute('aria-haspopup', 'menu');
    gear.setAttribute('aria-label', 'Настройки столбцов');
    gear.setAttribute('title', 'Настройки столбцов');
    var gearGlyph = el('span', 'material-icons', 'settings');
    gearGlyph.setAttribute('aria-hidden', 'true');
    gear.appendChild(gearGlyph);
    gear.addEventListener('click', function (e) { e.stopPropagation(); openColumnsMenu(gear); });
    gear.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openColumnsMenu(gear); }
    });
    gearCell.appendChild(gear);
    head.appendChild(gearCell);

    if (!rows.length) {
      var lq = String(view.listQuery || '').trim();
      tableEmptyState(body, 'empty-search.svg',
        view.listTab === 'deleted'
          ? (lq ? 'Удалённых документов по запросу не найдено' : 'Удалённых документов нет')
          : (lq ? 'По запросу документы не найдены' : 'Документов нет'));
      syncSelectionUi();
      syncListSticky();
      return;
    }
    rows.forEach(function (r, i) {
      var on = !!view.selected[rowKey(r)];
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') +
        (on ? ' ds-table-content-row--selected' : ''));
      row.setAttribute('data-list-row', rowKey(r));
      row.appendChild(checkCell(r));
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
    syncSelectionUi();
    syncListSticky();
  }
  /* ── паттерны таблицы ДС (как у журнала documents.html) — одинаково на всех таблицах страницы:
     сортировка по клику на шапку, «Столбцы» (шестерёнка), изменение ширины столбцов (th-resizer) ── */
  var TABLE_PAT = {
    ptbl:     { cols: POSTING_COLS, locked: [],       visible: {}, order: null, widths: {}, sort: { key: 'accDate', dir: 'asc' } },
    goodsTbl: { cols: PRODUCT_COLS, locked: ['name'], visible: {}, order: null, widths: {}, sort: null }
  };
  var listColW = {};   /* ширины столбцов списка (#ltbl) после ресайза */

  /* проводки открыты из карточки документа (отбор по одному документу) */
  function postingsDocMode() {
    var f = view.filter;
    return !!(f && f.mode !== 'account' && f.docKey);
  }
  /* в режиме документа колонка «Номер» у всех строк одна: ссылка на документ — в подписи шапки,
     сортировка по одинаковым значениям ничего не меняет (заказчик 27.12.2026) */
  function postingCols() {
    if (!postingsDocMode()) return POSTING_COLS;
    return POSTING_COLS.map(function (c) {
      return c.key === 'number' ? copyWith(c, { link: false, sortable: false }) : c;
    });
  }
  function copyWith(o, extra) {
    var r = copy(o);
    for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) r[k] = extra[k];
    return r;
  }
  function patCols(id) {
    var p = TABLE_PAT[id];
    if (!p) return [];
    var cols = id === 'ptbl' ? postingCols() : p.cols;
    var keys = p.order && p.order.length ? p.order : cols.map(function (c) { return c.key; });
    var out = [];
    keys.forEach(function (k) {
      cols.forEach(function (c) { if (c.key === k && p.visible[k] !== false) out.push(c); });
    });
    return out.length ? out : cols.slice();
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
    if (id === 'ptbl') renderPostings();
    else if (id === 'goodsTbl') renderProducts(DOCS[view.docKey]);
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

  /* ширина столбцов: ресайз — паттерн журнала documents.html (th-resizer + синяя линия на всю высоту) */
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
      else if (tblId === 'ptbl') syncPostingsSticky();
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
  /* колонка действий таблицы «Продукты» закреплена справа при горизонтальной прокрутке — как в журнале */
  function syncProductsSticky() {
    var tbl = document.getElementById('goodsTbl');
    if (!tbl) return;
    tbl.classList.toggle('is-sticky-actions', true);
    var rest = tbl.scrollWidth - tbl.clientWidth - Math.max(0, Math.round(tbl.scrollLeft));
    tbl.classList.toggle('is-xr', rest > 1);
  }
  /* колонка действий закреплена справа, когда список шире кадра (как у журнала documents.html:
     is-sticky-actions + is-xr — тень слева от закреплённой колонки, пока есть прокрутка вправо) */
  function syncListSticky() {
    var tbl = document.getElementById('ltbl');
    if (!tbl) return;
    tbl.classList.toggle('is-sticky-actions', true);
    var rest = tbl.scrollWidth - tbl.clientWidth - Math.max(0, Math.round(tbl.scrollLeft));
    tbl.classList.toggle('is-xr', rest > 1);
  }
  /* шапка журнала: «Документы», поиск Search S, «Обновить» (refresh), «Все фильтры» (иконка →
     organisms.documents.filter-panel), «Создать» (accent filled, меню 13 типов) */
  function applyListHeader() {
    var host = document.getElementById('listHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    window.DocumentsHeaderContent.apply(host, {
      mode: 'journal',
      actionOverrides: {
        refresh: { style: 'neutral-outlined', icon: 'refresh', iconSource: 'material' },
        filters: {
          style: 'neutral-outlined', ariaLabel: 'Все фильтры', title: 'Все фильтры',
          badge: { className: 'ds-badge ds-badge--point ds-badge--negative filter-dot', id: 'filterDotHeader', hidden: true }
        },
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
  function renderList() {
    applyListHeader();
    applyListTabs();
    updateListChips();
    renderListTable();
  }

  /* ── карточка документа ─────────────────────────────────────────────────── */
  /* Статус документа: черновик и проведённый — одна карточка и один путь, разница только в правилах
     шапки (molecules.documents.header-content): черновик — режим правки + статус «Черновик»
     (правило draft-standard: «Сохранить», «Провести», меню «Копировать» / «Удалить»),
     проведённый — просмотр + «Проведён» (правило view-posted, в меню ⋮ есть «Проводки») */
  function docStatus(doc) { return (doc && doc.status === 'draft') ? 'draft' : 'posted'; }
  function setDocStatus(docKey, st) {
    var doc = DOCS[docKey];
    if (!doc) return null;
    doc.status = st;
    var src = LIST_ACTIVE.concat(LIST_DELETED);
    for (var i = 0; i < src.length; i++) {
      if (String(src[i].n) === String(doc.number) && src[i].t === doc.typeLabel) src[i].st = st;
    }
    return doc;
  }
  function applyHeader() {
    var host = document.getElementById('docHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    var doc = DOCS[view.docKey];
    var st = docStatus(doc);
    /* «Проводки» (пункт меню ⋮) — действие шапки из продуктовых правил
       molecules.documents.header-content; postings: false — права на проводки нет;
       у черновика проводок ещё нет — пункт появляется после «Провести» */
    window.DocumentsHeaderContent.apply(host, {
      mode: st === 'draft' ? 'edit' : 'view', type: doc.headerType, status: st, number: doc.number,
      title: doc.headerTitle, postings: !!view.rights && st === 'posted'
    });
  }
  /* «Провести» в карточке черновика: дальше путь тот же, что у проведённого документа */
  function postDocFromCard() {
    var doc = DOCS[view.docKey];
    if (!doc || docStatus(doc) === 'posted') return;
    setDocStatus(view.docKey, 'posted');
    render();
    showSnack('Документ № ' + doc.number + ' проведён', false);
  }
  function openHeaderMenu() {
    setTimeout(function () {
      var toggle = document.querySelector('#docHeader .hc__menu-toggle');
      if (toggle) toggle.click();
    }, 0);
  }
  function applyTabs() {
    var host = document.getElementById('docTabs');
    if (host && window.DocumentsTabsBar) window.DocumentsTabsBar.apply(host, {
      profile: 'card', items: TABS, active: view.tab, counters: false, ariaLabel: 'Документ'
    });
  }
  function renderPanes() {
    TABS.forEach(function (t) {
      var pane = document.getElementById(t.pane);
      if (pane) pane.hidden = view.tab !== t.id;
    });
  }
  function switchTab(key) {
    if (!key || view.tab === key) return;
    view.tab = key;
    var host = document.getElementById('docTabs');
    if (host && window.DocumentsTabsBar && window.DocumentsTabsBar.setActive) window.DocumentsTabsBar.setActive(host, view.tab);
    renderPanes();
    syncFooters();
  }

  /* «Детали» — блок ДС organisms.documents.requisites: секции и поля по фрейму Figma
     «Операции_Документы_Накладная_Проведена_Редактирование» (13098:122857); только чтение,
     плоские секции без рамок и теней (flat), подписи секций и поля без иконок */
  function detailsSections() {
    return [
      { key: 'main', title: 'Основная информация', fields: [
        { id: 'date', type: 'datetime', label: 'Дата', trailingIcon: '' },
        { id: 'number', type: 'input', label: 'Номер накладной' },
        { id: 'address', type: 'input', label: 'Адрес ресторана', span: 2 },
        { id: 'supplier', type: 'input', label: 'Поставщик' },
        { id: 'warehouse', type: 'select', label: 'Склад ресторана', required: true }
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
  function renderDetails(doc) {
    var host = document.getElementById('docDetails');
    if (!host || !window.DocumentsRequisites) return;
    var input = {
      profile: doc.reqProfile, values: doc.reqValues || {},
      readonly: true, flat: true
    };
    if (doc.reqProfile === 'purchase-invoice') {
      input.sections = detailsSections();
      input.actions = [{ key: 'download', label: 'Скачать', icon: 'download', style: 'neutral-text', size: 's' }];
      input.actionsPlacement = 'top';
    }
    window.DocumentsRequisites.apply(host, input);
  }

  /* иконка «Удалить» в закреплённой справа колонке строки «Продуктов»; документ проведён — только чтение */
  function productsDeleteCell(p) {
    var td = el('div', 'ds-table-content-cell c-actions');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--negative ds-btn-icon--text';
    btn.setAttribute('data-pd-del', String(p.name));
    btn.setAttribute('aria-label', 'Удалить позицию «' + p.name + '»');
    btn.setAttribute('title', 'Документ проведён — редактирование недоступно');
    btn.disabled = true;
    btn.innerHTML = '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">delete</span></span>';
    td.appendChild(btn);
    return td;
  }

  /* строка «Продуктов» для таблицы: поля документа + производные колонки демки (ставка НДС 20 %,
     суммы без НДС и НДС) — так таблица показывает все 17 колонок, как в «Расходной накладной» */
  function prodRow(p, i, wh) {
    var qty = Number(p.qty) || 0;
    var price = Number(p.price) || 0;
    var total = p.sum === undefined || p.sum === null ? Math.round(price * qty * 100) / 100 : Number(p.sum);
    var vat = p.vat === undefined || p.vat === null ? 20 : Number(p.vat);
    var vatSum = Math.round(total * vat / (100 + vat) * 100) / 100;
    return {
      num: i + 1, name: p.name, kind: p.kind || 'product', code: p.code || '—', size: p.size || '—', pack: p.pack || p.unit || '—',
      wh: p.wh || wh || '—',
      qty: qty, basePack: p.basePack === undefined ? 1 : p.basePack,
      qtyBase: qty * (p.basePack === undefined ? 1 : p.basePack),
      price: price, vat: vat, net: Math.round((total - vatSum) * 100) / 100, vatSum: vatSum, total: total,
      ratio: p.ratio === undefined ? 1 : p.ratio,
      cost: p.cost === undefined ? null : p.cost,
      costTotal: p.cost === undefined || p.cost === null ? null : Math.round(p.cost * qty * (p.basePack === undefined ? 1 : p.basePack) * 100) / 100
    };
  }
  /* единицы у количеств и фасовок — molecules.documents.table-cells: «2 шт», «1 кг» */
  function qtyUnitText(text, r) {
    var tc = window.DocumentsTableCells;
    return tc && tc.qtyUnit ? tc.qtyUnit(text, tc.unitOf(r)) : text;
  }
  function prodCellText(col, r) {
    if (col.money) return r[col.key] === null || r[col.key] === undefined ? '—' : fmtMoney(r[col.key]);
    if (col.key === 'vat') return String(r[col.key]) + ' %';
    if (col.key === 'ratio') return Number(r[col.key]).toLocaleString('ru-RU', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    if (col.key === 'qty' || col.key === 'basePack' || col.key === 'qtyBase') {
      return qtyUnitText(r[col.key] === undefined || r[col.key] === null ? '—' : String(r[col.key]), r);
    }
    return r[col.key] === undefined || r[col.key] === null ? '—' : String(r[col.key]);
  }
  /* «Продукты» — полоса molecules.documents.table-toolbar + таблица ДС (17 колонок, как в «Расходной накладной») +
     итоги molecules.documents.totals (профиль card: Сумма (с НДС) · Сумма НДС · Сумма без НДС) */
  function renderProducts(doc) {
    var head = document.getElementById('gtHead');
    var body = document.getElementById('gtBody');
    var foot = document.getElementById('goodsTotals');
    if (!head || !body) return;
    head.innerHTML = '';
    body.innerHTML = '';
    var cols = patCols('goodsTbl');
    cols.forEach(function (col) { head.appendChild(patHeadCell('goodsTbl', col)); });
    head.appendChild(patGearCell('goodsTbl'));
    /* поиск в шапке карточки (лупа) фильтрует позиции вкладки «Продукты» — как общий поиск журнала */
    var q = String(view.docQuery || '').trim().toLowerCase();
    var allProducts = (doc.products || []).map(function (p, i) { return prodRow(p, i, (doc.reqValues || {}).warehouse); });
    var baseRows = q ? allProducts.filter(function (p) {
      var hay = Object.keys(p).map(function (k) { return p[k]; }).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    }) : allProducts;
    var rows = patSortRows('goodsTbl', baseRows);
    if (!rows.length) {
      tableEmptyState(body, 'empty-products.svg',
        q ? 'По запросу ничего не найдено' : 'В документе нет продуктов');
    } else {
      rows.forEach(function (p, i) {
        var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : ''));
        cols.forEach(function (col) {
          var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
          td.setAttribute('data-col', col.key);
          var text = prodCellText(col, p);
          var box;
          if (col.key === 'name' && window.DocumentsTableCells && window.DocumentsTableCells.nameCell) {
            /* вид номенклатуры: иконка перед названием — molecules.documents.table-cells */
            box = window.DocumentsTableCells.nameCell(p.kind || 'product', text);
          } else {
            box = el('div', 'ds-table-content-cell__element');
            box.appendChild(el('span', 'ds-table-content-cell__label', text));
          }
          td.appendChild(box);
          row.appendChild(td);
        });
        row.appendChild(productsDeleteCell(p));
        body.appendChild(row);
      });
    }
    applyTableColWidths('goodsTbl');
    syncProductsSticky();
    if (foot && window.DocumentsTotals) {
      foot.hidden = !rows.length;
      if (rows.length) {
        var tot = doc.totals;
        if (q) {
          /* итоги по найденным строкам: сумма с НДС — сумма строк, НДС — из ставки документа */
          var sum = rows.reduce(function (s, p) { return s + (Number(p.sum) || 0); }, 0);
          var rate = parseFloat(String((doc.reqValues || {}).vatRate || '0').replace(',', '.')) || 0;
          var vat = Math.round(sum * rate / (100 + rate) * 100) / 100;
          tot = { sumVat: sum, vat: vat, noVat: Math.round((sum - vat) * 100) / 100 };
        }
        window.DocumentsTotals.apply(foot, { profile: 'card', values: tot });
      }
    }
  }

  /* ── подвалы с итогами: molecules.documents.totals (фиксированная полоса внизу, как в журнале) ──
     #tblFooter — журнал (профиль journal): показывается, когда в списке один тип документа (как в
     documents.html: updateTotals); #goodsTotals — табличная часть карточки (профиль card), только на
     вкладке «Продукты» и когда позиции есть. Оба подвала взаимоисключающие: видимый добавляет
     body.mp-pf-on (страница резервирует полосу 64 + 1 + 24). */
  var LIST_TOTALS_BY_TYPE = {
    'Приходная накладная': ['sum'], 'Расходная накладная': ['sum'], 'Возврат поставщику': ['sum'],
    'Возврат от покупателя': ['sum'], 'Внутреннее перемещение': ['sum'], 'Акт списания': ['sum'],
    'Акт реализации': ['sum'], 'Акт переработки': ['sum'], 'Акт приготовления': ['sum'], 'Акт разбора': ['sum'],
    'Акт приема услуг': ['sum'], 'Акт оказания услуг': ['sum'], 'Инвентаризация': ['sum']
  };
  function updateListTotals() {
    var host = document.getElementById('tblFooter');
    if (!host) return;
    var rows = listRows();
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
    if (window.DocumentsTotals) window.DocumentsTotals.setItems(host, items);
  }
  function syncFooters() {
    var listFoot = document.getElementById('tblFooter');
    var cardFoot = document.getElementById('goodsTotals');
    if (listFoot) {
      if (view.screen === 'list') updateListTotals();
      else { listFoot.hidden = true; }
    }
    if (cardFoot) {
      var doc = DOCS[view.docKey];
      var showCard = view.screen === 'card' && view.tab === 'products' && !!doc && (doc.products || []).length > 0;
      cardFoot.hidden = !showCard;
      if (showCard && window.DocumentsTotals) window.DocumentsTotals.apply(cardFoot, { profile: 'card', values: doc.totals });
    }
    var postFoot = document.getElementById('postingsTotals');
    if (postFoot && view.screen !== 'postings') postFoot.hidden = true;
    var anyVisible = (listFoot && !listFoot.hidden) || (cardFoot && !cardFoot.hidden) || (postFoot && !postFoot.hidden);
    document.body.classList.toggle('mp-pf-on', !!anyVisible);
  }

  /* «ЭДО» — состояние УПД: шапка — Title actions table (molecules.base.table-toolbar) с заголовком
     «УПД № …» и Status в слоте afterTitle; ниже текст ТЗ v3 и ссылки Text/UI */
  function renderEdo(doc) {
    var host = document.getElementById('paneEdo');
    if (!host) return;
    host.innerHTML = '';
    var edo = doc.edo || {};
    var badge = null;
    if (edo.status) {
      badge = el('span', 'ds-status ds-status--text ' +
        (edo.tone === 'positive' ? 'ds-status--positive' : edo.tone === 'warning' ? 'ds-status--warning' : ''));
      badge.appendChild(el('span', 'ds-status__label', edo.status));
    }
    if (window.DocumentsTableToolbar) {
      var bar = el('div', 'mp-pane__bar');
      host.appendChild(bar);
      window.DocumentsTableToolbar.apply(bar, {
        profile: 'table', title: edo.title || '',
        parts: { title: true, after: !!badge, filters: false, chips: false, selection: false, actions: false },
        slots: badge ? { afterTitle: [badge] } : null
      });
    } else {
      var line = el('div', 'mp-edo__title');
      line.appendChild(el('span', 'ds-text-body-m-16-normal-medium', edo.title || ''));
      if (badge) line.appendChild(badge);
      host.appendChild(line);
    }
    if (edo.note) host.appendChild(el('div', 'ds-text-body-s-14-normal-regular mp-tab-note', edo.note));
    var links = el('div', 'mp-tab-links');
    ['Просмотр УПД', 'Скачать XML'].forEach(function (label) {
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      var a = el('span', 'ds-text-ui__list-item mp-num-link', label);
      a.setAttribute('role', 'link');
      a.setAttribute('tabindex', '0');
      a.setAttribute('aria-label', label);
      content.appendChild(a);
      ui.appendChild(content);
      links.appendChild(ui);
    });
    host.appendChild(links);
  }

  /* «Маркировка» — статус по позициям (ТЗ v3): шапка — Title actions table (molecules.base.table-toolbar) */
  function renderMarking(doc) {
    var host = document.getElementById('paneMarking');
    if (!host) return;
    host.innerHTML = '';
    var m = doc.marks || { summary: '', rows: [] };
    if (window.DocumentsTableToolbar) {
      var bar = el('div', 'mp-pane__bar');
      host.appendChild(bar);
      window.DocumentsTableToolbar.apply(bar, {
        profile: 'table', title: m.summary || '',
        parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: false }
      });
    } else {
      host.appendChild(el('div', 'ds-text-body-m-16-normal-medium mp-mark__summary', m.summary || ''));
    }
    var list = el('div', 'mp-mark__list');
    (m.rows || []).forEach(function (row) {
      list.appendChild(el('div', 'ds-text-body-s-14-normal-regular mp-mark__row', row.name + ' — ' + row.status));
    });
    host.appendChild(list);
  }

  function renderCard() {
    var doc = DOCS[view.docKey];
    applyHeader();
    applyTabs();
    renderPanes();
    renderDetails(doc);
    renderProducts(doc);
    renderEdo(doc);
    renderMarking(doc);
  }

  /* ── экран 4: проводки документа / проводки по счёту из ОПиУ ───────────── */
  function postingKey(p) { return p.uid || (p.doc + '|' + p.type + '|' + p.accDate); }
  function isPaymentType(type) { return PAYMENT_TYPES.indexOf(type) !== -1; }
  /* ручные проводки — «Ручная проводка» (РУЧН) и «Начальный баланс» (БАЛНАЧ): в iikoWeb
     кнопка удаления на «Проводки по счёту» показывается для них всегда (WEB-12143, WEB-13004);
     PB-8725 добавляет к ним проводки оплаты */
  var MANUAL_TYPES = ['РУЧН', 'БАЛНАЧ'];
  function isManualType(type) { return MANUAL_TYPES.indexOf(type) !== -1; }
  function canDeletePosting(p) { return isPaymentType(p.type) || isManualType(p.type); }
  function matchesFilter(p) {
    var f = view.filter;
    if (!f) return true;
    if (f.mode === 'account') {
      if (!f.account && !f.period && !f.restaurant) return true;
      return !!p.opiu;
    }
    /* проводки по счёту из раздела «Счета и проводки» (без отбора по документу): все проводки счёта */
    if (f.mode === 'all') return p.corrAcc === f.account;
    if (!f.type && !f.number) return true;
    return f.docKey === p.doc;
  }
  function postingCellValue(p, key) {
    var v = p[key];
    return (v === undefined || v === null || v === '') ? '—' : String(v);
  }
  function anyPostingFilter() {
    return POSTING_FILTER_KEYS.some(function (k) { return postingFilter[k] && postingFilter[k].length > 0; });
  }
  function matchesPostingFilter(p) {
    return POSTING_FILTER_KEYS.every(function (k) {
      var val = postingFilter[k];
      if (!val || !val.length) return true;
      return val.indexOf(postingCellValue(p, k)) !== -1;
    });
  }
  function matchesPostingsQuery(p) {
    var q = String(view.postingsQuery || '').trim().toLowerCase();
    if (!q) return true;
    var text = [p.accDate, p.postDate, p.type, p.number, p.orderNo, p.corrAcc, p.chief, p.corrCpty,
      p.comment, p.concept, p.ddvs].join(' ').toLowerCase();
    return text.indexOf(q) !== -1;
  }
  function computeRows() {
    var f = view.filter;
    if (f && (f.mode === 'account' || f.mode === 'all')) {
      /* остаток по счёту — нарастающий по ВСЕМ проводкам счёта в порядке учётных дат; поиск и панель
         фильтров сужают только показ строк и «Остаток» не пересчитывают */
      var full = POSTINGS.filter(function (p) {
        return !view.deletedPostings[postingKey(p)] && matchesFilter(p);
      }).sort(function (a, b) { return listDateKey(a.accDate) - listDateKey(b.accDate); });
      var run = 0, balanceOf = {};
      full.forEach(function (p) {
        run = round2(run + (p.dir < 0 ? -p.credit : p.debit));
        balanceOf[postingKey(p)] = run;
      });
      return full.filter(function (p) { return matchesPostingFilter(p) && matchesPostingsQuery(p); })
        .map(function (p) { var c = copy(p); c.balance = balanceOf[postingKey(p)]; return c; });
    }
    var list = POSTINGS.filter(function (p) {
      return !view.deletedPostings[postingKey(p)] && matchesFilter(p) && matchesPostingFilter(p) && matchesPostingsQuery(p);
    }).map(copy);
    var bal = {};
    list.forEach(function (p) {
      var cur = bal[p.doc] || 0;
      cur = round2(cur + (p.dir < 0 ? -p.credit : p.debit));
      bal[p.doc] = cur;
      p.balance = cur;
    });
    return list;
  }
  function cellText(p, col) {
    if (col.money) return fmtMoney(p[col.key] || 0);
    var v = p[col.key];
    return (v === undefined || v === null || v === '') ? '—' : String(v);
  }
  function syncPostingsSticky() {
    var tbl = document.getElementById('ptbl');
    if (!tbl) return;
    /* служебная колонка справа закреплена всегда — как колонка действий журнала и табличной части */
    tbl.classList.add('is-sticky-del');
    var rest = tbl.scrollWidth - tbl.clientWidth - Math.max(0, Math.round(tbl.scrollLeft));
    tbl.classList.toggle('is-xr', rest > 1);
  }
  function buildPostingsHead() {
    var head = document.getElementById('pthead');
    if (!head) return;
    head.innerHTML = '';
    patCols('ptbl').forEach(function (col) { head.appendChild(patHeadCell('ptbl', col)); });
    /* последняя колонка справа — служебная c-pdel (как c-actions журнала): в шапке шестерёнка «Столбцы»,
       в строках — иконка удаления у проводок оплаты; колонка одна и закреплена целиком */
    head.appendChild(patGearCell('ptbl', 'c-pdel'));
    applyTableColWidths('ptbl');
    syncPostingsSticky();
  }
  /* служебная колонка удаления (PB-8725): иконка Icon/Delete у проводок оплаты и у ручных
     проводок («РУЧН», «БАЛНАЧ» — их и так удаляют в iikoWeb); иконка — Button icon ДС,
     в Tab-порядке строки, Enter/клик открывает диалог подтверждения */
  function postingsDeleteCell(p) {
    var td = el('div', 'ds-table-content-cell c-pdel');
    if (!view.canDeletePostings || !canDeletePosting(p)) return td;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--negative ds-btn-icon--text';
    btn.setAttribute('data-posting-del', postingKey(p));
    btn.setAttribute('data-posting-type', p.type);
    btn.setAttribute('aria-label', 'Удалить проводку');
    btn.setAttribute('title', 'Удалить проводку');
    btn.innerHTML = '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">delete</span></span>';
    btn.addEventListener('click', function () { openPostingDialog(p); });
    td.appendChild(btn);
    return td;
  }
  function postingsCell(p, col) {
    var text = cellText(p, col);
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') +
      (col.link ? ' ds-table-content-cell--link' : ''));
    td.setAttribute('data-col', col.key);
    var box = el('div', 'ds-table-content-cell__element');
    if (col.link) {
      /* ячейка-ссылка «Номер»: обратный мост — клик открывает карточку этого документа */
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      var link = el('span', 'ds-text-ui__list-item mp-num-link', text);
      link.setAttribute('role', 'link');
      link.setAttribute('tabindex', '0');
      link.setAttribute('data-postings-number', p.number);
      link.setAttribute('data-postings-doc', p.doc);
      link.setAttribute('aria-label', 'Открыть документ № ' + p.number);
      link.setAttribute('title', 'Открыть документ № ' + p.number);
      link.addEventListener('click', function () { openCardFromPostings(p.doc); });
      link.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCardFromPostings(p.doc); }
      });
      content.appendChild(link);
      ui.appendChild(content);
      box.appendChild(ui);
    } else {
      var lbl = el('span', 'ds-table-content-cell__label', text);
      if (text.length > 8) lbl.setAttribute('title', text);
      box.appendChild(lbl);
    }
    td.appendChild(box);
    return td;
  }
  /* ── «+ Проводка»: «Начальный баланс» (БАЛНАЧ) и «Ручная проводка» (РУЧН) — спека iikoWeb «Счета и
     проводки»: черновик последней строкой без «Остатка», «Сохранить» активна, когда заполнен «Дебет»
     или «Кредит» (одно из двух — второе очищается), ручная проводка сохраняется парой (парная выше) ── */
  var DRAFT_DATE = '28.12.2026';
  var DRAFT_FIELDS = { accDate: 1, postDate: 1, number: 1, chief: 1, corrCpty: 1, comment: 1, debit: 1, credit: 1 };
  var DRAFT_MONEY = { debit: 1, credit: 1 };
  var DRAFT_SELECTS = { corrAcc: 1, concept: 1, ddvs: 1 };
  var draftCellTarget = null;
  function draftNum(v) {
    var n = Number(String(v == null ? '' : v).replace(/\u00a0/g, '').replace(/\s/g, '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  }
  function draftKindLabel() { return view.draft && view.draft.kind === 'balance' ? 'БАЛНАЧ' : 'РУЧН'; }
  function draftCanSave() {
    var d = view.draft;
    return !!d && (draftNum(d.debit) > 0 || draftNum(d.credit) > 0);
  }
  function updatePostingsSaveState() {
    var btn = document.getElementById('btnPostingsSave');
    if (btn) btn.disabled = !draftCanSave();
  }
  function draftOptions(key, extra) {
    var out = (extra || []).slice();
    postingFieldOptions(key).forEach(function (o) { if (out.indexOf(o.value) === -1) out.push(o.value); });
    return out.filter(function (v) { return v && v !== '—'; });
  }
  function draftStart(kind) {
    view.draft = {
      kind: kind, accDate: DRAFT_DATE, postDate: DRAFT_DATE, number: '', orderNo: '—',
      corrAcc: kind === 'balance' ? 'Начальный капитал' : '', chief: '', corrCpty: '', comment: '',
      debit: '', credit: '', concept: 'Без концепции', ddvs: ''
    };
    renderPostings();
    var inp = document.querySelector('#ptbody [data-draft-row] .mp-cell-input');
    if (inp) { try { inp.focus(); } catch (e) {} }
  }
  function setDraftInput(key, val) {
    var inp = document.querySelector('#ptbody [data-draft-row] [data-col="' + key + '"] .mp-cell-input');
    if (inp && inp.value !== val) inp.value = val;
  }
  function draftSetValue(key, v) {
    var d = view.draft;
    if (!d) return;
    d[key] = v;
    /* «Дебет» и «Кредит» взаимоисключающие: ввели в одно поле — второе очищается */
    if (key === 'debit' && String(v).trim() !== '') { d.credit = ''; setDraftInput('credit', ''); }
    if (key === 'credit' && String(v).trim() !== '') { d.debit = ''; setDraftInput('debit', ''); }
    updatePostingsSaveState();
  }
  function draftInputCell(col, key) {
    var d = view.draft;
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') + ' ds-element-form-field mp-edit-cell');
    td.setAttribute('data-col', key);
    var ic = el('div', 'ds-input-cell');
    var frame = el('div', 'ds-input-cell__frame');
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'ds-input-cell__label mp-cell-input';
    inp.value = d[key] === undefined || d[key] === null ? '' : String(d[key]);
    inp.placeholder = DRAFT_MONEY[key] ? '0,00'
      : (key === 'accDate' || key === 'postDate') ? 'дд.мм.гггг'
      : (key === 'number' ? 'Номер' : (key === 'chief' ? 'Шеф-контрагент' : (key === 'corrCpty' ? 'Контрагент' : 'Комментарий')));
    inp.setAttribute('autocomplete', 'off');
    inp.setAttribute('aria-label', col.title);
    if (DRAFT_MONEY[key]) inp.setAttribute('inputmode', 'decimal');
    frame.appendChild(inp);
    ic.appendChild(frame);
    td.appendChild(ic);
    inp.addEventListener('input', function () { draftSetValue(key, inp.value); });
    return td;
  }
  function openDraftCellMenu(td, key, col, lbl) {
    var host = document.getElementById('postingCellMenu');
    if (!host || !window.Menu || !view.draft) return;
    if (window.Menu.isOpen && window.Menu.isOpen(host)) { window.Menu.close(host, 'toggle'); return; }
    draftCellTarget = { key: key, lbl: lbl, td: td };
    var opts = key === 'corrAcc' ? draftOptions('corrAcc', ['Начальный капитал'])
      : key === 'concept' ? draftOptions('concept') : draftOptions('ddvs');
    window.Menu.open(host, td, {
      ariaLabel: col.title, align: 'start', width: '280px', zIndex: 470, closeOnSelect: true,
      markChecked: true, defaults: { value: view.draft[key] || '' },
      items: opts.map(function (v) { return { key: v, label: v, checked: view.draft[key] === v }; })
    });
    td.setAttribute('aria-expanded', 'true');
  }
  function draftSelectCell(col, key) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + ' ds-element-form-field mp-edit-cell mp-select-cell');
    td.setAttribute('data-col', key);
    td.setAttribute('role', 'button');
    td.setAttribute('tabindex', '0');
    td.setAttribute('aria-haspopup', 'listbox');
    td.setAttribute('aria-expanded', 'false');
    td.setAttribute('aria-label', col.title);
    var sc = el('div', 'ds-select-cell');
    var inp = el('div', 'ds-select-cell__input');
    var frame = el('div', 'ds-select-cell__input-frame');
    var lbl = el('span', 'ds-select-cell__label', view.draft[key] || '—');
    frame.appendChild(lbl);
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
    td.addEventListener('click', function (e) { e.stopPropagation(); openDraftCellMenu(td, key, col, lbl); });
    td.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDraftCellMenu(td, key, col, lbl); }
    });
    return td;
  }
  function postingsDraftRow() {
    var row = el('div', 'ds-table-content-row is-last mp-draft-row');
    row.setAttribute('data-draft-row', view.draft.kind);
    patCols('ptbl').forEach(function (col) {
      if (DRAFT_FIELDS[col.key]) { row.appendChild(draftInputCell(col, col.key)); return; }
      if (DRAFT_SELECTS[col.key]) { row.appendChild(draftSelectCell(col, col.key)); return; }
      var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
      td.setAttribute('data-col', col.key);
      var box = el('div', 'ds-table-content-cell__element');
      box.appendChild(el('span', 'ds-table-content-cell__label', col.key === 'type' ? draftKindLabel() : '—'));
      td.appendChild(box);
      row.appendChild(td);
    });
    row.appendChild(el('div', 'ds-table-content-cell c-pdel'));
    return row;
  }
  function saveDraft() {
    var d = view.draft;
    if (!d || !draftCanSave()) return;
    var debit = round2(draftNum(d.debit));
    var credit = round2(draftNum(d.credit));
    var docKey = (view.filter && view.filter.docKey) || view.docKey;
    var base = {
      doc: docKey, accDate: d.accDate || DRAFT_DATE, postDate: d.postDate || d.accDate || DRAFT_DATE,
      type: draftKindLabel(), number: d.number || '—', orderNo: '—',
      corrAcc: d.corrAcc || (d.kind === 'balance' ? 'Начальный капитал' : '—'),
      chief: d.chief || '—', corrCpty: d.corrCpty || '—', comment: d.comment || '',
      concept: d.concept || 'Без концепции', restaurant: 'Основной', ddvs: d.ddvs || undefined
    };
    var made = [];
    if (d.kind === 'balance') {
      made.push(copyWith(base, { debit: debit, credit: credit, dir: debit > 0 ? 1 : -1 }));
    } else if (debit > 0) {
      made.push(copyWith(base, { debit: 0, credit: debit, dir: -1 }));
      made.push(copyWith(base, { debit: debit, credit: 0, dir: 1 }));
    } else {
      made.push(copyWith(base, { debit: credit, credit: 0, dir: 1 }));
      made.push(copyWith(base, { debit: 0, credit: credit, dir: -1 }));
    }
    var stamp = Date.now();
    made.forEach(function (p, i) { p.uid = 'draft-' + stamp + '-' + i; POSTINGS.push(p); });
    view.draft = null;
    renderPostings();
    showSnack('Проводка сохранена', false);
  }
  function buildPostingsBody(rows) {
    var tb = document.getElementById('ptbody');
    if (!tb) return;
    tb.innerHTML = '';
    if (!rows.length && !view.draft) {
      tableEmptyState(tb, 'empty-search.svg',
        (anyPostingFilter() || String(view.postingsQuery || '').trim())
          ? 'По выбранным условиям поиска проводок нет'
          : (view.filter && view.filter.mode === 'all' ? 'По этому счёту проводок ещё не было' : 'По этому документу проводок ещё не было'));
      syncPostingsSticky();
      return;
    }
    var cols = patCols('ptbl');
    rows.forEach(function (p, i) {
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 && !view.draft ? ' is-last' : ''));
      cols.forEach(function (col) { row.appendChild(postingsCell(p, col)); });
      row.appendChild(postingsDeleteCell(p));
      tb.appendChild(row);
    });
    if (view.draft) tb.appendChild(postingsDraftRow());
    applyTableColWidths('ptbl');
    syncPostingsSticky();
  }
  /* чип применённого фильтра — Chips ДС (S, Filled) */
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
  /* Бейдж на кнопке «Фильтры» — как в журнале «Документы»: Badge ДС точкой (ds-badge--point),
     виден, пока в панели выбран хотя бы один фильтр; числа не показывает */
  function updatePostingsFilterBadge() {
    var badge = document.getElementById('postingsFilterBadge');
    if (!badge) return;
    badge.hidden = !anyPostingFilter();
  }
  /* экран «Проводки по счёту» (вид Figma «Финансы» 4536:9031, WebE «Account transactions»):
     счёт раздела — корр. счёт проводки документа (для ОПиУ — счёт моста) */
  function postingsAccount() {
    var f = view.filter;
    if (f && f.mode === 'account') return OPIU_FILTER.account;
    if (f && f.mode === 'all') return f.account || '';
    var docKey = (f && f.docKey) || view.docKey;
    for (var i = 0; i < POSTINGS.length; i++) if (POSTINGS[i].doc === docKey) return POSTINGS[i].corrAcc;
    /* у документа без проводок счёт берём из самой карточки — полоса «Счёт:» остаётся как на других экранах */
    var doc = DOCS[docKey];
    return (doc && doc.account) || '';
  }
  /* поиск по проводкам — Search ДС в molecules.documents.header-content (поле .hc-search шапки) */
  function closePostingsSearch() {
    view.postingsQuery = '';
    var host = document.getElementById('postingsHeader');
    if (!host) return;
    var field = host.querySelector('.hc-search');
    var btn = host.querySelector('.hc__search');
    var input = host.querySelector('.hc-search__input');
    var clear = host.querySelector('.hc-search__clear');
    if (input) input.value = '';
    if (clear) clear.hidden = true;
    if (field) field.hidden = true;
    if (btn) btn.hidden = false;
  }
  function resetPostingsSearch() {
    view.postingsQuery = '';
    var host = document.getElementById('postingsHeader');
    if (!host) return;
    var input = host.querySelector('.hc-search__input');
    var clear = host.querySelector('.hc-search__clear');
    if (input) input.value = '';
    if (clear) clear.hidden = true;
  }
  /* поиск по счетам — Search ДС в molecules.documents.header-content (поле .hc-search шапки) */
  function closeAccountsSearch() {
    view.accountsQuery = '';
    view.accountsSearchClosed = {};
    var host = document.getElementById('accountsHeader');
    if (!host) return;
    var field = host.querySelector('.hc-search');
    var btn = host.querySelector('.hc__search');
    var input = host.querySelector('.hc-search__input');
    var clear = host.querySelector('.hc-search__clear');
    if (input) input.value = '';
    if (clear) clear.hidden = true;
    if (field) field.hidden = true;
    if (btn) btn.hidden = false;
  }
  /* полоса над таблицей — molecules.documents.table-toolbar (Table action header, та же полоса,
     что везде в «Документах»): «Счёт:» + выбор счёта в слоте filters — Select form XS (Select_DS:
     ds-select-form--xs + Select container) с текущим счётом и списком счетов, как «Счет: [счёт ▾]»
     в iikoWeb 9.9.7; и «+ Проводка» («Начальный баланс» / «Ручная проводка») */
  /* косяк ДС: готового компонента «Select с поиском и тумблером в списке» нет — собрано из Select_DS
     (ds-select-form--xs + ds-input--xs + ds-select-container + ds-select-item), Search_DS (ds-search),
     Slide-Toggle_DS; классы .mp-acc-anchor/.mp-acc-pop — только обвязка позиционирования списка */
  function postingsAccountSelect(bar, account) {
    var slot = bar.querySelector('[data-tt-slot="filters"]');
    if (!slot || !account) return;
    var anchor = el('span', 'mp-acc-anchor');
    var form = el('div', 'ds-select-form ds-select-form--xs ds-select-form--populated mp-acc-select');
    form.setAttribute('role', 'combobox');
    form.setAttribute('tabindex', '0');
    form.setAttribute('aria-haspopup', 'listbox');
    form.setAttribute('aria-expanded', 'false');
    form.setAttribute('aria-label', 'Счёт');
    var input = el('div', 'ds-input ds-input--xs ds-input--populated');
    var frame = el('div', 'ds-input__frame');
    var content = el('div', 'ds-input__content');
    content.appendChild(el('span', 'ds-input__field', account));
    var icon = el('span', 'ds-input__icon');
    var sz = el('span', 'ds-icon-size ds-icon-size--5x');
    var glyph = el('span', 'material-icons', 'arrow_drop_down');
    glyph.setAttribute('aria-hidden', 'true');
    sz.appendChild(glyph);
    icon.appendChild(sz);
    frame.appendChild(content);
    frame.appendChild(icon);
    input.appendChild(frame);
    form.appendChild(input);
    var pop = el('div', 'ds-select-container mp-acc-pop');
    pop.setAttribute('role', 'listbox');
    pop.setAttribute('aria-label', 'Счёт');
    pop.hidden = true;
    /* поиск по счетам — Search ДС */
    var searchBox = el('div', 'ds-select-container__search');
    var search = el('div', 'ds-search ds-search--s');
    var sIcon = el('span', 'ds-search__icon');
    var sIconSize = el('span', 'ds-icon-size ds-icon-size--5x');
    var sGlyph = el('span', 'material-icons', 'search');
    sGlyph.setAttribute('aria-hidden', 'true');
    sIconSize.appendChild(sGlyph);
    sIcon.appendChild(sIconSize);
    search.appendChild(sIcon);
    var q = document.createElement('input');
    q.type = 'text';
    q.className = 'ds-search__label mp-acc-q';
    q.placeholder = 'Поиск';
    q.setAttribute('aria-label', 'Поиск по счетам');
    search.appendChild(q);
    searchBox.appendChild(search);
    pop.appendChild(searchBox);
    /* «Показать удалённые» — Slide toggle ДС */
    var delRow = el('div', 'ds-select-container__title mp-acc-deleted');
    var delLabel = el('label', 'ds-slide-toggle');
    var delInner = el('span', 'ds-slide-toggle__row');
    var delCb = document.createElement('input');
    delCb.type = 'checkbox';
    delCb.className = 'ds-slide-toggle__input';
    delCb.setAttribute('aria-label', 'Показать удалённые');
    delInner.appendChild(delCb);
    delInner.appendChild(el('span', 'ds-slide-toggle__track'));
    delInner.appendChild(el('span', 'ds-slide-toggle__title', 'Показать удалённые'));
    delLabel.appendChild(delInner);
    delRow.appendChild(delLabel);
    pop.appendChild(delRow);
    pop.appendChild(el('div', 'ds-divider'));
    var list = el('div', 'ds-select-container__content mp-acc-list');
    pop.appendChild(list);
    function fillAccountList() {
      list.innerHTML = '';
      var query = q.value.trim().toLowerCase();
      accountMenuItems(delCb.checked).forEach(function (it) {
        if (query && it.label.toLowerCase().indexOf(query) === -1) return;
        /* удалённый счёт — пункт Select в состоянии Disable (ds-select-item--disabled): серый,
           не выбирается; показывается только с включённым тумблером «Показать удалённые» */
        var opt = el('div', 'ds-select-item ds-select-item--false' + (it.deleted ? ' ds-select-item--disabled' : ''));
        opt.setAttribute('role', 'option');
        opt.setAttribute('tabindex', '-1');
        if (it.deleted) opt.setAttribute('aria-disabled', 'true');
        opt.setAttribute('aria-selected', it.key === account ? 'true' : 'false');
        var c = el('div', 'ds-select-item__content');
        c.appendChild(el('span', 'ds-select-item__label', it.label));
        if (it.type) c.appendChild(el('span', 'ds-select-item__label-down', it.type));
        opt.appendChild(c);
        if (!it.deleted) opt.addEventListener('click', function () { form.setAttribute('aria-expanded', 'false'); showPostingsAll(it.key); });
        list.appendChild(opt);
      });
    }
    fillAccountList();
    q.addEventListener('input', fillAccountList);
    delCb.addEventListener('change', fillAccountList);
    form.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = pop.hidden;
      pop.hidden = !open;
      form.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        pop.hidden = false;
        form.setAttribute('aria-expanded', 'true');
      } else if (e.key === 'Escape') {
        pop.hidden = true;
        form.setAttribute('aria-expanded', 'false');
      }
    });
    anchor.appendChild(form);
    anchor.appendChild(pop);
    slot.appendChild(anchor);
  }
  function renderPostingsBar() {
    var bar = document.getElementById('postingsBar');
    if (!bar || !window.DocumentsTableToolbar) return;
    var account = postingsAccount();
    /* полоса одна на всех входах в «Проводки по счёту» (из раздела, из документа, из ОПиУ):
       профиль postings из molecules.documents.table-toolbar — «Счёт:», слот фильтров (Select XS)
       и действие «Добавить» (меню «Начальный баланс» / «Ручная проводка») */
    window.DocumentsTableToolbar.apply(bar, {
      profile: 'postings',
      parts: { title: !!account, filters: !!account }
    });
    if (account) postingsAccountSelect(bar, account);
  }
  /* раскрытие меню полосы проводок: aria-expanded на кнопке — true, пока меню открыто */
  function syncPostingsBarAria() {
    var bar = document.getElementById('postingsBar');
    if (!bar) return;
    [['add-posting', 'addPostingMenu']].forEach(function (pair) {
      var btn = bar.querySelector('[data-tt-action="' + pair[0] + '"]');
      var host = document.getElementById(pair[1]);
      if (!btn || !host) return;
      var open = !!(window.Menu && window.Menu.isOpen && window.Menu.isOpen(host));
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  function openAddPostingMenu(anchor) {
    var host = document.getElementById('addPostingMenu');
    if (!host || !window.Menu || !anchor) return;
    if (window.Menu.isOpen && window.Menu.isOpen(host)) { window.Menu.close(host, 'toggle'); return; }
    window.Menu.open(host, anchor, {
      ariaLabel: 'Добавить проводку', align: 'end', closeOnSelect: true,
      items: [
        { key: 'balance', label: 'Начальный баланс' },
        { key: 'manual', label: 'Ручная проводка' }
      ]
    });
    anchor.setAttribute('aria-expanded', 'true');
  }
  /* счета для списка выбора: имя + тип счёта (как в iikoWeb «Счет: [счёт ▾]»); удалённые — по тумблеру */
  function accountMenuItems(includeDeleted) {
    var items = [];
    (function walk(list) {
      (list || []).forEach(function (n) {
        if (n.kind === 'account' && (includeDeleted || !n.deleted)) {
          var dup = items.some(function (i) { return i.key === n.name && i.deleted === !!n.deleted; });
          if (!dup) items.push({ key: n.name, label: n.name, type: n.type || '', deleted: !!n.deleted });
        }
        if (n.children && n.children.length) walk(n.children);
      });
    })(ACCOUNTS);
    return items;
  }
  /* «Итого: Дебет · Кредит · Разница» — molecules.documents.totals (Figma «Table total fix_План счетов») */
  function renderPostingsTotals(rows) {
    var host = document.getElementById('postingsTotals');
    if (!host) return;
    var show = view.screen === 'postings' && rows.length > 0;
    host.hidden = !show;
    if (!show) { document.body.classList.toggle('mp-pf-on', false); return; }
    var debit = 0, credit = 0;
    rows.forEach(function (p) { debit += Number(p.debit) || 0; credit += Number(p.credit) || 0; });
    debit = round2(debit); credit = round2(credit);
    var diff = round2(debit - credit);
    if (window.DocumentsTotals) window.DocumentsTotals.setItems(host, [
      { kind: 'head', text: 'Итого:' },
      { kind: 'cell', id: 'debit', label: 'Дебет', value: fmtMoney(debit), hint: 'Оборот по дебету за период: сумма всех проводок в дебет' },
      { kind: 'cell', id: 'credit', label: 'Кредит', value: fmtMoney(credit), hint: 'Оборот по кредиту за период: сумма всех проводок в кредит' },
      { kind: 'cell', id: 'diff', label: 'Разница', value: fmtMoney(diff),
        hint: diff === 0 ? 'Дебет минус Кредит. 0,00 ₽ — проводки сбалансированы' : 'Дебет минус Кредит. Есть расхождение — проверьте проводки' }
    ]);
    document.body.classList.toggle('mp-pf-on', true);
  }
  /* ── экран «Счета и проводки» — план счетов (вход в проводки по счёту из раздела «Финансы») ── */
  /* стрелка дерева — как в гайде Table_DS #tree: Button icon XS ДС (24 × 24, иконка 20) */
  function accCaretButton(icon, label, onClick) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--text mp-acc-caret';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' +
      '<span class="material-icons" aria-hidden="true">' + icon + '</span></span></span>';
    btn.addEventListener('click', function (e) { e.stopPropagation(); onClick(); });
    return btn;
  }
  /* иконка «Развернуть / Свернуть все» слева от названия столбца в шапке; сортировка по «Названию»
     остаётся на самом заголовке (вложенных кнопок в шапке быть не должно) */
  function accHeadToggle(head) {
    var th = head.querySelector('.c-accname');
    if (!th) return;
    var anyOpen = accountsRows().some(function (r) { return r.hasKids && r.open; });
    var btn = accCaretButton(anyOpen ? 'unfold_less' : 'unfold_more',
      anyOpen ? 'Свернуть все строки' : 'Развернуть все строки', toggleAllAccounts);
    btn.id = 'btnAccountsToggleAll';
    btn.setAttribute('data-acc-toggleall', '1');
    th.insertBefore(btn, th.firstChild);
  }
  function accNameHeadSort(th, col) {
    th.removeAttribute('role');
    th.removeAttribute('tabindex');
    th.removeAttribute('aria-label');
    var ec = th.querySelector('.ds-element-cell');
    if (!ec) return;
    ec.setAttribute('role', 'button');
    ec.setAttribute('tabindex', '0');
    ec.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
    var sort = th.getAttribute('aria-sort');
    if (sort) ec.setAttribute('aria-sort', sort);
    ec.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleAccountsSort(col.key); }
    });
  }
  function accountCell(row, col) {
    var n = row.node;
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
    td.setAttribute('data-acc-col', col.key);
    var box = el('div', 'ds-table-content-cell__element');
    if (col.key === 'name') {
      /* ячейка дерева — стрелка и иконка в «Группе иконок» (ds-element-cell.ds-element-cell--icon-group,
         зазор 8 как у компонента); шаг вложенности 32 = стрелка 24 + зазор 8 — иконка вложенной
         строки встаёт ровно под иконкой папки родителя */
      var ig = el('div', 'ds-element-cell ds-element-cell--icon-group');
      ig.style.paddingLeft = (row.depth * 32) + 'px';
      if (row.hasKids) {
        var tg = accCaretButton(row.open ? 'keyboard_arrow_down' : 'keyboard_arrow_right',
          (row.open ? 'Свернуть «' : 'Развернуть «') + n.name + '»',
          function () { toggleAccountNode(n.id); });
        tg.setAttribute('aria-expanded', row.open ? 'true' : 'false');
        tg.setAttribute('data-acc-toggle', n.id);
        ig.appendChild(tg);
      } else if (n.kind === 'group') {
        /* папка без вложенных: место стрелки сохраняется — иконка группы стоит там же, где у групп со стрелкой */
        var sp = el('span', 'mp-acc-chevron-spacer');
        sp.setAttribute('aria-hidden', 'true');
        ig.appendChild(sp);
      }
      var ic = el('span', 'ds-icon-size ds-icon-size--5x mp-acc-ico');
      var ico = el('span', 'material-icons', n.kind === 'group' ? 'folder' : 'article');
      ico.setAttribute('aria-hidden', 'true');
      ic.appendChild(ico);
      ig.appendChild(ic);
      box.appendChild(ig);
      var txt = el('div', 'ds-element-cell ds-element-cell--text-ui');
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      content.appendChild(el('span', 'ds-text-ui__list-item mp-acc-label', n.name));
      ui.appendChild(content);
      txt.appendChild(ui);
      box.appendChild(txt);
      if (n.kind === 'account' && !n.deleted) {
        /* «Проводки по счету» — Button icon ДС (open_in_new, как в iikoWeb и Figma) */
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--accent ds-btn-icon--text mp-acc-open';
        btn.setAttribute('data-acc-open', n.id);
        btn.setAttribute('aria-label', 'Проводки по счету');
        btn.setAttribute('title', 'Проводки по счету');
        btn.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--4x">' +
          '<span class="material-icons" aria-hidden="true">open_in_new</span></span></span>';
        btn.addEventListener('click', function (e) { e.stopPropagation(); showPostingsAll(n.name); });
        box.appendChild(btn);
      }
    } else if (col.key === 'balance') {
      box.appendChild(el('span', 'ds-table-content-cell__label', fmtMoney(n.balance || 0)));
    } else {
      var v = n[col.key];
      var text = (v === undefined || v === null || v === '') ? '' : String(v);
      if (text) {
        var cellLabel = el('span', 'ds-table-content-cell__label', text);
        if (text.length > 14) cellLabel.setAttribute('title', text);
        box.appendChild(cellLabel);
      }
    }
    td.appendChild(box);
    return td;
  }
  /* полоса над таблицей плана счетов — molecules.base.table-toolbar (Title actions table по Figma
     4729:17439): заголовок «Счета и проводки» + слот «После заголовка»: Divider и Slide toggle
     «Показывать удалённые» (как тумблеры в таблицах ДС) */
  var accountsBarDivider = null, accountsBarToggle = null;
  function renderAccountsBar() {
    var bar = document.getElementById('accountsBar');
    if (!bar || !window.TableToolbar) return;
    if (!accountsBarToggle) {
      accountsBarDivider = el('span', 'ds-divider tha__divider');
      accountsBarToggle = el('label', 'ds-slide-toggle tha__toggle');
      accountsBarToggle.innerHTML = '<span class="ds-slide-toggle__row">' +
        '<input class="ds-slide-toggle__input" type="checkbox" id="accountsShowDeleted">' +
        '<span class="ds-slide-toggle__track"></span>' +
        '<span class="ds-slide-toggle__title">Показывать удалённые</span></span>';
      var inp = accountsBarToggle.querySelector('#accountsShowDeleted');
      inp.addEventListener('change', function () {
        view.accountsShowDeleted = inp.checked;
        if (view.accountsShowDeleted) view.accountsOpen.cap = true;
        if (view.screen === 'accounts') renderAccounts();
      });
    }
    var inpNow = accountsBarToggle.querySelector('#accountsShowDeleted');
    if (inpNow) inpNow.checked = !!view.accountsShowDeleted;
    if (window.DocumentsTableToolbar) {
      window.DocumentsTableToolbar.apply(bar, {
        profile: 'accounts',
        title: 'Счета и проводки',
        parts: { title: true, after: true, filters: false, chips: false, selection: false, actions: false }
      });
      /* тумблер «Показывать удалённые» — в слот «После заголовка» (узлы, не строки: слот принимает DOM) */
      var afterSlot = bar.querySelector('[data-tt-slot="afterTitle"]');
      if (afterSlot) {
        afterSlot.innerHTML = '';
        afterSlot.appendChild(accountsBarDivider);
        afterSlot.appendChild(accountsBarToggle);
      }
    }
  }
  /* шапка экрана «Счета» — molecules.documents.header-content (та же шапка, что у журнала «Документы»
     и проводок): режим mode: 'accounts' из config.js продукта — H1, поиск, «Скачать», «Настроить справочник» */
  function renderAccountsHeader() {
    var host = document.getElementById('accountsHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    if (host.getAttribute('data-hc-rendered') === '1') return;
    window.DocumentsHeaderContent.apply(host, { mode: 'accounts', title: 'Счета' });
  }
  function renderAccountsTable() {
    var head = document.getElementById('ahead');
    var body = document.getElementById('abody');
    if (!head || !body) return;
    head.innerHTML = '';
    body.innerHTML = '';
    ACC_COLS.forEach(function (col) { head.appendChild(sortHeaderCell(col, view.accountsSort, toggleAccountsSort)); });
    var thName = head.querySelector('.c-accname');
    if (thName) accNameHeadSort(thName, ACC_COLS[0]);
    accHeadToggle(head);
    var rows = accountsRows();
    if (!rows.length) {
      var qNow = String(view.accountsQuery || '').trim();
      tableEmptyState(body, 'empty-search.svg',
        qNow && !view.accountsShowDeleted && accDeletedMatches(qNow)
          ? 'Подходящие счета есть среди удалённых — включите «Показывать удалённые»'
          : 'Ничего не найдено — проверьте запрос: поиск идёт по названию, коду и типу счёта');
      return;
    }
    rows.forEach(function (r, i) {
      var row = el('div', 'ds-table-content-row mp-acc-row' + (i === rows.length - 1 ? ' is-last' : '') +
        (r.node.deleted ? ' mp-acc-row--deleted' : ''));
      row.setAttribute('data-acc-row', r.node.id);
      row.setAttribute('data-acc-kind', r.node.kind);
      row.setAttribute('data-acc-depth', String(r.depth));
      ACC_COLS.forEach(function (col) { row.appendChild(accountCell(r, col)); });
      body.appendChild(row);
    });
  }
  function renderAccounts() {
    renderAccountsHeader();
    renderAccountsBar();
    renderAccountsTable();
  }

  /* верхняя подпись шапки — тип и номер документа, проводки которого открыты (заказчик 27.12.2026:
     «нужно выделить тип, что это за документ для полной ясности»); из ОПиУ документа нет — подписи нет */
  function postingsDocLabel() {
    var f = view.filter;
    if (!f || f.mode === 'account' || f.mode === 'all') return '';
    var doc = DOCS[f.docKey || view.docKey];
    return doc ? (doc.typeLabel + ' № ' + doc.number) : '';
  }
  /* шапка «Проводок по счёту» — molecules.documents.header-content (та же шапка, что у журнала и
     карточки): режим mode: 'postings' из config.js продукта; подпись-ссылка «Тип № документа» над
     заголовком — из Label up шапки, клик возвращает в карточку документа */
  function renderPostingsHeader() {
    var host = document.getElementById('postingsHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    var account = postingsAccount();
    var title = account ? 'Проводки по счёту: ' + account : 'Проводки по счёту';
    var subtitle = postingsDocLabel();
    window.DocumentsHeaderContent.apply(host, {
      mode: 'postings', title: title, subtitle: subtitle,
      disabledActions: draftCanSave() ? [] : ['postingsSave']
    });
    var sub = host.querySelector('.hc__subtitle');
    if (sub && subtitle) {
      sub.classList.add('is-link');
      sub.setAttribute('role', 'link');
      sub.setAttribute('tabindex', '0');
      sub.setAttribute('aria-label', 'Открыть документ ' + subtitle);
      sub.setAttribute('title', 'Открыть документ');
      var openDoc = function () {
        var f = view.filter;
        if (f && f.mode !== 'account' && f.docKey) openCardFromPostings(f.docKey);
      };
      sub.addEventListener('click', openDoc);
      sub.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDoc(); }
      });
    }
  }
  /* таблица проводок без перерисовки шапки — поиск и правка строк не сбрасывают поле поиска */
  function renderPostingsTable() {
    buildPostingsHead();
    var rows = patSortRows('ptbl', computeRows());
    buildPostingsBody(rows);
    renderPostingsTotals(rows);
    updatePostingsSaveState();
  }
  function renderPostings() {
    renderPostingsHeader();
    renderPostingsBar();
    updatePostingsFilterBadge();
    renderPostingsTable();
  }

  /* ── навигация между экранами ───────────────────────────────────────────── */
  function render() {
    var list = document.getElementById('pageList');
    var card = document.getElementById('pageCard');
    var post = document.getElementById('pagePostings');
    var accs = document.getElementById('pageAccounts');
    var isList = view.screen === 'list';
    var isPost = view.screen === 'postings';
    var isAccs = view.screen === 'accounts';
    if (accs) accs.hidden = !isAccs;
    if (list) list.hidden = !isList;
    if (card) card.hidden = isList || isPost || isAccs;
    if (post) post.hidden = !isPost;
    if (isList) renderList();
    else if (isPost) renderPostings();
    else if (isAccs) renderAccounts();
    else renderCard();
    syncFooters();
    syncPanelTop();
  }
  /* главная раздела «Счета и проводки» — план счетов (раздел «Финансы») */
  function showAccounts() {
    closePostingDialog('state');
    hideSnack();
    view.screen = 'accounts';
    view.draft = null;
    view.docQuery = '';
    closePostingsSearch();
    closeFilters();
    closeListFilters();
    render();
  }
  /* «Проводки по счёту» из раздела: все проводки счёта без отбора по документу (WebE Account transactions);
     это тот же экран проводок — удаление ручных проводок и проводок оплаты работает и здесь */
  function showPostingsAll(account) {
    closePostingDialog('state');
    hideSnack();
    view.screen = 'postings';
    view.canDeletePostings = true;
    view.draft = null;
    view.filter = { mode: 'all', account: account };
    postingFilter = {};
    closePostingsSearch();
    closeFilters();
    closeListFilters();
    render();
  }
  function showList() {
    closePostingDialog('state');
    hideSnack();
    view.screen = 'list';
    view.draft = null;
    view.docQuery = '';
    closeFilters();
    closeListFilters();
    render();
  }
  function showCard(docKey, rights) {
    closePostingDialog('state');
    hideSnack();
    view.screen = 'card';
    view.docKey = docKey;
    view.rights = rights !== false;
    view.tab = 'details';
    view.filter = null;
    view.docQuery = '';
    closeFilters();
    closeListFilters();
    render();
  }
  function showPostings(docKey, opts) {
    if (!DOCS[docKey]) return;
    opts = opts || {};
    view.screen = 'postings';
    view.docKey = docKey;
    view.canDeletePostings = opts.canDelete !== false;
    view.draft = null;
    view.filter = { docKey: docKey, type: true, number: true };
    postingFilter = {};
    closePostingsSearch();
    closeFilters();
    closeListFilters();
    render();
  }
  /* экран «Проводки по счёту из ОПиУ» (PB-8682): тот же экран проводок, отбор по счёту, периоду и
     ресторану; удаление живёт в сценарии документа — иконок удаления здесь нет */
  function showOpiu() {
    closePostingDialog('state');
    hideSnack();
    view.screen = 'postings';
    view.canDeletePostings = false;
    view.draft = null;
    view.filter = { mode: 'account', account: true, period: true, restaurant: true };
    postingFilter = {};
    closePostingsSearch();
    closeFilters();
    closeListFilters();
    render();
  }
  /* «Проводки» из меню ⋮ карточки — в соседней вкладке браузера (заказчик 23.12.2026):
     тот же прототип на экране проводок этого документа; в прогоне сценария — на месте */
  function postingsUrl(docKey) {
    var has = POSTINGS.some(function (p) { return p.doc === docKey; });
    return 'documents-accounts-postings.html?state=' + (has ? 'postings' : 'empty') +
      '&doc=' + encodeURIComponent(docKey);
  }
  function openPostingsTab(docKey) {
    if (story.on) { showPostings(docKey); return; }
    var w = null;
    try { w = window.open(postingsUrl(docKey), '_blank'); } catch (e) { w = null; }
    if (!w) showPostings(docKey);
  }
  /* обратный мост: клик по «Номеру» в строке проводки → полная карточка документа */
  function openCardFromPostings(docKey) {
    if (!DOCS[docKey]) return;
    showCard(docKey, true);
    var heading = document.querySelector('#docHeader .hc__heading');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      try { heading.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  /* ── удаление проводки оплаты (PB-8725): диалог molecules.documents.alert-dialog и снекбар ── */
  var DIALOG_POSTING_TITLE = 'Удалить проводку оплаты?';
  var DIALOG_POSTING_ACTIONS = [
    { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnPostingDlgCancel', close: false },
    { key: 'delete', label: 'Удалить', style: 'negative-filled', primary: true, elId: 'btnPostingDlgConfirm', close: false }
  ];
  /* окно подтверждения: у проводки оплаты — свой заголовок и текст про неоплаченный документ,
     у ручной проводки и начального баланса — общий заголовок «Удалить проводку?» */
  function postingDialogTitle(p) {
    return p && canDeletePosting(p) && !isPaymentType(p.type) ? 'Удалить проводку?' : DIALOG_POSTING_TITLE;
  }
  function postingDialogText(p) {
    var type = p && p.type ? p.type : 'Оплата накладной';
    var date = p && p.accDate ? p.accDate : '20.12.2026';
    if (!isPaymentType(type)) {
      return 'Проводка "' + type + '" от ' + date + ' будет удалена. Восстановить удалённую проводку нельзя — ' +
        'её можно только создать заново.';
    }
    return 'Проводка "' + type + '" от ' + date + ' будет удалена. Документ снова будет считаться неоплаченным, ' +
      'и его можно будет изменить или удалить. Восстановить удалённую проводку нельзя — её можно только создать заново.';
  }
  function initPostingDialog() {
    var host = document.getElementById('delPostingDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    window.DocumentsAlertDialog.apply(host, {
      profile: 'delete-position', title: DIALOG_POSTING_TITLE,
      description: postingDialogText(null), actions: DIALOG_POSTING_ACTIONS
    });
    if (host.__postingDialogBound) return;
    host.__postingDialogBound = true;
    host.addEventListener('documents-dialog-action', function (e) {
      var a = e.detail && e.detail.action;
      if (a === 'delete') confirmDeletePosting();
      else if (a === 'cancel') closePostingDialog('cancel');
    });
    host.addEventListener('documents-dialog-close', function () {
      view.pendingPosting = null;
    });
  }
  function openPostingDialog(p) {
    var host = document.getElementById('delPostingDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    view.pendingPosting = p || null;
    window.DocumentsAlertDialog.apply(host, {
      profile: 'delete-position', title: postingDialogTitle(view.pendingPosting),
      description: postingDialogText(view.pendingPosting), actions: DIALOG_POSTING_ACTIONS
    });
    window.DocumentsAlertDialog.open(host);
  }
  function closePostingDialog(reason) {
    var host = document.getElementById('delPostingDialog');
    view.pendingPosting = null;
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, reason || 'cancel');
    }
  }
  function confirmDeletePosting() {
    var host = document.getElementById('delPostingDialog');
    var p = view.pendingPosting || { doc: 'pn', type: 'Оплата накладной', accDate: '20.12.2026' };
    view.deletedPostings[postingKey(p)] = true;
    view.pendingPosting = null;
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'confirm');
    }
    if (view.screen === 'postings') renderPostings();
    showSnack('Проводка удалена', !!story.on);
  }
  /* снекбар — molecules.base.snackbar (single): разметка, таймер и иконка в блоке ДС */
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

  /* ── панель «Фильтры» проводок — organisms.documents.filter-panel (6 полей ТЗ) ── */
  function filtersHost() { return document.getElementById('filtersPanel'); }
  function mountFiltersHost() {
    var host = filtersHost();
    var container = panelEl();
    if (host && container && host.parentElement !== container) container.appendChild(host);
  }
  function initFilters() {
    var host = filtersHost();
    if (!host || !window.DocumentsFilterPanel) return;
    window.DocumentsFilterPanel.apply(host, { profile: 'journal', fields: postingFilterFields(), values: {} });
    host.addEventListener('documents-filters-apply', function (e) {
      var v = (e.detail && e.detail.values) || {};
      postingFilter = {};
      POSTING_FILTER_KEYS.forEach(function (k) { postingFilter[k] = (v[k] || []).slice(); });
      syncPanelTop();
      if (view.screen === 'postings') renderPostings();
    });
    host.addEventListener('documents-filters-reset', function () {
      postingFilter = {};
      syncPanelTop();
      if (view.screen === 'postings') renderPostings();
    });
    host.addEventListener('filter-panel-apply', function () { syncPanelTop(); });
    host.addEventListener('filter-panel-cancel', function () { syncPanelTop(); });
    host.addEventListener('filter-panel-reset', function () { syncPanelTop(); });
    host.addEventListener('right-panel-close', function () { syncPanelTop(); });
  }
  function openFilters() {
    var host = filtersHost();
    if (!host || !window.DocumentsFilterPanel) return;
    mountFiltersHost();
    if (window.DocumentsFilterPanel.setValues) {
      var vals = {};
      POSTING_FILTER_KEYS.forEach(function (k) { vals[k] = (postingFilter[k] || []).slice(); });
      window.DocumentsFilterPanel.setValues(host, vals);
    }
    window.DocumentsFilterPanel.open(host);
    syncPanelTop();
  }
  function closeFilters() {
    var host = filtersHost();
    if (host && window.FilterPanel && window.FilterPanel.isOpen && window.FilterPanel.isOpen(host)) {
      window.FilterPanel.close(host, 'state');
    }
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
    });
    host.addEventListener('documents-filters-reset', function () {
      LIST_FILTER_KINDS.forEach(function (q) { listFilter[q.kind] = []; });
      view.selected = {};
      renderList();
    });
    host.addEventListener('filter-panel-cancel', function () { syncPanelTop(); });
    host.addEventListener('filter-panel-apply', function () { syncPanelTop(); });
    host.addEventListener('right-panel-close', function () { syncPanelTop(); });
  }
  function openListFilters() {
    var host = listFiltersHost();
    if (!host || !window.DocumentsFilterPanel) return;
    var container = panelEl();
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

  /* ── меню: «Создать» (13 типов) и «Столбцы» — molecules.base.menu ───────── */
  function openCreateMenu() {
    var host = document.getElementById('createMenu');
    var anchor = document.querySelector('#listHeader button[data-hc-action="create"]');
    if (!host || !anchor || !window.Menu) return;
    window.Menu.open(host, anchor, {
      ariaLabel: 'Создать документ', align: 'end',
      items: CREATE_TYPES.map(function (t) { return { key: t, label: t }; })
    });
  }
  /* меню «Столбцы» — одно на все таблицы страницы (журнал, проводки, продукты): molecules.base.menu */
  function openColumnsMenu(anchor, id) {
    var host = document.getElementById('colsMenu');
    if (!host || !anchor || !window.Menu) return;
    var target = (id && TABLE_PAT[id]) ? id : 'ltbl';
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

  /* ── состояния экрана ───────────────────────────────────────────────────── */
  function paymentPosting(docKey) {
    var out = null;
    POSTINGS.forEach(function (p) { if (!out && p.doc === docKey && p.type === 'Оплата накладной') out = p; });
    return out;
  }
  function applyState(id, fromStory) {
    if (!fromStory) stopStory();
    hideSnack();
    closePostingDialog('state');
    view.deletedPostings = {};
    view.pendingPosting = null;
    if (STORY[id] || id === 'story') { startStory(STORY[id] ? id : STORY_DEFAULT); return; }
    if (id === 'list') {
      showList();
    } else if (id === 'accounts') {
      showAccounts();
    } else if (id === 'allpostings') {
      showPostingsAll('Задолженность перед поставщиками');
    } else if (id === 'docmenu') {
      showCard('rn', true);
      openHeaderMenu();
    } else if (id === 'postings') {
      showPostings(pendingDoc || 'pn');
    } else if (id === 'delconfirm') {
      showPostings('pn');
      openPostingDialog(paymentPosting('pn'));
    } else if (id === 'afterdelete') {
      view.deletedPostings['pn|Оплата накладной|20.12.2026'] = true;
      showPostings('pn');
      showSnack('Проводка удалена', true);
    } else if (id === 'nodel') {
      showPostings('pn', { canDelete: false });
    } else if (id === 'opiu') {
      showOpiu();
    } else if (id === 'draft') {
      /* карточка черновика ПН № 510090 — тот же путь, что у проведённого, до «Провести» */
      setDocStatus('pnEmpty', 'draft');
      showCard('pnEmpty', true);
    } else if (id === 'empty') {
      /* 510090 проведён и проводок в нём ещё нет — состояние «после Провести → Проводки» */
      setDocStatus('pnEmpty', 'posted');
      showPostings(pendingDoc || 'pnEmpty');
    } else if (id === 'norights') {
      showCard('pn', false);
    } else {
      showCard('pn', true);   /* doc */
    }
    pendingDoc = '';
    syncPanelTop();
  }
  /* документ из ?doc= (проводки открываются в новой вкладке: ?state=postings&doc=rn) */
  var pendingDoc = '';

  /* ── экраны story «Прогон сценариев» — по экрану на роль и сценарий ─────────
     story-pay | story-opiu | story-rn | story-empty | story-view | story-nodel.
     Шаги — как роль работает с новым функционалом прототипа («как будет»);
     сценарии «как было» (текущий интерфейс) в прогон не входят. */
  var story = { on: false, i: 0, timer: null, paused: true, id: 'story-pay' };
  var STORY = {
    'story-pay': {
      role: 'Бухгалтер', title: 'Разбор оплаченной накладной',
      goal: 'вернуть неоплаченный статус, чтобы изменить или удалить накладную',
      steps: [
        /* PB-4641, PB-8725: «заходим в накладную, показать проводки и убираем проводку оплаты» */
        { ms: 2600, cue: 'Список документов — строка ПН № 510108',
          run: function () { applyState('list', true); } },
        { ms: 3000, cue: 'Клик по номеру → полная карточка: Детали, Продукты, ЭДО, Маркировка',
          run: function () { storyClick('#lbody [data-list-row="510108|Приходная накладная"] .mp-num-link'); } },
        { ms: 3000, cue: 'Меню ⋮ карточки — пункт «Проводки»',
          run: function () { applyState('doc', true); openHeaderMenu(); } },
        { ms: 3000, cue: 'Клик по «Проводки» → проводки по счёту (в браузере — в новой вкладке)',
          run: function () { storyClick('#miPostings'); } },
        { ms: 3000, cue: 'Иконка удаления у «Оплата накладной» → диалог «Удалить проводку оплаты?»',
          run: function () { storyClick('#ptbody [data-posting-del="pn|Оплата накладной|20.12.2026"]'); } },
        { ms: 3200, cue: '«Удалить» → проводка удалена, остаток пересчитан, снекбар',
          run: function () { storyClick('#btnPostingDlgConfirm'); } },
        { ms: 3000, cue: 'Обратный мост: клик по подписи «Приходная накладная № 510108» → карточка документа',
          run: function () { storyClick('#postingsHeader .hc__subtitle'); } }
      ]
    },
    'story-rn': {
      role: 'Бухгалтер', title: 'Разбор расходной накладной — тип-исключение',
      goal: 'убрать проводку оплаты у расходной накладной',
      steps: [
        /* PB-4641: вход в проводки — пункт «Проводки» в меню ⋮ карточки */
        { ms: 2600, cue: 'Список документов — строка РН № 510057',
          run: function () { applyState('list', true); } },
        { ms: 3000, cue: 'Клик по номеру → карточка РН: вкладки заполнены, «Проведён»',
          run: function () { storyClick('#lbody [data-list-row="510057|Расходная накладная"] .mp-num-link'); } },
        { ms: 3000, cue: 'Меню ⋮ карточки — пункт «Проводки»',
          run: function () { applyState('docmenu', true); } },
        { ms: 3200, cue: 'Клик по пункту «Проводки» → проводки по счёту (в браузере — в новой вкладке)',
          run: function () { setTimeout(function () { if (story.on && story.id === 'story-rn' && story.i === 3) storyClick('#miPostings'); }, 120); } },
        { ms: 3000, cue: 'Иконка удаления у «Оплата накладной» → диалог «Удалить проводку оплаты?»',
          run: function () { storyClick('#ptbody [data-posting-del="rn|Оплата накладной|14.12.2026"]'); } },
        { ms: 3200, cue: '«Удалить» → проводка удалена, остаток пересчитан, снекбар',
          run: function () { storyClick('#btnPostingDlgConfirm'); } }
      ]
    },
    /* черновик идёт тем же путём, что проведённый документ: список → карточка → «Провести» →
       «Проводки» в меню ⋮ → проводки по счёту (у проведённого без проводок — пустое состояние) */
    'story-draft': {
      role: 'Бухгалтер', title: 'Черновик приходной накладной — провести и открыть проводки',
      goal: 'провести черновик и посмотреть проводки по документу',
      steps: [
        { ms: 2600, cue: 'Список документов — строка ПН № 510090, статус «Черновик»',
          run: function () { applyState('list', true); } },
        { ms: 3000, cue: 'Клик по номеру → та же карточка документа: «Детали», «Продукты», «ЭДО», «Маркировка», статус «Черновик»',
          run: function () { storyClick('#lbody [data-list-row="510090|Приходная накладная"] .mp-num-link'); } },
        { ms: 3400, cue: '«Провести» в шапке карточки → статус «Проведён», в меню ⋮ появился пункт «Проводки»',
          run: function () { storyClick('#docHeader [data-hc-action="post"]'); } },
        { ms: 3000, cue: 'Меню ⋮ карточки — пункт «Проводки»',
          run: function () { openHeaderMenu(); } },
        { ms: 3200, cue: 'Клик по «Проводки» → проводки по счёту: «По этому документу проводок ещё не было»',
          run: function () { setTimeout(function () { if (story.on && story.id === 'story-draft' && story.i === 4) storyClick('#miPostings'); }, 120); } }
      ]
    },
    'story-opiu': {
      role: 'Бухгалтер', title: 'Сверка ОПиУ — проводки по счёту',
      goal: 'понять, почему большая сумма в статье ОПиУ',
      steps: [
        /* PB-8682: отчёт ОПиУ — чужой раздел (в прототипе не рисуется), экран начинается с проводок по счёту */
        { ms: 3000, cue: 'Проводки по счёту из ОПиУ — счёт, период и ресторан из отчёта',
          run: function () { applyState('opiu', true); } },
        { ms: 3000, cue: 'Клик по «Номеру» проводки → карточка документа',
          run: function () { storyClick('#ptbody [data-postings-number="510108"]'); } }
      ]
    }
  };
  var STORY_DEFAULT = 'story-pay';
  function storyById(id) { return STORY[id] || STORY[STORY_DEFAULT]; }
  function storySteps() { return storyById(story.id).steps; }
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

  /* ── каркас страницы: границы кадра и панели ─────────────────────────────── */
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
  /* подвал с итогами (molecules.documents.totals) — fixed по границам кадра: слева — правый край
     левого меню (левая граница .frame), справа — до правого края кадра (как в журнале documents.html) */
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
  }

  /* ── события ────────────────────────────────────────────────────────────── */
  var headerHost = document.getElementById('docHeader');
  if (headerHost) {
    headerHost.addEventListener('documents-header-action', function (e) {
      var a = e.detail && e.detail.action;
      if (a === 'postings') openPostingsTab(view.docKey);
      else if (a === 'back') showList();
      else if (a === 'save') showSnack('Документ сохранён', false);
      else if (a === 'post') postDocFromCard();
    });
    headerHost.addEventListener('header-content-search', function (e) {
      view.docQuery = (e.detail && (e.detail.value || '')) || '';
      if (view.screen === 'card') renderProducts(DOCS[view.docKey]);
    });
  }
  var tabsHost = document.getElementById('docTabs');
  if (tabsHost) {
    tabsHost.addEventListener('documents-tabs-change', function (e) {
      switchTab(e.detail && e.detail.id);
    });
  }
  /* шапка экрана «Проводки по счёту» — molecules.documents.header-content: стрелка «Назад»,
     «Фильтры», «Сохранить» и поиск приходят событиями блока (documents-header-action / header-content-search) */
  var postingsHeaderHost = document.getElementById('postingsHeader');
  if (postingsHeaderHost) {
    postingsHeaderHost.addEventListener('documents-header-action', function (e) {
      var act = e.detail && e.detail.action;
      if (act === 'back') {
        var f = view.filter;
        if (f && f.docKey) openCardFromPostings(f.docKey);
        else showAccounts();
      } else if (act === 'postingsFilters') {
        openFilters();
      } else if (act === 'postingsSave') {
        saveDraft();
      }
    });
    postingsHeaderHost.addEventListener('header-content-search', function (e) {
      var d = e.detail || {};
      if (d.state !== 'input' && d.state !== 'open') return;
      var v = d.value || '';
      if (v === view.postingsQuery) return;
      view.postingsQuery = v;
      if (view.screen === 'postings') renderPostingsTable();
    });
  }
  /* «+ Проводка» и «Изменить счёт» в полосе проводок — события molecules.documents.table-toolbar */
  var postingsBarHost = document.getElementById('postingsBar');
  if (postingsBarHost) {
    postingsBarHost.addEventListener('documents-toolbar-action', function (e) {
      var act = e.detail && e.detail.action;
      var anchor = postingsBarHost.querySelector('[data-tt-action="' + act + '"]');
      if (act === 'add-posting') openAddPostingMenu(anchor);
    });
  }
  var addPostingMenuHost = document.getElementById('addPostingMenu');
  if (addPostingMenuHost) {
    addPostingMenuHost.addEventListener('menu-select', function (e) {
      var key = e.detail && e.detail.key;
      if (key === 'balance' || key === 'manual') draftStart(key);
    });
  }
  var postingCellMenuHost = document.getElementById('postingCellMenu');
  if (postingCellMenuHost) {
    postingCellMenuHost.addEventListener('menu-select', function (e) {
      if (!view.draft || !draftCellTarget) return;
      var v = (e.detail && e.detail.key) || '';
      view.draft[draftCellTarget.key] = v;
      if (draftCellTarget.lbl) draftCellTarget.lbl.textContent = v || '—';
      if (draftCellTarget.td) draftCellTarget.td.setAttribute('aria-expanded', 'false');
      draftCellTarget = null;
    });
  }

  /* шапка экрана «Счета и проводки» (план счетов) — molecules.documents.header-content: поиск,
     «Скачать» и «Настроить справочник» приходят событиями блока, как у журнала и проводок */
  var accountsHeaderHost = document.getElementById('accountsHeader');
  if (accountsHeaderHost) {
    accountsHeaderHost.addEventListener('documents-header-action', function (e) {
      var act = e.detail && e.detail.action;
      if (act === 'accountsDownload') showSnack('Файл со справочником счетов сформирован', false);
      else if (act === 'accountsSetup') showSnack('Справочник счетов настраивается в разделе «Настройки» — экран в прототипе не показан', false);
    });
    accountsHeaderHost.addEventListener('header-content-search', function (e) {
      var d = e.detail || {};
      if (d.state !== 'input' && d.state !== 'open') return;
      var v = d.value || '';
      if (v === view.accountsQuery) return;
      view.accountsQuery = v;
      view.accountsSearchClosed = {};
      if (view.screen === 'accounts') renderAccountsTable();
    });
  }

  var listHeaderHost = document.getElementById('listHeader');
  if (listHeaderHost) {
    listHeaderHost.addEventListener('documents-header-action', function (e) {
      var a = e.detail && e.detail.action;
      if (a === 'create') openCreateMenu();
      else if (a === 'filters') openListFilters();
    });
    listHeaderHost.addEventListener('header-content-search', function (e) {
      var v = (e.detail && (e.detail.value || '')) || '';
      /* событие приходит и на открытие поля с прежним значением — реагируем только на смену запроса */
      if (v === view.listQuery) return;
      view.listQuery = v;
      view.selected = {};
      renderListTable();
    });
  }
  var listTabsHost = document.getElementById('listTabs');
  if (listTabsHost) {
    listTabsHost.addEventListener('documents-tabs-change', function (e) {
      view.listTab = (e.detail && e.detail.id) || 'active';
      view.selected = {};
      renderListTable();
    });
  }
  /* «Очистить выбор» и «Провести» в полосе выделения — molecules.documents.table-toolbar */
  var listBarHost = document.getElementById('listBar');
  if (listBarHost) {
    listBarHost.addEventListener('documents-toolbar-clear-selection', function () {
      view.selected = {};
      syncSelectionUi();
    });
    listBarHost.addEventListener('documents-toolbar-action', function (e) {
      var d = e.detail || {};
      if (d.action !== 'post') return;
      postSelectedDocs();
    });
  }
  var listBody = document.getElementById('lbody');
  if (listBody) {
    listBody.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('.mp-num-link');
      if (!link) return;
      var row = link.closest('[data-list-row]');
      if (!row) return;
      if (row.getAttribute('data-list-row') === '510108|Приходная накладная') showCard('pn', true);
      else if (row.getAttribute('data-list-row') === '510057|Расходная накладная') showCard('rn', true);
      else if (row.getAttribute('data-list-row') === '510090|Приходная накладная') showCard('pnEmpty', true);
    });
    listBody.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest && e.target.closest('.mp-num-link')) {
        e.preventDefault();
        e.target.click();
      }
    });
  }
  var colsHost = document.getElementById('colsMenu');
  if (colsHost) {
    colsHost.addEventListener('menu-apply', function (e) {
      var d = e.detail || {};
      var values = d.value || [];
      var keys = (d.order && d.order.length) ? d.order.filter(function (k) { return values.indexOf(k) !== -1; }) : values.slice();
      if (!keys.length) return;
      var target = view.colsTarget || 'ltbl';
      if (target === 'ltbl') {
        view.listCols = keys;
        renderListTable();
        return;
      }
      var p = TABLE_PAT[target];
      if (!p) return;
      p.order = keys;
      p.visible = {};
      p.cols.forEach(function (c) { p.visible[c.key] = keys.indexOf(c.key) !== -1; });
      if (target === 'ptbl') renderPostings();
      else if (target === 'goodsTbl') renderProducts(DOCS[view.docKey]);
    });
  }

  /* перетаскивание колонок за шапку: список документов, проводки, продукты —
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
    ['ptbl', 'goodsTbl'].forEach(function (id) {
      var p = TABLE_PAT[id];
      window.DSPatterns.colDrag.register(id, {
        move: function (key, targetKey, before) {
          var keys = (p.order && p.order.length) ? p.order.slice() : p.cols.map(function (c) { return c.key; });
          var from = keys.indexOf(key), ti = keys.indexOf(targetKey);
          if (from < 0 || ti < 0) return;
          keys.splice(from, 1);
          ti = keys.indexOf(targetKey);
          keys.splice(before ? ti : ti + 1, 0, key);
          p.order = keys;
          if (id === 'ptbl') renderPostings();
          else renderProducts(DOCS[view.docKey]);
        }
      });
    });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.frame')) storyPauseOnUser(e);
    if (!(e.target.closest && e.target.closest('.mp-acc-anchor'))) {
      Array.prototype.forEach.call(document.querySelectorAll('.mp-acc-pop'), function (p) {
        if (p.hidden) return;
        p.hidden = true;
        var f = p.parentNode && p.parentNode.querySelector('.mp-acc-select');
        if (f) f.setAttribute('aria-expanded', 'false');
      });
    }
    setTimeout(syncPostingsBarAria, 0);
  });
  document.addEventListener('keydown', function () { setTimeout(syncPostingsBarAria, 0); });
  var postingsTbl = document.getElementById('ptbl');
  if (postingsTbl) postingsTbl.addEventListener('scroll', syncPostingsSticky);
  var listTbl = document.getElementById('ltbl');
  if (listTbl) listTbl.addEventListener('scroll', syncListSticky);
  var goodsTblEl = document.getElementById('goodsTbl');
  if (goodsTblEl) goodsTblEl.addEventListener('scroll', syncProductsSticky);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target && e.target.classList && e.target.classList.contains('mp-rail__item')) {
      var railItems = [].slice.call(document.querySelectorAll('.mp-rail__item'));
      var ri = railItems.indexOf(e.target);
      var rnext = railItems[ri + (e.key === 'ArrowRight' ? 1 : -1)];
      if (rnext) { e.preventDefault(); rnext.focus(); }
    }
  });

  /* ── запуск ─────────────────────────────────────────────────────────────── */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    mountFiltersHost();
    initFilters();
    initListFilters();
    initPostingDialog();
    var initial = (location.search.match(/[?&]state=([a-z0-9-]+)/) || [])[1] || window.__mpDefaultState || 'list';
    var dm = location.search.match(/[?&]doc=([a-zA-Z0-9]+)/);
    if (dm && DOCS[dm[1]]) pendingDoc = dm[1];
    applyState(initial);
    syncPanelTop();
    [0, 120, 400, 1000].forEach(function (t) { setTimeout(syncPanelTop, t); });
    window.addEventListener('resize', syncPanelTop);
    window.addEventListener('resize', syncPostingsSticky);
    window.addEventListener('resize', syncListSticky);
    window.addEventListener('resize', syncProductsSticky);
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
    var done = !!(window.DocumentsHeaderContent && window.DocumentsTabsBar && window.FilterPanel &&
      window.DocumentsFilterPanel && window.DocumentsTableToolbar &&
      window.DocumentsTotals && window.DocumentsRequisites &&
      window.Menu && window.DocumentsAlertDialog && window.Snackbar);
    if (done) { clearInterval(bootPoll); boot(); }
  }, 40);
  setTimeout(function () { clearInterval(bootPoll); boot(); }, 4000);
})();
