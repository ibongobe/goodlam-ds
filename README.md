# Goodlam DS

Коммерческая AI-first дизайн-система только для React. Единый source of truth — JSON. Стек: React, Tailwind v4, React Aria Components. Дифференциатор — anti-slop правила и AI-агенты (MCP / skills).

Зафиксировано: модель OSS core + Pro (MIT для core, проприетарная лицензия для Pro, разовый perpetual-платёж с годом обновлений); репозиторий `goodlam-ds`, npm-scope `@goodlam`; стартовый набор компонентов v0; светлая/тёмная тема и режимы отображения base / high contrast; слои токенов base / role / component; RTL в v0; i18n только встроенный React Aria; demo/docs — Next.js + Fumadocs; браузеры Chrome 111+, Safari 16.4+, Firefox 128+. Цена Pro — позже (ориентир $199 разово). Инструменты и лимиты размера приняты в работу как рабочие.

Локальный монорепозиторий (pnpm workspaces): `@goodlam/spec` (схемы и JSON source of truth: манифест, коллекции base / role / components, правила шкал и типографики), `@goodlam/tokens` (генератор CSS/TS с префиксом `--gd-` и хелпер бренда), `@goodlam/react` (пока только placeholder-кнопка, к переменным не подключена), `@goodlam/docs` (витрина на Next.js + Fumadocs). Токены собраны из Figma DS-for-agents и решений t16u. Push и деплой в этом этапе не делались.

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm build
pnpm size
pnpm dev
```

Витрина: `pnpm dev`, затем [http://localhost:3000/docs](http://localhost:3000/docs). Страницы Обзор, Цвет, Размеры, Радиусы, Прозрачности, Тени, Типографика, Режимы отображения. Переключатели темы и режима действуют на всю витрину; данные страниц читаются из JSON и сгенерированных файлов.

- Позиционирование, scope и оставшиеся вопросы: [docs/00-positioning-and-scope.md](docs/00-positioning-and-scope.md)
- Рекомендации (лицензия/Pro, набор компонентов, Next.js vs Vite): [docs/01-recommendations.md](docs/01-recommendations.md)
- Качество кода, размер и производительность: [docs/02-quality-and-performance.md](docs/02-quality-and-performance.md)
- Базовый стек монорепозитория: [docs/03-base-stack.md](docs/03-base-stack.md)
- JSON source of truth: [docs/04-json-source-of-truth.md](docs/04-json-source-of-truth.md)
- Стандарт генерации CSS и TypeScript: [docs/05-codegen.md](docs/05-codegen.md)
- Как устроить Figma под JSON: [docs/06-figma-to-json-guide.md](docs/06-figma-to-json-guide.md)
- Шкалы, режимы, достроенные значения и сомнительные цвета: [docs/07-token-scales-and-modes.md](docs/07-token-scales-and-modes.md)
- Съём Figma DS-for-agents: [docs/figma-intake-notes.md](docs/figma-intake-notes.md)
- Исследование DTCG 2025.10 и GitLab Pajamas: [docs/research-dtcg-pajamas.md](docs/research-dtcg-pajamas.md)
