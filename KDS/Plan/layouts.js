/* Реестр панели ревью (ds-review.js) — папка _prototype.
   Прототип «КДС · План по заблаговременным заказам» (Jira PB-8536 «Дизайн: план по
   заблаговременным заказам на кухонном экране WebKDS», ТЗ — KDS/Plan/pb8536-plan-tz.md).
   Один файл kds-plan.html: 13 состояний в панели «Экраны» (?state=<id>); story-context скрыт
   из списка (открывается по ?state=story-context); в контенте ссылок-переключателей нет.
   25.12.2026 убраны экраны plan-snapshot (снимок времени), base-dishes-new, plan-dense, plan-tablet;
   добавлен plan-new («План · новые позиции отмечены»). */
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
    { file: 'kds-plan.html', state: 'base-foot', title: '4. Вариант Б · «План» в подвале, индикатор' },
    { file: 'kds-plan.html', state: 'plan', title: '5. План · данные, Итого ↓' },
    { file: 'kds-plan.html', state: 'plan-new', title: '6. План · новые позиции отмечены (пришли по точке)' },
    { file: 'kds-plan.html', state: 'plan-empty', title: '7. План · блюд нет' },
    { file: 'kds-plan.html', state: 'plan-error', title: '8. План · данные недоступны' },
    { file: 'kds-plan.html', state: 'plan-mob', title: '9. Прямое открытие в мобильной вёрстке' },
    { file: 'kds-plan.html', state: 'plan-kitchens', title: '10. План · несколько цехов на одном экране' },
    { file: 'kds-plan.html', state: 'plan-columns', title: '11. План · разделители колонок, вариант Б (на согласование)' },
    { file: 'kds-plan.html', state: 'story-hour', title: '12. Сценарий · смена часа и границы окна' },
    { file: 'kds-plan.html', state: 'story', title: '13. Сценарий · основной (общий рельс kds-rail)' }
  ]
};
