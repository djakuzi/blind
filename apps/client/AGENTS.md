# AGENTS — client

Правила клиента: Vue + Capacitor (iOS, Android) + Electron. Общие правила — [корневой AGENTS.md](../../AGENTS.md).

## Пути

1. Пути к коду (`src/…`, `electron/…`, `scripts/…`) — от `apps/client`. Здесь же выполняются клиентские команды `npm run …`. Для CLI и проверок предварительно установить общие инструменты через `npm ci` в корне репозитория.
2. Пути к документации (`docs/…`) — от корня репозитория.

## Слои

| Часть | Назначение |
|---|---|
| `src/app` | интерфейс и прикладные сценарии |
| `src/core` | инфраструктура, Input, платформенные инструменты |
| Match (планируется) | управление игровым сеансом, локальным Game и взаимодействием с Host |

`src/assets`, `src/config`, `src/App.vue` и `src/main.ts` — ресурсы, конфигурация и точки входа, а не отдельные архитектурные слои. Плагины, скрипты и генераторы описаны в соответствующих разделах документации.

## Где брать информацию

| Задача | Документ |
|---|---|
| слои `src/app`, views, layouts, features, stores, providers, overlays, shared components | `docs/apps/client/architecture/sections/app-flow.md` |
| запуск приложения, setup, готовность, loader | `docs/apps/client/architecture/sections/app-lifecycle.md` |
| `src/core`, platform runtime/tool, `media`, SDK-обёртки | `docs/apps/client/architecture/sections/core-flow.md` |
| Input, действия, контексты, слои, фокус | `docs/apps/client/architecture/sections/input-flow.md` |
| концепция Blind и текущее состояние игры | `docs/game/index.md` |
| правила боя, персонажи, режимы | `docs/game/sections/gameplay.md` |
| самостоятельные модули Game и Engine, симуляция, состояние, физика, рендер | `docs/game/sections/game-flow.md`, `docs/engine/sections/engine-flow.md` |
| Match, клиент и сервер, сетевой протокол, синхронизация | `docs/apps/client/architecture/sections/match-flow.md` |
| общие соглашения TypeScript | `docs/project/code/rules/codeStyle.md` |
| соглашения Vue и клиента | `docs/apps/client/code/rules/codeStyle.md` |
| props Vue-компонентов | `docs/apps/client/code/rules/componentProps.md` |
| CSS, tokens, contracts, safe area, responsive | `docs/apps/client/code/rules/cssStyle.md` |
| форматирование | `docs/apps/client/code/rules/codeFormatting.md`, `docs/project/code/rules/codeFormatting.md` |
| проверки и исправления кода клиента | `docs/apps/client/code/rules/codeVerification.md` |
| масштаб UI, единицы размеров | `docs/apps/client/interface/sections/ui-scale.md` |
| тексты UI, переводы, языки, aria-тексты, `Intl` | `docs/apps/client/interface/sections/localization.md` |
| звук из UI, `useAudio`, prop `sound` | `docs/apps/client/interface/index.md` и `docs/apps/client/audio` |
| generated-файлы, генераторы, audio и icons ассеты | `docs/apps/client/generators` и `docs/project/generators` — до изменения generated-файлов |
| Capacitor plugin | `docs/apps/client/plugins/rules/capacitorPluginRule.md` |
| Electron plugin, preload, IPC, bridge | `docs/apps/client/plugins/rules/electronPluginRule.md` и core-flow |
| конкретный plugin | `docs/apps/client/plugins` — общие правила и, при наличии, описание и код plugin |
| запуск, платформы, CLI | `docs/apps/client/projectSetup/index.md`, `docs/apps/client/cli` |
| env, нативные настройки | `docs/apps/client/settingsProject` |

## Правила клиента

1. `src/core/platform/runtime` не зависит от `src/core/platform/tool`. Реализация инструмента — в его Tool, runtime — только инфраструктура среды.
2. Game и Engine находятся в корне репозитория. Клиент использует публичные API локальных пакетов, не импортирует их внутренние файлы. Match управляет локальным Game через публичный API, передаёт команды и получает авторитетное состояние от Host; не дублирует правила боя. Границы определены в документах архитектуры.

## Skills

Плагин `blind-client`, skills — в `.ai-core/client/skills`.

| Задача | Skill |
|---|---|
| экраны, меню, HUD, модалки, взаимодействия | `ui-ux-design` |
| SVG, иконки, курсоры, игровая графика | `visual-asset-design` |
| аудит и доводка готового интерфейса | `visual-review` |
| анимации и переходы | `ui-animation` |
| Web, Capacitor, Electron, platform Tools | `platform-bridge` |
| Match, сетевой протокол и синхронизация | `match-architecture` |

При задаче на границе модулей читать соответствующий skill напрямую: `.ai-core/game/skills/game-design/SKILL.md`, `.ai-core/game/skills/game-architecture/SKILL.md` или `.ai-core/engine/skills/engine-architecture/SKILL.md`.
