/* Реестр панели ревью (ds-review.js) — папка ProtoApp-Draft/Склад/Документы.
   Один прототип «Документы · массовое проведение черновиков» — один файл documents.html (общий раздел) или его копия задачи documents-<задача>.html,
   9 экранов-состояний в общем documents.html; в копии documents-mass-post.html — только 4 экрана
   (список, прогресс, итог, прогон сценариев); проверки перед проведением нет (заказчик 20.12.2026:
   «Не будет проверки перед проведением вообще») — «Провести: N» сразу запускает проведение;
   экран 1 — состояние state=plus «Список документов — фильтр в шапке страницы»,
   копия экрана, а не файла: заказчик 16.12.2026 «сделай копию экрана номер один… поставь как первый экран»,
   17.12.2026 «Копия экрана, а не файла»;
   переключаются панелью «Экраны» (без перезагрузки страницы) или параметром адреса state.
   В списке «Экраны» — только названия экранов, без длинных подсказок (заказчик 16.12.2026:
   «Почему там столько много информации, откуда она вообще там появилась? Непонятно»);
   подробное описание экранов — в TZ-documents-mass-post.md.
   Список с чекбоксами выборочного проведения: полоса app-table-header-actions в режиме
   выделения (вариант 2) — «Выбрано: N» + крестик «Очистить выбор» и «Провести: N»;
   прогон сценариев — 9 шагов, 9-й — выбор 5 документов и «Провести: 5».
   Копия задачи «Документы — массовое удаление позиций» (PB-8594) — 8 экранов в documents-mass-delete.html;
   копия задачи «Документы — поиск и фильтры» (PB-8598 · PB-8596 · PB-8576) — 11 экранов в documents-search.html. */
