/* Реестр панели ревью (ds-review.js) — KDS/TechCard · версия 1 (kds-techcard.html).
   Прототип по Jira PB-8520 «Дизайн: поиск и просмотр техкарт на кухонном экране WebKDS».

   В панели — 9 шагов + прогон сценариев (state=story): номера сквозные 1..10 и совпадают
   со счётчиком панели (N/10) и с цифрами в её шапке (заказчик 15.12.2026: «везде должна быть
   подпись у экранов цифровая… что в выпадающем списке, что где подписано экраны — одно и то же»):
   base → tc-search → tc-attrs → tc-size-many → tc-none → tc-card → tc-card-tree →
   tc-card-order → tc-card-small → story.
   Версия 2 (kds-techcard-v2.html — экран как у стоп-листа v3) — отдельный файл со СВОИМ реестром
   layouts-v2.js: списки экранов версий не смешиваются, листание не уводит в другой файл
   (заказчик 15.12.2026: «почему я перемещаюсь на экране версии один, а попадаю на экран потом версии два»).
   Остальные состояния открываются прямой ссылкой ?state=<id>; полный список — в ТЗ pb8520-techcard-tz.md, §7а. */
window.dsLayouts = {
  проект: 'КДС · Поиск техкарт',
  /* КДС — фиксированный кухонный экран: селект «Размер» (1440/1024/375) не нужен,
     по контракту ДС «адаптив: false» секцию не выводит */
  адаптив: false,
  шаги: [
    { file: 'kds-techcard.html', state: 'base', title: '1. Вход · экран заказов, «Тех. карты» в подвале' },
    { file: 'kds-techcard.html', state: 'tc-search', title: '2. Поиск · пустой запрос (попап 1248×768)' },
    { file: 'kds-techcard.html', state: 'tc-attrs', title: '3. Поиск с запросом · «223»: одна строка, совпавшие реквизиты' },
    { file: 'kds-techcard.html', state: 'tc-size-many', title: '4. Поиск · много размеров: 3 популярных + «Ещё»' },
    { file: 'kds-techcard.html', state: 'tc-none', title: '5. Поиск · «Ничего не найдено» (загрузка, ошибка, лимит — по ?state=)' },
    { file: 'kds-techcard.html', state: 'tc-card', title: '6. Карточка техкарты' },
    { file: 'kds-techcard.html', state: 'tc-card-tree', title: '7. Карточка · многоуровневый состав' },
    { file: 'kds-techcard.html', state: 'tc-card-order', title: '8. Карточка из заказа' },
    { file: 'kds-techcard.html', state: 'tc-card-small', title: '9. Малый формат · 1024×768, одна колонка' },
    { file: 'kds-techcard.html', state: 'story', title: '10. Прогон сценариев · 20 пунктов' }
  ]
};