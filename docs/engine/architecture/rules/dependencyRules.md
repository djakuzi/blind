# Границы импортов

Стрелка в таблице зависимостей читается от потребителя к поставщику. Правила распространяются и на импорты типов.

| Потребитель | Какие подсистемы может использовать |
|---|---|
| Math, ECS, Loop | Каждая работает самостоятельно |
| Physics | Math и ECS |
| Render | Math |
| Game | Основной вход `@blind/engine` |

В headless-части только Math подключает отдельные модули Three.js для Vector2, Vector3 и MathUtils. Основной вход `@blind/engine` не зависит от Game, клиента и Render.

Графический вход `@blind/engine/render` загружает Three.js. Импорт `three` разрешён только реализации в `src/render/renderer/`. Контекст WebGL создаётся при вызове `render.create`. Публичные типы Render не содержат типов Three.js.

## Внутри Physics

| Область | Допустимые соседи | Задача |
|---|---|---|
| Geometry | — | Формы и геометрические операции |
| Components | Geometry | Ключи и типы физических данных |
| Motion | Components | Интегрирование движения |
| Collision | Geometry, Components | Поиск пар, проверка контакта и его времени |
| Resolution | Components, Collision | Коррекция положения, скорости и ускорения |
| Simulation | Components, Motion, Collision, Resolution | Чтение ECS, шаг, запись результата и события |

ECS создаёт ключи и хранит произвольные данные. Смысл Body и Collider задаёт Physics. Доступ к миру через контекст системы нужен Motion и Simulation. Collision и Resolution получают данные аргументами.

В ECS хранилище независимо, запросы используют хранилище, системы используют оба механизма, World собирает их вместе. В Loop модули Time и Lifecycle независимы, Tick использует Time, Runtime объединяет все три. В Math области Scalar, Angle, Vector2 и Vector3 независимы.
