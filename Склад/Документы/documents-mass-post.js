/* Документы · массовое проведение документов — поведение прототипа.
   Состояния: ?state=plus|selected|default|colfilter|progress|progressbar|summary|partrights|summary-many|empty|norights|postedonly|story
   и панель ревью (событие dsreview:state); переключаются также параметром ?state=… */
(function () {
  'use strict';

  /* ── данные строк ─────────────────────────────────────────────────────────
     Реальные документы демо-админки iikoWeb (chain-demka.iikoweb.ru, adm),
     GET /api/documents/list/166846?dateFrom=2024-01-01&dateTo=2026-12-31T23:59:59Z&store=166846:
     тип, номер, дата, сумма, статус — из API; колонки Поставщик, Получатель (rec),
     Концепция (conc) и признак комментария (cmt) — как отрисовано в таблице демо.
     o — приоритет проведения: 1 складские движения, 2 акты услуг (правило постановки);
     st: draft | approval | posted; flags: edo — заблокирован в ЭДО (в массовое проведение не входит, уведомление
     об этом не показывается), inv — инвентаризация (черновик проводится как обычный черновик),
     noright — нет права проведения, block — блокирующая проверка (строка или массив: ограничений у документа может быть больше одного),
     failRun — документ уже проведён другим пользователем (не проводится повторно и в поп-апе не показывается — критерий 16),
     failError — ошибка при проведении на сервере (показывается в «Не проведено» с указанием ошибки — критерий 11),
     priceWarn — отклонение цены от прайс-листа (предупреждение, не блокирует) —
     сценарные условия постановки (критерии 16–17) */
  var ORIGINAL = [
    { t: 'Приходная накладная', o: 1, n: '510007', sup: '—', rec: 'Склад Авроры_211', d: '30.12.2026 07:00', conc: 'Без концепции', s: 9982.91, st: 'draft', failRun: true, auto: 'Р', noVat: 8636.17, vat: 1346.74, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 9982.91, cmt: true, items: ["В Холодец из говядины гп", "В Суши бейк спайси гп", "В Рыба в кляре гп", "В Плов с говядиной гп", "В Печеночный торт гп", "В Оладьи печеночные гп", "В Мясо по-французски гп", "В Люля-кебаб гп", "В Курица по-португальски гп", "В Картофель Айдахо гп", "В Заливное Провансаль гп"] },
    { t: 'Инвентаризация', o: 1, n: '510057', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '10.11.2026 23:59', conc: 'Без концепции', s: 137921.96, st: 'posted', auto: 'Р', noVat: 0.0, vat: 137921.96, discount: null, cost: null, surplus: 137921.96, shortage: 0, cash: 0, session: 0, from: "Склад Авроры_211", to: "Склад Авроры_211", account: "", rev: "", dataS: 137921.96, items: ["Перец черный молотый.", "Соль.", "Сметана.", "Масло растительное.", "Томатная паста.", "Говядина 1 сорт охл", "Штрудель с вишней  п/ф", "Лук репчатый х/о (для кафе и ДЦ)", "Бефстроганов п/ф (кафе)"] },
    { t: 'Приходная накладная', o: 1, n: '510291', sup: 'Магнит', rec: 'Склад Авроры_211', d: '25.09.2026 14:46', conc: 'Без концепции', s: 450, st: 'posted', auto: 'Р', noVat: 368.85, vat: 81.15, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 450.0, items: ["1 Котлета Гамбургер п/ф"] },
    { t: 'Акт реализации', o: 1, n: '510108', sup: 'Склад Авроры_211', rec: '—', d: '08.09.2026 23:00', conc: 'Без концепции', s: 908, st: 'posted', auto: 'АО', noVat: 891.89, vat: 16.11, discount: 132, cost: 0, surplus: null, shortage: null, cash: 1, session: 74, from: "Склад Авроры_211", to: "", account: "", rev: "Торговая выручка", dataS: 908.0, cmt: true, items: ["Яблочный кекс", "Coca-cola"] },
    { t: 'Инвентаризация', o: 1, n: '510055', sup: 'Склад Авроры_211', rec: 'Склад Авроры_211', d: '12.08.2026 23:59', conc: 'Без концепции', s: 0, st: 'draft', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: 0, shortage: 0, cash: 0, session: 0, from: "Склад Авроры_211", to: "Склад Авроры_211", account: "", rev: "", dataS: 0.0, inv: true, items: ["Кальмар с/м", "ЗаготовкаТунца", "Камбала х/о"] },
    { t: 'Возврат от покупателя', o: 1, n: '510017', sup: '—', rec: 'Склад Авроры_211', d: '28.07.2026 13:17', conc: 'Без концепции', s: 240, st: 'posted', auto: 'Р', noVat: 240.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 240.0, cmt: true, items: ["Coca-cola"] },
    { t: 'Акт списания', o: 1, n: '510113', sup: 'Склад кухни', rec: '—', d: '06.07.2026 23:00', conc: 'Без концепции', s: 0, st: 'approval', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад кухни", to: "", account: "Бесплатная еда сотрудников", rev: "", dataS: 0.0, items: ["1 Котлета Гамбургер п/ф"] },
    { t: 'Приходная накладная', o: 1, n: '510287', sup: 'ИП Агеев Денис Александрович', rec: 'Склад Авроры_211', d: '06.07.2026 09:57', conc: 'Без концепции', s: 0, st: 'draft', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 0.0, block: ['не пройдена проверка: не заполнено количество в строке «1 Котлета Гамбургер п/ф»', 'не пройдена проверка: не выбран товар поставщика'], items: ["1 Котлета Гамбургер п/ф"] },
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
    { t: 'Расходная накладная', o: 1, n: '510061', sup: 'Склад Авроры_211', rec: 'Точка «Пушкина»', d: '15.12.2026 10:20', conc: 'Без концепции', s: 2297, st: 'draft', auto: 'Р', noVat: 1914.17, vat: 382.83, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад Авроры_211", to: "", account: "", rev: "", dataS: 2297.0, items: ["Томаты сладкие 500 г", "Моцарелла 2 кг", "Мука пшеничная 10 кг"] },
    { t: 'Акт переработки', o: 1, n: '510023', sup: 'Склад кухни', rec: 'Склад кухни', d: '22.04.2026 08:00', conc: 'Без концепции', s: 95, st: 'posted', auto: 'Р', noVat: 0.0, vat: 95.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад кухни", to: "Склад кухни", account: "", rev: "", dataS: 95.0, items: ["Т_Сахар_тросниковый"] },
    { t: 'Приходная накладная', o: 1, n: '510206', sup: 'Еда Века, ООО', rec: 'Новый склад Мишаня', d: '08.04.2026 08:00', conc: 'Без концепции', s: 950, st: 'draft', failError: true, auto: 'Р', noVat: 950.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Новый склад Мишаня", account: "", rev: "", dataS: 950.0, items: ["Сахар", "Мука 2 сорт."] },
    { t: 'Приходная накладная', o: 1, n: '510154', sup: 'Магнит', rec: 'Склад Авроры_211', d: '16.03.2026 14:16', conc: 'Без концепции', s: 500, st: 'draft', auto: 'Р', noVat: 485.44, vat: 14.56, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 500.0, priceWarn: { item: 'Товар 5', doc: 500, list: 420, tol: 5 }, items: ["Товар 5", "Лосось"] },
    { t: 'Акт оказания услуг', o: 2, n: '510004', sup: '—', rec: 'Mikki', d: '02.03.2026 23:00', conc: 'Без концепции', s: 0, st: 'posted', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "", account: "", rev: "", dataS: 0.0, items: ["mod1"] },
    { t: 'Возврат поставщику', o: 1, n: '510004', sup: 'Склад Авроры_211', rec: 'Test test 1', d: '20.02.2026 17:44', conc: 'Без концепции', s: 2, st: 'draft', auto: 'Р', noVat: 1.64, vat: 0.36, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад Авроры_211", to: "", account: "", rev: "", dataS: 2.0, items: ["1 Котлета Гамбургер п/ф"] },
    { t: 'Приходная накладная', o: 1, n: '510090', sup: 'Demka-victory-3: Склад НКБШ_Победы_37', rec: 'Склад Авроры_211', d: '09.02.2026 09:00', conc: 'Без концепции', s: 5000, st: 'draft', auto: 'Р', noVat: 5000.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 5000.0, block: 'расхождение фактического количества', cmt: true, items: ["Кость говядина"] },
    { t: 'Приходная накладная', o: 1, n: '510301', sup: 'Магнит', rec: 'Склад Авроры_211', d: '15.12.2026 10:20', conc: 'Без концепции', s: 1840, st: 'posted', auto: 'Р', noVat: 1592.8, vat: 247.2, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "", to: "Склад Авроры_211", account: "", rev: "", dataS: 1840.0, deleted: true, items: ["Сахар", "Мука 2 сорт."] },
    { t: 'Акт списания', o: 1, n: '510302', sup: 'Склад кухни', rec: '—', d: '10.12.2026 18:05', conc: 'Без концепции', s: 0, st: 'posted', auto: 'Р', noVat: 0.0, vat: 0.0, discount: null, cost: null, surplus: null, shortage: null, cash: 0, session: 0, from: "Склад кухни", to: "", account: "Бесплатная еда сотрудников", rev: "", dataS: 0.0, deleted: true, items: ["Американо"] }
  ];

  /* вариант с фильтрами в шапке таблицы: иконка фильтра у столбца → меню значений */
  function colVariant() { return !!(document.body && document.body.classList.contains('mp-colfilter')); }
  /* фильтр в шапке страницы: на 1-м экране (state=plus) и на всех экранах, кроме 2-го (быстрые
     селекты) и 3-го (фильтры в шапке таблицы) */
  function isHeaderFilter() { return isScreen1() || (!colVariant() && screenState !== 'default'); }
  /* 1-й экран «Список документов — фильтр в шапке страницы» — состояние state=plus в этом же макете (отдельного файла нет):
     полосы с селектами над таблицей нет, применённые фильтры — чипсами под табами */
  function isScreen1() { return screenState === 'plus'; }
  var CF_COLS = { type: ['type'], status: ['status'], sup: ['sup'], rec: ['rec'], conc: ['conc'] };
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
  var STATUS_LABEL = { draft: 'Черновик', approval: 'На согласовании', posted: 'Проведён' };
  /* текст статуса для столбца «Статус» и поиска по нему: у удалённого документа — «Удалён» (как в админке) */
  function statusText(d) { return d.deleted ? 'Удалён' : (STATUS_LABEL[d.st] || 'Черновик'); }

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
    if (key === 'type') return d.t || '';
    if (key === 'status') return statusText(d);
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

  var stateAutoMenu = null;
  var quick = {};
  var quickPop = null;
  var quickKind = null;
  var screenState = 'default';
  var willPost = [];
  var cannot = [];
  /* выбранные чекбоксами документы: { _uid: true } — любые строки текущего видимого списка;
     lastCheckedUid — опора Shift-диапазона (последний чекбокс, отмеченный одиночным кликом/диапазоном) */
  var selectedIds = {};
  var lastCheckedUid = null;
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
      ok(filter.rec, d.rec) && ok(filter.conc, d.conc) && searchMatch(d);
  }
  function matches(d) {
    return matchesBase(d) && sumFilterMatch(d) && colSearchMatch(d) && (activeTab === 'deleted' ? !!d.deleted : !d.deleted);
  }
  function visible() { return docs.filter(matches); }
  function countVisibleFor(deleted) {
    return docs.filter(function (d) { return (!!d.deleted) === deleted && matchesBase(d); }).length;
  }
  /* 20.12.2026: чекбокс активен у каждой строки активного списка (кроме удалённых): проведённые
     документы просто не проводятся второй раз — это не ошибка; черновики инвентаризаций проводятся
     как обычные черновики. Удалённые документы массово не проводятся */
  function checkable(d) { return !d.deleted; }
  /* документ, участвующий в массовом проведении: любой не проведённый, кроме заблокированных в ЭДО
     (v37: любые типы и статусы; уже проведённые выбираются, но повторно не проводятся; про ЭДО)
     уведомления нет — такие документы просто не проводятся) */
  function postCandidate(d) { return !d.deleted && d.st === 'draft' && !d.edo; }
  /* у недоступного чекбокса удалённого документа подсказки нет (ревью спеки 25.12.2026: «Давай уберем подсказку») */
  function selectableDocs() { return visible().filter(checkable); }
  /* выбранные чекбоксами документы текущего видимого списка (ключ — уникальный _uid строки) */
  function selectedDocs() {
    return visible().filter(function (d) { return checkable(d) && !!selectedIds[d._uid]; });
  }
  function selectedCount() { return selectedDocs().length; }
  /* выбор — только ручной: фильтр, поиск и смена экрана строки лишь отбирают, чекбоксы сами ничего не
     отмечают. Смена отбора, поиск, переключение экрана и конец прогона сбрасывают отметки */
  function clearSelection() { selectedIds = {}; lastCheckedUid = null; }
  /* отметить все доступные документы видимого списка — действие чекбокса в шапке */
  function selectAllDocs() {
    visible().forEach(function (d) { if (checkable(d)) selectedIds[d._uid] = true; });
  }
  /* отмеченные документы пачки проведения (экран «прогресс»): ровно те, кто реально уходит в проведение —
     черновики с правом и без блокирующих проверок; в списке отмечено столько строк, сколько в снекбаре «Обработано N из M» */
  function selectPostableDocs() {
    visible().forEach(function (d) {
      if (postCandidate(d) && !d.noright && !d.block) selectedIds[d._uid] = true;
    });
  }
  /* Shift-диапазон по видимому порядку строк таблицы: все доступные строки от anchor до target
     включительно становятся отмечены. Возвращает false, если опоры уже нет в текущей выдаче. */
  function selectRangeByUids(anchorUid, targetUid) {
    var rows = document.querySelectorAll('#tbody .ds-table-content-row[data-uid]');
    var uids = [];
    for (var i = 0; i < rows.length; i++) uids.push(rows[i].getAttribute('data-uid'));
    var a = uids.indexOf(String(anchorUid));
    var b = uids.indexOf(String(targetUid));
    if (a < 0 || b < 0) return false;
    if (a > b) { var t = a; a = b; b = t; }
    for (var j = a; j <= b; j++) {
      var inp = document.querySelector('#tbody input[data-check-id="' + uids[j] + '"]');
      if (inp && !inp.disabled) selectedIds[uids[j]] = true;
    }
    return true;
  }
  /* выбранные документы, которые реально уйдут в проведение: не проведённые, с правом и без блокирующих ошибок */
  function selectedPostable() {
    return selectedDocs().filter(function (d) { return postCandidate(d) && !d.noright && !d.block; }).sort(byOrder);
  }
  /* выбранные документы, которые не будут проведены до запуска: нет права, блокирующая проверка,
     статус «На согласовании» (в выборке любые статусы — спека 192811002) */
  function selectedBlocked() {
    return selectedDocs().filter(function (d) {
      if (d.deleted || d.st === 'posted' || d.edo) return false;
      return d.st === 'approval' || !!d.noright || !!d.block;
    });
  }
  /* в выборке нечего проводить: все отмеченные уже проведены или заблокированы в ЭДО — кнопка «Провести» неактивна
     (критерий 18 спеки 192811002) */
  function nothingToPost() {
    var sel = selectedDocs();
    return sel.length > 0 && !sel.some(postCandidate);
  }
  /* нет права проведения ни на один из выбранных документов — кнопка «Провести» задизейблена
     и показывает подпись «Нет права для проведения» (спека 192811002) */
  function noRightSelected() {
    var cand = selectedDocs().filter(postCandidate);
    return cand.length > 0 && cand.every(function (d) { return !!d.noright; });
  }
  /* counter() (v37, сценарий 5) — сколько выбранных документов будет проведено сейчас (сама кнопка с 25.12.2026 без счётчика — «Провести»):
     за вычетом уже проведённых, ЭДО и заблокированных до запуска. Это НЕ «Выбрано: N».
     Во время прогона число заморожено: runBatch (реальный прогон) или willPost (демо-кадр).
     Принятая трактовка противоречия v37 — см. TZ-documents-common.md §4.1. */
  function counter() {
    if (runActive) return runBatch ? runBatch.length : willPost.length;
    return selectedPostable().length;
  }

  /* порядок проведения (постановка п.9): сначала складские движения, потом услуги; внутри — по дате */
  function dateKey(v) {
    var p = (v || '').split(' ')[0].split('.');
    return p.length === 3 ? p[2] + p[1] + p[0] : '';
  }
  function byOrder(a, b) {
    /* v37: инвентаризации — последними, по дате; внутри остальных — складские движения, затем услуги */
    if (!!a.inv !== !!b.inv) return a.inv ? 1 : -1;
    if (a.o !== b.o) return a.o - b.o;
    var ka = dateKey(a.d), kb = dateKey(b.d);
    return ka < kb ? -1 : (ka > kb ? 1 : 0);
  }
  /* блокирующие проверки документа: строка или массив — у документа может быть больше одного ограничения */
  function blockText(d) {
    if (!d || !d.block) return '';
    return Array.isArray(d.block) ? d.block.join('; ') : String(d.block);
  }
  function cannotWhy(d) {
    if (d && d.st === 'approval') return 'документ на согласовании';
    var bt = blockText(d);
    if (bt) return bt;
    return 'нет права на проведение';
  }
  /* ошибка сервера при проведении — документ попадает в «Не проведено» с указанием ошибки (критерий 11) */
  var FAIL_ERROR_WHY = 'ошибка при проведении: внутренняя ошибка сервера';
  /* предупреждение об отклонении цены от прайс-листа (не блокирует проведение) */
  function priceWarnText(d) {
    var w = d && d.priceWarn;
    if (!w) return '';
    var pct = w.list ? Math.round((w.doc - w.list) / w.list * 100) : 0;
    return 'Отклонение цены от прайс-листа: «' + w.item + '» — ' + fmt(w.doc) + ' против ' + fmt(w.list) +
      ' по прайс-листу (' + (pct > 0 ? '+' : '') + pct + ' %, допуск ' + w.tol + ' %)';
  }

  function filterOptions(kind) {
    if (kind === 'status') {
      return [{ v: 'draft', l: STATUS_LABEL.draft }, { v: 'approval', l: STATUS_LABEL.approval }, { v: 'posted', l: STATUS_LABEL.posted }];
    }
    var src = kind === 'type' ? 't' : kind === 'sup' ? 'sup' : kind === 'rec' ? 'rec' : kind === 'conc' ? 'conc' : 'st';
    return unique(docs.map(function (d) { return d[src]; })).map(function (v) { return { v: v, l: v }; });
  }
  function chipText(kind, value) {
    return kind === 'status' ? STATUS_LABEL[value] || value : value;
  }

  /* ── столбцы таблицы: сортировка, ширина, порядок, видимость (паттерны гайда Table) ──
     Общий список — 9 колонок (Номер первая, ЭДО последняя), порядок журнала: Номер · Тип документа ·
     Статус (отдельная колонка, сразу после «Тип документа») · Дата · Поставщик · Получатель · Сумма ·
     Концепция · ЭДО (заказчик 24.12.2026: «На номер должен идти первой колонкой, как и было ранее»).
     При выборе в фильтре «Тип документа» одного типа набор колонок — как в админ-панели для этого
     типа (см. TYPE_KEYS). */
  var COL_DEFS = {
    num: { title: 'Номер', cls: 'c-num', w: 96 },
    type: { title: 'Тип документа', cls: 'c-type', w: 180, adaptive: true },
    /* «Статус» — отдельная колонка сразу после «Тип документа», как в админке iikoWeb (ширина 120) */
    status: { title: 'Статус', cls: 'c-status', w: 120 },
    created: { title: 'Тип создания', cls: 'c-created', w: 140 },
    date: { title: 'Дата', cls: 'c-date', w: 140 },
    /* «Доп. инфо» (спека 192819044, PB-8576): состав документа; всегда видна, не сортируется */
    info: { title: 'Доп. инфо', cls: 'c-info', w: 200, sortable: false, adaptive: true },
    sup: { title: 'Поставщик', cls: 'c-sup', w: 152, adaptive: true },
    rec: { title: 'Получатель', cls: 'c-rec', w: 154, adaptive: true },
    from: { title: 'Со склада', cls: 'c-from', w: 150, adaptive: true },
    to: { title: 'На склад', cls: 'c-to', w: 150, adaptive: true },
    account: { title: 'Расходный счет', cls: 'c-account', w: 170, adaptive: true },
    revenue: { title: 'Счет выручки', cls: 'c-revenue', w: 160, adaptive: true },
    sum: { title: 'Сумма', cls: 'c-sum', w: 112, money: true },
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
  /* «Номер», «Тип документа» и «Статус» в настройках столбцов не редактируются: видны всегда (чекбокс
     отмечен и неактивен), без иконки перемещения (требование заказчика 17.12.2026).
     Перетаскивание колонок за шапку таблицы при этом доступно для всех колонок (заказчик 24.12.2026). */
  var LOCKED_COLS = { num: true, type: true, status: true, info: true };
  /* порядок колонок журнала: Номер первой (как было до 24.12.2026), дальше Тип документа · Статус,
     затем прежний порядок типа: «Тип создания», Дата, «Доп. инфо» (спека 192819044 — встаёт сразу после
     «Даты», см. placeInfoColumn), поставщик/склад, суммы, концепция, ЭДО */
  var GENERAL_KEYS = ['num', 'type', 'status', 'date', 'info', 'sup', 'rec', 'sum', 'conc', 'edo'];
  var TYPE_KEYS = {
    'Приходная накладная': ['num', 'type', 'status', 'created', 'date', 'info', 'sup', 'to', 'sumVat', 'vat', 'noVat', 'conc', 'edo'],
    'Расходная накладная': ['num', 'type', 'status', 'created', 'date', 'info', 'from', 'rec', 'sumVat', 'vat', 'noVat', 'conc'],
    'Возврат поставщику': ['num', 'type', 'status', 'date', 'info', 'from', 'rec', 'sum', 'conc'],
    'Возврат от покупателя': ['num', 'type', 'status', 'date', 'info', 'sup', 'to', 'sum', 'conc'],
    'Внутреннее перемещение': ['num', 'type', 'status', 'date', 'info', 'from', 'to', 'sum', 'conc'],
    'Акт списания': ['num', 'type', 'status', 'created', 'date', 'info', 'from', 'account', 'sum', 'conc'],
    'Акт приема услуг': ['num', 'type', 'status', 'created', 'date', 'info', 'sup', 'account', 'sumVat', 'vat', 'noVat', 'conc', 'edo'],
    'Акт оказания услуг': ['num', 'type', 'status', 'created', 'date', 'info', 'rec', 'revenue', 'sumVat', 'vat', 'noVat', 'conc'],
    'Акт приготовления': ['num', 'type', 'status', 'created', 'date', 'info', 'from', 'to', 'sum', 'conc'],
    'Акт реализации': ['num', 'type', 'status', 'created', 'date', 'info', 'from', 'revenue', 'sumVat', 'discount', 'vat', 'noVat', 'cost', 'conc', 'cash', 'session'],
    'Акт переработки': ['num', 'type', 'status', 'date', 'info', 'from', 'to', 'sum', 'conc'],
    'Акт разбора': ['num', 'type', 'status', 'date', 'info', 'from', 'to', 'sum', 'conc'],
    'Инвентаризация': ['num', 'type', 'status', 'date', 'info', 'from', 'to', 'surplus', 'shortage', 'diff', 'conc']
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
  var ADAPTIVE_COLS = { type: true, info: true, sup: true, rec: true, from: true, to: true, account: true, revenue: true };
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
  /* «Доп. инфо» всегда видна и стоит сразу после «Даты»; если «Дата» скрыта — сразу после «Номера»
     (спека 192819044): колонка не скрывается и не перетаскивается в другое место */
  function placeInfoColumn(list) {
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].key === 'info') { idx = i; break; }
    if (idx < 0) return list;
    var info = list.splice(idx, 1)[0];
    info.visible = true;
    var at = -1;
    for (var j = 0; j < list.length; j++) if (list[j].key === 'date' && list[j].visible) { at = j; break; }
    if (at < 0) for (var k = 0; k < list.length; k++) if (list[k].key === 'num') { at = k; break; }
    list.splice(at < 0 ? 0 : at + 1, 0, info);
    return list;
  }
  function ensureTemplate() {
    var key = activeTemplateKey();
    if (key === currentTemplate && cols.length) return;
    currentTemplate = key;
    if (!templateCols[key]) templateCols[key] = makeCols(templateKeys(key));
    cols = placeInfoColumn(templateCols[key]);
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
    if (key === 'status') return statusText(d);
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
  /* «Доп. инфо» (спека 192819044): состав документа — позиции через запятую в порядке позиций,
     без повторов названий; пустой состав — «—» */
  function infoItems(d) {
    var out = [];
    (d && d.items || []).forEach(function (v) {
      var s = String(v == null ? '' : v).trim();
      if (s && out.indexOf(s) === -1) out.push(s);
    });
    return out;
  }
  function infoText(d) {
    var list = infoItems(d);
    return list.length ? list.join(', ') : '—';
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
    if (key === 'info') return infoText(d);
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
      var nodes = document.querySelectorAll('#thead [data-col="' + col.key + '"], #tbody [data-col="' + col.key + '"]');
      Array.prototype.forEach.call(nodes, function (n) { colWidthStyle(n, col, grow); });
    });
  }

  /* ── выбор документов чекбоксами (гайд Table_DS, «Массовые действия над строками») ──
     Колонка выбора — первая, 44 px, служебная: её нет в «Столбцах», она не сортируется и не меняет ширину.
     Чекбокс активен у каждой строки активного списка (checkable): проведённые документы просто не проводятся
     второй раз (это не ошибка), черновики инвентаризаций проводятся; неактивен только у удалённых. */
  /* чекбокс в шапке: отмечает все документы списка; при частичном выборе — «минус» (indeterminate) */
  function checkAllCell() {
    var cell = el('div', 'ds-table-header-cell c-check');
    var dr = selectableDocs();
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
    inp.setAttribute('aria-label', 'Отметить все документы в списке');
    var allTip = locked ? 'Идёт проведение документов' : (!dr.length ? 'Нет документов для проведения'
      : (all ? 'Снять отметку со всех документов в списке' : 'Отметить все документы в списке'));
    if (!dr.length || locked) lab.setAttribute('data-hint', allTip); else lab.setAttribute('title', allTip);
    inp.setAttribute('title', allTip);
    inp.addEventListener('change', function () {
      if (runActive) { inp.checked = all; inp.indeterminate = sel > 0 && sel < dr.length; return; }
      var on = inp.checked;
      lastCheckedUid = null;
      selectableDocs().forEach(function (d) { if (on) selectedIds[d._uid] = true; else delete selectedIds[d._uid]; });
      render();
      var again = document.getElementById('checkAll');
      if (again && !again.disabled) again.focus();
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
    var stc = row.querySelector('.c-status');
    if (stc) {
      var nw = statusCell(d);
      while (stc.firstChild) stc.removeChild(stc.firstChild);
      while (nw.firstChild) stc.appendChild(nw.firstChild);
    }
  }
  function checkCell(d, can, isSel) {
    var td = el('div', 'ds-table-content-cell c-check');
    var locked = runActive;
    var lab = el('label', 'ds-checkbox' + ((!can || locked) ? ' ds-checkbox--disabled' : ''));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.setAttribute('data-check-id', d._uid);
    inp.setAttribute('aria-label', 'Выбрать документ № ' + d.n);
    inp.disabled = !can || locked;
    inp.checked = isSel;
    var tip = locked ? 'Идёт проведение документов'
      : (can ? (isSel ? 'Снять отметку' : 'Отметить для проведения') : '');
    /* у недоступного чекбокса удалённого документа подсказки нет (ревью спеки 25.12.2026: «Давай уберем подсказку»);
       подсказка остаётся только у заблокированного на время прогона чекбокса — DS Hint */
    if (locked) lab.setAttribute('data-hint', tip);
    else if (can) lab.setAttribute('title', tip);
    if (tip) inp.setAttribute('title', tip);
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

  /* подсказка у обрезанной ячейки «Доп. инфо»: полный состав (только если текст не влез) */
  function showInfoHint(cell) {
    var span = cell.querySelector('.ds-text-ui__list-item');
    if (!span || span.scrollWidth <= span.clientWidth + 1) return;
    var text = cell.getAttribute('data-info-full') || '';
    if (!text) return;
    var h = ensureCheckHint();
    h._text.textContent = text;
    h.hidden = false;
    var r = span.getBoundingClientRect();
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
      if (colVariant() && (CF_COLS[col.key] || col.key === 'sum')) {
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
  /* бейдж статуса — содержимое отдельной колонки «Статус» (после «Тип документа», как в админке iikoWeb) */
  function statusBadge(d) {
    var del = !!d.deleted;
    var posted = d.st === 'posted';
    var approval = d.st === 'approval';
    var badge = el('span', 'ds-status ds-status--text ' +
      (del || approval ? 'ds-status--neutral' : (posted ? 'ds-status--positive' : 'ds-status--warning')));
    if (!del) {
      var bt = blockText(d);
      if (bt) badge.setAttribute('title', bt);
      else if (d.priceWarn) badge.setAttribute('title', priceWarnText(d));
    }
    badge.appendChild(el('span', 'ds-status__label', statusText(d)));
    return badge;
  }
  function statusCell(d) {
    var td = el('div', 'ds-table-content-cell c-status');
    var box = el('div', 'ds-table-content-cell__element');
    box.appendChild(statusBadge(d));
    td.appendChild(box);
    return td;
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
    var chk = el('div', 'ds-table-content-cell c-check');
    var sico = el('span', 'ds-icon-size ds-icon-size--5x mp-frow__ico');
    sico.setAttribute('aria-hidden', 'true');
    sico.appendChild(el('span', 'material-icons', 'search'));
    chk.appendChild(sico);
    row.appendChild(chk);
    vis.forEach(function (col) {
      var grow = col.key === growKey;
      var searchable = colSearchable(col.key);
      var cell = el('div', 'ds-table-content-cell mp-frow__cell ' + col.cls +
        (searchable ? ' ds-element-form-field ds-element-form-field--input-cell mp-frow__cell--input' : ' mp-frow__cell--empty'));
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
    var act = el('div', 'ds-table-content-cell c-actions');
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
      var isSel = can && !!selectedIds[d._uid];
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') +
        (isSel ? ' ds-table-content-row--selected' : ''));
      row.setAttribute('data-uid', d._uid);
      row.appendChild(checkCell(d, can, isSel));
      vis.forEach(function (col, idx) {
        var grow = col.key === growKey;
        var td;
        if (col.key === 'type') {
          td = tableCell(col.cls, d.t, false, false);
        } else if (col.key === 'status') {
          td = statusCell(d);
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
          if (col.key === 'info') {
            /* состав одной строкой с обрезкой; полный состав — в подсказке Hint при наведении */
            td.classList.add('mp-info-cell');
            td.setAttribute('data-info-full', infoText(d));
          }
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
      /* пустое состояние — единый канон раздела: иллюстрация 194×120 и один текст по центру */
      var hasQ = !!normSearch(searchQuery).trim();
      var hasF = anyFilterActive();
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
      tableEmptyState(tb, 'empty-search.svg', emptyText);
    }

    updateCounters(rows);
    updateQuickFields();
    updateFilterDot();
    updatePageChips();
    syncTableSticky();
    syncTableHeader();
    cdSyncListShip();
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
  /* бейдж на иконке фильтра в шапке — только по тем фильтрам, что реально выбираются в панели
     «Фильтры» (тип документа, статус, поставщик, получатель): «Сумма», «Концепция» и поиск
     по столбцу в панели не выбираются и бейдж не зажигают (заказчик 28.12.2026) */
  function headerFilterActive() {
    return PANEL_FILTERS.some(function (q) { return filter[q.kind] && filter[q.kind].length > 0; });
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
  /* применённые фильтры под табами (первый экран): по чипсу на каждый активный фильтр;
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
    host.hidden = !any || (!colVariant() && selectedCount() > 0);
  }
  function colFilterActive(key) {
    if (key === 'sum') return sumFilterActive();
    var kinds = CF_COLS[key] || [];
    return kinds.some(function (k) { return filter[k].length > 0; });
  }

  /* точки на обеих кнопках «Все фильтры» (в полосе и в шапке) — по одному и тому же правилу:
     зажигаются, только если выбрано то, что есть в самой панели «Фильтры» */
  function updateFilterDot() {
    var dot = document.getElementById('filterDot');
    if (dot) dot.hidden = !headerFilterActive();
    var dotHeader = document.getElementById('filterDotHeader');
    if (dotHeader) dotHeader.hidden = !headerFilterActive();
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
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    clearSelection();
    render();
  }

  /* причина, по которой кнопка «Провести» недоступна: различаем «ничего не отмечено» и «документов нет» */
  function postDisabledReason() {
    if (runActive) return 'Идёт проведение документов';
    if (noRightSelected()) return 'Нет права для проведения';
    if (selectedCount() > 0) {
      if (nothingToPost()) {
        var sel = selectedDocs();
        return sel.every(function (d) { return d.st === 'posted'; })
          ? 'Выбраны только проведённые документы — проводить нечего'
          : 'Нет документов для проведения';
      }
      return '';
    }
    if (visible().some(postCandidate)) return 'Отметьте документы для проведения';
    return 'Нет документов для проведения';
  }
  function updateCounters(rows) {
    var sel = selectedCount();
    var btn = $('#btnPost');
    var btnLabel = btn.querySelector('.ds-btn__label');
    /* кнопка без счётчика — просто «Провести» (ревью спеки 25.12.2026: «Давай оставим кнопку провести без счетчика, просто "Провести"») */
    if (btnLabel) btnLabel.textContent = 'Провести';
    btn.disabled = sel === 0 || noRightSelected() || runActive || nothingToPost();
    btn.title = postDisabledReason();
    /* полоса table-header-actions — два варианта, как в организме: вариант 2 показывается ВМЕСТО варианта 1.
       N = 0 — подпись «Фильтры:» и фильтры; кнопки действия нет.
       N > 0 — фильтры скрыты, слева «Выбрано: N ✕», справа кнопка «Провести» */
    var hasSel = sel > 0;
    var headerFilter = isHeaderFilter();
    var info = document.getElementById('selInfo');
    if (info) info.hidden = !hasSel;
    var ff = document.getElementById('filterFields');
    var restoreFilters = false;
    if (ff) {
      var wasHidden = ff.hidden;
      ff.hidden = hasSel || headerFilter;
      /* вернулись из режима выделения к фильтрам — перемерить ширину полей (пока были скрыты, её не измерить);
         мерим в конце: сначала прячем кнопку действия, иначе .tha__right ещё занимает ширину */
      restoreFilters = wasHidden && !hasSel && !headerFilter;
    }
    var listTitle = document.getElementById('listTitle');
    if (listTitle) listTitle.hidden = hasSel || headerFilter;
    /* кнопка-иконка «Все фильтры» в шапке страницы есть на всех экранах (заказчик 24.12.2026) */
    var hdrFilters = document.getElementById('btnHeaderFilters');
    if (hdrFilters) hdrFilters.hidden = false;
    var tha = document.getElementById('tblBar') || document.querySelector('.tha');
    if (tha) {
      tha.classList.toggle('tha--selection', hasSel);
      /* в режиме фильтра в шапке (как на 1-м экране) полоса появляется с применёнными фильтрами или
         выделением; на 2-м и 3-м экранах остаётся как была */
      if (headerFilter) tha.hidden = !hasSel && !anyFilterActive();
      else tha.hidden = false;
    }
    var sc = document.getElementById('selCount');
    if (sc) sc.textContent = sel;
    var clr = document.getElementById('btnClearSel');
    if (clr) clr.hidden = !hasSel;
    /* кнопка проведения показывается при любом выбранном документе (даже если M = 0); при активных
       фильтрах-чипсах и выборе пусто кнопки в полосе нет */
    btn.hidden = !hasSel;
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

  /* ── правая панель «Фильтры» — organisms.documents.filter-panel (профиль journal-extended):
       поля «Тип документа», «Статус», «Поставщик», «Получатель» с чекбоксами, пунктом «Все»,
       крестиком сброса в поле и плавающей подписью — один блок ДС на всех страницах журнала. */
  var PANEL_FIELD_KINDS = { documentType: 'type', status: 'status', supplier: 'sup', recipient: 'rec' };
  function filtersPanel() { return document.getElementById('filtersPanel'); }
  function panelOptions() {
    var out = {};
    Object.keys(PANEL_FIELD_KINDS).forEach(function (fid) {
      out[fid] = filterOptions(PANEL_FIELD_KINDS[fid]).map(function (o) { return { value: o.v, label: o.l }; });
    });
    return out;
  }
  function panelValues() {
    var out = {};
    Object.keys(PANEL_FIELD_KINDS).forEach(function (fid) { out[fid] = (filter[PANEL_FIELD_KINDS[fid]] || []).slice(); });
    return out;
  }
  function initFiltersBlock() {
    var host = filtersPanel();
    if (!host || !window.DocumentsFilterPanel) return;
    window.DocumentsFilterPanel.apply(host, { profile: 'journal-extended', options: panelOptions(), values: panelValues() });
    host.addEventListener('documents-filters-apply', function (e) {
      var v = (e.detail && e.detail.values) || {};
      Object.keys(PANEL_FIELD_KINDS).forEach(function (fid) { filter[PANEL_FIELD_KINDS[fid]] = (v[fid] || []).slice(); });
      clearSelection();
      render();
      syncPanelTop();
    });
    host.addEventListener('documents-filters-reset', function () {
      KINDS.forEach(function (k) { filter[k] = []; });
      closeQuickPop();
      clearSelection();
      render();
      syncPanelTop();
    });
    host.addEventListener('filter-panel-apply', function () { syncPanelTop(); });
    host.addEventListener('filter-panel-cancel', function () { syncPanelTop(); });
    host.addEventListener('filter-panel-reset', function () { syncPanelTop(); });
    host.addEventListener('right-panel-close', function () { syncPanelTop(); });
  }
  function openFiltersPanel() {
    var host = filtersPanel();
    if (runActive || !host || !window.DocumentsFilterPanel) return;
    closeQuickPop();
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    var container = document.getElementById('panel') || document.querySelector('.panel');
    if (container && host.parentElement !== container) container.appendChild(host);
    syncPanelTop();
    /* список значений полей (типы, поставщики, получатели) — из текущих данных, поэтому пере-применяем блок при открытии */
    window.DocumentsFilterPanel.apply(host, { profile: 'journal-extended', options: panelOptions(), values: panelValues() });
    window.DocumentsFilterPanel.open(host);
    syncPanelTop();
  }
  function closeFiltersPanel() {
    var host = filtersPanel();
    if (host && window.FilterPanel && window.FilterPanel.isOpen && window.FilterPanel.isOpen(host)) {
      window.FilterPanel.close(host, 'state');
    }
  }
  function resetAllFilters() {
    if (runActive) return;
    KINDS.forEach(function (k) { filter[k] = []; });
    closeQuickPop();
    var host = filtersPanel();
    if (host && window.DocumentsFilterPanel) window.DocumentsFilterPanel.setValues(host, panelValues());
    clearSelection();
    render();
  }
  function clearFilters() {
    KINDS.forEach(function (kind) { filter[kind] = []; });
    closeQuickPop();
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
  function tableHead() {
    var row = el('div', 'ds-table-header-row');
    ['Документ', 'Дата', 'Сумма'].forEach(function (t, i) {
      var c = el('div', 'ds-table-header-cell ' + ['mp-c-doc', 'mp-c-date', 'mp-c-sum'][i]);
      c.appendChild(el('span', 'ds-table-header-cell__label', t));
      row.appendChild(c);
    });
    return row;
  }
  /* выравнивание колонок как в обычной таблице: ширину даты и суммы берём по самой широкой ячейке
     и ставим одинаковой во всех строках и во всех таблицах диалога (в ДС ячейка width: fit-content — колонки не связаны) */
  function alignDialogTables() {
    var rows = [];
    [].slice.call(document.querySelectorAll('#ovSummary:not([hidden]) .mp-dlg-tbl')).forEach(function (t) {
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
    /* syncPanelTop меняет размеры/разметку кадра — из колбэка ResizeObserver откладываем в rAF,
       иначе Chrome ругается «ResizeObserver loop completed with undelivered notifications» */
    if (!layoutObserver) layoutObserver = new ResizeObserver(function () {
      if (layoutRaf) return;
      layoutRaf = requestAnimationFrame(function () { layoutRaf = 0; syncPanelTop(); });
    });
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
      btnPost.disabled = runActive || noRightSelected() || selectedCount() === 0 || nothingToPost();
      btnPost.title = postDisabledReason();
    }
  }
  function run() {
    if (runActive) return;                 /* повторное нажатие во время операции игнорируется */
    closeQuickPop();
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    /* состав пачки фиксируется на момент запуска: фильтры и повторные клики его не меняют */
    var batch = willPost.slice();
    var batchCannot = cannot.slice();
    var total = batch.length;
    if (!total) {
      /* проводить нечего: все выбранные — непроводимые (нет права / блокирующая проверка) —
         сразу показываем итог «Проведено 0, не проведено N» с причинами */
      if (batchCannot.length) finish([], undefined, batch, batchCannot);
      return;
    }
    runActive = true;
    runBatch = batch;
    unlockRunUi();
    lockRunUi();
    render();
    syncRunButtons();
    showSnackLoading(0, total, 0);

    if (runTimer) clearInterval(runTimer);
    if (runFinishTimer) { clearTimeout(runFinishTimer); runFinishTimer = null; }
    var processed = 0, posted = 0, failed = [], skipped = [];
    runTimer = setInterval(function () {
      var d = batch[processed];
      processed++;
      if (d && d.failRun) {
        /* документ уже проведён другим пользователем — повторно не проводится, в поп-апе не показывается
           (критерий 16); в списке и в сводке отражается как проведённый (постановка п.8) */
        d.st = 'posted';
        skipped.push(d);
        posted++;
      } else if (d && d.failError) {
        failed.push({ d: d, why: FAIL_ERROR_WHY });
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
        runFinishTimer = setTimeout(function () { runFinishTimer = null; finish(failed, undefined, batch, batchCannot, skipped); }, 400);
      }
    }, 240);
  }

  function finish(failed, persist, batch, batchCannot, skipped) {
    runActive = false;
    runBatch = null;
    unlockRunUi();
    batch = batch || willPost;
    batchCannot = batchCannot || cannot;
    skipped = skipped || [];
    /* после прогона выбор пустой: непроведённые повторно не отмечаются (заказчик 21.12.2026) */
    clearSelection();
    render();
    /* уже проведённые другим пользователем (skipped) отражаются как проведённые — входят в «Проведено» */
    var posted = batch.length - failed.length;
    var notDone = batchCannot.length + failed.length;
    /* итоговая сводка — molecules.documents.alert-dialog (профиль result): описание и слот content */
    var sumHostEl = summaryHost();
    if (sumHostEl && window.DocumentsAlertDialog) {
      window.DocumentsAlertDialog.open(sumHostEl, { profile: 'result', description: 'Проведено ' + posted + ', не проведено ' + notDone + '.' });
      var body = summaryContent();
      if (body) {
        body.innerHTML = '';
        if (failed.length || batchCannot.length) {
          /* 18.12.2026: все непроведённые — в одну таблицу (без отдельных блоков «при выполнении» и «до запуска»).
             28.12.2026: заголовок «Не проведено — N» убран — количество непроведённых уже есть в сводке
             «Проведено N, не проведено M» (заказчик: «у нас два раза написано не проведено» — вторая надпись лишняя) */
          var sect = el('div', 'mp-dlg-sect');
          var tbl = el('div', 'mp-dlg-tbl');
          tbl.appendChild(tableHead());
          failed.forEach(function (f) {
            tbl.appendChild(tRow(f.d.t + ' № ' + f.d.n + ' · ' + f.d.rec, shortDate(f.d.d), fmt(f.d.s), 'Не проведён: ' + f.why, null, priceWarnText(f.d)));
          });
          batchCannot.forEach(function (d) {
            tbl.appendChild(tRow(d.t + ' № ' + d.n + ' · ' + d.rec, shortDate(d.d), fmt(d.s), 'Не проведён: ' + cannotWhy(d), null, priceWarnText(d)));
          });
          sect.appendChild(tbl);
          body.appendChild(sect);
        } else {
          body.appendChild(el('div', 'ds-text-body-s-14-normal-regular', 'Все документы проведены.'));
        }
      }
      setTimeout(syncSummaryScroll, 60);
    }
    /* на странице с полосой снекбар не используется: полоса доходит до 100 % и уходит.
       В демо-экранах итога (сводка, часть без права, 50 непроведённых) снекбар не показываем —
       итог уже в поп-апе (заказчик 29.12.2026: «Снекбар на 3, 4, 5 экранах убрать нужно») */
    if (runProgressMode && setRunProgress(batch.length, batch.length, posted)) {
      setTimeout(hideRunProgress, 900);
    } else if (persist !== false) {
      showSnackResult((posted === 1 ? 'Проведён 1 документ' : 'Проведено ' + posted + ' ' + plural(posted, ['документ', 'документа', 'документов']))
        + (notDone ? ', не проведено ' + notDone : ''), persist, undefined, notDone ? 'warning' : 'success');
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
  function showSnackResult(text, persist, duration, status) {
    snackShow({
      kind: 'single', title: text, status: status || 'success', spin: false,
      duration: persist ? 0 : (duration || 5000)
    });
  }
  function hideSnack() {
    var host = document.getElementById('snack');
    if (host && window.Snackbar) window.Snackbar.hide(host);
  }

  /* ── итоговая сводка — molecules.documents.alert-dialog (профиль result) ────────────────────
     Заголовок, кнопка «Закрыть» и слот content — в блоке; описание и содержимое передаёт страница. */
  function summaryHost() { return document.getElementById('ovSummary'); }
  function summaryContent() {
    var h = summaryHost();
    return h ? h.querySelector('[data-ad-slot="content"]') : null;
  }
  function summaryIsOpen() {
    var h = summaryHost();
    return !!(h && h.isConnected !== false && h.querySelector('.ad__dialog') && !h.hidden);
  }
  function syncSummaryScroll() {
    var h = summaryHost();
    if (!h || h.hidden) return;
    alignDialogTables();
    var dlg = h.querySelector('.ds-dialog-view');
    var slot = summaryContent();
    if (dlg && slot) dlg.classList.toggle('is-scroll', slot.scrollHeight > slot.clientHeight + 1);
  }
  function closeSummary() {
    var h = summaryHost();
    if (!h || !window.DocumentsAlertDialog) return;
    window.DocumentsAlertDialog.close(h, 'close');
  }
  function bindSummaryDialog() {
    if (window.__mpSummaryScrollBound) return;
    window.__mpSummaryScrollBound = true;
    window.addEventListener('resize', syncSummaryScroll);
  }

  /* ── состояния экрана ──────────────────────────────────────────────────── */
  function prepareRun() {
    willPost = selectedPostable();
    cannot = selectedBlocked();
  }

  /* 10-й экран: кнопка «Провести» — в шапке страницы, в группе кнопок рядом с «Обновить»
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
      /* крестик «Очистить выбор» — после кнопки «Провести» */
      if (clr) actions.insertBefore(clr, anchor);
    } else {
      if (btn.parentNode !== home) home.appendChild(btn);
      if (clr && selAfter && clr.parentNode !== selAfter) selAfter.appendChild(clr);
    }
  }

  /* экран «Список документов — выбраны черновики»: те же 9 черновиков пачки проведения, что и на экране
     «прогресс» (510007, 510061, 510055, 510265, 510259, 510044, 510206, 510154, 510004) — «Выбрано: 9»,
     кнопка «Провести», проведение ещё не запущено; экран 3 — продолжение экрана 2 */
  function selectSomeDocs() { selectPostableDocs(); }
  /* «нет права ни на один из выбранных»: отмечен черновик, на тип которого права нет (510271) */
  function selectNoRightDocs() {
    docs.forEach(function (d) { if (checkable(d) && !d.deleted && d.st === 'draft' && d.noright) selectedIds[d._uid] = true; });
  }
  /* «выбраны только проведённые»: два проведённых документа (510291, 510108) — кнопка «Провести» неактивна */
  function selectPostedDocs() {
    ['510291', '510108'].forEach(function (num) {
      docs.forEach(function (d) { if (checkable(d) && !d.deleted && d.st === 'posted' && d.n === num) selectedIds[d._uid] = true; });
    });
  }
  /* демо-состояние «часть выбранных без права» (ревью спеки 25.12.2026): два черновика с правом (510265, 510259)
     и один без права (510271) */
  function selectPartRightsDocs() {
    ['510265', '510259', '510271'].forEach(function (num) {
      docs.forEach(function (d) { if (checkable(d) && d.st === 'draft' && d.n === num) selectedIds[d._uid] = true; });
    });
  }
  /* демо «много непроведённых» (ревью спеки 25.12.2026: «Как будет выглядеть поп-ап, если непроведённых
     документов будет, например, 50?»): в пачке 60 документов — 10 проведено, 50 не проведено
     (25 с ошибкой при проведении, 15 с двумя блокирующими проверками, 10 — нет права) */
  function buildManyNotDone() {
    var failed = [], cannot = [], batch = [];
    var types = ['Приходная накладная', 'Расходная накладная', 'Возврат поставщику', 'Акт списания', 'Инвентаризация'];
    var recs = ['Склад Авроры_211', 'Склад кухни', 'Бар', 'Новый склад Мишаня', 'Точка «Пушкина»'];
    for (var i = 1; i <= 50; i++) {
      var doc = {
        t: types[i % types.length], n: String(511000 + i), rec: recs[i % recs.length],
        d: ('0' + ((i % 28) + 1)).slice(-2) + '.' + ('0' + ((i % 12) + 1)).slice(-2) + '.2026 10:00',
        s: Math.round((120 + i * 37.5) * 100) / 100
      };
      if (i <= 25) {
        failed.push({ d: doc, why: FAIL_ERROR_WHY });
        batch.push(doc);
      } else if (i <= 40) {
        doc.block = ['не заполнено количество в строке «' + (i % 2 ? '1 Котлета Гамбургер п/ф' : 'Сахар') + '»', 'не выбран товар поставщика'];
        cannot.push(doc);
      } else {
        doc.noright = true;
        cannot.push(doc);
      }
    }
    for (var j = 1; j <= 10; j++) batch.push({ t: types[j % types.length], n: String(511100 + j), rec: recs[j % recs.length], d: '01.12.2026 09:00', s: 1000 + j * 10 });
    return { failed: failed, cannot: cannot, batch: batch };
  }

  function applyState(id, fromStory) {
    if (CD_STATES[id] && !fromStory) { cdApplyState(id); return; }
    if (cdView.on) cdClosePage();
    storyCancelRun();
    /* проверки перед проведением нет (заказчик 20.12.2026: «Не будет проверки перед проведением вообще») —
       старые ссылки ?state=check|panel открывают список */
    if (id === 'check' || id === 'panel') id = 'plus';
    runProgressMode = id === 'progressbar';
    screenState = id;
    var colStates = { colfilter: 1, sumfilter: 1, sumzero: 1, sumrange: 1, combined: 1, rowfilter: 1, search: 1, searchzero: 1 };
    document.body.classList.toggle('mp-colfilter', !!colStates[id]);
    document.body.classList.toggle('mp-hdr-filters', isHeaderFilter());
    syncPostButton();
    if (!fromStory) stopStory();
    if (STORY[id] || id === 'story') { startStory(STORY[id] ? id : STORY_DEFAULT); return; }
    cloneData();
    activeTab = 'active';
    syncTabs();
    searchQuery = '';
    if (searchUi) searchUi.reset();
    willPost = [];
    cannot = [];
    clearFilters();
    resetSumFilter();
    colSearchQ = {};
    /* экран 7 «нет документов для проведения под фильтром»: показываем проведённые — фильтр «Статус: Проведён» */
    if (id === 'empty') filter.status = ['posted'];
    clearSelection();
    /* экраны «прогресс» и «итог» продолжают экран 2: одна и та же пачка — 9 черновиков, которые реально
       уходят в проведение (при выборе всех 27 в пачку всё равно попадают только они) */
    if (id === 'progress' || id === 'progressbar' || id === 'summary') selectPostableDocs();
    /* «выбраны черновики»: 9 отмеченных черновиков — «Выбрано: 9», кнопка «Провести», проведение не запущено */
    if (id === 'selected') selectSomeDocs();
    /* «нет права проведения»: отмечен документ, на тип которого права нет (510271) — кнопка недоступна, подсказка «Нет права для проведения» */
    if (id === 'norights') selectNoRightDocs();
    /* «выбраны только проведённые»: кнопка «Провести» неактивна — проводить нечего (критерий 18) */
    if (id === 'postedonly') selectPostedDocs();
    closeColMenu();
    closeCreateMenu();
    closeColFilterMenu();
    closeFiltersPanel();
    closeSummary();
    hideSnack();
    hideRunProgress();
    if (id === 'sumzero') sumFilter = { zero: true, from: null, to: null, fromRaw: '', toRaw: '' };
    if (id === 'sumrange') sumFilter = { zero: false, from: 5000, to: null, fromRaw: '5 000', toRaw: '' };
    if (id === 'combined') { filter.sup = ['Магнит']; sumFilter = { zero: false, from: 1000, to: null, fromRaw: '1 000', toRaw: '' }; }
    render();
    if (id === 'search' || id === 'searchzero' || id === 'combined') {
      var q = (id === 'search' || id === 'combined') ? 'лосось' : '0';
      if (searchUi) { searchUi.open(); searchUi.set(q, true); }
    } else if (id === 'sumfilter') {
      openStateFilterMenu('sumfilter');
    }

    if ((id === 'progress' || id === 'progressbar') && selectedCount()) {
      /* кадр загрузки: снекбар ДС со счётчиком и полосой, без автозавершения; на время показа
         проведение считается активным — кнопка «Провести» недоступна */
      prepareRun();
      runActive = true;
      lockRunUi();
      var shown = Math.max(1, Math.round(willPost.length * 0.44));
      var done = 0;
      willPost.slice(0, shown).forEach(function (d) {
        /* документ с ошибкой при проведении остаётся черновиком — на экране «итог» он в «Не проведено» */
        if (d.failError) return;
        d.st = 'posted';
        done++;
      });
      render();
      showSnackLoading(shown, willPost.length, done);
    } else if (id === 'summary' && selectedCount()) {
      prepareRun();
      var failed = [], skipped = [];
      willPost.forEach(function (d) {
        /* уже проведён другим пользователем — в поп-апе не показывается, в списке отражается как проведённый */
        if (d.failRun) { d.st = 'posted'; skipped.push(d); }
        else if (d.failError) failed.push({ d: d, why: FAIL_ERROR_WHY });
        else d.st = 'posted';
      });
      render();
      finish(failed, false, willPost, cannot, skipped);
    } else if (id === 'partrights') {
      /* ревью спеки 25.12.2026: право есть только на часть выбранных — документ без права не проводится
         и попадает в «Не проведено» с причиной «нет права на проведение» */
      selectPartRightsDocs();
      render();
      prepareRun();
      willPost.forEach(function (d) { d.st = 'posted'; });
      render();
      finish([], false);
    } else if (id === 'summary-many') {
      /* ревью спеки 25.12.2026: поп-ап итога с 50 непроведёнными документами */
      var many = buildManyNotDone();
      finish(many.failed, false, many.batch, many.cannot);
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
  function closeColMenu() { var h = menuHost('colMenu'); if (h && window.Menu) window.Menu.close(h); }
  function closeCreateMenu() { var h = menuHost('createMenu'); if (h && window.Menu) window.Menu.close(h); }
  function closeColFilterMenu() { var h = menuHost('cfMenu'); if (h && window.Menu) window.Menu.close(h); }
  function sumHost() { return document.getElementById('sumMenu'); }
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
     по кнопке (неактивна, пока ничего не изменили); закрытие без «Применить» отбрасывает правки */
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
      checkable: true, search: true, searchPick: true, selectAll: true, groupDividers: true, markChecked: true,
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

function sumChipLabel() {
    if (sumFilter.zero) return 'Сумма: Нулевая';
    var from = String(sumFilter.fromRaw || (sumFilter.from !== null ? sumFilter.from : '')).trim();
    var to = String(sumFilter.toRaw || (sumFilter.to !== null ? sumFilter.to : '')).trim();
    if (from && to) return 'Сумма: ' + from + '–' + to;
    if (from) return 'Сумма: от ' + from;
    if (to) return 'Сумма: до ' + to;
    return 'Сумма';
  }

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
      cf.addEventListener('menu-close', function () { cf.__cfAnchor = null; });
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
    /* перетаскивание колонок за шапку: любую колонку таблицы можно взять и перенести
       (заказчик 24.12.2026: «потянуть за колонку и её перетащить»); порядок — тот же, что у меню «Столбцы» */
    if (window.DSPatterns && window.DSPatterns.colDrag) {
      window.DSPatterns.colDrag.register('tbl', {
        move: function (key, targetKey, before) {
          var order = cols.map(function (c) { return c.key; });
          var from = order.indexOf(key), ti = order.indexOf(targetKey);
          if (from < 0 || ti < 0) return;
          order.splice(from, 1);
          ti = order.indexOf(targetKey);
          order.splice(before ? ti : ti + 1, 0, key);
          var next = [];
          order.forEach(function (k) {
            for (var i = 0; i < cols.length; i++) if (cols[i].key === k) { next.push(cols[i]); return; }
          });
          cols = next;
          templateCols[currentTemplate || activeTemplateKey()] = cols;
          if (sortState && !colByKey(sortState.key)) sortState = null;
          render();
        }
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
  var story = { on: false, i: 0, timer: null, paused: true, stepId: 0, id: 'story-post' };
  /* Экраны story по ролям — сценарий клиента (PB-8431, PB-8658, спека 192811002); роль в источниках
     не названа («сценарий клиента») — так и пишем. */
  var STORY = {
    'story-post': {
      role: 'Клиент', title: 'Массово провести черновики',
      goal: 'провести нужные черновики, не заходя в каждый',
      steps: [
        { ms: 2400, cue: 'Документы: в списке любые типы и статусы',
          run: function () { storyReset(); } },
        { ms: 3000, cue: 'Отметить черновики чекбоксами — «Выбрано: 9», кнопка «Провести»',
          run: function () { storySelectSome(); } },
        { ms: 3600, cue: 'Запуск проведения сразу по кнопке «Провести» — прогресс по документам',
          run: function (instant) { if (instant) { storyProgress(); return; } storyClick('#btnPost'); } },
        { ms: 3600, cue: 'Итог прогона: что проведено, что нет и почему',
          run: function (instant) {
            if (instant) { storySummary(); return; }
            if (!summaryIsOpen()) storySummary();
          } },
        { ms: 2800, cue: 'Статусы в списке обновляются без перезагрузки',
          run: function (instant) {
            if (instant && !summaryIsOpen()) storySummary();
            storyClick('#ovSummary [data-ad-action="close"]');
            /* итоговый снекбар сводки не тянется в следующие пункты прогона */
            hideSnack();
          } },
        { ms: 3000, cue: 'Отбор по типу документа — фильтр лишь отбирает строки, отметки сброшены',
          run: function () { storyQuickFilter('type', 'Приходная накладная'); } },
        { ms: 3000, cue: 'Пустой отбор — кнопки проведения нет',
          run: function () { storyQuickFilter('status', 'posted'); } },
        { ms: 2800, cue: 'Без права проведения кнопка недоступна',
          run: function () { applyState('norights', true); } },
        { ms: 3400, cue: 'Чекбокс шапки «Выбрать все» — «Выбрано: 27»: в проведение идут только черновики без ЭДО и блокирующих проверок',
          run: function () { storySelectAll(); } }
      ]
    },
    'story-search': {
      role: 'Бухгалтер', title: 'Найти документ в списке',
      goal: 'найти документ по товару, поставщику или сумме, не перебирая список',
      steps: [
        /* PB-8598, PB-8596, PB-8576 */
        { ms: 2600, cue: 'Поиск «лосось» — список отфильтрован по составу позиций',
          run: function () { storySearchReset(); storySearch('лосось'); } },
        { ms: 2400, cue: 'Очистить крестиком — список вернулся, поле закрылось',
          run: function () { storySearchReset(); storySearch('лосось'); storyClick('.hc-search__clear'); storyClick('.hc-search__close'); } },
        { ms: 2600, cue: 'Поиск «0» — только документы с нулевой суммой',
          run: function () { storySearchReset(); storySearch('0'); } },
        { ms: 2800, cue: 'Меню «Сумма»: «Нулевая сумма» — только нулевые документы',
          run: function () { storySumFilter({ zero: true }); } },
        { ms: 3000, cue: 'Меню «Поставщик»: поиск по подстроке → клик по значению применяет фильтр',
          run: function () { storySupplierFilter('маг', 'Магнит'); } },
        { ms: 2800, cue: 'Меню «Сумма»: От = 5 000 — суммы от 5 000',
          run: function () { storySumFilter({ from: '5 000' }); } },
        { ms: 3200, cue: 'Поиск «лосось» + поставщик + сумма — отбор по И',
          run: function () { storyCombined(); } },
        { ms: 2600, cue: 'Пустой результат — «По запросу ничего не найдено»',
          run: function () { storySearchReset(); storySearch('абракадабра'); } }
      ]
    }
  };
  var STORY_DEFAULT = 'story-post';
  function storyById(id) { return STORY[id] || STORY[STORY_DEFAULT]; }
  function storySteps() { return storyById(story.id).steps; }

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
function storySupplierFilter(substr, value) {
    storySearchReset();
    storyOpenFilterMenu('sup');
    var h = document.getElementById('cfMenu');
    if (!h || !window.Menu) return;
    window.Menu.setQuery(h, substr);
    var item = h.querySelector('.ds-menu-item[data-mn-key="sup:' + value + '"]');
    if (item) item.click();
  }
function storySumFilter(opts) {
    storySearchReset();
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
function storyCombined() {
    storySearchReset();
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

  function storyRail() { return document.querySelector('.mp-rail'); }

  /* прогон документов идёт своим таймером: при переходе по шагам и смене экрана его снимаем */
  function storyCancelRun() {
    if (runTimer) { clearInterval(runTimer); runTimer = null; }
    if (runFinishTimer) { clearTimeout(runFinishTimer); runFinishTimer = null; }
    runActive = false;
    runBatch = null;
    unlockRunUi();
  }
  /* прогон сценариев идёт на том же экране списка, что и остальные экраны копии: 1-й экран
     «Список документов — фильтр в шапке страницы» (state=plus), а не старый список с полосой быстрых фильтров */
  function storyReset() { storyCancelRun(); applyState('plus', true); }
  /* сценарий поиска идёт в раскладке «фильтры в шапке таблицы» (colfilter), а не в полосе быстрых фильтров */
  function storySearchReset() { storyCancelRun(); applyState('colfilter', true); }
  /* конечное состояние реального прогона — та же сводка «Проведено 7, не проведено 5» */
  function storySummary() { storyCancelRun(); applyState('summary', true); }
  /* отметить все документы списка — как клик по чекбоксу в шапке: «Выбрано: 27» */
  function storySelectAll() { storyReset(); clearSelection(); selectAllDocs(); render(); }
  /* выбор нескольких документов: 9 черновиков пачки проведения — в шапке «минус», «Выбрано: 9», кнопка «Провести» */
  function storySelectSome() {
    storyReset();
    clearSelection();
    selectPostableDocs();
    render();
  }
  /* кадр хода проведения: снекбар «Проведение документов · Обработано N из 9 · проведено K · P %» */
  function storyProgress() { storyCancelRun(); applyState('progress', true); }
  function storyClick(sel) { var e = document.querySelector(sel); if (e) e.click(); }
  /* значение фильтра выбирается теми же кликами, что у пользователя. На 1-м экране (фильтр в шапке
     страницы) фильтры живут в правой панели «Фильтры»: открыть панель, раскрыть поле, отметить значение,
     «Применить». В состоянии с полосой быстрых фильтров — раскрыть список, отметить пункт, закрыть */
  function storyQuickFilter(kind, value) {
    var hdrBtn = document.getElementById('btnHeaderFilters');
    if (hdrBtn && !hdrBtn.hidden) {
      hdrBtn.click();
      var fid = null;
      Object.keys(PANEL_FIELD_KINDS).forEach(function (k) { if (PANEL_FIELD_KINDS[k] === kind) fid = k; });
      var form = fid ? document.querySelector('#filtersPanel [data-fp-select="' + fid + '"]') : null;
      if (form) form.click();
      var opt = fid ? document.querySelector('#filtersPanel [data-fp-list="' + fid + '"] [data-fp-option="' + value + '"]') : null;
      if (opt) opt.click();
      var apply = document.querySelector('#filtersPanel [data-fp-apply]');
      if (apply) apply.click();
      return;
    }
    var form = document.getElementById('qf-' + kind);
    if (!form) return;
    form.click();
    var it = document.querySelector('#qf-' + kind + '-pop .ds-select-item[data-value="' + value + '"]');
    if (it) it.click();
    var page = document.querySelector('.page');
    if (page) page.click();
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
    var s = storySteps()[i];
    if (!s) return;
    story.stepId++;
    try { if (s.run) s.run(!!instant); } catch (err) {}
    renderStoryUi();
  }

  /* ручной выбор пункта — проигрываем шаги с первого по выбранный (как в КДС) и встаём на паузу */
  function seekStory(i) {
    if (!story.on) return;
    if (story.timer) clearTimeout(story.timer);
    story.timer = null;
    story.paused = true;
    story.stepId++;
    var steps = storySteps();
    for (var k = 0; k <= i; k++) {
      try { if (steps[k] && steps[k].run) steps[k].run(true); } catch (err) {}
    }
    story.i = i;
    renderStoryUi();
    ensureStoryControls();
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

  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'btnColSettings') {
      e.preventDefault();
      e.stopPropagation();
      openColMenu(e.target);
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
      closeQuickPop();
      closeColMenu();
      closeCreateMenu();
      closeColFilterMenu();
      if (searchUi && !searchUi.field.hidden) { searchUi.reset(); clearSelection(); render(); }
    }
  });

  document.addEventListener('pointerdown', function (e) {
    var rz = e.target.closest ? e.target.closest('.th-resizer') : null;
    if (rz) { closeColFilterMenu(); startColResize(e, rz); return; }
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
    /* «Провести» сразу запускает проведение выбранной пачки — проверки перед проведением нет
       (заказчик 20.12.2026: «Не будет проверки перед проведением вообще»): прогресс → итоговая сводка */
    var btnPost = document.getElementById('btnPost');
    if (btnPost) btnPost.addEventListener('click', function () {
      if (runActive || !selectedCount() || noRightSelected()) return;
      prepareRun();
      if (!willPost.length && !cannot.length) {
        /* выбраны только проведённые (или заблокированные в ЭДО) — повторно они не проводятся, это не ошибка */
        var sel = selectedDocs();
        var allPosted = sel.length > 0 && sel.every(function (d) { return d.st === 'posted'; });
        showSnackResult(allPosted ? 'Все выбранные документы уже проведены — повторно они не проводятся.' : 'Нет документов для проведения.', false, 2500, 'info');
        return;
      }
      run();
    });
    var btnClearSel = document.getElementById('btnClearSel');
    if (btnClearSel) btnClearSel.addEventListener('click', function () {
      if (runActive) return;
      clearSelection();
      render();
      var ca = document.getElementById('checkAll');
      if (ca && !ca.disabled) ca.focus();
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
    if (tbodyCheck) {
      tbodyCheck.addEventListener('change', function (e) {
        var t = e.target;
        var id = t && t.getAttribute ? t.getAttribute('data-check-id') : null;
        if (!id) return;
        if (runActive) { render(); return; }
        if (t.checked) selectedIds[id] = true; else delete selectedIds[id];
        lastCheckedUid = id;
        render();
        var again = document.querySelector('#tbody input[data-check-id="' + id + '"]');
        if (again) again.focus();
      });
      /* Shift+клик (v37): диапазон от последнего отмеченного до нажатого. Перехватываем click в
         capture-фазе и отменяем нативный toggle, чтобы диапазон не превратился в один чекбокс. */
      var suppressShiftClick = false;
      var shiftDrag = null;
      tbodyCheck.addEventListener('click', function (e) {
        if (runActive) return;
        if (suppressShiftClick) { e.preventDefault(); e.stopPropagation(); return; }
        if (!e.shiftKey) return;
        var lab = e.target && e.target.closest ? e.target.closest('.c-check .ds-checkbox') : null;
        if (!lab) return;
        var inp = lab.querySelector('input[data-check-id]');
        if (!inp || inp.disabled) return;
        e.preventDefault();
        e.stopPropagation();
        var id = inp.getAttribute('data-check-id');
        if (selectRangeByUids(lastCheckedUid || id, id)) {
          lastCheckedUid = id;
          render();
          var again = document.querySelector('#tbody input[data-check-id="' + id + '"]');
          if (again) again.focus({ preventScroll: true });
        }
      }, true);
      /* Shift+протяжка мышью: запоминаем строку под указателем и по отпусканию отмечаем диапазон. */
      tbodyCheck.addEventListener('pointerdown', function (e) {
        if (runActive || !e.shiftKey || e.button !== 0) return;
        var lab = e.target && e.target.closest ? e.target.closest('.c-check .ds-checkbox') : null;
        if (!lab) return;
        var inp = lab.querySelector('input[data-check-id]');
        if (!inp || inp.disabled) return;
        var id = inp.getAttribute('data-check-id');
        shiftDrag = { anchor: lastCheckedUid || id, start: id, end: id, moved: false };
        document.body.classList.add('mp-shift-drag');
      });
      document.addEventListener('pointermove', function (e) {
        if (!shiftDrag || !(e.buttons & 1)) return;
        var row = e.target && e.target.closest ? e.target.closest('#tbody .ds-table-content-row[data-uid]') : null;
        if (!row) return;
        var uid = row.getAttribute('data-uid');
        if (uid !== shiftDrag.end) { shiftDrag.end = uid; shiftDrag.moved = true; }
      });
      document.addEventListener('pointerup', function () {
        if (!shiftDrag) return;
        var drag = shiftDrag;
        shiftDrag = null;
        document.body.classList.remove('mp-shift-drag');
        if (!drag.moved || drag.end === drag.start || runActive) return;
        /* после протяжки браузер может прислать click по старой строке — гасим его один раз */
        suppressShiftClick = true;
        setTimeout(function () { suppressShiftClick = false; }, 0);
        if (selectRangeByUids(drag.anchor, drag.end)) {
          lastCheckedUid = drag.end;
          render();
          var again = document.querySelector('#tbody input[data-check-id="' + drag.end + '"]');
          if (again) again.focus({ preventScroll: true });
        }
      });
    }
  }

  /* поиск в шапке — компонент molecules.base.header-content (шапка journal: Search XS раскрывается в
     поле Search S); открытие, очистка, закрытие и Esc — поведение блока, страница только слушает
     header-content-search и фильтрует по всем полям строки и составу документа, вместе с фильтрами */
  function initSearch() {
    var host = document.getElementById('docHeader');
    var field = document.getElementById('docSearch');
    if (!host || !field) return;
    var btn = host.querySelector('.hc__search');
    var input = field.querySelector('.hc-search__input');
    var clear = field.querySelector('.hc-search__clear');
    if (!input) return;
    function emitInput() {
      try { input.dispatchEvent(new Event('input', { bubbles: true })); }
      catch (e) { var ev = document.createEvent('Event'); ev.initEvent('input', true, false); input.dispatchEvent(ev); }
    }
    host.addEventListener('header-content-search', function (e) {
      var d = e.detail || {};
      if (runActive) { input.value = searchQuery; return; }
      /* событие приходит и на открытие поля с прежним значением: реагируем только на смену запроса,
         иначе открытие поиска сбрасывало бы отметки строк */
      var v = d.value || '';
      if (v === searchQuery) return;
      storyPauseOnUser();
      searchQuery = v;
      clearSelection();
      render();
    });
    searchUi = {
      field: field, btn: btn, input: input, clear: clear,
      open: function () { if (runActive) return; if (btn && !btn.hidden) btn.click(); },
      set: function (v, doFocus) {
        input.value = v == null ? '' : String(v);
        emitInput();
        if (doFocus) { try { input.focus(); } catch (e) {} }
      },
      reset: function () {
        input.value = ''; searchQuery = ''; if (clear) clear.hidden = true;
        field.hidden = true; if (btn) btn.hidden = false;
      }
    };
  }
  /* DS Hint с текстом у произвольного якоря (ячейка «Доп. инфо», пометка отклонения цены) */
  function cdHintAt(box, text) {
    if (!text) return;
    var h = ensureCheckHint();
    h._text.textContent = text;
    h._text.style.whiteSpace = 'pre-line';
    h.hidden = false;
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
  /* DS Hint недоступного чекбокса: наведение на неактивный чекбокс в колонке выбора (шапка и строки).
     При прокрутке подсказка прячется и не всплывает заново под неподвижным курсором, пока мышь не сдвинут */
  document.addEventListener('mouseover', function (e) {
    if (Date.now() - hintScrollAt < 250) return;
    var lab = e.target && e.target.closest ? e.target.closest('.c-check .ds-checkbox--disabled') : null;
    if (lab) { showCheckHint(lab); return; }
    var mk = e.target && e.target.closest ? e.target.closest('.mp-hl') : null;
    if (mk) { cdHintAt(mk, mk.getAttribute('data-tip') || ''); return; }
    var ic = e.target && e.target.closest ? e.target.closest('.mp-info-cell') : null;
    if (ic) { showInfoHint(ic); return; }
    hideCheckHint();
  });
  document.addEventListener('mouseout', function (e) {
    var lab = e.target && e.target.closest ? e.target.closest('.c-check .ds-checkbox--disabled') : null;
    if (lab) { if (e.relatedTarget && lab.contains(e.relatedTarget)) return; hideCheckHint(); return; }
    var mk = e.target && e.target.closest ? e.target.closest('.mp-hl') : null;
    if (mk) { if (e.relatedTarget && mk.contains(e.relatedTarget)) return; hideCheckHint(); return; }
    var ic = e.target && e.target.closest ? e.target.closest('.mp-info-cell') : null;
    if (ic && !(e.relatedTarget && ic.contains(e.relatedTarget))) hideCheckHint();
  });
  window.addEventListener('scroll', function () { hintScrollAt = Date.now(); hideCheckHint(); }, true);
  /* клик / Enter по статусу отклонения у названия — к ячейке «Цена»: таблица прокручивается к ней
     и ячейка открывается на правку (ветка подсветки цены, заказчик 28.12.2026: «реально кажется удобно») */
  function cdGoToPriceEdit(uid) {
    if (!cdGoodsEditable()) return;
    var mark = document.querySelector('#gtBody .mp-hl.ds-status[data-mark-id="' + uid + '"]');
    var row = mark && mark.closest ? mark.closest('.ds-table-content-row') : null;
    var td = row ? row.querySelector('.c-gprice') : null;
    if (!td) return;
    var sc = document.getElementById('goodsTbl');
    if (sc) {
      var sr = sc.getBoundingClientRect();
      var tr = td.getBoundingClientRect();
      var shift = (tr.left - sr.left) + tr.width / 2 - sr.width / 2;
      sc.scrollLeft = Math.max(0, Math.round(sc.scrollLeft + shift));
    }
    hideCheckHint();
    td.click();
  }
  document.addEventListener('click', function (e) {
    var mk = e.target && e.target.closest ? e.target.closest('#gtBody .mp-hl.ds-status') : null;
    if (!mk) return;
    var uid = mk.getAttribute('data-mark-id');
    if (!uid) return;
    cdGoToPriceEdit(uid);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var mk = e.target && e.target.closest ? e.target.closest('#gtBody .mp-hl.ds-status') : null;
    if (!mk) return;
    e.preventDefault();
    var uid = mk.getAttribute('data-mark-id');
    if (uid) cdGoToPriceEdit(uid);
  });
  window.addEventListener('resize', hideCheckHint);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideCheckHint(); });

  /* ══════════════════════════════════════════════════════════════════════════
     Срез 2 «Счета и проводки»: карточка документа (вкладки «Детали», «Продукты»,
     «ЭДО», «Маркировка») и экран «Проводки по счёту». Перенесено из ветки
     documents-accounts-postings.js и сведено с данными общего списка:
     клик по номеру в списке открывает карточку; реквизиты — по типу документа,
     продукты — из состава строки, ЭДО и маркировка — по статусу документа.
     ══════════════════════════════════════════════════════════════════════════ */
  var CARD_TABS = [
    { id: 'details',  elId: 'tabDetails',  label: 'Детали',     pane: 'paneDetails' },
    { id: 'products', elId: 'tabProducts', label: 'Продукты',   pane: 'paneProducts' },
    { id: 'edo',      elId: 'tabEdo',      label: 'ЭДО',        pane: 'paneEdo' },
    { id: 'marking',  elId: 'tabMarking',  label: 'Маркировка', pane: 'paneMarking' }
  ];
  var REQ_PROFILE = {
    'Приходная накладная': 'purchase-invoice',
    'Расходная накладная': 'expense-invoice-admin',
    'Возврат поставщику': 'return-supplier',
    'Возврат от покупателя': 'return-customer',
    'Акт приготовления': 'cooking-act',
    'Акт списания': 'write-off-act',
    'Внутреннее перемещение': 'internal-transfer',
    'Акт приема услуг': 'service-acceptance',
    'Акт оказания услуг': 'service-provision',
    'Акт реализации': 'sale-act',
    'Акт переработки': 'processing-act',
    'Акт разбора': 'disassembly-act',
    'Инвентаризация': 'internal-transfer'
  };
  var SHOP_ADDRESS = 'Россия, Москва, ул. Орджоникидзе, д. 14, оф. 12';

  var cdView = {
    on: false, screen: 'list', uid: null, tab: 'details', query: '',
    opiu: false, canPostings: true, canDeletePostings: true,
    deletedPost: {}, pendingPost: null,
    model: null, selected: {}, dialogOpen: false,
    prices: 'base', pendingShip: null, shipFrom: null,
    prodKinds: [], onlyDev: false, priceLink: false
  };
  var CD_STATES = {
    doc: 1, 'doc-posted': 1, 'doc-deleted': 1, docrn: 1, docact: 1, docmenu: 1,
    postings: 1, delconfirm: 1, afterdelete: 1, nodel: 1, opiu: 1, 'postings-empty': 1,
    'doc-del': 1, 'doc-del-confirm': 1, 'doc-del-readonly': 1,
    'ship-menu': 1, 'ship-confirm': 1, 'ship-confirm-price': 1, 'ship-after': 1,
    item: 1, movement: 1, 'doc-fill-panel': 1, 'doc-fill-link': 1, 'doc-post-warn': 1,
    'doc-ship': 1, 'doc-ship-cost': 1, 'doc-ship-last': 1, 'doc-ship-readonly': 1
  };
  var JOURNAL_PART_IDS = ['docHeader', 'docTabs', 'tblBar', 'runProgress', 'tbl', 'tblFooter', 'tfRow'];

  function cdRound2(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function cdShortDate(v) { return String(v || '').split(' ')[0]; }
  function cdDateKey(v) {
    var m = String(v || '').match(/^(\d{2})\.(\d{2})\.(\d{4})/);
    return m ? m[3] + m[2] + m[1] : '';
  }
  function cdMoney(v) {
    return Number(v || 0).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';
  }
  function cdDocByUid(uid) {
    for (var i = 0; i < docs.length; i++) if (String(docs[i]._uid) === String(uid)) return docs[i];
    return null;
  }
  function cdFindDoc(number, type) {
    for (var i = 0; i < docs.length; i++) if (docs[i].n === number && docs[i].t === type) return docs[i];
    return null;
  }
  /* документ из ?doc= (проводки открываются в новой вкладке: ?state=postings&doc=510291) */
  function cdDocFromUrl() {
    var m = location.search.match(/[?&]doc=([^&]+)/);
    var n = m ? decodeURIComponent(m[1]) : '';
    if (!n) return null;
    for (var i = 0; i < docs.length; i++) if (docs[i].n === n) return docs[i];
    return null;
  }
  /* «Проводки» из меню ⋮ карточки — в соседней вкладке браузера (заказчик 23.12.2026):
     тот же прототип на экране проводок этого документа; в прогоне сценария — на месте */
  function cdPostingsUrl(d) {
    var file = location.pathname.split('/').pop() || 'documents.html';
    return file + '?state=postings' + (d && d.n ? '&doc=' + encodeURIComponent(d.n) : '');
  }
  function cdOpenPostingsTab() {
    if (cdView.uid == null) return;
    var d = cdDocByUid(cdView.uid);
    if (!d) return;
    if (story && story.on) { cdShowPostings(cdView.uid); return; }
    var w = null;
    try { w = window.open(cdPostingsUrl(d), '_blank'); } catch (e) { w = null; }
    if (!w) cdShowPostings(cdView.uid);
  }
  function cdItemCode(name, i) {
    return '2' + ('000' + ((i + 1) * 113 + String(name).length) % 1000).slice(-3) + '-' + ('00' + (String(name).length % 90 + 10)).slice(-2);
  }
  /* демо прайс-листа поставщика для сверки цены (PB-8307): детерминированно по названию позиции —
     у части позиций цены в прайс-листе нет (иконка «i»), у части цена вне допуска 5 % */
  var CD_PL_TOL = 5;
  function cdPlOf(name, price) {
    var h = 0;
    var s = String(name || '');
    for (var i = 0; i < s.length; i++) h = (h * 37 + s.charCodeAt(i)) % 100003;
    if (h % 6 === 0) return null;
    var pct = (h % 13) - 4;
    return Math.round((price || 0) / (1 + pct / 100) * 100) / 100;
  }

  /* Вид номенклатуры для позиции по названию (в списке документов позиции — просто названия):
     «гп» / «п/ф» / «полуфабрикат» — полуфабрикат, остальное — товар (иконки вида — как в админке
     iikoWeb, molecules.documents.table-cells). */
  function cdKindOfName(name) {
    var s = String(name || '').toLowerCase();
    if (s.indexOf('гп') !== -1 || s.indexOf('п/ф') !== -1 || s.indexOf('полуфабрикат') !== -1) return 'semi';
    return 'product';
  }
  /* Данные карточки из строки списка: тип → набор полей «Деталей», состав → «Продукты»,
     статус документа → «ЭДО» и «Маркировка». */
  function cdModel(d) {
    if (!d) return null;
    var items = (d.items || []).slice();
    var n = items.length;
    var total = Number(d.s) || 0;
    var each = n ? cdRound2(total / n) : 0;
    var products = items.map(function (name, i) {
      var sum = (i === n - 1) ? cdRound2(total - each * (n - 1)) : each;
      return { uid: i, name: name, kind: cdKindOfName(name), code: cdItemCode(name, i), qty: 1, unit: 'шт', price: sum, sum: sum, basePrice: sum, pl: cdPlOf(name, sum), tol: CD_PL_TOL };
    });
    var profile = REQ_PROFILE[d.t] || 'purchase-invoice';
    var wh = (d.to && d.to !== '—') ? d.to : ((d.from && d.from !== '—') ? d.from : 'Склад Авроры_211');
    var fromWh = (d.from && d.from !== '—') ? d.from : wh;
    var toWh = (d.to && d.to !== '—') ? d.to : wh;
    var supplier = (d.sup && d.sup !== '—') ? d.sup : 'ООО «Пряники»';
    var customer = (d.rec && d.rec !== '—') ? d.rec : 'Склад Авроры_211';
    var date = cdShortDate(d.d);
    var suffix = String(d.n).slice(-3);
    var values = {
      date: date, dateTime: d.d, number: d.n, concept: d.conc || 'Без концепции',
      comment: 'Комментарий к документу № ' + d.n,
      supplier: supplier, warehouse: wh, address: SHOP_ADDRESS,
      fromWarehouse: fromWh, toWarehouse: toWh,
      vatInvoice: 'СФ-0212-' + d.n, vatDate: date, incomingNumber: 'ВХ-' + d.n,
      ttn: '003-' + ('000000000' + d.n).slice(-9), paymentAccountNumber: '002-' + suffix,
      orderNumber: '002-' + suffix, orderLink: '002-' + suffix,
      counterpartyType: 'Внешний поставщик',
      revenueAccount: d.rev || 'Торговая выручка', expenseAccount: 'Расход продуктов',
      writeOffAccount: d.account || 'Расход продуктов',
      customerType: 'Внешний покупатель', customer: customer,
      returnDishes: false, postingMode: 'Обычный',
      paymentDue: date, contractNumber: 'ДГ-' + d.n, contractDate: date,
      creditEmployee: false, vatRate: '20 %'
    };
    var edo, marks;
    if (d.deleted) {
      edo = { title: 'УПД № ' + d.n + '-УПД аннулирован', status: 'Аннулирован', tone: '',
        note: 'Документ удалён — УПД аннулирован в ЭДО' };
      marks = { summary: 'Маркировки нет', rows: [] };
    } else if (d.st === 'posted') {
      edo = { title: 'УПД № ' + d.n + '-УПД от ' + date, status: 'Подписан', tone: 'positive',
        note: 'Документ подписан в ЭДО — редактирование заблокировано' };
      var half = Math.ceil(n / 2);
      marks = {
        summary: n ? ('Промаркировано ' + half + ' из ' + n + ' позиций') : 'Маркировки нет',
        rows: products.map(function (p, i) { return { name: p.name, status: i < half ? 'промаркирован' : 'не требуется' }; })
      };
    } else if (d.edo) {
      edo = { title: 'УПД № ' + d.n + '-УПД от ' + date, status: 'Отправлен', tone: 'warning',
        note: 'Документ заблокирован в ЭДО — ожидается подпись' };
      marks = { summary: 'Маркировки нет', rows: [] };
    } else {
      edo = { title: 'УПД по документу не формировался', status: 'Не сформирован', tone: '',
        note: 'Документ не проведён — УПД в ЭДО не отправлялся' };
      marks = { summary: 'Маркировки нет', rows: [] };
    }
    return {
      profile: profile, values: values, products: products,
      totals: { sumVat: Number(d.s) || 0, vat: Number(d.vat) || 0, noVat: Number(d.noVat) || 0 },
      edo: edo, marks: marks
    };
  }

  /* ── карточка: шапка, вкладки, вкладки-панели ──────────────────────────── */
  function cdApplyHeader(d) {
    var host = document.getElementById('cardHeader');
    if (!host || !window.DocumentsHeaderContent) return;
    var title = d.t + ' № ' + d.n + ' от ' + cdShortDate(d.d) + (d.deleted ? ' — удалён' : '');
    var posted = d.st === 'posted';
    var approval = d.st === 'approval';
    /* кнопки шапки — по большинству прототипов раздела («Расходная накладная»: заполнение цен, подсветка
       цены, массовое удаление): «Сохранить» — нейтральная контурная, «Провести» — акцентная (синяя);
       правило draft-standard ДС красит «Провести» в положительный зелёный — так остался только срез
       из «Счетов и проводок» (заказчик 28.12.2026: «идти по тому, чего больше») */
    /* «Провести» недоступна без продуктов и без цен (спека 129648958, ветка заполнения цен:
       «сохранить черновиком можно, провести — нельзя») — причина в подсказке кнопки */
    var postBlock = '';
    if (!posted && !approval) {
      var prods = (cdView.model && cdView.model.products) || [];
      if (!prods.length) postBlock = 'Нельзя провести: не добавлены продукты';
      else if (prods.some(function (pr) { return pr.price === null || pr.price === undefined || pr.price === ''; })) postBlock = 'Нельзя провести: не заполнены цены';
    }
    window.DocumentsHeaderContent.apply(host, {
      mode: (posted || approval) ? 'view' : 'edit',
      type: REQ_PROFILE[d.t] ? (d.t === 'Инвентаризация' ? 'internal-transfer' : cdHeaderType(d.t)) : 'purchase-invoice',
      status: (posted || approval) ? 'posted' : 'draft',
      number: d.n, title: title,
      disabledActions: postBlock ? ['post'] : undefined,
      actionOverrides: {
        save: { label: 'Сохранить', style: 'neutral-outlined', domId: 'btnCardSave', primary: false },
        post: { label: 'Провести', style: 'accent-filled', domId: 'btnCardPost', primary: true }
      },
      postings: !!cdView.canPostings && posted && !d.deleted
    });
    var postBtn = document.getElementById('btnCardPost');
    if (postBtn) postBtn.setAttribute('title', postBlock || 'Провести');
    if (approval) {
      /* статус «На согласовании» (спека 192811002): в правилах шапки его нет — подменяем подпись и тон */
      var stEl = host.querySelector('.hc__status');
      if (stEl) {
        stEl.className = 'ds-status ds-status--neutral ds-status--filled hc__status';
        var stLbl = stEl.querySelector('.ds-status__label');
        if (stLbl) stLbl.textContent = 'На согласовании';
      }
    }
    if (cdIsShipDoc(d)) cdAddShipButton();
  }
  function cdHeaderType(type) {
    return type === 'Возврат от покупателя' ? 'return-customer'
      : type === 'Возврат поставщику' ? 'return-supplier'
      : type === 'Акт приготовления' ? 'cooking-act'
      : type === 'Акт списания' ? 'write-off-act'
      : type === 'Внутреннее перемещение' ? 'internal-transfer'
      : type === 'Акт приема услуг' ? 'service-acceptance'
      : type === 'Акт оказания услуг' ? 'service-provision'
      : type === 'Акт реализации' ? 'sale-act'
      : type === 'Акт переработки' ? 'processing-act'
      : type === 'Акт разбора' ? 'disassembly-act'
      : type === 'Расходная накладная' ? 'expense-invoice'
      : 'purchase-invoice';
  }
  function cdApplyTabs() {
    var host = document.getElementById('cardTabs');
    if (!host || !window.DocumentsTabsBar) return;
    window.DocumentsTabsBar.apply(host, {
      profile: 'card', items: CARD_TABS, active: cdView.tab, counters: false, ariaLabel: 'Документ'
    });
  }
  function cdRenderPanes() {
    CARD_TABS.forEach(function (t) {
      var pane = document.getElementById(t.pane);
      if (pane) pane.hidden = cdView.tab !== t.id;
    });
  }
  function cdSwitchTab(key) {
    if (!key || cdView.tab === key) return;
    cdView.tab = key;
    var host = document.getElementById('cardTabs');
    if (host && window.DocumentsTabsBar && window.DocumentsTabsBar.setActive) window.DocumentsTabsBar.setActive(host, cdView.tab);
    cdRenderPanes();
    if (cdView.tab === 'products') {
      var d = cdDocByUid(cdView.uid);
      if (d) cdRenderProducts(d, cdView.model || cdModel(d));
    } else {
      var gf = document.getElementById('goodsTotals');
      if (gf) gf.hidden = true;
    }
    cdSyncFooters();
  }
  function cdDetailsSections() {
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
  function cdRenderDetails(d, m) {
    var host = document.getElementById('cardDetails');
    if (!host || !window.DocumentsRequisites) return;
    var input = { profile: m.profile, values: m.values, readonly: true, flat: true };
    if (m.profile === 'purchase-invoice') {
      input.sections = cdDetailsSections();
      input.actions = [{ key: 'download', label: 'Скачать', icon: 'download', style: 'neutral-text', size: 's' }];
      input.actionsPlacement = 'top';
    }
    window.DocumentsRequisites.apply(host, input);
  }

  /* ── карточка: вкладка «Продукты» ───────────────────────────────────────── */
  /* «Продукты» карточки — 17 колонок по демке, как в «Расходной накладной» и «Массовом удалении»:
     одна таблица «Продукты» на все прототипы (заказчик 25.12.2026, 28.12.2026) */
  var GOODS_COLS = [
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
  /* порядок колонок таблицы «Продукты» — перетаскиванием за шапку: переставлять можно любую колонку;
     скрытые в «Столбцах» колонки (шестерёнка в шапке) не рисуются ни в шапке, ни в строках */
  var cdGoodsOrder = GOODS_COLS.map(function (c) { return c.key; });
  var cdGoodsHidden = {};
  function cdGoodsOrdered() {
    var out = [];
    cdGoodsOrder.forEach(function (k) { GOODS_COLS.forEach(function (c) { if (c.key === k && !cdGoodsHidden[k]) out.push(c); }); });
    GOODS_COLS.forEach(function (c) { if (out.indexOf(c) === -1 && !cdGoodsHidden[c.key]) out.push(c); });
    return out;
  }
  var goodsColsMenuOpen = false;
  function cdOpenGoodsColsMenu(anchor) {
    var h = document.getElementById('goodsColsMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    var defOrder = GOODS_COLS.map(function (c) { return c.key; });
    window.Menu.open(h, anchor, {
      ariaLabel: 'Настройки столбцов', title: 'Столбцы', align: 'end', width: '240px', zIndex: 420,
      checkable: true, reorderable: true, closeOnSelect: false, requireOne: true,
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-text', applyStyle: 'accent-filled' },
      closeOnReset: false, closeOnApply: true,
      labels: { drag: 'Перетащить столбец', dragItem: 'Перетащить столбец «{label}»' },
      defaults: { order: cdGoodsOrder.slice(), value: cdGoodsOrder.slice() },
      items: cdGoodsOrder.map(function (k) {
        var c = null;
        GOODS_COLS.forEach(function (x) { if (x.key === k) c = x; });
        return c ? { key: c.key, label: c.title, checked: !cdGoodsHidden[c.key] } : null;
      }).filter(function (x) { return !!x; })
    });
    goodsColsMenuOpen = true;
  }
  var cdGoodsSort = { key: null, dir: 'asc' };
  function cdToggleGoodsSort(key) {
    cdGoodsSort = (cdGoodsSort.key === key)
      ? { key: key, dir: cdGoodsSort.dir === 'asc' ? 'desc' : 'asc' }
      : { key: key, dir: 'asc' };
    var d = cdDocByUid(cdView.uid);
    if (d) cdRenderProducts(d, cdView.model || cdModel(d));
  }
  /* строка «Продуктов»: поля документа + производные колонки демки (ставка НДС 20 %, суммы без НДС и НДС) */
  function cdGoodsRow(p, i) {
    var qty = Number(p.qty) || 0;
    /* у добавленной позиции цена может быть не заполнена (null): тогда цена и суммы — «—» */
    var noPrice = p.price === null || p.price === undefined;
    var price = noPrice ? null : (Number(p.price) || 0);
    var total = noPrice ? null : (p.sum === undefined || p.sum === null ? Math.round(price * qty * 100) / 100 : Number(p.sum));
    var vat = p.vat === undefined || p.vat === null ? 20 : Number(p.vat);
    var vatSum = total === null ? null : Math.round(total * vat / (100 + vat) * 100) / 100;
    var out = {};
    for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) out[k] = p[k];
    out.num = i + 1;
    out.size = p.size || '—';
    out.pack = p.pack || p.unit || '—';
    out.qty = qty;
    out.basePack = p.basePack === undefined ? 1 : p.basePack;
    out.qtyBase = qty * out.basePack;
    out.wh = p.wh || (cdView.model && cdView.model.values && cdView.model.values.warehouse) || '—';
    out.price = price;
    out.vat = vat;
    out.net = total === null ? null : Math.round((total - vatSum) * 100) / 100;
    out.vatSum = vatSum;
    out.total = total;
    out.ratio = p.ratio === undefined ? 1 : p.ratio;
    out.cost = p.cost === undefined ? null : p.cost;
    out.costTotal = p.cost === undefined || p.cost === null ? null : Math.round(p.cost * qty * out.basePack * 100) / 100;
    return out;
  }
  /* ── PB-8307: сверка цены с прайс-листом (как в прототипе подсветки цены) ────
     отклонение больше допуска — Status ДС Filled (Warning) «+6,7 %» у названия; позиции нет
     в прайс-листе — иконка «i»; у проведённого документа и без прайс-листа индикаций нет */
  function cdHasPriceList(m) {
    var list = (m && m.products) || [];
    for (var i = 0; i < list.length; i++) if (list[i].pl != null) return true;
    return false;
  }
  function cdDev(r, hasPl, editable) {
    if (!editable || !hasPl) return null;
    if (r.pl == null) return { kind: 'absent' };
    if (r.price == null || r.price === '' || !isFinite(r.price)) return { kind: 'empty' };
    var tol = r.tol == null ? CD_PL_TOL : r.tol;
    var diff = cdRound2(r.price - r.pl);
    var pct = r.pl ? diff / r.pl * 100 : 0;
    var bad = Math.abs(pct) > tol + 1e-9;
    return { kind: 'ok', pl: r.pl, tol: tol, diff: diff, pct: pct, bad: bad };
  }
  function cdGoodsEditable() {
    return cdCardEditable(cdDocByUid(cdView.uid));
  }
  function cdBadCount(m) {
    if (!cdGoodsEditable() || !cdHasPriceList(m)) return 0;
    var n = 0;
    (m.products || []).forEach(function (p, i) {
      var d = cdDev(cdGoodsRow(p, i), true, true);
      if (d && d.kind === 'ok' && d.bad) n++;
    });
    return n;
  }
  function cdFmtPct(v) {
    var ps = v > 0 ? '+' : '';
    return ps + Number(v).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' %';
  }
  function cdDevTip(p, d) {
    if (d.kind === 'absent') {
      return ['Позиции нет в прайс-листе поставщика', 'Цена в накладной: ' + cdMoney(p.price),
        'Отклонение цены по этой позиции не проверяется.'].join('\n');
    }
    var tolRub = cdRound2(d.pl * d.tol / 100);
    var sign = d.diff > 0 ? '+' : '';
    return ['Цена по прайс-листу: ' + cdMoney(d.pl), 'Допуск: ' + d.tol + ' % (±' + cdMoney(tolRub) + ')',
      'Отклонение: ' + cdFmtPct(d.pct) + ' (' + sign + cdMoney(d.diff) + ')'].join('\n');
  }
  /* пометка у названия: отклонение — Status ДС Filled (Warning) «+6,7 %», позиции нет в прайс-листе —
     иконка «i» Button icon ДС (S, Neutral, Text) без фона; подсказка — в data-tip */
  function cdMarkEl(p, d) {
    var tip = cdDevTip(p, d);
    if (d.kind === 'absent') {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mp-hl ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text';
      b.setAttribute('data-mark-id', String(p.uid));
      b.setAttribute('data-tip', tip);
      b.setAttribute('aria-label', 'Позиции нет в прайс-листе поставщика — подробнее');
      b.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' +
        '<span class="material-icons" aria-hidden="true">info</span></span></span>';
      return b;
    }
    var s = el('span', 'mp-hl ds-status ds-status--filled ds-status--warning');
    s.setAttribute('data-mark-id', String(p.uid));
    s.setAttribute('data-tip', tip);
    s.setAttribute('role', 'button');
    s.setAttribute('tabindex', '0');
    s.setAttribute('title', 'Перейти к цене позиции');
    s.setAttribute('aria-label', 'Отклонение ' + cdFmtPct(d.pct) + ' — подробнее');
    s.appendChild(el('span', 'ds-status__label', cdFmtPct(d.pct)));
    return s;
  }
  function cdGoodsRows(m) {
    var q = normSearch(cdView.query).trim();
    var kinds = cdView.prodKinds || [];
    var rows = (m.products || []).map(function (p, i) { return cdGoodsRow(p, i); }).filter(function (p) {
      if (kinds.length && kinds.indexOf(p.kind || 'product') === -1) return false;
      if (!q) return true;
      return normSearch(p.name + ' ' + p.code).indexOf(q) !== -1;
    });
    if (cdView.onlyDev) {
      var editable = cdGoodsEditable();
      var hasPl = cdHasPriceList(m);
      rows = rows.filter(function (r) {
        var d = cdDev(r, hasPl, editable);
        return !!(d && d.kind === 'ok' && d.bad);
      });
    }
    if (cdGoodsSort.key) {
      var col = null;
      GOODS_COLS.forEach(function (c) { if (c.key === cdGoodsSort.key) col = c; });
      if (col) {
        var dir = cdGoodsSort.dir === 'asc' ? 1 : -1;
        rows = rows.slice().sort(function (a, b) {
          var va = col.num ? (Number(a[col.key]) || 0) : String(a[col.key] == null ? '' : a[col.key]).toLowerCase();
          var vb = col.num ? (Number(b[col.key]) || 0) : String(b[col.key] == null ? '' : b[col.key]).toLowerCase();
          if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
          return String(va).localeCompare(String(vb), 'ru') * dir;
        });
      }
    }
    return rows;
  }
  function cdGoodsHead() {
    var head = document.getElementById('gtHead');
    if (!head) return;
    head.innerHTML = '';
    cdGoodsOrdered().forEach(function (col) {
      var on = cdGoodsSort.key === col.key;
      /* вариант «ссылка в шапке»: ячейка «Цена» с ссылкой не сортируется — иначе кнопка внутри кнопки */
      var makeLink = col.key === 'price' && cdView.priceLink && cdGoodsEditable() && ((cdView.model && cdView.model.products) || []).length > 0;
      var sortable = col.sortable !== false && !makeLink;
      var th = el('div', 'ds-table-header-cell' + (sortable ? ' th-sort' : '') + ' ' + col.cls + (col.num ? ' is-num' : ''));
      th.setAttribute('data-col', col.key);
      if (sortable) {
        th.setAttribute('role', 'button');
        th.setAttribute('tabindex', '0');
        th.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
      }
      if (on && sortable) th.setAttribute('aria-sort', cdGoodsSort.dir === 'asc' ? 'ascending' : 'descending');
      var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
      var right = el('span', 'ds-text-ui__element-right');
      if (sortable) {
        var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (on ? ' is-on' : ''));
        var glyph = el('span', 'material-icons', on && cdGoodsSort.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
        glyph.setAttribute('aria-hidden', 'true');
        ico.appendChild(glyph);
        right.appendChild(ico);
      }
      ui.appendChild(content);
      ui.appendChild(right);
      ec.appendChild(ui);
      th.appendChild(ec);
      if (sortable) {
        th.addEventListener('click', function () { cdToggleGoodsSort(col.key); });
        th.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cdToggleGoodsSort(col.key); }
        });
      }
      /* вариант «ссылка в шапке» (ветка заполнения цен): «Заполнить цены» в колонке «Цена фасовки с НДС» */
      if (makeLink) {
        th.classList.add('th-link');
        var lk = el('span', 'mp-th-link', 'Заполнить цены');
        lk.id = 'linkChangePrice';
        lk.setAttribute('role', 'button');
        lk.setAttribute('tabindex', '0');
        lk.setAttribute('aria-haspopup', 'dialog');
        lk.setAttribute('aria-expanded', cdFillAnyOpen() ? 'true' : 'false');
        lk.setAttribute('aria-label', 'Заполнить цены');
        lk.setAttribute('title', 'Заполнить цены в колонке «Цена»');
        lk.addEventListener('click', function (e) { e.stopPropagation(); cdOpenPriceFill(); });
        lk.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); cdOpenPriceFill(); }
        });
        th.appendChild(lk);
      }
      head.appendChild(th);
    });
    /* шестерёнка «Столбцы» — слот иконки 20 px в последней ячейке шапки, как в журнале */
    var act = el('div', 'ds-table-header-cell c-actions');
    var gear = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state mp-colsettings');
    gear.id = 'btnGoodsColSettings';
    gear.setAttribute('role', 'button');
    gear.setAttribute('tabindex', '0');
    gear.setAttribute('aria-label', 'Настройки столбцов');
    gear.setAttribute('aria-haspopup', 'menu');
    gear.setAttribute('title', 'Настройки столбцов');
    var gglyph = el('span', 'material-icons', 'settings');
    gglyph.setAttribute('aria-hidden', 'true');
    gear.appendChild(gglyph);
    gear.addEventListener('click', function (e) { e.stopPropagation(); cdOpenGoodsColsMenu(gear); });
    gear.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); cdOpenGoodsColsMenu(gear); }
    });
    act.appendChild(gear);
    head.appendChild(act);
  }
  /* ── массовое удаление позиций (срез 3, ветка documents-mass-delete): чекбоксы позиций,
     «Удалить», диалог подтверждения, пересчёт итогов; проведённый документ — только чтение ── */
  var READONLY_TIP = 'Документ проведён — редактирование недоступно';
  function cdCardEditable(d) { return !!d && d.st !== 'posted' && !d.deleted; }
  function cdSelectedCount() { return Object.keys(cdView.selected || {}).length; }
  function cdPluralPos(n) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return 'позиция';
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'позиции';
    return 'позиций';
  }
  function cdDeletedLabel(n) {
    return cdPluralPos(n) === 'позиция' ? 'Удалена ' + n + ' позиция' : 'Удалено ' + n + ' ' + cdPluralPos(n);
  }
  function cdRecalcTotals(m) {
    var total = 0;
    (m.products || []).forEach(function (p) { total += Number(p.sum) || 0; });
    total = cdRound2(total);
    var vat = cdRound2(total * 20 / 120);
    m.totals = { sumVat: total, vat: vat, noVat: cdRound2(total - vat) };
  }
  function cdGoodsCheckCell(p, editable, isSel) {
    var td = el('div', 'ds-table-content-cell c-check');
    var lab = el('label', 'ds-checkbox' + (editable ? '' : ' ds-checkbox--disabled'));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.setAttribute('data-cd-check', String(p.uid));
    inp.setAttribute('aria-label', 'Выбрать позицию «' + p.name + '»');
    inp.checked = !!isSel;
    inp.disabled = !editable;
    if (!editable) inp.setAttribute('title', READONLY_TIP);
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    td.appendChild(lab);
    return td;
  }
  /* иконка «Удалить» в закреплённой справа колонке строки — как в «Массовом удалении»:
     клик удаляет одну позицию без подтверждения; у проведённого документа недоступна */
  function cdDeleteProductRow(p) {
    var d = cdDocByUid(cdView.uid);
    if (!cdCardEditable(d) || !cdView.model) return;
    var uid = String(p.uid);
    cdView.model.products = (cdView.model.products || []).filter(function (x) { return String(x.uid) !== uid; });
    delete cdView.selected[uid];
    cdRecalcTotals(cdView.model);
    cdRenderProducts(d, cdView.model);
    showSnackResult(cdDeletedLabel(1), false, 5000, 'success');
  }
  function cdGoodsDeleteCell(p, editable) {
    var td = el('div', 'ds-table-content-cell c-actions');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--negative ds-btn-icon--text';
    btn.setAttribute('data-cd-del', String(p.uid));
    btn.setAttribute('aria-label', 'Удалить позицию «' + p.name + '»');
    btn.setAttribute('title', editable ? 'Удалить позицию' : READONLY_TIP);
    btn.disabled = !editable;
    btn.innerHTML = '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">delete</span></span>';
    if (editable) btn.addEventListener('click', function (e) { e.preventDefault(); cdDeleteProductRow(p); });
    td.appendChild(btn);
    return td;
  }
  function cdGoodsHeadAll(editable, rows) {
    var head = document.getElementById('gtHead');
    if (!head) return;
    cdGoodsHead();
    var chk = el('div', 'ds-table-header-cell c-check');
    var total = rows.length;
    var sel = rows.filter(function (p) { return cdView.selected[String(p.uid)]; }).length;
    var lab = el('label', 'ds-checkbox' + (editable ? '' : ' ds-checkbox--disabled'));
    var inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.className = 'ds-checkbox__input';
    inp.id = 'cdCheckAll';
    inp.setAttribute('aria-label', 'Выбрать все позиции');
    inp.checked = total > 0 && sel === total;
    inp.disabled = !editable || total === 0;
    if (!editable) inp.setAttribute('title', READONLY_TIP);
    inp.addEventListener('change', function () {
      if (!editable) return;
      if (inp.checked) rows.forEach(function (p) { cdView.selected[String(p.uid)] = true; });
      else cdView.selected = {};
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
    });
    lab.appendChild(inp);
    lab.appendChild(el('span', 'ds-checkbox__box'));
    chk.appendChild(lab);
    head.insertBefore(chk, head.firstChild);
  }
  function cdRenderProductsBar(d, m, editable, rows) {
    var bar = document.getElementById('ptblBar');
    if (!bar || !window.DocumentsTableToolbar) return;
    var n = cdSelectedCount();
    var showSel = editable && n > 0;
    var hasItems = ((m && m.products) || []).length > 0;
    var actions = [];
    if (!showSel) {
      /* кнопка-иконка фильтра по виду номенклатуры — как в «Расходной накладной» и подсветке цены */
      actions.push({
        key: 'filter', action: 'filter', label: 'Фильтр по виду номенклатуры', style: 'neutral-outlined', iconOnly: true, size: 's',
        icon: { source: 'material', name: 'filter_list' }, elId: 'btnProdFilter', disabled: !hasItems,
        ariaLabel: 'Фильтр по виду номенклатуры',
        title: hasItems ? 'Фильтр по виду номенклатуры' : 'Фильтр недоступен: в документе нет продуктов',
        attrs: { 'aria-haspopup': 'menu', 'aria-expanded': cdProdFilterOpen() ? 'true' : 'false' }
      });
      if (editable) {
        actions.push({
          key: 'add-products', action: 'add-products', label: 'Продукт', style: 'neutral-outlined', size: 's',
          icon: { source: 'material', name: 'add' }, iconPosition: 'left', elId: 'btnAddProduct'
        });
      }
    } else if (editable) {
      actions.push({
        key: 'price', action: 'price', label: 'Заполнить цены', style: 'neutral-outlined', size: 's',
        elId: 'btnPrice', attrs: { 'aria-haspopup': 'dialog', 'aria-expanded': cdFillApplyOpen() ? 'true' : 'false' }
      });
    }
    var badN = cdBadCount(m);
    if (!badN) cdView.onlyDev = false;
    window.DocumentsTableToolbar.apply(bar, {
      profile: 'table', title: 'Продукты', mode: showSel ? 'selection' : 'default', count: n,
      parts: { title: true, after: badN > 0, filters: false, chips: false, selection: true, actions: true },
      actions: actions,
      primaryAction: {
        /* надпись «Удалить» без числа: сколько выбрано — уже написано слева («Выбрано: N») */
        key: 'delete', label: 'Удалить', style: 'negative-outlined',
        showInDefault: false, allowEmpty: false, attrs: { 'aria-haspopup': 'dialog' }
      },
      ids: {
        title: 'cdBarTitle', selection: 'cdSelInfo', count: 'cdSelCount', clear: 'cdBtnClearSel',
        selectionAfter: 'cdSelAfter', primary: 'cdBtnDelete'
      }
    });
    if (badN > 0) cdFillPlAfterTitle(bar);
    cdSyncProdFilterDot();
  }
  /* слот «После заголовка» полосы «Продукты»: Divider и Slide toggle ДС «Только отклонения»
     (как в прототипе подсветки цены) */
  function cdFillPlAfterTitle(host) {
    var afterSlot = host.querySelector('[data-tt-slot="afterTitle"]');
    if (!afterSlot) return;
    afterSlot.innerHTML = '';
    afterSlot.appendChild(el('span', 'ds-divider tha__divider'));
    var toggle = document.createElement('label');
    toggle.className = 'ds-slide-toggle tha__toggle';
    toggle.innerHTML = '<span class="ds-slide-toggle__row">' +
      '<input class="ds-slide-toggle__input" type="checkbox" id="cdOnlyDev"' + (cdView.onlyDev ? ' checked' : '') + '>' +
      '<span class="ds-slide-toggle__track"></span>' +
      '<span class="ds-slide-toggle__title">Только отклонения</span></span>';
    var inp = toggle.querySelector('#cdOnlyDev');
    inp.addEventListener('change', function () {
      cdView.onlyDev = inp.checked;
      /* набор видимых строк изменился — отметки сбрасываем, чтобы под удаление не попали скрытые строки */
      cdView.selected = {};
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
    });
    afterSlot.appendChild(toggle);
  }
  /* ── фильтр по виду номенклатуры в полосе «Продукты»: пункты — только фактические виды строк
     документа («Расходная накладная», подсветка цены), точка Badge ДС на кнопке при применённом фильтре ── */
  var CD_PROD_KINDS = [
    { key: 'product', label: 'Товар' },
    { key: 'item', label: 'Изделие' },
    { key: 'semi', label: 'Полуфабрикат' },
    { key: 'modifier', label: 'Модификатор' }
  ];
  function cdProdFilterOpen() {
    var h = document.getElementById('prodFilterMenu');
    return !!(h && window.Menu && window.Menu.isOpen && window.Menu.isOpen(h));
  }
  function cdProdFilterItems() {
    var seen = {};
    ((cdView.model && cdView.model.products) || []).forEach(function (p) { seen[p.kind || 'product'] = true; });
    return CD_PROD_KINDS.filter(function (k) { return !!seen[k.key]; }).map(function (k) {
      return { key: k.key, label: k.label, checked: (cdView.prodKinds || []).indexOf(k.key) !== -1 };
    });
  }
  function cdOpenProdFilterMenu(anchor) {
    var h = document.getElementById('prodFilterMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    window.Menu.open(h, anchor, {
      ariaLabel: 'Фильтр по виду номенклатуры', align: 'end', width: '280px', zIndex: 440,
      checkable: true, markChecked: true, selectAll: true, closeOnReset: false,
      footer: { reset: 'Сбросить', apply: 'Применить', resetStyle: 'neutral-outlined' },
      defaults: { value: (cdView.prodKinds || []).slice() },
      items: cdProdFilterItems()
    });
  }
  function cdSyncProdFilterDot() {
    var btn = document.getElementById('btnProdFilter');
    if (!btn) return;
    var on = (cdView.prodKinds || []).length > 0;
    var dot = btn.querySelector('.filter-dot');
    if (!dot) {
      dot = el('span', 'ds-badge ds-badge--point ds-badge--accent filter-dot');
      dot.setAttribute('aria-hidden', 'true');
      btn.appendChild(dot);
    }
    dot.hidden = !on;
    btn.title = on ? 'Фильтр по виду номенклатуры — применён' : 'Фильтр по виду номенклатуры';
  }
  /* ── «+ Продукт» (ветка «Расходная накладная: заполнение цен»): выбор позиций каталога в диалоге ── */
  var CD_CATALOG = [
    { name: 'Томаты сладкие 500 г', code: '101', size: '500 г', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 149.00, cost: 132.50, last: 151.00, kind: 'product' },
    { name: 'Моцарелла 2 кг', code: '205', size: '2 кг', pack: 'кг', basePack: 1, vat: 20, ratio: 1, price: 1249.00, cost: 1087.00, last: 1260.00, kind: 'product' },
    { name: 'Мука пшеничная 10 кг', code: '310', size: '10 кг', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 899.00, cost: 812.00, last: 905.00, kind: 'product' },
    { name: 'Пеперони 1 кг', code: '412', size: '1 кг', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 1199.00, cost: 1090.00, last: 1210.00, kind: 'semi' },
    { name: 'Сливки 33% 1 л', code: '507', size: '1 л', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 450.00, cost: 410.00, last: 468.00, kind: 'product' },
    { name: 'Молоко 3,2% 1 л', code: '518', size: '1 л', pack: 'шт', basePack: 1, vat: 20, ratio: 1, price: 85.00, cost: 79.60, last: 88.00, kind: 'product' }
  ];
  var CD_PICK_COLS = [
    { key: 'name', title: 'Название', cls: 'c-pname' },
    { key: 'code', title: 'Код', cls: 'c-pcode' },
    { key: 'unit', title: 'Ед.', cls: 'c-punit' }
  ];
  var cdPickSelected = {};
  function cdCatalogKey(p) { return p.code + '|' + p.name; }
  function cdPickCount() { return Object.keys(cdPickSelected).length; }
  function cdPickFill() {
    var host = document.getElementById('pickDialog');
    if (!host) return;
    var slot = host.querySelector('[data-ad-slot="content"]');
    if (!slot) return;
    slot.innerHTML = '';
    var n = cdPickCount();
    var btn = document.getElementById('btnPickAdd');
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
    hinp.checked = n > 0 && n === CD_CATALOG.length;
    hinp.indeterminate = n > 0 && n < CD_CATALOG.length;
    hinp.setAttribute('aria-label', 'Отметить все позиции');
    hinp.addEventListener('change', function () {
      cdPickSelected = {};
      if (hinp.checked) CD_CATALOG.forEach(function (p) { cdPickSelected[cdCatalogKey(p)] = true; });
      cdPickFill();
    });
    hlab.appendChild(hinp);
    hlab.appendChild(el('span', 'ds-checkbox__box'));
    hc.appendChild(hlab);
    head.appendChild(hc);
    CD_PICK_COLS.forEach(function (c) {
      var th = el('div', 'ds-table-header-cell ' + c.cls);
      var box = el('div', 'ds-element-cell');
      box.appendChild(el('span', 'ds-table-header-cell__label', c.title));
      th.appendChild(box);
      head.appendChild(th);
    });
    wrap.appendChild(head);
    var body = el('div');
    CD_CATALOG.forEach(function (p, i) {
      var key = cdCatalogKey(p);
      var row = el('div', 'ds-table-content-row' + (i === CD_CATALOG.length - 1 ? ' is-last' : ''));
      var cell = el('div', 'ds-table-content-cell c-check');
      var lab = el('label', 'ds-checkbox');
      var inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.className = 'ds-checkbox__input';
      inp.setAttribute('data-pick', key);
      inp.setAttribute('aria-label', 'Выбрать позицию «' + p.name + '»');
      inp.checked = !!cdPickSelected[key];
      inp.addEventListener('change', function () {
        if (inp.checked) cdPickSelected[key] = true; else delete cdPickSelected[key];
        cdPickFill();
      });
      lab.appendChild(inp);
      lab.appendChild(el('span', 'ds-checkbox__box'));
      cell.appendChild(lab);
      row.appendChild(cell);
      CD_PICK_COLS.forEach(function (c) {
        var td = el('div', 'ds-table-content-cell ' + c.cls);
        var box;
        if (c.key === 'name' && window.DocumentsTableCells && window.DocumentsTableCells.nameCell) {
          box = window.DocumentsTableCells.nameCell(p.kind || 'product', p.name);
        } else {
          var tv = c.key === 'unit' ? (p.unit || p.pack || '—') : p[c.key];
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
  function cdOpenPicker() {
    var host = document.getElementById('pickDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    cdPickSelected = {};
    CD_CATALOG.forEach(function (p) { cdPickSelected[cdCatalogKey(p)] = true; });
    if (!host.__pickApplied) {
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
      host.__pickApplied = true;
    }
    cdPickFill();
    window.DocumentsAlertDialog.open(host);
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) { try { dlg.focus(); } catch (e) {} }
  }
  function cdClosePicker() {
    var host = document.getElementById('pickDialog');
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'state');
    }
  }
  function cdAddPickedProducts() {
    var m = cdView.model;
    if (!m) return 0;
    var nextUid = 1;
    (m.products || []).forEach(function (p) { nextUid = Math.max(nextUid, (Number(p.uid) || 0) + 1); });
    var added = 0;
    CD_CATALOG.forEach(function (p) {
      if (!cdPickSelected[cdCatalogKey(p)]) return;
      if ((m.products || []).some(function (it) { return it.code === p.code && it.name === p.name; })) return;
      /* добавленные позиции приходят с пустой ценой (как в ветке заполнения цен): цена заполняется
         кнопкой «Заполнить цены» — по себестоимости или по прейскуранту; до этого сумма «—» */
      m.products.push({
        uid: nextUid++, name: p.name, code: p.code, size: p.size, qty: 1, pack: p.pack, unit: p.pack,
        basePack: p.basePack, vat: p.vat, ratio: p.ratio, kind: p.kind, price: null, list: p.price,
        basePrice: p.price, sum: null, cost: p.cost, last: p.last, pl: p.price, tol: CD_PL_TOL
      });
      added++;
    });
    if (added) cdRecalcTotals(m);
    return added;
  }
  /* ── «Заполнить цены» (та же ветка): диалог способа заполнения для отмеченных позиций ── */
  var CD_FILL_CATS = [
    { key: 'base', label: 'Базовая', factor: 1 },
    { key: 'opt', label: 'Оптовая', factor: 0.95 }
  ];
  function cdFillCat(key) {
    for (var i = 0; i < CD_FILL_CATS.length; i++) if (CD_FILL_CATS[i].key === key) return CD_FILL_CATS[i];
    return CD_FILL_CATS[0];
  }
  function cdFillApplyOpen() {
    var h = document.getElementById('priceFillDialog');
    return !!(h && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(h));
  }
  function cdFillMarkupField() {
    var box = el('div', 'mp-shipfill__field');
    var inp = el('div', 'ds-input ds-input--m ds-input--populated mp-shipfill__input');
    var frame = el('div', 'ds-input__frame');
    var content = el('div', 'ds-input__content');
    var label = el('label', 'ds-input__label', 'Наценка, %');
    label.setAttribute('for', 'cdFillMarkup');
    var f = document.createElement('input');
    f.className = 'ds-input__field';
    f.id = 'cdFillMarkup';
    f.type = 'text';
    f.setAttribute('inputmode', 'decimal');
    f.setAttribute('autocomplete', 'off');
    f.setAttribute('aria-label', 'Наценка, %');
    f.value = String(cdView.fillMarkup === undefined || cdView.fillMarkup === null ? 0 : cdView.fillMarkup).replace('.', ',');
    f.addEventListener('input', function () {
      var v = parseFloat(String(f.value).replace(',', '.'));
      cdView.fillMarkup = isFinite(v) ? v : 0;
    });
    content.appendChild(label);
    content.appendChild(f);
    frame.appendChild(content);
    inp.appendChild(frame);
    box.appendChild(inp);
    return box;
  }
  function cdFillCatField() {
    var box = el('div', 'mp-shipfill__field');
    var cat = cdFillCat(cdView.fillCat);
    var form = el('div', 'ds-select-form ds-select-form--m ds-select-form--populated mp-shipfill__select');
    form.id = 'cdFillCatSelect';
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
    form.addEventListener('click', function () { cdOpenFillCatMenu(form); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cdOpenFillCatMenu(form); }
    });
    box.appendChild(form);
    return box;
  }
  function cdOpenFillCatMenu(anchor) {
    var h = document.getElementById('priceCatMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    window.Menu.open(h, anchor, {
      ariaLabel: 'Ценовая категория', align: 'start', width: '280px', zIndex: 1010, closeOnSelect: true,
      items: CD_FILL_CATS.map(function (c) { return { key: c.key, label: c.label }; })
    });
    anchor.setAttribute('aria-expanded', 'true');
  }
  function cdFillBuild() {
    var n = cdFillScopeCount();
    var wrap = el('div', 'mp-shipfill');
    wrap.id = 'cdFillForm';
    var group = el('div', 'ds-radio-group ds-radio-group--vertical mp-shipfill__opts');
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Способ заполнения цен');
    [['cost', 'По себестоимости'], ['price', 'По прейскуранту ресторана']].forEach(function (m) {
      var key = m[0];
      var on = (cdView.fillMode || 'cost') === key;
      var opt = el('div', 'ds-card ds-card--outlined ds-card--custom mp-shipfill__opt' + (on ? ' mp-shipfill__opt--on' : ''));
      var lab = el('label', 'ds-radio');
      var inp = document.createElement('input');
      inp.type = 'radio';
      inp.className = 'ds-radio__input';
      inp.name = 'cdFillMode';
      inp.value = key;
      inp.id = 'cdFillOpt-' + key;
      inp.checked = on;
      inp.addEventListener('change', function () {
        if (!inp.checked) return;
        cdView.fillMode = key;
        cdFillForm();
      });
      lab.appendChild(inp);
      lab.appendChild(el('span', 'ds-radio__box'));
      lab.appendChild(el('span', 'ds-radio__label', m[1]));
      opt.appendChild(lab);
      opt.appendChild(el('span', 'ds-radio__support', key === 'cost'
        ? 'Себестоимость единицы без НДС на дату документа, ' + cdFillDocDate()
        : 'Прейскурант «Основной» на ' + cdFillDocDate() + ', категория «' + cdFillCat(cdView.fillCat).label + '»'));
      if (key === 'cost' && on) opt.appendChild(cdFillMarkupField());
      if (key === 'price' && on) opt.appendChild(cdFillCatField());
      group.appendChild(opt);
    });
    wrap.appendChild(group);
    var info = el('div', 'mp-shipfill__info');
    var ico = el('span', 'ds-icon-size ds-icon-size--5x');
    var glyph = el('span', 'material-icons', 'info');
    glyph.setAttribute('aria-hidden', 'true');
    ico.appendChild(glyph);
    info.appendChild(ico);
    info.appendChild(el('span', 'mp-shipfill__info-txt', 'Цены в ' + n + ' ' + (cdPluralPos(n) === 'позиция' ? 'позиции' : 'позициях') + ' будут заменены.'));
    wrap.appendChild(info);
    return wrap;
  }
  /* ── форма «Заполнить цены»: диалог (основной вариант) или правая панель organisms.base.right-panel
        (вариант «панель справа», экран doc-fill-panel) — форма одна и та же, вторая пустая ── */
  var CD_FILL_PANEL = { title: 'Заполнить цены', ariaLabel: 'Заполнить цены', width: '480px', parts: { close: true, footer: true } };
  function cdFillDialogOpen() {
    var h = document.getElementById('priceFillDialog');
    return !!(h && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(h));
  }
  function cdFillPanelHost() { return document.getElementById('shipPanel'); }
  function cdFillPanelOpen() {
    var h = cdFillPanelHost();
    if (!h || h.hidden) return false;
    if (window.RightPanel && h.__rpConfig) return window.RightPanel.isOpen(h);
    return false;
  }
  function cdFillAnyOpen() { return cdFillDialogOpen() || cdFillPanelOpen(); }
  function cdEnsureFillPanel() {
    var host = cdFillPanelHost();
    if (host && window.RightPanel && !host.__rpConfig) window.RightPanel.render(host, CD_FILL_PANEL);
    return host;
  }
  function cdFillSyncExpanded() {
    var on = cdFillAnyOpen();
    ['btnPrice', 'linkChangePrice'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  function cdFillFormTo(target) {
    var dHost = document.getElementById('priceFillDialog');
    var dSlot = dHost ? dHost.querySelector('[data-ad-slot="content"]') : null;
    var pSlot = document.getElementById('shipFillPanel');
    if (dSlot) dSlot.innerHTML = '';
    if (pSlot) pSlot.innerHTML = '';
    if (target === 'panel') { if (pSlot) pSlot.appendChild(cdFillBuild()); return; }
    if (dSlot) dSlot.appendChild(cdFillBuild());
  }
  function cdFillForm() { cdFillFormTo(cdFillPanelOpen() ? 'panel' : 'dialog'); }
  function cdFillApplyOpen() { return cdFillAnyOpen(); }
  function cdOpenPriceFill() {
    var host = document.getElementById('priceFillDialog');
    if (!host || !window.DocumentsAlertDialog || !cdGoodsEditable() || !cdFillScopeCount()) return;
    cdView.fillMode = cdView.fillMode === 'price' ? 'price' : 'cost';
    if (cdView.fillMarkup === undefined) cdView.fillMarkup = 0;
    if (!cdView.fillCat) cdView.fillCat = 'base';
    if (!host.__fillApplied) {
      window.DocumentsAlertDialog.apply(host, {
        profile: 'confirm',
        title: 'Заполнить цены',
        description: 'Цены будут проставлены в позициях документа.',
        actions: [
          { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnFillCancel', close: false },
          { key: 'apply', label: 'Заполнить', style: 'accent-filled', primary: true, elId: 'btnFillApply', close: false }
        ],
        parts: { close: true, description: true, content: true, footer: true, summary: false }
      });
      host.__fillApplied = true;
    }
    cdFillFormTo('dialog');
    window.DocumentsAlertDialog.open(host);
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) { try { dlg.focus(); } catch (e) {} }
    cdFillSyncExpanded();
  }
  function cdFillScopeCount() {
    return cdSelectedCount() || ((cdView.model && cdView.model.products) || []).length;
  }
  function cdOpenPriceFillPanel() {
    if (!cdGoodsEditable() || !cdFillScopeCount()) return;
    if (cdView.fillMarkup === undefined) cdView.fillMarkup = 0;
    if (!cdView.fillCat) cdView.fillCat = 'base';
    cdOpenPriceFillPanelNow(0);
  }
  function cdOpenPriceFillPanelNow(tries) {
    var host = cdEnsureFillPanel();
    var hostPanel = document.getElementById('panel') || document.querySelector('.panel');
    if (hostPanel && host && host.parentElement !== hostPanel) hostPanel.appendChild(host);
    cdFillFormTo('panel');
    if (host && window.RightPanel && host.__rpConfig) {
      if (!window.RightPanel.isOpen(host)) window.RightPanel.open(host);
      cdFillSyncExpanded();
      return;
    }
    if (tries < 40) { setTimeout(function () { cdOpenPriceFillPanelNow(tries + 1); }, 50); return; }
    if (host) host.hidden = false;
    cdFillSyncExpanded();
  }
  function cdClosePriceFill() {
    var host = document.getElementById('priceFillDialog');
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'state');
    }
    var p = cdFillPanelHost();
    if (p && window.RightPanel && p.__rpConfig) window.RightPanel.close(p, 'state');
    cdFillSyncExpanded();
  }
  function cdConfirmPriceFill() {
    var m = cdView.model;
    if (!m) return;
    var host = document.getElementById('priceFillDialog');
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'confirm');
    }
    var p = cdFillPanelHost();
    if (p && window.RightPanel && p.__rpConfig) window.RightPanel.close(p, 'confirm');
    cdFillSyncExpanded();
    var key = cdView.fillMode === 'price' ? 'price' : 'cost';
    var factor = cdFillCat(cdView.fillCat).factor;
    var markup = Number(cdView.fillMarkup) || 0;
    var hasSel = cdSelectedCount() > 0;
    var n = 0;
    (m.products || []).forEach(function (pr) {
      if (hasSel && !cdView.selected[String(pr.uid)]) return;
      /* как в ветке заполнения цен: «по себестоимости» — себестоимость ед. × (1 + наценка/100),
         «по прейскуранту» — цена прейскуранта × коэффициент категории; у старых строк без list/cost —
         расчёт от цены строки (basePrice) */
      if (key === 'cost') {
        var cost = pr.cost != null ? Number(pr.cost) : (Number(pr.basePrice != null ? pr.basePrice : pr.price) || 0) * 0.888;
        pr.price = cdRound2(cost * (1 + markup / 100));
      } else {
        var list = pr.list != null ? Number(pr.list) : (Number(pr.basePrice != null ? pr.basePrice : pr.price) || 0);
        pr.price = cdRound2(list * factor);
      }
      pr.sum = cdRound2(pr.price * (pr.qty || 1));
      n++;
    });
    cdRecalcTotals(m);
    cdView.selected = {};
    cdRenderProducts(cdDocByUid(cdView.uid), m);
    showSnackResult('Цены заполнены: ' + n + ' ' + cdPluralPos(n), false, 4000, 'success');
  }
  function cdFillDocDate() {
    return (cdView.model && cdView.model.values && cdView.model.values.date) || '';
  }
  /* ── «Провести»: предупреждение, если цена позиции выходит за допустимое отклонение (PB-8307,
     ветка подсветки цены): окно post-invoice — текст предупреждения и счётчик позиций ── */
  var CD_POST_WARN = 'В документе присутствуют позиции, отклонение цены которых выходит за пределы допустимых пределов.';
  function cdOpenPostWarn() {
    var host = document.getElementById('postDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    var bad = cdBadCount(cdView.model);
    var total = ((cdView.model && cdView.model.products) || []).length;
    if (!host.__postApplied) {
      window.DocumentsAlertDialog.apply(host, { profile: 'post-invoice', description: CD_POST_WARN });
      host.__postApplied = true;
    }
    if (window.DocumentsAlertDialog.setDescription) {
      window.DocumentsAlertDialog.setDescription(host, CD_POST_WARN + '\nПозиций с отклонением цены: ' + bad + ' из\u00A0' + total + '.');
    }
    window.DocumentsAlertDialog.open(host);
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) { try { dlg.focus(); } catch (e) {} }
  }
  function cdConfirmPostDoc() {
    var host = document.getElementById('postDialog');
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'confirm');
    }
    var dp = cdDocByUid(cdView.uid);
    if (dp && dp.st !== 'posted') {
      dp.st = 'posted';
      cdView.model = null;
      cdView.selected = {};
      cdRenderCard();
      showSnackResult('Документ проведён', false, 2500, 'success');
    }
  }
  /* ── меню действий по строке «⋮» (PB-8424, ветка подсветки цены) и вспомогательные экраны
     «Элемент номенклатуры» / «Движение товара» — открываются в новой вкладке браузера ── */
  function cdRowMenuItems() {
    return [
      { key: 'nomenclature', label: 'Элемент номенклатуры', icon: 'package' },
      { key: 'movement', label: 'Движение товара', icon: 'show_chart' }
    ];
  }
  function cdDecorateRowMenu() {
    var items = document.querySelectorAll('#rowMenu .ds-menu-item[data-mn-key]');
    for (var i = 0; i < items.length; i++) {
      var key = items[i].getAttribute('data-mn-key');
      if (key !== 'nomenclature' && key !== 'movement') continue;
      if (items[i].querySelector('.ds-menu-item__element-right')) continue;
      var right = el('span', 'ds-menu-item__element-right');
      right.setAttribute('aria-hidden', 'true');
      var ico = el('span', 'ds-menu-item__icon');
      ico.innerHTML = '<span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">open_in_new</span></span>';
      right.appendChild(ico);
      items[i].appendChild(right);
      items[i].setAttribute('title', 'Откроется в новой вкладке браузера');
    }
  }
  function cdOpenRowMenu(p, anchor) {
    var h = document.getElementById('rowMenu');
    if (!h || !window.Menu || !anchor || !p) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    cdView.rowMenuUid = String(p.uid);
    window.Menu.open(h, anchor, {
      ariaLabel: 'Действия с позицией', align: 'end', closeOnSelect: true, width: '288px',
      items: cdRowMenuItems()
    });
    anchor.setAttribute('aria-expanded', 'true');
    cdDecorateRowMenu();
  }
  function cdRowMenuUrl(st, uid) {
    return location.href.split('#')[0].split('?')[0] + '?state=' + st + '&row=' + encodeURIComponent(uid);
  }
  var CD_MV_COLS = [
    { key: 'date', title: 'Дата', cls: 'c-mvdate' },
    { key: 'doc', title: 'Документ', cls: 'c-mvdoc' },
    { key: 'op', title: 'Операция', cls: 'c-mvop' },
    { key: 'in', title: 'Приход', cls: 'c-mvnum', num: true },
    { key: 'out', title: 'Расход', cls: 'c-mvnum', num: true },
    { key: 'rest', title: 'Остаток', cls: 'c-mvnum', num: true }
  ];
  function cdAuxQty(r) { return (Number(r.qty) || 0) + ' ' + (r.unit || r.pack || 'шт'); }
  function cdAuxRenderParams(hostId, fields) {
    var host = document.getElementById(hostId);
    if (!host || !window.Requisites) return;
    window.Requisites.render(host, { readonly: true, flat: true, columns: 2, sections: [{ key: 'main', fields: fields }] });
  }
  function cdMvHeadCell(col) {
    var th = el('div', 'ds-table-header-cell ' + col.cls + (col.num ? ' is-num' : ''));
    th.setAttribute('data-col', col.key);
    var ec = el('div', 'ds-element-cell');
    ec.appendChild(el('span', 'ds-table-header-cell__label', col.title));
    th.appendChild(ec);
    return th;
  }
  function cdMvCell(data, col) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
    var box = el('div', 'ds-table-content-cell__element');
    box.appendChild(el('span', 'ds-table-content-cell__label', data[col.key]));
    td.appendChild(box);
    return td;
  }
  function cdHideAux() {
    var mv = document.getElementById('pageMove');
    if (mv) mv.hidden = true;
    var it = document.getElementById('pageItem');
    if (it) it.hidden = true;
  }
  function cdShowAuxPage(kind) {
    var d = cdFindDoc('510044', 'Расходная накладная');
    if (d) cdOpenCard(d._uid);
    var cp = document.getElementById('cardPage');
    if (cp) cp.hidden = true;
    var pp = document.getElementById('postingsPage');
    if (pp) pp.hidden = true;
    var mv = document.getElementById('pageMove');
    if (mv) mv.hidden = kind !== 'movement';
    var it = document.getElementById('pageItem');
    if (it) it.hidden = kind !== 'item';
    var rows = (cdView.model && cdView.model.products) || [];
    var rid = decodeURIComponent((location.search.match(/[?&]row=([^&]+)/) || [])[1] || '');
    var r = null;
    rows.forEach(function (p, i) { if (String(p.uid) === rid) r = cdGoodsRow(p, i); });
    if (!r && rows.length) r = cdGoodsRow(rows[0], 0);
    if (!r) return;
    var docDate = (cdView.model && cdView.model.values && cdView.model.values.date) || '';
    if (kind === 'item') {
      cdAuxRenderParams('itemParams', [
        { id: 'name', type: 'static', label: 'Название', value: r.name },
        { id: 'code', type: 'static', label: 'Код поставщика', value: r.code || '—' },
        { id: 'art', type: 'static', label: 'Артикул поставщика', value: r.art || '—' },
        { id: 'sup', type: 'static', label: 'Название позиции поставщика', value: r.sup || '—' },
        { id: 'unit', type: 'static', label: 'Базовая единица', value: r.unit || r.pack || '—' },
        { id: 'pack', type: 'static', label: 'Фасовка', value: r.pack || '—' }
      ]);
      return;
    }
    cdAuxRenderParams('moveParams', [
      { id: 'product', type: 'static', label: 'Товар', value: r.name },
      { id: 'restaurant', type: 'static', label: 'Ресторан', value: 'Все рестораны (5)' },
      { id: 'warehouse', type: 'static', label: 'Склад', value: r.wh || 'Основной' },
      { id: 'period', type: 'static', label: 'Период', value: docDate }
    ]);
    var head = document.getElementById('mvHead');
    var body = document.getElementById('mvBody');
    if (head) {
      head.innerHTML = '';
      CD_MV_COLS.forEach(function (c) { head.appendChild(cdMvHeadCell(c)); });
    }
    if (body) {
      body.innerHTML = '';
      var row = el('div', 'ds-table-content-row is-last');
      var data = {
        date: docDate, doc: 'Приходная накладная № 510154', op: 'Приход',
        'in': cdAuxQty(r), out: '—', rest: cdAuxQty(r)
      };
      CD_MV_COLS.forEach(function (c) { row.appendChild(cdMvCell(data, c)); });
      body.appendChild(row);
    }
    var emp = document.getElementById('mvEmpty');
    if (emp) emp.hidden = true;
  }
  function cdOpenDeleteDialog() {
    var n = cdSelectedCount();
    if (!n) return;
    var host = document.getElementById('deleteDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    /* заголовок «Удалить позиции?» — как в ветке массового удаления и в профиле delete-position;
       в ветке заполнения цен заголовок с числом («Удалить 3 позиции?») — варианты спорные (1:1),
       оставлен профиль ДС */
    window.DocumentsAlertDialog.apply(host, {
      profile: 'delete-position',
      description: 'Выбранные позиции (' + n + ') будут удалены из документа.',
      actions: [
        { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnDlgCancel', close: false },
        { key: 'delete', label: 'Удалить', style: 'negative-filled', primary: true, elId: 'btnDlgConfirm', close: false }
      ]
    });
    cdView.dialogOpen = true;
    window.DocumentsAlertDialog.open(host);
  }
  function cdCloseDeleteDialog(reason) {
    var host = document.getElementById('deleteDialog');
    cdView.dialogOpen = false;
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, reason || 'cancel');
    }
  }
  function cdConfirmDeleteProducts() {
    var n = cdSelectedCount();
    if (!n || !cdView.model) { cdCloseDeleteDialog('cancel'); return; }
    cdView.model.products = cdView.model.products.filter(function (p) { return !cdView.selected[String(p.uid)]; });
    cdView.selected = {};
    cdRecalcTotals(cdView.model);
    cdCloseDeleteDialog('confirm');
    cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
    showSnackResult(cdDeletedLabel(n), false, 5000, 'success');
  }
  /* ── редактируемые ячейки «Продуктов» карточки: профиль molecules/documents/table-cells
     по типу документа (Input cell / Select cell); проведённый и удалённый документ — только текст ── */
  var CD_REQ_TO_CELLS = {
    'purchase-invoice': 'purchase-products',
    'expense-invoice': 'expense-products',
    'expense-invoice-admin': 'expense-products',
    'return-supplier': 'return-products',
    'return-customer': 'customer-return-products',
    'cooking-act': 'cooking-products',
    'write-off-act': 'writeoff-products',
    'internal-transfer': 'transfer-products',
    'service-acceptance': 'service-acceptance',
    'service-provision': 'service-provision',
    'sale-act': 'sales-products',
    'processing-act': 'cooking-products',
    'disassembly-act': 'apportion-products'
  };
  function cdCellsProfile(m) {
    var TC = window.DocumentsTableCells;
    if (!TC || !m) return null;
    var name = typeof TC.forRequisites === 'function' ? TC.forRequisites(m.profile) : (CD_REQ_TO_CELLS[m.profile] || null);
    return name && TC.profile(name) ? name : null;
  }
  /* единицы у количеств и фасовок — molecules.documents.table-cells: «1 шт», «1 кг»;
     деньги — «₽» (cdMoney), ставка НДС — «%» */
  function cdQtyUnit(text, p) {
    var tc = window.DocumentsTableCells;
    return tc && tc.qtyUnit ? tc.qtyUnit(text, tc.unitOf(p)) : text;
  }
  function cdGoodsCellText(col, p) {
    if (col.money) return p[col.key] == null ? '—' : cdMoney(p[col.key]);
    if (col.key === 'qty') return cdQtyUnit(String(p.qty), p);
    if (col.key === 'vat') return p.vat + ' %';
    if (col.key === 'ratio') return Number(p.ratio).toLocaleString('ru-RU', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    if (col.key === 'basePack' || col.key === 'qtyBase') return cdQtyUnit(String(p[col.key] == null ? '—' : p[col.key]), p);
    return String(p[col.key] == null ? '—' : p[col.key]);
  }
  var cdCellEdit = null;
  function cdCellNum(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
    if (!/^-?\d+(\.\d*)?$|^-?\.\d+$/.test(s)) return NaN;
    var v = parseFloat(s);
    return isFinite(v) ? v : NaN;
  }
  function cdProductByUid(uid) {
    var list = (cdView.model && cdView.model.products) || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].uid) === String(uid)) return list[i];
    return null;
  }
  function cdCommitCell(uid, key, raw) {
    var p = cdProductByUid(uid);
    if (!p) return false;
    var v = cdCellNum(raw);
    if (!(v > 0)) return false;
    var qty = Number(p.qty) || 0;
    if (key === 'qty') { p.qty = cdRound2(v); p.sum = cdRound2(v * (Number(p.price) || 0)); }
    else if (key === 'price') { p.price = cdRound2(v); p.sum = cdRound2(qty * p.price); }
    else if (key === 'fact') { p.fact = cdRound2(v); }
    else if (key === 'vat') { p.vat = v > 100 ? 100 : Math.round(v); }
    else return false;
    return true;
  }
  function cdFinishEdit(commit) {
    if (!cdCellEdit) return;
    var cur = cdCellEdit;
    cdCellEdit = null;
    if (commit) cdCommitCell(cur.uid, cur.key, cur.input.value);
    cdRecalcTotals(cdView.model);
    cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
  }
  function cdEditInputCell(p, col) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') + ' ds-element-form-field mp-edit-cell');
    td.setAttribute('data-col', col.key);
    td.setAttribute('data-row', String(p.uid));
    td.setAttribute('tabindex', '0');
    var ic = el('div', 'ds-input-cell');
    var frame = el('div', 'ds-input-cell__frame');
    frame.appendChild(el('span', 'ds-input-cell__label', cdGoodsCellText(col, p)));
    ic.appendChild(frame);
    td.appendChild(ic);
    function start(v) {
      if (cdCellEdit) cdFinishEdit(true);
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'ds-input-cell__label mp-cell-input';
      inp.value = v === undefined || v === null ? '' : String(v);
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('inputmode', 'decimal');
      inp.setAttribute('aria-label', col.title);
      frame.innerHTML = '';
      frame.appendChild(inp);
      td.classList.add('is-editing');
      td.tabIndex = -1;
      cdCellEdit = { uid: p.uid, key: col.key, cell: td, input: inp };
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); cdFinishEdit(true); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cdFinishEdit(false); }
      });
      inp.addEventListener('blur', function () { cdFinishEdit(true); });
      inp.focus();
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (err) {}
    }
    td.addEventListener('click', function () { start(p[col.key]); });
    td.addEventListener('keydown', function (e) {
      /* поле правки внутри ячейки: его собственные клавиши сюда не обрабатываем (иначе ввод «200» → «2») */
      if (e.target !== td) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(p[col.key]); }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); start(e.key); }
    });
    return td;
  }
  function cdEditSelectCell(p, col, profile) {
    var td = el('div', 'ds-table-content-cell ' + col.cls + ' ds-element-form-field mp-edit-cell mp-select-cell');
    td.setAttribute('data-col', col.key);
    td.setAttribute('data-row', String(p.uid));
    td.setAttribute('role', 'button');
    td.setAttribute('tabindex', '0');
    td.setAttribute('aria-haspopup', 'listbox');
    td.setAttribute('aria-expanded', 'false');
    td.setAttribute('aria-label', col.title);
    var sc = el('div', 'ds-select-cell');
    var inp = el('div', 'ds-select-cell__input');
    var frame = el('div', 'ds-select-cell__input-frame');
    frame.appendChild(el('span', 'ds-select-cell__label', String(p[col.key] === undefined || p[col.key] === null || p[col.key] === '' ? '—' : p[col.key])));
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
    function open() {
      var TC = window.DocumentsTableCells;
      var host = document.getElementById('cdCellMenu');
      var opts = TC ? TC.options(profile, col.key) : [];
      if (!host || !window.Menu || !opts.length) return;
      window.Menu.open(host, td, {
        ariaLabel: col.title, align: 'end', closeOnSelect: true, markChecked: true,
        defaults: { value: p[col.key] || '' },
        items: opts.map(function (v) { return { key: v, label: v, checked: p[col.key] === v }; })
      });
      host.__cdTarget = { uid: p.uid, key: col.key };
      td.setAttribute('aria-expanded', 'true');
    }
    td.addEventListener('click', function (e) { e.stopPropagation(); open(); });
    td.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
    return td;
  }
  function cdEditCell(p, col, kind, profile) {
    return kind === 'select' ? cdEditSelectCell(p, col, profile) : cdEditInputCell(p, col);
  }
  var cdCellMenuHost = document.getElementById('cdCellMenu');
  if (cdCellMenuHost) {
    cdCellMenuHost.addEventListener('menu-select', function (e) {
      var tgt = cdCellMenuHost.__cdTarget;
      var key = e.detail && e.detail.key;
      cdCellMenuHost.__cdTarget = null;
      if (!tgt || !key) return;
      var p = cdProductByUid(tgt.uid);
      if (p) p[tgt.key] = key;
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
    });
  }
  function cdRenderProducts(d, m) {
    m = m || cdView.model;
    if (!m) return;
    var editable = cdCardEditable(d);
    var hasPl = cdHasPriceList(m);
    if (!editable) cdView.selected = {};
    var cellsProfile = editable ? cdCellsProfile(m) : null;
    var editMap = cellsProfile ? window.DocumentsTableCells.editable(cellsProfile) : {};
    var rows = cdGoodsRows(m);
    cdGoodsHeadAll(editable, rows);
    cdRenderProductsBar(d, m, editable, rows);
    var body = document.getElementById('gtBody');
    if (!body) return;
    body.innerHTML = '';
    rows.forEach(function (p, i) {
      var isSel = editable && !!cdView.selected[String(p.uid)];
      /* жёлтый фон строки — только у позиции с отклонением цены (у позиции вне прайс-листа фон обычный) */
      var dRow = cdDev(p, hasPl, editable);
      var warnCls = dRow && dRow.kind === 'ok' && dRow.bad ? ' mp-hl-row' : '';
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : '') + warnCls +
        (isSel ? ' ds-table-content-row--selected' : ''));
      row.appendChild(cdGoodsCheckCell(p, editable, isSel));
      cdGoodsOrdered().forEach(function (col) {
        if (editMap[col.key]) { row.appendChild(cdEditCell(p, col, editMap[col.key], cellsProfile)); return; }
        var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : ''));
        td.setAttribute('data-col', col.key);
        var text = cdGoodsCellText(col, p);
        var box;
        if (col.key === 'name' && window.DocumentsTableCells && window.DocumentsTableCells.nameCell) {
          /* вид номенклатуры: иконка перед названием — molecules.documents.table-cells */
          box = window.DocumentsTableCells.nameCell(p.kind || 'product', text);
          var nl = box.querySelector('.ds-table-content-cell__label');
          if (nl && text.length > 16) nl.setAttribute('title', text);
          /* сверка цены с прайс-листом: статус отклонения / иконка «i» после названия */
          var dev = cdDev(p, hasPl, editable);
          if (dev && (dev.kind === 'absent' || (dev.kind === 'ok' && dev.bad))) box.appendChild(cdMarkEl(p, dev));
          /* меню действий по строке «⋮» после названия позиции (ветка подсветки цены, PB-8424) */
          var kb = document.createElement('button');
          kb.type = 'button';
          kb.className = 'mp-rowmenu ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text';
          kb.setAttribute('data-rowmenu-id', String(p.uid));
          kb.setAttribute('aria-haspopup', 'menu');
          kb.setAttribute('aria-expanded', 'false');
          kb.setAttribute('aria-label', 'Действия с позицией «' + text + '»');
          kb.setAttribute('title', 'Действия с позицией');
          kb.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">more_vert</span></span></span>';
          box.appendChild(kb);
        } else {
          box = el('div', 'ds-table-content-cell__element');
          var lbl = el('span', 'ds-table-content-cell__label', text);
          if (col.key === 'name' && text.length > 16) lbl.setAttribute('title', text);
          box.appendChild(lbl);
        }
        td.appendChild(box);
        row.appendChild(td);
      });
      row.appendChild(cdGoodsDeleteCell(p, editable));
      body.appendChild(row);
    });
    if (!rows.length) {
      /* пустое состояние — единый канон раздела: иллюстрация 194×120 и один текст по центру */
      var q = normSearch(cdView.query).trim();
      tableEmptyState(body, 'empty-products.svg',
        (q || (cdView.prodKinds || []).length) ? 'По запросу ничего не найдено' : 'В документе нет продуктов');
    }
    var foot = document.getElementById('goodsTotals');
    if (foot && window.DocumentsTotals) {
      var show = rows.length > 0 && cdView.on && cdView.screen === 'card' && cdView.tab === 'products';
      foot.hidden = !show;
      if (rows.length) {
        var tot = m.totals;
        if ((cdView.prodKinds || []).length) {
          /* фильтр по виду номенклатуры применён — итоги по видимым строкам */
          var sum = 0;
          rows.forEach(function (p) { sum += Number(p.total) || 0; });
          sum = cdRound2(sum);
          var vat = cdRound2(sum * 20 / 120);
          tot = { sumVat: sum, vat: vat, noVat: cdRound2(sum - vat) };
        }
        window.DocumentsTotals.apply(foot, { profile: 'card', values: tot });
      }
    }
    cdSyncFooters();
    cdSyncPostButton(d);
  }

  /* ── карточка: вкладки «ЭДО» и «Маркировка» ─────────────────────────────── */
  function cdRenderEdo(d, m) {
    var host = document.getElementById('paneEdo');
    if (!host) return;
    host.innerHTML = '';
    var edo = m.edo || {};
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
        title: edo.title || '', mode: 'default',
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
  function cdRenderMarking(d, m) {
    var host = document.getElementById('paneMarking');
    if (!host) return;
    host.innerHTML = '';
    var mk = m.marks || { summary: '', rows: [] };
    if (window.TableToolbar) {
      var bar = el('div', 'mp-pane__bar');
      host.appendChild(bar);
      window.TableToolbar.render(bar, {
        title: mk.summary || '', mode: 'default',
        parts: { title: true, after: false, filters: false, chips: false, selection: false, actions: true }
      });
    } else {
      host.appendChild(el('div', 'ds-text-body-m-16-normal-medium mp-mark__summary', mk.summary || ''));
    }
    var list = el('div', 'mp-mark__list');
    (mk.rows || []).forEach(function (row) {
      list.appendChild(el('div', 'ds-text-body-s-14-normal-regular mp-mark__row', row.name + ' — ' + row.status));
    });
    host.appendChild(list);
  }
  /* «Создать» → «Расходная накладная» (ветка заполнения цен): новый черновик РН 510061 с пустыми «Продуктами»,
     вкладка «Продукты»: пустое состояние, «Провести» недоступна без продуктов и цен */
  function cdNewExpenseDoc() {
    var d = cdFindDoc('510061', 'Расходная накладная');
    if (!d) return;
    d.st = 'draft';
    d.deleted = false;
    d.edo = false;
    d.items = [];
    d.s = 0; d.dataS = 0; d.noVat = 0; d.vat = 0;
    cdOpenCard(d._uid);
    cdView.tab = 'products';
    cdApplyTabs();
    cdRenderPanes();
    cdRenderProducts(d, cdView.model);
  }
  function cdRenderCard() {
    var d = cdDocByUid(cdView.uid);
    if (!d) return;
    if (!cdView.model) cdView.model = cdModel(d);
    var m = cdView.model;
    cdApplyHeader(d);
    cdApplyTabs();
    cdRenderPanes();
    cdRenderDetails(d, m);
    cdRenderProducts(d, m);
    cdRenderEdo(d, m);
    cdRenderMarking(d, m);
    cdSyncFooters();
    cdSyncPostButton(d);
  }
  /* «Провести» в шапке карточки: активна только при продуктах и заполненных ценах (после правок
     состава/цен кнопку обновляем на месте — шапку целиком не перерисовываем, чтобы не терять фокус поиска) */
  function cdSyncPostButton(d) {
    var btn = document.getElementById('btnCardPost');
    if (!btn || !d || d.st === 'posted' || d.st === 'approval' || d.deleted) return;
    var prods = (cdView.model && cdView.model.products) || [];
    var block = !prods.length ? 'Нельзя провести: не добавлены продукты'
      : prods.some(function (pr) { return pr.price === null || pr.price === undefined || pr.price === ''; }) ? 'Нельзя провести: не заполнены цены' : '';
    btn.disabled = !!block;
    btn.classList.toggle('ds-btn--disabled', !!block);
    btn.setAttribute('title', block || 'Провести');
  }

  /* ── экран «Проводки по счёту» ──────────────────────────────────────────── */
  var POSTING_COLS = [
    { key: 'accDate',  title: 'Учётная дата',     cls: 'c-accdate' },
    { key: 'postDate', title: 'Дата проводки',    cls: 'c-postdate' },
    { key: 'ptype',    title: 'Тип',              cls: 'c-ptype' },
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
  /* порядок колонок таблицы проводок — перетаскиванием за шапку */
  var cdPostingOrder = POSTING_COLS.map(function (c) { return c.key; });
  function cdPostingOrdered() {
    var out = [];
    cdPostingOrder.forEach(function (k) { POSTING_COLS.forEach(function (c) { if (c.key === k) out.push(c); }); });
    POSTING_COLS.forEach(function (c) { if (out.indexOf(c) === -1) out.push(c); });
    return out;
  }
  var IN_TYPES = ['Приходная накладная', 'Возврат от покупателя'];
  var PAYMENT_TYPES = ['Оплата накладной', 'Зачет оплаты накладной', 'Зачёт оплаты накладной'];
  var cdPostingsCache = null;
  var postingSort = { key: 'accDate', dir: 'asc' };

  function cdPostingKey(p) { return p.uid + '|' + p.type + '|' + p.accDate; }
  function isPaymentType(type) { return PAYMENT_TYPES.indexOf(type) !== -1; }
  function cdAllPostings() {
    if (cdPostingsCache) return cdPostingsCache;
    var out = [];
    docs.forEach(function (d) {
      if (d.st !== 'posted' || d.deleted) return;
      var date = cdShortDate(d.d);
      var isIn = IN_TYPES.indexOf(d.t) !== -1;
      var corrAcc = isIn ? 'Задолженность перед поставщиками' : (d.rev ? 'Торговая выручка' : 'Товары');
      var cpty = isIn ? ((d.sup && d.sup !== '—') ? d.sup : 'ООО «Пряники»')
        : ((d.rec && d.rec !== '—') ? d.rec : ((d.from && d.from !== '—') ? d.from : 'Склад Авроры_211'));
      var sum = Number(d.s) || 0;
      out.push({
        uid: d._uid, accDate: date, postDate: date, ptype: isIn ? 'Приход' : (d.t === 'Акт списания' ? 'Списание' : 'Расход'),
        number: d.n, orderNo: '—', corrAcc: corrAcc, chief: '—', corrCpty: cpty,
        comment: d.cmt ? ('Комментарий к документу № ' + d.n) : '—', debit: sum, credit: sum, dir: 1,
        concept: d.conc || 'Без концепции', ddvs: '—', restaurant: 'Основной', opiu: isIn
      });
      if (isIn && sum > 0) {
        out.push({
          uid: d._uid, accDate: date, postDate: date, ptype: 'Оплата накладной',
          number: d.n, orderNo: '—', corrAcc: 'Денежные средства, банк', chief: '—', corrCpty: cpty,
          comment: 'Оплата накладной', debit: sum, credit: sum, dir: -1,
          concept: d.conc || 'Без концепции', ddvs: 'Оплата накладных', restaurant: 'Основной'
        });
      }
    });
    cdPostingsCache = out;
    return out;
  }
  function cdPostingsAccount(uid) {
    var all = cdAllPostings();
    for (var i = 0; i < all.length; i++) if (String(all[i].uid) === String(uid)) return all[i].corrAcc;
    return '';
  }
  function cdPostingsRows() {
    var list;
    if (cdView.opiu) list = cdAllPostings().filter(function (p) { return p.opiu; });
    else list = cdAllPostings().filter(function (p) { return String(p.uid) === String(cdView.uid); });
    list = list.filter(function (p) { return !cdView.deletedPost[cdPostingKey(p)]; }).map(function (p) {
      var c = {};
      for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) c[k] = p[k];
      return c;
    });
    list.sort(function (a, b) {
      return cdDateKey(a.accDate) === cdDateKey(b.accDate) ? 0 : (cdDateKey(a.accDate) < cdDateKey(b.accDate) ? -1 : 1);
    });
    var run = 0;
    list.forEach(function (p) {
      run = cdRound2(run + (p.dir < 0 ? -p.credit : p.debit));
      p.balance = run;
    });
    if (postingSort.key && postingSort.key !== 'accDate') {
      var col = null;
      POSTING_COLS.forEach(function (c) { if (c.key === postingSort.key) col = c; });
      if (col) {
        var dir = postingSort.dir === 'asc' ? 1 : -1;
        list.sort(function (a, b) {
          var va = col.num ? (Number(a[col.key]) || 0) : (col.link ? String(a.number) : String(a[col.key] == null ? '' : a[col.key]).toLowerCase());
          var vb = col.num ? (Number(b[col.key]) || 0) : (col.link ? String(b.number) : String(b[col.key] == null ? '' : b[col.key]).toLowerCase());
          if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
          return String(va).localeCompare(String(vb), 'ru') * dir;
        });
      }
    }
    return list;
  }
  function cdPostingCellText(p, col) {
    if (col.money) return cdMoney(p[col.key]);
    var v = col.link ? p.number : p[col.key];
    return (v === undefined || v === null || v === '') ? '—' : String(v);
  }
  function cdTogglePostingSort(key) {
    postingSort = (postingSort.key === key)
      ? { key: key, dir: postingSort.dir === 'asc' ? 'desc' : 'asc' }
      : { key: key, dir: 'asc' };
    cdRenderPostings();
  }
  function cdBuildPostingsHead() {
    var head = document.getElementById('pthead');
    if (!head) return;
    head.innerHTML = '';
    cdPostingOrdered().forEach(function (col) {
      var on = postingSort.key === col.key;
      var th = el('div', 'ds-table-header-cell th-sort ' + col.cls + (col.num ? ' is-num' : ''));
      th.setAttribute('data-col', col.key);
      th.setAttribute('role', 'button');
      th.setAttribute('tabindex', '0');
      th.setAttribute('aria-label', 'Сортировать по столбцу «' + col.title + '»');
      if (on) th.setAttribute('aria-sort', postingSort.dir === 'asc' ? 'ascending' : 'descending');
      var ec = el('div', 'ds-element-cell ds-element-cell--text-ui');
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      content.appendChild(el('span', 'ds-text-ui__list-item', col.title));
      var right = el('span', 'ds-text-ui__element-right');
      var ico = el('span', 'ds-icon-size ds-icon-size--5x ds-icon-size--state th-ico' + (on ? ' is-on' : ''));
      var glyph = el('span', 'material-icons', on && postingSort.dir === 'asc' ? 'arrow_upward' : 'arrow_downward');
      glyph.setAttribute('aria-hidden', 'true');
      ico.appendChild(glyph);
      right.appendChild(ico);
      ui.appendChild(content);
      ui.appendChild(right);
      ec.appendChild(ui);
      th.appendChild(ec);
      th.addEventListener('click', function () { cdTogglePostingSort(col.key); });
      th.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cdTogglePostingSort(col.key); }
      });
      head.appendChild(th);
    });
    head.appendChild(el('div', 'ds-table-header-cell c-pdel'));
    var tbl = document.getElementById('ptbl');
    if (tbl) tbl.classList.add('is-sticky-del');
  }
  function cdPostingDeleteCell(p) {
    var td = el('div', 'ds-table-content-cell c-pdel');
    if (!cdView.canDeletePostings || !isPaymentType(p.ptype)) return td;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--negative ds-btn-icon--text';
    btn.setAttribute('data-posting-del', cdPostingKey(p));
    btn.setAttribute('aria-label', 'Удалить проводку');
    btn.setAttribute('title', 'Удалить проводку');
    btn.innerHTML = '<span class="ds-icon-size ds-icon-size--4x"><span class="material-icons" aria-hidden="true">delete</span></span>';
    btn.addEventListener('click', function () { cdOpenPostingDialog(p); });
    td.appendChild(btn);
    return td;
  }
  function cdPostingCell(p, col) {
    var text = cdPostingCellText(p, col);
    var td = el('div', 'ds-table-content-cell ' + col.cls + (col.num ? ' is-num' : '') + (col.link ? ' ds-table-content-cell--link' : ''));
    td.setAttribute('data-col', col.key);
    var box = el('div', 'ds-table-content-cell__element');
    if (col.link) {
      var ui = el('div', 'ds-text-ui');
      var content = el('div', 'ds-text-ui__content');
      var link = el('span', 'ds-text-ui__list-item mp-num-link', text);
      link.setAttribute('role', 'link');
      link.setAttribute('tabindex', '0');
      link.setAttribute('data-postings-number', p.number);
      link.setAttribute('aria-label', 'Открыть документ № ' + p.number);
      link.setAttribute('title', 'Открыть документ № ' + p.number);
      link.addEventListener('click', function () { cdOpenCard(p.uid); });
      link.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cdOpenCard(p.uid); }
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
  function cdBuildPostingsBody(rows) {
    var body = document.getElementById('ptbody');
    if (!body) return;
    body.innerHTML = '';
    if (!rows.length) {
      /* пустое состояние — единый канон раздела: иллюстрация 194×120 и один текст по центру */
      tableEmptyState(body, 'empty-search.svg', 'По этому документу проводок ещё не было');
      return;
    }
    rows.forEach(function (p, i) {
      var row = el('div', 'ds-table-content-row' + (i === rows.length - 1 ? ' is-last' : ''));
      POSTING_COLS.forEach(function (col) { row.appendChild(cdPostingCell(p, col)); });
      row.appendChild(cdPostingDeleteCell(p));
      body.appendChild(row);
    });
  }
  function cdRenderPostingsTotals(rows) {
    var host = document.getElementById('postingsTotals');
    if (!host) return;
    var show = cdView.on && cdView.screen === 'postings' && rows.length > 0;
    host.hidden = !show;
    if (!show) { cdSyncFooters(); return; }
    var debit = 0, credit = 0;
    rows.forEach(function (p) { debit += Number(p.debit) || 0; credit += Number(p.credit) || 0; });
    debit = cdRound2(debit);
    credit = cdRound2(credit);
    if (window.DocumentsTotals) window.DocumentsTotals.setItems(host, [
      { kind: 'head', text: 'Итого:' },
      { kind: 'cell', id: 'debit', label: 'Дебет', value: cdMoney(debit) },
      { kind: 'cell', id: 'credit', label: 'Кредит', value: cdMoney(credit) },
      { kind: 'cell', id: 'diff', label: 'Разница', value: cdMoney(cdRound2(debit - credit)) }
    ]);
    cdSyncFooters();
  }
  function cdRenderPostings() {
    var title = document.getElementById('postingsTitle');
    var account = cdView.opiu ? 'Задолженность перед поставщиками' : cdPostingsAccount(cdView.uid);
    if (title) title.textContent = 'Проводки по счёту: ' + account;
    cdBuildPostingsHead();
    var rows = cdPostingsRows();
    cdBuildPostingsBody(rows);
    cdRenderPostingsTotals(rows);
  }

  /* ── диалог удаления проводки оплаты (PB-8725) ──────────────────────────── */
  var DIALOG_POSTING_TITLE = 'Удалить проводку оплаты?';
  var DIALOG_POSTING_ACTIONS = [
    { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnPostingDlgCancel', close: false },
    { key: 'delete', label: 'Удалить', style: 'negative-filled', primary: true, elId: 'btnPostingDlgConfirm', close: false }
  ];
  function cdPostingDialogText(p) {
    var type = p && p.ptype ? p.ptype : 'Оплата накладной';
    var date = p && p.accDate ? p.accDate : '20.12.2026';
    return 'Проводка "' + type + '" от ' + date + ' будет удалена. Документ снова будет считаться неоплаченным, ' +
      'и его можно будет изменить или удалить. Восстановить удалённую проводку нельзя — её можно только создать заново.';
  }
  function cdInitPostingDialog() {
    var host = document.getElementById('delPostingDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    if (host.__cdDialogBound) return;
    host.__cdDialogBound = true;
    host.addEventListener('documents-dialog-action', function (e) {
      var a = e.detail && e.detail.action;
      if (a === 'delete') cdConfirmDeletePosting();
      else if (a === 'cancel') cdCloseDialog('cancel');
    });
    host.addEventListener('documents-dialog-close', function () { cdView.pendingPost = null; });
  }
  function cdOpenPostingDialog(p) {
    var host = document.getElementById('delPostingDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    cdView.pendingPost = p || null;
    window.DocumentsAlertDialog.apply(host, {
      profile: 'delete-position', title: DIALOG_POSTING_TITLE,
      description: cdPostingDialogText(cdView.pendingPost), actions: DIALOG_POSTING_ACTIONS
    });
    window.DocumentsAlertDialog.open(host);
  }
  function cdCloseDialog(reason) {
    var host = document.getElementById('delPostingDialog');
    cdView.pendingPost = null;
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, reason || 'cancel');
    }
  }
  function cdConfirmDeletePosting() {
    var host = document.getElementById('delPostingDialog');
    var p = cdView.pendingPost;
    if (p) cdView.deletedPost[cdPostingKey(p)] = true;
    cdView.pendingPost = null;
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'confirm');
    }
    if (cdView.screen === 'postings') cdRenderPostings();
    showSnackResult('Проводка удалена', false, 5000, 'success');
  }

  /* ── переходы: список → карточка → проводки ─────────────────────────────── */
  function cdSetJournalHidden(hidden) {
    JOURNAL_PART_IDS.forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.hidden = hidden;
    });
  }
  function cdSyncFooters() {
    var listFoot = document.getElementById('tblFooter');
    var cardFoot = document.getElementById('goodsTotals');
    var postFoot = document.getElementById('postingsTotals');
    var any = (listFoot && !listFoot.hidden) || (cardFoot && !cardFoot.hidden) || (postFoot && !postFoot.hidden);
    document.body.classList.toggle('mp-pf-on', !!any);
  }
  function cdClosePage() {
    cdView.on = false;
    cdView.screen = 'list';
    cdView.opiu = false;
    document.body.classList.remove('mp-card-on');
    cdCloseDialog('state');
    var cp = document.getElementById('cardPage');
    if (cp) cp.hidden = true;
    var pp = document.getElementById('postingsPage');
    if (pp) pp.hidden = true;
    cdHideAux();
    cdSetJournalHidden(false);
  }
  function cdOpenCard(uid) {
    var d = cdDocByUid(uid);
    if (!d) return;
    cdCloseDialog('state');
    cdView.model = null;
    cdView.selected = {};
    cdView.prices = 'base';
    cdView.on = true;
    cdView.screen = 'card';
    cdView.uid = String(uid);
    cdView.tab = 'details';
    cdView.query = '';
    cdView.opiu = false;
    cdView.canPostings = true;
    document.body.classList.add('mp-card-on');
    document.body.classList.remove('mp-tbl-scrolled');
    cdSetJournalHidden(true);
    var cp = document.getElementById('cardPage');
    if (cp) cp.hidden = false;
    var pp = document.getElementById('postingsPage');
    if (pp) pp.hidden = true;
    cdHideAux();
    cdRenderCard();
  }
  function cdShowPostings(uid, opts) {
    opts = opts || {};
    if (!cdDocByUid(uid)) return;
    cdCloseDialog('state');
    cdView.on = true;
    cdView.screen = 'postings';
    cdView.uid = String(uid);
    cdView.opiu = false;
    cdView.canDeletePostings = opts.canDelete !== false;
    document.body.classList.add('mp-card-on');
    cdSetJournalHidden(true);
    var cp = document.getElementById('cardPage');
    if (cp) cp.hidden = true;
    var pp = document.getElementById('postingsPage');
    if (pp) pp.hidden = false;
    cdHideAux();
    cdRenderPostings();
  }
  function cdShowOpiu() {
    cdCloseDialog('state');
    cdView.on = true;
    cdView.screen = 'postings';
    cdView.opiu = true;
    cdView.canDeletePostings = false;
    document.body.classList.add('mp-card-on');
    cdSetJournalHidden(true);
    var cp = document.getElementById('cardPage');
    if (cp) cp.hidden = true;
    var pp = document.getElementById('postingsPage');
    if (pp) pp.hidden = false;
    cdHideAux();
    cdRenderPostings();
  }
  function cdBackToList() {
    cdClosePage();
    applyState((screenState && !CD_STATES[screenState]) ? screenState : 'plus');
  }
  function cdPaymentPosting(uid) {
    var list = cdAllPostings();
    for (var i = 0; i < list.length; i++) if (String(list[i].uid) === String(uid) && isPaymentType(list[i].ptype)) return list[i];
    return null;
  }
  function cdApplyState(id) {
    storyCancelRun();
    stopStory();
    cloneData();
    cdView.deletedPost = {};
    cdView.pendingPost = null;
    cdCloseDialog('state');
    document.body.classList.remove('mp-colfilter', 'mp-hdr-filters', 'mp-tbl-scrolled', 'mp-run-active', 'mp-story');
    document.body.classList.add('mp-card-on');
    hideSnack();
    hideRunProgress();
    closeSummary();
    closeAllMenus();
    closeFiltersPanel();
    cdSetJournalHidden(true);
    var pp = document.getElementById('postingsPage');
    if (pp) pp.hidden = true;
    var cp = document.getElementById('cardPage');
    if (cp) cp.hidden = false;
    var uidDoc = function (num, type) { var d = cdFindDoc(num, type); return d ? d._uid : null; };
    if (id === 'item' || id === 'movement') {
      cdShowAuxPage(id);
      if (typeof syncPanelTop === 'function') syncPanelTop();
      return;
    }
    if (id.indexOf('ship-') === 0) {
      cdClosePage();
      applyState('plus');
      var d1 = cdFindDoc('510044', 'Расходная накладная');
      var d2 = cdFindDoc('510061', 'Расходная накладная');
      clearSelection();
      if (id !== 'ship-after') {
        if (d1) selectedIds[d1._uid] = true;
        if (d2) selectedIds[d2._uid] = true;
      }
      render();
      if (id === 'ship-menu') setTimeout(function () {
        var b = document.getElementById('cdBtnShipList');
        if (b) cdOpenShipMenu(b);
      }, 0);
      if (id === 'ship-confirm') cdOpenShipConfirm('cost', 'list');
      if (id === 'ship-confirm-price') cdOpenShipConfirm('price', 'list');
      if (id === 'ship-after') showSnackResult('Отгружено: 2 документа, цены пересчитаны', true, 0, 'success');
      if (typeof syncPanelTop === 'function') syncPanelTop();
      return;
    }
    if (id === 'postings') {
      var dpUrl = cdDocFromUrl();
      cdShowPostings(dpUrl ? dpUrl._uid : uidDoc('510291', 'Приходная накладная'));
    } else if (id === 'delconfirm') {
      var u1 = uidDoc('510291', 'Приходная накладная');
      cdShowPostings(u1);
      cdOpenPostingDialog(cdPaymentPosting(u1));
    } else if (id === 'afterdelete') {
      var u2 = uidDoc('510291', 'Приходная накладная');
      var pay = cdPaymentPosting(u2);
      if (pay) cdView.deletedPost[cdPostingKey(pay)] = true;
      cdShowPostings(u2);
      showSnackResult('Проводка удалена', true, 0, 'success');
    } else if (id === 'nodel') {
      cdShowPostings(uidDoc('510291', 'Приходная накладная'), { canDelete: false });
    } else if (id === 'postings-empty') {
      cdShowPostings(uidDoc('510206', 'Приходная накладная'));
    } else if (id === 'opiu') {
      cdShowOpiu();
    } else if (id === 'doc-ship' || id === 'doc-ship-cost' || id === 'doc-ship-last' || id === 'doc-ship-readonly') {
      var uidShip = id === 'doc-ship-readonly' ? uidDoc('510057', 'Расходная накладная') : uidDoc('510044', 'Расходная накладная');
      cdOpenCard(uidShip);
      cdView.tab = 'products';
      cdApplyTabs();
      cdRenderPanes();
      if (id === 'doc-ship-cost' || id === 'doc-ship-last') {
        cdApplyPrices(id === 'doc-ship-cost' ? 'cost' : 'last');
        var np = cdView.model ? cdView.model.products.length : 0;
        showSnackResult('Цены пересчитаны: ' + np + ' ' + cdPluralPos(np), true, 0, 'success');
      }
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
    } else if (id === 'doc-del' || id === 'doc-del-confirm' || id === 'doc-del-readonly') {
      var uidDel = id === 'doc-del-readonly' ? uidDoc('510291', 'Приходная накладная') : uidDoc('510044', 'Расходная накладная');
      cdOpenCard(uidDel);
      cdView.tab = 'products';
      cdApplyTabs();
      cdRenderPanes();
      if (id !== 'doc-del-readonly' && cdView.model && cdView.model.products.length >= 2) {
        cdView.selected[String(cdView.model.products[0].uid)] = true;
        cdView.selected[String(cdView.model.products[1].uid)] = true;
      }
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      if (id === 'doc-del-confirm') cdOpenDeleteDialog();
    } else if (id === 'doc-fill-panel' || id === 'doc-fill-link' || id === 'doc-post-warn') {
      var uidFill = uidDoc('510044', 'Расходная накладная');
      cdOpenCard(uidFill);
      cdView.tab = 'products';
      cdView.priceLink = id === 'doc-fill-link';
      cdApplyTabs();
      cdRenderPanes();
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      if (id === 'doc-fill-panel') cdOpenPriceFillPanel();
      else if (id === 'doc-post-warn') cdOpenPostWarn();
      else {
        var linkTbl = document.getElementById('goodsTbl');
        var linkTh = document.querySelector('#gtHead [data-col="price"]');
        if (linkTbl && linkTh) {
          var ltr = linkTbl.getBoundingClientRect();
          var lhr = linkTh.getBoundingClientRect();
          linkTbl.scrollLeft += Math.round(lhr.left - ltr.left) - 48;
        }
      }
    } else {
      var uid = id === 'doc-posted' ? uidDoc('510291', 'Приходная накладная')
        : id === 'doc-deleted' ? uidDoc('510301', 'Приходная накладная')
        : id === 'docrn' ? uidDoc('510044', 'Расходная накладная')
        : id === 'docact' ? uidDoc('510112', 'Акт списания')
        : uidDoc('510154', 'Приходная накладная');
      cdOpenCard(uid);
      if (id === 'docmenu') setTimeout(function () {
        var toggle = document.querySelector('#cardHeader .hc__menu-toggle');
        if (toggle) toggle.click();
      }, 0);
    }
    if (typeof syncPanelTop === 'function') syncPanelTop();
  }

  /* ── отгрузка по цене (срез 4, ветка documents-shipment-price, PB-8433): выбор черновиков РН
     в списке и карточка черновика РН → «Отгрузить» + меню из трёх способов → диалог → пересчёт цен ── */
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
  function cdIsShipDoc(d) {
    return !!d && d.t === 'Расходная накладная' && d.st === 'draft' && !d.deleted && !d.edo;
  }
  function cdShipPrice(base, mode) {
    if (mode === 'cost') return Math.round(base * 0.888 * 100) / 100;
    if (mode === 'last') return Math.round(base * 1.012 * 100) / 100;
    return base;
  }
  function cdApplyPrices(mode) {
    if (!cdView.model) return;
    cdView.prices = mode;
    cdView.model.products.forEach(function (p) {
      p.price = cdShipPrice(p.basePrice, mode);
      p.sum = cdRound2(p.price * (p.qty || 1));
    });
    cdRecalcTotals(cdView.model);
  }
  function cdAddShipButton() {
    var host = document.getElementById('cardHeader');
    if (!host) return;
    var actions = host.querySelector('.hc__actions');
    if (!actions || actions.querySelector('#cdBtnShip')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cdBtnShip';
    btn.className = 'ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--outlined';
    btn.setAttribute('aria-label', 'Отгрузить');
    btn.setAttribute('title', 'Отгрузить');
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">unarchive</span></span></span>';
    actions.insertBefore(btn, actions.firstChild);
  }
  function cdOpenShipMenu(anchor) {
    var h = document.getElementById('shipMenu');
    if (!h || !window.Menu || !anchor) return;
    if (window.Menu.isOpen(h)) { window.Menu.close(h, 'toggle'); return; }
    window.Menu.open(h, anchor, {
      ariaLabel: 'Отгрузить', align: 'end', width: '320px', zIndex: 440, closeOnSelect: true,
      items: SHIP_ITEMS.map(function (it) { return { key: it.key, label: it.label, icon: it.icon }; })
    });
  }
  function cdSelectedShipDocs() {
    if (cdView.on) return [];
    return selectedDocs().filter(cdIsShipDoc);
  }
  function cdShipRowsCount() {
    if (cdView.shipFrom === 'card') return cdView.model ? cdView.model.products.length : 0;
    return cdSelectedShipDocs().reduce(function (a, d) { return a + ((d.items || []).length || 1); }, 0);
  }
  function cdOpenShipConfirm(key, from) {
    var host = document.getElementById('shipDialog');
    if (!host || !window.DocumentsAlertDialog) return;
    var meta = SHIP_META[key] || SHIP_META.cost;
    cdView.pendingShip = key;
    cdView.shipFrom = from || 'card';
    window.DocumentsAlertDialog.apply(host, {
      profile: 'confirm', title: meta.question,
      description: 'Цены в ' + cdShipRowsCount() + ' строках ' + meta.phrase + '. Действие отменить нельзя.',
      actions: [
        { key: 'cancel', label: 'Отмена', style: 'neutral-outlined', elId: 'btnShipCancel', close: false },
        { key: 'ship', label: 'Отгрузить', style: 'accent-filled', primary: true, elId: 'btnShipConfirm', close: false }
      ]
    });
    window.DocumentsAlertDialog.open(host);
  }
  function cdConfirmShip() {
    var key = cdView.pendingShip || 'cost';
    var host = document.getElementById('shipDialog');
    if (host && window.DocumentsAlertDialog && window.DocumentsAlertDialog.isOpen && window.DocumentsAlertDialog.isOpen(host)) {
      window.DocumentsAlertDialog.close(host, 'confirm');
    }
    var from = cdView.shipFrom;
    cdView.pendingShip = null;
    cdView.shipFrom = null;
    if (from === 'card') {
      var mode = key === 'cost' ? 'cost' : (key === 'last' ? 'last' : 'base');
      cdApplyPrices(mode);
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      var n = cdView.model ? cdView.model.products.length : 0;
      showSnackResult('Цены пересчитаны: ' + n + ' ' + cdPluralPos(n), false, 5000, 'success');
    } else {
      var n2 = cdSelectedShipDocs().length;
      clearSelection();
      render();
      showSnackResult('Отгружено: ' + n2 + ' документа, цены пересчитаны', false, 5000, 'success');
    }
  }
  function cdSyncListShip() {
    if (cdView.on) return;
    var btn = document.getElementById('cdBtnShipList');
    /* кнопка «Отгрузить» в списке — только на страницах с меню отгрузки (documents.html, расходная-накладная.html);
       в копии задачи documents-mass-post.html хоста меню нет — кнопку не показываем */
    if (!document.getElementById('shipMenu')) { if (btn && btn.parentNode) btn.parentNode.removeChild(btn); return; }
    var docsSel = cdSelectedShipDocs();
    var place = document.querySelector('.tha__right');
    if (!docsSel.length || !place) { if (btn && btn.parentNode) btn.parentNode.removeChild(btn); return; }
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'cdBtnShipList';
      btn.className = 'ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined';
      btn.setAttribute('aria-haspopup', 'menu');
      btn.setAttribute('aria-label', 'Отгрузить');
      btn.innerHTML = '<span class="ds-btn__label">Отгрузить</span><span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">arrow_drop_down</span></span></span>';
    }
    if (btn.parentNode !== place) place.appendChild(btn);
  }

  function cdBind() {
    var tbody = document.getElementById('tbody');
    if (tbody) {
      tbody.addEventListener('click', function (e) {
        if (runActive) return;
        var td = e.target && e.target.closest ? e.target.closest('[data-col="num"]') : null;
        if (!td) return;
        var row = td.closest('[data-uid]');
        if (row) cdOpenCard(row.getAttribute('data-uid'));
      });
      tbody.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var li = e.target && e.target.closest ? e.target.closest('[data-col="num"] .ds-text-ui__list-item') : null;
        if (!li) return;
        e.preventDefault();
        var row = li.closest('[data-uid]');
        if (row) cdOpenCard(row.getAttribute('data-uid'));
      });
    }
    var cardHeader = document.getElementById('cardHeader');
    if (cardHeader) {
      cardHeader.addEventListener('documents-header-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'postings') cdOpenPostingsTab();
        else if (a === 'back') cdBackToList();
        else if (a === 'save') showSnackResult('Изменения сохранены', false, 2000, 'success');
        else if (a === 'post') {
          var dp = cdDocByUid(cdView.uid);
          if (dp && dp.st !== 'posted') {
            /* без продуктов (или с незаполненными ценами) провести нельзя */
            if (!((cdView.model && cdView.model.products) || []).length) return;
            if ((cdView.model.products || []).some(function (pr) { return pr.price === null || pr.price === undefined || pr.price === ''; })) return;
            /* PB-8307: есть позиции с отклонением цены вне допуска — сначала окно предупреждения */
            if (cdCardEditable(dp) && cdBadCount(cdView.model) > 0) { cdOpenPostWarn(); return; }
            dp.st = 'posted';
            cdView.model = null;
            cdView.selected = {};
            cdRenderCard();
            showSnackResult('Документ проведён', false, 2500, 'success');
          }
        } else if (a === 'delete') {
          var dd = cdDocByUid(cdView.uid);
          if (dd) { dd.deleted = true; }
          cdBackToList();
          showSnackResult('Документ удалён', false, 2500, 'success');
        } else if (a === 'duplicate') {
          showSnackResult('Документ продублирован', false, 2000, 'success');
        }
      });
      cardHeader.addEventListener('header-content-search', function (e) {
        var v = (e.detail && (e.detail.value || '')) || '';
        /* только при смене запроса: открытие поиска с прежним значением отметки не сбрасывает */
        if (v === cdView.query) return;
        cdView.query = v;
        /* зависимость поиск -> отметки: запрос меняет набор видимых строк — отметки строк сбрасываются */
        cdView.selected = {};
        var d = cdDocByUid(cdView.uid);
        if (cdView.on && cdView.screen === 'card' && d) cdRenderProducts(d, cdView.model);
      });
    }
    var cardTabs = document.getElementById('cardTabs');
    if (cardTabs) cardTabs.addEventListener('documents-tabs-change', function (e) { cdSwitchTab(e.detail && e.detail.id); });
    var gtBody = document.getElementById('gtBody');
    if (gtBody) gtBody.addEventListener('change', function (e) {
      var t = e.target;
      var uid = t && t.getAttribute ? t.getAttribute('data-cd-check') : null;
      if (uid == null) return;
      if (t.checked) cdView.selected[uid] = true; else delete cdView.selected[uid];
      cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
    });
    var ptblBar = document.getElementById('ptblBar');
    if (ptblBar) {
      ptblBar.addEventListener('documents-toolbar-action', function (e) {
        var a = (e.detail && e.detail.action) || '';
        if (a === 'delete') cdOpenDeleteDialog();
        else if (a === 'filter') cdOpenProdFilterMenu(document.getElementById('btnProdFilter'));
        else if (a === 'add-products') cdOpenPicker();
        else if (a === 'price') cdOpenPriceFill();
      });
      ptblBar.addEventListener('documents-toolbar-clear-selection', function () {
        cdView.selected = {};
        cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      });
      ptblBar.addEventListener('cd-toolbar-clear', function () {
        cdView.selected = {};
        cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      });
    }
    var prodFilterMenu = document.getElementById('prodFilterMenu');
    if (prodFilterMenu) {
      prodFilterMenu.addEventListener('menu-apply', function (e) {
        cdView.prodKinds = ((e.detail && e.detail.value) || []).slice();
        cdView.selected = {};
        cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
        var fb = document.getElementById('btnProdFilter');
        if (fb) fb.setAttribute('aria-expanded', 'false');
      });
      prodFilterMenu.addEventListener('menu-reset', function () {
        cdView.prodKinds = [];
        cdView.selected = {};
        cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      });
      prodFilterMenu.addEventListener('menu-close', function () {
        var fb = document.getElementById('btnProdFilter');
        if (fb) fb.setAttribute('aria-expanded', 'false');
      });
    }
    var goodsColsMenu = document.getElementById('goodsColsMenu');
    if (goodsColsMenu) {
      goodsColsMenu.addEventListener('menu-apply', function (e) {
        var order = (e.detail && e.detail.order) || [];
        var checked = (e.detail && e.detail.value) || [];
        if (order.length) cdGoodsOrder = order.slice();
        GOODS_COLS.forEach(function (c) { cdGoodsHidden[c.key] = checked.length > 0 && checked.indexOf(c.key) === -1; });
        cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      });
      goodsColsMenu.addEventListener('menu-reset', function () {
        cdGoodsOrder = GOODS_COLS.map(function (c) { return c.key; });
        cdGoodsHidden = {};
        cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
      });
      goodsColsMenu.addEventListener('menu-close', function () { goodsColsMenuOpen = false; });
    }
    var createMenuHost = document.getElementById('createMenu');
    if (createMenuHost) {
      createMenuHost.addEventListener('menu-select', function (e) {
        var key = (e.detail && e.detail.key) || '';
        if (key === 'Расходная накладная') cdNewExpenseDoc();
      });
    }
    var delHost = document.getElementById('deleteDialog');
    if (delHost) {
      delHost.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'delete') cdConfirmDeleteProducts();
        else if (a === 'cancel') cdCloseDeleteDialog('cancel');
      });
      delHost.addEventListener('documents-dialog-close', function () { cdView.dialogOpen = false; });
    }
    var pickHost = document.getElementById('pickDialog');
    if (pickHost) {
      pickHost.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'add') {
          var n = cdAddPickedProducts();
          cdClosePicker();
          if (n) {
            cdRenderProducts(cdDocByUid(cdView.uid), cdView.model);
            showSnackResult('Добавлено ' + n + ' ' + cdPluralPos(n), false, 4000, 'success');
          }
        } else if (a === 'cancel') cdClosePicker();
      });
    }
    var fillHost = document.getElementById('priceFillDialog');
    if (fillHost) {
      fillHost.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'apply') cdConfirmPriceFill();
        else if (a === 'cancel') cdClosePriceFill();
      });
    }
    var postWarnHost = document.getElementById('postDialog');
    if (postWarnHost) {
      postWarnHost.addEventListener('documents-dialog-action', function (e) {
        var a = e.detail && e.detail.action;
        if (a === 'post') cdConfirmPostDoc();
        else if (a === 'cancel' && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(postWarnHost, 'cancel');
      });
      postWarnHost.addEventListener('documents-dialog-close', function () {});
    }
    var fillPanel = document.getElementById('shipPanel');
    if (fillPanel) {
      fillPanel.addEventListener('right-panel-close', function () { cdFillSyncExpanded(); });
    }
    var btnPanelCancel = document.getElementById('btnPanelCancel');
    if (btnPanelCancel) btnPanelCancel.addEventListener('click', function () { cdClosePriceFill(); });
    var btnPanelApply = document.getElementById('btnPanelApply');
    if (btnPanelApply) btnPanelApply.addEventListener('click', function () { cdConfirmPriceFill(); });
    /* «Назад» на экранах «Элемент номенклатуры» / «Движение товара» (открываются в новой вкладке) */
    ['moveHeader', 'itemHeader'].forEach(function (hid) {
      var hd = document.getElementById(hid);
      if (!hd) return;
      hd.addEventListener('header-content-action', function (e) {
        if (!e.detail || e.detail.action !== 'back') return;
        if (window.history.length > 1) window.history.back();
        else window.location.href = location.href.split('#')[0].split('?')[0] + '?state=docrn';
      });
    });
    var rowMenu = document.getElementById('rowMenu');
    if (rowMenu) {
      rowMenu.addEventListener('menu-select', function (e) {
        var key = (e.detail && e.detail.key) || '';
        var uid = cdView.rowMenuUid;
        if (!key || !uid) return;
        window.open(cdRowMenuUrl(key === 'movement' ? 'movement' : 'item', uid), '_blank');
      });
    }
    var gtBody = document.getElementById('gtBody');
    if (gtBody) {
      gtBody.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('.mp-rowmenu') : null;
        if (!b) return;
        e.preventDefault();
        var uid = b.getAttribute('data-rowmenu-id');
        var p = null;
        ((cdView.model && cdView.model.products) || []).forEach(function (x) {
          if (String(x.uid) === String(uid)) p = x;
        });
        if (p) cdOpenRowMenu(p, b);
      });
    }
    var fillCatMenu = document.getElementById('priceCatMenu');
    if (fillCatMenu) {
      fillCatMenu.addEventListener('menu-select', function (e) {
        var k = e.detail && (e.detail.key || (e.detail.item && e.detail.item.key));
        if (k) { cdView.fillCat = k; cdFillForm(); }
      });
      fillCatMenu.addEventListener('menu-close', function () {
        var f = document.getElementById('cdFillCatSelect');
        if (f) f.setAttribute('aria-expanded', 'false');
      });
    }
    var btnBack = document.getElementById('btnPostingsBack');
    if (btnBack) btnBack.addEventListener('click', function () {
      if (cdView.uid != null) cdOpenCard(cdView.uid); else cdBackToList();
    });
    var btnSave = document.getElementById('btnPostingsSave');
    if (btnSave) btnSave.addEventListener('click', function () {
      showSnackResult('Изменения сохранены', false, 2000, 'success');
    });
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('#cdBtnShip, #cdBtnShipList') : null;
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      cdOpenShipMenu(t);
    });
    var shipMenu = document.getElementById('shipMenu');
    if (shipMenu) shipMenu.addEventListener('menu-select', function (e) {
      var key = (e.detail && e.detail.key) || '';
      if (!key) return;
      cdOpenShipConfirm(key, (cdView.on && cdView.screen === 'card') ? 'card' : 'list');
    });
    var shipDlg = document.getElementById('shipDialog');
    if (shipDlg) shipDlg.addEventListener('documents-dialog-action', function (e) {
      var a = e.detail && e.detail.action;
      if (a === 'ship') cdConfirmShip();
      else if (a === 'cancel' && window.DocumentsAlertDialog) window.DocumentsAlertDialog.close(shipDlg, 'cancel');
    });
    cdInitPostingDialog();
  }

  var booted = false;
  var pendingState = null;

  function applySearchBlocks() {
    var headerHost = document.getElementById('docHeader');
    if (headerHost && window.DocumentsHeaderContent) window.DocumentsHeaderContent.apply(headerHost, {
      mode: 'journal',
      actionOverrides: {
        refresh: { style: 'neutral-outlined' },
        filters: {
          style: 'neutral-outlined', ariaLabel: 'Все фильтры', title: 'Все фильтры',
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
      /* без счётчика: надпись «Провести» (countTemplate: null) — ревью спеки 25.12.2026 */
      primaryAction: { attrs: { 'aria-haspopup': 'dialog' }, countTemplate: null }
    });
    var footerHost = document.getElementById('tblFooter');
    if (footerHost && window.DocumentsTotals) window.DocumentsTotals.apply(footerHost, { profile: 'journal', items: [] });
  }

  function bindFilterPanelUi() {
    var btnAllFilters = document.getElementById('btnAllFilters');
    if (btnAllFilters) btnAllFilters.addEventListener('click', function (e) { e.stopPropagation(); openFiltersPanel(); });
    var btnHeaderFilters = document.getElementById('btnHeaderFilters');
    if (btnHeaderFilters) btnHeaderFilters.addEventListener('click', function (e) { e.stopPropagation(); openFiltersPanel(); });
  }

  function bootSearch() {
    if (booted) return;
    booted = true;
    applySearchBlocks();
    bindSearchUi();
    cdBind();
    bindFilterPanelUi();
    bindMenus();
    bindSummaryDialog();
    initSearch();
    buildQuickFilters();
    fitQuickFields();
    initFiltersBlock();
    /* без ?state=… открывается экран 1 «Список документов — фильтр в шапке страницы» (state=plus) — первый экран макета */
    var initial = pendingState || (location.search.match(/[?&]state=([a-z0-9-]+)/) || [])[1] || window.__mpDefaultState || 'plus';
    applyState(initial);
    /* после переноса страницы в кадр поле поиска остаётся открытым, но фокус не в нём */
    if (document.activeElement && document.activeElement.classList.contains('hc-search__input')) document.activeElement.blur();
    var scrollHost = document.querySelector('#panel .frame') || document.querySelector('.frame');
    if (scrollHost) scrollHost.addEventListener('scroll', function () { closeColMenu(); closeCreateMenu(); closeColFilterMenu(); hideResizeLine(); });
    var tblScrollHost = document.getElementById('tbl');
    if (tblScrollHost) tblScrollHost.addEventListener('scroll', function () { syncTableSticky(); syncTableHeader(); });
    window.addEventListener('resize', function () { closeColMenu(); closeCreateMenu(); closeColFilterMenu(); hideResizeLine(); });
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
  setTimeout(function () { clearInterval(bootPoll); bootSearch(); }, 4000);

  /* перетаскивание колонок за шапку: «Продукты» в карточке и проводки по счёту */
  if (window.DSPatterns && window.DSPatterns.colDrag) {
    window.DSPatterns.colDrag.register('goodsTbl', {
      move: function (key, targetKey, before) {
        var from = cdGoodsOrder.indexOf(key), ti = cdGoodsOrder.indexOf(targetKey);
        if (from < 0 || ti < 0) return;
        cdGoodsOrder.splice(from, 1);
        ti = cdGoodsOrder.indexOf(targetKey);
        cdGoodsOrder.splice(before ? ti : ti + 1, 0, key);
        if (cdView.uid) {
          var d = cdDocByUid(cdView.uid);
          if (d) cdRenderProducts(d, cdView.model || cdModel(d));
        }
      }
    });
    window.DSPatterns.colDrag.register('ptbl', {
      move: function (key, targetKey, before) {
        var from = cdPostingOrder.indexOf(key), ti = cdPostingOrder.indexOf(targetKey);
        if (from < 0 || ti < 0) return;
        cdPostingOrder.splice(from, 1);
        ti = cdPostingOrder.indexOf(targetKey);
        cdPostingOrder.splice(before ? ti : ti + 1, 0, key);
        cdRenderPostings();
      }
    });
  }
})();
