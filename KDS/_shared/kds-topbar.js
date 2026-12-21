/* kds-topbar.js — единый компонент шапки KDS-прототипов.
   Возвращает разметку шапки (базовая 44px и страничная 68px); иконки питания и
   настроек всегда одни и те же, счётчики и часы — из этого же файла.
   Стили — в _shared/kds-topbar.css. */
(function () {
  'use strict';

  var SVG_PATHS = {
    clock_loader_40: 'M 10 20 C 8.62 20 7.32 19.74 6.1 19.21 C 4.88 18.69 3.83 17.97 2.93 17.08 C 2.03 16.18 1.31 15.12 0.79 13.9 C 0.26 12.68 0 11.38 0 10 C 0 8.62 0.26 7.32 0.79 6.1 C 1.31 4.88 2.03 3.83 2.93 2.93 C 3.83 2.03 4.88 1.31 6.1 0.79 C 7.32 0.26 8.62 0 10 0 C 11.38 0 12.68 0.26 13.9 0.79 C 15.12 1.31 16.18 2.03 17.08 2.93 C 17.97 3.83 18.69 4.88 19.21 6.1 C 19.74 7.32 20 8.62 20 10 C 20 11.38 19.74 12.68 19.21 13.9 C 18.69 15.12 17.97 16.18 17.08 17.08 C 16.18 17.97 15.12 18.69 13.9 19.21 C 12.68 19.74 11.38 20 10 20 Z M 10 18 C 11.07 18 12.09 17.8 13.08 17.4 C 14.06 17 14.93 16.43 15.68 15.68 L 10 10 L 10 2 C 7.77 2 5.88 2.78 4.33 4.33 C 2.78 5.88 2 7.77 2 10 C 2 12.23 2.78 14.13 4.33 15.68 C 5.88 17.23 7.77 18 10 18 Z',
    schedule_time: 'M 13.3 14.7 L 14.7 13.3 L 11 9.6 L 11 5 L 9 5 L 9 10.4 L 13.3 14.7 Z M 10 20 C 8.62 20 7.32 19.74 6.1 19.21 C 4.88 18.69 3.83 17.97 2.93 17.08 C 2.03 16.18 1.31 15.12 0.79 13.9 C 0.26 12.68 0 11.38 0 10 C 0 8.62 0.26 7.32 0.79 6.1 C 1.31 4.88 2.03 3.83 2.93 2.93 C 3.83 2.03 4.88 1.31 6.1 0.79 C 7.32 0.26 8.62 0 10 0 C 11.38 0 12.68 0.26 13.9 0.79 C 15.12 1.31 16.18 2.03 17.08 2.93 C 17.97 3.83 18.69 4.88 19.21 6.1 C 19.74 7.32 20 8.62 20 10 C 20 11.38 19.74 12.68 19.21 13.9 C 18.69 15.12 17.97 16.18 17.08 17.08 C 16.18 17.97 15.12 18.69 13.9 19.21 C 12.68 19.74 11.38 20 10 20 Z M 10 18 C 12.22 18 14.1 17.22 15.66 15.66 C 17.22 14.1 18 12.22 18 10 C 18 7.78 17.22 5.9 15.66 4.34 C 14.1 2.78 12.22 2 10 2 C 7.78 2 5.9 2.78 4.34 4.34 C 2.78 5.9 2 7.78 2 10 C 2 12.22 2.78 14.1 4.34 15.66 C 5.9 17.22 7.78 18 10 18 Z'
  };

  function svg(name, size, pad) {
    var it = SVG_PATHS[name];
    if (!it) return '';
    if (typeof it === 'string') it = { vb: 20, d: it };
    var s = size || 24;
    var p = pad || 0;
    var vb = it.vb || 20;
    var viewBox = p ? (-p) + ' ' + (-p) + ' ' + (vb + p * 2) + ' ' + (vb + p * 2) : '0 0 ' + vb + ' ' + vb;
    return '<svg class="kds-svg-ico" data-ico="' + name + '" viewBox="' + viewBox + '" width="' + s + '" height="' + s +
      '" style="width:' + s + 'px;height:' + s + 'px" fill="currentColor" aria-hidden="true" focusable="false">' +
      '<path d="' + it.d + '"/></svg>';
  }

  function ico(name) {
    return '<span class="material-icons" aria-hidden="true">' + name + '</span>';
  }

  function icons(opts) {
    opts = opts || {};
    return (opts.clock != null ? '<span class="' + (opts.clockClass || 'kds-tb-list') + '" data-clock>' + opts.clock + '</span>' : '') +
      '<button class="kds-iconbtn kds-iconbtn--power" type="button" data-act="power" aria-label="' + (opts.powerLabel || 'Питание') + '">' +
        '<span class="material-icons" aria-hidden="true">power_settings_new</span></button>' +
      '<button class="kds-iconbtn" type="button" data-pop="settings" aria-label="' + (opts.settingsLabel || 'Настройки') + '">' +
        '<span class="material-icons" aria-hidden="true">settings</span></button>';
  }

  function stats(opts) {
    opts = opts || {};
    var avg = '<button class="kds-tb-state kds-tb-state--clock" type="button" data-pop="metrics">' +
      '<span class="kds-tb-ico">' + svg('schedule_time', 24, 2) + '</span><b data-cnt="avg">' + (opts.avg || '14:32') + '</b></button>';
    if (!opts.stat) return avg;
    return '<button class="kds-tb-state kds-tb-state--accent" type="button" data-filter="run">' +
        '<span class="kds-tb-ico">' + svg('clock_loader_40', 24, 2) + '</span><b data-cnt="run">' + (opts.run != null ? opts.run : 12) + '</b></button>' +
      '<button class="kds-tb-state kds-tb-state--negative" type="button" data-filter="over">' +
        '<span class="kds-tb-ico">' + ico('info') + '</span><b data-cnt="over">' + (opts.over != null ? opts.over : 2) + '</b></button>' +
      '<button class="kds-tb-state kds-tb-state--positive" type="button" data-filter="done">' +
        '<span class="kds-tb-ico">' + ico('check_circle') + '</span><b data-cnt="done">' + (opts.done != null ? opts.done : 8) + '</b></button>' +
      avg;
  }

  function base(opts) {
    opts = opts || {};
    return '<div class="kds-topbar' + (opts.cls ? ' ' + opts.cls : '') + '">' +
      '<div class="kds-tb-lists">' +
        '<span class="kds-tb-list" data-clock>' + (opts.time || '') + '</span>' +
        '<button class="kds-tb-list kds-tb-pick" type="button" data-select="term">' + ico('monitor') + '<span data-val>Имя терминала</span></button>' +
        '<button class="kds-tb-list kds-tb-pick kds-tb-rest" type="button" data-select="rest">' + ico('person') + '<span data-val>Константинопольский</span><span class="kds-tb-chev material-icons" aria-hidden="true">keyboard_arrow_down</span></button>' +
        '<span class="kds-tb-states">' + (opts.extra || '') + stats(opts) + '</span>' +
      '</div>' +
      '<div class="kds-tb-icons">' + icons() + '</div>' +
    '</div>';
  }

  function back(opts) {
    opts = opts || {};
    return '<button class="' + (opts.cls || 'kds-tb-list kds-tb-pick kds-tb-back') + '" type="button"' +
      (opts.attrs ? ' ' + opts.attrs : '') + ' aria-label="' + (opts.label || opts.text || 'Назад') + '">' +
      '<span class="material-icons" aria-hidden="true">arrow_back</span><span data-val>' + (opts.text || '') + '</span>' +
      (opts.plus || '') + '</button>';
  }

  function page(opts) {
    opts = opts || {};
    return '<div class="kds-topbar' + (opts.cls ? ' ' + opts.cls : '') + '">' +
      '<div class="kds-tb-lists">' + (opts.back || '') + (opts.title || '') + (opts.extra || '') + '</div>' +
      '<div class="' + (opts.rightClass || 'kds-tb-right') + '">' + icons({ clock: opts.time, clockClass: opts.clockClass }) + '</div>' +
      '<div class="' + (opts.dividerClass || 'kds-tb-div') + '"></div>' +
    '</div>';
  }

  window.KDSTopbar = {
    base: base,
    page: page,
    back: back,
    icons: icons,
    stats: stats,
    ico: ico
  };
})();
