/* Реестр панели ревью (ds-review.js) — папка _prototype.
   Прототип «КДС · План по заблаговременным заказам» (Jira PB-8536 «Дизайн: план по
   заблаговременным заказам на кухонном экране WebKDS», ТЗ — KDS/Plan/pb8536-plan-tz.md).
   Один файл kds-plan.html: 15 состояний, переключаются панелью «Экраны» (?state=<id>);
   в контенте ссылок-переключателей нет. */
window.dsLayouts = {
  проект: 'КДС · План по заблаговременным заказам',
  задача: {
    ключ: 'PB-8536',
    название: 'Дизайн: план по заблаговременным заказам на кухонном экране WebKDS',
    url: 'https://jira.iiko.ru/browse/PB-8536'
  },
  адаптив: false,
  шаги: [
    { file: 'kds-plan.html', state: 'base', title: '1. Экран заказов · «План» в шапке, без индикатора (вариант А)' },
    { file: 'kds-plan.html', state: 'base-new', title: '2. Экран заказов · индикатор новых позиций' },
    { file: 'kds-plan.html', state: 'base-dishes', title: '3. Экран по блюдам · «План» в шапке, без индикатора' },
    { file: 'kds-plan.html', state: 'base-dishes-new', title: '4. Экран по блюдам · индикатор новых позиций' },
    { file: 'kds-plan.html', state: 'base-foot', title: '5. Вариант Б · «План» в подвале, индикатор' },
    { file: 'kds-plan.html', state: 'plan', title: '6. План · данные, Итого ↓' },
    { file: 'kds-plan.html', state: 'plan-asc', title: '7. План · сортировка Итого ↑' },
    { file: 'kds-plan.html', state: 'plan-nocolor', title: '8. План · строка без цвета цеха' },
    { file: 'kds-plan.html', state: 'plan-many', title: '9. План · длинный список, прокрутка' },
    { file: 'kds-plan.html', state: 'plan-empty', title: '10. План · блюд нет' },
    { file: 'kds-plan.html', state: 'plan-error', title: '11. План · данные недоступны' },
    { file: 'kds-plan.html', state: 'plan-tablet', title: '12. План · планшет 1024×768' },
    { file: 'kds-plan.html', state: 'plan-mob', title: '13. Прямое открытие в мобильной вёрстке' },
    { file: 'kds-plan.html', state: 'icons', title: '14. Пиктограммы (кандидаты, не утверждены)' },
    { file: 'kds-plan.html', state: 'story', title: '15. Прогон сценариев' }
  ]
};
