// Сборка ProtoApp-Draft/KDS/Labels/kds-labels.html из базы KDS/Grid order/kds-grid.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const SRC = path.join(ROOT, 'Grid order', 'kds-grid.html');
const OUT = path.join(ROOT, 'Labels', 'kds-labels.html');

let s = fs.readFileSync(SRC, 'utf8');
const eol = s.includes('\r\n') ? '\r\n' : '\n';
s = s.replace(/\r\n/g, '\n');
const css = fs.readFileSync(path.join(HERE, 'labels-layer.css'), 'utf8').replace(/\r\n/g, '\n');
const js = fs.readFileSync(path.join(HERE, 'labels-layer.js'), 'utf8').replace(/\r\n/g, '\n');

const problems = [];
function rep(find, repl, label) {
  const n = s.split(find).length - 1;
  if (n !== 1) { problems.push(`${label || find.slice(0, 60)}: найдено ${n} (ожидалось 1)`); return; }
  s = s.replace(find, () => repl);
}
function repAllOne(find, repl, label) {
  // одна замена по всем вхождениям-якорям, если их ровно 1
  rep(find, repl, label);
}

/* 1. шапка: title */
rep('<title>КДС · Координатная сетка — прототип на ДС</title>',
    '<title>КДС · Печать этикеток — прототип на ДС</title>', 'title');

/* 2. шапка: HTML-комментарий */
{
  const a = s.indexOf('\n<!--\n');
  const b = s.indexOf('\n-->\n<script src="../../../Design-System/connect.js');
  if (a < 0 || b < 0 || b < a) problems.push('header comment: границы не найдены');
  else {
    const header = `
<!--
  ПРОТОТИП «КДС · Печать этикеток с кухонного экрана WebKDS» (задача PB-8407).

  ОТКУДА ЧТО ВЗЯТО:
    • постановка — Jira PB-8407 «Дизайн: печать этикеток с кухонного экрана WebKDS»,
      сценарии — вложение PB-8296-user-scenarios.md (сквозной пример: Соус песто 000123,
      Соус бешамель 000201, Соус чили 000301), разбор и ТЗ — KDS/Labels/pb8407-labels-tz.md;
    • база — экран заказов 1:1 из KDS/Grid order (kds-grid.html, состояние base): каркас кадра
      КДС (шапка 44 / доска / подвал 56), палитра --kds-*, карточки, строки-коробки 52,
      кнопки, .kds-tip, тёмная тема #121212 — без изменений;
    • над базой — слой задачи (стили и скрипт в этом же файле, помечены «СЛОЙ ЗАДАЧИ PB-8407»):
      вход «Этикетки» (вариант А — кнопка в подвале слева от «Отменить», вариант Б — иконка
      в шапке), окно печати 1248×768 (inset 16) поверх экрана заказов БЕЗ затемнения:
      каталог на всю ширину (режимы «В продаже» / «Вся номенклатура», поиск 48 в шапке, чипы
      типов 32 со счётчиками, группы по категориям) → карточка позиции (как в «Тех. картах»:
      «Назад» 48, заголовок — имя позиции, варианты печати 52, поля-значения «Количество на
      этикетке» / «Число фасовок» и «Тираж» 48 (тап открывает цифровую панель ввода 1:1 со
      стоп-листом v3: 560 по центру, #3a3a3a r12, поле ДС с крестиком, быстрые значения,
      сетка 3×4 клавиш 60, «Закрыть» 56), итог, «Печать» 48), диалог предупреждения о штрихкоде;
    • каркас страницы — подключение одной строкой: ../../../Design-System/connect.js
      с флагами data-no-header data-no-sidenav; панель ревью и селект «Экраны» приходят сами
      (ds-review.js из connect.js), реестр — layouts.js рядом;
    • из ДС — только шрифт Roboto, иконки Material Icons Outlined и токены отступов --ds-space-*;
      классов ds-* в разметке прототипа НЕТ;
    • демо-данные — только из ТЗ/сценариев (три позиции, варианты печати, штрихкоды условные
      13-значные); в контенте ссылок-переключателей нет, переключение — ?state=<id>.

  СОСТОЯНИЯ (17 в панели + скрытый icons): base, base-head, base-off, lbl-catalog, lbl-filter,
    lbl-search, lbl-search-empty, lbl-variants, lbl-qty-base, lbl-pack-tirage, lbl-invalid,
    lbl-sending, lbl-ok, lbl-fail, lbl-barcode, lbl-neworder, story; icons — по ?state=icons.
  Реестр шагов панели ревью — layouts.js (17 шагов, номера 1..17).
-->`;
    s = s.slice(0, a) + header + s.slice(b + '\n-->'.length);
  }
}

