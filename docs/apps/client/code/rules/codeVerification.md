# Проверка кода клиента

Общие требования — [проверка кода](../../../../project/code/rules/codeVerification.md). Сначала выполнить `npm ci` в корне репозитория и отдельно в `apps/client`. Команды ниже выполняются из `apps/client`; форматирование, ESLint и генераторы используют общие инструменты из корня. Клиентский `eslint.config.mjs` расширяет общую конфигурацию правилами Vue и настройками Browser/Node.js. Сборки Web/Electron через npm-скрипты используют клиентский TypeScript.

## Проверки

Проверка версий документации клиента без записи — `npm run verify:docs-versions`. Она также охватывается проверкой generated-файлов через CLI.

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
