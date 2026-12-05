# Проверка кода клиента

Общие требования — [проверка кода](../../../code/rules/codeVerification.md). Команды выполняются из `apps/client` после `npm ci`.

## Проверки

| Команда | Назначение |
|---|---|
| `npm run format:check` | Проверка форматирования |
| `npm run lint` | ESLint |
| `npm run cli -- verify all` | Форматирование, ESLint, сборки Web и Desktop с проверкой типов, локализация и generated-файлы |

Отдельные проверки CLI: `verify format`, `verify lint`, `verify web`, `verify desktop`, `verify generated`. Проверка `verify all` относится к клиенту и не заменяет самостоятельные проверки Game и Engine.

## Исправления

| Команда | Назначение |
|---|---|
| `npm run format` | Автоформатирование |
| `npm run lint:fix` | Автоисправление ESLint |
| `npm run cli -- fix all` | Последовательное автоформатирование и исправление ESLint |

Исправления запускаются явно. Подробности команд и режимов — в [описании CLI](../../cli/sections/description.md).
