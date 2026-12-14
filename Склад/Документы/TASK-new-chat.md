# Задача для нового чата: «Документы — массовое проведение черновиков» (iikoWeb)

## Что за задача

Прототип экрана **«Документы»** раздела **Склад** (iikoWeb) в `ProtoApp-Draft`: массовое проведение
черновиков — кнопка «Провести черновики (N)» → всплывающая **правая панель проверки** (организм ДС
`app-right-panel`) на **Expansion panel** по типам документов → проведение (прогресс) → сводка.

- Постановка: https://wiki.iiko.ru/spaces/IIKOWEB/pages/192811002/ (Приходная накладная, массовое проведение).
- Демка iikoWeb для сверки: https://chain-demka.iikoweb.ru/documents/index.html#/documents
- Полное ТЗ: `TZ-documents-mass-post.md` (в этой папке).
- Журнал требований заказчика (дословные цитаты + замеры): `Design-System/.ai/requirements-web.md`.

## Файлы задачи (папка `ProtoApp-Draft/Склад/Документы/`)

| Файл | Что это |
|---|---|
| `documents-mass-post.html` | основная страница, 7 состояний (`?state=default\|panel\|check\|summary\|empty\|norights\|progress`) |
| `documents-mass-post-progress.html` | вариант экрана прогресса: Linear progress Angular Material вместо снекбара |
| `documents-mass-post.js` | вся логика: данные, строки таблицы, панель проверки, диалог, прогон, снекбар, состояния |
| `layouts.js` | реестр экранов для панели ревью (8 экранов, включая `state=panel`) |
| `sidenav-menu.js` | данные раздела «Склад» для организма `app-sidenav` (`window.APP_SIDENAV_SECTION`) |
| `TZ-documents-mass-post.md` | ТЗ: постановка, отступы, окно проверки, панель, каркас, состояния, фильтры, данные, критерии |

Каркас страницы (шапка, левое меню, плашка ревью) подключается одной строкой:
`<script src="../../../Design-System/connect.js" defer></script>` — организмы ДС `app-header`
и `app-sidenav`; отдельно подключены организмы `app-page-footer`, `app-right-panel`,
`app-header-content`, `app-table-header-actions`.

## Текущее состояние (сделано)

**Левое меню** — организм `app-sidenav` (через `connect.js`), пункты раздела — через его API.

**Каркас — кадр по окну, один скролл контента:**
- `html, body { height: 100%; overflow: hidden }`;
- `#panel` — flex-колонка, высоту ставит JS (`syncPanelTop`: `innerHeight − top − 24`, с `!important`,
  т.к. ds-review пишет свой inline `height: 814px`);
- `.frame` — единственный скролл контента; шапка 64 и меню на всю высоту кадра не двигаются;
- меню тянется на всю высоту кадра правилами организма (`position: absolute; top: 0; bottom: 0`).

**Подвал страницы** — организм `app-page-footer` (компонент ДС «Table footer»):
`div.ds-table-footer.pf.pf--cells.pf--end` → `ds-table-footer__divider` (+ `ds-divider`) →
`ds-table-footer__content` → `pf__totals`/`pf__cell`; итоги прижаты вправо (`pf--end`),
полоса `position: fixed` внизу, привязана к границам кадра (`--app-pf-left` = правый край меню,
`--app-pf-right` = расстояние до правого края кадра), контенту добавлен `padding-bottom: 89px`.

**Правая панель проверки** (`?state=panel`, по клику на «Провести черновики (N)»):
- организм `app-right-panel`: `aside.app-rp[data-rp="check"]` + `div.app-rp-scrim.ds-backdrop`,
  ширина 700 (`--app-rp-width`), `position: fixed` от верха кадра до низа кадра, крестик/Esc/скрим;
- каркас — `ds-card ds-card--shadow`, шапка `ds-card__title` + крестик `app-rp__close`, контент
  `#panelBody`, подвал `ds-card__footer` + `ds-card__divider` + `ds-card__footer__action`
  (итог `#panelTotal`, кнопки «Отмена» / «Провести»);
