/* Реестр панели ревью (ds-review.js) — KDS/TechCard.
   Прототип по Jira PB-8520 «Дизайн: поиск и просмотр техкарт на кухонном экране WebKDS».

   В панели — 20 шагов пути; 20-й (заказчик 10.12.2026: «Где 20 пункт???») — пример
   с ДРУГОЙ шапкой поиска: назад «К заказам», заголовок, поле 480 с микрофоном,
   время и линия под шапкой (state=tc-full). Прогон сценариев идёт после, без номера.
   Остальные состояния прототипа в файле есть и открываются прямой ссылкой ?state=<id>;
   полный список — в ТЗ pb8520-techcard-tz.md, §7а. */
window.dsLayouts = {
  проект: 'КДС · Поиск техкарт',
  /* КДС — фиксированный кухонный экран: селект «Размер» (1440/1024/375) не нужен,
     по контракту ДС «адаптив: false» секцию не выводит */
  адаптив: false,
  шаги: [
    { file: 'kds-techcard.html', state: 'base', title: '1. Экран заказов · вход «Тех. карты»' },
    { file: 'kds-techcard.html', state: 'base-dishes', title: '2. Режим «по блюдам» · вход доступен' },
    { file: 'kds-techcard.html', state: 'base-head', title: '3. Экран заказов · вход в шапке (вариант Б)' },

    { file: 'kds-techcard.html', state: 'tc-search', title: '4. Поиск · пустой запрос, все типы' },
    { file: 'kds-techcard.html', state: 'tc-name', title: '5. Поиск · название, кухонное' },
    { file: 'kds-techcard.html', state: 'tc-attrs', title: '6. Поиск · артикул и код одной строкой' },
    { file: 'kds-techcard.html', state: 'tc-filter', title: '7. Поиск · фильтр «Заготовки»' },
    { file: 'kds-techcard.html', state: 'tc-homonym', title: '8. Поиск · одноимённые позиции' },
    { file: 'kds-techcard.html', state: 'tc-size', title: '9. Поиск · выбор размера в строке' },
    { file: 'kds-techcard.html', state: 'tc-limit', title: '10. Поиск · выдача ограничена' },
    { file: 'kds-techcard.html', state: 'tc-none', title: '11. Поиск · ничего не найдено' },
    { file: 'kds-techcard.html', state: 'tc-error', title: '12. Поиск · данные недоступны' },

    { file: 'kds-techcard.html', state: 'tc-card', title: '13. Карточка техкарты · 1:1 по Figma' },
    { file: 'kds-techcard.html', state: 'tc-card-tree', title: '14. Карточка · детализация состава' },
    { file: 'kds-techcard.html', state: 'tc-card-none', title: '15. Карточка · техкарты нет' },
    { file: 'kds-techcard.html', state: 'tc-card-empty', title: '16. Карточка · состав не заполнен' },
    { file: 'kds-techcard.html', state: 'tc-card-loading', title: '17. Карточка · загрузка' },
    { file: 'kds-techcard.html', state: 'tc-card-order', title: '18. Карточка из заказа · как сейчас' },
    { file: 'kds-techcard.html', state: 'tc-back', title: '19. Поиск · возврат с условиями' },

    { file: 'kds-techcard.html', state: 'tc-full', title: '20. Поиск · другая шапка (назад «К заказам», поле 480)' },

    { file: 'kds-techcard.html', state: 'story', title: 'Прогон сценариев · анимация' }
  ]
};