/* текущий файл: общий documents.html или копия задачи documents-<задача>.html — экраны ведут в него же */
var __docsFile = (function () {
  var f = (location.pathname.split('/').pop() || '').split('?')[0];
  return /^documents(?:-[^/]+)?\.html$/i.test(f) ? f : 'documents.html';
})();
window.dsLayouts = __docsFile.toLowerCase() === 'documents-search.html' ? {
  /* копия задачи «Документы — поиск и фильтры»: 11 экранов поиска и фильтров */
  проект: 'Склад · Документы',
  задача: {
    ключ: 'PB-8598 · PB-8596 · PB-8576',
    название: 'Документы — поиск и фильтры',
    url: 'https://jira.iiko.ru/browse/PB-8598'
  },
  адаптив: true,
  шаги: [
{ file: __docsFile, state: 'default', title: '1. Список документов — поиск свёрнут' },
{ file: __docsFile, state: 'search', title: '2. Поиск по составу — «лосось»' },
{ file: __docsFile, state: 'searchzero', title: '3. Поиск по сумме — «0»' },
{ file: __docsFile, state: 'colfilter', title: '4. Меню фильтра «Поставщик» — поиск и выбор значения' },
{ file: __docsFile, state: 'sumfilter', title: '5. Меню фильтра «Сумма»' },
{ file: __docsFile, state: 'sumzero', title: '6. Фильтр «Нулевая сумма»' },
{ file: __docsFile, state: 'sumrange', title: '7. Фильтр «Сумма» — от 5 000' },
{ file: __docsFile, state: 'combined', title: '8. Поиск + поставщик + сумма' },
{ file: __docsFile, state: 'empty', title: '9. Нет результатов' },
{ file: __docsFile, state: 'rowfilter', title: '10. Поиск по столбцу в строке таблицы' },
{ file: __docsFile, state: 'story', title: '11. Прогон сценариев' },
  ]
} : __docsFile.toLowerCase() === 'documents-mass-delete.html' ? {
  /* копия задачи «Документы — массовое удаление позиций»: 8 экранов */
  проект: 'Склад · Документы',
  задача: {
    ключ: 'PB-8594',
    название: 'Документы: массовое удаление позиций из табличной части',
    url: 'https://jira.iiko.ru/browse/PB-8594'
  },
  адаптив: true,
  шаги: [
{ file: __docsFile, state: 'default', title: '1. Карточка ПН — 6 позиций' },
{ file: __docsFile, state: 'checked', title: '2. Выбрано 3 — «Удалить: 3»' },
{ file: __docsFile, state: 'allchecked', title: '3. Выбрано 6 — «Удалить: 6»' },
{ file: __docsFile, state: 'confirm', title: '4. Диалог «Удалить позиции?»' },
{ file: __docsFile, state: 'afterdelete', title: '5. Удалено 3 — итоги и снекбар' },
{ file: __docsFile, state: 'empty', title: '6. Все удалены — пустое состояние' },
{ file: __docsFile, state: 'readonly', title: '7. Проведённый документ — только чтение' },
{ file: __docsFile, state: 'story', title: '8. Прогон сценариев' },
  ]
} : __docsFile.toLowerCase() === 'documents-accounts-postings.html' ? {
  /* группа «Счета и проводки» (PB-4641 · PB-8725 · PB-8682 · PB-4671): 11 экранов ТЗ */
  проект: 'Склад · Документы',
  задача: {
    ключ: 'PB-4641 · PB-8725 · PB-8682 · PB-4671',
    название: 'Документы — Счета и проводки',
    url: 'https://jira.iiko.ru/browse/PB-4641'
  },
  адаптив: true,
  шаги: [
{ file: __docsFile, state: 'list', title: '1. Список документов — строка ПН № 510108' },
{ file: __docsFile, state: 'doc', title: '2. Полная карточка ПН — Детали, Продукты, ЭДО, Маркировка' },
{ file: __docsFile, state: 'docmenu', title: '3. Расходная накладная — пункт «Счета и проводки» в меню ⋮' },
{ file: __docsFile, state: 'postings', title: '4. Проводки документа — 3 проводки, иконки удаления у проводок оплаты' },
{ file: __docsFile, state: 'delconfirm', title: '5. Диалог «Удалить проводку оплаты?»' },
{ file: __docsFile, state: 'afterdelete', title: '6. После удаления проводки — остаток пересчитан, снекбар' },
{ file: __docsFile, state: 'nodel', title: '7. Нет права на удаление — иконок удаления нет' },
{ file: __docsFile, state: 'opiu', title: '8. Проводки по счёту из ОПиУ — чипсы счёта, периода, ресторана' },
{ file: __docsFile, state: 'empty', title: '9. Документ без проводок' },
{ file: __docsFile, state: 'norights', title: '10. Нет права на просмотр проводок' },
{ file: __docsFile, state: 'story', title: '11. Прогон сценариев' },
  ]
} : {
  проект: 'Склад · Документы',
  задача: {
    ключ: 'PB-8431',
    название: 'Приходная накладная: массовое проведение',
    url: 'https://jira.iiko.ru/browse/PB-8431'
  },
  адаптив: true,
  шаги: (function (list) {
    /* в копии задачи documents-mass-post.html оставлены только её экраны (список, прогресс, итог, прогон) */
    var omit = __docsFile.toLowerCase() === 'documents-mass-post.html'
      ? ['default', 'colfilter', 'progressbar', 'empty', 'norights']
      : [];
    return list.filter(function (s) { return omit.indexOf(s.state) === -1; }).map(function (s, i) {
      return { file: s.file, state: s.state, title: s.title.replace(/^\d+\.\s*/, (i + 1) + '. ') };
    });
  })([
{ file: __docsFile, state: 'plus', title: '1. Список документов — фильтр в шапке страницы' },
{ file: __docsFile, state: 'default', title: '2. Список документов — фильтры над таблицей' },
{ file: __docsFile, state: 'colfilter', title: '3. Список документов — фильтры в шапке таблицы' },
{ file: __docsFile, state: 'progress', title: '4. Проведение — прогресс в снекбаре' },
{ file: __docsFile, state: 'progressbar', title: '5. Проведение — полоса прогресса' },
{ file: __docsFile, state: 'summary', title: '6. Проведение — итог' },
{ file: __docsFile, state: 'empty', title: '7. Нет черновиков под фильтром' },
{ file: __docsFile, state: 'norights', title: '8. Нет права проведения' },
{ file: __docsFile, state: 'story', title: '9. Прогон сценариев' },
  ]),
  подсказки: [
    { num: 4, target: '.mp-tbl', text: 'Полосы строк свёрстаны колонкой (ds-table-*-row { flex-direction: column }) — строку из ячеек не собрать; в каркасе разворачиваем в строку.' }
  ]
};

