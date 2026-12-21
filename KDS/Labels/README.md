# PB-8407 · Печать этикеток с кухонного экрана WebKDS

Прототип и документы по задаче [PB-8407](https://jira.iiko.ru/browse/PB-8407) (дизайн-система КДС, WebKDS).

| Файл | Что это |
|---|---|
| [pb8407-task.md](./pb8407-task.md) | текст задачи из Jira (дословно): поля, связи, вложения |
| [pb8407-labels-tz.md](./pb8407-labels-tz.md) | ТЗ на отрисовку + приложение Б — актуализация под финальный прототип (18.12.2026, Б.1–Б.15) |
| [pb8407-handoff.md](./pb8407-handoff.md) | передача: процесс, что сделано, состояния, замечания заказчика → изменения, проверки, что открыто |
| [kds-labels.html](./kds-labels.html) | прототип: 1 файл, 17 состояний в панели (+ скрытый постер `icons`), `?state=<id>`; база — экран заказов 1:1 |
| [layouts.js](./layouts.js) | реестр панели «Экраны» (17 шагов, `window.dsLayouts`) |
| [src/](./src) | исходники слоя и скрипты: `labels-layer.css`, `labels-layer.js`, `build-labels.mjs` (сборка из базы), `verify-recipe.mjs` (рецепт проверок), `audit-consistency.mjs` (аудит консистентности) |

## Смотреть

https://iiko-ds.github.io/ProtoApp-Draft/KDS/Labels/kds-labels.html?state=lbl-catalog

Состояния (`?state=`): `base`, `base-head`, `base-off`, `lbl-catalog`, `lbl-filter`, `lbl-search`, `lbl-search-empty`, `lbl-variants`, `lbl-qty-base`, `lbl-pack-tirage`, `lbl-invalid`, `lbl-sending`, `lbl-ok`, `lbl-fail`, `lbl-barcode`, `lbl-neworder`, `story`.
Скрыт из панели «Экраны»: `icons` (постер пиктограмм-кандидатов) — открывается по `?state=icons`, нужен аудиту «постер = Plan».

18.12.2026 состояния-дубли объединены (29 → 18): смысл удалённых экранов перенесён в описания оставшихся (ТЗ, приложение Б.12).

18.12.2026 (вечер): 17-й экран (`icons`) скрыт из панели → в панели 17 шагов; выбранная плитка/строка — оранжевый tint `rgba(234,120,6,.12)`; пустой результат поиска — 1:1 с `.tc-state` (иконка `search_off` 48 `#616161`, 28/36 → 8 → 20/28); имена вариантов печати с заглавной («Фасовка 1 шт.», «Пакет малый», «Пакет большой») — ТЗ, приложение Б.13.

18.12.2026 (ночь): карточка позиции открывается с выбранным по умолчанию базовым вариантом печати (поля, быстрые значения, итог и «Печать» активна сразу; 8-й экран); 9-й экран показывает выбранное быстрое значение 0,5 — ТЗ, приложение Б.14.

18.12.2026 (ночь): числовые поля карточки — только показ значения, тап открывает цифровую панель ввода 1:1 со стоп-листом v3 (`.lbl-pad`: 560 по центру окна, `#3a3a3a` r12, поле ДС 48 с крестиком, быстрые значения, сетка 3×4 клавиш 60, «Закрыть» 56; ошибка — под полем панели) — ТЗ, приложение Б.15.

## Проверено (19.12.2026, r19 — после цифровой панели ввода)

- `proto-verify` по рецепту (17 состояний × 1440): **245 / 245 PASS, FAIL 0**.
- аудит консистентности с базой и эталонами (TechCard, StopList v3, Plan, общая шапка, отступы окна): **28 / 28 OK**.
- сборка из `src/` воспроизводит `kds-labels.html` байт-в-байт.

Сборка и проверки — из корня воркспейса:

```
node ProtoApp-Draft\KDS\Labels\src\build-labels.mjs
node Design-System\tools\proto-verify.mjs --file ProtoApp-Draft\KDS\Labels\kds-labels.html --recipe ProtoApp-Draft\KDS\Labels\src\verify-recipe.mjs --shots reports\shots
node ProtoApp-Draft\KDS\Labels\src\audit-consistency.mjs
```

Прототип собран из базы `KDS/Grid order/kds-grid.html` версии с общей шапкой `KDSTopbar`
(`KDS/_shared/kds-topbar.css`, `KDS/_shared/kds-topbar.js`) — они лежат в репозитории рядом.
