# 0.3. JSON source of truth

Схемы и JSON source of truth лежат в пакете `@goodlam/spec` (`packages/spec`), а не в `@goodlam/tokens`. SoT включает пять документов (tokens, components, rules, anti-slop, reasoning); пакет токенов — *потребитель* токенов (генерация CSS/TS и runtime-хелпер бренда), а не владелец всех схем.

Валидация: JSON Schema draft 2020-12 и ajv 8. В карточке 0.3 как вариант указан и Zod; выбран один источник схем (JSON Schema), чтобы файлы можно было проверять вне TypeScript. Генерацию Zod из схем не делали — при необходимости позже.

Проверка: `pnpm validate` (схемы и check генератора). Подключено в локальный CI.

## Токены: манифест и коллекции

Значения токенов выровнены с [DTCG Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) и [Color Module](https://www.designtokens.org/tr/2025.10/color/) (зафиксировано):

- токен — объект с `$value` (обязательно), опционально `$type`, `$description`, `$extensions`, `$deprecated` (`true`, `false` или строка с пояснением);
- имена без `$` в начале и без символов `{`, `}`, `.`;
- цвет — `{ "colorSpace", "components", "alpha"?, "hex"? }`, не «голая» hex-строка; `components` — только каналы цветового пространства (для sRGB три числа), прозрачность — в `alpha`, не четвёртым компонентом; `hex` — строго шесть цифр (`#ffffff`, не `#fff`);
- размер — `{ "value", "unit" }`, единица только `px` или `rem`;
- `$type` — официальные типы DTCG 2025.10 (атомарные `color`, `dimension`, `fontFamily`, `fontWeight`, `duration`, `cubicBezier`, `number` и составные `typography`, `shadow`, `border`, `strokeStyle`, `transition`, `gradient`). Неспековые `strokeWidth` / `borderRadius` не используем: это `dimension`;
- составной `typography` содержит только `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing`, `lineHeight` (без цвета и отступов);
- ссылки — `{group.token}`.

Огибающая Goodlam: `examples/tokens.json` — это **манифест**. Он описывает `meta`, оси отображения (`axes`: theme, mode, viewport), ссылки на три коллекции и комбинации темы и режима. Сами деревья токенов лежат в отдельных файлах:

- `examples/tokens/base.tokens.json`
- `examples/tokens/role.tokens.json`
- `examples/tokens/components.tokens.json`
- оверлеи: `examples/tokens/themes/dark-base.tokens.json`, `light-high-contrast.tokens.json`, `dark-high-contrast.tokens.json` (для light/base отдельного файла нет: это значения коллекций по умолчанию).

Ось `theme` — `light` | `dark`. Ось `mode` — `base` | `high-contrast` и задумана расширяемой (позже можно добавить инклюзивные режимы, например под типы дальтонизма). Старые имена `standard` / `high` в CSS сохранены как синонимы (`data-contrast`). В Format Module нет первоклассных слоёв; темы в стандарте описывает [Resolver Module 2025.10](https://www.designtokens.org/tr/2025.10/resolver/). Отдельный `resolver.json` в v0 не используем. Режимы **не** кладём внутрь `$value`.

### Слои и имена

- **base** — примитивы (палитра, пространство, радиус, атомарная типографика). Не зависят от темы.
- **role** — семантика. Здесь живёт сменяемый `brand.color.default` (`$extensions.com.goodlam.userEditable: true`), по умолчанию ссылка на `color.green.500`. Hover бренда в этом съёме Figma не задан, токена `brand.color.hover` нет. Имена длинные и конкретные, в стиле Pajamas: `text.color.default`, `background.color.subtle`. Их проще искать в коде.
- **component** — привязки Button, тоже с длинными именами: `button.primary.background.color.hover`. Компонентные токены **не ссылаются на base**, только на role (или на другие component). Валидатор это проверяет. Поэтому в role есть прокси вроде `text.font.size.sm` и `control.border.radius`.

В Figma это три коллекции Variables (Base / Role / Component). Коллекция Component скрыта от публикации библиотеки (`hiddenFromPublishing`), чтобы дизайнеры в проектах не видели лишних компонентных переменных. Соответствие записано в манифесте (`collections.*.figma`).

### Типографика

- Семейство по умолчанию — Inter variable с Google Fonts (`font.family.sans`), по решению t16u. В Figma CORE был Rooftop; в JSON используем Inter.
- Пять начертаний: `font.weight.light|regular|medium|semibold|bold` (300–700).
- 12 ролей с адаптивными `typography.size.*` и `typography.line-height.*` (desktop / tablet / mobile из переменных `.typography`). Адаптив лежит в `$extensions.com.goodlam.viewport`; CSS-брейкпоинты 768/1024 — черновик, в Figma их не было.
- Трекинг — токены `letter-spacing.*` типа `number`: процент кегля (как в Figma). В CSS это `em` (`-2.3` → `-0.023em`).
- Составные стили `text.style.{role}.{weight}` — официальный DTCG `typography` (12 ролей × 5 весов).
- В `rules.json` — принятые правила пар (display/heading + `body-primary` medium), адаптивные отступы с доски 19:87 и формулы шкал. Подробности — в [07](07-token-scales-and-modes.md).

### Темы и бренд

Темы: `light` и `dark`. Режимы отображения: **base** и **high-contrast** (черновик, сгенерирован по правилам контраста). Значения коллекций соответствуют light / base (Figma day); остальные комбинации задают переопределения. Neutral берётся из Figma variables; расхождения с доской перечислены в [07](07-token-scales-and-modes.md) и во `figma-intake-notes.md`.

`text.color.on-brand` в JSON — только запасное значение до расчёта в runtime (чёрный, потому что на `#00fb64` он контрастнее белого). Цвет текста на бренде считает `applyBrand` (см. [05](05-codegen.md)).

RTL: зафиксирован в 0.1. Стратегия в `meta.rtl` — CSS logical properties. Отступы названы `padding-inline` / `padding-block`.

Базовый зелёный в base оставлен `#00fb64`. Бренд задаётся в role.

### Синхронизация с Figma

Синк между Figma и JSON идёт в обе стороны, но **первичен JSON**: при конфликте побеждает JSON. Изменения из Figma попадают в JSON только после проверки и ревью. Правило записано в `meta.sync.figma`. Подробности процесса — в [06](06-figma-to-json-guide.md).

## components.json

Описан только существующий Button: anatomy (`root` — RAC `Button`, отдельных слотов иконки нет), варианты `primary` / `secondary` / `ghost` (как в коде), состояния RAC (`hovered`, `pressed`, `focused`, `focus-visible`, `disabled`, `pending`), привязки к токенам (включая hover), a11y, основание `react-aria-components/Button`.

Ось **size** в файле **нет**: размеры кнопки будут заданы в Figma, затем появятся в JSON. Выдуманные sm/md/lg убраны.

## rules / anti-slop / reasoning

В `rules.json` теперь принятые правила шкал, пар, отступов, режимов и контраста по съёму Figma и t16u. `anti-slop.json` и `reasoning.json` по-прежнему содержат заготовки со статусом example/proposal. Правила из отдельного продукта Antislop не переносились.

## Проверки сверх JSON Schema

Скрипт `packages/spec/scripts/validate.mjs` дополнительно:

- собирает манифест, коллекции и файлы тем в один документ;
- резолвит alias-ссылки по слоям и по каждой теме (ошибка, если цель не найдена или есть цикл);
- требует `brand.color.default` с `userEditable: true`;
- запрещает компонентным токенам ссылаться на base;
- проверяет, что example/proposal записи в rules, anti-slop и reasoning явно помечены как EXAMPLE / PROPOSAL / PLACEHOLDER.

Тесты контраста пар (текст на фоне, текст на бренде, primary-кнопка) гоняются для всех комбинаций theme × mode в `@goodlam/tokens` (`tests/contrast-pairs.test.ts`).

## Отложено (не блокирует 0.3)

- Постоянный URL в `$id` схем — вместе с доменом docs (карточка 0.2, домен пока не выбран).
- Zod из JSON Schema — только если понадобится позже.
- Полноценный DTCG `*.resolver.json` — если понадобится совместимость с внешними резолверами; в v0 достаточно манифеста и файлов тем.
