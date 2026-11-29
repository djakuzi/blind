# Запуск в браузере

```bash
npm ci
```

```bash
npm run web:dev
```

Проверить production-конфиг локально:

```bash
npm run web:prod
```

Сборка с явным выбором конфигурации:

```bash
npm run web:build:dev
npm run web:build:prod
```

`web:prod` запускает dev-сервер с prod-конфигурацией, а не production-сборку.
