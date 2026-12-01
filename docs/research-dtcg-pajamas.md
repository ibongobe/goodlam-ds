# Исследование: DTCG 2025.10 и GitLab Pajamas

Дата: 1 декабря 2026, Europe/Berlin. Только чтение и анализ; код, Notion и коммиты не трогались.

Источники зафиксированы на эту дату. Актуальная стабильная спецификация DTCG — Technical Reports 2025.10 (Final Community Group Report, 28 октября 2025). Более новой версии TR на designtokens.org не опубликовано.

---

## A. DTCG 2025.10

Официальный индекс модулей: <https://www.designtokens.org/tr/2025.10/>

В состав входят только три модуля:

- Format: <https://www.designtokens.org/tr/2025.10/format/>
- Color: <https://www.designtokens.org/tr/2025.10/color/>
- Resolver: <https://www.designtokens.org/tr/2025.10/resolver/>

Это Final Community Group Report, «considered stable», но не стандарт W3C. Типографика, тени, границы и прочие составные типы описаны в Format, отдельного typography-модуля нет.

### Файл и токен

- Файл — обычный JSON (RFC 8259). Рекомендуемые расширения: `.tokens` или `.tokens.json`. Предпочтительный MIME: `application/design-tokens+json` (допустим и `application/json`).
- Токен — объект с обязательным `$value`. Имя токена — ключ родителя.
- Имена токенов и групп не должны начинаться с `$` и не должны содержать `{`, `}` и `.`. Имена чувствительны к регистру; отличаться только регистром нежелательно.
- Опциональные свойства токена: `$type`, `$description`, `$extensions`, `$deprecated`.
- `$type` можно не писать на каждом токене: тип берётся из алиаса, иначе из ближайшей родительской группы. Если тип нельзя определить, токен невалиден. Инструменты не должны угадывать тип по содержимому значения.

### Типы

Атомарные (Format + Color):

| `$type` | Значение |
| --- | --- |
| `color` | объект `{ colorSpace, components, alpha?, hex? }` — см. Color Module |
| `dimension` | `{ "value": number, "unit": "px" \| "rem" }`. Других единиц нет. `unit` обязателен даже при `value: 0` |
| `fontFamily` | строка или массив строк (от более предпочтительного к запасному) |
| `fontWeight` | число 1–1000 или предопределённые строки (`thin`, `regular`, `bold`, …) |
| `duration` | `{ "value": number, "unit": "ms" \| "s" }` |
| `cubicBezier` | массив из четырёх чисел |
| `number` | число (например множитель line-height) |

Составные (composite) типы — объект или массив с фиксированной структурой, подзначения могут быть литералами или `{alias}`:

| `$type` | Структура |
| --- | --- |
| `typography` | `fontFamily`, `fontSize` (dimension), `fontWeight`, `letterSpacing` (dimension), `lineHeight` (number, SHOULD как множитель fontSize). Других полей в спеке нет. В тексте модуля остался открытый вопрос (issue 102), считать ли lineHeight number, dimension или отдельным типом |
| `shadow` | один объект или массив объектов: `color`, `offsetX`, `offsetY`, `blur`, `spread`, опционально `inset` |
| `border` | `color`, `width`, `style` |
| `strokeStyle` | стиль штриха (для border.style) |
| `transition` | `duration`, `delay`, `timingFunction` |
| `gradient` | массив стопов `{ color, position }` (position 0–1) |

### Цвет (Color Module)

- `colorSpace` (обязательно) и `components` (обязательно). Элемент components — число или ключевое слово `none`.
- `alpha` опционально, 0–1; если нет — считается 1.
- `hex` опциональный fallback: строго 6-значный CSS hex (`#ff00ff`), чтобы не конфликтовать с `alpha`. Трёхзначный `#fff` не соответствует спеке.
- Поддерживаемые пространства включают srgb, srgb-linear, hsl, hwb, lab, lch, oklab, oklch, display-p3, a98-rgb, prophoto-rgb, rec2020, xyz-d65, xyz-d50.
- В ненормативной части Color Module рекомендована трёхслойная модель именования: Base (палитра), Alias (семантика вроде `color.background.error`), Component (привязки компонента). Сокращения вроде `bg` не рекомендуются.

### Алиасы, `$ref`, группы, `$extends`

