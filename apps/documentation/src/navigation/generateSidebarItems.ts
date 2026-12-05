import type { Options } from '@docusaurus/plugin-content-docs';

type SidebarItemsGenerator = NonNullable<Options['sidebarItemsGenerator']>;

// Follow the reading order of section overviews, not alphabetical file names.
// Unlisted documents still appear automatically after the listed items.
const readingOrder = [
  // Client: onboarding, architecture, implementation, tooling.
  'docs/client/projectSetup/index',
  'docs/client/settingsProject/index',
  'docs/client/architecture/index',
  'docs/client/code/index',
  'docs/client/interface/index',
  'docs/client/audio/index',
  'docs/client/plugins/index',
  'docs/client/cli/index',
  'docs/client/generators/index',
  // Startup and configuration.
  'docs/client/projectSetup/sections/cli',
  'docs/client/projectSetup/sections/web',
  'docs/client/projectSetup/sections/android',
  'docs/client/projectSetup/sections/ios',
  'docs/client/projectSetup/sections/desktop',
  'docs/client/settingsProject/sections/env',
  'docs/client/settingsProject/sections/property',
  // Architecture: foundations before individual flows.
  'docs/client/architecture/sections/stack',
  'docs/client/architecture/sections/app-flow',
  'docs/client/architecture/sections/app-lifecycle',
  'docs/client/architecture/sections/core-flow',
  'docs/client/architecture/sections/input-flow',
  'docs/client/architecture/sections/match-flow',
  // Code, interface, audio and platform rules.
  'docs/client/code/rules/codeStyle',
  'docs/client/code/rules/componentProps',
  'docs/client/code/rules/cssStyle',
  'docs/client/code/rules/codeFormatting',
  'docs/client/code/rules/codeVerification',
  'docs/client/interface/sections/ui-scale',
  'docs/client/interface/sections/localization',
  'docs/client/audio/sections/ui-audio',
  'docs/client/audio/sections/assets',
  'docs/client/plugins/rules/capacitorPluginRule',
  'docs/client/plugins/rules/electronPluginRule',
  // Generators: shared rules before individual tools.
  'docs/client/generators/rules/generateRule',
  'docs/client/generators/sections/generate-style-contracts',
  'docs/client/generators/sections/generate-icons',
  'docs/client/generators/sections/generate-audio',
  'docs/client/generators/sections/generate-node-docs',
  'docs/client/generators/sections/generate-fonts-woff2',
  // Game and engine.
  'docs/game/sections/gameplay',
  'docs/game/sections/game-flow',
  'docs/game/sections/verification',
  'docs/engine/sections/engine-flow',
  'docs/engine/sections/verification',
  // Shared TypeScript rules.
  'docs/code/rules/codeStyle',
  'docs/code/rules/codeFormatting',
  'docs/code/rules/codeVerification',
  // Repository-wide workflow and agent rules.
  'docs/workflow/rules/gitRule',
  'docs/workflow/rules/requestRule',
  'docs/workflow/rules/issueRule',
  'docs/workflow/rules/docsRule',
  'docs/workflow/rules/workflowRule',
  'docs/agents/rules/agentRule',
  'docs/agents/rules/skillRule',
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
    'docs/workflow': 'docs/workflow/index',
    'docs/agents': 'docs/agents/index',
    'docs/game': 'docs/game/index',
    'docs/engine': 'docs/engine/index',
    'docs/code': 'docs/code/index',
  };
  const overview = overviews[args.item.dirName];

  return result
    .filter((item) => item.type !== 'doc' || item.id !== overview)
    .map((item) => item.type === 'doc' && item.id === 'docs/documentation/index'
      ? { ...item, className: 'blind-sidebar-docs' }
      : item);
};
