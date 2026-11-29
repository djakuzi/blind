# Запуск Desktop

Запуск, сборка и дистрибутивы Electron-версии.

## Команды

| Команда | Что делает |
|---|---|
| `npm run desktop:dev` | запуск для разработки (по умолчанию на весь экран) |
| `npm run desktop:build` | проверка типов и production-сборка, без установщика |
| `npm run desktop:package` | установщик для текущей ОС |
| `npm run desktop:package:mac` / `:win` / `:linux` | установщик для конкретной ОС |

## Дистрибутивы

Результат — в `release/desktop`.

| ОС | Формат |
|---|---|
| macOS | `.dmg`, universal (Intel и Apple Silicon) |
| Windows | `.exe`, NSIS, x64 |
| Linux | `.AppImage` и `.deb`, x64 |

1. Надёжнее собирать на целевой ОС или в CI.
2. Неподписанные сборки на macOS и Windows показывают системное предупреждение. Подпись и notarization настраиваются перед публичным релизом.

## GitHub Actions

Workflow — `.github/workflows/client-release-desktop.yml`.

| Запуск | Результат |
|---|---|
| вручную: Actions → Client / Release Desktop → Run workflow (из default-ветки) | artifacts для трёх ОС, хранятся 14 дней |
| push тега `v*.*.*` | сборка трёх ОС и GitHub Release, версия — из тега |

Для workflow `Client / Release Desktop` требуется переменная репозитория GitHub Actions `API_TARGET` (Settings → Secrets and variables → Actions → Variables) с адресом API для production. Workflow задаёт `APP_MODE=prod` и останавливает сборку, если адрес отсутствует.

При запуске по тегу workflow обновляет версию `package.json` перед сборкой. Без тега используется версия из `package.json`. Версия в интерфейсе и версия Desktop-дистрибутива берутся из этого же файла.
