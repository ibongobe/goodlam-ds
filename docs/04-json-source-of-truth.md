# 0.3. JSON source of truth

Схемы и placeholder-примеры лежат в пакете `@goodlam/spec` (`packages/spec`), а не в `@goodlam/tokens`. SoT включает пять документов (tokens, components, rules, anti-slop, reasoning); пакет токенов в 0.4 будет *потребителем* `tokens.json` (генерация CSS/TS), а не владельцем всех схем.

Валидация: JSON Schema draft 2020-12 и ajv 8. В карточке 0.3 как вариант указан и Zod; выбран один источник схем (JSON Schema), чтобы файлы можно было проверять вне TypeScript. Генерацию Zod из схем не делали.

Проверка: `pnpm validate` (и тесты `@goodlam/spec`). Подключено в локальный CI.

## tokens.json

Предложение (не зафиксировано): значения токенов выровнять с [DTCG Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) и [Color Module](https://www.designtokens.org/tr/2025.10/color/):

- токен — объект с `$value` (обязательно), опционально `$type`, `$description`, `$extensions`;
- имена без `$` в начале и без символов `{`, `}`, `.`;
- цвет — `{ "colorSpace", "components", "hex"? }`, не «голая» hex-строка;
- размер — `{ "value", "unit" }`;
- ссылки — `{group.token}`.

Огибающая Goodlam (тоже предложение по форме файла): документ содержит `meta`, три слоя `layers.base` / `layers.role` / `layers.component` и блок `themes`. В Format Module нет первоклассных слоёв; темы и контраст в стандарте описывает отдельный [Resolver Module 2025.10](https://www.designtokens.org/tr/2025.10/resolver/). В v0 всё собрано в одном файле, чтобы схему было проще ревьюить. Позже можно разнести по `resolver.json`.

Слои (уже запрошены ранее, здесь только форма):

- **base** — примитивы (палитра, пространство, радиус, шрифт). Не зависят от темы.
- **role** — семантика. Здесь живёт сменяемый `brand.default` (`$extensions.com.goodlam.userEditable: true`).
- **component** — привязки Button.

Темы: `light` и `dark`. У каждой уровни контраста **standard** и **high**. High contrast — предложение. Значения в `layers` соответствуют light / standard; остальные комбинации задают переопределения.

RTL: зафиксирован в 0.1. Стратегия в `meta.rtl` — CSS logical properties. В примерах нет токенов left/right, отступы Button названы `padding-inline` / `padding-block`.

Все значения — нейтральные placeholder, не бренд Goodlam. Шрифт — `system-ui`, `sans-serif`.

## components.json

Описан только существующий Button: anatomy (`root` — RAC `Button`, отдельных слотов иконки нет), варианты `primary` / `secondary` / `ghost` (как в коде), состояния RAC (`hovered`, `pressed`, `focused`, `focus-visible`, `disabled`, `pending`), привязки к токенам, a11y, основание `react-aria-components/Button`.

Ось **size** (`sm` / `md` / `lg`, default `md`) помечена как **proposal**: в текущем коде размерной оси нет, фактические отступы близки к md.

## rules / anti-slop / reasoning

В каждом файле схема и по три записи со статусом `example` или `proposal`. Это заготовки для ревью, не принятый продуктовый каталог. Правила из отдельного продукта Antislop не переносились.

## Проверки сверх JSON Schema

Скрипт `packages/spec/scripts/validate.mjs` дополнительно:

- резолвит alias-ссылки по слоям и по каждой теме (ошибка, если цель не найдена или есть цикл);
- требует `brand.default` с `userEditable: true`;
- проверяет, что example/proposal записи в rules, anti-slop и reasoning явно помечены как EXAMPLE / PROPOSAL / PLACEHOLDER.

## Открытые вопросы

1. Подтвердить выравнивание значений с DTCG 2025.10 (`$value`/`$type`, цвет как объект, размер как `{value, unit}`)?
2. Оставить темы в огибающей одного `tokens.json` или перейти на официальный Resolver Module (`resolver.json`, несколько файлов)?
3. Подтвердить уровни контраста standard + high?
4. Подтвердить ось размера Button sm/md/lg (сейчас в коде её нет)?
5. Нужен ли позже Zod, сгенерированный из этих JSON Schema?
6. Какой постоянный URL задавать в `$id` схем (зависит от домена docs, вопрос 0.2)?
