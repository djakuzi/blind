import { getDocumentRoute } from '../config/documents';

export type SectionIcon = 'code' | 'game' | 'engine' | 'client' | 'workflow' | 'agents' | 'about' | 'history' | 'docs';

interface SectionInfo {
  title: string;
  description: string;
  icon: SectionIcon;
  sidebarClass: string;
  application?: string;
  featured?: boolean;
  tags?: string[];
  details?: string;
}

export type Section = SectionInfo & (
  | { kind: 'category'; directory: string; generated?: boolean; agentInstructions?: boolean }
  | { kind: 'documents'; directory: string }
  | { kind: 'doc'; docId: string }
);

interface SectionGroup {
  id: 'applications' | 'modules' | 'development' | 'other';
  title: string;
  sections: Section[];
}

export const sectionGroups: SectionGroup[] = [
  {
    id: 'applications',
    title: 'Приложения',
    sections: [
      {
        kind: 'category',
        directory: 'docs/apps/client',
        generated: true,
        title: 'Клиент',
        description: 'Разворачивание, архитектура, интерфейс и разработка клиентского приложения.',
        icon: 'client',
        sidebarClass: 'blind-sidebar-client',
        application: 'client',
        featured: true,
        tags: ['Vue', 'TypeScript', 'Capacitor', 'Electron'],
        details: 'Архитектура · Интерфейс · Разработка',
      },
      {
        kind: 'documents',
        directory: 'docs/apps/documentation',
        title: 'Сайт документации',
        description: 'Устройство и сопровождение сайта документации.',
        icon: 'docs',
        sidebarClass: 'blind-sidebar-docs',
        details: 'Docusaurus · Markdown · Публикация',
      },
    ],
  },
  {
    id: 'modules',
    title: 'Игровые модули',
    sections: [
      {
        kind: 'category',
        directory: 'docs/engine',
        title: 'Движок',
        description: 'Техническая архитектура Engine, физика, игровое время и рендеринг.',
        icon: 'engine',
        sidebarClass: 'blind-sidebar-engine',
        details: 'ECS · Физика · Рендеринг',
      },
      {
        kind: 'category',
        directory: 'docs/game',
        title: 'Игра',
        description: 'Концепция Blind, правила боя, игровые режимы и архитектура симуляции.',
        icon: 'game',
        sidebarClass: 'blind-sidebar-game',
        details: 'Механики · Симуляция · Состояние',
      },
    ],
  },
  {
    id: 'development',
    title: 'Разработка',
    sections: [
      {
        kind: 'category',
        directory: 'docs/project/code',
        title: 'Код',
        description: 'Общие соглашения TypeScript, форматирование и проверки приложений и модулей.',
        icon: 'code',
        sidebarClass: 'blind-sidebar-code',
        details: 'TypeScript · Prettier · ESLint',
      },
      {
        kind: 'category',
        directory: 'docs/project/generators',
        title: 'Генераторы',
        description: 'Общие инструменты генерации и актуализации документации.',
        icon: 'code',
        sidebarClass: 'blind-sidebar-code',
        details: 'Генерация · Документация',
      },
      {
        kind: 'category',
        directory: 'docs/project/workflow',
        title: 'Процесс работы',
        description: 'Git, реквесты, задачи, CI и общие правила разработки.',
        icon: 'workflow',
        sidebarClass: 'blind-sidebar-workflow',
        details: 'Git · CI/CD · Pull Requests',
      },
      {
        kind: 'category',
        directory: 'docs/project/agents',
        agentInstructions: true,
        title: 'AI-агенты',
        description: 'Инструкции, навыки и правила взаимодействия с агентами.',
        icon: 'agents',
        sidebarClass: 'blind-sidebar-agents',
        details: 'AGENTS · Skills',
      },
      {
        kind: 'doc',
        docId: 'CONTRIBUTING',
        title: 'Работа над проектом',
        description: 'Общие правила и правила приложений.',
        icon: 'workflow',
        sidebarClass: 'blind-sidebar-contributing',
        details: 'Справочник разработчика',
      },
    ],
  },
  {
    id: 'other',
    title: 'Прочее',
    sections: [
      {
        kind: 'doc',
        docId: 'README',
        title: 'О проекте',
        description: 'Общая информация о Blind',
        icon: 'about',
        sidebarClass: 'blind-sidebar-about',
      },
      {
        kind: 'doc',
        docId: 'CHANGELOG',
        title: 'История изменений',
        description: 'Changelog проекта',
        icon: 'history',
        sidebarClass: 'blind-sidebar-history',
      },
    ],
  },
];

export function getSectionRoute(section: Section): string {
  return getDocumentRoute(section.kind === 'doc' ? section.docId : `${section.directory}/index`);
}

export function getOverviewDocument(directory: string): string | undefined {
  for (const group of sectionGroups) {
    for (const section of group.sections) {
      if (section.kind === 'category' && !section.generated && section.directory === directory) {
        return `${section.directory}/index`;
      }
    }
  }
}

export function getStandaloneDocumentClass(id: string): string | undefined {
  for (const group of sectionGroups) {
    for (const section of group.sections) {
      if (section.kind === 'documents' && `${section.directory}/index` === id) return section.sidebarClass;
    }
  }
}
