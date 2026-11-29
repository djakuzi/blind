# Запуск на Android

Запуск через Capacitor и Android Studio.

1. Установить зависимости:

```bash
npm ci
```

2. Собрать web-часть, обновить нативную версию из `package.json` и синхронизировать Capacitor:

```bash
npm run cli -- build mobile android prod
```

Для dev-сборки указать `dev` вместо `prod`.

3. Открыть проект в Android Studio:

```bash
npx cap open android
```

4. Выбрать эмулятор или подключённое устройство и нажать **Run**.

## Связанные разделы

- [Разворачивание проекта](../index.md) — версии Android Studio, JDK и SDK, без которых сборка не пройдёт.
