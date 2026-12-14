/* Раздел левого меню для прототипа «Склад · Документы»:
   раздел «Склад» получает второй уровень с пунктом «Документы» (выбран).
   Подключается ДО connect.js (window.APP_SIDENAV_SECTION с тем же id заменяет раздел,
   APP_SIDENAV_OPEN открывает его при старте). */
(function () {
  'use strict';

  window.APP_SIDENAV_SECTION = {
    id: 'stock',
    label: 'Склад',
    icon: 'warehouse',
    badge: '12',
    badgeStyle: 'positive',
    l2: {
      title: 'Склад',
      items: [
        { label: 'Остатки на складе' },
        { label: 'Документы', selected: true },
        { label: 'Автоматическое списание' },
        { label: 'Инвентаризация', arrow: 'down' },
        { label: 'Заказы поставщику', arrow: 'down' },
        { label: 'Складские зоны' },
        { label: 'Входящие заказы' }
      ]
    }
  };
  window.APP_SIDENAV_OPEN = 'stock';
})();
