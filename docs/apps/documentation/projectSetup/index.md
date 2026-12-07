# Разворачивание проекта

Node.js 22.12 или новее. Команды из корня репозитория:

```sh
cd apps/documentation
npm ci
npm run dev
```

Проверка и просмотр production-сборки:

```sh
npm run typecheck
npm run build
npm run preview
```

Поисковый индекс формируется при production-сборке. Для проверки поиска использовать `preview`.
