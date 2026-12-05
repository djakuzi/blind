# Проверки Engine

Общие требования — [проверка кода](../../project/code/rules/codeVerification.md). Из корня репозитория:

```sh
npm ci
npm run verify:engine
```

Отдельные проверки: `npm run typecheck:engine`, `npm run lint:engine`, `npm run format:check:engine`. Исправление форматирования — `npm run format:engine`.

`Engine / Verify` запускает те же проверки. Клиентские зависимости не требуются. Отдельный тестовый runner пока не настроен; при появлении собственных зависимостей и тестов процедура дополняется.
