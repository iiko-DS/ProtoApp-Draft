/* Реестр панели ревью (ds-review.js) — папка _prototype.
   Прототип «КДС · План по заблаговременным заказам» (Jira PB-8536 «Дизайн: план по
   заблаговременным заказам на кухонном экране WebKDS», ТЗ — KDS/Plan/pb8536-plan-tz.md).
   Один файл kds-plan.html: 17 состояний, переключаются панелью «Экраны» (?state=<id>);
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
    { file: 'kds-plan.html', state: 'plan-tablet', title: '7. План · планшет 1024×768' },
    { file: 'kds-plan.html', state: 'plan-empty', title: '8. План · блюд нет' },
    { file: 'kds-plan.html', state: 'plan-error', title: '9. План · данные недоступны' },
    { file: 'kds-plan.html', state: 'plan-mob', title: '10. Прямое открытие в мобильной вёрстке' },
    { file: 'kds-plan.html', state: 'plan-dense', title: '11. План · плотная таблица (синтетические данные)' },
    { file: 'kds-plan.html', state: 'plan-kitchens', title: '12. План · несколько цехов на одном экране' },
    { file: 'kds-plan.html', state: 'plan-snapshot', title: '13. План · снимок времени (на согласование)' },
    { file: 'kds-plan.html', state: 'plan-columns', title: '14. План · разделители колонок, вариант Б (на согласование)' },
    { file: 'kds-plan.html', state: 'story', title: '15. Прогон сценариев · основной (общий рельс kds-rail)' },
    { file: 'kds-plan.html', state: 'story-hour', title: '16. Прогон · смена часа и границы окна' },
    { file: 'kds-plan.html', state: 'story-context', title: '17. Прогон · сохранение контекста' }
  ]
};
