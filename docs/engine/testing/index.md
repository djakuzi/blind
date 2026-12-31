# Автотесты Engine

Vitest запускает TypeScript-тесты публичных входов `@blind/engine` и `@blind/engine/render` в Node.js. Для проверок не нужны браузер, графический контекст и клиент. Все команды выполняются из `engine/` после `npm ci`.

| Команда | Когда использовать |
|---|---|
| `npm run engine:test` | Во время разработки. Vitest отслеживает изменения и повторяет затронутые тесты. Для выхода нажмите `q` |
| `npm run engine:test:all` или `npm test` | Один прогон всех тестов |
| `npm run verify` | Перед отправкой изменений. Проверяет типы, ESLint, форматирование и все тесты |

## Выбор раздела

| Раздел | Команда | Что проверяем |
|---|---|---|
| [Архитектура](./sections/architecture.md) | `npm run engine:test:architecture` | Импорты, циклы, публичные экспорты и декларации |
| [Math](./sections/math.md) | `npm run engine:test:math` | Числа, углы, векторы |
| [ECS](./sections/ecs.md) | `npm run engine:test:ecs` | Компоненты, миры, выборки и системы |
| [Loop](./sections/loop.md) | `npm run engine:test:loop` | Фиксированный шаг и жизненный цикл |
| [Physics](./sections/physics.md) | `npm run engine:test:physics` | Геометрия, движение, контакты и физический тик |
| [Render](./sections/render.md) | `npm run engine:test:render` | Сцена, камеры, подготовка кадра и управление ресурсами |

Для запуска одного сценария используйте фильтр по имени, например `npm run engine:test:loop -- -t "pause"`. При добавлении проверок следуйте [правилам автотестов](./rules/index.md).