- Основной синтаксис алиаса: `{group.token}` — ссылка на `$value` другого токена, не на группу. Цепочки разрешены, циклы запрещены.
- Инструменты MUST поддерживать JSON Pointer (RFC 6901) через свойство `$ref`, например `{ "$ref": "#/colors/blue/$value" }` или `{ "$ref": "#/base" }`. Фигурные скобки рекомендованы для ссылок на целый токен; `$ref` — для точечного доступа и ссылок на документ.
- Группа — объект без `$value`. Свойства группы: `$description`, `$type` (наследуется детьми), `$extends`, `$deprecated`, `$extensions`.
- Зарезервированное имя `$root` даёт «корневой» токен группы (`{color.accent.$root}`). Ссылка на саму группу (`{color.accent}`) невалидна.
- `$extends` — синтаксический сахар над JSON Schema `$ref`: глубокое слияние, локальные токены полностью заменяют унаследованные с тем же путём. `$extends` не должен ссылаться на токен, только на группу. Циклы запрещены.

### `$extensions` и `$deprecated`

- `$extensions` — объект вендорских метаданных. Ключи рекомендуется делать в reverse-domain (`com.goodlam`, `com.figma`). Непонятные расширения инструменты MUST сохранять. Сюда не стоит класть данные, без которых нельзя понять `$value`.
- `$deprecated`: `true`, строка-пояснение или `false` (чтобы переопределить депрекацию группы).

### Темы и режимы: Resolver Module

Темы в Format нет. Для light/dark, high contrast, размера, reduced motion и т.п. предназначен отдельный документ `.resolver.json`:

- Обязательные поля: `version` (сейчас строго `"2025.10"`) и `resolutionOrder`.
- `sets` — безусловно подключаемые источники (файлы через `{ "$ref": "base/color.json" }` или инлайн-токены). Несколько sources сливаются по порядку, последний побеждает.
- `modifiers` — условные наборы с картой `contexts` (например `theme.light`, `theme.dark`, `theme.lightHighContrast`, `theme.darkHighContrast` — такой пример есть в самой спеке) и опциональным `default`.
- Вход резолвера: `{ "theme": "darkHighContrast" }`. Число перестановок — произведение числа контекстов всех модификаторов.
- Порядок работы: валидация входа → сборка по `resolutionOrder` (позже перекрывает раньше) → затем резолв алиасов.
- `$ref` в резолвере — JSON Pointer / URI на файл или фрагмент. Циклы запрещены. Модификатор может ссылаться на set, но не на другой modifier.

### Что из этого уже есть в Goodlam

Выровнено (см. `docs/04-json-source-of-truth.md` и `packages/spec/examples/tokens.json`):

- `$value` / `$type` / `$description` / `$extensions`
- цвет как `{ colorSpace, components, hex?, alpha? }` в srgb
- dimension как `{ value, unit }`
- алиасы `{group.token}`
- слои base / role / component внутри одной огибающей `tokens.json`
- темы light/dark × standard/high в блоке `themes` (не через resolver.json — это сознательное решение v0)

Расхождения со спекой — в разделе C.

---

## B. GitLab Pajamas

«Пижама» в запросе — GitLab Pajamas, не GitHub Primer.

### Где лежит исходник

Репозиторий `gitlab-org/gitlab-ui` заархивирован; разработка переехала в монорепо Pajamas:

- <https://gitlab.com/gitlab-org/gitlab-services/design.gitlab.com>
- пакет `@gitlab/ui` (версия в дереве на момент исследования: 143.1.0) — `packages/gitlab-ui`
- токены: `packages/gitlab-ui/src/tokens/`
- сборка: `packages/gitlab-ui/mise-tasks/tokens.mjs` + `mise-tasks/lib/build_tokens_*.js`, команда `yarn build-tokens` (`mise run //packages/gitlab-ui:tokens`)
- Style Dictionary `^5.8.0`

Просмотренный коммит монорепо: `f3bd1405674ce23537ac5fc8562b8f26bf70a25f`, 30 ноября 2026, 19:17 UTC−6 (1 декабря 2026, 02:17 Europe/Berlin).

Документация (обновлялась 2–3 ноября 2026):

