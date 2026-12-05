# Работа над проектом

Руководство для разработчиков Blind: от выбора задачи до слияния изменений.

[О проекте](./README.md) · [Документация development](https://djakuzi.github.io/blind/docs/development/) · [Issues](https://github.com/djakuzi/blind/issues)

## Порядок работы

1. **Подготовка.** Обновить `development`, определить затронутые области и прочитать их правила.
2. **Ветка.** Создать `feature/` или `bugfix/` от `development`. Для срочного исправления production использовать `hotfix/` от `main`. [Правила Git](./docs/project/workflow/rules/gitRule.md).
3. **Разработка.** Соблюдать границы модулей, соглашения кода и требования к документации. Не изменять незатронутые области без необходимости.
4. **Проверка.** Выполнить проверки изменённых модулей и их потребителей. [Общие требования](./docs/project/code/rules/codeVerification.md).
5. **Pull Request.** Оформить изменения по [шаблону](./.github/pull_request_template.md), указать результаты проверок и открыть PR в целевую ветку.

## Общие правила

Применяются ко всему репозиторию с учётом области действия каждого документа.

| Что нужно сделать | Где читать |
| --- | --- |
| Создать ветку или коммит | [Git](./docs/project/workflow/rules/gitRule.md) |
| Оформить задачу или реквест | [Issue](./docs/project/workflow/rules/issueRule.md) · [Pull Request](./docs/project/workflow/rules/requestRule.md) |
| Написать или отформатировать код | [Code Style](./docs/project/code/rules/codeStyle.md) · [Formatting](./docs/project/code/rules/codeFormatting.md) |
| Проверить изменения | [Verification](./docs/project/code/rules/codeVerification.md) |
| Изменить CI | [GitHub Actions](./docs/project/workflow/rules/workflowRule.md) |
| Обновить документацию | [Правила документации](./docs/project/workflow/rules/docsRule.md) |
| Создать или изменить генератор | [Правила Generate](./docs/project/generators/rules/generateRule.md) |
| Настроить AI-агентов | [AGENTS](./docs/project/agents/rules/agentRule.md) · [Skills](./docs/project/agents/rules/skillRule.md) |

## Правила отдельных областей

Выберите область, которую затрагивает задача. Общие правила не заменяют локальные соглашения.

- [Client](./docs/apps/client/architecture/index.md) — `apps/client`. [Code Style](./docs/apps/client/code/rules/codeStyle.md) · [Props](./docs/apps/client/code/rules/componentProps.md) · [CSS](./docs/apps/client/code/rules/cssStyle.md) · [Formatting](./docs/apps/client/code/rules/codeFormatting.md) · [Verification](./docs/apps/client/code/rules/codeVerification.md). Платформенные плагины: [Capacitor](./docs/apps/client/plugins/rules/capacitorPluginRule.md) · [Electron](./docs/apps/client/plugins/rules/electronPluginRule.md). [AGENTS](./apps/client/AGENTS.md).
- [Engine](./docs/engine/index.md) — `engine`. [Архитектура](./docs/engine/sections/engine-flow.md) · [Проверки](./docs/engine/sections/verification.md) · [AGENTS](./engine/AGENTS.md).
- [Game](./docs/game/index.md) — `game`. [Игровые правила](./docs/game/sections/gameplay.md) · [Архитектура](./docs/game/sections/game-flow.md) · [Проверки](./docs/game/sections/verification.md) · [AGENTS](./game/AGENTS.md).
- [Documentation](./docs/apps/documentation/index.md) — `apps/documentation`. [Устройство, сборка и публикация сайта](./docs/apps/documentation/index.md) · [AGENTS](./apps/documentation/AGENTS.md).

## Проверки перед Pull Request

Установить зависимости затронутых областей. Для Client, Game и Engine общие инструменты устанавливаются командой `npm ci` из корня.

| Область | Рабочая папка | Команда |
| --- | --- | --- |
| Границы модулей | Корень | `npm run verify:architecture` |
| Client | `apps/client` | `npm run cli -- verify all` |
| Engine | Корень | `npm run verify:engine` |
| Game | Корень | `npm run verify:game` |
| Documentation | `apps/documentation` | `npm run typecheck` и `npm run build` |

Проверки Client требуют собственных зависимостей и настроенного окружения; сайт документации использует собственный `npm ci`. Подробности — в документации соответствующей области.

[Правила проверок](./docs/project/code/rules/codeVerification.md) · [Правила Pull Request](./docs/project/workflow/rules/requestRule.md) · [GitHub Actions](https://github.com/djakuzi/blind/actions)

## Работа с AI-агентами

Начать с [корневого AGENTS.md](./AGENTS.md) и инструкций затронутой области. Специализированные Skills подключаются через плагины Blind и описаны в [правилах Skills](./docs/project/agents/rules/skillRule.md).
