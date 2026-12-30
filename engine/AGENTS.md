# AGENTS — engine

Общие правила — [корневой AGENTS.md](../AGENTS.md).

## Источники

- [Правила кода](../docs/engine/code/index.md) — TypeScript, именование, импорты и проверки.
- [Архитектура движка](../docs/engine/architecture/index.md) — технические контракты и границы.
- [Архитектура игры](../docs/game/architecture/sections/game-flow.md) — потребитель Engine и границы правил боя.
- Плагин `blind-engine`: [Engine Architecture](../.ai-core/engine/skills/engine-architecture/SKILL.md) — skill перед специализированной задачей.
- [Структура подсистем](../docs/engine/architecture/rules/subsystemRules.md) и [форматирование](../docs/engine/code/rules/codeFormatting.md) — выбор каталога, разделение логики и автоисправления.

## Правила

1. Engine не зависит от Game, Match, приложений и правил Blind. Симуляция не зависит от DOM, рендеринга и физического ввода.
2. Публичные контракты — через `src/index.ts`; отдельные точки входа добавляются по необходимости. Three.js используется внутри реализации Engine через собственные контракты; headless-часть не загружает графическую инфраструктуру.
3. Не добавлять универсальные абстракции и зависимости без реальной потребности.
4. Проверять типы, форматирование и ESLint по [проверкам модуля](../docs/engine/code/rules/codeVerification.md). Собственную сборку и дополнительные зависимости добавлять по мере необходимости.
5. При изменении структуры сверять [владельцев и границы импортов](../docs/engine/architecture/rules/dependencyRules.md), запускать `npm run engine:test:architecture` и `npm run verify` из `engine/`.
