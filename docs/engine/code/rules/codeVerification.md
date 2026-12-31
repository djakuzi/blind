# Проверка кода Engine

Команды выполняются из `engine/`. Модуль использует собственные зависимости и конфигурации TypeScript, ESLint и Prettier.

```sh
npm ci
npm run verify
```

| Команда | Назначение |
|---|---|
| `npm run typecheck` | Отдельная проверка типов исходников и тестов |
| `npm run lint` | ESLint |
| `npm run format:check` | Проверка форматирования |
| `npm test` | Однократный запуск [автотестов Engine](../../testing/index.md) на Vitest |
| `npm run lint:fix` | Исправление ESLint |
| `npm run format` | Автоформатирование |

Команда `typecheck` отдельно проверяет headless-часть на ES2022 без DOM и глобальных Node-типов через `tsconfig.headless.json`. Полная проверка исходников включает DOM для HTMLCanvasElement в Render. Затем проверяются тесты. Направления импортов, циклы и границы пакета проверяет [набор архитектурных тестов](../../testing/sections/architecture.md).

Проверки не изменяют исходники; исправления запускаются явно. Тесты поведения размещаются в `engine/tests/` по подсистемам. Запуск входит в `npm run verify`. После изменения публичного API проверять его контракты.

`Engine / Verify` устанавливает зависимости по lock-файлу модуля и выполняет `npm run verify` на Pull Request.
