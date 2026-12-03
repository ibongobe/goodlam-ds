# 0.4. Стандарт генерации CSS и TypeScript из JSON

Этот документ фиксирует, как JSON source of truth превращается в CSS-переменные и TypeScript-типы, и как в runtime считаются связанные с брендом цвета. Компоненты к этим переменным пока **не подключаем**: сначала стандарт и работа в Figma, потом сборка компонентов по макетам.

В `@goodlam/tokens` генератор читает манифест `tokens.json`, коллекции и файлы тем из `@goodlam/spec` (токены по съёму Figma и решениям t16u) и пишет CSS/TS. Рядом — JS-хелпер бренда `applyBrand`.

## Имена CSS-переменных

Префикс `--gd-` (зафиксировано; раньше был `--gl-`). Точка в пути токена становится дефисом.

| Токен в JSON | CSS-переменная |
| --- | --- |
| `color.neutral.900` | `--gd-color-neutral-900` |
| `brand.color.default` | `--gd-brand-color-default` |
| `text.color.default` | `--gd-text-color-default` |
| `text.color.on-brand` | `--gd-text-color-on-brand` |
| `button.primary.background.color.hover` | `--gd-button-primary-background-color-hover` |
| `button.padding-inline` | `--gd-button-padding-inline` |

Ссылка `{color.neutral.900}` в JSON становится `var(--gd-color-neutral-900)`.

Отдельно (договорённость для runtime, не путь токена):

- `--gd-brand` — исходный цвет бренда, который задаёт пользователь (или дефолт из токенов);
- `--gd-brand-used` — цвет, который реально идёт в заливку (в светлой теме совпадает с `--gd-brand`; в тёмной может быть смягчён, см. ниже);
- `--gd-on-brand` — цвет текста на этой заливке (считается автоматически: чёрный или белый).

`brand.color.default` ссылается на `var(--gd-brand-used)`. `text.color.on-brand` ссылается на `var(--gd-on-brand)`.

## Слои

- **base** (примитивы: палитра, отступы, радиус, атомарная типографика) пишутся в `:root` и **не зависят от темы**.
- **role** (смысл: фон, текст, рамка, фокус, бренд, семантические ссылки на типографику и радиус) и **component** (привязки кнопки) задаются для светлой стандартной темы в `:root`, а в других темах — только отличия.

Это совпадает со слоями в манифесте и файлах коллекций. Компонентные токены не ссылаются на base.

## Тема и режим отображения

Тема переключается атрибутом `data-theme="light"` или `data-theme="dark"` на странице (например, на `<html>`). Для совместимости с тёмной темой Fumadocs/Tailwind учитывается также класс `html.dark`, если `data-theme` не стоит в `light`.

Режим отображения — отдельная ось:

- явно: `data-mode="base"` или `data-mode="high-contrast"`;
- совместимость: `data-contrast="standard"` = base, `data-contrast="high"` = high-contrast;
- системная настройка: `@media (prefers-contrast: more)` включает high-contrast, **если** страница сама не задала `data-mode` или `data-contrast`.

Архитектура позволяет позже добавить значения mode (например, режимы под дальтонизм) без изменения оси theme.

Типографика и отступы пар адаптируются по `data-viewport` или по черновым брейкпоинтам: tablet `max-width: 1023px`, mobile `max-width: 767px`.

Составные `typography` пишутся как значение `font` (weight size / line-height family) плюс `--gd-text-style-…-letter-spacing`. Тени — как `box-shadow`. `letter-spacing.*` в CSS — `em`. Плавные углы: `--gd-radius-corner-shape` равен `round` и становится `squircle` только внутри `@supports (corner-shape: squircle)`.

На нашем браузерном минимуме (Chrome 111+, Safari 16.4+, Firefox 128+) поддерживаются `color-mix()`, `oklch` и `prefers-contrast`. Не входят в минимум и поэтому **не используются**:

- `contrast-color()` — нет на всём полу;
- CSS relative color (`oklch(from var(--gd-brand) …)`) — с Chrome 119, то есть не с 111.

Поэтому расчёт текста на бренде и смягчение бренда в тёмной теме делаются **в JavaScript** (хелпер `resolveBrand` / `applyBrand` в `@goodlam/tokens`). Пока JS не отработал, в CSS остаются запасные значения из JSON.

## Бренд в runtime

Как сменить бренд в продукте: вызвать `applyBrand` (или выставить переменные вручную по результату `resolveBrand`). Генератор **не перезаписывает** `--gd-brand` в тёмной и высококонтрастной теме: исходный выбор пользователя сохраняется. Меняться может только `--gd-brand-used`.

### Hover

Токена `brand.color.hover` в этом съёме Figma нет. Формулу hover мы не выдумываем. Когда появится значение в Figma, его можно добавить в role / темы отдельно. Если пользователь в runtime подменит `--gd-brand`, отдельный hover за ним автоматически не следует.

### Текст на бренде (зафиксировано)

Цвет текста на заливке бренда считается автоматически: **чёрный `#000000` или белый `#ffffff`**, что контрастнее.

Выбор алгоритма — **WCAG 2 contrast ratio** (тот же, что в WCAG 2.1/2.2, критерий 1.4.3 / 1.4.6):

1. Берём относительную яркость заливки (`--gd-brand-used`) и сравниваем с чёрным и с белым.
2. Формула: `(L1 + 0.05) / (L2 + 0.05)`, где L — относительная яркость sRGB по WCAG 2, L1 ≥ L2.
3. Побеждает больший коэффициент. При равенстве (яркость заливки ≈ 0.179) берём **чёрный**.

