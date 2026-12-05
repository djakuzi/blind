import type { Options } from '@docusaurus/plugin-content-docs';

type SidebarItemsGenerator = NonNullable<Options['sidebarItemsGenerator']>;

// Follow the reading order of section overviews, not alphabetical file names.
// Unlisted documents still appear automatically after the listed items.
const readingOrder = [
  // Client: onboarding, architecture, implementation, tooling.
  'docs/apps/client/projectSetup/index',
  'docs/apps/client/settingsProject/index',
  'docs/apps/client/architecture/index',
  'docs/apps/client/code/index',
  'docs/apps/client/interface/index',
  'docs/apps/client/audio/index',
  'docs/apps/client/plugins/index',
  'docs/apps/client/cli/index',
  'docs/apps/client/generators/index',
  // Startup and configuration.
  'docs/apps/client/projectSetup/sections/cli',
  'docs/apps/client/projectSetup/sections/web',
  'docs/apps/client/projectSetup/sections/android',
  'docs/apps/client/projectSetup/sections/ios',
  'docs/apps/client/projectSetup/sections/desktop',
  'docs/apps/client/settingsProject/sections/env',
  'docs/apps/client/settingsProject/sections/property',
  // Architecture: foundations before individual flows.
  'docs/apps/client/architecture/sections/stack',
  'docs/apps/client/architecture/sections/app-flow',
  'docs/apps/client/architecture/sections/app-lifecycle',
  'docs/apps/client/architecture/sections/core-flow',
  'docs/apps/client/architecture/sections/input-flow',
  'docs/apps/client/architecture/sections/match-flow',
  // Code, interface, audio and platform rules.
  'docs/apps/client/code/rules/codeStyle',
  'docs/apps/client/code/rules/componentProps',
  'docs/apps/client/code/rules/cssStyle',
  'docs/apps/client/code/rules/codeFormatting',
  'docs/apps/client/code/rules/codeVerification',
  'docs/apps/client/interface/sections/ui-scale',
  'docs/apps/client/interface/sections/localization',
  'docs/apps/client/audio/sections/ui-audio',
  'docs/apps/client/audio/sections/assets',
  'docs/apps/client/plugins/rules/capacitorPluginRule',
  'docs/apps/client/plugins/rules/electronPluginRule',
  // Generators: shared rules before individual tools.
  'docs/apps/client/generators/rules/generateRule',
  'docs/apps/client/generators/sections/generate-style-contracts',
  'docs/apps/client/generators/sections/generate-icons',
  'docs/apps/client/generators/sections/generate-audio',
  'docs/apps/client/generators/sections/generate-node-docs',
  'docs/apps/client/generators/sections/generate-fonts-woff2',
  // Game and engine.
  'docs/game/sections/gameplay',
  'docs/game/sections/game-flow',
  'docs/game/sections/verification',
  'docs/engine/sections/engine-flow',
  'docs/engine/sections/verification',
  // Shared TypeScript rules.
  'docs/project/code/rules/codeStyle',
  'docs/project/code/rules/codeFormatting',
  'docs/project/code/rules/codeVerification',
  // Repository-wide workflow and agent rules.
  'docs/project/workflow/rules/gitRule',
  'docs/project/workflow/rules/requestRule',
  'docs/project/workflow/rules/issueRule',
  'docs/project/workflow/rules/docsRule',
  'docs/project/workflow/rules/workflowRule',
  'docs/project/agents/rules/agentRule',
  'docs/project/agents/rules/skillRule',
];

const positions = new Map(readingOrder.map((id, index) => [id, index]));

export const generateSidebarItems: SidebarItemsGenerator = async ({
  defaultSidebarItemsGenerator,
  ...args
}) => {
  const items = await defaultSidebarItemsGenerator(args);
  type Items = typeof items;

  const position = (item: Items[number]): number => {
    const id = item.type === 'doc'
      ? item.id
      : item.type === 'category' && item.link?.type === 'doc'
        ? item.link.id
        : undefined;

    return id === undefined ? readingOrder.length : positions.get(id) ?? readingOrder.length;
  };

  const flatten = (children: Items): Items =>
    children.flatMap<Items[number]>((item) => {
      if (item.type !== 'category') return [item];

      const nested = flatten(item.items);

      // These folders organize Markdown on disk, not the reader's navigation.
      if (!item.link && ['rules', 'sections'].includes(item.label.toLowerCase())) {
        return nested;
      }

      return [{ ...item, items: nested }];
    }).sort((a, b) => position(a) - position(b));

  const result = flatten(items);

  // These overview pages already act as links on the parent categories in sidebars.ts.
  const overviews: Record<string, string> = {
    'docs/project/workflow': 'docs/project/workflow/index',
    'docs/project/agents': 'docs/project/agents/index',
    'docs/game': 'docs/game/index',
    'docs/engine': 'docs/engine/index',
    'docs/project/code': 'docs/project/code/index',
  };
  const overview = overviews[args.item.dirName];

  return result
    .filter((item) => item.type !== 'doc' || item.id !== overview)
    .map((item) => item.type === 'doc' && item.id === 'docs/apps/documentation/index'
      ? { ...item, className: 'blind-sidebar-docs' }
      : item);
};
