/* Реестр панели ревью (ds-review.js) — папка ProtoApp-Draft/Склад/Документы.
   Один прототип «Документы · массовое проведение черновиков» — один файл documents-mass-post.html,
   11 экранов-состояний (экран 1 — состояние state=plus «Список документов — фильтр в шапке страницы»,
   копия экрана, а не файла: заказчик 16.12.2026 «сделай копию экрана номер один… поставь как первый экран»,
   17.12.2026 «Копия экрана, а не файла»);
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
    { file: 'documents-mass-post.html', state: 'plus', title: '1. Список документов — фильтр в шапке страницы' },
    { file: 'documents-mass-post.html', state: 'default', title: '2. Список документов — фильтры над таблицей' },
    { file: 'documents-mass-post.html', state: 'colfilter', title: '3. Список документов — фильтры в шапке таблицы' },
    { file: 'documents-mass-post.html', state: 'check', title: '4. Проверка перед проведением — таблицы' },
    { file: 'documents-mass-post.html', state: 'panel', title: '5. Проверка перед проведением — панели' },
    { file: 'documents-mass-post.html', state: 'progress', title: '6. Проведение — прогресс в снекбаре' },
    { file: 'documents-mass-post.html', state: 'progressbar', title: '7. Проведение — полоса прогресса' },
    { file: 'documents-mass-post.html', state: 'summary', title: '8. Проведение — итог' },
    { file: 'documents-mass-post.html', state: 'empty', title: '9. Нет черновиков под фильтром' },
    { file: 'documents-mass-post.html', state: 'norights', title: '10. Нет права проведения' },
    { file: 'documents-mass-post.html', state: 'story', title: '11. Прогон сценариев' },
  ],
  подсказки: [
    { num: 4, target: '.mp-tbl', text: 'Полосы строк свёрстаны колонкой (ds-table-*-row { flex-direction: column }) — строку из ячеек не собрать; в каркасе разворачиваем в строку.' }
  ]
};

