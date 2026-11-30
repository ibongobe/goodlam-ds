# 0.2. Базовый стек

Монорепозиторий `goodlam-ds` собран локально в `/workspace/goodlam-ds`. GitHub-репозиторий в этой задаче не создавался (есть отдельный запрет на создание remote). Публикация в npm не делалась.

## Структура

- `packages/tokens` — `@goodlam/tokens`. Генератор CSS/TS из `@goodlam/spec` (placeholder-токены) и JS-хелпер бренда. Компоненты к переменным пока не подключены.
- `packages/react` — `@goodlam/react`. React 19, React Aria Components, Tailwind v4, `tailwind-variants`. В v0 для проверки пайплайна — только `Button`.
- `apps/docs` — `@goodlam/docs`, Next.js + Fumadocs (шаблон `create-fumadocs-app`). На сайте есть превью `Button`.
- pnpm workspaces, общий `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`), общий Biome 2.6.
- Локальный CI: `.github/workflows/ci.yml` (lint, typecheck, test, validate, build, size). До появления GitHub-репозитория workflow не запускается на remote.

## Button

Стили нейтральные, placeholder, не бренд. Варианты `primary` / `secondary` / `ghost`. Импорт: `@goodlam/react/button` (и из барреля `@goodlam/react`).

`I18nProvider` и синхронизация `lang` / `dir` подключены в `apps/docs`. Для равных горизонтальных отступов используется `px` (физические, но симметричные — RTL-безопасны).

## Сборка пакетов

JS собирает tsup 9 (ESM). `.d.ts` пишет `tsc --emitDeclarationOnly`: TypeScript 7 не предоставляет compiler API, и `rollup-plugin-dts` внутри tsup из-за этого не работает (даже с tsup 9; предлагаемый fallback `@typescript/typescript6` не подключали).

Директиву `"use client"` esbuild/tsup вырезает, поэтому она добавляется в `dist/*.js` скриптом `packages/react/scripts/prepend-use-client.mjs`.

## Размер

Бюджет простого компонента из [02](02-quality-and-performance.md): ≤ 20 kB gzip, React снаружи, RAC внутри.

size-limit 14 автоматически выносит из бандла все `peerDependencies`. У `@goodlam/react` в peers входят `react-aria-components` и `tailwind-variants`, поэтому size-limit мерял бы только обёртку (~540 B) и не проверял бюджет из документа 02. Фактическая проверка — `packages/react/scripts/check-size.mjs` (esbuild 0.28.2, minify ESM, gzip -9). `size-limit` оставлен как `size:wrapper`.

`tailwind-variants` v4, полный `tv()`: 17.7 kB gzip отдельно; вместе с RAC Button (~13.1 kB) это 30.9 kB и бюджет не выполняется. Поэтому в компонентах используется `tailwind-variants/lite` (5.7 kB gzip, без встроенного twMerge). Итог Button: **19.0 kB gzip / лимит 20 kB**.

## Проверки (30 ноября 2026, Europe/Paris)

Все команды с корня репозитория прошли:

- `pnpm lint` — Biome check, без ошибок
- `pnpm typecheck` — tokens, react, docs (`next typegen && tsc --noEmit`)
- `pnpm test` — 2 теста Button (рендер + axe-core), оба green
- `pnpm build` — tokens, react, Next.js 16.4.6 docs (сборка успешна; предупреждение: не задан `metadataBase`, подставляется `http://localhost:3000`)
- `pnpm size` — Button 19.0 kB gzip, лимит 20 kB, ok

## Как запустить docs

```bash
pnpm install
pnpm build
pnpm dev
```

## Открытые вопросы

1. Push в GitHub отложен до появления настоящих токенов (решение: запушим уже вместе с токенами). Репозиторий `ibongobe/goodlam-ds` пока не создаём.
2. Какой канонический URL сайта docs задать в `metadataBase`? Пока не решено. Next.js предупреждает и берёт `http://localhost:3000`.
3. Инструменты и числовые лимиты документа 02 по-прежнему «приняты в работу», без явного «подтверждаю».
