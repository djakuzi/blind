# Проверки Engine

Общие требования — [проверка кода](../../project/code/rules/codeVerification.md). Из корня репозитория:

```sh
npm ci
npm ci --prefix engine
npm run verify:engine
```

Отдельные проверки: `npm run typecheck:engine`, `npm run lint:engine`, `npm run format:check:engine`. Исправление форматирования — `npm run format:engine`.

`Engine / Verify` запускает те же проверки. Клиентские зависимости не требуются. Зависимости Engine устанавливаются отдельно по `engine/package-lock.json`. Отдельный тестовый набор пока не настроен; тесты поведения добавляются при реализации механизмов Engine.
