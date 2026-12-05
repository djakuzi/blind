# Проверки Game

Общие требования — [проверка кода](../../project/code/rules/codeVerification.md). Из корня репозитория:

```sh
npm ci
npm run verify:game
```

Отдельные проверки: `npm run typecheck:game`, `npm run lint:game`, `npm run format:check:game`. Исправление форматирования — `npm run format:game`.

`Game / Verify` запускает те же проверки. Клиентские зависимости не требуются. Отдельный тестовый runner пока не настроен; при появлении собственных зависимостей и тестов процедура дополняется.
