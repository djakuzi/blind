# Описание Blind CLI

Терминальная утилита для запуска, сборки, проверки и обслуживания проекта. Запуск — `npm run cli` из `apps/client` после установки зависимостей корня и клиента.

| Раздел | Что делает |
|---|---|
| Project | информация о проекте, проверка окружения |
| Development | запуск Web и Desktop |
| Platforms | Android и iOS |
| Build / Package | сборка и дистрибутивы |
| Generate | обновление генерируемых файлов |
| Verify / Fix | [проверки и исправления кода клиента](../../code/rules/codeVerification.md) |
| Localization | проверка переводов и языков |
| Git | ветки и состояние репозитория (общерепозиторные операции) |
| Clean | очистка сборок и переустановка зависимостей |

Команда `generate docs` делегирует [общему генератору версий документации](../../../../project/generators/sections/generate-docs-versions.md). Остальные генераторы относятся к клиенту.

## Режимы приложения

Web и мобильные web-ассеты используют режимы `dev` и `prod`:

```bash
npm run cli -- dev web --mode dev
npm run cli -- dev web --mode prod
npm run cli -- build web dev
npm run cli -- build web prod
npm run cli -- build mobile android dev
npm run cli -- platform run ios --build --mode dev
```

`project env` и `project doctor` проверяют `.env.dev` и `.env.prod`. Без `--mode` команда `dev web` использует `dev`; мобильные команды с `--build` по умолчанию используют `prod`.

## Мобильные сборки

`build mobile` и `platform sync/run --build` собирают Web-часть, синхронизируют нативную версию из `package.json` и выполняют `cap sync`. Без `--build` используются существующие web-ассеты и нативная версия не изменяется. Изменения нативной версии сохраняются в отслеживаемых файлах проекта.
