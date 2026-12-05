# Форматирование и проверки

Форматирование делает Prettier, ошибки и правила проекта проверяет ESLint ([eslint.config.js](../../../apps/client/eslint.config.js)). Руками форматирование не подбирается.

Общая конфигурация для TypeScript Client, Game и Engine пока находится в `apps/client`; перенос инструментов в корень или npm Workspaces не требуется.

## Что задаёт Prettier

Источник истины — [prettier.config.js](../../../apps/client/prettier.config.js). Основное:

1. Отступ — 2 пробела, без табов.
2. Точка с запятой и одинарные кавычки.
3. Trailing comma в многострочных объектах и массивах.
4. Ширина строки — 140.
5. Переводы строк — `lf`, перевод строки в конце файла.

Markdown не входит в форматирование. Не переносить короткие выражения вручную — Prettier сам решает, когда переносить.

## Проверки Game и Engine

Установка инструментов и команды проверки типов и форматирования из `apps/client`:

```sh
npm ci
npx --no-install tsc -p ../../engine/tsconfig.json
npx --no-install tsc -p ../../game/tsconfig.json
npx --no-install prettier --config prettier.config.js --check '../../{engine,game}/**/*.{ts,json}'
```

ESLint из корня репозитория (после `npm ci` в клиенте):

```sh
apps/client/node_modules/.bin/eslint --config apps/client/eslint.config.js engine/src game/src
```

Эти проверки входят в `Client / Verify`. `npm run lint` и `npm run format:check` из клиента проверяют клиент, а не корневые модули. При появлении собственных зависимостей или инструментов Game/Engine процедура будет уточнена.
