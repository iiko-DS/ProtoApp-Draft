/* Реестр панели ревью (ds-review.js) — KDS/Labels.
   Прототип по Jira PB-8407 «Дизайн: печать этикеток с кухонного экрана WebKDS».
   Полный список состояний (?state=) — ТЗ pb8407-labels-tz.md, §7. */
window.dsLayouts = {
  проект: 'КДС · Печать этикеток',
  задача: {
    ключ: 'PB-8407',
    название: 'Дизайн: печать этикеток с кухонного экрана WebKDS',
    url: 'https://jira.iiko.ru/browse/PB-8407'
  },
  адаптив: false,
  шаги: [
    { file: 'kds-labels.html', state: 'base', title: '1. Вход · экран заказов, «Этикетки» в подвале' },
    { file: 'kds-labels.html', state: 'base-head', title: '2. Экран заказов · вход в шапке (вариант Б)' },
    { file: 'kds-labels.html', state: 'base-off', title: '3. Экран заказов · входа нет (настройка выключена / нет доступа)' },
    { file: 'kds-labels.html', state: 'lbl-catalog', title: '4. Окно печати · «В продаже», все типы' },
    { file: 'kds-labels.html', state: 'lbl-filter', title: '5. Отбор · «Вся номенклатура» + чип «Заготовки»' },
    { file: 'kds-labels.html', state: 'lbl-search', title: '6. Поиск «соус» · группировка сохранена' },
    { file: 'kds-labels.html', state: 'lbl-search-empty', title: '7. Поиск без результатов' },
    { file: 'kds-labels.html', state: 'lbl-variants', title: '8. Позиция · базовая единица, 1:1 и фасовки' },
    { file: 'kds-labels.html', state: 'lbl-qty-base', title: '9. Базовая единица · количество и быстрые значения' },
    { file: 'kds-labels.html', state: 'lbl-pack-tirage', title: '10. Фасовка · число фасовок и тираж' },
    { file: 'kds-labels.html', state: 'lbl-invalid', title: '11. Недопустимое значение · количество 0,0005' },
    { file: 'kds-labels.html', state: 'lbl-sending', title: '12. Постановка выполняется' },
    { file: 'kds-labels.html', state: 'lbl-ok', title: '13. Задание принято в очередь' },
    { file: 'kds-labels.html', state: 'lbl-fail', title: '14. Отказ или ошибка постановки' },
    { file: 'kds-labels.html', state: 'lbl-barcode', title: '15. Предупреждение о штрихкоде' },
    { file: 'kds-labels.html', state: 'lbl-neworder', title: '16. Окно открыто · новый заказ' },
    { file: 'kds-labels.html', state: 'icons', title: '17. Пиктограммы (кандидаты, не утверждены)' },
    { file: 'kds-labels.html', state: 'story', title: '18. Прогон сценариев · 16 пунктов' }
  ]
};
