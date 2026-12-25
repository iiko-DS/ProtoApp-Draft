/* Документы · Счета и проводки — переходы-мосты документ ↔ проводки, удаление проводки оплаты,
   мост из ОПиУ (PB-4641 · PB-8725 · PB-8682 · PB-4671). ТЗ: TZ-documents-accounts-postings.md.
   Состояния (?state=): list | doc | docmenu | postings | delconfirm | afterdelete | nodel | opiu |
   empty | norights | story.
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
        { name: 'Томаты сладкие 500 г', code: '20210-003', qty: 2, unit: 'шт', price: 149,  sum: 298 },
        { name: 'Моцарелла 2 кг',       code: '20211-001', qty: 1, unit: 'шт', price: 1249, sum: 1249 },
        { name: 'Мука пшеничная 10 кг', code: '20300-007', qty: 3, unit: 'шт', price: 899,  sum: 2697 },
        { name: 'Пеперони 1 кг',        code: '20215-004', qty: 2, unit: 'шт', price: 1199, sum: 2398 }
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
      reqProfile: 'expense-invoice',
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
        { name: 'Американо', code: '00101', qty: 1, unit: 'шт', price: 250, sum: 250 },
        { name: 'Капучино',  code: '00102', qty: 1, unit: 'шт', price: 250, sum: 250 }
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
        { name: 'Молоко 3,2% 1 л', code: '20101-004', qty: 10, unit: 'шт', price: 85,  sum: 850 },
        { name: 'Сливки 33% 1 л',  code: '20104-002', qty: 5,  unit: 'шт', price: 450, sum: 2250 }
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
        { name: 'Томаты сладкие 500 г', code: '20210-003', qty: 8, unit: 'шт', price: 160, sum: 1280 }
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
    pnEmpty: {
      headerType: 'purchase-invoice',
      typeLabel: 'Приходная накладная',
      number: '510090',
      date: '09.02.2026',
      headerTitle: 'Приходная накладная № 510090 от 09.02.2026',
      reqProfile: 'purchase-invoice',
      reqValues: {
        date: '09.02.2026',
        number: '510090',
        supplier: 'ООО «Молочный дом»',
        warehouse: 'Основной',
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
      products: [],
      totals: { sumVat: 0, vat: 0, noVat: 0 },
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
      orderNo: '—', corrAcc: 'Денежные средства, банк', chief: '—', corrCpty: 'ООО «Пряники»',
      comment: 'Аванс по счёту № 45', debit: 2000, credit: 2000, dir: -1, concept: 'Пицца', restaurant: 'Основной' },
    { doc: 'pn', accDate: '20.12.2026', postDate: '20.12.2026', type: 'Оплата накладной', number: '510108',
      orderNo: '—', corrAcc: 'Денежные средства, банк', chief: '—', corrCpty: 'ООО «Пряники»',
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
      orderNo: '—', corrAcc: 'Денежные средства, банк', chief: '—', corrCpty: 'ООО «Продавцы кваса»',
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

  /* Колонки таблицы «Продукты» — состав ТЗ v3: Название, Код, Кол-во, Ед., Цена, Сумма */
  var PRODUCT_COLS = [
    { key: 'name',  title: 'Название', cls: 'c-gname' },
    { key: 'code',  title: 'Код',      cls: 'c-gcode' },
    { key: 'qty',   title: 'Кол-во',   cls: 'c-gqty',   num: true },
    { key: 'unit',  title: 'Ед.',      cls: 'c-gunit' },
    { key: 'price', title: 'Цена',     cls: 'c-gprice', num: true, money: true },
    { key: 'sum',   title: 'Сумма',    cls: 'c-gsum',   num: true, money: true }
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
    canDeletePostings: true, deletedPostings: {}, pendingPosting: null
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

  /* ── утилиты ────────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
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
      /* профиль journal — как в журнале documents.html: «Выбрано: N» + «Очистить выбор» + «Провести: N» */
      window.DocumentsTableToolbar.apply(host, {
        profile: 'journal',
        parts: { title: false, after: false, filters: false, chips: true, selection: true, actions: true }
      });
      host.__ttApplied = true;
    }
    window.DocumentsTableToolbar.setSelectedCount(host, n);
    /* «Провести: K» — сколько выбранных документов пойдёт в проведение сейчас (только черновики) */
    var btn = host.querySelector('[data-tt-primary]');
    if (btn) {
      var lbl = btn.querySelector('.ds-btn__label');
      if (lbl) lbl.textContent = 'Провести: ' + postableSelectedCount();
      btn.disabled = n === 0;
    }
    host.hidden = n === 0 && !anyListFilter();
    syncPanelTop();
  }
  /* «Провести: K» — проводит отмеченные черновики, как в журнале documents.html:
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
  function listFilterValueLabels(kind, list) {
    var opts = listFilterOptions(kind);
    return list.map(function (v) {
      var hit = null;
      opts.forEach(function (o) { if (String(o.value) === String(v)) hit = o; });
      return hit ? hit.label : String(v);
    }).join(', ');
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
      var chip = filterChip(text, 'Снять фильтр «' + q.label + '»', function () {
        listFilter[q.kind] = [];
        view.selected = {};
        renderList();
      });
      host.appendChild(chip);
      any = true;
    });
    host.hidden = !any;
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
      var emptyRow = el('div', 'ds-table-content-row is-last');
      var ec = el('div', 'ds-table-content-cell mp-empty-cell');
      var ebox = el('div', 'ds-table-content-cell__element mp-empty-box');
      ebox.appendChild(el('span', 'ds-table-content-cell__label mp-empty-title', 'Документов нет'));
      ebox.appendChild(el('span', 'ds-table-content-cell__label mp-empty-text',
        view.listTab === 'deleted' ? 'Удалённых документов нет' : 'По запросу документы не найдены'));
      ec.appendChild(ebox);
      emptyRow.appendChild(ec);
      body.appendChild(emptyRow);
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
  function renderList() {
    applyListHeader();
    applyListTabs();
    updateListChips();
    renderListTable();
  }

  /* ── карточка документа ─────────────────────────────────────────────────── */
  function applyHeader() {
    var host = document.getElementById('docHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    var doc = DOCS[view.docKey];
    /* «Проводки» (пункт меню ⋮) и «История» — действия шапки из продуктовых правил
       molecules.documents.header-content; postings: false — права на проводки нет */
    window.DocumentsHeaderContent.apply(host, {
      mode: 'view', type: doc.headerType, status: 'posted', number: doc.number,
      title: doc.headerTitle, postings: !!view.rights
    });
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

  /* «Продукты» — полоса molecules.documents.table-toolbar + таблица ДС (6 колонок ТЗ) +
     итоги molecules.documents.totals (профиль card: Сумма (с НДС) · Сумма НДС · Сумма без НДС) */
  function renderProducts(doc) {
    var bar = document.getElementById('ptblBar');
    if (bar && window.DocumentsTableToolbar) window.DocumentsTableToolbar.apply(bar, { profile: 'table', title: 'Продукты' });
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
    var allProducts = doc.products || [];
    var baseRows = q ? allProducts.filter(function (p) {
      var hay = Object.keys(p).map(function (k) { return p[k]; }).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    }) : allProducts;
    var rows = patSortRows('goodsTbl', baseRows);
    if (!rows.length) {
      var emptyRow = el('div', 'ds-table-content-row is-last');
      var ec = el('div', 'ds-table-content-cell mp-empty-cell');
      ec.appendChild(el('span', 'ds-table-content-cell__label mp-empty-text', q ? 'По запросу ничего не найдено' : 'В документе нет продуктов'));
      emptyRow.appendChild(ec);
      body.appendChild(emptyRow);
    } else {
      rows.forEach(function (p, i) {
        var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : ''));
        cols.forEach(function (col) {
          var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
          td.setAttribute('data-col', col.key);
          var box = el('div', 'ds-table-content-cell__element');
          var text = col.money ? fmtMoney(p[col.key] || 0) : String(p[col.key] === undefined ? '—' : p[col.key]);
          box.appendChild(el('span', 'ds-table-content-cell__label', text));
          td.appendChild(box);
          row.appendChild(td);
        });
        row.appendChild(productsDeleteCell(p));
        body.appendChild(row);
      });
    }
    applyTableColWidths('goodsTbl');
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
    if (window.TableToolbar) {
      var bar = el('div', 'mp-pane__bar');
      host.appendChild(bar);
      window.TableToolbar.render(bar, {
        title: edo.title || '',
        mode: 'default',
        parts: { title: true, after: true, filters: false, chips: false, selection: false, actions: true }
      }, badge ? { afterTitle: [badge] } : null);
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
    if (window.TableToolbar) {
      var bar = el('div', 'mp-pane__bar');
      host.appendChild(bar);
      window.TableToolbar.render(bar, {
        title: m.summary || '',
        mode: 'default',
        parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: true }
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
  function postingKey(p) { return p.doc + '|' + p.type + '|' + p.accDate; }
  function isPaymentType(type) { return PAYMENT_TYPES.indexOf(type) !== -1; }
  function matchesFilter(p) {
    var f = view.filter;
    if (!f) return true;
    if (f.mode === 'account') {
      if (!f.account && !f.period && !f.restaurant) return true;
      return !!p.opiu;
    }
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
  function computeRows() {
    var f = view.filter;
    var list = POSTINGS.filter(function (p) {
      return !view.deletedPostings[postingKey(p)] && matchesFilter(p) && matchesPostingFilter(p);
    }).map(copy);
    if (f && f.mode === 'account') {
      /* остаток по счёту — нарастающий по всем проводкам отбора (в порядке учётных дат) */
      list.sort(function (a, b) { return listDateKey(a.accDate) - listDateKey(b.accDate); });
      var run = 0;
      list.forEach(function (p) {
        run = round2(run + (p.dir < 0 ? -p.credit : p.debit));
        p.balance = run;
      });
      return list;
    }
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
  /* служебная колонка удаления (PB-8725): иконка Icon/Delete только у проводок оплаты;
     иконка — Button icon ДС, в Tab-порядке строки, Enter/клик открывает диалог подтверждения */
  function postingsDeleteCell(p) {
    var td = el('div', 'ds-table-content-cell c-pdel');
    if (!view.canDeletePostings || !isPaymentType(p.type)) return td;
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
  function buildPostingsBody(rows) {
    var tb = document.getElementById('ptbody');
    if (!tb) return;
    tb.innerHTML = '';
    if (!rows.length) {
      var empty = el('div', 'ds-table-content-row is-last');
      var c = el('div', 'ds-table-content-cell mp-empty-cell');
      var box = el('div', 'ds-table-content-cell__element mp-empty-box');
      box.appendChild(el('span', 'ds-table-content-cell__label mp-empty-title', 'Проводок нет'));
      box.appendChild(el('span', 'ds-table-content-cell__label mp-empty-text',
        anyPostingFilter() ? 'По выбранным фильтрам проводок нет' : 'По этому документу проводок ещё не было'));
      c.appendChild(box);
      empty.appendChild(c);
      tb.appendChild(empty);
      syncPostingsSticky();
      return;
    }
    var cols = patCols('ptbl');
    rows.forEach(function (p, i) {
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : ''));
      cols.forEach(function (col) { row.appendChild(postingsCell(p, col)); });
      row.appendChild(postingsDeleteCell(p));
      tb.appendChild(row);
    });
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
  function appendResetChip(host) {
    var reset = document.createElement('button');
    reset.type = 'button';
    reset.id = 'btnResetPostingsFilter';
    reset.className = 'ds-btn ds-btn--s ds-btn--neutral ds-btn--text';
    reset.innerHTML = '<span class="ds-btn__label">Сбросить</span>';
    reset.addEventListener('click', function () { resetPostingsFilter(); });
    host.appendChild(reset);
  }
  /* чипсы фильтров панели «Фильтры» (6 полей): по одному чипсу на поле */
  function postingFilterChips(host) {
    var labels = {};
    postingFilterFields().forEach(function (fd) { labels[fd.id] = fd.label; });
    var any = false;
    POSTING_FILTER_KEYS.forEach(function (k) {
      var vals = postingFilter[k] || [];
      if (!vals.length) return;
      var text = labels[k] + ': ' + vals.join(', ');
      host.appendChild(filterChip(text, 'Снять фильтр «' + labels[k] + '»', function () {
        postingFilter[k] = [];
        if (!anyPostingFilter()) postingFilter = {};
        renderPostings();
      }));
      any = true;
    });
    return any;
  }
  function buildFilterChips() {
    var host = document.getElementById('postingsFilter');
    if (!host) return;
    host.innerHTML = '';
    var f = view.filter;
    var any = false;
    if (f && f.mode === 'account') {
      if (f.account) {
        host.appendChild(filterChip('Счёт: ' + OPIU_FILTER.account, 'Снять отбор «Счёт: ' + OPIU_FILTER.account + '»', function () {
          f.account = false;
          afterFilterChange();
        }));
        any = true;
      }
      if (f.period) {
        host.appendChild(filterChip('Период: ' + OPIU_FILTER.period, 'Снять отбор «Период: ' + OPIU_FILTER.period + '»', function () {
          f.period = false;
          afterFilterChange();
        }));
        any = true;
      }
      if (f.restaurant) {
        host.appendChild(filterChip('Ресторан: ' + OPIU_FILTER.restaurant, 'Снять отбор «Ресторан: ' + OPIU_FILTER.restaurant + '»', function () {
          f.restaurant = false;
          afterFilterChange();
        }));
        any = true;
      }
    } else if (f && (f.type || f.number)) {
      var doc = DOCS[f.docKey];
      if (f.type) {
        host.appendChild(filterChip('Тип документа: ' + doc.typeLabel, 'Снять отбор «Тип документа: ' + doc.typeLabel + '»', function () {
          f.type = false;
          afterFilterChange();
        }));
        any = true;
      }
      if (f.number) {
        host.appendChild(filterChip('Номер: ' + doc.number, 'Снять отбор «Номер: ' + doc.number + '»', function () {
          f.number = false;
          afterFilterChange();
        }));
        any = true;
      }
    }
    if (postingFilterChips(host)) any = true;
    if (!any) { host.hidden = true; return; }
    host.hidden = false;
    appendResetChip(host);
  }
  function afterFilterChange() {
    var f = view.filter;
    if (f) {
      if (f.mode === 'account') { if (!f.account && !f.period && !f.restaurant) view.filter = null; }
      else if (!f.type && !f.number) view.filter = null;
    }
    renderPostings();
  }
  function resetPostingsFilter() {
    view.filter = null;
    postingFilter = {};
    closeFilters();
    if (view.screen === 'postings') renderPostings();
  }
  /* экран «Проводки по счёту» (вид Figma «Финансы» 4536:9031, WebE «Account transactions»):
     счёт раздела — корр. счёт проводки документа (для ОПиУ — счёт моста) */
  function postingsAccount() {
    var f = view.filter;
    if (f && f.mode === 'account') return OPIU_FILTER.account;
    var docKey = (f && f.docKey) || view.docKey;
    for (var i = 0; i < POSTINGS.length; i++) if (POSTINGS[i].doc === docKey) return POSTINGS[i].corrAcc;
    return '';
  }
  /* полоса над таблицей — Title actions table (molecules.base.table-toolbar): «Счёт: …» + «Добавить ▾» */
  function renderPostingsBar() {
    var bar = document.getElementById('postingsBar');
    if (!bar || !window.TableToolbar) return;
    var account = postingsAccount();
    var actions = view.canDeletePostings
      ? [{ key: 'add', label: 'Добавить', icon: { source: 'material', name: 'arrow_drop_down' }, iconPosition: 'right', style: 'neutral-text' }]
      : [];
    window.TableToolbar.render(bar, {
      title: account ? 'Счёт: ' + account : '',
      mode: 'default',
      parts: { title: !!account, after: false, filters: false, chips: false, selection: false, actions: true },
      actions: actions
    });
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
    if (window.DocumentsTotals) window.DocumentsTotals.setItems(host, [
      { kind: 'head', text: 'Итого:' },
      { kind: 'cell', id: 'debit', label: 'Дебет', value: fmtMoney(debit) },
      { kind: 'cell', id: 'credit', label: 'Кредит', value: fmtMoney(credit) },
      { kind: 'cell', id: 'diff', label: 'Разница', value: fmtMoney(round2(debit - credit)) }
    ]);
    document.body.classList.toggle('mp-pf-on', true);
  }
  function renderPostings() {
    var title = document.getElementById('postingsTitle');
    var account = postingsAccount();
    if (title) title.textContent = account ? 'Проводки по счёту: ' + account : 'Проводки по счёту';
    renderPostingsBar();
    buildFilterChips();
    buildPostingsHead();
    var rows = patSortRows('ptbl', computeRows());
    buildPostingsBody(rows);
    renderPostingsTotals(rows);
  }

  /* ── навигация между экранами ───────────────────────────────────────────── */
  function render() {
    var list = document.getElementById('pageList');
    var card = document.getElementById('pageCard');
    var post = document.getElementById('pagePostings');
    var isList = view.screen === 'list';
    var isPost = view.screen === 'postings';
    if (list) list.hidden = !isList;
    if (card) card.hidden = isList || isPost;
    if (post) post.hidden = !isPost;
    if (isList) renderList();
    else if (isPost) renderPostings();
    else renderCard();
    syncFooters();
    syncPanelTop();
  }
  function showList() {
    closePostingDialog('state');
    hideSnack();
    view.screen = 'list';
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
    view.filter = { docKey: docKey, type: true, number: true };
    postingFilter = {};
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
    view.filter = { mode: 'account', account: true, period: true, restaurant: true };
    postingFilter = {};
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
  function postingDialogText(p) {
    var type = p && p.type ? p.type : 'Оплата накладной';
    var date = p && p.accDate ? p.accDate : '20.12.2026';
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
      profile: 'delete-position', title: DIALOG_POSTING_TITLE,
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
    } else if (id === 'empty') {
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
        { ms: 3000, cue: 'Обратный мост: клик по «Номеру» → карточка документа',
          run: function () { storyClick('#ptbody [data-postings-number="510108"]'); } }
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
    'story-opiu': {
      role: 'Бухгалтер', title: 'Сверка ОПиУ — проводки по счёту',
      goal: 'понять, почему большая сумма в статье ОПиУ',
      steps: [
        /* PB-8682: отчёт ОПиУ — чужой раздел (в прототипе не рисуется), экран начинается с проводок по счёту */
        { ms: 3000, cue: 'Проводки по счёту из ОПиУ — чипсы счёта, периода, ресторана',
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
  var btnFilters = document.getElementById('btnOpenFilters');
  if (btnFilters) btnFilters.addEventListener('click', function () { openFilters(); });

  var listHeaderHost = document.getElementById('listHeader');
  if (listHeaderHost) {
    listHeaderHost.addEventListener('documents-header-action', function (e) {
      var a = e.detail && e.detail.action;
      if (a === 'create') openCreateMenu();
      else if (a === 'filters') openListFilters();
    });
    listHeaderHost.addEventListener('header-content-search', function (e) {
      view.listQuery = (e.detail && (e.detail.value || '')) || '';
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
  /* «Очистить выбор» и «Провести: N» в полосе выделения — molecules.documents.table-toolbar */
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
  });
  var postingsTbl = document.getElementById('ptbl');
  if (postingsTbl) postingsTbl.addEventListener('scroll', syncPostingsSticky);
  var listTbl = document.getElementById('ltbl');
  if (listTbl) listTbl.addEventListener('scroll', syncListSticky);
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
