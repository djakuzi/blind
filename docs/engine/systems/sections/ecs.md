# ECS

ECS (Entity Component System) хранит объекты мира и запускает код, который работает с ними.

- **Сущность** — номер объекта в мире. Например, у двух шаров разные номера.
- **Компонент** — данные сущности под определённым ключом. У каждого шара под ключом `Position` могут быть свои координаты.
- **Система** — функция, которая читает и меняет данные. Например, система движения обновляет координаты.

## Использование

Создадим собственный компонент для времени, которое объект провёл в мире. Система будет прибавлять к нему длительность каждого шага в секундах.

```ts
import { ecs } from '@blind/engine';
import type { tSystem } from '@blind/engine';

const Age = ecs.defineComponent<{ seconds: number }>('age');
const world = ecs.createWorld();

world.registerComponent(Age);

const entity = world.createEntity();
const age = world.setComponent(entity, Age, { seconds: 0 });

const updateAge: tSystem = (context, deltaTime) => {
  for (const id of context.query({ all: [Age] })) {
    const value = context.getComponent(id, Age);

    if (value) value.seconds += deltaTime;
  }
};

world.addSystem(updateAge);
world.runSystems(0.5);

console.log(age.seconds); // 0.5
```

`Age` — общий ключ, `age` — значение для одной сущности. `setComponent` сохраняет переданный объект по ссылке и возвращает его. Мы видим изменение сразу после запуска системы. Чтобы сущности или миры могли менять данные независимо, создавайте для них отдельные объекты.

## Контракты

### Мир и сущности

`ecs.createWorld()` возвращает мир (`iWorld`) со своими сущностями, компонентами и системами.

| Метод мира | Результат |
|---|---|
| `createEntity()` | Новый числовой ID (`tEntityId`). В каждом мире нумерация начинается с 1 |
| `hasEntity(id)` | Проверяет, существует ли сущность |
| `destroyEntity(id)` | Удаляет сущность со всеми её компонентами. Возвращает `false`, если её уже нет |
| `clearEntities()` | Удаляет все сущности и их данные. Сохраняет регистрацию ключей, системы и счётчик ID |

Мир не выдаёт освободившиеся номера повторно. В разных мирах номера могут совпадать.

### Компоненты

`ecs.defineComponent<T>(name)` создаёт неизменяемый ключ `iComponent<T>`. Укажите непустое имя и объектный тип данных `T`. Два вызова с одним именем создают два разных ключа.

| Метод мира | Результат |
|---|---|
| `registerComponent(key)` | Принимает ключ `iComponentKey`. Первая регистрация возвращает `true`, повторная с тем же ключом — `false`. Другой ключ с занятым именем вызывает ошибку |
| `setComponent(id, key, data)` | Добавляет или заменяет данные. Для записи нужны существующая сущность и зарегистрированный ключ |
| `getComponent(id, key)` | Возвращает данные или `undefined`, если записи нет |
| `hasComponent(id, key)` | Проверяет наличие записи |
| `removeComponent(id, key)` | Удаляет только эту запись. Возвращает `false`, если её нет |

### Выборка

`world.query()` возвращает массив ID в порядке создания сущностей. Для отбора укажите условия `iQuery`. Все непустые условия должны выполняться одновременно.

| Условие | Какие сущности подходят |
|---|---|
| `all` | Есть все указанные компоненты |
| `any` | Есть хотя бы один из указанных компонентов |
| `none` | Нет ни одного из указанных компонентов |

Пустой список не ограничивает выборку. Незарегистрированный ключ считается отсутствующим у всех сущностей. Массив содержит результат на момент запроса. Для обновления вызовите `query` ещё раз.

### Системы

1. `addSystem(fn)` добавляет систему в конец списка. Повторный вызов с той же функцией возвращает `false`. `removeSystem(fn)` возвращает `true`, если система была удалена.
2. `runSystems(deltaTime)` вызывает системы по очереди. Передавайте конечное число секунд от нуля. Даже при нулевом шаге ECS вызовет системы.
3. Система получает `iSystemContext` для работы с сущностями, значениями компонентов и выборками. Во время запуска нельзя менять список систем или повторно вызывать `runSystems` у того же мира.
4. Функция типа `tSystem` должна завершиться синхронно и вернуть `undefined`. Если она выбросит ошибку или вернёт другое значение, включая `Promise`, оставшиеся системы не запустятся. Сделанные изменения сохранятся.

## Компонент, значение и система

Оба объекта имеют позицию. Скорость задана только первому.

```ts
import { ecs, math, physics } from '@blind/engine';

const world = ecs.createWorld();
const { Position, Velocity } = physics.components;

world.registerComponent(Position);
world.registerComponent(Velocity);

const first = world.createEntity();
const second = world.createEntity();

world.setComponent(first, Position, math.Vector3.create());
world.setComponent(first, Velocity, math.Vector3.create(2, 0, 0));
world.setComponent(second, Position, math.Vector3.create(4, 0, 0));

const located = world.query({ all: [Position] });
const withVelocity = world.query({ all: [Position, Velocity] });

world.removeComponent(first, Velocity);

const remaining = world.query({ all: [Position, Velocity] });

console.log(located, withVelocity, remaining); // [1, 2], [1], []
```

После удаления скорости старый массив `withVelocity` по-прежнему содержит ID первого объекта. Новый запрос вернул пустой массив. Сама запись `Velocity` координаты не меняет. Для движения средствами Physics нужны ещё `Body` типа `kinematic` и [система движения](../../guides/sections/movement.md).

## Устройство

Стрелки показывают, какие части ECS используют друг друга. Включены и зависимости между типами.

```mermaid
flowchart TD
    world["World"] --> system["System"]
    world --> query["Query"]
    world --> storage["Storage"]
    system --> query
    system --> storage
    query --> storage
```

## Расширение

Внутри Engine подключайте ECS через `#ecs`. В Storage размещайте хранение данных, в Query — отбор сущностей, в System — запуск функций. World связывает эти части. Настройка времени и правила движения остаются за пределами ECS.
