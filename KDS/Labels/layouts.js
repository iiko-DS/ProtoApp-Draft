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
    { file: 'kds-labels.html', state: 'base-off', title: '3. Экран заказов · настройка выключена, входа нет' },
    { file: 'kds-labels.html', state: 'base-personal', title: '4. Экран заказов · персональная работа без доступа' },
    { file: 'kds-labels.html', state: 'lbl-catalog', title: '5. Окно печати · «В продаже», все типы' },
    { file: 'kds-labels.html', state: 'lbl-all', title: '6. Окно печати · «Вся номенклатура»' },
    { file: 'kds-labels.html', state: 'lbl-types', title: '7. Отбор по типам · последний тип не отключить' },
    { file: 'kds-labels.html', state: 'lbl-search', title: '8. Поиск «соус» · группировка сохранена' },
    { file: 'kds-labels.html', state: 'lbl-search-article', title: '9. Поиск по артикулу «000123»' },
    { file: 'kds-labels.html', state: 'lbl-search-empty', title: '10. Поиск без результатов' },
    { file: 'kds-labels.html', state: 'lbl-long', title: '11. Длинное название · многоточие и подсказка' },
    { file: 'kds-labels.html', state: 'lbl-single', title: '12. Позиция с единственным вариантом' },
    { file: 'kds-labels.html', state: 'lbl-variants', title: '13. Позиция · базовая единица, 1:1 и фасовки' },
    { file: 'kds-labels.html', state: 'lbl-qty-base', title: '14. Базовая единица · количество и быстрые значения' },
    { file: 'kds-labels.html', state: 'lbl-qty-11', title: '15. Фасовка 1:1 · количество и быстрые значения' },
    { file: 'kds-labels.html', state: 'lbl-pack', title: '16. Фасовка · число фасовок' },
    { file: 'kds-labels.html', state: 'lbl-pack-tirage', title: '17. Фасовка · число фасовок и тираж' },
    { file: 'kds-labels.html', state: 'lbl-invalid', title: '18. Недопустимое значение · количество 0,0005' },
    { file: 'kds-labels.html', state: 'lbl-invalid-tirage', title: '19. Недопустимое значение · тираж 100' },
    { file: 'kds-labels.html', state: 'lbl-sending', title: '20. Постановка выполняется' },
    { file: 'kds-labels.html', state: 'lbl-ok', title: '21. Задание принято в очередь' },
    { file: 'kds-labels.html', state: 'lbl-fail', title: '22. Отказ или ошибка постановки' },
    { file: 'kds-labels.html', state: 'lbl-barcode', title: '23. Предупреждение о штрихкоде' },
    { file: 'kds-labels.html', state: 'lbl-noprinter', title: '24. Принтер не настроен или недоступен' },
    { file: 'kds-labels.html', state: 'lbl-neworder', title: '25. Окно открыто · новый заказ' },
    { file: 'kds-labels.html', state: 'lbl-neworder-card', title: '26. Окно открыто · новый заказ в карточке позиции' },
    { file: 'kds-labels.html', state: 'lbl-closed', title: '27. Окно закрыто во время постановки' },
    { file: 'kds-labels.html', state: 'icons', title: '28. Пиктограммы (кандидаты, не утверждены)' },
    { file: 'kds-labels.html', state: 'story', title: '29. Прогон сценариев · 16 пунктов' }
  ]
};
