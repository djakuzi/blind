# Blind

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./apps/documentation/static/img/blind-dark.svg">
  <img alt="Blind" src="./apps/documentation/static/img/blind-light.svg" width="300">
</picture>

**Кроссплатформенная соревновательная PvP-аркада**

Web · Desktop · Android · iOS

Vue 3 · TypeScript · Vite · Capacitor · Electron

[Документация](https://djakuzi.github.io/blind/docs/) · [Development](https://djakuzi.github.io/blind/docs/development/) · [Работа над проектом](./CONTRIBUTING.md) · [История изменений](./CHANGELOG.md)

## О проекте

Blind — игра, в которой каждый участник видит только собственную сторону арены. Бой строится вокруг атак, уклонения, управления энергией и решений в условиях неполной информации.

В основе концепции — поединки 1v1 и 2v2, разные персонажи и способности, несколько способов подключения. Предусмотрены 2D и 3D представления одной игровой симуляции.

[Подробнее об игре и механиках](./docs/game/index.md).

## Архитектура

```mermaid
flowchart LR
    Client["Client<br/>Интерфейс и Match"] --> Game["Game<br/>Игровые правила"]
    Game --> Engine["Engine<br/>Технические механизмы"]
```

Это целевое разделение ответственности. Игровая симуляция и сетевые матчи находятся в разработке. Сайт документации — самостоятельное приложение, независимое от игрового кода.

| Каталог | Назначение |
| --- | --- |
| [`apps/client`](./apps/client) | Клиент и платформенная интеграция |
| [`apps/documentation`](./apps/documentation) | Сайт документации |
| [`engine`](./engine) | ECS, игровое время, физика и рендеринг |
| [`game`](./game) | Игровая симуляция и правила боя |
| [`docs`](./docs) | Исходная документация |
| [`.ai-core`](./.ai-core) | Skills и плагины AI-агентов |
| [`scripts`](./scripts) | Общие проверки репозитория |

## Быстрый старт

Для разработки понадобятся Git, npm и совместимая версия Node.js. Актуальные требования — в [разворачивании проекта](./docs/apps/client/projectSetup/index.md).

```bash
git clone --branch development https://github.com/djakuzi/blind.git
cd blind
npm ci
cd apps/client
npm ci
```

Заполнить `.env.dev` и `.env.prod` по [инструкции настройки окружения](./docs/apps/client/settingsProject/sections/env.md). Затем из `apps/client`:

```bash
npm run cli -- project doctor
npm run cli
```

| Платформа | Запуск и настройка |
| --- | --- |
| Web | [Инструкция](./docs/apps/client/projectSetup/sections/web.md) |
| Desktop | [Инструкция](./docs/apps/client/projectSetup/sections/desktop.md) |
| Android | [Инструкция](./docs/apps/client/projectSetup/sections/android.md) |
| iOS | [Инструкция](./docs/apps/client/projectSetup/sections/ios.md) |

[Все команды CLI](./docs/apps/client/cli/index.md).

## Документация

### Приложения и игровые модули

- [Client](./docs/apps/client/architecture/index.md) — архитектура, интерфейс, управление и платформы. [Настройки](./docs/apps/client/settingsProject/index.md) · [Интерфейс](./docs/apps/client/interface/index.md) · [Аудио](./docs/apps/client/audio/index.md) · [Плагины](./docs/apps/client/plugins/index.md).
- [Documentation](./docs/apps/documentation/index.md) — устройство, навигация и публикация сайта.
- [Engine](./docs/engine/index.md) — техническая архитектура игрового движка.
- [Game](./docs/game/index.md) — механики, правила и архитектура симуляции.

### Разработка

- [Работа над проектом](./CONTRIBUTING.md) — порядок работы, правила и проверки по областям.
- [Код](./docs/project/code/index.md) — TypeScript, форматирование и проверки.
- [Процесс работы](./docs/project/workflow/index.md) — Git, Issue, Pull Request и CI.
- [AI-агенты](./docs/project/agents/index.md) — AGENTS и Skills.
- [Генераторы](./docs/project/generators/index.md) — общие правила. [Генераторы клиента](./docs/apps/client/generators/index.md).

### Локальный сайт

Из корня репозитория:

```bash
cd apps/documentation
npm ci
npm run dev
```

---

[Стабильная документация](https://djakuzi.github.io/blind/docs/) · [Документация development](https://djakuzi.github.io/blind/docs/development/) · [Changelog](./CHANGELOG.md)
