# 0.3. JSON source of truth

Схемы и placeholder-примеры лежат в пакете `@goodlam/spec` (`packages/spec`), а не в `@goodlam/tokens`. SoT включает пять документов (tokens, components, rules, anti-slop, reasoning); пакет токенов — *потребитель* `tokens.json` (генерация CSS/TS и runtime-хелпер бренда), а не владелец всех схем.

Валидация: JSON Schema draft 2020-12 и ajv 8. В карточке 0.3 как вариант указан и Zod; выбран один источник схем (JSON Schema), чтобы файлы можно было проверять вне TypeScript. Генерацию Zod из схем не делали — при необходимости позже.

Проверка: `pnpm validate` (схемы и check генератора). Подключено в локальный CI.

## tokens.json

Значения токенов выровнены с [DTCG Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) и [Color Module](https://www.designtokens.org/tr/2025.10/color/) (зафиксировано):

- токен — объект с `$value` (обязательно), опционально `$type`, `$description`, `$extensions`;
- имена без `$` в начале и без символов `{`, `}`, `.`;
- цвет — `{ "colorSpace", "components", "hex"? }`, не «голая» hex-строка;
- размер — `{ "value", "unit" }`;
- ссылки — `{group.token}`.

Огибающая Goodlam (зафиксировано для v0): документ содержит `meta`, три слоя `layers.base` / `layers.role` / `layers.component` и блок `themes` в **одном** `tokens.json`. В Format Module нет первоклассных слоёв; темы и контраст в стандарте описывает отдельный [Resolver Module 2025.10](https://www.designtokens.org/tr/2025.10/resolver/). Отдельный `resolver.json` в v0 не используем.

Слои:

- **base** — примитивы (палитра, пространство, радиус, шрифт). Не зависят от темы.
- **role** — семантика. Здесь живёт сменяемый `brand.default` (`$extensions.com.goodlam.userEditable: true`) и `brand.hover` (задаётся в Figma, не считается формулой).
- **component** — привязки Button.

Темы: `light` и `dark`. У каждой уровни контраста **standard** и **high** (зафиксировано). Значения в `layers` соответствуют light / standard; остальные комбинации задают переопределения. Значения по-прежнему placeholder, не бренд.

`text.on-brand` в JSON — только запасное значение до расчёта в runtime. Цвет текста на бренде считается автоматически (см. [05](05-codegen.md)), в Figma вручную не задаётся.

RTL: зафиксирован в 0.1. Стратегия в `meta.rtl` — CSS logical properties. В примерах нет токенов left/right, отступы Button названы `padding-inline` / `padding-block`.

Все значения — нейтральные placeholder, не бренд Goodlam. Шрифт — `system-ui`, `sans-serif`.

## components.json

Описан только существующий Button: anatomy (`root` — RAC `Button`, отдельных слотов иконки нет), варианты `primary` / `secondary` / `ghost` (как в коде), состояния RAC (`hovered`, `pressed`, `focused`, `focus-visible`, `disabled`, `pending`), привязки к токенам, a11y, основание `react-aria-components/Button`.

Ось **size** в файле **нет**: размеры кнопки будут заданы в Figma, затем появятся в JSON. Выдуманные sm/md/lg убраны.

## rules / anti-slop / reasoning

В каждом файле схема и по три записи со статусом `example` или `proposal`. Это заготовки для ревью, не принятый продуктовый каталог. Правила из отдельного продукта Antislop не переносились.

## Проверки сверх JSON Schema

Скрипт `packages/spec/scripts/validate.mjs` дополнительно:

- резолвит alias-ссылки по слоям и по каждой теме (ошибка, если цель не найдена или есть цикл);
- требует `brand.default` с `userEditable: true`;
- проверяет, что example/proposal записи в rules, anti-slop и reasoning явно помечены как EXAMPLE / PROPOSAL / PLACEHOLDER.

## Отложено (не блокирует 0.3)

- Постоянный URL в `$id` схем — вместе с доменом docs (карточка 0.2, домен пока не выбран).
- Zod из JSON Schema — только если понадобится позже.
