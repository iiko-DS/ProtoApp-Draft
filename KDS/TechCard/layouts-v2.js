/* Реестр панели ревью (ds-review.js) — KDS/TechCard · версия 2 (kds-techcard-v2.html).
   Экран техкарт оформлен как экран стоп-листа v3: во весь кадр, своя шапка («К заказам»,
   «Тех. карты», поиск, часы · питание · настройки) и свой подвал.

   Реестр СВОЙ (лежит рядом, подключается в kds-techcard-v2.html строкой
   <script src="../../../Design-System/ds-review.js" data-registry="layouts-v2.js" defer></script>):
   в списке «Экраны» только экраны версии 2 — листание не уводит в kds-techcard.html, и наоборот
   (заказчик 15.12.2026: «почему я перемещаюсь на экране версии один, а попадаю на экран потом версии два»). */
window.dsLayouts = {
  проект: 'КДС · Поиск техкарт · версия 2 (как стоп-лист)',
  задача: {
    ключ: 'PB-8520',
    название: 'Дизайн: поиск и просмотр техкарт на кухонном экране WebKDS',
    url: 'https://jira.iiko.ru/browse/PB-8520'
  },
  /* КДС — фиксированный кухонный экран: селект «Размер» (1440/1024/375) не нужен,
     по контракту ДС «адаптив: false» секцию не выводит */
  адаптив: false,
  шаги: [
    { file: 'kds-techcard-v2.html', state: 'base', title: '1. Вход · экран заказов, «Тех. карты» в подвале' },
    { file: 'kds-techcard-v2.html', state: 'base-head', title: '2. Экран заказов · вход в шапке: «Тех. карты» и «Стоп-лист» (вариант Б)' },
    { file: 'kds-techcard-v2.html', state: 'tc-search', title: '3. Поиск · пустой запрос (шапка и подвал как у стоп-листа)' },
    { file: 'kds-techcard-v2.html', state: 'tc-attrs', title: '4. Поиск с запросом · «223»: одна строка, совпавшие реквизиты' },
    { file: 'kds-techcard-v2.html', state: 'tc-size-many', title: '5. Поиск · много размеров: 3 популярных + «Ещё»' },
    { file: 'kds-techcard-v2.html', state: 'tc-none', title: '6. Поиск · «Ничего не найдено»' },
    { file: 'kds-techcard-v2.html', state: 'tc-card', title: '7. Карточка техкарты' },
    { file: 'kds-techcard-v2.html', state: 'tc-card-tree', title: '8. Карточка · многоуровневый состав' },
    { file: 'kds-techcard-v2.html', state: 'tc-card-order', title: '9. Карточка из заказа' },
    { file: 'kds-techcard-v2.html', state: 'tc-card-small', title: '10. Малый формат · 1024×768, одна колонка' },
    { file: 'kds-techcard-v2.html', state: 'story', title: '11. Прогон сценариев · 20 пунктов' }
  ]
};
