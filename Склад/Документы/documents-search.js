/* Документы · поиск и фильтры — поведение прототипа (база — documents-mass-post.js).
   Состояния: ?state=default|search|searchzero|colfilter|sumfilter|sumzero|sumrange|combined|empty|story|rowfilter
   и панель ревью (событие dsreview:state); переключаются также параметром ?state=… */

(function () {
  'use strict';

  /* ── данные строк ─────────────────────────────────────────────────────────
     Реальные документы демо-админки iikoWeb (chain-demka.iikoweb.ru, adm),
     GET /api/documents/list/166846?dateFrom=2024-01-01&dateTo=2026-12-31T23:59:59Z&store=166846:
     тип, номер, дата, сумма, статус — из API; колонки Поставщик, Получатель (rec),
     Концепция (conc) и признак комментария (cmt) — как отрисовано в таблице демо.
     o — приоритет проведения: 1 складские движения, 2 акты услуг (правило постановки);
     st: draft | posted; flags: edo — заблокирован в ЭДО (в массовое проведение не входит и в проверке
     не показывается), inv — инвентаризация,
     noright — нет права проведения, block — не пройдена блокирующая проверка,
     priceWarn — отклонение цены от прайс-листа (предупреждение, не блокирует) —
     сценарные условия постановки (критерии 16–17) */
  var ORIGINAL = [
    { t: 'Приходная накладная', o: 1, n: '510007', sup: '—', rec: 'Склад Авроры_211', d: '30.12.2026 07:00', conc: 'Без концепции', s: 9982.91, st: 'draft', failRun: true, auto: 'Р', noVat: 8636.17, vat: 1346.74, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 9982.91, cmt: true, items: ["В Холодец из говядины гп", "В Суши бейк спайси гп", "В Рыба в кляре гп", "В Плов с говядиной гп", "В Печеночный торт гп", "В Оладьи печеночные гп", "В Мясо по-французски гп", "В Люля-кебаб гп", "В Курица по-португальски гп", "В Картофель Айдахо гп", "В Заливное Провансаль гп"] },
    { t: 'Инвентаризация', o: 0, n: '510057', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '10.11.2026 23:59', conc: 'Без концепции', s: 137921.96, st: 'posted', auto: 'Р', noVat: 0.0, vat: 137921.96, discount: null, cost: null, surplus: 137921.96, shortage: 0, cash: 0, session: 0, from: "Склад Авроры_211", to: "Склад Авроры_211", account: "", rev: "", dataS: 137921.96, items: ["Перец черный молотый.", "Соль.", "Сметана.", "Масло растительное.", "Томатная паста.", "Говядина 1 сорт охл", "Штрудель с вишней  п/ф", "Лук репчатый х/о (для кафе и ДЦ)", "Бефстроганов п/ф (кафе)"] },
    { t: 'Приходная накладная', o: 1, n: '510291', sup: 'Магнит', rec: 'Склад Авроры_211', d: '25.09.2026 14:46', conc: 'Без концепции', s: 450, st: 'posted', auto: 'Р', noVat: 368.85, vat: 81.15, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 450.0, items: ["1 Котлета Гамбургер п/ф"] },
    { t: 'Акт реализации', o: 1, n: '510108', sup: 'Склад Авроры_211', rec: '—', d: '08.09.2026 23:00', conc: 'Без концепции', s: 908, st: 'posted', auto: 'АО', noVat: 891.89, vat: 16.11, discount: 132, cost: 0, surplus: null, shortage: null, cash: 1, session: 74, from: "Склад Авроры_211", to: "", account: "", rev: "Торговая выручка", dataS: 908.0, cmt: true, items: ["Яблочный кекс", "Coca-cola"] },
    { t: 'Инвентаризация', o: 0, n: '510055', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '12.08.2026 23:59', conc: 'Без концепции', s: 0, st: 'draft', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: 0, shortage: 0, cash: 0, session: 0, from: "Склад Авроры_211", to: "Склад Авроры_211", account: "", rev: "", dataS: 0.0, inv: true, items: ["Кальмар с/м", "ЗаготовкаТунца", "Камбала х/о"] },
    { t: 'Возврат от покупателя', o: 1, n: '510017', sup: '—', rec: 'Склад Авроры_211', d: '28.07.2026 13:17', conc: 'Без концепции', s: 240, st: 'posted', auto: 'Р', noVat: 240.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 240.0, cmt: true, items: ["Coca-cola"] },
    { t: 'Акт списания', o: 1, n: '510113', sup: 'Склад кухни', rec: '—', d: '06.07.2026 23:00', conc: 'Без концепции', s: 0, st: 'draft', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад кухни", to: "", account: "Бесплатная еда сотрудников", rev: "", dataS: 0.0, edo: true, items: ["1 Котлета Гамбургер п/ф"] },
    { t: 'Приходная накладная', o: 1, n: '510287', sup: 'ИП Агеев Денис Александрович', rec: 'Склад Авроры_211', d: '06.07.2026 09:57', conc: 'Без концепции', s: 0, st: 'draft', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 0.0, block: 'не пройдена проверка: не заполнено количество в строке «1 Котлета Гамбургер п/ф»', items: ["1 Котлета Гамбургер п/ф"] },
    { t: 'Акт списания', o: 1, n: '510112', sup: 'Склад Авроры_211', rec: '—', d: '26.06.2026 23:00', conc: 'Без концепции', s: 2078.89, st: 'posted', auto: 'АО', noVat: 0.0, vat: 2078.89, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад Авроры_211", to: "", account: "Бесплатная еда сотрудников", rev: "", dataS: 2078.89, items: ["Баклажаны х/о", "Булгур с овощами (ММ)", "Сыр Белеб тертый Т п/ф", "В Камбала гп", "Баклажаны по тайски", "Азу", "Пирожок капуста/грибы печ", "Курица по-португальски", "Пресервы из филе сельди 350г пф", "Помадка п/ф", "Американо", "Майонез.", "Торт Бенто-торт Красный бархат", "Кейк-попс (масса) п/ф", "Котлета куриная", "Гель горячего приготовления кларо (для ТТ) п/ф", "Азу п/ф (кафе)", "Багет пшеничный", "Coca-cola", "Посыпка п/ф"] },
    { t: 'Расходная накладная', o: 1, n: '510057', sup: 'Склад Авроры_211', rec: 'vp26', d: '01.06.2026 18:07', conc: 'Без концепции', s: 5, st: 'posted', auto: 'Р', noVat: 4.95, vat: 0.05, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад Авроры_211", to: "", account: "", rev: "", dataS: 5.0, cmt: true, items: ["Американо"] },
    { t: 'Акт реализации', o: 1, n: '510081', sup: 'Склад Авроры_211', rec: '—', d: '26.05.2026 23:00', conc: 'Без концепции', s: 3325, st: 'draft', auto: 'АО', noVat: 3325.0, vat: 0.0, discount: 105, cost: 0, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад Авроры_211", to: "", account: "", rev: "Торговая выручка", dataS: 3325.0, edo: true, cmt: true, items: ["Американо", "Coca-cola"] },
    { t: 'Акт приема услуг', o: 2, n: '510030', sup: '—', rec: '—', d: '22.05.2026 09:00', conc: 'Без концепции', s: 0.55, st: 'posted', auto: 'АО', noVat: 0.55, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "", account: "", rev: "", dataS: 0.55, cmt: true },
    { t: 'Приходная накладная', o: 1, n: '510271', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '20.05.2026 09:39', conc: 'Без концепции', s: 122, st: 'draft', auto: 'Р', noVat: 121.82, vat: 0.18, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 122.0, noright: true, items: ["Бейсик   (ГП)", "Бахилы", "Банка универсальная 360 мл", "Банан", "Баклажаны х/о", "Баклажаны по тайски", "Аромат черного перца (ГП+ДелЦех)", "Арахисовые Лепестки", "Альфа про 24 (оболочка)", "Аквалакт Чикен", "Papa's Cheesecake", "Mozarella cheese", "Garlic Parmesan Stuffed Crust reward", "Fresh Orange Juice 330 ML Bottle", "French Dressing..", "Dish_NoSize_145216", "Dish_Full_145216", "Dipping BBQ", "Coca-cola", "Coca-Cola 2.25", "Cheese Blend 500GM Pkt", "Caramel", "Authentic thin crust", "Adults MiniCheesesticks 6\"", "8.5\" Boxes  (NF)", "Таблетированная соль", "Стрейч пленка 50/300", "Перловка.", "Блинчики с ветчиной и сыром"] },
    { t: 'Акт разбора', o: 1, n: '510005', sup: 'Бар', rec: 'Бар', d: '08.05.2026 23:59', conc: 'Без концепции', s: 122, st: 'posted', auto: 'Р', noVat: 0.0, vat: 122.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Бар", to: "Бар", account: "", rev: "", dataS: 122.0, items: ["Апельсиновыйсок"] },
    { t: 'Внутреннее перемещение', o: 1, n: '510013', sup: 'Бар', rec: 'Новый склад Мишаня', d: '08.05.2026 14:40', conc: 'Без концепции', s: 15006, st: 'posted', auto: 'Р', noVat: 0.0, vat: 15006.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Бар", to: "Новый склад Мишаня", account: "", rev: "", dataS: 15006.0, items: ["Апельсиновый сок"] },
    { t: 'Возврат поставщику', o: 1, n: '510010', sup: 'Бар', rec: 'манты', d: '08.05.2026 14:14', conc: 'Закупщик БИКО', s: 144, st: 'posted', auto: 'Р', noVat: 143.0, vat: 1.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Бар", to: "", account: "", rev: "", dataS: 144.0, items: ["Апельсиновый сок"] },
    { t: 'Приходная накладная', o: 1, n: '510265', sup: 'Магнит', rec: 'Бар', d: '08.05.2026 14:02', conc: 'Закупщик БИКО', s: 1230, st: 'draft', auto: 'Р', noVat: 1230.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Бар", account: "", rev: "", dataS: 1230.0, cmt: true, items: ["Апельсиновый сок", "Лосось"] },
    { t: 'Акт приготовления', o: 1, n: '510007', sup: 'Бар', rec: 'Новый склад Мишаня', d: '08.05.2026 11:00', conc: 'Без концепции', s: 122, st: 'posted', auto: 'Р', noVat: 0.0, vat: 122.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Бар", to: "Новый склад Мишаня", account: "", rev: "", dataS: 122.0, items: ["Апельсиновый сок"] },
    { t: 'Приходная накладная', o: 1, n: '510259', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '04.05.2026 11:01', conc: 'Без концепции', s: 1252, st: 'draft', auto: 'Р', noVat: 1027.0, vat: 225.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 1252.0, items: ["Яблочный пирог 17", "Буженина куриная п/ф", "Goods_NoSize_145216"] },
    { t: 'Расходная накладная', o: 1, n: '510044', sup: 'Склад Авроры_211', rec: 'Demka-revolution-2: Революционная_133', d: '04.05.2026 09:42', conc: 'Без концепции', s: 651, st: 'draft', auto: 'Р', noVat: 534.0, vat: 117.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад Авроры_211", to: "", account: "", rev: "", dataS: 651.0, items: ["Goods_NoSize_145216", "Американо", "Буженина куриная п/ф", "Яблочный пирог 17", "Лосось"] },
    { t: 'Акт переработки', o: 1, n: '510023', sup: 'Склад кухни', rec: 'Склад кухни', d: '22.04.2026 08:00', conc: 'Без концепции', s: 95, st: 'posted', auto: 'Р', noVat: 0.0, vat: 95.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад кухни", to: "Склад кухни", account: "", rev: "", dataS: 95.0, items: ["Т_Сахар_тросниковый"] },
    { t: 'Приходная накладная', o: 1, n: '510206', sup: 'Еда Века, ООО', rec: 'Новый склад Мишаня', d: '08.04.2026 08:00', conc: 'Без концепции', s: 950, st: 'draft', auto: 'Р', noVat: 950.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Новый склад Мишаня", account: "", rev: "", dataS: 950.0, items: ["Сахар", "Мука 2 сорт."] },
    { t: 'Приходная накладная', o: 1, n: '510154', sup: 'Магнит', rec: 'Склад Авроры_211', d: '16.03.2026 14:16', conc: 'Без концепции', s: 500, st: 'draft', auto: 'Р', noVat: 485.44, vat: 14.56, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 500.0, priceWarn: { item: 'Товар 5', doc: 500, list: 420, tol: 5 }, items: ["Товар 5", "Лосось"] },
    { t: 'Акт оказания услуг', o: 2, n: '510004', sup: '—', rec: 'Mikki', d: '02.03.2026 23:00', conc: 'Без концепции', s: 0, st: 'posted', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "", account: "", rev: "", dataS: 0.0, items: ["mod1"] },
    { t: 'Возврат поставщику', o: 1, n: '510004', sup: 'Склад Авроры_211', rec: 'Test test 1', d: '20.02.2026 17:44', conc: 'Без концепции', s: 2, st: 'draft', auto: 'Р', noVat: 1.64, vat: 0.36, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад Авроры_211", to: "", account: "", rev: "", dataS: 2.0, items: ["1 Котлета Гамбургер п/ф"] },
    { t: 'Приходная накладная', o: 1, n: '510090', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '09.02.2026 09:00', conc: 'Без концепции', s: 5000, st: 'draft', auto: 'Р', noVat: 5000.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 5000.0, cmt: true, items: ["Кость говядина"] },
    { t: 'Приходная накладная', o: 1, n: '510301', sup: 'Магнит', rec: 'Склад Авроры_211', d: '15.12.2026 10:20', conc: 'Без концепции', s: 1840, st: 'posted', auto: 'Р', noVat: 1592.8, vat: 247.2, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 1840.0, deleted: true, items: ["Сахар", "Мука 2 сорт."] },
    { t: 'Акт списания', o: 1, n: '510302', sup: 'Склад кухни', rec: '—', d: '10.12.2026 18:05', conc: 'Без концепции', s: 0, st: 'posted', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад кухни", to: "", account: "Бесплатная еда сотрудников", rev: "", dataS: 0.0, deleted: true, items: ["Американо"] }
  ];

  /* вариант с фильтрами в шапке таблицы: иконка фильтра у столбца → меню значений */
  function colVariant() { return !!(document.body && document.body.classList.contains('mp-colfilter')); }
  /* только 2-й экран (state=default): пустые ячейки выбора у непроводимых
     строк, закреплённая справа колонка действий и всегда видимая иконка «⋮» у всех строк */
  function isScreen2() { return screenState === 'default' && !colVariant(); }
  /* все экраны прототипа поиска — раскладка «фильтры в шапке таблицы» (body.mp-colfilter),
     поэтому фильтр в шапке страницы и чипсы не показываются */
  function isHeaderFilter() { return isScreen1() || (!colVariant() && screenState !== 'default'); }
  function isScreen1() { return screenState === 'plus'; }
  var CF_COLS = { type: ['type', 'status'], sup: ['sup'], rec: ['rec'], conc: ['conc'] };
  var KINDS = ['type', 'status', 'sup', 'rec', 'conc'];
  var QUICK = [
    { kind: 'type', label: 'Тип документа' },
    { kind: 'status', label: 'Статус документа' },
    { kind: 'sup', label: 'Поставщик' },
    { kind: 'rec', label: 'Получатель' }
  ];
  var PANEL_FILTERS = [
    { kind: 'type', label: 'Тип документа', placeholder: 'Выберите тип документа' },
    { kind: 'status', label: 'Статус документа', placeholder: 'Выберите статус документа' },
    { kind: 'sup', label: 'Поставщик', placeholder: 'Выберите поставщика' },
    { kind: 'rec', label: 'Получатель', placeholder: 'Выберите получателя' }
  ];
  var STATUS_LABEL = { draft: 'Черновик', posted: 'Проведён' };

  /* описание каждого экрана — блок «Проблема / Решение» на канве под макетом (#panel):
     «Проблема» — что не так по спеке задачи, «Решение» — что улучшаем на экране; без номеров задач */
  var SCREEN_NOTES = {
    '1': {
      problem: 'В списке документов пропало общее поле поиска, а фильтры работают только по одному столбцу — документы приходится искать перебором.',
      solution: 'В шапке страницы — иконка поиска, раскрывающая общее поле; в шапке таблицы у столбцов «Тип документа», «Поставщик», «Получатель», «Концепция» и «Сумма» — иконки фильтра.'
    },
    '2': {
      problem: 'Нужно находить документ по входящей позиции, не открывая документы подряд: состав позиций в списке не виден.',
      solution: 'Общий поиск ищет по составу позиций: запрос «лосось» оставляет документы, в которых есть «Лосось».'
    },
    '3': {
      problem: 'Накладные с нулевой суммой — ошибка учёта; найти их обычным перебором сложно.',
      solution: 'Общий поиск понимает числа: запрос «0» оставляет документы с нулевой суммой.'
    },
    '4': {
      problem: 'В меню фильтра длинного списка значений трудно найти нужное.',
      solution: 'В меню фильтра «Поставщик» сверху поле «Поиск»: подстрока оставляет только найденные значения, чекбоксы скрываются — клик по значению сразу применяет фильтр колонки; очистил поиск — вернулся мультивыбор с чекбоксами.'
    },
    '5': {
      problem: 'Нужно отбирать документы по диапазону суммы, а не только по одному значению столбца.',
      solution: 'В меню колонки «Сумма» — поля «От» и «До» (Input-Number S) и чекбокс «Нулевая сумма», внизу «Сбросить» и «Применить».'
    },
    '6': {
      problem: 'Документы с нулевой суммой нужно быстро отделить от остальных.',
      solution: 'Отмеченный чекбокс «Нулевая сумма» блокирует поля «От»/«До» и показывает только документы с суммой 0; применённый фильтр виден чипом «Сумма: Нулевая» в полосе над таблицей, крестик чипа снимает фильтр.'
    },
    '7': {
      problem: 'Нужно видеть документы не меньше заданной суммы.',
      solution: 'Заполненное поле «От» — суммы не меньше значения; граница включается, сумма 5 000 остаётся в списке; применённый фильтр — чип «Сумма: от 5 000».'
    },
    '8': {
      problem: 'Поиск, фильтры колонок и диапазон суммы должны работать вместе, а не по очереди.',
      solution: 'Поиск «лосось», фильтр поставщика и фильтр суммы применяются одновременно по И; активные фильтры видны точками на иконках и чипами «Поставщик: 1» и «Сумма: от 1 000» в полосе над таблицей.'
    },
    '9': {
      problem: 'При запросе без совпадений список должен явно показывать пустой результат.',
      solution: 'В таблице — строка пустого состояния, как в базе: «По запросу ничего не найдено»; при фильтрах без поиска — «Документов по выбранным фильтрам не найдено».'
    },
    '10': {
      problem: 'Сценарии поиска и фильтров нужно проверять на живом интерфейсе.',
      solution: 'Прогон 8 сценариев по шагам: строка пунктов, ▶ / ■ / ↻; клик по пункту проходит шаги 1…N.'
    },
    '11': {
      problem: 'Фильтр по столбцу спрятан в меню под иконкой: чтобы что-то найти, нужно открыть меню, ввести запрос и выбрать значение.',
      solution: 'Двойная шапка таблицы (как Table «Двухуровневый заголовок»): второй ряд — строка поиска по столбцам с белым фоном строки (ячейки .ds-table-header-cell, между рядами линия 1 px, скругление только у верхних углов первого ряда, первая ячейка — иконка поиска). Клик по ячейке открывает поле поиска прямо в таблице, ввод «приход» в столбце «Тип документа» оставляет только приходные накладные; строка закреплена под шапкой, запрос очищается крестиком или Esc. В покое ячеек с текстом нет, у «ЭДО» поиска нет.'
    }
  };
  var SCREEN_BY_STATE = { 'default': '1', search: '2', searchzero: '3', colfilter: '4', sumfilter: '5', sumzero: '6', sumrange: '7', combined: '8', empty: '9', story: '10', rowfilter: '11' };
  function currentScreenKey() {
    if (document.body && document.body.classList.contains('mp-story')) return '10';
    return SCREEN_BY_STATE[screenState] || '1';
  }
      /* сворачивание описания экрана: кнопка «Описание» с шевроном в шапке ревью (.dsr-bar), как в КДС;
     сам блок «Проблема / Решение» — между шапкой и макетом (#panel), сворачивается целиком */
  var noteCollapsed = true;   /* по умолчанию описание экрана свёрнуто */
  function syncNoteToggle() {
    var note = document.getElementById('mpScreenNote');
    if (note) note.hidden = noteCollapsed;
    var btn = document.getElementById('mpNoteToggle');
    if (!btn) return;
    btn.setAttribute('aria-expanded', noteCollapsed ? 'false' : 'true');
    var label = noteCollapsed ? 'Показать описание экрана' : 'Скрыть описание экрана';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    var ic = btn.querySelector('.material-icons');
    if (ic) ic.textContent = noteCollapsed ? 'keyboard_arrow_down' : 'keyboard_arrow_up';
  }
  function setNoteCollapsed(v) {
    noteCollapsed = !!v;
    syncNoteToggle();
    /* макет снова занимает всю высоту окна до низа: сворачивание описания освобождает место */
    if (typeof syncPanelTop === 'function') syncPanelTop();
  }
  function ensureNoteToggle() {
    if (document.getElementById('mpNoteToggle')) { syncNoteToggle(); return; }
    var bar = document.querySelector('.dsr-bar');
    if (!bar) {
      /* панель ревью (ds-review.js) может строиться позже — пробуем, пока не появится */
      if (!window.__mpNoteToggleWait) {
        window.__mpNoteToggleWait = 0;
        var t = setInterval(function () {
          window.__mpNoteToggleWait++;
          if (document.getElementById('mpNoteToggle') || window.__mpNoteToggleWait > 40) { clearInterval(t); return; }
          ensureNoteToggle();
        }, 150);
      }
      return;
    }
    var btn = el('button', 'ds-btn ds-btn--xs ds-btn--neutral ds-btn--outlined mp-note-toggle');
    btn.type = 'button';
    btn.id = 'mpNoteToggle';
    btn.setAttribute('aria-controls', 'mpScreenNote');
    var icWrap = el('span', 'ds-btn__icon');
    var size = el('span', 'ds-icon-size ds-icon-size--4x');
    var ic = el('span', 'material-icons', 'keyboard_arrow_up');
    ic.setAttribute('aria-hidden', 'true');
    size.appendChild(ic);
    icWrap.appendChild(size);
    btn.appendChild(icWrap);
    btn.appendChild(el('span', 'ds-btn__label', 'Описание'));
    btn.addEventListener('click', function () { setNoteCollapsed(!noteCollapsed); });
    var title = bar.querySelector('.dsr-bar__title');
    if (title) bar.insertBefore(btn, title.nextSibling); else bar.insertBefore(btn, bar.firstChild);
    syncNoteToggle();
  }
  /* ширина описания — как у макета (#panel): Full, 1440, 1024, 375 из панели «Размер» */
  function syncNoteWidth() {
    var note = document.getElementById('mpScreenNote');
    var panel = document.getElementById('panel') || document.querySelector('.panel');
    if (!note || !panel) return;
    var w = Math.round(panel.getBoundingClientRect().width);
    if (w > 0) note.style.width = w + 'px';
  }
  function observeNoteWidth(panel) {
    if (typeof ResizeObserver !== 'function' || window.__mpNoteWidthObs) return;
    window.__mpNoteWidthObs = new ResizeObserver(function () { syncNoteWidth(); });
    window.__mpNoteWidthObs.observe(panel);
  }
/* описание экрана — между шапкой ревью (.dsr-bar) и макетом (#panel), как в КДС;
          блок «Проблема / Решение»: две строки в карточке, подписи цветные, между строками разделитель */
  function updateScreenNote() {
    var panel = document.getElementById('panel') || document.querySelector('.panel');
    if (!panel || panel.parentNode !== document.body) return;
    var key = currentScreenKey();
    var note = document.getElementById('mpScreenNote');
    if (!note) {
      note = el('section', 'mp-screen-note');
      note.id = 'mpScreenNote';
      note.setAttribute('aria-label', 'Проблема и решение');
    }
    if (note.getAttribute('data-screen') !== key) {
      var data = SCREEN_NOTES[key] || SCREEN_NOTES['1'];
      note.innerHTML = '';
      note.setAttribute('data-screen', key);
      var body = el('div', 'mp-screen-note__body');
      [
        { cls: 'problem', label: 'Проблема', text: data.problem },
        { cls: 'solution', label: 'Решение', text: data.solution }
      ].forEach(function (r) {
        var row = el('div', 'mp-screen-note__row');
        var txt = el('p', 'mp-screen-note__text ds-text-body-s-14-normal-regular');
        txt.appendChild(el('span', 'mp-screen-note__label mp-screen-note__label--' + r.cls + ' ds-text-body-s-14-normal-medium', r.label));
        txt.appendChild(document.createTextNode(r.text));
        row.appendChild(txt);
        body.appendChild(row);
      });
      note.appendChild(body);
    }
    /* блок — между шапкой ревью и макетом: перед подложкой Chrome (.dsr-chrome), если она видна, иначе перед #panel */
    var noteAnchor = panel;
    var prev = panel.previousElementSibling;
    if (prev && prev.classList && prev.classList.contains('dsr-chrome') && !prev.hidden) noteAnchor = prev;
    if (noteAnchor.previousElementSibling !== note) panel.parentNode.insertBefore(note, noteAnchor);
    syncNoteToggle();
    ensureNoteToggle();
    syncNoteWidth();
    observeNoteWidth(panel);
  }

  var docs = [];
  var searchQuery = '';
  var filter = { type: [], status: [], sup: [], rec: [], conc: [] };
  /* фильтр колонки «Сумма»: применённые значения диапазона и чекбокс «Нулевая сумма».
     fromRaw/toRaw — текст, введённый пользователем (показывается в меню), from/to — числа. */
  var sumFilter = { zero: false, from: null, to: null, fromRaw: '', toRaw: '' };
  function resetSumFilter() { sumFilter = { zero: false, from: null, to: null, fromRaw: '', toRaw: '' }; }
  function sumFilterActive() { return !!(sumFilter.zero || sumFilter.from !== null || sumFilter.to !== null); }
  function sumFilterMatch(d) {
    if (sumFilter.zero) return d.s === 0;
    if (sumFilter.from !== null && d.s < sumFilter.from) return false;
    if (sumFilter.to !== null && d.s > sumFilter.to) return false;
    return true;
  }
  /* поиск по столбцу прямо в таблице (экран 11): запросы в пустой строке фильтров под шапкой.
     colSearchQ — { ключ столбца: строка запроса }; запросы столбцов и остальные фильтры — по И. */
  var colSearchQ = {};
  function colSearchActive() {
    for (var k in colSearchQ) {
      if (Object.prototype.hasOwnProperty.call(colSearchQ, k) && normSearch(colSearchQ[k] || '').trim()) return true;
    }
    return false;
  }
  /* режим экрана 11: вместо меню под иконкой фильтра — строка поиска по столбцам в самой таблице */
  function frowMode() { return screenState === 'rowfilter'; }
  /* поиск по столбцу есть не в каждом: «ЭДО» — иконка статуса, искать по ней нечего */
  var UNSERCH = { edo: true };
  function colSearchable(key) { return !UNSERCH[key]; }
  /* видимый текст ячейки столбца — по нему идёт поиск в строке таблицы (как в iikoOffice) */
  function colSearchText(d, key) {
    if (key === 'type') return (d.t || '') + ' ' + (STATUS_LABEL[d.st] || '');
    if (key === 'num') return d.n || '';
    if (key === 'date') return d.d || '';
    if (key === 'sup') return d.sup || '';
    if (key === 'rec') return d.rec || '';
    if (key === 'conc') return d.conc || '';
    if (key === 'edo') return d.edo ? 'ЭДО' : '';
    if (MONEY_KEYS[key]) {
      var raw = key === 'sum' ? d.s : numVal(d, key);
      return (cellValue(d, key) || '') + ' ' + (raw == null ? '' : String(raw));
    }
    return cellValue(d, key) || '';
  }
  function colSearchMatch(d) {
    for (var k in colSearchQ) {
      if (!Object.prototype.hasOwnProperty.call(colSearchQ, k)) continue;
      var q = normSearch(colSearchQ[k] || '').trim();
      if (!q) continue;
      var text = normSearch(colSearchText(d, k));
      if (MONEY_KEYS[k]) {
        if (text.indexOf(q) === -1 && text.replace(/\s+/g, '').indexOf(q.replace(/\s+/g, '')) === -1) return false;
      } else if (text.indexOf(q) === -1) return false;
    }
    return true;
  }
  var quick = {};
  var quickPop = null;
  var quickKind = null;
  var panelFields = {};
  var panelPop = null;
  var panelPopKind = null;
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
  var noRights = false;
  var screenState = 'default';
  /* меню фильтра, открытое самим состоянием (colfilter → «Поставщик», sumfilter → «Сумма»):
     после resize/перестройки раскладки ревью состояние возвращает его на место */
  var stateAutoMenu = null;
  var willPost = [];
  var cannot = [];
  /* выбранные чекбоксами документы: { номер: true } — только черновики текущего видимого списка */
  var selectedIds = {};
  var activeTab = 'active';

  var $ = function (s) { return document.querySelector(s); };

  function cloneData() {
    docs = ORIGINAL.map(function (d, i) {
      var c = {};
      for (var k in d) { if (Object.prototype.hasOwnProperty.call(d, k)) c[k] = d[k]; }
      c._uid = i;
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
  function docsWord(n) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return 'документ';
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return 'документа';
    return 'документов';
  }
  function totalText(n, total) {
    return n + ' док. · ' + fmt(total);
  }
  function unique(list) {
    var out = [];
    list.forEach(function (v) { if (out.indexOf(v) === -1) out.push(v); });
    return out;
  }

  /* ── фильтры ───────────────────────────────────────────────────────────── */
  function normSearch(v) { return String(v == null ? '' : v).toLowerCase().replace(/ё/g, 'е'); }
  /* поиск по всем полям строки (PB-8596, PB-8576): тип, номер, дата, поставщик,
     получатель/склад, со склада/на склад, счета, концепция, статус, ЭДО, сумма (включая 0)
     и позиции состава. Слова запроса объединяются по И: каждое должно найтись в одном из полей. */
  function searchTokens() {
    var q = normSearch(searchQuery).replace(/₽/g, ' ').replace(/[\u00a0\u202f]/g, ' ');
    var prev;
    do { prev = q; q = q.replace(/(\d)\s+(?=\d{3}(?:\D|$))/g, '$1'); } while (q !== prev);
    return q.trim().split(/\s+/).filter(function (t) { return !!t; });
  }
  function numEq(a, b) { return Math.abs(a - b) < 0.005; }
  function sumMatch(d, token) {
    if (typeof d.s !== 'number') return false;
    var q = token.replace(',', '.');
    var val = Number(q);
    if (!isFinite(val)) return false;
    if (numEq(d.s, val)) return true;
    if (val === 0) return false;
    var digits = token.replace(/[.,]/g, '');
    if (digits.length < 2) return false;
    var rawDot = String(d.s), rawComma = rawDot.replace('.', ',');
    var fixedDot = d.s.toFixed(2), fixedComma = fixedDot.replace('.', ',');
    var qComma = q.replace('.', ',');
    return rawDot.indexOf(q) !== -1 || rawComma.indexOf(qComma) !== -1 ||
      fixedDot.indexOf(q) !== -1 || fixedComma.indexOf(qComma) !== -1;
  }
  function searchTokenMatch(d, token) {
    var numeric = /^\d+(?:[.,]\d+)?$/.test(token);
    if (numeric) {
      var digits = token.replace(/[.,]/g, '');
      if (digits.length === 1) return sumMatch(d, token) || String(d.n) === token;
      if (sumMatch(d, token)) return true;
      if (String(d.n).indexOf(token) !== -1) return true;
      if (digits.length >= 4 && normSearch(d.d).indexOf(token.replace(',', '.')) !== -1) return true;
      return false;
    }
    var fields = [d.t, d.n, d.d, d.sup, d.rec, d.from, d.to, d.account, d.rev, d.conc, STATUS_LABEL[d.st] || d.st];
    if (d.edo) fields.push('ЭДО');
    if (d.items && d.items.length) fields = fields.concat(d.items);
    for (var i = 0; i < fields.length; i++) {
      if (normSearch(fields[i]).indexOf(token) !== -1) return true;
    }
    return false;
  }
  function searchMatch(d) {
    var toks = searchTokens();
    if (!toks.length) return true;
    for (var i = 0; i < toks.length; i++) {
      if (!searchTokenMatch(d, toks[i])) return false;
    }
    return true;
  }
  function matchesBase(d) {
    function ok(list, v) { return !list.length || list.indexOf(v) !== -1; }
    return ok(filter.status, d.st) && ok(filter.type, d.t) && ok(filter.sup, d.sup) &&
      ok(filter.rec, d.rec) && ok(filter.conc, d.conc) && searchMatch(d) && sumFilterMatch(d) && colSearchMatch(d);
  }
  function matches(d) {
    return matchesBase(d) && (activeTab === 'deleted' ? !!d.deleted : !d.deleted);
  }
  function visible() { return docs.filter(matches); }
  function countVisibleFor(deleted) {
    return docs.filter(function (d) { return (!!d.deleted) === deleted && matchesBase(d); }).length;
  }
  /* черновик, у которого чекбокс выбора активен: черновики под фильтром, участвующие в массовом проведении.
     Инвентаризации и документы, заблокированные в ЭДО, в набор не входят; у проведённых чекбокс неактивен;
     удалённые документы массово не проводятся */
  function checkable(d) { return !d.deleted && d.st === 'draft' && !d.inv && !d.edo; }
  /* причина, по которой чекбокс строки неактивен (везде, кроме экрана 2) */
  function checkDisabledReason(d) {
    if (d.deleted) return 'Удалённый документ массово не проводится';
    if (d.inv) return 'Инвентаризация массово не проводится';
    if (d.edo) return 'Заблокирован в ЭДО';
    if (d.st === 'posted') return 'Документ уже проведён';
    return '';
  }
  function drafts() { return visible().filter(checkable); }
  /* выбранные чекбоксами документы (только черновики текущего видимого списка) */
  function selectedDocs() {
    return visible().filter(function (d) { return checkable(d) && !!selectedIds[d.n]; });
  }
  function selectedCount() { return selectedDocs().length; }
  /* выбор — только ручной: фильтр, поиск и смена экрана строки лишь отбирают, чекбоксы сами ничего не
     отмечают. Смена отбора, поиск, переключение экрана и конец прогона сбрасывают отметки */
  function clearSelection() { selectedIds = {}; }
  /* отметить все доступные черновики видимого списка — действие чекбокса в шапке */
  function selectAllDrafts() {
    visible().forEach(function (d) { if (checkable(d)) selectedIds[d.n] = true; });
  }
  /* выбранные черновики, которые реально уйдут в проведение: с правом и без блокирующих ошибок проверки */
  function selectedPostable() {
    return selectedDocs().filter(function (d) { return !d.noright && !d.block; }).sort(byOrder);
  }
  /* выбранные черновики, которые не будут проведены до запуска: нет права, блокирующая проверка */
  function selectedBlocked() {
    return selectedDocs().filter(function (d) { return d.noright || d.block; });
  }
  function counter() { return selectedCount(); }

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
    if (d.block) return d.block;
    return 'нет права на проведение';
  }
  /* предупреждение об отклонении цены от прайс-листа (не блокирует проведение) */
  function priceWarnText(d) {
    var w = d && d.priceWarn;
    if (!w) return '';
    var pct = w.list ? Math.round((w.doc - w.list) / w.list * 100) : 0;
    return 'Отклонение цены от прайс-листа: «' + w.item + '» — ' + fmt(w.doc) + ' против ' + fmt(w.list) +
      ' по прайс-листу (' + (pct > 0 ? '+' : '') + pct + ' %, допуск ' + w.tol + ' %)';
  }
  function priceWarnDocs(list) { return (list || []).filter(function (d) { return !!d.priceWarn; }); }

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

  /* ── столбцы таблицы: сортировка, ширина, порядок, видимость (паттерны гайда Table) ──
     Общий список — 8 колонок (Номер первая, ЭДО последняя). При выборе в фильтре «Тип документа»
     одного типа набор колонок — как в админ-панели/демо iikoWeb для этого типа (см. TYPE_KEYS). */
  var COL_DEFS = {
    num: { title: 'Номер', cls: 'c-num', w: 96 },
    type: { title: 'Тип документа', cls: 'c-type', w: 180, adaptive: true },
    created: { title: 'Тип создания', cls: 'c-created', w: 140 },
    date: { title: 'Дата', cls: 'c-date', w: 140 },
    sup: { title: 'Поставщик', cls: 'c-sup', w: 152, adaptive: true },
    rec: { title: 'Получатель', cls: 'c-rec', w: 154, adaptive: true },
    from: { title: 'Со склада', cls: 'c-from', w: 150, adaptive: true },
    to: { title: 'На склад', cls: 'c-to', w: 150, adaptive: true },
    account: { title: 'Расходный счет', cls: 'c-account', w: 170, adaptive: true },
    revenue: { title: 'Счет выручки', cls: 'c-revenue', w: 160, adaptive: true },
    sum: { title: 'Сумма', cls: 'c-sum', w: 128, money: true },
    sumVat: { title: 'Сумма с НДС', cls: 'c-sum', w: 140, money: true },
    discount: { title: 'Сумма скидок', cls: 'c-sum', w: 144, money: true },
    vat: { title: 'Сумма НДС', cls: 'c-sum', w: 128, money: true },
    noVat: { title: 'Сумма без НДС', cls: 'c-sum', w: 180, money: true },
    cost: { title: 'Себестоимость, сумма', cls: 'c-sum', w: 240, money: true },
    surplus: { title: 'Сумма излишков', cls: 'c-sum', w: 190, money: true },
    shortage: { title: 'Сумма недостач', cls: 'c-sum', w: 172, money: true },
    diff: { title: 'Разница', cls: 'c-sum', w: 104, money: true },
    conc: { title: 'Концепция', cls: 'c-conc', w: 150 },
    edo: { title: 'ЭДО', cls: 'c-edo', w: 62, sortable: false },
    cash: { title: 'Номер кассы', cls: 'c-cash', w: 150 },
    session: { title: 'Номер смены', cls: 'c-session', w: 162 }
  };
  /* «Номер» и «Тип документа» в настройках столбцов не редактируются: видны всегда (чекбокс
     отмечен и неактивен), без иконки перемещения; dragged-колонки нельзя ставить выше них */
  var LOCKED_COLS = { num: true, type: true };
  var GENERAL_KEYS = ['num', 'type', 'date', 'sup', 'rec', 'sum', 'conc', 'edo'];
  var TYPE_KEYS = {
    'Приходная накладная': ['num', 'type', 'created', 'date', 'sup', 'to', 'sumVat', 'vat', 'noVat', 'conc', 'edo'],
    'Расходная накладная': ['num', 'type', 'created', 'date', 'from', 'rec', 'sumVat', 'vat', 'noVat', 'conc'],
    'Возврат поставщику': ['num', 'type', 'date', 'from', 'rec', 'sum', 'conc'],
    'Возврат от покупателя': ['num', 'type', 'date', 'sup', 'to', 'sum', 'conc'],
    'Внутреннее перемещение': ['num', 'type', 'date', 'from', 'to', 'sum', 'conc'],
    'Акт списания': ['num', 'type', 'created', 'date', 'from', 'account', 'sum', 'conc'],
    'Акт приема услуг': ['num', 'type', 'created', 'date', 'sup', 'account', 'sumVat', 'vat', 'noVat', 'conc', 'edo'],
    'Акт оказания услуг': ['num', 'type', 'created', 'date', 'rec', 'revenue', 'sumVat', 'vat', 'noVat', 'conc'],
    'Акт приготовления': ['num', 'type', 'created', 'date', 'from', 'to', 'sum', 'conc'],
    'Акт реализации': ['num', 'type', 'created', 'date', 'from', 'revenue', 'sumVat', 'discount', 'vat', 'noVat', 'cost', 'conc', 'cash', 'session'],
    'Акт переработки': ['num', 'type', 'date', 'from', 'to', 'sum', 'conc'],
    'Акт разбора': ['num', 'type', 'date', 'from', 'to', 'sum', 'conc'],
    'Инвентаризация': ['num', 'type', 'date', 'from', 'to', 'surplus', 'shortage', 'diff', 'conc']
  };
  var TOTALS_BY_TYPE = {
    general: ['sum'],
    'Приходная накладная': ['sumVat', 'vat', 'noVat'],
    'Расходная накладная': ['sumVat', 'vat', 'noVat'],
    'Возврат поставщику': ['sum'],
    'Возврат от покупателя': ['sum'],
    'Внутреннее перемещение': ['sum'],
    'Акт списания': ['sum'],
    'Акт приема услуг': ['sumVat', 'vat', 'noVat'],
    'Акт оказания услуг': ['sumVat', 'vat', 'noVat'],
    'Акт приготовления': ['sum'],
    'Акт реализации': ['sumVat', 'discount', 'vat', 'noVat', 'cost'],
    'Акт переработки': ['sum'],
    'Акт разбора': ['sum'],
    'Инвентаризация': ['surplus', 'shortage', 'diff']
  };
  var MONEY_KEYS = { sum: 1, sumVat: 1, vat: 1, noVat: 1, discount: 1, cost: 1, surplus: 1, shortage: 1, diff: 1, cash: 1, session: 1 };
  var ADAPTIVE_COLS = { type: true, sup: true, rec: true, from: true, to: true, account: true, revenue: true };
  var templateCols = {};
  var currentTemplate = null;
  var cols = [];
  var sortState = { key: 'date', dir: 'desc' };
  function activeTemplateKey() {
    return (filter && filter.type && filter.type.length === 1 && TYPE_KEYS[filter.type[0]]) ? filter.type[0] : 'general';
  }
  function templateKeys(key) { return key === 'general' ? GENERAL_KEYS : TYPE_KEYS[key]; }
  function makeCols(keys) {
    return keys.map(function (k) {
      var d = COL_DEFS[k];
      return { key: k, title: d.title, cls: d.cls, w: d.w, visible: true, sortable: d.sortable !== false, money: !!d.money };
    });
  }
  function ensureTemplate() {
    var key = activeTemplateKey();
    if (key === currentTemplate && cols.length) return;
    currentTemplate = key;
    if (!templateCols[key]) templateCols[key] = makeCols(templateKeys(key));
    cols = templateCols[key];
    if (sortState && !colByKey(sortState.key)) sortState = { key: 'date', dir: 'desc' };
  }
  var resizeState = null;
  var searchUi = null;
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
  function numVal(d, key) {
    if (key === 'sum' || key === 'sumVat') return d.s || 0;
    if (key === 'vat') return d.vat || 0;
    if (key === 'noVat') return d.noVat || 0;
    if (key === 'discount') return d.discount || 0;
    if (key === 'cost') return d.cost || 0;
    if (key === 'surplus') return d.surplus || 0;
    if (key === 'shortage') return d.shortage || 0;
    if (key === 'diff') return (d.surplus || 0) - (d.shortage || 0);
    if (key === 'cash') return d.cash || 0;
    if (key === 'session') return d.session || 0;
    return 0;
  }
  function sortValue(d, key) {
    if (key === 'type') return d.t;
    if (key === 'created') return d.auto || 'Р';
    if (key === 'num') return d.n;
    if (key === 'sup') return d.sup;
    if (key === 'rec') return d.rec;
    if (key === 'from') return d.from || '';
    if (key === 'to') return d.to || '';
    if (key === 'account') return d.account || '';
    if (key === 'revenue') return d.rev || '';
    if (key === 'conc') return d.conc;
    if (key === 'date') return dateFullKey(d.d);
    if (key === 'edo') return d.edo ? '1' : '';
    if (MONEY_KEYS[key]) return numVal(d, key);
    return '';
  }
  function cmpValues(a, b, key) {
    if (MONEY_KEYS[key]) return a - b;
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
    if (!col || !col.visible || col.sortable === false) return;
    if (!sortState || sortState.key !== key) sortState = { key: key, dir: 'asc' };
    else if (sortState.dir === 'asc') sortState = { key: key, dir: 'desc' };
    else sortState = null;
    render();
  }

  function moneyText(v) {
    if (v === null || v === undefined || v === '' || isNaN(v)) return '—';
    return fmt(Number(v));
  }
  function cellValue(d, key) {
    if (key === 'num') return d.n;
    if (key === 'created') return d.auto || 'Р';
    if (key === 'sup') return d.sup;
    if (key === 'rec') return d.rec;
    if (key === 'from') return d.from || '—';
    if (key === 'to') return d.to || '—';
    if (key === 'account') return d.account || '—';
    if (key === 'revenue') return d.rev || '—';
    if (key === 'conc') return d.conc;
    if (key === 'date') return d.d;
    if (key === 'sum') return d.s ? fmt(d.s) : '—';
    if (key === 'sumVat') return moneyText(d.s);
    if (key === 'vat') return moneyText(d.vat);
    if (key === 'noVat') return moneyText(d.noVat);
    if (key === 'discount') return moneyText(d.discount);
    if (key === 'cost') return moneyText(d.cost);
    if (key === 'surplus') return moneyText(d.surplus);
    if (key === 'shortage') return moneyText(d.shortage);
    if (key === 'diff') return (d.surplus == null && d.shortage == null) ? '—' : moneyText((d.surplus || 0) - (d.shortage || 0));
    if (key === 'cash') return d.cash ? String(d.cash) : '—';
    if (key === 'session') return d.session ? String(d.session) : '—';
    if (key === 'edo') return d.edo ? 'ЭДО' : '';
    return '';
  }
  function colWidthStyle(node, col, grow) {
    if (ADAPTIVE_COLS[col.key]) {
      node.style.flex = '1 1 ' + col.w + 'px';
      node.style.width = col.w + 'px';
      node.style.minWidth = col.w + 'px';
      return;
    }
    node.style.flex = (grow ? '1 1 ' : '0 0 ') + col.w + 'px';
    node.style.width = col.w + 'px';
    node.style.minWidth = col.w + 'px';
  }
  /* свободную ширину таблицы делят только адаптивные колонки; если их нет — последняя обычная (не ЭДО) */
  function growKeyFor(vis) {
    var hasAdaptive = vis.some(function (c) { return !!ADAPTIVE_COLS[c.key]; });
    if (hasAdaptive) return null;
    for (var i = vis.length - 1; i >= 0; i--) {
      if (vis[i].key !== 'edo') return vis[i].key;
    }
    return null;
  }
  function applyColWidths() {
    var vis = visibleCols();
    var growKey = growKeyFor(vis);
    vis.forEach(function (col) {
      var grow = col.key === growKey;
      var nodes = document.querySelectorAll('#thead [data-col="' + col.key + '"], #tfRow [data-col="' + col.key + '"], #tbody [data-col="' + col.key + '"]');
      Array.prototype.forEach.call(nodes, function (n) { colWidthStyle(n, col, grow); });
    });
  }

  /* ── выбор документов чекбоксами (гайд Table_DS, «Массовые действия над строками») ──
     Колонка выбора — первая, 44 px, служебная: её нет в «Столбцах», она не сортируется и не меняет ширину.
     На 2-м экране чекбокс показывается только у черновиков, которые можно провести (checkable): у проведённых,
     инвентаризаций и документов ЭДО ячейка колонки остаётся пустой, место сохраняется. На остальных экранах —
     как раньше: неактивный чекбокс с причиной. */
  /* чекбокс в шапке: отмечает все черновики списка; при частичном выборе — «минус» (indeterminate) */
  function checkAllCell() {
    var cell = el('div', 'ds-table-header-cell c-check');
    var dr = drafts();
    var sel = selectedCount();
    var all = dr.length > 0 && sel === dr.length;
    var locked = runActive;
    var lab = el('label', 'ds-checkbox' + ((!dr.length || locked) ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.id = 'checkAll';
    inp.disabled = !dr.length || locked;
    inp.checked = all;
    inp.indeterminate = sel > 0 && sel < dr.length;
    inp.setAttribute('aria-label', 'Отметить все черновики в списке');
    var allTip = locked ? 'Идёт проведение документов' : (!dr.length ? 'Нет черновиков для проведения'
      : (all ? 'Снять отметку со всех черновиков в списке' : 'Отметить все черновики в списке'));
    if (!dr.length || locked) lab.setAttribute('data-hint', allTip); else lab.setAttribute('title', allTip);
    inp.setAttribute('title', allTip);
    inp.addEventListener('change', function () {
      if (runActive) { inp.checked = all; inp.indeterminate = sel > 0 && sel < dr.length; return; }
      var on = inp.checked;
      drafts().forEach(function (d) { if (on) selectedIds[d.n] = true; else delete selectedIds[d.n]; });
      render();
      var again = document.getElementById('checkAll');
      if (again && !again.disabled) again.focus({ preventScroll: true });
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    cell.appendChild(lab);
    return cell;
  }
  /* точечное обновление строки во время прогона: статус и чекбокс меняются без полной перерисовки таблицы;
     если проведённый документ больше не подходит под фильтр/поиск — строка уходит из списка */
  function updateRowPosted(d) {
    var row = document.querySelector('#tbody .ds-table-content-row[data-uid="' + d._uid + '"]');
    if (!row) return;
    if (!matches(d)) { row.parentNode.removeChild(row); return; }
    row.classList.remove('ds-table-content-row--selected');
    var ck = row.querySelector('.c-check');
    if (ck) { ck.innerHTML = ''; ck.appendChild(checkCell(d, checkable(d), false)); }
    var ty = row.querySelector('.c-type');
    if (ty) { ty.innerHTML = ''; ty.appendChild(statusNode(d)); }
  }
  function checkCell(d, can, isSel) {
    var td = el('div', 'ds-table-content-cell c-check');
    if (isScreen2() && !can) return td;
    var locked = runActive;
    var lab = el('label', 'ds-checkbox' + ((!can || locked) ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.setAttribute('data-check-id', d.n);
    inp.setAttribute('aria-label', 'Выбрать документ № ' + d.n);
    inp.disabled = !can || locked;
    inp.checked = isSel;
    var tip = locked ? 'Идёт проведение документов'
      : (can ? (isSel ? 'Снять отметку' : 'Отметить для проведения') : checkDisabledReason(d));
    /* у недоступного чекбокса причина — в DS Hint (тёмная подсказка при наведении), а не в системном title */
    if (!can || locked) lab.setAttribute('data-hint', tip); else lab.setAttribute('title', tip);
    inp.setAttribute('title', tip);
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

  function buildHeader() {
    var head = $('#thead');
    if (!head) return;
    head.innerHTML = '';
    head.appendChild(checkAllCell());
    var vis = visibleCols();
    var growKey = growKeyFor(vis);
    vis.forEach(function (col, idx) {
      var grow = col.key === growKey;
      var sortable = col.sortable !== false;
      var thCell = el('div', 'ds-table-header-cell ' + (sortable ? 'th-sort ' : '') + col.cls);
      thCell.setAttribute('data-col', col.key);
      if (sortable) {
        thCell.setAttribute('role', 'button');
        thCell.setAttribute('tabindex', '0');
        thCell.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
      }
      var active = sortable && sortState && sortState.key === col.key;
      if (active) thCell.setAttribute('aria-sort', sortState.dir === 'asc' ? 'ascending' : 'descending');
      colWidthStyle(thCell, col, grow);

      var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
      var right = el('span', 'ds-text-ui__element-right');
      var icons = [];
      if (sortable) {
        var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (active ? ' is-on' : ''));
        var glyph = el('span', 'material-icons', active && sortState.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
        glyph.setAttribute('aria-hidden', 'true');
        ico.appendChild(glyph);
        icons.push(ico);
      }
      if (colVariant() && !frowMode() && (CF_COLS[col.key] || col.key === 'sum')) {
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
        icons.push(fico);
      }
      /* две и более иконки рядом — групповой набор Icon group ДС (один ряд, один размер, зазор 8) */
      if (icons.length > 1) {
        var igroup = el('span', 'ds-icon-group');
        icons.forEach(function (ic) {
          var slot = el('span', 'ds-icon-group__icon');
          slot.appendChild(ic);
          igroup.appendChild(slot);
        });
        right.appendChild(igroup);
      } else if (icons.length === 1) {
        right.appendChild(icons[0]);
      }
      ui.appendChild(content);
      ui.appendChild(right);
      ec.appendChild(ui);
      thCell.appendChild(ec);

      var rz = el('span', 'th-resizer');
      rz.setAttribute('data-resize', col.key);
      rz.setAttribute('title', 'Изменить ширину столбца');
      thCell.appendChild(rz);
      head.appendChild(thCell);
    });

    var act = el('div', 'ds-table-header-cell c-actions');
    act.style.flex = '0 0 52px';
    act.style.width = '52px';
    /* как в демо Table_DS: шестерёнка — слот иконки 20 px (не кнопка 28), иначе ячейка шапки 44 вместо 36 */
    var btn = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state mp-colsettings');
    btn.id = 'btnColSettings';
    btn.setAttribute('role', 'button');
    btn.setAttribute('tabindex', '0');
    btn.setAttribute('aria-label', 'Настройки столбцов');
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('title', 'Настройки столбцов');
    var bm = el('span', 'material-icons', 'settings');
    bm.setAttribute('aria-hidden', 'true');
    btn.appendChild(bm);
    act.appendChild(btn);
    head.appendChild(act);
  }

  /* ── таблица ───────────────────────────────────────────────────────────── */
  function statusNode(d) {
    var wrap = el('div', 'ds-text-ui');
    var content = el('div', 'ds-text-ui__content');
    content.appendChild(el('span', 'ds-text-ui__list-item', d.t));
    var st = d.st === 'posted' ? 'Проведён' : 'Черновик';
    var badge = el('span', 'ds-status ds-status--text ' + (d.st === 'posted' ? 'ds-status--positive' : (d.inv ? 'ds-status--neutral' : 'ds-status--warning')));
    if (d.inv && d.st !== 'posted') badge.setAttribute('title', 'Массово не проводится');
    else if (d.block) badge.setAttribute('title', d.block);
    else if (d.priceWarn) badge.setAttribute('title', priceWarnText(d));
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

  /* ── экран 11: второй ряд двойной шапки таблицы — строка поиска по столбцам ──────────────────
     Ряд — ds-table-header-row (как первый ряд шапки), ячейки — ds-table-header-cell: фон и
     разделители ДС, между рядами — линия 1 px. Ячейки совпадают со столбцами (те же ширины),
     в покое — пустые; клик по ячейке ставит курсор в поле, ввод фильтрует строки по видимому
     тексту этого столбца. buildFilterRow() вызывается полной перерисовкой render(); ввод в поле
     идёт через render(true), чтобы не пересоздавать саму строку и не терять фокус и каретку. */
  function buildFilterRow() {
    var row = document.getElementById('tfRow');
    if (!row) return;
    var show = frowMode();
    row.hidden = !show;
    row.innerHTML = '';
    var tbl = document.getElementById('tbl');
    if (tbl) tbl.classList.toggle('is-frow', show);
    if (!show) return;
    var thead = document.getElementById('thead');
    if (thead) row.style.top = Math.round(thead.getBoundingClientRect().height) + 'px';
    var vis = visibleCols();
    var growKey = growKeyFor(vis);
    /* первая ячейка — иконка поиска: признак строки поиска по столбцам */
    var chk = el('div', 'ds-table-header-cell c-check');
    var sico = el('span', 'ds-icon-size ds-icon-size--5x mp-frow__ico');
    sico.setAttribute('aria-hidden', 'true');
    sico.appendChild(el('span', 'material-icons', 'search'));
    chk.appendChild(sico);
    row.appendChild(chk);
    vis.forEach(function (col) {
      var grow = col.key === growKey;
      var searchable = colSearchable(col.key);
      var cell = el('div', 'ds-table-header-cell mp-frow__cell ' + col.cls +
        (searchable ? ' mp-frow__cell--input' : ' mp-frow__cell--empty'));
      cell.setAttribute('data-col', col.key);
      colWidthStyle(cell, col, grow);
      row.appendChild(cell);
      if (!searchable) return;
      var wrap = el('div', 'ds-element-form-field__input-cell');
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'mp-frow__input';
      inp.setAttribute('data-frow', col.key);
      inp.setAttribute('aria-label', 'Поиск по столбцу «' + col.title + '»');
      inp.setAttribute('autocomplete', 'off');
      inp.value = colSearchQ[col.key] || '';
      inp.disabled = !!runActive;
      var clear = el('span', 'mp-frow__clear');
      clear.setAttribute('role', 'button');
      clear.setAttribute('tabindex', '0');
      clear.setAttribute('aria-label', 'Очистить поиск по столбцу «' + col.title + '»');
      var cico = el('span', 'ds-icon-size ds-icon-size--4x');
      var cglyph = el('span', 'material-icons', 'close');
      cglyph.setAttribute('aria-hidden', 'true');
      cico.appendChild(cglyph);
      clear.appendChild(cico);
      clear.hidden = !inp.value;
      wrap.appendChild(inp);
      wrap.appendChild(clear);
      cell.appendChild(wrap);

      function applyLive() {
        if (runActive) return;
        if (inp.value.trim()) colSearchQ[col.key] = inp.value; else delete colSearchQ[col.key];
        clear.hidden = !inp.value;
        clearSelection();
        render(true);
      }
      function clearOne() {
        if (runActive) return;
        inp.value = '';
        delete colSearchQ[col.key];
        clear.hidden = true;
        clearSelection();
        render(true);
        inp.focus({ preventScroll: true });
      }
      inp.addEventListener('input', applyLive);
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (inp.value) clearOne(); else inp.blur();
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          inp.blur();
        }
      });
      clear.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        clearOne();
      });
      clear.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          clearOne();
        }
      });
      /* клик по пустому месту ячейки (паддинг) тоже ставит курсор в поле этого столбца */
      cell.addEventListener('click', function (e) {
        if (e.target === inp || (e.target.closest && e.target.closest('.mp-frow__clear'))) return;
        inp.focus({ preventScroll: true });
      });
    });
    var act = el('div', 'ds-table-header-cell c-actions');
    act.style.flex = '0 0 52px';
    act.style.width = '52px';
    row.appendChild(act);
  }
  function render(skipChrome) {
    hideCheckHint();
    ensureTemplate();
    var tb = $('#tbody');
    tb.innerHTML = '';
    if (!skipChrome) {
      buildHeader();
      buildFilterRow();
    }
    var rows = sortedRows();
    var vis = visibleCols();
    var growKey = growKeyFor(vis);

    rows.forEach(function (d, i) {
      var can = checkable(d);
      var isSel = can && !!selectedIds[d.n];
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') +
        (isSel ? ' ds-table-content-row--selected' : ''));
      row.setAttribute('data-uid', d._uid);
      row.appendChild(checkCell(d, can, isSel));
      vis.forEach(function (col, idx) {
        var grow = col.key === growKey;
        var td;
        if (col.key === 'type') {
          td = el('div', 'ds-table-content-cell ' + col.cls);
          td.appendChild(statusNode(d));
        } else if (col.key === 'edo') {
          td = el('div', 'ds-table-content-cell ' + col.cls);
          var ebox = el('div', 'ds-table-content-cell__element');
          if (d.edo) {
            var eico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state mp-edo-ico');
            eico.setAttribute('title', 'Заблокирован в ЭДО');
            eico.setAttribute('role', 'img');
            eico.setAttribute('aria-label', 'Заблокирован в ЭДО');
            var eglyph = el('span', 'material-icons', 'stylus_note');
            eglyph.setAttribute('aria-hidden', 'true');
            eico.appendChild(eglyph);
            ebox.appendChild(eico);
          }
          td.appendChild(ebox);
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
      /* тексты пустого состояния — как в базе documents.html: различают поиск, фильтры и вкладку «Удалённые» */
      var hasQ = !!normSearch(searchQuery).trim();
      var hasF = anyFilterActive() || colSearchActive();
      var emptyText;
      if (activeTab === 'deleted') {
        emptyText = (hasQ || hasF)
          ? (hasQ && hasF ? 'Удалённых документов по запросу и фильтрам не найдено'
            : (hasQ ? 'Удалённых документов по запросу не найдено' : 'Удалённых документов по выбранным фильтрам не найдено'))
          : 'Удалённых документов нет';
      } else {
        emptyText = hasQ && hasF ? 'Документов по запросу и выбранным фильтрам не найдено'
          : (hasQ ? 'По запросу ничего не найдено'
            : (hasF ? 'Документов по выбранным фильтрам не найдено' : 'Документов не найдено'));
      }
      c.appendChild(el('span', 'ds-text-body-s-14-normal-regular', emptyText));
      empty.appendChild(c);
      tb.appendChild(empty);
    }

    updateCounters(rows);
    updateQuickFields();
    updatePanelFields();
    updateFilterDot();
    updatePageChips();
    syncTableSticky();
    syncTableHeader();
    updateScreenNote();
  }

  /* 17.12.2026: шапка страницы (H1 + табы) сворачивается при прокрутке таблицы вниз и возвращается при прокрутке
     вверх или у начала списка (body.mp-tbl-scrolled → CSS .page > .hc / .ds-tabs схлопываются, таблица растёт).
     Порог 32 px с гистерезисом: микро-движения и смена направления на пару пикселей не переключают шапку;
     при свёрнутой шапке якорь ползёт за максимумом вниз, при развёрнутой — за минимумом вверх */
  var TBL_HDR_SHIFT = 32, tblHdrAnchor = 0, tblHdrLock = 0;
  function syncTableHeader() {
    var tbl = document.getElementById('tbl');
    if (!tbl) return;
    var now = Date.now(), y = Math.max(0, tbl.scrollTop);
    var on = document.body.classList.contains('mp-tbl-scrolled');
    if (now < tblHdrLock) { tblHdrAnchor = y; return; }   /* анимация меняет высоту таблицы — подрезанный scrollTop не прокрутка */
    var next = on;
    if (y <= 8) { next = false; tblHdrAnchor = y; }
    else if (!on) {
      if (y < tblHdrAnchor) tblHdrAnchor = y;
      else if (y - tblHdrAnchor >= TBL_HDR_SHIFT) next = true;
    } else {
      if (y > tblHdrAnchor) tblHdrAnchor = y;
      else if (tblHdrAnchor - y >= TBL_HDR_SHIFT) next = false;
    }
    if (next !== on) {
      document.body.classList.toggle('mp-tbl-scrolled', next);
      tblHdrAnchor = y;
      tblHdrLock = now + 320;
    }
  }

  /* закреплённая справа колонка действий на всех экранах — как в «Документах»: «⋮» видна сразу у всех строк,
     разделитель на границе виден, пока справа есть прокрутка (Table_DS) */
  function syncTableSticky() {
    var tbl = document.getElementById('tbl');
    if (!tbl) return;
    tbl.classList.toggle('is-sticky-actions', true);
    var rest = tbl.scrollWidth - tbl.clientWidth - Math.max(0, Math.round(tbl.scrollLeft));
    tbl.classList.toggle('is-xr', rest > 1);
  }

  function anyFilterActive() {
    return KINDS.some(function (k) { return filter[k].length > 0; }) || sumFilterActive();
  }
  function kindLabel(kind) {
    var label = kind === 'conc' ? 'Концепция' : kind;
    PANEL_FILTERS.forEach(function (q) { if (q.kind === kind) label = q.label; });
    return label;
  }
  /* чип применённого фильтра — компонент Chips ДС (самый маленький размер S, Filled):
     подпись — «название фильтра: количество выбранных значений», крестик снимает фильтр */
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
      if (e) { e.stopPropagation(); if (e.type === 'keydown') e.preventDefault(); }
      if (runActive) return;
      onClear();
    }
    close.addEventListener('click', act);
    close.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') act(e);
    });
    return chip;
  }
  /* подпись чипса фильтра суммы: «Сумма: Нулевая» / «Сумма: от 5 000» / «Сумма: до 240» / «Сумма: 500–1 000» */
  function sumChipLabel() {
    if (sumFilter.zero) return 'Сумма: Нулевая';
    var from = String(sumFilter.fromRaw || (sumFilter.from !== null ? sumFilter.from : '')).trim();
    var to = String(sumFilter.toRaw || (sumFilter.to !== null ? sumFilter.to : '')).trim();
    if (from && to) return 'Сумма: ' + from + '–' + to;
    if (from) return 'Сумма: от ' + from;
    if (to) return 'Сумма: до ' + to;
    return 'Сумма';
  }
  /* применённые фильтры под табами: по чипсу на каждый активный фильтр (как в главном файле
     documents.html) — в том числе в раскладке «фильтры в шапке таблицы» (все экраны прототипа поиска);
     в режиме выделения полоса показывает «Выбрано: N» вместо чипсов */
  function updatePageChips() {
    var host = document.getElementById('activeFilterChips');
    if (!host) return;
    host.innerHTML = '';
    var any = false;
    KINDS.forEach(function (kind) {
      if (!filter[kind] || !filter[kind].length) return;
      var label = kindLabel(kind);
      var chipLabel = label + ': ' + filter[kind].length;
      var chip = filterChip(chipLabel, 'Снять фильтр «' + label + '»', function () {
        var idx = Array.prototype.indexOf.call(host.children, chip);
        filter[kind] = [];
        clearSelection();
        render();
        var closers = host.querySelectorAll('.ds-chips__close');
        if (closers.length) closers[Math.min(idx, closers.length - 1)].focus();
      });
      host.appendChild(chip);
      any = true;
    });
    if (sumFilterActive()) {
      var sumChip = filterChip(sumChipLabel(), 'Снять фильтр «Сумма»', function () {
        var idx = Array.prototype.indexOf.call(host.children, sumChip);
        resetSumFilter();
        clearSelection();
        render();
        var closers = host.querySelectorAll('.ds-chips__close');
        if (closers.length) closers[Math.min(idx, closers.length - 1)].focus();
      });
      host.appendChild(sumChip);
      any = true;
    }
    /* в раскладке с фильтрами в шапке таблицы выделение показывается в шапке страницы («Провести: N» и
       крестик очистки), поэтому чипсы остаются на месте — полоса не меняет высоту и таблица не прыгает */
    host.hidden = !any || (!colVariant() && counter() > 0);
  }
  function colFilterActive(key) {
    if (key === 'sum') return sumFilterActive();
    var kinds = CF_COLS[key] || [];
    return kinds.some(function (k) { return filter[k].length > 0; });
  }

  function updateFilterDot() {
    var dot = document.getElementById('filterDot');
    if (dot) dot.hidden = !anyFilterActive();
    var dotHeader = document.getElementById('filterDotHeader');
    if (dotHeader) dotHeader.hidden = !anyFilterActive();
  }

  function syncTabs() {
    var host = document.getElementById('docTabs');
    if (host && window.DocumentsTabsBar) window.DocumentsTabsBar.setActive(host, activeTab);
  }
  function setTabLabel(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    var label = el.querySelector('.ds-tab__label');
    if (label) label.textContent = text; else el.textContent = text;
  }
  function switchTab(tab) {
    if (runActive || activeTab === tab) return;
    activeTab = tab;
    syncTabs();
    closeQuickPop();
    closePanelPop();
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    closeSumFilterMenu();
    clearSelection();
    render();
  }

  /* причина, по которой кнопка «Провести: N» недоступна: различаем «ничего не отмечено»,
     «черновиков нет» и «только инвентаризации» */
  function postDisabledReason() {
    if (runActive) return 'Идёт проведение документов';
    if (noRights) return 'Нет права проведения';
    if (counter() > 0) return '';
    if (drafts().length) return 'Отметьте черновики для проведения';
    var inv = visible().filter(function (d) { return d.st === 'draft' && d.inv; });
    return inv.length ? 'Черновики инвентаризаций массово не проводятся' : 'Нет черновиков под текущим фильтром';
  }
  function updateCounters(rows) {
    var n = counter();
    /* molecules.documents.table-toolbar создаёт кнопку асинхронно: на первом кадре её может ещё не быть */
    var btn = $('#btnPost');
    if (btn) {
      var btnLabel = btn.querySelector('.ds-btn__label');
      if (btnLabel) btnLabel.textContent = 'Провести: ' + n;
      btn.disabled = n === 0 || noRights || runActive;
      btn.title = postDisabledReason();
    }
    /* полоса table-header-actions — два варианта, как в организме: вариант 2 показывается ВМЕСТО варианта 1.
       N = 0 — подпись «Фильтры:» и фильтры; кнопки действия нет.
       N > 0 — фильтры скрыты, слева «Выбрано: N ✕», справа «Провести: N» */
    var hasSel = n > 0;
    var headerFilter = isHeaderFilter();
    var colMode = colVariant();
    var info = document.getElementById('selInfo');
    /* в раскладке с фильтрами в шапке таблицы «Выбрано: N» не дублируем: счётчик есть на кнопке
       «Провести: N» в шапке, а полоса остаётся под чипсы применённых фильтров */
    if (info) info.hidden = !hasSel || colMode;
    var ff = document.getElementById('filterFields');
    var restoreFilters = false;
    if (ff) {
      var wasHidden = ff.hidden;
      ff.hidden = hasSel || headerFilter || colMode;
      /* вернулись из режима выделения к фильтрам — перемерить ширину полей (пока были скрыты, её не измерить);
         мерим в конце: сначала прячем кнопку действия, иначе .tha__right ещё занимает ширину */
      restoreFilters = wasHidden && !hasSel && !headerFilter && !colMode;
    }
    var listTitle = document.getElementById('listTitle');
    if (listTitle) listTitle.hidden = hasSel || headerFilter || colMode;
    var hdrFilters = document.getElementById('btnHeaderFilters');
    if (hdrFilters) hdrFilters.hidden = !headerFilter;
    var tha = document.getElementById('tblBar') || document.querySelector('.tha');
    if (tha) {
      tha.classList.toggle('tha--selection', hasSel);
      /* в режиме фильтра в шапке (как на 1-м экране) полоса появляется с применёнными фильтрами или
         выделением; в раскладке «фильтры в шапке таблицы» — только под чипсы применённых фильтров
         (как в главном файле documents.html) и не пропадает при выделении строк; иначе остаётся как была */
      if (headerFilter) tha.hidden = !hasSel && !anyFilterActive();
      else if (colMode) tha.hidden = !anyFilterActive();
      else tha.hidden = false;
    }
    var sc = document.getElementById('selCount');
    if (sc) sc.textContent = n;
    var clr = document.getElementById('btnClearSel');
    if (clr) clr.hidden = !hasSel;
    /* кнопка проведения показывается только при отмеченных черновиках; при активных фильтрах-чипсах
       и N = 0 кнопки в полосе нет */
    if (btn) btn.hidden = !hasSel;
    setTabLabel('tabActive', 'Активные (' + countVisibleFor(false) + ')');
    setTabLabel('tabDeleted', 'Удалённые (' + countVisibleFor(true) + ')');
    var live = document.getElementById('searchStatus');
    if (live) live.textContent = normSearch(searchQuery).trim() ? ('Найдено документов: ' + rows.length) : '';
    updateTotals(rows);
    if (restoreFilters) fitQuickFields();
  }

  /* ── итоги в подвале страницы (molecules.documents.totals, «Table footer»; PB-5217 / WEB-18114) ──
     Подвал показывается, только если в текущем списке (после всех фильтров и поиска) ровно один
     тип документа и видна хотя бы одна суммируемая колонка; состав ячеек — «Итого:» и суммы
     по всем видимым документам списка: подпись колонки + значение. */
  function updateTotals(rows) {
    var host = document.getElementById('tblFooter');
    if (!host) return;
    var onlyType = null, mixed = false;
    for (var i = 0; i < rows.length; i++) {
      if (onlyType === null) onlyType = rows[i].t;
      else if (rows[i].t !== onlyType) { mixed = true; break; }
    }
    var key = activeTemplateKey();
    var totalKeysAll = TOTALS_BY_TYPE[key] || [];
    var vis = visibleCols();
    var visKeys = {};
    vis.forEach(function (c) { visKeys[c.key] = true; });
    var totalKeys = totalKeysAll.filter(function (k) { return !!visKeys[k]; });
    var show = rows.length > 0 && !mixed && !!onlyType && totalKeys.length > 0;
    host.hidden = !show;
    /* подвал показан → .page резервирует полосу под него (64 + 1 + 24); скрыт → отступ снизу 24 по гайду */
    document.body.classList.toggle('mp-pf-on', show);
    if (!show) return;
    var totals = {};
    totalKeys.forEach(function (k) {
      totals[k] = rows.reduce(function (a, d) { return a + numVal(d, k); }, 0);
    });
    var items = [{ kind: 'head', text: 'Итого:' }];
    totalKeys.forEach(function (k) {
      var col = colByKey(k);
      items.push({ kind: 'cell', col: k, label: col ? col.title : k, value: fmt(totals[k]) });
    });
    if (window.DocumentsTotals) window.DocumentsTotals.setItems(host, items);
  }

  /* ── быстрые фильтры в полосе над таблицей: Select form XS + Select container ──
     (заказчик 16.12.2026: вернуть Select XS, но с рамкой по кругу — рамка в CSS страницы: .fsel .ds-input__frame) */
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

      quick[q.kind] = { cfg: q, anchor: anchor, form: form, input: input, value: value, clear: clear, pop: pop };

      form.addEventListener('click', function (e) {
        e.stopPropagation();
        if (runActive) return;
        if (quickPop === pop && !pop.hidden) { closeQuickPop(); return; }
        openQuickPop(q.kind);
      });
      form.addEventListener('keydown', function (e) {
        if (runActive) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          openQuickPop(q.kind);
        }
      });
      function clearQuick(e) {
        e.stopPropagation();
        if (runActive) return;
        filter[q.kind] = [];
        if (quickPop === pop) closeQuickPop();
        clearSelection();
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

  /* ширина Select XS — по содержимому (hug): подпись + зазор 8 до иконок (стрелка; у применённого — ещё
     и крестик сброса), как заложено в ДС (.ds-input__frame gap 8); искусственно растягивать поле до
     «: 99» не нужно (заказчик 16.12.2026: «чтобы там был нормальный отступ, как он заложен в ДС»).
     Функция остаётся точкой пересчёта раскладки полосы (загрузка шрифтов, возврат из выделения). */
  function fitQuickFields() {
    layoutQuickFilters();
  }

  /* адаптив полосы: пока все четыре селекта быстрых фильтров (Тип, Статус, Поставщик, Получатель)
     помещаются в ширину полосы — иконка «Все фильтры» НЕ показывается (все фильтры и так видны).
     Как только хотя бы один селект не помещается — показывается иконка «Все фильтры» (вход в панель,
     где доступны все четыре), а не поместившиеся селекты скрываются с конца; точка Badge горит при
     активном фильтре. Пересчёт — при изменении ширины кадра/окна (syncPanelTop) и после возврата
     из режима выделения */
  function layoutQuickFilters() {
    var ff = document.getElementById('filterFields');
    var tha = ff ? ff.closest('.tha') : document.querySelector('.tha');
    var title = document.getElementById('listTitle');
    var all = document.getElementById('btnAllFilters');
    if (!ff || !tha || !title || !all) return;
    if (ff.hidden || tha.offsetParent === null) return;   /* полоса скрыта: режим выделения или экран 2 */
    QUICK.forEach(function (q) { if (quick[q.kind]) quick[q.kind].anchor.hidden = false; });
    var right = document.querySelector('.tha__right');
    var rw = right ? Math.ceil(right.getBoundingClientRect().width) : 0;
    var base = Math.floor(tha.clientWidth - title.getBoundingClientRect().width - 16 - (rw > 0 ? rw + 8 : 0));
    /* примерка без иконки: помещаются все четыре — иконка не нужна */
    var needAll = 0;
    QUICK.forEach(function (q) {
      var f = quick[q.kind];
      if (!f) return;
      needAll += Math.ceil(f.anchor.getBoundingClientRect().width) + (needAll > 0 ? 8 : 0);
    });
    if (needAll <= base) { all.hidden = true; return; }
    /* не помещаются — показываем иконку «Все фильтры» и скрываем с конца то, что не влезло */
    all.hidden = false;
    var avail = base - Math.ceil(all.getBoundingClientRect().width) - 8;
    var used = 0, stop = false;
    QUICK.forEach(function (q) {
      var f = quick[q.kind];
      if (!f) return;
      if (stop) { f.anchor.hidden = true; return; }   /* не влезла кнопка — скрываем её и всё, что правее */
      var w = Math.ceil(f.anchor.getBoundingClientRect().width);
      var need = w + (used > 0 ? 8 : 0);
      if (used + need <= avail) { used += need; }
      else { f.anchor.hidden = true; stop = true; }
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
    /* крестик сброса меняет ширину поля — пересчитываем, что помещается в полосу */
    layoutQuickFilters();
  }

  function buildQuickList(pop, kind) {
    pop.innerHTML = '';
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
      if (runActive) return;
      var pickedNow = [];
      var items = content.querySelectorAll('.ds-select-item[data-value]');
      Array.prototype.forEach.call(items, function (it) {
        if (it.querySelector('.ds-checkbox__input').checked) pickedNow.push(it.getAttribute('data-value'));
      });
      filter[kind] = pickedNow.length === items.length ? [] : pickedNow;
      clearSelection();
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
    if (runActive) return;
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

      /* иконки поля — группой (Icon group): крестик сброса значения слева от стрелки */
      var icon = el('span', 'ds-input__icon ds-icon-group');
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
      icon.appendChild(clear);

      var arrowBox = el('span', 'ds-icon-group__icon');
      var size = el('span', 'ds-icon-size ds-icon-size--5x');
      var arrowDown = el('span', 'material-icons', 'arrow_drop_down');
      arrowDown.setAttribute('aria-hidden', 'true');
      var arrowUp = el('span', 'material-icons', 'arrow_drop_up');
      arrowUp.setAttribute('aria-hidden', 'true');
      arrowUp.hidden = true;
      size.appendChild(arrowDown);
      size.appendChild(arrowUp);
      arrowBox.appendChild(size);
      icon.appendChild(arrowBox);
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
      form.setAttribute('aria-controls', pop.id);
      anchor.appendChild(pop);
      host.appendChild(anchor);

      panelFields[q.kind] = {
        cfg: q, form: form, input: input, label: label, value: value, pop: pop, clear: clear,
        arrowDown: arrowDown, arrowUp: arrowUp
      };

      function clearPanelFilter(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        panelPending[q.kind] = [];
        if (panelPop === pop) closePanelPop();
        focusPanelField(panelFields[q.kind]);
      }
      clear.addEventListener('click', clearPanelFilter);
      clear.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') clearPanelFilter(e);
      });

      form.addEventListener('focus', function () {
        form.classList.add('is-focused');
        updatePanelFields();
      });
      form.addEventListener('blur', function () {
        form.classList.remove('is-focused');
        updatePanelFields();
      });
      form.addEventListener('click', function (e) {
        e.stopPropagation();
        if (panelPop === pop && !pop.hidden) { closePanelPop(); focusPanelField(panelFields[q.kind]); return; }
        openPanelPop(q.kind);
      });
      form.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          if (panelPop === pop) { e.preventDefault(); e.stopPropagation(); closePanelPop(); }
          focusPanelField(panelFields[q.kind]);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          if (panelPop !== pop || pop.hidden) openPanelPop(q.kind);
        }
      });
      pop.addEventListener('click', function (e) { e.stopPropagation(); });
      pop.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closePanelPop();
          focusPanelField(panelFields[q.kind]);
        }
      });
    });
    updatePanelFields();
  }

  /* фокус на поле Select: класс is-focused дублирует :focus для состояний Focus/Focus+Value */
  function focusPanelField(f) {
    if (!f) return;
    f.form.focus();
    f.form.classList.add('is-focused');
    updatePanelFields();
  }

  function updatePanelFields() {
    PANEL_FILTERS.forEach(function (q) {
      var f = panelFields[q.kind];
      if (!f) return;
      var list = panelPending[q.kind] || [];
      var on = list.length > 0;
      var open = f.form.getAttribute('aria-expanded') === 'true';
      var focused = f.form.classList.contains('is-focused');
      f.label.hidden = !(on || open || focused);
      f.value.textContent = on
        ? (list.length === 1 ? chipText(q.kind, list[0]) : 'Выбрано: ' + list.length)
        : q.placeholder;
      f.form.classList.toggle('ds-select-form--empty', !on);
      f.form.classList.toggle('ds-select-form--populated', on);
      f.input.classList.toggle('ds-input--empty', !on);
      f.input.classList.toggle('ds-input--populated', on);
      if (f.clear) f.clear.hidden = !on;
      if (f.arrowDown) f.arrowDown.hidden = open;
      if (f.arrowUp) f.arrowUp.hidden = !open;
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
    pop.innerHTML = '';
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
      focusPanelField(panelFields[kind]);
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
    panelPopKind = kind;
    focusPanelField(f);
  }

  function closePanelPop() {
    if (panelPop) panelPop.hidden = true;
    Object.keys(panelFields).forEach(function (k) {
      panelFields[k].form.setAttribute('aria-expanded', 'false');
    });
    panelPop = null;
    panelPopKind = null;
    updatePanelFields();
  }

  function filtersPanel() { return document.getElementById('filtersPanel'); }
  function panelHost() { return document.getElementById('checkPanel'); }

  function mountRightPanel(id) {
    var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
    var p = id === 'filters' ? filtersPanel() : panelHost();
    if (hostPanel && p && p.parentElement !== hostPanel) hostPanel.appendChild(p);
  }

  function openFiltersPanel() {
    if (runActive || !filtersPanel()) return;
    closeQuickPop();
    panelPending = pendingFromFilter();
    closePanelPop();
    mountRightPanel('filters');
    syncPanelTop();
    var p = filtersPanel();
    if (window.RightPanel) window.RightPanel.open(p); else p.hidden = false;
    updatePanelFields();
  }

  function closeFiltersPanel() {
    closePanelPop();
    Object.keys(panelFields).forEach(function (k) { panelFields[k].form.classList.remove('is-focused'); });
    var p = filtersPanel();
    if (p && !p.hidden) {
      if (window.RightPanel) window.RightPanel.close(p, 'filters'); else p.hidden = true;
    }
    panelPending = pendingFromFilter();
    updatePanelFields();
  }

  function applyFiltersPanel() {
    if (runActive) return;
    KINDS.forEach(function (k) { filter[k] = (panelPending[k] || []).slice(); });
    clearSelection();
    render();
    closeFiltersPanel();
  }

  function resetAllFilters() {
    if (runActive) return;
    KINDS.forEach(function (k) { filter[k] = []; });
    colSearchQ = {};
    panelPending = emptyPending();
    closeQuickPop();
    closePanelPop();
    clearSelection();
    render();
    updatePanelFields();
  }

  function clearFilters() {
    KINDS.forEach(function (kind) { filter[kind] = []; });
    panelPending = emptyPending();
    closeQuickPop();
    closePanelPop();
    clearSelection();
    render();
  }

  function shortDate(v) { return (v || '').split(' ')[0]; }

  /* ── строки таблицы в диалоге — родные ячейки ДС ──────────────────────── */
  function textUi(text, fail, warn) {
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
    if (warn) {
      /* предупреждение — Status Warning (не блокирует проведение) */
      var wst = el('span', 'ds-status ds-status--warning ds-status--text');
      wst.appendChild(el('span', 'ds-status__label', warn));
      var wdown = el('span', 'ds-text-ui__label-down');
      wdown.appendChild(wst);
      content.appendChild(wdown);
    }
    ui.appendChild(content);
    return ui;
  }
  function dlgCell(col, text, fail, warn) {
    var c = el('div', 'ds-table-content-cell ' + col);
    var box = el('div', 'ds-table-content-cell__element');
    box.appendChild(textUi(text, fail, warn));
    c.appendChild(box);
    return c;
  }
  function tRow(name, date, sum, fail, groupKey, warn) {
    var row = el('div', 'ds-table-content-row');
    if (groupKey) row.setAttribute('data-row-group', groupKey);
    row.appendChild(dlgCell('mp-c-doc', name, fail, warn));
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
    var caretIcon = el('span', 'ds-btn-icon__icon');
    var caretSize = el('span', 'ds-icon-size ds-icon-size--4x');
    var glyph = el('span', 'material-icons');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = 'keyboard_arrow_right';
    caretSize.appendChild(glyph);
    caretIcon.appendChild(caretSize);
    caret.appendChild(caretIcon);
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
    var btnIcon = el('span', 'ds-btn-icon__icon');
    var btnSize = el('span', 'ds-icon-size ds-icon-size--4x');
    var glyph = el('span', 'material-icons');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = 'unfold_less';
    btnSize.appendChild(glyph);
    btnIcon.appendChild(btnSize);
    btn.appendChild(btnIcon);
    cell.insertBefore(btn, cell.firstChild);
  }
  function toggleAllGroups(btn) {
    var tbl = btn.closest('.mp-dlg-tbl');
    var groups = tbl ? [].slice.call(tbl.querySelectorAll('.mp-grp')) : [];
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
    [].slice.call(document.querySelectorAll('#ovCheck:not([hidden]) .mp-dlg-tbl, #ovSummary:not([hidden]) .mp-dlg-tbl, .rp .mp-panel-tbl, .rp .mp-dlg-tbl')).forEach(function (t) {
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

  /* подсказка в секции «Не будет проведено» (сразу под её заголовком) — Banners Warning ДС
     (сплошной фон Banners/Warning/Background, иконка Banners/Warning/Icon color, крестик справа —
     Icon/Primary, как в demo Banners); одно и то же в обоих вариантах проверки и в запасном диалоге */
  function warnBanner(text) {
    var note = el('div', 'ds-banner ds-banner--warning ds-banner--vertical');
    var noteRow = el('div', 'ds-banner__row');
    var noteIcon = el('span', 'ds-banner__icon');
    var noteIconBox = el('span', 'ds-icon-size ds-icon-size--5x');
    var noteGlyph = el('span', 'material-icons');
    noteGlyph.setAttribute('aria-hidden', 'true');
    noteGlyph.textContent = 'warning';
    noteIconBox.appendChild(noteGlyph);
    noteIcon.appendChild(noteIconBox);
    noteRow.appendChild(noteIcon);
    noteRow.appendChild(el('span', 'ds-banner__text',
      text || 'Эти документы останутся в статусе «Черновик» и попадут в итоговую сводку с причиной.'));
    var close = el('span', 'ds-banner__icon mp-banner-close');
    close.setAttribute('role', 'button');
    close.setAttribute('tabindex', '0');
    close.setAttribute('aria-label', 'Закрыть сообщение');
    var closeBox = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state');
    var closeGlyph = el('span', 'material-icons');
    closeGlyph.setAttribute('aria-hidden', 'true');
    closeGlyph.textContent = 'close';
    closeBox.appendChild(closeGlyph);
    close.appendChild(closeBox);
    noteRow.appendChild(close);
    note.appendChild(noteRow);
    function hide() { note.hidden = true; }
    close.addEventListener('click', hide);
    close.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hide(); }
    });
    return note;
  }

  /* баннеры-предупреждения (Banners Warning ДС) по документам с отклонением цены от прайс-листа:
     показываются в проверке, проведение не блокируют */
  function priceWarnBanners(list) {
    return priceWarnDocs(list).map(function (d) {
      return warnBanner('Предупреждение — ' + d.t + ' № ' + d.n + ': ' + priceWarnText(d) + '. Проведение не блокируется.');
    });
  }

  /* ── проверка в правой панели (страница-копия экрана без модального окна) ──
     Состав тот же, что в окне проверки, но разложен на Expansion panel ДС: один тип документа —
     одна панель, «Не будет проведено» — своя панель: заголовки обычные, причина в строке — красная (Status). */
  /* organisms.base.right-panel: хост уже отрисован блоком; если блок ещё не отрисовал — рендерим с настройками */
  function ensureRightPanels() {
    var RP = window.RightPanel;
    if (!RP) return;
    var c = panelHost();
    var f = filtersPanel();
    if (c && !c.__rpConfig) RP.render(c, { title: 'Проверка перед проведением', ariaLabel: 'Проверка перед проведением', width: '700px', parts: { close: true, footer: true } });
    if (f && !f.__rpConfig) RP.render(f, { title: 'Фильтры', ariaLabel: 'Фильтры', width: '500px', parts: { close: true, footer: true } });
  }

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
  function panelRow(name, date, sum, fail, warn) {
    var row = el('div', 'ds-table-content-row');
    row.appendChild(dlgCell('mp-c-doc', name, fail, warn));
    row.appendChild(dlgCell('mp-c-date', date));
    row.appendChild(dlgCell('mp-c-sum', sum));
    return row;
  }
  function closePanelCheck() {
    var p = panelHost();
    if (!p) return;
    if (window.RightPanel) window.RightPanel.close(p, 'check'); else p.hidden = true;
  }
  function openPanelCheck() {
    var sel = selectedDocs();
    willPost = selectedPostable();
    cannot = selectedBlocked()
      .sort(function (a, b) { return dateKey(a.d) < dateKey(b.d) ? -1 : (dateKey(a.d) > dateKey(b.d) ? 1 : 0); });
    var total = willPost.reduce(function (a, d) { return a + d.s; }, 0);

    var body = $('#panelBody');
    body.innerHTML = '';
    /* описание — первым блоком контента (в макете шапка popup только с заголовком) */
    body.appendChild(el('p', 'mp-panel-desc ds-text-body-s-14-normal-regular',
      'Будет проведено ' + willPost.length + ' из ' + sel.length + ' ' +
      plural(sel.length, ['выбранного черновика', 'выбранных черновиков', 'выбранных черновиков']) +
      ' на ' + fmt(total) + '.\nПорядок: сначала складские движения, затем акты услуг; внутри — по дате документа.'));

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
        tbl.appendChild(panelRow(d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s), null, priceWarnText(d)));
      });
      p.content.appendChild(tbl);
      host.appendChild(p.root);
    });
    var mainSect = el('div', 'mp-dlg-sect');
    mainSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Будет проведено — ' + willPost.length));
    /* предупреждения (не блокируют): отклонение цены от прайс-листа — под заголовком секции, над содержимым,
       как в проверке с таблицами и в диалоге */
    priceWarnBanners(willPost).forEach(function (b) { mainSect.appendChild(b); });
    mainSect.appendChild(host);
    if (willPost.length) body.appendChild(mainSect);

    if (cannot.length) {
      /* «Не будет проведено» — в том же формате, что и «Будет проведено»: Expansion panel по типам
         документов, заголовки обычного цвета, в строках — причина (нет права / блокирующая проверка) */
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
        var p = expansionPanel('pcf' + gi, name + ': ' + rows.length + ' шт. · ' + (sum ? fmt(sum) : '—'), true);
        var ft = el('div', 'mp-panel-tbl');
        rows.forEach(function (d) {
          ft.appendChild(panelRow(d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s),
            'Не будет проведён: ' + cannotWhy(d), priceWarnText(d)));
        });
        p.content.appendChild(ft);
        wrap.appendChild(p.root);
      });
      var failSect = el('div', 'mp-dlg-sect');
      failSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не будет проведено — ' + cannot.length));
      /* подсказка относится к этому списку — сразу под заголовком секции, над панелями (гайд Banners: баннер над содержимым) */
      failSect.appendChild(warnBanner());
      failSect.appendChild(wrap);
      body.appendChild(failSect);
    }

     $('#panelTotal').textContent = totalText(willPost.length, total);
     var confirmBtn = $('#btnConfirmPanel');
     confirmBtn.textContent = 'Провести: ' + willPost.length;
     confirmBtn.disabled = !willPost.length;
     confirmBtn.setAttribute('aria-disabled', willPost.length ? 'false' : 'true');
    openPanelNow(0);
  }

  /* ── проверка в правой панели — вариант 1: содержимое прежнего попапа (таблицы с группами) ── */
  function openPanelCheckV1() {
     var sel = selectedDocs();
     willPost = selectedPostable();
     cannot = selectedBlocked()
      .sort(function (a, b) { return dateKey(a.d) < dateKey(b.d) ? -1 : (dateKey(a.d) > dateKey(b.d) ? 1 : 0); });
    var total = willPost.reduce(function (a, d) { return a + d.s; }, 0);

    var body = $('#panelBody');
    body.innerHTML = '';
    body.appendChild(el('p', 'mp-panel-desc ds-text-body-s-14-normal-regular',
       'Будет проведено ' + willPost.length + ' из ' + sel.length + ' ' +
       plural(sel.length, ['выбранного черновика', 'выбранных черновиков', 'выбранных черновиков']) +
       ' на ' + fmt(total) + '.\nПорядок: сначала складские движения, затем акты услуг; внутри — по дате документа.'));

    var groups = {};
    willPost.forEach(function (d) { (groups[d.t] = groups[d.t] || []).push(d); });
    var order = ['Приходная накладная', 'Расходная накладная', 'Внутреннее перемещение', 'Возврат поставщику', 'Возврат от покупателя', 'Акт списания', 'Акт реализации', 'Акт переработки', 'Акт приготовления', 'Акт разбора', 'Акт приема услуг', 'Акт оказания услуг', 'Инвентаризация'];
    var names = Object.keys(groups).sort(function (a, b) {
      var oa = Math.min.apply(null, groups[a].map(function (x) { return x.o; }));
      var ob = Math.min.apply(null, groups[b].map(function (x) { return x.o; }));
      return oa - ob || order.indexOf(a) - order.indexOf(b);
    });

    var mainSect = el('div', 'mp-dlg-sect');
    mainSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Будет проведено — ' + willPost.length));
    priceWarnBanners(willPost).forEach(function (b) { mainSect.appendChild(b); });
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
        tbl.appendChild(tRow(d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s), null, key, priceWarnText(d)));
      });
    });
    mainSect.appendChild(tbl);
    if (willPost.length) body.appendChild(mainSect);

    if (cannot.length) {
      var failSect = el('div', 'mp-dlg-sect');
      failSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не будет проведено — ' + cannot.length));
      /* подсказка относится к этому списку — сразу под заголовком секции, над таблицей (гайд Banners: баннер над содержимым) */
      failSect.appendChild(warnBanner());
      var failTbl = el('div', 'mp-dlg-tbl');
      var failHead = tableHead();
      addToggleAll(failHead);
      failTbl.appendChild(failHead);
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
          failTbl.appendChild(tRow(d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s),
            'Не будет проведён: ' + cannotWhy(d), key, priceWarnText(d)));
        });
      });
      failSect.appendChild(failTbl);
      body.appendChild(failSect);
    }

    $('#panelTotal').textContent = totalText(willPost.length, total);
    var confirmBtn = $('#btnConfirmPanel');
    confirmBtn.textContent = 'Провести: ' + willPost.length;
    confirmBtn.disabled = !willPost.length;
    confirmBtn.setAttribute('aria-disabled', willPost.length ? 'false' : 'true');
    openPanelNow(0);
  }  /* organisms.base.right-panel подключает connect.js: на первом кадре его может ещё не быть — ждём его,
     затем открываем панель и считаем верхнюю границу от контентной области (.frame) */
  function openPanelNow(tries) {
    ensureRightPanels();
    var p = panelHost();
    if (window.RightPanel && p && p.__rpConfig) {
      /* панель живёт в макете экрана (.panel), а не в кадре контента: так она выпадает из правого края макета */
      var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
      if (hostPanel && p.parentElement !== hostPanel) hostPanel.appendChild(p);
      syncPanelTop();
      window.RightPanel.open(p);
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
    if (p) p.hidden = false;
  }
  /* верх макета, его переполнение справа и видимые границы макета: панель не уходит ниже окна и не обрезается
     за правым краем; границы нужны диалогам — они открываются внутри макета, а не на всё окно */
  function syncPanelTop() {
    var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
    if (!hostPanel) return;
    var rect = hostPanel.getBoundingClientRect();
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var top = Math.max(0, Math.round(rect.top + scrollY));
    var overflowRight = Math.max(0, Math.round(rect.right - window.innerWidth));
    var panelLeft = Math.max(0, Math.round(rect.left));
    var panelRight = Math.max(0, Math.round(window.innerWidth - rect.right));
    var panelBottom = 24;
    var visW = Math.max(0, Math.round(Math.min(window.innerWidth, rect.right) - Math.max(0, rect.left)));
    var visH = Math.max(0, Math.round(window.innerHeight - top - panelBottom));
    document.documentElement.style.setProperty('--app-rp-top', top + 'px');
    document.documentElement.style.setProperty('--app-rp-right', overflowRight + 'px');
    document.documentElement.style.setProperty('--app-panel-top', top + 'px');
    document.documentElement.style.setProperty('--app-panel-left', panelLeft + 'px');
    document.documentElement.style.setProperty('--app-panel-right', panelRight + 'px');
    document.documentElement.style.setProperty('--app-panel-bottom', panelBottom + 'px');
    document.documentElement.style.setProperty('--app-panel-w', visW + 'px');
    document.documentElement.style.setProperty('--app-panel-h', visH + 'px');
    /* высота кадра — ровно видимая область окна; ds-review пишет свой inline-height (814 от макета 1920),
       поэтому ставим размер сами и с !important — иначе кадр и подвал вылезают за окно */
    hostPanel.style.setProperty('height', Math.max(0, Math.round(window.innerHeight - top - 24)) + 'px', 'important');
    /* подвал страницы (molecules.documents.totals) — fixed по границам кадра: слева — правый край левого
       меню (левая граница .frame), справа — расстояние до правого края кадра; пересчёт при смене ширины */
    var frameEl0 = hostPanel.querySelector('.frame');
    var frameLeft = frameEl0 ? Math.max(0, Math.round(frameEl0.getBoundingClientRect().left)) : panelLeft;
    document.documentElement.style.setProperty('--app-pf-left', frameLeft + 'px');
    document.documentElement.style.setProperty('--app-pf-right', panelRight + 'px');
    observeFrameWidth(hostPanel);
    /* адаптив полосы фильтров: при сужении кадра селекты, которые не умещаются, уходят в иконку «Все фильтры» */
    layoutQuickFilters();
    syncTableSticky();
    syncTableHeader();
    updateScreenNote();
    var docY = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.classList.toggle('mp-doc-scrolled', docY > 2);
  }

  /* ширина кадра меняется при сворачивании/раскрытии левого меню, а шапка ревью/хром/строка пунктов —
     при переносе строк и смене экрана: пересчитываем границы макета и кадра по любому из них */
  var layoutObserver = null;
  var layoutObserved = [];
  var layoutRaf = 0;
  function observeLayoutEl(el) {
    if (!el || typeof ResizeObserver === 'undefined') return;
    if (!layoutObserver) {
      /* пересчёт кадра — в следующем кадре, а не внутри callback наблюдателя:
         syncPanelTop меняет высоту панели прямо в callback и ловил «ResizeObserver loop completed…» */
      layoutObserver = new ResizeObserver(function () {
        if (layoutRaf) return;
        layoutRaf = requestAnimationFrame(function () { layoutRaf = 0; syncPanelTop(); revealSumForState(); });
      });
    }
    if (layoutObserved.indexOf(el) >= 0) return;
    layoutObserved.push(el);
    layoutObserver.observe(el);
  }
  function observeFrameWidth(hostPanel) {
    var frameEl = hostPanel.querySelector ? hostPanel.querySelector('.frame') : null;
    if (!frameEl) frameEl = document.getElementById('frame');
    observeLayoutEl(frameEl);
    observeLayoutEl(document.querySelector('.dsr-bar'));
    observeLayoutEl(document.querySelector('.dsr-chrome'));
    observeLayoutEl(document.querySelector('.mp-railbar'));
  }

  /* ── окно проверки ─────────────────────────────────────────────────────── */
  function openCheck() {
    var sel = selectedDocs();
    willPost = selectedPostable();
    cannot = selectedBlocked()
      .sort(function (a, b) { return dateKey(a.d) < dateKey(b.d) ? -1 : (dateKey(a.d) > dateKey(b.d) ? 1 : 0); });
    var total = willPost.reduce(function (a, d) { return a + d.s; }, 0);

    var descText = 'Будет проведено ' + willPost.length + ' из ' + sel.length + ' ' +
      plural(sel.length, ['выбранного черновика', 'выбранных черновиков', 'выбранных черновиков']) +
      ' на ' + fmt(total) + '.\nПорядок: сначала складские движения, затем акты услуг; внутри — по дате документа.';

    /* диалог — molecules.documents.alert-dialog (профиль check): описание и итог передаёт страница */
    var chkHost = checkHost();
    if (chkHost && window.DocumentsAlertDialog) {
      window.DocumentsAlertDialog.open(chkHost, {
        profile: 'check', description: descText, summary: totalText(willPost.length, total),
        actions: checkActions(willPost.length)
      });
    }

    var body = checkContent();
    if (!body) return;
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
    priceWarnBanners(willPost).forEach(function (b) { mainSect.appendChild(b); });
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
        tbl.appendChild(tRow(d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s), null, key, priceWarnText(d)));
      });
    });
    mainSect.appendChild(tbl);
    if (willPost.length) body.appendChild(mainSect);

    if (cannot.length) {
      var failSect = el('div', 'mp-dlg-sect');
      failSect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не будет проведено — ' + cannot.length));
      /* подсказка относится к этому списку — сразу под заголовком секции, над таблицей (гайд Banners: баннер над содержимым) */
      failSect.appendChild(warnBanner());
      var failTbl = el('div', 'mp-dlg-tbl');
      var failHead = tableHead();
      addToggleAll(failHead);
      failTbl.appendChild(failHead);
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
          failTbl.appendChild(tRow(d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s),
            'Не будет проведён: ' + cannotWhy(d), key, priceWarnText(d)));
        });
      });
      failSect.appendChild(failTbl);
      body.appendChild(failSect);
    }

    syncRunButtons();
    setTimeout(syncCheckScroll, 60);
  }

  /* ── прогон и сводка ───────────────────────────────────────────────────── */
  /* таймеры прогона — в модульных переменных: экран 10 (прогон сценария) снимает их при шагах */
  var runTimer = null;
  var runFinishTimer = null;
  var runActive = false;
  var runBatch = null;
  function lockRunUi() {
    document.body.classList.add('mp-run-active');
    if (searchUi && searchUi.input) searchUi.input.disabled = true;
  }
  function unlockRunUi() {
    document.body.classList.remove('mp-run-active');
    if (searchUi && searchUi.input) searchUi.input.disabled = false;
  }
  function syncRunButtons() {
    var btnPost = document.getElementById('btnPost');
    if (btnPost) {
      btnPost.disabled = runActive || noRights || counter() === 0;
      btnPost.title = postDisabledReason();
    }
    ['btnConfirm', 'btnConfirmPanel'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) { b.disabled = runActive || !willPost.length; b.setAttribute('aria-disabled', (runActive || !willPost.length) ? 'true' : 'false'); }
    });
  }
  function run() {
    if (runActive) return;                 /* повторное нажатие во время операции игнорируется */
    closePanelCheck();
    closeCheck();
    closeQuickPop();
    closePanelPop();
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    closeSumFilterMenu();
    /* состав пачки фиксируется на момент запуска: фильтры и повторные клики его не меняют */
    var batch = willPost.slice();
    var batchCannot = cannot.slice();
    var total = batch.length;
    if (!total) return;
    runActive = true;
    runBatch = batch;
    unlockRunUi();
    lockRunUi();
    render();
    syncRunButtons();
    showSnackLoading(0, total, 0);

    if (runTimer) clearInterval(runTimer);
    if (runFinishTimer) { clearTimeout(runFinishTimer); runFinishTimer = null; }
    var processed = 0, posted = 0, failed = [];
    runTimer = setInterval(function () {
      var d = batch[processed];
      processed++;
      if (d && d.failRun) {
        failed.push({ d: d, why: 'документ уже проведён другим пользователем' });
      } else if (d) {
        d.st = 'posted';
        posted++;
      }
      showSnackLoading(processed, total, posted);
      /* статусы в списке обновляются по ходу прогона точечно, без ручного обновления страницы */
      if (d && d.st === 'posted') updateRowPosted(d);
      if (d) updateCounters(visible());
      if (processed >= total) {
        clearInterval(runTimer); runTimer = null;
        runFinishTimer = setTimeout(function () { runFinishTimer = null; finish(failed, undefined, batch, batchCannot); }, 400);
      }
    }, 240);
  }

  function finish(failed, persist, batch, batchCannot) {
    runActive = false;
    runBatch = null;
    unlockRunUi();
    batch = batch || willPost;
    batchCannot = batchCannot || cannot;
    /* после прогона выбор пустой: непроведённые повторно не отмечаются (заказчик 21.12.2026) */
    clearSelection();
    render();
    var posted = batch.length - failed.length;
    var notDone = batchCannot.length + failed.length;
    /* сводка — molecules.documents.alert-dialog (профиль result): описание и слот content */
    var sumHostEl = summaryHost();
    if (sumHostEl && window.DocumentsAlertDialog) {
      window.DocumentsAlertDialog.open(sumHostEl, { profile: 'result', description: 'Проведено ' + posted + ', не проведено ' + notDone + '.' });
    }
    var body = summaryContent();
    if (body) body.innerHTML = '';
    if (body && (failed.length || batchCannot.length)) {
      /* как в окне проверки: заголовок раздела + своя таблица с шапкой колонок */
      if (failed.length) {
        var fsect = el('div', 'mp-dlg-sect');
        fsect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не проведено при выполнении — ' + failed.length));
        var ft = el('div', 'mp-dlg-tbl');
        ft.appendChild(tableHead());
        failed.forEach(function (f) {
          ft.appendChild(tRow(f.d.t + ' № ' + f.d.n + ' · ' + f.d.rec, shortDate(f.d.d), fmt(f.d.s), 'Не проведён: ' + f.why, null, priceWarnText(f.d)));
        });
        fsect.appendChild(ft);
        body.appendChild(fsect);
      }
      if (batchCannot.length) {
        var csect = el('div', 'mp-dlg-sect');
        csect.appendChild(el('div', 'mp-dlg-cap ds-text-body-s-14-normal-medium', 'Не проведено до запуска — ' + batchCannot.length));
        var ct = el('div', 'mp-dlg-tbl');
        ct.appendChild(tableHead());
        batchCannot.forEach(function (d) {
          ct.appendChild(tRow(d.t + ' № ' + d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s), 'Не будет проведён: ' + cannotWhy(d), null, priceWarnText(d)));
        });
        csect.appendChild(ct);
        body.appendChild(csect);
      }
    } else if (body) {
      body.appendChild(el('div', 'ds-text-body-s-14-normal-regular', 'Все документы проведены.'));
    }
    setTimeout(syncSummaryScroll, 60);
    /* на странице с полосой снекбар не используется: полоса доходит до 100 % и уходит */
    if (runProgressMode && setRunProgress(batch.length, batch.length, posted)) {
      setTimeout(hideRunProgress, 900);
    } else {
      showSnackResult('Проведено ' + posted + ' ' + plural(posted, ['документ', 'документа', 'документов'])
        + (notDone ? ', не проведено ' + notDone : ''), persist);
    }
    syncRunButtons();
  }

  /* ── снекбар: ход прогона (complex) и результат (single) — molecules.base.snackbar ───── */
  /* прогон полосой Linear progress (состояние progressbar) вместо снекбара */
  var runProgressMode = false;
  function plural(n, forms) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    return b === 1 ? forms[0] : forms[2];
  }
  /* ход прогона полосой — molecules.base.linear-progress (id счётчика/процента/индикатора сохранены) */
  var RUN_PROGRESS_IDS = { count: 'runCount', percent: 'runPct', indicator: 'runBar' };
  function setRunProgress(processed, total, posted) {
    var host = document.getElementById('runProgress');
    if (!host || !window.LinearProgress) return false;
    var p = total ? Math.round(processed / total * 100) : 0;
    window.LinearProgress.set(host, {
      ids: RUN_PROGRESS_IDS, value: p, title: 'Проведение документов',
      count: 'Обработано ' + processed + ' из ' + total + ' · проведено ' + posted
    });
    host.hidden = false;
    window.LinearProgress.show(host);
    return true;
  }
  function hideRunProgress() {
    var host = document.getElementById('runProgress');
    if (!host) return;
    if (window.LinearProgress) window.LinearProgress.hide(host);
    /* хост скрываем целиком: нулевой по высоте элемент в колонке .page добавлял лишние 16 px */
    host.hidden = true;
  }
  /* снекбар — молекула molecules.base.snackbar (разметка, таймер и иконка — в блоке);
     id внутренних узлов сохранены, чтобы проверки прототипа находили те же элементы */
  var SNACK_IDS = { box: 'snackBox', title: 'snackTitle', description: 'snackDesc', icon: 'snackIcon', progress: 'snackBar' };
  function snackShow(cfg) {
    var host = document.getElementById('snack');
    if (!host || !window.Snackbar) return null;
    cfg.ids = SNACK_IDS;
    return window.Snackbar.show(host, cfg);
  }
  function showSnackLoading(processed, total, posted) {
    if (runProgressMode && setRunProgress(processed, total, posted)) return;
    var p = total ? Math.round(processed / total * 100) : 0;
    snackShow({
      kind: 'complex',
      title: 'Проведение документов',
      description: 'Обработано ' + processed + ' из ' + total + ' · проведено ' + posted + ' · ' + p + ' %',
      progress: p, icon: 'autorenew', spin: true, duration: 0
    });
  }
  function showSnackResult(text, persist, duration) {
    snackShow({
      kind: 'single', title: text, icon: 'check_circle', spin: false,
      duration: persist ? 0 : (duration || 5000)
    });
  }
  function hideSnack() {
    var host = document.getElementById('snack');
    if (host && window.Snackbar) window.Snackbar.hide(host);
  }

  /* ── окна проверки и сводки — molecules.documents.alert-dialog (профили check и result) ────
   Разметка, фокус, Esc/Backdrop/крестик и прокрутка — в блоке; страница передаёт тексты,
   кнопки и содержимое слота content. */
