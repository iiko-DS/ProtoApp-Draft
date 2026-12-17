/* Реестр панели ревью (ds-review.js) — папка ProtoApp-Draft/Склад/Документы.
   Один прототип «Документы · массовое проведение черновиков», 11 экранов-состояний (экран 1 — копия
   списка documents-mass-post-copy.html, заказчик 16.12.2026: «сделай копию экрана номер один… поставь как первый экран»);
   переключаются панелью «Экраны» (без перезагрузки страницы) или параметром адреса state.
   В списке «Экраны» — только названия экранов, без длинных подсказок (заказчик 16.12.2026:
   «Почему там столько много информации, откуда она вообще там появилась? Непонятно»);
   подробное описание экранов — в TZ-documents-mass-post.md.
   Экраны 1 и 2 — список с чекбоксами выборочного проведения: полоса app-table-header-actions в режиме
   выделения (вариант 2) — «Выбрано: N» + крестик «Очистить выбор» и «Провести выбранные (N)»;
   экран 10 — прогон 9 сценариев, 9-й — выбор 5 из 10 черновиков. */
window.dsLayouts = {
  проект: 'Склад · Документы',
  адаптив: true,
  шаги: [
    { file: 'documents-mass-post-copy.html', state: 'default', title: '1. Документы · список дефолт плюс' },
    { file: 'documents-mass-post.html', state: 'default', title: '2. Документы · список' },
    { file: 'documents-mass-post.html', state: 'colfilter', title: '3. Документы · фильтры в шапке таблицы' },
    { file: 'documents-mass-post.html', state: 'check', title: '4. Документы · проверка — вариант 1' },
    { file: 'documents-mass-post.html', state: 'panel', title: '5. Документы · проверка — вариант 2' },
    { file: 'documents-mass-post.html', state: 'progress', title: '6. Документы · прогресс (снекбар)' },
    { file: 'documents-mass-post.html', state: 'progressbar', title: '7. Документы · прогресс (progress bar)' },
    { file: 'documents-mass-post.html', state: 'summary', title: '8. Документы · сводка' },
    { file: 'documents-mass-post.html', state: 'empty', title: '9. Документы · нет черновиков под фильтром' },
    { file: 'documents-mass-post.html', state: 'norights', title: '10. Документы · нет права проведения' },
    { file: 'documents-mass-post.html', state: 'story', title: '11. Итог · прогон сценариев' },
  ],
  подсказки: [
    { num: 4, target: '.mp-tbl', text: 'Полосы строк свёрстаны колонкой (ds-table-*-row { flex-direction: column }) — строку из ячеек не собрать; в каркасе разворачиваем в строку.' }
  ]
};