Считать нужно в **runtime**, потому что бренд может сменить пользователь. Результат пишется в `--gd-on-brand`.

APCA (будущий WCAG 3) в v0 **не используем**: это не текущий нормативный критерий, и на большинстве цветов выбор чёрный/белый совпадает с WCAG 2. Можно вернуться позже, если понадобится более тонкая модель. Помечено как возможное уточнение, не как решение v0.

Запасной CSS без JS: статичное значение из JSON (для текущего зелёного `#00fb64` — чёрный). CSS-порог по lightness `oklch` для живого `--gd-brand` на нашем браузерном минимуме недоступен (нужен relative color).

### Слишком контрастный бренд в тёмной теме (зафиксировано направление, цифры — предложение)

Если пользовательский бренд в **тёмной теме** и режиме **standard** слишком сильно светится на фоне холста, его нужно автоматически сделать менее контрастным. Исходный `--gd-brand` не трогаем; смягчённый цвет попадает в `--gd-brand-used`. Текст считается уже по смягчённой заливке.

Правило, цифры помечены как **предложение**:

- Фон: `background.color.default` текущей тёмной темы (в base night это `#0c0c0d`).
- Метрика: тот же WCAG 2 contrast ratio.
- Потолок: **10:1**. Если коэффициент бренда к холсту выше 10:1, уменьшаем лёгкость в **oklch** (оттенок и насыщенность те же, каналы обрезаются в sRGB), пока коэффициент не станет равен потолку.
- Почему 10:1, а не 7:1: 7:1 — это *минимум* AAA для обычного текста, а не потолок для акцентной заливки. 10:1 отсекает «почти белое на почти чёрном» (~21:1), но оставляет достаточно сильный акцент. Точное число можно сдвинуть после живых палитр в Figma.
- В режиме **high-contrast** смягчение **не применяется**: там как раз нужен максимальный контраст.
- В светлой теме смягчения нет.

Пока `applyBrand` не вызван, `--gd-brand-used` просто равен `--gd-brand` (смягчения нет — ограничение без JS).

## Tailwind v4

Файл `generated/theme.css` импортирует `tokens.css` и объявляет `@theme inline`, чтобы утилиты Tailwind ссылались на те же CSS-переменные (тема и бренд меняются на лету). `--color-gd-brand` указывает на `--gd-brand-used`.

Примеры:

| CSS-переменная | Ключ `@theme` | Пример утилиты |
| --- | --- | --- |
| `--gd-brand-used` | `--color-gd-brand` | `bg-gd-brand`, `text-gd-brand` |
| `--gd-on-brand` | `--color-gd-on-brand` | `text-gd-on-brand` |
| `--gd-text-color-default` | `--color-gd-text-color-default` | `text-gd-text-color-default` |
| `--gd-size-12` | `--spacing-gd-12` | `p-gd-12` |
| `--gd-radius-16` | `--radius-gd-16` | `rounded-gd-16` |
| `--gd-typography-size-body-primary` | `--text-gd-body-primary` | `text-gd-body-primary` |
| `--gd-shadow-drop-1` | `--shadow-gd-drop-1` | `shadow-gd-drop-1` |
| `--gd-font-family-sans` | `--font-gd-sans` | `font-gd-sans` |

## TypeScript

Генератор пишет:

- `TokenName` — объединение имён токенов (`"color.neutral.900" | "brand.color.default" | …`);
- `CssVarName` — объединение имён переменных;
- `cssVars` и `tokens` — типизированные карты (имя → переменная / CSS-значение для темы по умолчанию);
- из `components.json`: `ButtonVariant` (`"primary" | "secondary" | "ghost"`) и состояния Button. Оси размера в типах нет: размеры зададут в Figma.

Импорт сгенерированного: `@goodlam/tokens/tokens` и `@goodlam/tokens/components`. Стили: `@goodlam/tokens/theme` или `@goodlam/tokens/css`. Хелпер бренда: `@goodlam/tokens` (`resolveBrand`, `applyBrand`).

## Контраст пар

В `packages/tokens/tests/contrast-pairs.test.ts` для каждой комбинации theme × mode (`light`/`dark` × `base`/`high-contrast`) проверяется контраст пар `text.color.default` на `background.color.default` / `background.color.subtle`, `text.color.on-brand` на `brand.color.default` и соответствующих пар primary-кнопки (порог 4.5:1, WCAG 2 AA). High contrast дополнительно целится в 7:1 для основного текста, это черновик.

## Файлы и проверка расхождений

Сгенерированные файлы лежат в `packages/tokens/generated/` и **коммитятся**: так видно diff и не нужно гонять генератор, чтобы просто открыть репозиторий.

Если меняется манифест, коллекции, `components.json` или сам генератор, нужно выполнить `pnpm --filter @goodlam/tokens generate`. В CI команда `pnpm --filter @goodlam/tokens check` (входит в `pnpm validate`) сравнивает git-файлы с повторной генерацией и падает при расхождении.

```bash
pnpm --filter @goodlam/tokens generate
pnpm --filter @goodlam/tokens check
```

## Что сознательно не делается в 0.4

Кнопка `@goodlam/react` по-прежнему со своими placeholder-стилями и к сгенерированным переменным не подключена. Это по решению: сначала стандарт и Figma, компоненты — позже.