- Обзор: <https://design.gitlab.com/product-foundations/design-tokens>
- Авторство: <https://design.gitlab.com/product-foundations/design-tokens-authoring>
- Использование: <https://design.gitlab.com/product-foundations/design-tokens-using>
- Цвет: <https://design.gitlab.com/product-foundations/color/>
- Синк в Figma (внутренний гайд): `packages/gitlab-ui/doc/contributing/design_tokens.md`

### Формат файлов

Токены пишут в DTCG-подобных файлах `*.tokens.json` (не JSON5). На 1 декабря 2026 в исходниках 63 файла, 1120 токенов.

Фактические `$type` в исходниках: `color` (964), `dimension` (91), `typography` (29), `number` (19), `fontWeight` (8), `string` (4), `shadow` (3), `fontFamily` (2). Типов `duration`, `cubicBezier`, `border`, `transition`, `gradient`, `strokeStyle` в исходниках нет.

Цвета в целом в формате Color Module (`colorSpace: "srgb"`, `components` 0–1, `hex`, `alpha`). Два константных цвета используют трёхзначный hex `#fff` — это расхождение со спекой (нужен шестизначный).

Алиасы — фигурные скобки: `"{color.neutral.800}"`, `"{text.color.heading}"`.

`$deprecated: true` используется широко (163 токена); в описании часто пишут замену. Deprecated не синкаются в Figma.

`$extensions.com.figma.scopes` — массив scope из Figma Plugin API (`TEXT_FILL`, `SHAPE_FILL`, `FRAME_FILL`, `STROKE_COLOR`, `CORNER_RADIUS`, `FONT_FAMILY`, `FONT_SIZE`, …). Ограничивает, куда переменную можно применить в Figma.

### Слои: constant / semantic / contextual

Документация прямо говорит: категории организуют токены, но не входят в имя.

- **constant** — примитивы (палитры `color.neutral.*`, `color.blue.*`, бренд, data-viz, spacing-scale, шрифты, радиус, z-index, тени-константы). Не предназначены для прямого использования в UI. Значения не меняются от темы.
- **semantic** — глобальные решения: `text.color.default`, `background.color.subtle`, `border`, `icon`, `status`, `feedback`, `action`, `control`, `focus-ring`, `highlight`, типографика заголовков. Именно они дают светлую/тёмную тему.
- **contextual** — привязки компонента или паттерна: `button.default.primary.foreground.color.default`, `alert.warning.title.color`, `avatar.fallback.background.purple`. Могут ссылаться и на semantic, и на constant.

Это близко к нашей тройке base / role / component и к ненормативной рекомендации Color Module (Base / Alias / Component).

### Темы: только default (светлая) и dark

High contrast, colorblind и dimmed в Pajamas **нет**. В гайде использования прямо сказано: ручные `dark:`-оверрайды не масштабируются, «если добавим high contrast, понадобится ещё модификатор `high-contrast:`».

Режимы заданы не Resolver Module и не отдельными файлами темы, а расширением внутри `$value`:

```json
"$value": {
  "default": "{color.neutral.800}",
  "dark": "{color.neutral.50}"
}
```

У 447 токенов такая пара. Это **не** формат Color Module (там `$value` — `{colorSpace, components, …}`). Style Dictionary препроцессоры `gitlab/select-default-value` и `gitlab/select-dark-value` выбирают одну ветку и собирают два набора артефактов.

Переключение в продукте — CSS-классами, не `prefers-color-scheme` как основным механизмом (`packages/gitlab-ui/src/tokens/color_mode.js`):

- светлая: `:root, .gl-light-scope`
- тёмная: `:root.gl-dark, .gl-dark-scope`

Селектор `.gl-dark` внутри правил компонента помечен как устаревший.

### Сборка (Style Dictionary)

`tokens.mjs` гоняет три конфигурации: default, dark, затем Tailwind. Выход коммитится в `src/tokens/build/` (css, scss, js, json, tailwind, docs, figma). CI (`bin/check_tokens_build.sh`) пересобирает и падает, если git-diff не пустой — тот же принцип, что наш `pnpm --filter @goodlam/tokens check`.

Префикс везде `gl`: `--gl-text-color-default`, `$gl-text-color-default`, `GL_TEXT_COLOR_DEFAULT`.

Алиасы в CSS сохраняются как `var(--gl-…)` (`outputReferences: true`).

