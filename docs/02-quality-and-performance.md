# Goodlam DS — качество кода и производительность

Документ к задаче 0.1, по требованию Евгения: высокий стандарт кода в компонентах, минимальный размер и быстрый рендер «на всех браузерах». Дата: 30 ноября 2026 (Europe/Paris).

Требование высокого стандарта кода, минимального размера и быстрого рендера зафиксировано. Браузерный минимум Tailwind v4 (Chrome 111+, Safari 16.4+, Firefox 128+) — **зафиксировано** (из ответа Евгения). Инструменты и числовые лимиты ниже приняты в работу как рабочие (ответ Евгения «а», без явного «подтверждаю») — помечаем как **рабочие, не явно подтверждены**.

## 1. Стандарт кода

Рабочий набор инструментов и правил (не явно подтверждён):

- TypeScript: `strict: true`, `noUncheckedIndexedAccess`, запрет `any` (`noExplicitAny`). Публичные пропсы — явные типы, без `React.FC` как обязательного шаблона.
- Форматирование и линт: **Biome** (один инструмент вместо ESLint + Prettier) плюс правила a11y Biome. Если какого-то a11y-правила не хватит — точечно добавить ESLint с `eslint-plugin-jsx-a11y`. React hooks / exhaustive-deps включать в том же пайплайне.
- React 19: `ref` передаётся как обычный проп, **без** `forwardRef`. Компоненты поддерживают controlled и uncontrolled режимы там, где это есть в React Aria (value/defaultValue, onChange).
- Стили: **без runtime CSS-in-JS** (никаких styled-components / Emotion в рантайме). Классы — статический Tailwind v4; варианты — **tailwind-variants** (`tv`). Почему не CVA: официальные Tailwind-примеры React Aria уже используют `tailwind-variants`.
- Зависимости: React, React DOM и `react-aria-components` — **peerDependencies** (один экземпляр контекста RAC). Прямых тяжёлых зависимостей в core не добавлять без отдельного решения. Импорты RAC — через subpath, например `react-aria-components/Button`, чтобы не полагаться только на tree-shaking.
- Сборка нашего пакета (предложение): ESM как основной формат, `sideEffects` только для CSS (по аналогии с RAC: `["*.css"]`), `preserveModules` / отдельные entry на компонент, чтобы size-limit и tree-shaking работали. CJS — только если после подтверждения npm-scope выяснится, что он нужен потребителям; по умолчанию предлагается ESM-first.
- Тесты в v0: **Vitest** + **Testing Library** + проверка a11y (**axe**, например `@axe-core/react` / `vitest-axe`) на каждый интерактивный компонент (клавиатура, роли, имя). Визуальная регрессия (Playwright / Chromatic) — **не в обязательный набор v0**, подключаем позже.

## 2. Размер бандла

