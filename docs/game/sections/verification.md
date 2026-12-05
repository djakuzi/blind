# Проверки Game

Общие требования — [проверка кода](../../code/rules/codeVerification.md). Пока используются инструменты клиента, без собственных зависимостей проверки.

Из `apps/client`:

```sh
npm ci
npx --no-install tsc -p ../../game/tsconfig.json
npx --no-install prettier --config prettier.config.js --check '../../game/**/*.{ts,json}'
```

ESLint из корня репозитория после установки зависимостей клиента:

```sh
apps/client/node_modules/.bin/eslint --config apps/client/eslint.config.js game/src
```

Эти проверки выполняются в `Client / Verify` для обоих модулей. Самостоятельный тестовый runner пока не настроен. При появлении собственных зависимостей или инструментов процедура уточняется.
