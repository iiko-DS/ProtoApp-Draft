/* Реестр панели ревью (ds-review.js) — папка ProtoApp-Draft/Склад/Документы.
   Один прототип «Документы · массовое проведение черновиков», 10 состояний-экранов;
   переключаются панелью «Экраны» (без перезагрузки страницы) или параметром адреса state.
   В списке «Экраны» — только названия экранов, без длинных подсказок (заказчик 16.12.2026:
   «Почему там столько много информации, откуда она вообще там появилась? Непонятно»);
   подробное описание экранов — в TZ-documents-mass-post.md. */
window.dsLayouts = {
  проект: 'Склад · Документы',
  адаптив: true,
  шаги: [
    { file: 'documents-mass-post.html', state: 'default', title: '1. Документы · список' },
    { file: 'documents-mass-post.html', state: 'colfilter', title: '2. Документы · фильтры в шапке таблицы' },
    { file: 'documents-mass-post.html', state: 'check', title: '3. Документы · проверка — вариант 1' },
    { file: 'documents-mass-post.html', state: 'panel', title: '4. Документы · проверка — вариант 2' },
    { file: 'documents-mass-post.html', state: 'progress', title: '5. Документы · прогресс (снекбар)' },
    { file: 'documents-mass-post.html', state: 'progressbar', title: '6. Документы · прогресс (progress bar)' },
    { file: 'documents-mass-post.html', state: 'summary', title: '7. Документы · сводка' },
    { file: 'documents-mass-post.html', state: 'empty', title: '8. Документы · нет черновиков под фильтром' },
    { file: 'documents-mass-post.html', state: 'norights', title: '9. Документы · нет права проведения' },
    { file: 'documents-mass-post.html', state: 'story', title: '10. Итог · прогон сценариев' },
  ],
  подсказки: [
    { num: 4, target: '.mp-tbl', text: 'Полосы строк свёрстаны колонкой (ds-table-*-row { flex-direction: column }) — строку из ячеек не собрать; в каркасе разворачиваем в строку.' }
  ]
};