/* 3. стили слоя перед </style> (после </style> в базе — скрипт общей шапки KDS) */
rep('</style>\n<script src="../_shared/kds-topbar.js"></script>\n</head>',
    css + '\n</style>\n<script src="../_shared/kds-topbar.js"></script>\n</head>', 'style insert');

/* 4. render: адрес страницы в комментариях */
rep('data-page="proto/KDS/Grid order/kds-grid.html"', 'data-page="proto/KDS/Labels/kds-labels.html"', 'data-page');

/* 5. render: состояние слоя */
rep('RT.cfg = cfg; RT.M = {}; RT.hist = []; RT.filter = null; RT.shift = true; RT.asm = !!cfg.asm; RT.curId = id;',
    'RT.cfg = cfg; RT.M = {}; RT.hist = []; RT.filter = null; RT.shift = true; RT.asm = !!cfg.asm; RT.curId = id;\n      RT.lbl = cfg.lbl ? lblSeed(cfg.lblCfg) : null;', 'RT.lbl');

/* 6. render: тело экрана с окном этикеток */
rep('      if (cfg.posters) body = posters(cfg);',
    "      if (cfg.lbl) body = '<div class=\"kds-board\">' + (cfg.orders || []).map(card).join('') + '</div><div class=\"kds-lbl-host\"></div>';\n      else if (cfg.posters) body = posters(cfg.posters);", 'body lbl');

/* 7. render: вход «Этикетки» в шапке (вариант Б) — через extra общей шапки KDS, как в KDS/TechCard */
rep('KDSTopbar.base({ time: nowHHMM(), stat: cfg.stat })',
    "KDSTopbar.base({ time: nowHHMM(), stat: cfg.stat, extra: (cfg.lblEntry === 'head' ? '<button class=\"kds-tb-list kds-tb-pick kds-tb-mode\" type=\"button\" data-lbl=\"open\" aria-label=\"Этикетки\"><span class=\"material-icons\">label</span></button>' : '') })", 'head entry');

/* 8. render: вход «Этикетки» в подвале (вариант А) */
rep("'<div class=\"kds-footer__right\">' +\n            (cfg.grid ? '<button class=\"kds-footer__btn\" type=\"button\" data-scale=\"1\"",
    "'<div class=\"kds-footer__right\">' +\n            (cfg.lblEntry === 'foot' ? '<button class=\"kds-footer__btn\" type=\"button\" data-lbl=\"open\"><span class=\"material-icons\">label</span>Этикетки</button>' : '') +\n            (cfg.grid ? '<button class=\"kds-footer__btn\" type=\"button\" data-scale=\"1\"", 'foot entry');

/* 9. render: привязка слоя */
rep('      bindInteractive(RT.view);', '      bindInteractive(RT.view);\n      lblBind();', 'bind lbl');

/* 10. render: отрисовка окна в конце */
rep('      fitScale();\n      syncMobClass();\n    }',
    '      fitScale();\n      syncMobClass();\n      if (cfg.lbl) lblPaint();\n      if (cfg.story) lblStoryMount();\n    }', 'end render');

/* 11. render: остановка прогона при смене экрана */
rep('      if (SHOW.on && !SHOW.running) showStop();',
    '      if (SHOW.on && !SHOW.running) showStop();\n      if (id !== \'story\') lblStoryStop();', 'story stop');

/* 12. переименование базового прогона сетки: story -> gridstory */
rep("      if (id === 'story') {", "      if (id === 'gridstory') {", 'id story');
rep("SCREENS['story'] = {", "SCREENS['gridstory'] = {", 'SCREENS story');

/* 13. аннотация над кадром — и для слоя этикеток */
rep("(cfg.grid && cfg.anno ? '<div class=\"kds-anno\">' + esc(cfg.anno) + '</div>' : '') +",
    "((cfg.grid || cfg.lbl || cfg.lblAnno) && cfg.anno ? '<div class=\"kds-anno\">' + esc(cfg.anno) + '</div>' : '') +", 'anno');

/* 14. JS-слой перед DSReviewState */
rep('    window.DSReviewState = render;', js + '\n    window.DSReviewState = render;', 'js insert');

if (problems.length) {
  console.error('ОШИБКИ ПАТЧА:');
  problems.forEach(p => console.error(' - ' + p));
  process.exit(1);
}

const outText = s.replace(/\n/g, eol);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, outText, 'utf8');
console.log('OK ' + OUT + ' ' + outText.length + ' chars, eol=' + JSON.stringify(eol));
