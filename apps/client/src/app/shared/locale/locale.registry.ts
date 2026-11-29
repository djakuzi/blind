import type { iStaticLocale } from './locale.type';

export const STATIC_LOCALE_REGISTRY = {
  en: {
    orientation: {
      title: 'Landscape orientation required',
      description: 'Rotate your device or widen the window.',
    },
    loading: {
      language: 'Finding the right words',
      languageError: 'Failed to load language',
      audio: 'Tuning your hearing',
      audioError: 'Failed to load audio',
      gameModes: 'Preparing game modes',
      gameModesError: 'Failed to load game modes',
      startupView: 'Preparing the interface',
      retry: 'Retry',
    },
  },
  ru: {
    orientation: {
      title: 'Горизонтальная ориентация',
      description: 'Поверните устройство или увеличьте ширину окна.',
    },
    loading: {
      language: 'Подбираем слова',
      languageError: 'Не удалось загрузить язык',
      audio: 'Настраиваем слух',
      audioError: 'Не удалось загрузить звук',
      gameModes: 'Готовим режимы игры',
      gameModesError: 'Не удалось загрузить режимы игры',
      startupView: 'Готовим интерфейс',
      retry: 'Повторить',
    },
  },
} satisfies Record<string, iStaticLocale>;

export const STATIC_LOCALE_DEFAULT_LANGUAGE = 'en';

export type tStaticLocaleLanguage = keyof typeof STATIC_LOCALE_REGISTRY;
