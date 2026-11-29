# Запуск на iOS

Запуск через Capacitor и Xcode (только macOS).

1. Установить зависимости:

```bash
npm ci
```

2. Собрать web-часть, обновить нативную версию из `package.json` и синхронизировать Capacitor:

```bash
npm run cli -- build mobile ios prod
```

Для dev-сборки указать `dev` вместо `prod`.

3. Открыть проект в Xcode (`ios/App/App.xcodeproj`):

```bash
npx cap open ios
```

4. Выбрать симулятор или подключённое устройство и нажать **Run**.

## Связанные разделы

- [Разворачивание проекта](../index.md) — требования к Xcode и аккаунту разработчика.
