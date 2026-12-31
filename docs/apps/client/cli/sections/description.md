# Описание Blind CLI

Терминальная утилита для запуска, сборки, проверки и обслуживания проекта. Запуск — `npm run cli` из `apps/client` после установки зависимостей клиента.

| Раздел | Что делает |
|---|---|
| Project | информация о проекте, проверка окружения |
| Development | запуск Web и Desktop |
| Platforms | Android и iOS |
| Build / Package | сборка и дистрибутивы |
| Generate | обновление генерируемых файлов |
| Verify / Fix | [проверки и исправления кода клиента](../../code/rules/codeVerification.md) |
| Localization | проверка [словарей и языков](../../interface/sections/localization.md) |
| Git | ветки и состояние репозитория (общерепозиторные операции) |
| Clean | очистка сборок и переустановка зависимостей |

Команда `generate docs` запускает [генератор версий документации клиента](../../generators/sections/generate-docs-versions.md).

## Проверка переводов

`npm run cli -- locale check` сверяет словари с типом `Locale`, языком по умолчанию и каталогом игровых режимов. Проверяет также непустые строки, параметры шаблонов и формы множественного числа. Команда `npm run cli -- locale languages` дополнительно выводит список языков и их версии.

Для проверки загрузки, кэша и ошибок в словарях запустите `node --test scripts/tests/language.test.js scripts/tests/localization.test.js`.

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