Реальность RAC: это monopackage. Полный пакет на Bundlephobia (версия, которую индексирует сервис): **967.5 kB** minified и **272.6 kB** min+gzip — это *вся* библиотека, не то, что уйдёт в приложение при корректном tree-shaking. Источник: [bundlephobia.com/package/react-aria-components](https://bundlephobia.com/package/react-aria-components). У пакета `sideEffects: ["*.css"]` и subpath-экспорты (`react-aria-components/Button`), см. [релиз v1.17.0](https://react-aria.adobe.com/releases/v1-17-0).

Собственное измерение (30 ноября 2026, Europe/Paris), **не выдуманные цифры**:

- `react-aria-components@1.22.1`, esbuild 0.28.2, `minify` + ESM, gzip level 9;
- `react` и `react-dom` вынесены во external (в размер не входят);
- импорт через subpath, кроме контрольной сборки Button из корневого entry.

| Сборка | minify | minify+gzip |
| --- | ---: | ---: |
| Button (`/Button`) | 36.7 kB | 12.8 kB (13073 B) |
| Button из корневого `react-aria-components` | 36.7 kB | 12.8 kB (13066 B) |
| Link | 32.9 kB | 11.4 kB |
| TextField (с Label, Input, TextArea, FieldError) | 33.2 kB | 11.3 kB |
| Checkbox | 42.8 kB | 14.6 kB |
| Switch | 41.0 kB | 14.1 kB |
| RadioGroup + Radio | 51.6 kB | 17.3 kB |
| Tooltip | 37.1 kB | 13.5 kB |
| ProgressBar | 11.0 kB | 4.5 kB |
| Dialog (Dialog, DialogTrigger, Heading) | 25.2 kB | 9.1 kB |
| Modal + ModalOverlay | 55.4 kB | 18.7 kB |
| Dialog + Modal вместе | 66.9 kB | 22.5 kB |
| Popover | 68.3 kB | 23.3 kB |
| Breadcrumbs | 58.4 kB | 19.4 kB |
| Tabs | 98.9 kB | 30.9 kB |
| Menu (без отдельной Button) | 150.4 kB | 48.1 kB |
| Select | 177.4 kB | 57.0 kB |
| Table | 197.0 kB | 56.8 kB |
| Совместный набор v0 RAC-примитивов (Button, Link, TextField, Checkbox, RadioGroup, Switch, Select, Dialog, Popover, Tooltip, Menu, Tabs, Breadcrumbs, ProgressBar, Table) | 270.4 kB | 80.6 kB (82547 B) |

Важно: отдельные строки **нельзя складывать** — общий рантайм RAC пересекается. Для оценки «весь v0» смотреть строку совместной сборки (80.6 kB gzip без React и без нашего wrapper-кода и CSS). В этой среде esbuild одинаково хорошо потряс Button из subpath и из barrel; subpath всё равно предлагается как правило (лучше для инструментов без tree-shaking и для тестов).

**Рабочие бюджеты size-limit в CI** (не явно подтверждены) (включают RAC + наш wrapper JS; React/React DOM по-прежнему external; CSS отдельно, лимит на CSS пока не назначаем — нет измерения). Цифры с запасом от замера, **требуют подтверждения**:

- простые контролы (Button, Link, TextField, Checkbox, Switch, Tooltip, ProgressBar, Dialog без Modal): ≤ 20 kB gzip за entry;
- RadioGroup, Breadcrumbs: ≤ 25 kB gzip;
- Popover, Dialog+Modal: ≤ 30 kB gzip;
- Tabs: ≤ 40 kB gzip;
- Select, Menu, Table: ≤ 70 kB gzip;
- совместный entry всех RAC-backed компонентов v0: ≤ 100 kB gzip.

Превышение бюджета в CI — красный билд, не предупреждение. Бюджеты пересмотреть после первых реальных wrapper-сборок, если запас окажется мал или велик.

## 3. Скорость рендера

Предложения:

- Тема и контраст — только CSS-переменные (`@theme` / custom properties). Смена light/dark/contrast не должна вызывать ре-рендер дерева компонентов, только смену класса/`data-theme` на корне.
- Не мемоизировать всё подряд. `React.memo` — только если профилирование показывает лишние ре-рендеры (дорогие списки, Table, Menu). Стабильные колбэки — где они реально входят в зависимости детей.
- Поддержка controlled/uncontrolled, как в RAC; не дублировать состояние «на всякий случай».
- Анимации — CSS (`transform` / `opacity`), без раскладки layout в JS. Учитывать `prefers-reduced-motion`.
- Избегать layout thrash: не читать layout и сразу писать стили в том же тике; не анимировать `width`/`top` без необходимости.
- Проверка: React Profiler в dev и простой бенчмарк рендера ключевых компонентов (Button, TextField, Table, Menu) в CI не обязателен в первом коммите, но сценарии закладываем в docs и прогоняем перед релизом v0.

## 4. Браузеры и RTL

Официальный минимум **Tailwind CSS v4.0** ([compatibility](https://tailwindcss.com/docs/compatibility), [upgrade guide](https://tailwindcss.com/docs/upgrade-guide)):

- Chrome 111 (март 2023);
- Safari 16.4 (март 2023);
- Firefox 128 (июль 2024).

В v4.1 появились fallback для части свойств в более старых браузерах, но «designed for» по-прежнему Safari 16.4+. Если нужны браузеры ниже этого пола, Tailwind рекомендует оставаться на v3.4. Стек Goodlam DS уже зафиксирован как Tailwind v4.

Матрица v0 — зафиксировано: официальный пол Tailwind + актуальный Chrome/Edge (Chromium) и Safari iOS той же линии, что Safari 16.4+. RTL — через логические CSS-свойства (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`), `dir` из локали React Aria, без отдельных «зеркальных» тем.

**Решение.** — зафиксировано (из ответа Евгения): для v0 «все браузеры» = официальный минимум Tailwind v4 (Chrome 111+, Safari 16.4+, Firefox 128+). Более старые браузеры не являются целевыми.

## 5. CI-гейты (предложение)

Каждый PR в core:

1. `tsc --noEmit` (strict);
2. Biome lint + format check;
3. Vitest + Testing Library + axe;
4. сборка пакета;
5. **size-limit** по бюджетам выше — падение при превышении;
6. проверки на `any`, runtime CSS-in-JS и импорт из корневого барреля RAC (если примем правило subpath) — линтером или простым скриптом.

Визуальная регрессия и полный perf-бенчмарк — не блокер v0 CI, этап позже.
