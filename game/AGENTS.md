# AGENTS — game

Общие правила — [корневой AGENTS.md](../AGENTS.md).

## Источники

- [Правила кода](../docs/game/code/index.md) — TypeScript, именование, импорты и проверки.
- [Архитектура игры](../docs/game/architecture/sections/game-flow.md) — симуляция, состояние, команды и публичный API.
- [Игровой процесс](../docs/game/gameplay/index.md) — согласованные механики.
- [Архитектура движка](../docs/engine/architecture/sections/engine-flow.md) — технические механизмы Engine.
- Плагин `blind-game`: [Game Architecture](../.ai-core/game/skills/game-architecture/SKILL.md), [Game Design](../.ai-core/game/skills/game-design/SKILL.md).
- При интеграции технических механизмов — [Engine Architecture](../.ai-core/engine/skills/engine-architecture/SKILL.md).

## Правила

1. Game содержит правила Blind и может зависеть от Engine, но не от Match, приложений, сети, UI и физического ввода.
2. Публичные контракты — через `src/index.ts`. Не дублировать типы и правила в потребителях.
3. Не менять согласованные механики без разрешения пользователя; разделять полное и доступное участнику состояние.
4. Проверять типы, форматирование и ESLint по [проверкам модуля](../docs/game/code/rules/codeVerification.md). Собственную сборку и зависимости добавлять по мере необходимости.
