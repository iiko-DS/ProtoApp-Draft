/* Реестр панели ревью (ds-review.js) — папка ProtoApp-Draft/Склад/Документы.
   Один прототип «Документы · массовое проведение черновиков» — один файл documents.html (общий раздел) или его копия задачи documents-<задача>.html,
   11 экранов-состояний в общем documents.html; в копии documents-mass-post.html — только экраны 1, 4, 6, 8, 11
   (экран 1 — состояние state=plus «Список документов — фильтр в шапке страницы»,
   копия экрана, а не файла: заказчик 16.12.2026 «сделай копию экрана номер один… поставь как первый экран»,
   17.12.2026 «Копия экрана, а не файла»);
   переключаются панелью «Экраны» (без перезагрузки страницы) или параметром адреса state.
   В списке «Экраны» — только названия экранов, без длинных подсказок (заказчик 16.12.2026:
   «Почему там столько много информации, откуда она вообще там появилась? Непонятно»);
   подробное описание экранов — в TZ-documents-mass-post.md.
   Экраны 1 и 2 — список с чекбоксами выборочного проведения: полоса app-table-header-actions в режиме
   выделения (вариант 2) — «Выбрано: N» + крестик «Очистить выбор» и «Провести: N»;
   экран 10 — прогон 9 сценариев, 9-й — выбор 5 из 10 черновиков. */
/* текущий файл: общий documents.html или копия задачи documents-<задача>.html — экраны ведут в него же */
var __docsFile = (function () {
  var f = (location.pathname.split('/').pop() || '').split('?')[0];
  return /^documents(?:-[^/]+)?\.html$/i.test(f) ? f : 'documents.html';
})();
window.dsLayouts = {
  проект: 'Склад · Документы',
  задача: {
    ключ: 'PB-8431',
    название: 'Приходная накладная: массовое проведение',
    url: 'https://jira.iiko.ru/browse/PB-8431'
  },
  адаптив: true,
  шаги: (function (list) {
    /* в копии задачи documents-mass-post.html оставлены только её экраны: 1, 4, 6, 8, 11 */
    var omit = __docsFile.toLowerCase() === 'documents-mass-post.html'
      ? ['default', 'colfilter', 'panel', 'progressbar', 'empty', 'norights']
      : [];
    return list.filter(function (s) { return omit.indexOf(s.state) === -1; }).map(function (s, i) {
      return { file: s.file, state: s.state, title: s.title.replace(/^\d+\.\s*/, (i + 1) + '. ') };
    });
  })([
{ file: __docsFile, state: 'plus', title: '1. Список документов — фильтр в шапке страницы' },
{ file: __docsFile, state: 'default', title: '2. Список документов — фильтры над таблицей' },
{ file: __docsFile, state: 'colfilter', title: '3. Список документов — фильтры в шапке таблицы' },
{ file: __docsFile, state: 'check', title: '4. Проверка перед проведением — таблицы' },
{ file: __docsFile, state: 'panel', title: '5. Проверка перед проведением — панели' },
{ file: __docsFile, state: 'progress', title: '6. Проведение — прогресс в снекбаре' },
{ file: __docsFile, state: 'progressbar', title: '7. Проведение — полоса прогресса' },
{ file: __docsFile, state: 'summary', title: '8. Проведение — итог' },
{ file: __docsFile, state: 'empty', title: '9. Нет черновиков под фильтром' },
{ file: __docsFile, state: 'norights', title: '10. Нет права проведения' },
{ file: __docsFile, state: 'story', title: '11. Прогон сценариев' },
  ]),
  подсказки: [
    { num: 4, target: '.mp-tbl', text: 'Полосы строк свёрстаны колонкой (ds-table-*-row { flex-direction: column }) — строку из ячеек не собрать; в каркасе разворачиваем в строку.' }
  ]
};