Типографика при CSS/JS-выходе раскрывается (`expand: include: ['typography']`) в отдельные свойства.

Dimension `{value, unit}` препроцессор склеивает в строку `16px` / `0.25rem`. Цветовой объект превращается в `hex` или `rgba(...)`.

### Нейминг

Шаблон (включают только нужные части):

`[group].[component].[variant/category].[element].[position].[relationship].[property].[type].[scale].[state]`

Правила из авторского гайда: начинать с контекста; в semantic и contextual обязательно иметь «объект» (text, background, button); не сокращать (`background`, не `bg`).

Примеры: `text.color.subtle`, `background.color.default`, `status.brand.background.color`, `button.default.primary.background.color.hover`.

В CSS точки становятся дефисами: `button.default.primary.foreground.color.default` → `--gl-button-default-primary-foreground-color-default`.

### Типографика, отступы, тени

- Шкала отступов — constant `spacing-scale.{0,px,1,2,…}` в `px` или `rem` (оба юнита официальны в DTCG).
- `font.family.regular` / `monospace` — массивы `fontFamily`. В массив, однако, вставлены CSS-выражения вроде `var(--default-regular-font, 'GitLab Sans')` — это уже не чистое имя шрифта по спеке.
- Часть размеров шрифта — `$type: "string"` со значением `clamp(...)`. Официального типа `string` в DTCG нет. Для Figma препроцессор `convert-clamp-string-to-dimension` берёт верхнюю границу clamp и делает `{value, unit}`.
- Composite `typography` (heading.display, heading.1, …) содержит официальные поля плюс **неспековые** `color`, `marginTop`, `marginBottom`.
- Composite `shadow` — массив слоёв, в целом по Format; часть offset/spread задана голым числом `0`, а не `{value, unit}`.

### Figma

Направление синка: **код → Figma**, одностороннее, через Figma REST API Variables (`yarn sync-tokens`, `bin/figma_sync_tokens.mjs`). Запускают с ветки `main` в отдельную ветку Figma-файла, затем ревью Design System team.

Две коллекции:

1. **Constants** — один режим, примитивы.
2. **Mode** — режимы `default` и `dark`; сюда попадают semantic и contextual.

Deprecated в Figma не выгружаются; уже существующую переменную после депрекации нужно руками перенести в группу «deprecated».

В гайде использования: переменные с scopes уже GA; компоненты библиотеки завязаны на них; режим задаётся на странице или родительском фрейме (Auto наследует). Константы палитры в тёмном режиме не переключаются — поэтому в макетах и в коде для UI рекомендуют семантику, а не `purple-400`.

Для Figma-формата Style Dictionary поддерживает типы: color, dimension, fontWeight, fontFamily, duration, number, string. Composite typography в Figma как один тип не уходит (её либо раскрывают, либо не экспортируют как variable).

### Как компоненты потребляют токены

Порядок предпочтения в гайде: 1) готовые компоненты, 2) CSS-утилиты Tailwind на custom properties, 3) сами `var(--gl-…)`.

Vue-компоненты (например `src/components/base/button/button.scss`) пишут состояния так:

```scss
background-color: var(--gl-button-default-primary-background-color-default);
color: var(--gl-button-default-primary-foreground-color-default);
border: $gl-border-size-1 solid var(--gl-button-default-primary-border-color-default);
```

Утилиты вроде `.gl-text-subtle`, `.gl-bg-default` тоже сидят на семантических переменных. Прямые утилиты шкалы (`.gl-text-green-900`, `.gl-bg-white`) объявлены deprecated, потому что constant не имеют значения для тёмной темы.

Кастомные исключения для продукта предлагают класть в `:root` / `:root.gl-dark` в отдельном файле, а не раздувать DS.

### Контраст

Автотестов контраста по всем парам semantic-токенов (текст/фон кнопки и т.д.) в `@gitlab/ui` не найдено.

Есть точечные проверки:

- `src/utils/charts/palette_contrast.spec.js` — WCAG 2 contrast ratio ≥ 3:1 для палитры графиков (критерий 1.4.11).
- `bin/generate_theme_ramps.mjs` / Leonardo Contrast Colors — генерация цветовых ramp по фиксированным WCAG 2 целям.

High-contrast темы нет, системный `prefers-contrast` в токенном слое не используется.

---

## C. Сравнение с Goodlam DS и рекомендации

