# Генератор аудио

Собирает аудиофайлы в типизированный реестр с id и группами для `MediaAudio`.

| | |
|---|---|
| Скрипт | [generateAudioProject.js](../../../../../apps/client/scripts/generators/generateAudioProject.js) |
| Команда | `npm run app:generate:audio-assets` |
| Источник | `src/assets/audio/` — `.mp3` и `.wav` внутри `sfx/` или `music/` |
| Обновляет | `src/core/media/audio/const.ts`, `type.ts` |
| Не трогает | `tool.ts`, `index.ts` — ручная часть API |

## id

id — относительный путь без расширения, разделители заменены точками.

```text
sfx/example/action.wav → sfx.example.action
```

Два файла с одинаковым id — генератор падает с ошибкой.

## Группы

Каждая папка становится группой со всеми файлами внутри (рекурсивно).

```text
sfx/
├── first/a.wav
└── second/b.wav

группы: sfx (a, b), sfx.first (a), sfx.second (b)
```

## Что генерируется

| Файл | Содержимое |
|---|---|
| `const.ts` | `AUDIO_ASSETS` (id, путь, тип, каналы, `volume`) и `AUDIO_GROUPS` |
| `type.ts` | `tAudioId`, `tAudioGroupId`, `tAudioType` — выводятся из реестра |

## Использование

| Задача | Как |
|---|---|
| воспроизвести в компоненте | `useAudio().play(<tAudioId>)` |
| получить ресурс или группу | `MediaAudio.getAudio(id)`, `MediaAudio.getAudioGroup(id)` |
| preload | `ToolAudio.preload(ресурс или массив)` — идемпотентный, параллельные запросы одного ресурса объединяются |

Какие группы загружать заранее, решает код приложения, а не генератор.

## Лицензии

1. Правила учёта лицензий — `src/assets/audio/LICENSES.md`.
2. Внешний или сгенерированный файл может иметь рядом `<имя>.license.md`. Такие файлы в реестр не попадают.

## Когда запускать

Файл добавлен, удалён, переименован или перенесён; изменилась структура папок; нужно восстановить `const.ts` и `type.ts`.

## Ручные правки

`const.ts` и `type.ts` руками не правятся, **кроме `volume`** в `const.ts` — генератор сохраняет его для существующего id.

## Связанные разделы

- [Аудио-ассеты и громкость](../../audio/sections/assets.md) — как работает `volume` и как он сочетается с громкостью при воспроизведении.
