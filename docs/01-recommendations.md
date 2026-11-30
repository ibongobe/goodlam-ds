# Goodlam DS — рекомендации по модели Pro, компонентам и стеку docs

Документ к задаче 0.1. Дата сверки публичных страниц: 30 ноября 2026 (Europe/Paris). Цены указаны в USD только там, где они видны на официальных страницах в этот день.

Зафиксировано Евгением: лицензионная модель (MIT для core, проприетарная для Pro, perpetual с 1 годом обновлений) и стартовый набор компонентов v0 (раздел 2). Ещё предложения: точная цена и сиденья, стек Next.js + Fumadocs.

## 1. Лицензия, наполнение core/Pro, цена, дистрибуция

### Сравнение аналогов

| Продукт | Core | Pro / paid | Модель оплаты (проверено) | Дистрибуция Pro | Источники |
| --- | --- | --- | --- | --- | --- |
| HeroUI | OSS, Apache-2.0 | Компоненты и блоки, шаблоны, Pro AI (Skills и MCP), design systems, поддержка | Разово, perpetual: Web Hero $299, Mobile Hero $299, Super Hero $399 (бандл, экономия $199). Включён 1 год обновлений; продление опционально $99/год (Web/Mobile) или $129/год (Super Hero). Team — per-seat, минимум 2 места (публичной цены Team нет). Enterprise — индивидуально | CLI `npx heroui-pro install`, лицензия, загрузка артефактов; пакет `@heroui-pro/react` на npm помечен как UNLICENSED. Внутренние обёртки/дизайн-системы на частном registry допустимы, публичный редистрибут Pro-исходников — нет | [pricing](https://heroui.com/pricing), [licensing](https://heroui.pro/docs/react/getting-started/licensing), [terms](https://heroui.pro/terms), [install](https://heroui.pro/docs/react/getting-started/installation), [LICENSE v3](https://raw.githubusercontent.com/heroui-inc/heroui/v3/LICENSE), [npm @heroui-pro/react](https://www.npmjs.com/package/@heroui-pro/react) |
| Untitled UI React | MIT, бесплатные OSS-компоненты | Расширенные компоненты и 250+ примеров страниц (дашборды, settings, маркетинг) | Разово, lifetime updates: React PRO SOLO $349 (1 пользователь), STUDIO $999 (до 8), BUSINESS $2,499 (до 20), ENTERPRISE $8,999 (безлимит + SSO). Зачёркнутые «старые» цены на странице выше | CLI, исходники; private GitHub repo + Storybook — в ENTERPRISE | [react](https://www.untitledui.com/react), [pricing](https://www.untitledui.com/pricing), [license](https://www.untitledui.com/license), [GitHub OSS](https://github.com/untitleduico/react) |
| shadcn/ui (официальный) | MIT, открытый код, бесплатные блоки | Официального платного Pro на [ui.shadcn.com/docs/official](https://ui.shadcn.com/docs/official) нет. Сторонние наборы блоков (например [pro.shadcn.co](https://pro.shadcn.co/pricing), [shadcnblocks.com](https://www.shadcnblocks.com/pricing)) существуют, но это не официальный продукт shadcn/ui | Официальный продукт бесплатный | Копирование исходников / CLI / registry | [official](https://ui.shadcn.com/docs/official), [blocks](https://ui.shadcn.com/blocks) |
| Tailwind Plus / Catalyst | Tailwind CSS — MIT и развивается дальше | Коммерческий набор блоков, шаблонов и Catalyst (React UI kit). С 9 сентября 2026 закрыт для новых покупателей; доступ сохраняется у существующих клиентов | Исторически разовая lifetime-лицензия (это подтверждает [пост о ребрендинге](https://tailwindcss.com/blog/tailwind-plus)). Актуальный прайс на публичной странице после закрытия регистраций не проверялся — сумму здесь не указываем | Кабинет / zip, не npm-пакет (по сторонним обзорам Catalyst; официальная витрина сейчас за логином) | [Tailwind Labs joining Shopify](https://tailwindcss.com/blog/tailwind-is-joining-shopify), [Tailwind UI → Plus](https://tailwindcss.com/blog/tailwind-plus) |
| MUI Core / MUI X | Material UI и MUI X Community — MIT, бесплатно | MUI X Pro / Premium / Enterprise: продвинутые data-компоненты (Data Grid и др.), не «блоки лендинга» | Годовая лицензия за разработчика (есть также perpetual с годом обновлений). Pro $299/dev, Premium $599/dev — с официального store. На [странице pricing](https://mui.com/pricing/) также указан план $1,399/dev (Enterprise, от 15 мест, priority support). Лицензия per concurrent front-end developer; есть single-app и multi-app варианты | Коммерческие npm-пакеты (`@mui/x-data-grid-pro` и т.д.), license key | [pricing](https://mui.com/pricing/), [Pro store](https://mui.com/store/items/mui-x-pro/), [Premium store](https://mui.com/store/items/mui-x-premium/), [licensing](https://mui.com/x/introduction/licensing), [EULA](https://mui.com/legal/mui-x-eula/) |
| Radix Themes | MIT, платного тира нет | — | Бесплатно | Публичный npm `@radix-ui/themes` | [docs](https://www.radix-ui.com/themes/docs/overview/getting-started), [GitHub LICENSE](https://github.com/radix-ui/themes/blob/main/LICENSE) |
| Park UI | MIT, исходники компонентов | Платного официального тира нет | Бесплатно | CLI или копирование из документации, не закрытый npm UI-пакет | [introduction](https://park-ui.com/docs/introduction), [LICENSE](https://raw.githubusercontent.com/chakra-ui/park-ui/HEAD/LICENSE) |
| Mantine | MIT, платного официального тира библиотеки нет | — | Бесплатно | Публичный npm | [Mantine](https://mantine.dev/), [LICENSE](https://raw.githubusercontent.com/mantinedev/mantine/master/LICENSE) |

Ближе всего к Goodlam DS по смыслу: **HeroUI** (OSS + Pro, в Pro как раз Skills/MCP) и **Untitled UI React** (MIT-core, стек React Aria + Tailwind v4, разовые лицензии по местам). MUI полезен как образец «в core — основа, в Pro — сложные data-компоненты». Tailwind Plus — как прецедент разовой лицензии, но продукт закрыт для новых клиентов. Официальный shadcn/ui — образец бесплатного open core без своего Pro.

### Рекомендация для Goodlam DS

**Лицензия.** — зафиксировано (из ответа Евгения): core — **MIT**; Pro — отдельная **проприетарная** коммерческая лицензия (не MIT): можно включать в продукты заказчика, нельзя редистрибутить исходники Pro как библиотеку/кит и нельзя делать конкурирующий UI-kit.

**Что в core (публичный репозиторий + публичный npm):**

- JSON source of truth, генераторы CSS-переменных и TypeScript-типов, слои токенов, светлая/тёмная тема и контраст, нейтральный placeholder, изменяемый brand color;
- стартовый набор компонентов v0 (см. раздел 2);
- базовый MCP / Agent Skill: чтение JSON, правила, anti-slop, stop-on-missing-data;
- DESIGN.md, AGENTS.md, документация core;
- RTL и (если подтвердят) `I18nProvider` React Aria.

Имеет смысл оставить базовые агентные возможности в core: это дифференциатор, который должен работать уже на открытой части, иначе OSS не демонстрирует продукт. Так же поступает HeroUI: MCP/skills есть в open-source, а в Pro они расширяются.

**Что в Pro (приватный репозиторий под `ibongobe` + приватный npm/registry):**

- дополнительные и сложные компоненты: ComboBox, DatePicker/Calendar, NumberField, Slider, TagGroup, Tree, продвинутая таблица (сортировка, фильтры, виртуализация), Command Palette, Toast, загрузка файлов, обёртки графиков;
- блоки и шаблоны кабинетов, settings и маркетинговых страниц;
- расширенные agent skills / MCP (генерация по JSON, проверка anti-slop, позже — связка с Figma);
- премиальные темы/пакеты токенов, когда Евгений подготовит бренд;
- приоритетная поддержка.

**Цена.** Модель оплаты — зафиксировано (из ответа Евгения): разовый perpetual-платёж, 1 год обновлений в цене, дальше опциональное продление (как у HeroUI, не обязательная подписка MUI и не lifetime-updates Untitled UI). Это проще продавать стартапам, чем годовая «подписка на разработку» в духе MUI, и устойчивее для развития MCP, чем бессрочные обновления. Ориентир Individual для React/web — **около $299** (совпадает с проверенным Web Hero). Team — именованные места, минимум 2; точную цену за место утвердить отдельно (у HeroUI публично не указана). Enterprise не проектировать в v0. Точную цифру Евгению нужно утвердить; это не решение, а коридор.

**Дистрибуция Pro.** В соответствии с решением «core public, PRO private»:

1. приватный GitHub-репозиторий под `ibongobe` — исходники Pro;
2. приватный npm (GitHub Packages или npm org) — установка пакета в проекты клиентов;
3. доступ: приглашение в репозиторий и/или лицензионный токен для registry.

Публиковать исходники Pro в публичный npm не стоит. CLI с лицензией (как у HeroUI) можно добавить позже; для старта достаточно GitHub + private registry.

## 2. Стартовый набор компонентов v0

Критерии: короткий список; всё интерактивное опирается на существующие [React Aria Components](https://react-spectrum.adobe.com/react-aria/getting-started.html); хватает, чтобы собрать каркас AI-first кабинета/дашборда и не дать агенту выдумать пустые/ошибочные состояния; сложное — в Pro, по аналогии с MUI X.

**Стартовый набор v0 — зафиксировано (из ответа Евгения):**

- Инфраструктура: `ThemeProvider` (light/dark + contrast), при подтверждении — `I18nProvider`.
- Интерактивные (RAC): Button, Link, TextField, TextArea, Checkbox, RadioGroup, Switch, Select, Dialog, Popover, Tooltip, Menu, Tabs, Breadcrumbs, ProgressBar.
- Презентационные: Card, Badge, Avatar, Separator, Heading/Text.
- Anti-slop паттерны (обязательны): EmptyState, LoadingState, ErrorState — с title + description, без «No data» / «Oops».
- Каркас кабинета: один составной `AppShell` (Sidebar + Navbar), базовая `Table` (без виртуализации, Excel-экспорта и сложных гридов).

**Не включать в v0 (кандидат в Pro / следующий этап):** ComboBox, DatePicker и Calendar, NumberField, Slider, SearchField, TagGroup, Tree, ColorPicker, Accordion, продвинутый Data Grid, графики, Command Palette, Toast-система, загрузка файлов, готовые marketing-блоки и шаблоны settings.

Обоснование сжатости: этого набора достаточно для формы, навигации, модалок и таблицы в кабинете; паттерны состояний закрывают главный anti-slop риск; даты, комбобоксы и «тяжёлые» таблицы — отдельная ценность Pro.

## 3. Next.js vs Vite для demo/docs

Речь о сайте документации и лендинге (задача 0.8), а не о сборке самой библиотеки.

| Вариант | Плюсы | Минусы |
| --- | --- | --- |
| Next.js + Fumadocs | Docs-фреймворк на Next.js, MDX, поиск, i18n/RTL, RSC для контента, удобно совместить лендинг и docs в одном приложении. Есть генерация TS-доки | Нужен App Router; интерактивные RAC-компоненты всё равно с `"use client"` |
| Next.js + Nextra | Проще и более «из коробки» | Меньше контроля и встроенных возможностей вроде TypeScript-доки / OpenAPI, см. [сравнение Fumadocs](https://fumadocs.dev/docs/next/comparisons) |
| Vite + Storybook | Удобен для изолированной разработки компонентов; у RAC есть Storybook starter kits | Это не лендинг и не docs-сайт задачи 0.8 |
| Starlight (Astro) | Хорошие docs, RTL | Второй фреймворк вне React, лишняя сложность для React-only системы |

Про RSC: [документация React Aria](https://react-spectrum.adobe.com/react-aria/getting-started.html) показывает компоненты с `"use client"`. Это совместимо с Next.js, но интерактив нельзя рендерить как чистый Server Component. Это не аргумент против Next.js.

**Рекомендация:** монорепозиторий (pnpm workspaces): пакеты core (токены, React-компоненты, позже MCP) собираются Vite или tsup; приложение `apps/docs` — **Next.js + Fumadocs** (лендинг + документация + примеры). Storybook в v0 не включать; при необходимости добавить позже для визуального регресса. Nextra — запасной, более простой вариант, если Fumadocs покажется тяжёлым.