function checkHost() { return document.getElementById('ovCheck'); }
function checkContent() {
  var h = checkHost();
  return h ? h.querySelector('[data-ad-slot="content"]') : null;
}
function summaryHost() { return document.getElementById('ovSummary'); }
function summaryContent() {
  var h = summaryHost();
  return h ? h.querySelector('[data-ad-slot="content"]') : null;
}
/* кнопки окна проверки: «Отмена» + «Провести: N» (подпись и доступность зависят от выбора) */
function checkActions(count) {
  var defs = (window.DocumentsAlertDialogConfig && window.DocumentsAlertDialogConfig.actions) || {};
  var cancel = Object.assign({ label: 'Отмена', style: 'neutral-outlined' }, defs.cancel || {});
  cancel.key = 'cancel';
  var confirm = Object.assign({ label: 'Провести', style: 'accent-filled', primary: true }, defs['confirm-check'] || {});
  confirm.key = 'confirm-check';
  confirm.label = 'Провести: ' + count;
  confirm.elId = 'btnConfirm';
  confirm.disabled = !count;
  return [cancel, confirm];
}
function syncDialogScroll(host) {
  if (!host || host.hidden) return;
  alignDialogTables();
  var dlg = host.querySelector('.ds-dialog-view');
  var slot = host.querySelector('[data-ad-slot="content"]');
  if (dlg && slot) dlg.classList.toggle('is-scroll', slot.scrollHeight > slot.clientHeight + 1);
}
function syncCheckScroll() { syncDialogScroll(checkHost()); }
function syncSummaryScroll() { syncDialogScroll(summaryHost()); }
function closeCheck(silent) {
  var h = checkHost();
  if (!h || !window.DocumentsAlertDialog) return;
  h.__silentClose = !!silent;
  window.DocumentsAlertDialog.close(h, 'close');
  h.__silentClose = false;
}
function closeSummary(silent) {
  var h = summaryHost();
  if (!h || !window.DocumentsAlertDialog) return;
  h.__silentClose = !!silent;
  window.DocumentsAlertDialog.close(h, 'close');
  h.__silentClose = false;
}
function bindDialogs() {
  var chk = checkHost();
  if (chk && !chk.__checkBound) {
    chk.__checkBound = true;
    chk.addEventListener('documents-dialog-action', function (e) {
      var action = e.detail && e.detail.action;
      if (action === 'confirm-check') run();
    });
  }
  if (!window.__mpDialogResize) {
    window.__mpDialogResize = true;
    window.addEventListener('resize', function () { syncCheckScroll(); syncSummaryScroll(); });
  }
}