- содержимое — группа Expansion panel (`ds-expansion-group-panel`), все панели раскрыты
  (`ds-expansion--open`), заголовки «Тип: N шт. · сумма», у «Не будет проведено» заголовок
  красный (`ds-status--negative ds-status--text`);
- строки внутри панели — `ds-table-content-row` / `ds-table-content-cell`, содержимое ячеек —
  компонент `ds-text-ui` (причина — `ds-text-ui__label-down` + Status), шапки колонок нет;
- шапка панели: фон `#F8F9FC` в покое, ховер `#F5F5F5` / нажатие `#E0E0E0` (`.ds-expansion__header:not(:hover):not(:active)`);
- рамки панелей: `border: 1px solid var(--ds-color-stroke-default)` + `box-shadow: none`, радиус 12
  (inset-тень из `fixes.css` перекрывалась фоном шапки — рамки не было видно);
- подвал не перекрывается панелью (панель z-index 5, подвал 3).

**Строка быстрых фильтров убрана** (по требованию заказчика): блока `div.mp-filters-row` нет,
обращения к `#qfMore` в JS null-безопасны. Доп. фильтры (`#moreFilters`: Поставщик / Счёт списания)
открываются кнопкой-иконкой «Фильтры» в шапке.

**Полоса над таблицей** — организм `app-table-header-actions` (`div.tha` без самодельных классов:
`.tha__left` → `.tha__title` «Все документы», `.tha__right` → `ds-btn` «Провести черновики (N)»).

**Диалог проверки** (fallback, `?state=check`) — `ds-dialog-view`: заголовок + описание в две строки,
скролл контента, подвал с итогом и кнопками.

## Правила (обязательно к прочтению перед работой)

- `Design-System/AGENTS.md` — главное: **в прототипах только компоненты и организмы ДС**, ничего своего
  (ни классов, ни размеров, ни цветов). Данные — из `components-web/components/*_DS/*`, `fixes.css`,
  `tokens.css`, `organisms/*`.
- **Протокол слышимости**: перед задачей — дословная цитата требования + план 3–7 пунктов, ждать «да»;
  после — отчёт по пунктам с фактами проверки (числа/замеры/скриншоты).
- **Проверка — полная, не выборочная**: все состояния обеих страниц (`verify_all_states`-подход:
  headless Chrome через Playwright `uv run --with playwright python`), `ds_rules` (harness), JS-ошибки,
  404, скриншоты шапки/блоков/панели — открыть и посмотреть.
- Ничего не создавать без команды; коммиты/push — только по прямой команде.
- Новые требования заказчика — сразу в `Design-System/.ai/requirements-web.md` (дословная цитата + замер).

## Как проверять (готовые замеры)

Окружение: `python` не в PATH → `uv run python`; Playwright ставится `uv run --with playwright python …`
(запуск `channel="chrome"`, headless). Скрипты-замеры прошлой сессии лежат в
`c:/Users/asukharev/.copilot/session-state/edd62161-46d4-4ec8-8652-29b2d2adfc8e/files/`
(`verify_all_states.py`, `verify_pf_frame.py`, `verify_panel_frame.py`, `probe_radii.py` и др.).

Эталонные числа (1440×900): кадр 146..876 (1440×730), меню 146..876 (312 шириной), шапка 64,
`#frame` 210..876 (скролл 313), подвал 811..876 (336..1440), внешний скролл 0; в состоянии `panel`
добавляется собственный скролл `#panelBody`.

## Что можно делать дальше (открытые направления)

- Доводка вида правой панели и диалога по замечаниям заказчика (только компоненты ДС).
- Сверка текстов и состава с постановкой на вики (11 пунктов в `TZ-documents-mass-post.md`
  «Соответствие постановке»).
- Проверка поведения: закрытие панели (крестик/Esc/скрим), снекбар, финальная сводка, состояния
  `empty` / `norights`, адаптив под 1280×800.