Ориентиры: `packages/spec/examples/tokens.json`, `packages/spec/schemas/tokens.schema.json`, `docs/04-json-source-of-truth.md`, `docs/05-codegen.md`, `docs/06-figma-to-json-guide.md`.

### Где мы расходимся с DTCG 2025.10

1. Огибающая `meta` + `layers` + `themes` в одном `tokens.json` — не документ Format и не Resolver. Внутренние деревья токенов в целом выровнены. Это уже зафиксировано в 04 как решение v0.
2. В схеме токена `additionalProperties: false` и нет `$deprecated` — официальный `$deprecated` схема отвергнет.
3. В enum `$type` есть неспековые `strokeWidth` и `borderRadius`. Нет официальных `cubicBezier`, `border`, `transition`, `gradient`, `strokeStyle`. `typography` и `shadow` в enum есть, но в `typedValue` нет их составных форм — такие значения сейчас не валидируются по структуре.
4. `dimension.unit` в схеме — любая строка; в спеке только `px` и `rem`.
5. `color.components` допускает 4 числа; в спеке компоненты зависят от пространства (для srgb — 3), альфа вынесена в `alpha`. Ключевое слово `none` схема не разрешает.
6. Валидатор понимает только алиасы `{a.b}`; JSON Pointer `$ref` не описан (для v0 достаточно curly-brace, но это отличие от MUST в Format).
7. `$extends` в схеме группы есть; `$root` как зарезервированное имя токена — нет.

### Что стоит перенять из Pajamas

Слои constant/semantic/contextual по смыслу уже совпадают с нашими base/role/component. Повторять их имена незачем, если не хотим ломать зафиксированную огибающую.

Полезное:

- Запрет использовать примитивы напрямую в компонентах и утилитах; UI только через role/component (у Pajamas — semantic/contextual).
- Именование «объект + свойство + роль»: `text.color.default`, `background.color.subtle` — однозначнее, чем короткое `text.primary`, и ближе к рекомендации Color Module не сокращать `background`.
- Состояния кнопки как отдельные токены (`…color.default|hover|focus|active`) в contextual-слое, а не только в `components.json`.
- `$deprecated` и явная замена в описании.
- Закоммиченный generate + CI-проверка расхождения (у нас уже есть).
- `$extensions` с Figma scopes, когда появится выгрузка в Variables.
- Автотесты контраста пар токенов (текст/фон, акцент/холст) после появления реальных палитр. У Pajamas это сделано узко (графики); нам полезнее покрыть семантические пары, плюс уже принятый runtime-расчёт текста на бренде.
- Предупреждение Pajamas: не решать тёмную тему ручными `dark:`-оверрайдами констант. Наши атрибуты `data-theme` + `data-contrast` и переопределения в `themes.*` как раз масштабируются к high contrast, которого у них ещё нет. Это оставлять.

### Что не подходит

- Писать режимы как `$value.default` / `$value.dark` — не DTCG Color и не Resolver; ломает «чистый» импорт в инструменты, которые ждут цветовой объект. Наш блок `themes` тоже огибающая, но `$value` токена остаётся стандартным. Так лучше, чем копировать приём Pajamas.
- Code-first синк в Figma. У нас зафиксировано наоборот: сначала Figma (гайд 06), потом JSON (решение t9u).
- Тип `string` и `clamp()` в токене размера — вне спеки.
- Поля `color` / `marginTop` / `marginBottom` внутри typography-токена — вне Format. Наш гид 06 (атомарные Variables + Text styles) ближе к спеке и к ограничениям импорта Figma.
- Только light/dark без high contrast — у нас standard/high уже зафиксированы.
- Вставлять `var(...)` внутрь `fontFamily`.
- Префикс `--gl-` совпадает с GitLab Pajamas (коллизия, если кто-то подключит оба). У нас он уже зафиксирован в 05; менять только если Евгений захочет.

### Рекомендации изменений

**Точно (схема и соответствие спеке, можно делать, не дожидаясь Figma):**