/* ── состояния экрана ──────────────────────────────────────────────────── */
  function prepareRun() {
    willPost = selectedPostable();
    cannot = selectedBlocked();
  }

  /* 10-й экран: кнопка «Провести: N» — в шапке страницы, в группе кнопок рядом с «Обновить»
     и «Создать» (основное действие «Создать» — крайнее справа, как в ДС); крестик очистки выбора
     («Очистить выбор») переносится туда же, а на остальных экранах живёт в группе .tha__sel полосы */
  function syncPostButton() {
    var btn = document.getElementById('btnPost');
    var clr = document.getElementById('btnClearSel');
    var home = document.querySelector('.tha__right');
    var selAfter = document.getElementById('selAfter');
    var actions = document.querySelector('.hc__actions');
    if (!btn || !home || !actions) return;
    if (colVariant()) {
      var create = document.getElementById('btnCreate');
      var anchor = create && create.parentNode === actions ? create : null;
      actions.insertBefore(btn, anchor);
      /* крестик «Очистить выбор» — после кнопки «Провести: N» */
      if (clr) actions.insertBefore(clr, anchor);
    } else {
      if (btn.parentNode !== home) home.appendChild(btn);
      if (clr && selAfter && clr.parentNode !== selAfter) selAfter.appendChild(clr);
    }
  }

  /* В узком окне (1280) колонка «Сумма» уходит за правый край прокрутки таблицы: доводим её до видимой
     области (и сдвигаем подрезанный слева столбец целиком), чтобы меню фильтра открывалось от своей
     иконки, а применённый фильтр суммы было видно в строке. В 1440 и шире колонка видна — не трогаем. */
  function revealSumColumn() {
    var tbl = document.getElementById('tbl');
    var th = document.querySelector('#thead .ds-table-header-cell[data-col="sum"]');
    if (!tbl || !th) return;
    var sticky = document.querySelector('#thead .ds-table-header-cell.c-actions');
    var tr = tbl.getBoundingClientRect();
    var hr = th.getBoundingClientRect();
    var right = tr.right - (sticky ? sticky.getBoundingClientRect().width : 0);
    if (hr.right <= right + 1) return;
    tbl.scrollLeft += Math.ceil(hr.right - right);
    var cells = document.querySelectorAll('#thead .ds-table-header-cell');
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (sticky && c === sticky) continue;
      var r = c.getBoundingClientRect();
      if (r.left < tr.left - 0.5 && r.right > tr.left + 0.5) {
        tbl.scrollLeft += Math.ceil(r.right - tr.left);
        break;
      }
    }
  }

  /* состояния с суммовым фильтром: колонку «Сумма» доводим до видимой области после того, как
     каркас ревью досчитал ширину кадра (в момент applyState таблица ещё широкая) */
  var SUM_REVEAL_STATES = { sumfilter: 1, sumzero: 1, sumrange: 1, combined: 1 };
  function revealSumForState() {
    if (story && story.on) return;
    if (!SUM_REVEAL_STATES[screenState]) return;
    revealSumColumn();
    /* демо-меню «Суммы» (экран 5) открыто в момент applyState, когда каркас ревью ещё не досчитан:
       после пересчёта ширины/высоты кадра переоткрываем его, чтобы встало под своей колонкой */
    if (screenState === 'sumfilter' && sumHost() && window.RangeFilter && window.RangeFilter.isOpen(sumHost()) && stateAutoMenu === 'sum') {
      closeSumFilterMenu();
      openStateFilterMenu('sumfilter');
    }
  }

  /* меню фильтра, которое открыто в состоянии: colfilter — «Поставщик» с поиском «склад»,
     sumfilter — «Сумма»; вызывается после render() и повторно после resize, пока меню не закрыл пользователь */
  function openStateFilterMenu(id) {
    if (id === 'colfilter') {
      var supIcon = document.querySelector('[data-colfilter="sup"]');
      if (!supIcon) return;
      openColumnFilterMenu(supIcon);
      var h = menuHost('cfMenu');
      if (!h || !window.Menu || !window.Menu.isOpen(h)) return;
      stateAutoMenu = 'sup';
      window.Menu.setQuery(h, 'склад');
    } else if (id === 'sumfilter') {
      var sumIcon = document.querySelector('[data-colfilter="sum"]');
      if (sumIcon) {
        revealSumColumn();
        openSumFilterMenu(sumIcon);
        var sh = sumHost();
        if (sh && window.RangeFilter && window.RangeFilter.isOpen(sh)) stateAutoMenu = 'sum';
      }
    }
  }

  function applyState(id, fromStory) {
    storyCancelRun();
    runProgressMode = false;
    screenState = id;
    stateAutoMenu = null;
    /* все экраны прототипа поиска — раскладка «фильтры в шапке таблицы» (иконки у столбцов) */
    document.body.classList.add('mp-colfilter');
    document.body.classList.remove('mp-hdr-filters');
    syncPostButton();
    if (!fromStory) stopStory();
    if (id === 'story') { startStory(); return; }
    cloneData();
    activeTab = 'active';
    syncTabs();
    searchQuery = '';
    if (searchUi) searchUi.reset();
    noRights = false;
    willPost = [];
    cannot = [];
    resetSumFilter();
    colSearchQ = {};
    clearFilters();
    clearSelection();
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    closeSumFilterMenu();
    closeCheck(true);
    closePanelCheck();
    closeFiltersPanel();
    closeSummary(true);
    hideSnack();
    hideRunProgress();
    /* применение суммового фильтра до отрисовки: нулевые / диапазон / комбинированный отбор */
    if (id === 'sumzero') sumFilter = { zero: true, from: null, to: null, fromRaw: '', toRaw: '' };
    if (id === 'sumrange') sumFilter = { zero: false, from: 5000, to: null, fromRaw: '5 000', toRaw: '' };
    if (id === 'combined') {
      filter.sup = ['Магнит'];
      sumFilter = { zero: false, from: 1000, to: null, fromRaw: '1 000', toRaw: '' };
    }
    /* экран 11: строка фильтров под шапкой пустая — поиск начинается с клика по ячейке */
    render();
    revealSumForState();

    if (id === 'search' || id === 'searchzero' || id === 'combined' || id === 'empty') {
      var q = (id === 'search' || id === 'combined') ? 'лосось' : (id === 'searchzero' ? '0' : 'абракадабра');
      if (searchUi) { searchUi.open(); searchUi.set(q, true); }
    } else if (id === 'colfilter' || id === 'sumfilter') {
      openStateFilterMenu(id);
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

  /* ── меню — молекула molecules.base.menu: «Создать», «Столбцы», фильтр столбца ─────────────
     Разметка, позиционирование, закрытие (клик снаружи/Esc), поиск, «Выбрать все», перетаскивание
     и футер «Сбросить/Применить» — в блоке; страница передаёт данные и слушает события. */
  function menuHost(id) { return document.getElementById(id); }
  function sumHost() { return document.getElementById('sumMenu'); }
  function closeColMenu() { var h = menuHost('colMenu'); if (h && window.Menu) window.Menu.close(h); }
  function closeCreateMenu() { var h = menuHost('createMenu'); if (h && window.Menu) window.Menu.close(h); }
  function closeColFilterMenu() { var h = menuHost('cfMenu'); if (h && window.Menu) window.Menu.close(h); }
  function closeSumFilterMenu() { var h = sumHost(); if (h && window.RangeFilter) window.RangeFilter.close(h); }
  function closeAllMenus(exceptId) {
    ['createMenu', 'colMenu', 'cfMenu', 'sumMenu'].forEach(function (id) {
      if (id === exceptId) return;
      if (id === 'sumMenu') { closeSumFilterMenu(); return; }
      var h = menuHost(id);
      if (h && window.Menu) window.Menu.close(h);
    });
  }

  /* фильтр столбца в шапке: иконка → molecules.base.menu (чек-лист значений столбца) —
     «Выбрать все» + значения с Checkbox; «Сбросить» снимает фильтр столбца сразу, «Применить» —
     по кнопке (неактивна, пока ничего не изменили); закрытие без «Применить» отбрасывает правки.
     Поиск в этом прототипе — выбор из поиска: при введённом запросе значение выбирается кликом. */
  function cfItems(key) {
    var kinds = CF_COLS[key] || [];
    var items = [];
    kinds.forEach(function (kind) {
      var active = filter[kind] || [];
      filterOptions(kind).forEach(function (o) {
        items.push({ key: kind + ':' + o.v, label: chipText(kind, o.v), group: kind, checked: active.length === 0 || active.indexOf(o.v) !== -1 });
      });
    });
    return items;
  }
  function openColumnFilterMenu(anchor) {
    if (runActive) return;
    var key = anchor.getAttribute('data-colfilter');
    if (key === 'sum') { openSumFilterMenu(anchor); return; }
    if (!key || !CF_COLS[key]) return;
    var h = menuHost('cfMenu');
    if (!h || !window.Menu) return;
    if (window.Menu.isOpen(h) && h.__cfAnchor === anchor) { window.Menu.close(h, 'toggle'); return; }
    closeAllMenus('cfMenu');
    h.__cfAnchor = anchor;
    h.__cfKey = key;
    var col = colByKey(key);
    var items = cfItems(key);
    window.Menu.open(h, anchor.closest('.ds-table-header-cell') || anchor, {
      ariaLabel: 'Фильтр: ' + (col ? col.title : key),
      align: 'start', width: '240px', zIndex: 440,
      checkable: true, search: true, searchPick: true, keyboardNav: true,
      selectAll: true, groupDividers: true, markChecked: true,
      parts: { scrollbar: true },
      labels: { selectAll: 'Выбрать все', reset: 'Сбросить', apply: 'Применить' },
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-outlined', applyStyle: 'accent-filled' },
      closeOnApply: true, closeOnReset: true, closeOnSelect: true,
      defaults: { value: items.map(function (it) { return it.key; }) },
      items: items
    });
  }

  /* меню кнопки «Создать»: список документов, которые можно создать */
  function openCreateMenu(anchor) {
    var h = menuHost('createMenu');
    if (!h || !window.Menu) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    closeAllMenus('createMenu');
    window.Menu.open(h, anchor, {
      ariaLabel: 'Создать документ', align: 'end', width: '240px', zIndex: 430, closeOnSelect: true,
      items: CREATE_TYPES.map(function (t) { return { key: t, label: t }; })
    });
  }

  /* меню «Столбцы»: видимость и порядок столбцов (настройки Table_DS) */
  function openColMenu(anchor) {
    var h = menuHost('colMenu');
    if (!h || !window.Menu) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    closeAllMenus('colMenu');
    var tplKey = currentTemplate || activeTemplateKey();
    var defOrder = templateKeys(tplKey).slice();
    window.Menu.open(h, anchor, {
      ariaLabel: 'Настройки столбцов', title: 'Столбцы', align: 'end', width: '240px', zIndex: 420,
      checkable: true, reorderable: true, closeOnSelect: false, requireOne: true,
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-text', applyStyle: 'accent-filled' },
      closeOnReset: false, closeOnApply: true,
      labels: { drag: 'Перетащить столбец', dragItem: 'Перетащить столбец «{label}»' },
      defaults: { order: defOrder, value: defOrder.slice() },
      items: cols.map(function (c) { return { key: c.key, label: c.title, checked: !!c.visible, disabled: !!LOCKED_COLS[c.key] }; })
    });
  }

  /* ── меню фильтра колонки «Сумма» — organisms.base.range-filter ───────────────────────────
     Поля «От»/«До» (Input-Number S), «Нулевая сумма», «Сбросить»/«Применить»; проверка числа и
     диапазона, закрытие без применения отбрасывает правки. При активном фильтре — точка Badge. */
  function openSumFilterMenu(anchor) {
    if (runActive) return;
    var h = sumHost();
    if (!h || !window.RangeFilter) return;
    if (window.RangeFilter.isOpen(h) && h.__sfAnchor === anchor) { window.RangeFilter.close(h, 'toggle'); return; }
    closeAllMenus('sumMenu');
    h.__sfAnchor = anchor;
    window.RangeFilter.open(h, anchor.closest('.ds-table-header-cell') || anchor, {
      ariaLabel: 'Фильтр: Сумма', align: 'start', width: '240px', zIndex: 440,
      labels: { from: 'От', to: 'До', fromAria: 'Сумма от', toAria: 'Сумма до', zero: 'Нулевая сумма', reset: 'Сбросить', apply: 'Применить', errorNumber: 'Введите число', errorRange: 'Больше «До»' },
      zero: !!sumFilter.zero, from: sumFilter.from, to: sumFilter.to,
      fromRaw: sumFilter.fromRaw || '', toRaw: sumFilter.toRaw || ''
    });
  }

  function bindMenus() {
    var cf = menuHost('cfMenu');
    if (cf) {
      cf.addEventListener('menu-apply', function (e) {
        var key = cf.__cfKey;
        if (!key) return;
        var keys = (e.detail && e.detail.value) || [];
        (CF_COLS[key] || []).forEach(function (k) {
          var opts = filterOptions(k);
          var picked = [];
          keys.forEach(function (kk) { if (kk.indexOf(k + ':') === 0) picked.push(kk.slice(k.length + 1)); });
          filter[k] = (picked.length === 0 || picked.length === opts.length) ? [] : picked;
        });
        cf.__cfAnchor = null;
        clearSelection();
        render();
      });
      /* выбор значения из поиска: фильтр колонки = выбранное значение (прежний фильтр колонки заменяется) */
      cf.addEventListener('menu-select', function (e) {
        var key = cf.__cfKey;
        if (!key) return;
        var kk = (e.detail && e.detail.key) || '';
        var sep = kk.indexOf(':');
        if (sep === -1) return;
        var kind = kk.slice(0, sep), value = kk.slice(sep + 1);
        (CF_COLS[key] || []).forEach(function (k) { filter[k] = (k === kind) ? [value] : []; });
        cf.__cfAnchor = null;
        clearSelection();
        render();
      });
      cf.addEventListener('menu-reset', function () {
        var key = cf.__cfKey;
        if (!key) return;
        (CF_COLS[key] || []).forEach(function (k) { filter[k] = []; });
        cf.__cfAnchor = null;
        clearSelection();
        render();
      });
      cf.addEventListener('menu-close', function (e) {
        cf.__cfAnchor = null;
        if (stateAutoMenu === 'sup' && !(e.detail && e.detail.reason === 'resize')) stateAutoMenu = null;
      });
    }
    var col = menuHost('colMenu');
    if (col) {
      col.addEventListener('menu-apply', function (e) {
        var order = (e.detail && e.detail.order) || [];
        var checked = (e.detail && e.detail.value) || [];
        var next = [];
        order.forEach(function (key) {
          for (var i = 0; i < cols.length; i++) if (cols[i].key === key) {
            var c = cols[i];
            c.visible = LOCKED_COLS[key] ? true : checked.indexOf(key) !== -1;
            next.push(c);
            return;
          }
        });
        cols.forEach(function (c) { if (next.indexOf(c) === -1) next.push(c); });
        cols = next;
        templateCols[currentTemplate || activeTemplateKey()] = cols;
        if (sortState && !colByKey(sortState.key)) sortState = null;
        render();
      });
    }
    var sm = sumHost();
    if (sm) {
      sm.addEventListener('range-filter-apply', function (e) {
        var d = e.detail || {};
        sumFilter = {
          zero: !!d.zero,
          from: d.zero ? null : (d.from === undefined ? null : d.from),
          to: d.zero ? null : (d.to === undefined ? null : d.to),
          fromRaw: d.zero ? '' : (d.fromRaw || ''),
          toRaw: d.zero ? '' : (d.toRaw || '')
        };
        sm.__sfAnchor = null;
        clearSelection();
        render();
      });
      sm.addEventListener('range-filter-reset', function () {
        resetSumFilter();
        sm.__sfAnchor = null;
        clearSelection();
        render();
      });
      sm.addEventListener('range-filter-close', function (e) {
        sm.__sfAnchor = null;
        if (stateAutoMenu === 'sum' && !(e.detail && e.detail.reason === 'resize')) stateAutoMenu = null;
      });
    }
  }

  /* ── экран 10 «Итог · прогон сценариев» ──────────────────────────────────
     В строке пунктов — сценарии прототипа; прогон проигрывает их на живом интерфейсе:
     действия выполняются как у пользователя (клик по настоящей кнопке, реальный прогон
     документов, реальная сводка, реальный быстрый фильтр). Строка пунктов вынесена из макета:
     она отдельно встаёт между шапкой страницы (.dsr-bar) и самим макетом (.dsr-chrome + #panel),
     без фона и рамки — не продолжение шапки.
     ▶ / ■ / ↻ — в панели ревью (.dsr-bar). При открытии экрана прогон стоит на паузе — запуск ▶. */
  var story = { on: false, i: 0, timer: null, paused: true, stepId: 0, stepRun: false };
  var STORY_STEPS = [
    { ms: 2600,
      cue: 'Поиск «лосось» — список отфильтрован по составу позиций',
      run: function () { storyReset(); storySearch('лосось'); } },
    { ms: 2600,
      cue: 'Поиск «0» — только документы с нулевой суммой',
      run: function () { storyReset(); storySearch('0'); } },
    { ms: 2400,
      cue: 'Очистить крестиком — список вернулся, поле закрылось',
      run: function () { storyReset(); storySearch('0'); storyClick('.hc-search__clear'); storyClick('.hc-search__close'); } },
    { ms: 3000,
      cue: 'Меню «Поставщик»: поиск по подстроке → клик по значению применяет фильтр',
      run: function () { storySupplierFilter('маг', 'Магнит'); } },
    { ms: 2800,
      cue: 'Меню «Сумма»: «Нулевая сумма» — только нулевые документы',
      run: function () { storySumFilter({ zero: true }); } },
    { ms: 2800,
      cue: 'Меню «Сумма»: От = 5 000 — суммы от 5 000',
      run: function () { storySumFilter({ from: '5 000' }); } },
    { ms: 3200,
      cue: 'Поиск «лосось» + поставщик + сумма — отбор по И',
      run: function () { storyCombined(); } },
    { ms: 2600,
      cue: 'Пустой результат — «По запросу ничего не найдено»',
      run: function () { storyReset(); storySearch('абракадабра'); } }
  ];

  function storyRail() { return document.querySelector('.mp-rail'); }

  /* прогон документов идёт своим таймером: при переходе по шагам и смене экрана его снимаем */
  function storyCancelRun() {
    if (runTimer) { clearInterval(runTimer); runTimer = null; }
    if (runFinishTimer) { clearTimeout(runFinishTimer); runFinishTimer = null; }
    runActive = false;
    runBatch = null;
    unlockRunUi();
  }
  /* прогон сценариев идёт на том же экране списка, что и остальные экраны: state=default */
  function storyReset() { storyCancelRun(); applyState('default', true); }
  function storyClick(sel) { var e = document.querySelector(sel); if (e) e.click(); }
  function storySearch(value) {
    if (!searchUi) return;
    searchUi.open();
    searchUi.set(value, true);
  }
  function storyOpenFilterMenu(key) {
    var a = document.querySelector('[data-colfilter="' + key + '"]');
    if (a) a.click();
    return a;
  }
  /* сценарий 4: меню «Поставщик» — ввести подстроку, кликнуть найденное значение: фильтр применён сразу */
  function storySupplierFilter(substr, value) {
    storyReset();
    storyOpenFilterMenu('sup');
    var h = document.getElementById('cfMenu');
    if (!h || !window.Menu) return;
    window.Menu.setQuery(h, substr);
    var item = h.querySelector('.ds-menu-item[data-mn-key="sup:' + value + '"]');
    if (item) item.click();
  }
  /* сценарии 5 и 6: меню «Сумма» — чекбокс «Нулевая сумма» или диапазон «От» */
  function storySumFilter(opts) {
    storyReset();
    storyOpenFilterMenu('sum');
    var h = document.getElementById('sumMenu');
    if (!h || !window.RangeFilter || !window.RangeFilter.isOpen(h)) return;
    if (opts.zero) {
      var z = h.querySelector('[data-rf-zero-input]');
      if (z && !z.checked) z.click();
    }
    if (opts.from != null) {
      var f = h.querySelector('[data-rf-input="from"]');
      if (f) { f.value = opts.from; f.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    if (opts.to != null) {
      var t = h.querySelector('[data-rf-input="to"]');
      if (t) { t.value = opts.to; t.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    var apply = h.querySelector('[data-rf-apply]');
    if (apply && !apply.disabled) apply.click();
  }
  /* сценарий 7: поиск «лосось» + фильтр поставщика «Магнит» + сумма от 1 000 — отбор по И */
  function storyCombined() {
    storyReset();
    storySearch('лосось');
    storyOpenFilterMenu('sup');
    var h = document.getElementById('cfMenu');
    if (h && window.Menu) {
      window.Menu.setQuery(h, 'маг');
      var item = h.querySelector('.ds-menu-item[data-mn-key="sup:Магнит"]');
      if (item) item.click();
    }
    storyOpenFilterMenu('sum');
    var menu = document.getElementById('sumMenu');
    if (!menu || !window.RangeFilter || !window.RangeFilter.isOpen(menu)) return;
    var f = menu.querySelector('[data-rf-input="from"]');
    if (f) { f.value = '1 000'; f.dispatchEvent(new Event('input', { bubbles: true })); }
    var sap = menu.querySelector('[data-rf-apply]');
    if (sap && !sap.disabled) sap.click();
  }

  function storyRailBar() { return document.querySelector('.mp-railbar'); }

  /* стрелки влево/вправо: листают строку пунктов на видимую часть (половину ширины строки) */
  function railStep(dir) {
    var rail = storyRail();
    if (!rail) return;
    var d = Math.max(160, Math.round(rail.clientWidth * 0.6));
    if (rail.scrollBy) rail.scrollBy({ left: dir * d, behavior: 'smooth' });
    else rail.scrollLeft += dir * d;
  }
  /* активна ли стрелка: у начала/конца строки — Disable (кнопка ДС) */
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
      /* колесо мыши над строкой листает её вбок (как горизонтальный скролл) */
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
    /* строка пунктов — между шапкой страницы (.dsr-bar) и самим макетом (.dsr-chrome + #panel),
       в body вне макета: шапка → строка пунктов → хром → макет */
    var bar = document.querySelector('.dsr-bar');
    var chrome = document.querySelector('.dsr-chrome');
    var panel = document.getElementById('panel') || document.querySelector('.panel');
    var host = chrome || panel;
    var moved = false;
    if (host && host.parentNode) {
      if (!(wrap.parentNode === host.parentNode && wrap.nextElementSibling === host)) {
        host.parentNode.insertBefore(wrap, host);
        moved = true;
      }
    } else if (bar && bar.parentNode) {
      if (!(wrap.parentNode === bar.parentNode && wrap.previousElementSibling === bar)) {
        bar.parentNode.insertBefore(wrap, bar.nextSibling);
        moved = true;
      }
    } else if (wrap.parentNode !== document.body) {
      document.body.insertBefore(wrap, document.body.firstChild);
      moved = true;
    }
    rail.innerHTML = STORY_STEPS.map(function (s, i) {
      var on = i === story.i;
      var cls = 'mp-rail__item' + (i < story.i ? ' is-done' : '') + (on ? ' is-on' : '');
      return '<button type="button" class="' + cls + '" data-story-step="' + i + '"' + (on ? ' aria-current="step"' : '') + '>' +
        '<span class="mp-rail__dot" aria-hidden="true"></span>' +
        '<span class="mp-rail__num">' + (i + 1) + '</span>' +
        '<span>' + s.cue + '</span></button>';
    }).join('');
    syncRailNav();
    /* пересчитываем кадр и границы макета всегда: шапка ревью может перенестись на две строки
       уже после вставки строки пунктов — тогда верх макета меняется */
    syncPanelTop();
  }

  /* активный пункт ставится примерно в середину строки: за ним остаются видны следующие пункты
     (у краёв строка упирается в начало/конец — для последнего пункта дальше ничего нет) */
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
    if (!bar) {
      if (story.on && !story.ctlTimer) {
        story.ctlTimer = setTimeout(function () { story.ctlTimer = null; if (story.on) ensureStoryControls(); }, 150);
      }
      return;
    }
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
      var iconBox = document.createElement('span');
      iconBox.className = 'ds-btn-icon__icon';
      var iconSize = document.createElement('span');
      iconSize.className = 'ds-icon-size ds-icon-size--5x';
      var m = document.createElement('span');
      m.className = 'material-icons';
      m.setAttribute('aria-hidden', 'true');
      m.textContent = icon;
      iconSize.appendChild(m);
      iconBox.appendChild(iconSize);
      b.appendChild(iconBox);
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
    var s = STORY_STEPS[i];
    if (!s) return;
    story.stepId++;
    story.stepRun = true;
    try { if (s.run) s.run(!!instant); } catch (err) {}
    story.stepRun = false;
    renderStoryUi();
  }

  /* ручной выбор пункта — проигрываем шаги с первого по выбранный (как в КДС) и встаём на паузу */
  function seekStory(i) {
    if (!story.on) return;
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.paused = true;
    story.stepId++;
    for (var k = 0; k <= i; k++) {
      try { if (STORY_STEPS[k] && STORY_STEPS[k].run) STORY_STEPS[k].run(true); } catch (err) {}
    }
    story.i = i;
    renderStoryUi();
    ensureStoryControls();
  }

  function nextStory() {
    story.timer = null;
    if (!story.on || story.paused) return;
    var next = (story.i + 1) % STORY_STEPS.length;
    runStoryStep(next, false);
    story.timer = setTimeout(nextStory, STORY_STEPS[next].ms || 3000);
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

  function startStory() {
    stopStory();
    story.on = true;
    story.paused = true;
    story.i = 0;
    document.body.classList.add('mp-story');
    ensureStoryUi();
    runStoryStep(0, true);
    /* панель ревью (.dsr-bar) достраивается асинхронно — добираем кнопки ▶/■/↻, когда она появилась */
    [0, 120, 300, 700, 1200, 2000].forEach(function (t) {
      setTimeout(function () { if (story.on) renderStoryUi(); }, t);
    });
  }

  function stopStory() {
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    if (story.ctlTimer) clearTimeout(story.ctlTimer);
    story.ctlTimer = null;
    story.on = false;
    story.paused = true;
    document.body.classList.remove('mp-story');
    var w = storyRailBar();
    var p = storyRail();
    var r = w || p;
    if (r && r.parentNode) { r.parentNode.removeChild(r); syncPanelTop(); }

    var b = document.querySelector('.dsr-bar .mp-showbar'); if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  /* пользователь трогает макет, пока идёт автопоказ сценария — ставим сценарий на паузу,
     чтобы очередной шаг не сбросил введённый поиск, фильтр или отметки */
  function storyPauseOnUser(e) {
    /* шаг прогона сам вызывает openSearch/setQuery — это не действие пользователя */
    if (story.stepRun) return;
    if (e && e.isTrusted === false) return;
    if (!story.on || story.paused) return;
    story.paused = true;
    if (story.timer) { clearTimeout(story.timer); story.timer = null; }
    ensureStoryControls();
  }

  /* ── события ───────────────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.frame')) storyPauseOnUser(e);
    var apphSearch = e.target.closest ? e.target.closest('.apph__search') : null;
    if (apphSearch) {
      e.preventDefault();
      storyPauseOnUser(e);
      if (searchUi && searchUi.open) searchUi.open();
      return;
    }
    if (quickPop && !e.target.closest('.fpop') && !e.target.closest('.filter-anchor')) closeQuickPop();
    if (panelPop && !e.target.closest('.fpop') && !e.target.closest('.fp .filter-anchor')) closePanelPop();

    var cfBtn = e.target.closest ? e.target.closest('.th-filter') : null;
    if (cfBtn) { openColumnFilterMenu(cfBtn); return; }

    var createBtn = e.target.closest ? e.target.closest('#btnCreate') : null;
    if (createBtn) { openCreateMenu(createBtn); return; }
    var setBtn = e.target.closest ? e.target.closest('#btnColSettings') : null;
    if (setBtn) { openColMenu(setBtn); return; }
    var thSort = e.target.closest ? e.target.closest('#thead .th-sort') : null;
    if (thSort && !e.target.closest('.th-resizer')) {
      toggleSort(thSort.getAttribute('data-col'));
      return;
    }

    var grp = e.target.closest('.mp-grp');
    if (grp) { toggleGroup(grp); return; }

    var expHead = e.target.closest('.ds-expansion__header');
    if (expHead) { toggleExpansion(expHead); return; }

    var toggleAllBtn = e.target.closest('.mp-dlg-toggleall');
    if (toggleAllBtn) { toggleAllGroups(toggleAllBtn); return; }

  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'btnColSettings') {
      e.preventDefault();
      e.stopPropagation();
      openColMenu(e.target);
      return;
    }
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
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target.classList && e.target.classList.contains('mp-rail__item')) {
      var railItems = [].slice.call(document.querySelectorAll('.mp-rail__item'));
      var ri = railItems.indexOf(e.target);
      var rnext = railItems[ri + (e.key === 'ArrowRight' ? 1 : -1)];
      if (rnext) { e.preventDefault(); rnext.focus(); }
      return;
    }
    if (e.key === 'Escape') {
      var pk = panelPop ? panelPopKind : null;
      closeQuickPop();
      closePanelPop();
      if (pk && panelFields[pk]) { e.stopImmediatePropagation(); focusPanelField(panelFields[pk]); return; }
      closeColMenu();
      closeCreateMenu();
      closeColFilterMenu();
      closeSumFilterMenu();
      if (searchUi && !searchUi.field.hidden) { searchUi.reset(); clearSelection(); render(); }
    }
  });

  document.addEventListener('pointerdown', function (e) {
    var rz = e.target.closest ? e.target.closest('.th-resizer') : null;
    if (rz) { closeColFilterMenu(); closeSumFilterMenu(); startColResize(e, rz); return; }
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

  /* ── привязка органов управления после отрисовки DSBlocks-хостов ───────── */
  function bindSearchUi() {
    /* «Провести: N» открывает правую панель проверки (organisms.base.right-panel);
       если панели нет — обычное модальное окно */
    var btnPost = document.getElementById('btnPost');
    if (btnPost) btnPost.addEventListener('click', function () {
      if (runActive || !counter() || noRights) return;
      if (panelHost() && window.RightPanel) openPanelCheckV1(); else openCheck();
    });
    var btnClearSel = document.getElementById('btnClearSel');
    if (btnClearSel) btnClearSel.addEventListener('click', function () {
      if (runActive) return;
      selectedIds = {};
      render();
      var ca = document.getElementById('checkAll');
      if (ca && !ca.disabled) ca.focus({ preventScroll: true });
    });
    var btnRefresh = document.getElementById('btnRefresh');
    if (btnRefresh) btnRefresh.addEventListener('click', function () {
      if (runActive) return;
      storyPauseOnUser();
      render();
      showSnackResult('Список обновлён', false, 2000);
    });
    var tabsEl = document.getElementById('docTabs');
    if (tabsEl) tabsEl.addEventListener('documents-tabs-change', function (e) {
      switchTab(e.detail && e.detail.id);
    });
    /* чекбоксы строк: отметка/снятие ведёт в общий список выбранных и перерисовывает таблицу
       (шапка, подсветка строки, счётчик, кнопка); фокус остаётся на том же чекбоксе — Tab и Пробел работают дальше */
    var tbodyCheck = document.getElementById('tbody');
    if (tbodyCheck) tbodyCheck.addEventListener('change', function (e) {
      var t = e.target;
      var id = t && t.getAttribute ? t.getAttribute('data-check-id') : null;
      if (!id) return;
      if (runActive) { render(); return; }
      if (t.checked) selectedIds[id] = true; else delete selectedIds[id];
      render();
      var again = document.querySelector('#tbody input[data-check-id="' + id + '"]');
      /* preventScroll: иначе браузер прокручивает таблицу к чекбоксу первой колонки и сбивает
         горизонтальную прокрутку к «Сумме» в суммовых состояниях */
      if (again) again.focus({ preventScroll: true });
    });
    var btnConfirmPanel = document.getElementById('btnConfirmPanel');
    if (btnConfirmPanel) btnConfirmPanel.addEventListener('click', run);
    var btnPanelCancel = document.getElementById('btnPanelCancel');
    if (btnPanelCancel) btnPanelCancel.addEventListener('click', closePanelCheck);
  }

  /* поиск в шапке: круглая Search XS раскрывается в поле Search S шириной 360 px
     (molecules.documents.header-content); ищет по всем полям строки и составу документа,
     работает вместе с фильтрами */
  function initSearch() {
    var btn = document.querySelector('.hc__search');
    var field = document.getElementById('docSearch');
    if (!btn || !field) return;
    var input = field.querySelector('.hc-search__input');
    var clear = field.querySelector('.hc-search__clear');
    var closeBtn = field.querySelector('.hc-search__close');
    if (!input) return;
    function syncClear() { if (clear) clear.hidden = !input.value; }
    function applySearch() {
      if (runActive) { input.value = searchQuery; return; }
      storyPauseOnUser();
      searchQuery = input.value || '';
      syncClear();
      clearSelection();
      render();
    }
    function openSearch() {
      if (runActive) return;
      storyPauseOnUser();
      btn.hidden = true;
      field.hidden = false;
      input.focus();
    }
    function closeSearch() {
      var had = !!input.value || !!searchQuery;
      input.value = '';
      searchQuery = '';
      syncClear();
      field.hidden = true;
      btn.hidden = false;
      if (had) { clearSelection(); render(); }
      btn.focus();
    }
    btn.addEventListener('click', openSearch);
    btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSearch(); } });
    input.addEventListener('input', applySearch);
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSearch(); } });
    if (clear) {
      clear.addEventListener('click', function () { input.value = ''; applySearch(); input.focus(); });
      clear.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.value = ''; applySearch(); input.focus(); } });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', closeSearch);
      closeBtn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeSearch(); } });
    }
    searchUi = {
      field: field, btn: btn, input: input, clear: clear, open: openSearch,
      set: function (v, doFocus) {
        input.value = v == null ? '' : String(v);
        applySearch();
        if (doFocus) input.focus();
      },
      reset: function () { input.value = ''; searchQuery = ''; syncClear(); field.hidden = true; btn.hidden = false; }
    };
  }

  /* DS Hint недоступного чекбокса: наведение на неактивный чекбокс в колонке выбора (шапка и строки).
     При прокрутке подсказка прячется и не всплывает заново под неподвижным курсором, пока мышь не сдвинут */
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
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideCheckHint(); });

  var booted = false;
  var pendingState = null;

  function applySearchBlocks() {
    var headerHost = document.getElementById('docHeader');
    if (headerHost && window.DocumentsHeaderContent) window.DocumentsHeaderContent.apply(headerHost, {
      mode: 'journal',
      actionOverrides: {
        refresh: { style: 'neutral-outlined' },
        filters: {
          style: 'neutral-outlined', ariaLabel: 'Все фильтры', title: 'Все фильтры', hidden: true,
          badge: { className: 'ds-badge ds-badge--point ds-badge--negative filter-dot', id: 'filterDotHeader', hidden: true }
        },
        create: { style: 'accent-filled' }
      }
    });
    var tabsHost = document.getElementById('docTabs');
    if (tabsHost && window.DocumentsTabsBar) window.DocumentsTabsBar.apply(tabsHost, {
      profile: 'journal', counters: false, active: activeTab,
      items: [
        { id: 'active', elId: 'tabActive', label: 'Активные (0)' },
        { id: 'deleted', elId: 'tabDeleted', label: 'Удалённые (0)' }
      ]
    });
    var barHost = document.getElementById('tblBar');
    if (barHost && window.DocumentsTableToolbar) window.DocumentsTableToolbar.apply(barHost, {
      profile: 'journal',
      primaryAction: { attrs: { 'aria-haspopup': 'dialog' } }
    });
    var footerHost = document.getElementById('tblFooter');
    if (footerHost && window.DocumentsTotals) window.DocumentsTotals.apply(footerHost, { profile: 'journal', items: [] });
    ensureRightPanels();
  }

  function bindFilterPanelUi() {
    var btnAllFilters = document.getElementById('btnAllFilters');
    if (btnAllFilters) btnAllFilters.addEventListener('click', function (e) { e.stopPropagation(); openFiltersPanel(); });
    var btnHeaderFilters = document.getElementById('btnHeaderFilters');
    if (btnHeaderFilters) btnHeaderFilters.addEventListener('click', function (e) { e.stopPropagation(); openFiltersPanel(); });
    var btnFiltersCancel = document.getElementById('btnFiltersCancel');
    if (btnFiltersCancel) btnFiltersCancel.addEventListener('click', closeFiltersPanel);
    var btnFiltersApply = document.getElementById('btnFiltersApply');
    if (btnFiltersApply) btnFiltersApply.addEventListener('click', applyFiltersPanel);
    var btnResetFilters = document.getElementById('btnResetFilters');
    if (btnResetFilters) btnResetFilters.addEventListener('click', resetAllFilters);
    var filtersPanelEl = filtersPanel();
    if (filtersPanelEl) {
      filtersPanelEl.addEventListener('right-panel-close', function () {
        closePanelPop();
        panelPending = pendingFromFilter();
        updatePanelFields();
      });
    }
  }

  function bootSearch() {
    if (booted) return;
    /* модули блоков подключаются динамически: до конца загрузки (DSConnect.blocks) шапки, полосы и меню ещё нет */
    if (!(window.DSConnect && window.DSConnect.blocks && window.DSConnect.blocks.length > 0)) return;
    booted = true;
    applySearchBlocks();
    bindSearchUi();
    bindFilterPanelUi();
    bindMenus();
    bindDialogs();
    initSearch();
    buildQuickFilters();
    fitQuickFields();
    buildPanelFilters();
    /* без ?state=… открывается экран 1 «Список документов» (state=default) */
    var initial = pendingState || (location.search.match(/[?&]state=([a-z]+)/) || [])[1] || window.__mpDefaultState || 'default';
    applyState(initial);
    /* как в исходном прототипе после переноса страницы в кадр: поле поиска открыто, но фокус не в нём */
    if (document.activeElement && document.activeElement.classList.contains('hc-search__input')) document.activeElement.blur();
    var scrollHost = document.querySelector('#panel .frame') || document.querySelector('.frame');
    if (scrollHost) scrollHost.addEventListener('scroll', function () { closeColMenu(); closeCreateMenu(); closeColFilterMenu(); closeSumFilterMenu(); hideResizeLine(); });
    var tblScrollHost = document.getElementById('tbl');
    if (tblScrollHost) tblScrollHost.addEventListener('scroll', function () { syncTableSticky(); syncTableHeader(); });
    window.addEventListener('resize', function () {
      var keepMenu = stateAutoMenu;
      closeColMenu(); closeCreateMenu(); closeColFilterMenu(); closeSumFilterMenu(); hideResizeLine();
      /* раскладка ревью при старте шлёт resize — возвращаем меню состояния (если его не закрыл пользователь) */
      if (keepMenu && !story.on) openStateFilterMenu(keepMenu === 'sup' ? 'colfilter' : 'sumfilter');
      revealSumForState();
    });
    /* прокрутка страницы к описанию под макетом: на время прокрутки прячем фиксированный подвал,
       чтобы он не перекрывал текст */
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      document.body.classList.toggle('mp-doc-scrolled', y > 2);
    }, { passive: true });
    /* каркас страницы: переменные CSS для кадра (верх / перелив вправо) нужны на любом экране,
       не только когда открыта правая панель — иначе кадр не знает, сколько ему высоты.
       ds-review достраивает шапку/плашку после загрузки, поэтому пересчитываем ещё несколько раз */
    syncPanelTop();
    [0, 120, 400, 1000].forEach(function (t) { setTimeout(syncPanelTop, t); });
    [0, 200, 600, 1200, 2000].forEach(function (t) { setTimeout(revealSumForState, t); });
    /* стили ДС подключает connect.js асинхронно — ширину селектов перемеряем, когда они готовы */
    window.addEventListener('load', fitQuickFields);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitQuickFields);
    [0, 120, 400, 1000].forEach(function (t) { setTimeout(fitQuickFields, t); });
    window.addEventListener('resize', syncPanelTop);
    window.addEventListener('resize', layoutQuickFilters);
  }

  /* панель ревью: смена экрана не перезагружает страницу — состояние применяем по событию */
  document.addEventListener('dsreview:state', function (e) {
    var id = (e.detail && e.detail.id) || 'default';
    if (!booted) { pendingState = id; return; }
    applyState(id);
    syncPanelTop();
  });

  document.addEventListener('dsblocks:ready', bootSearch);
  var bootPoll = setInterval(function () {
    var h = document.getElementById('docHeader');
    var b = document.getElementById('tblBar');
    /* блоки подключаются по очереди: ждём, пока DSBlocks загрузит все (шапка/полоса могли отрисоваться раньше меню) */
    var loaded = window.DSConnect && window.DSConnect.blocks && window.DSConnect.blocks.length > 0;
    if (loaded && h && h.hasAttribute('data-hc-rendered') && b && b.hasAttribute('data-tt-rendered')) {
      clearInterval(bootPoll);
      bootSearch();
    }
  }, 40);
  /* страховка на случай, если dsblocks:ready пришёл раньше регистрации слушателя: стартуем только после
     загрузки модулей блоков (ранний старт оставлял страницу с базовой разметкой и без фильтров) */
  var bootFallback = setInterval(function () {
    if (booted) { clearInterval(bootFallback); return; }
    if (!(window.DSConnect && window.DSConnect.blocks && window.DSConnect.blocks.length > 0)) return;
    clearInterval(bootPoll);
    bootSearch();
  }, 400);
})();
