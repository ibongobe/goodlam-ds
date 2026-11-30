# 0.4. Стандарт генерации CSS и TypeScript из JSON

Этот документ фиксирует, как JSON source of truth превращается в CSS-переменные и TypeScript-типы. Компоненты к этим переменным пока **не подключаем**: сначала стандарт и работа в Figma, потом сборка компонентов по макетам.

Доказательство: в `@goodlam/tokens` есть небольшой генератор, который уже прогоняется на placeholder-токенах из `@goodlam/spec`. Значения в примерах — нейтральные заглушки, не бренд Goodlam.

## Имена CSS-переменных

Префикс `--gl-`. Точка в пути токена становится дефисом.

| Токен в JSON | CSS-переменная |
| --- | --- |
| `color.neutral.900` | `--gl-color-neutral-900` |
| `brand.default` | `--gl-brand-default` |
| `text.on-brand` | `--gl-text-on-brand` |
| `button.padding-inline` | `--gl-button-padding-inline` |

Ссылка `{color.neutral.900}` в JSON становится `var(--gl-color-neutral-900)`.

Отдельно (не из пути токена, а договорённость для runtime):

- `--gl-brand` — единственная переменная, которой конечный пользователь меняет цвет бренда;
- `--gl-on-brand` — цвет текста на заливке бренда (при необходимости тоже можно переопределить).

## Слои

- **base** (примитивы: палитра, отступы, радиус, шрифт) пишутся в `:root` и **не зависят от темы**.
- **role** (смысл: фон, текст, рамка, фокус, бренд) и **component** (привязки кнопки) задаются для светлой стандартной темы в `:root`, а в других темах — только отличия.

Это совпадает со слоями в `tokens.json`.

## Тема, контраст и бренд

Тема переключается атрибутом `data-theme="light"` или `data-theme="dark"` на странице (например, на `<html>`). Для совместимости с тёмной темой Fumadocs/Tailwind учитывается также класс `html.dark`, если `data-theme` не стоит в `light`.

Контраст — **предложение** (ещё не подтверждено):

- явно: `data-contrast="standard"` или `data-contrast="high"`;
- плюс системная настройка: `@media (prefers-contrast: more)` включает высокий контраст, **если** страница сама не задала `data-contrast`.

На нашем браузерном минимуме (Chrome 111+, Safari 16.4+, Firefox 128+) это поддерживается:

- `color-mix()` — с Chrome 111, Safari 16.2, Firefox 113;
- `oklch` — с Chrome 111, Safari 15.4, Firefox 113;
- `prefers-contrast` — с Chrome 96, Safari 14.1, Firefox 101.

Как сменить бренд в продукте: задать `--gl-brand` (один раз, на `:root` или на фрагменте интерфейса). `--gl-brand-default` и связанные токены ссылаются на неё. Генератор **не перезаписывает** `--gl-brand` в тёмной теме, чтобы выбранный цвет не сбрасывался.

Hover бренда — **предложение**: `color-mix(in oklch, var(--gl-brand) 82%, black)`. Точная доля смешения не зафиксирована.

## Tailwind v4

Файл `generated/theme.css` импортирует `tokens.css` и объявляет `@theme inline`, чтобы утилиты Tailwind ссылались на те же CSS-переменные (тема и бренд меняются на лету).

Примеры:

| CSS-переменная | Ключ `@theme` | Пример утилиты |
| --- | --- | --- |
| `--gl-brand` | `--color-gl-brand` | `bg-gl-brand`, `text-gl-brand` |
| `--gl-text-primary` | `--color-gl-text-primary` | `text-gl-text-primary` |
| `--gl-space-3` | `--spacing-gl-3` | `p-gl-3` |
| `--gl-radius-md` | `--radius-gl-md` | `rounded-gl-md` |
| `--gl-fontSize-sm` | `--text-gl-sm` | `text-gl-sm` |
| `--gl-fontFamily-sans` | `--font-gl-sans` | `font-gl-sans` |

## TypeScript

Генератор пишет:

- `TokenName` — объединение имён токенов (`"color.neutral.900" | "brand.default" | …`);
- `CssVarName` — объединение имён переменных;
- `cssVars` и `tokens` — типизированные карты (имя → переменная / CSS-значение для темы по умолчанию);
- из `components.json`: `ButtonVariant` (`"primary" | "secondary" | "ghost"`), состояния Button, и **предложение** `ButtonSize` (`"sm" | "md" | "lg"`) — в коде кнопки этой оси пока нет.

Импорт: `@goodlam/tokens/tokens` и `@goodlam/tokens/components`. Стили: `@goodlam/tokens/theme` или `@goodlam/tokens/css`.

## Файлы и проверка расхождений

Сгенерированные файлы лежат в `packages/tokens/generated/` и **коммитятся**: так видно diff и не нужно гонять генератор, чтобы просто открыть репозиторий.

Если меняется `tokens.json` / `components.json` или сам генератор, нужно выполнить `pnpm --filter @goodlam/tokens generate`. В CI команда `pnpm --filter @goodlam/tokens check` (входит в `pnpm validate`) сравнивает git-файлы с повторной генерацией и падает при расхождении.

```bash
pnpm --filter @goodlam/tokens generate
pnpm --filter @goodlam/tokens check
```

## Что сознательно не делается в 0.4

Кнопка `@goodlam/react` по-прежнему со своими placeholder-стилями и к сгенерированным переменным не подключена. Это по решению: сначала стандарт и Figma, компоненты — позже.

## Открытые вопросы

1. Подтвердить контраст standard + high и автоподхват системной настройки `prefers-contrast`?
2. Подтвердить, что пользовательский `--gl-brand` не должен сбрасываться в тёмной теме?
3. Подтвердить формулу hover (`color-mix` в oklch, доля 82%) или задать другую?
4. Нужна ли отдельная автоматика для цвета текста на бренде (сейчас — вторая переменная `--gl-on-brand`), или Евгений задаст пары цветов сам в Figma?