1. Добавить в схему токена `$deprecated` (`true` | `false` | string).
2. Выровнять enum `$type` с официальным списком: убрать `strokeWidth` и `borderRadius` (это `dimension`; ширину обводки и радиус хранить как dimension), при необходимости добавить `cubicBezier`, `border`, `strokeStyle`, `transition`, `gradient`. Для `typography` и `shadow` описать составные `$value`.
3. Ограничить `dimension.unit` значениями `px` и `rem`.
4. Цвет: `components` по числу каналов пространства (для srgb — 3), `alpha` отдельно; `hex` только 6 цифр; при желании разрешить `none`.
5. В 04/05 явно зафиксировать: режимы не кладём внутрь `$value`; огибающая `themes` (или позже `resolver.json`) остаётся снаружи. Не перенимать `$value.default/$value.dark`.
6. Правило для авторов: в компонентах и утилитах не ссылаться на `layers.base`, только на role/component.

**Обсудить с Евгением (дизайн и продукт):**

7. Семантические имена: перейти к образцу Pajamas/Color Module (`text.color.default`, `background.color.subtle`, `text.color.heading`) или оставить короткие placeholder-имена (`text.primary`, `background.canvas`) и утвердить словарь, когда он соберёт Figma.
8. Один `tokens.json` vs набор `*.tokens.json` по категориям плюс (позже) официальный `resolver.json`. Для v0 огибающая удобнее и уже зафиксирована; дробление имеет смысл, когда токенов станет много и понадобится импорт/экспорт Figma по коллекциям (у нас в 06 как раз три коллекции: Base / Role / Component).
9. Composite typography как в Pajamas или атомарные токены + Text styles, как в гиде 06. Второй вариант лучше стыкуется с официальным typography-типом и с импортом Figma (Figma Variables не принимают массив в font family; Text styles выгрузка Variables не забирает).
10. Префикс CSS `--gl-`: оставить (уже в 05) или сменить, чтобы не пересекаться с `@gitlab/ui`.
11. High contrast оставляем (у Pajamas его нет, и они сами пишут, что `dark:`-оверрайды к нему не готовы).
12. Направление синка с Figma оставляем «сначала макет, потом JSON», как в 06 и t9u. Обратный code→Figma, как у Pajamas, сейчас не нужен.

---

## D. Вопросы к Евгению

1. Именование семантики: как у Pajamas (`text.color.default`, `background.color.subtle`) или короче, как в текущем placeholder (`text.primary`, `background.canvas`)?
2. Когда токены приедут из Figma: оставляем один `tokens.json` или дробим на файлы по коллекциям/слоям?
3. Подтверждаем направление Figma → JSON (гид 06), а не выгрузку из кода в Figma, как у Pajamas?
4. Префикс `--gl-` совпадает с GitLab Pajamas. Оставляем или переименовываем?
5. Типографику в JSON делаем составными токенами (`$type: typography`) или атомарными переменными плюс Text styles в Figma, как сейчас в гиде 06?

High contrast и то, что режимы не живут внутри `$value` цвета, предлагаю не пересматривать: это уже зафиксировано и лучше стыкуется с DTCG Resolver, чем приём Pajamas.

## Решения t13u (1 декабря 2026, Europe/Berlin)

Евгений ответил на открытые вопросы этого исследования; решения внесены в схемы, примеры, генератор и документы 04–06. Кратко:

1. Имена ролевых и компонентных токенов — длинные и конкретные, в стиле Pajamas (`text.color.default`, `button.primary.background.color.hover`): так их проще искать в коде.
2. Токены разбиты на коллекции и файлы `base`, `role`, `components`. В Figma — три коллекции Variables; коллекция components скрыта от публикации библиотеки.
3. Синк Figma ↔ JSON двусторонний, но первичен JSON: при конфликте побеждает JSON, правки из Figma попадают в репозиторий только после проверки и ревью.
4. Префикс CSS-переменных Goodlam — `--gd-` (не `--gl-`, чтобы не совпадать с Pajamas).
5. Типографика: атомарные токены размеров в JSON, Text styles в Figma, шрифтовые пары и расстояния между ними — в `rules.json`. Конкретные значения задаёт Евгений; в примерах только placeholder / example.

Также принято из рекомендаций «точно»: `$deprecated` в схеме, выравнивание `$type` и форматов color/dimension со спецификацией DTCG 2025.10, правило «компоненты не ссылаются на base», заготовка тестов контраста пар.

Исторические замечания выше про `--gl-` относятся к GitLab Pajamas, не к текущему префиксу Goodlam.

