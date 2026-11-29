# Описание Blind CLI

Терминальная утилита для запуска, сборки, проверки и обслуживания проекта. Запуск — `npm run cli`.

| Раздел | Что делает |
|---|---|
| Project | информация о проекте, проверка окружения |
| Development | запуск Web и Desktop |
| Platforms | Android и iOS |
| Build / Package | сборка и дистрибутивы |
| Generate | обновление генерируемых файлов |
| Verify / Fix | проверки и исправление форматирования |
| Localization | проверка переводов и языков |
| Git | ветки и состояние репозитория |
| Clean | очистка сборок и переустановка зависимостей |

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
