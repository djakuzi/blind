# Границы импортов

Найдите слева модуль, в котором пишете код. Справа указано, что он может импортировать. Правило распространяется и на `import type`.

| Потребитель | Какие подсистемы может использовать |
|---|---|
| Math, ECS, Loop | Не импортируют другие подсистемы |
| Physics | Math и ECS |
| Render | Math |
| Game | Основной вход `@blind/engine` |
| Клиент | `@blind/engine` и `@blind/engine/render` |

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

ECS создаёт ключи и хранит произвольные данные. Смысл Body и Collider задаёт Physics. Внутри Physics импортировать `#ecs` могут только Components, Motion и Simulation. Доступ к миру через контекст системы нужен Motion и Simulation. Collision и Resolution получают данные аргументами.

## Внутри Render

В таблице перечислены допустимые импорты соседних областей Render. Для них используются относительные пути. Вход `render/index.ts` объединяет публичные операции и типы.

| Область | Допустимые соседи | Задача |
|---|---|---|
| Helpers | — | Общие проверки и обработка описаний |
| Geometry | Helpers | Размеры и форма |
| Materials | Helpers | Свойства поверхности |
| Objects | Geometry, Materials, Helpers | Объект с ID, формой, материалом и положением |
| Scene | Objects | Хранение описаний по ID, получение снимка |
| Camera | Helpers | Положение наблюдателя и параметры проекции |
| Renderer | Geometry, Materials, Objects, Camera | Проверка кадра, синхронизация с Three.js и вывод |

Как Renderer получает сцену без импорта Scene? Приложение вызывает `scene.getObjects()` и передаёт массив в `renderer.render({ camera, objects })`. Вместо снимка можно передать собственный полный список видимых объектов.

## Внутри ECS, Loop и Math

- **ECS.** Storage хранит данные. Query использует Storage, а System — оба модуля. World объединяет все три.
- **Loop.** Time и Lifecycle независимы. Tick использует Time. Runtime объединяет все три модуля.
- **Math.** Scalar, Angle, Vector2 и Vector3 независимы друг от друга.
