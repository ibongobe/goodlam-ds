# 0.3. JSON source of truth

Схемы и placeholder-примеры лежат в пакете `@goodlam/spec` (`packages/spec`), а не в `@goodlam/tokens`. SoT включает пять документов (tokens, components, rules, anti-slop, reasoning); пакет токенов — *потребитель* токенов (генерация CSS/TS и runtime-хелпер бренда), а не владелец всех схем.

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

Огибающая Goodlam (зафиксировано для v0): `examples/tokens.json` — это **манифест**. Он описывает `meta`, ссылки на три коллекции и четыре контекста темы/контраста. Сами деревья токенов лежат в отдельных файлах:

- `examples/tokens/base.tokens.json`
- `examples/tokens/role.tokens.json`
- `examples/tokens/components.tokens.json`
- оверлеи: `examples/tokens/themes/light-high.tokens.json`, `dark-standard.tokens.json`, `dark-high.tokens.json` (для light/standard отдельного файла нет: это значения коллекций по умолчанию).

В Format Module нет первоклассных слоёв; темы и контраст в стандарте описывает отдельный [Resolver Module 2025.10](https://www.designtokens.org/tr/2025.10/resolver/). Отдельный `resolver.json` в v0 не используем: манифест и файлы тем закрывают те же четыре контекста (`light`/`dark` × `standard`/`high`). Режимы **не** кладём внутрь `$value` (не `$value.default` / `$value.dark`, как в GitLab Pajamas).

### Слои и имена

- **base** — примитивы (палитра, пространство, радиус, атомарная типографика). Не зависят от темы.
- **role** — семантика. Здесь живёт сменяемый `brand.color.default` (`$extensions.com.goodlam.userEditable: true`) и `brand.color.hover` (задаётся в Figma, не считается формулой). Имена длинные и конкретные, в стиле Pajamas: `text.color.default`, `background.color.subtle`, `border.color.default`. Их проще искать в коде.
- **component** — привязки Button, тоже с длинными именами: `button.primary.background.color.hover`. Компонентные токены **не ссылаются на base**, только на role (или на другие component). Валидатор это проверяет. Поэтому в role есть прокси вроде `text.font.size.sm` и `control.border.radius`.

В Figma это три коллекции Variables (Base / Role / Component). Коллекция Component скрыта от публикации библиотеки (`hiddenFromPublishing`), чтобы дизайнеры в проектах не видели лишних компонентных переменных. Соответствие записано в манифесте (`collections.*.figma`).

### Типографика

- В JSON — атомарные токены размеров: `font.size.*`, `font.line-height.*`, `font.letter-spacing.*`, `font.weight.*`, `font.family.*` (и семантические ссылки в role: `text.font.*`). Новые значения line-height и letter-spacing в примерах помечены `EXAMPLE / PLACEHOLDER`: это нейтральные заглушки (множитель `1`, трекинг `0 px`), не утверждённые решения. Конкретные величины задаст Евгений в Figma.
- В Figma шкала набирается **Text styles**, которые ссылаются на эти переменные.
- В `rules.json` описываются шрифтовые пары и расстояния между ними (например, отступ между заголовком и текстом). В примерах — только структура правил со статусом `example`, без выдуманных значений.

### Темы и бренд

Темы: `light` и `dark`. У каждой уровни контраста **standard** и **high** (зафиксировано). Значения коллекций соответствуют light / standard; остальные комбинации задают переопределения. Значения по-прежнему placeholder, не бренд.

`text.color.on-brand` в JSON — только запасное значение до расчёта в runtime. Цвет текста на бренде считается автоматически (см. [05](05-codegen.md)), в Figma вручную не задаётся.

RTL: зафиксирован в 0.1. Стратегия в `meta.rtl` — CSS logical properties. В примерах нет токенов left/right, отступы Button названы `padding-inline` / `padding-block`.

Все значения — нейтральные placeholder, не бренд Goodlam. Шрифт — `system-ui`, `sans-serif`.

### Синхронизация с Figma

Синк между Figma и JSON идёт в обе стороны, но **первичен JSON**: при конфликте побеждает JSON. Изменения из Figma попадают в JSON только после проверки и ревью. Правило записано в `meta.sync.figma`. Подробности процесса — в [06](06-figma-to-json-guide.md).

## components.json

Описан только существующий Button: anatomy (`root` — RAC `Button`, отдельных слотов иконки нет), варианты `primary` / `secondary` / `ghost` (как в коде), состояния RAC (`hovered`, `pressed`, `focused`, `focus-visible`, `disabled`, `pending`), привязки к токенам (включая hover), a11y, основание `react-aria-components/Button`.

Ось **size** в файле **нет**: размеры кнопки будут заданы в Figma, затем появятся в JSON. Выдуманные sm/md/lg убраны.

## rules / anti-slop / reasoning

В каждом файле схема и записи со статусом `example` или `proposal`. Это заготовки для ревью, не принятый продуктовый каталог. Правила из отдельного продукта Antislop не переносились. В `rules.json` добавлены example-правила шрифтовых пар и расстояний между заголовком и текстом — только структура, без конкретных значений.

## Проверки сверх JSON Schema

Скрипт `packages/spec/scripts/validate.mjs` дополнительно:

- собирает манифест, коллекции и файлы тем в один документ;
- резолвит alias-ссылки по слоям и по каждой теме (ошибка, если цель не найдена или есть цикл);
- требует `brand.color.default` с `userEditable: true`;
- запрещает компонентным токенам ссылаться на base;
- проверяет, что example/proposal записи в rules, anti-slop и reasoning явно помечены как EXAMPLE / PROPOSAL / PLACEHOLDER.

Заготовка тестов контраста пар (текст на фоне, текст на бренде, по всем темам) живёт в `@goodlam/tokens` (`tests/contrast-pairs.test.ts`).

## Отложено (не блокирует 0.3)

- Постоянный URL в `$id` схем — вместе с доменом docs (карточка 0.2, домен пока не выбран).
- Zod из JSON Schema — только если понадобится позже.
- Полноценный DTCG `*.resolver.json` — если понадобится совместимость с внешними резолверами; в v0 достаточно манифеста и файлов тем.
