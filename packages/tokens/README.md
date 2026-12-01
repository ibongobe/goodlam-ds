# @goodlam/tokens

Генератор CSS-переменных и TypeScript-типов из JSON source of truth (`@goodlam/spec`). Читает манифест `tokens.json` и коллекции `tokens/*.tokens.json`. Префикс CSS-переменных — `--gd-`.

Сейчас это доказательство на placeholder-токенах. Компоненты к переменным пока не подключены: сначала стандарт и Figma, потом сборка компонентов.

```bash
pnpm --filter @goodlam/tokens generate
pnpm --filter @goodlam/tokens check
```

Сгенерированные файлы лежат в `generated/` и коммитятся. `check` ловит расхождение со схемой.

Хелпер бренда (`resolveBrand`, `applyBrand`): считает чёрный/белый текст на заливке по WCAG 2 и в тёмной теме смягчает слишком контрастный цвет (предложение: потолок 10:1).

Стандарт: [docs/05-codegen.md](../../docs/05-codegen.md).
