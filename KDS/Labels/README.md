# PB-8407 · Печать этикеток с кухонного экрана WebKDS

Прототип и документы по задаче [PB-8407](https://jira.iiko.ru/browse/PB-8407) (дизайн-система КДС, WebKDS).

| Файл | Что это |
|---|---|
| [pb8407-task.md](./pb8407-task.md) | текст задачи из Jira (дословно): поля, связи, вложения |
| [pb8407-labels-tz.md](./pb8407-labels-tz.md) | ТЗ на отрисовку: разбор по 5 этапам процесса, Mermaid-схемы, спецификация интерфейса, таблица состояний + маппинг сценариев, чек-лист, приложение A — полный текст сценариев PB-8296, приложение Б — актуализация под финальный прототип (18.12.2026) |
| [pb8407-handoff.md](./pb8407-handoff.md) | передача: процесс, что сделано, 29 состояний, замечания заказчика и ревью → изменения, расхождения ТЗ и прототипа, проверки, что открыто |
| [kds-labels.html](./kds-labels.html) | прототип: 1 файл, 29 состояний, `?state=<id>`; база — экран заказов 1:1 |
| [layouts.js](./layouts.js) | реестр панели «Экраны» (29 шагов, `window.dsLayouts`) |
| [src/](./src) | исходники слоя и скрипты: `labels-layer.css`, `labels-layer.js`, `build-labels.mjs` (сборка из базы), `verify-recipe.mjs` (рецепт проверок), `audit-consistency.mjs` (аудит консистентности) |

## Смотреть

Страница прототипа (GitHub Pages):
https://iiko-ds.github.io/ProtoApp-Draft/KDS/Labels/kds-labels.html?state=lbl-catalog
(на Pages — версия после ревью `eb07cbd`; правки экрана 5 — локально, не опубликованы)

Состояния (`?state=`): `base`, `base-head`, `base-off`, `base-personal`, `lbl-catalog`, `lbl-all`, `lbl-types`, `lbl-search`, `lbl-search-article`, `lbl-search-empty`, `lbl-long`, `lbl-single`, `lbl-variants`, `lbl-qty-base`, `lbl-qty-11`, `lbl-pack`, `lbl-pack-tirage`, `lbl-invalid`, `lbl-invalid-tirage`, `lbl-sending`, `lbl-ok`, `lbl-fail`, `lbl-barcode`, `lbl-noprinter`, `lbl-neworder`, `lbl-neworder-card`, `lbl-closed`, `icons`, `story`.
Быстрый маршрут: 5 → 13 → 14 → 17 → 21 → 23 → 26 → 28 → 29.

Вверху страницы — селект «Экраны» (панель ревью `ds-review.js`), в нём все 29 состояний с названиями.

## Проверено (18.12.2026, после выравнивания отступов по TechCard)

- `proto-verify` по рецепту (29 состояний × 1440): **401 / 401 PASS, FAIL 0**.
- аудит консистентности с базой и эталонами (TechCard, StopList v3, Plan, общая шапка, отступы окна): **28 / 28 OK**.
- сборка из `src/` воспроизводит `kds-labels.html` байт-в-байт.

Сборка и проверки — из корня воркспейса (где рядом лежат `ProtoApp-Draft` и `Design-System`):

```
node ProtoApp-Draft\KDS\Labels\src\build-labels.mjs
node Design-System\tools\proto-verify.mjs --file ProtoApp-Draft\KDS\Labels\kds-labels.html --recipe ProtoApp-Draft\KDS\Labels\src\verify-recipe.mjs --shots reports\shots
node ProtoApp-Draft\KDS\Labels\src\audit-consistency.mjs
```

Прототип собран из базы `KDS/Grid order/kds-grid.html` версии с общей шапкой `KDSTopbar`
(`KDS/_shared/kds-topbar.css`, `KDS/_shared/kds-topbar.js`) — они лежат в репозитории рядом.
Веб-ресурсы страницы берутся из `Design-System` (Pages: `https://iiko-ds.github.io/Design-System/...`).
