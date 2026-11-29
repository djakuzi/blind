import type { Options } from '@docusaurus/plugin-content-docs';

type SidebarItemsGenerator = NonNullable<Options['sidebarItemsGenerator']>;

export const generateSidebarItems: SidebarItemsGenerator = async ({
  defaultSidebarItemsGenerator,
  ...args
}) => {
  const items = await defaultSidebarItemsGenerator(args);
  type Items = typeof items;

  const flatten = (children: Items): Items =>
    children.flatMap<Items[number]>((item) => {
      if (item.type !== 'category') return [item];

      const nested = flatten(item.items);

      // These folders organize Markdown on disk, not the reader's navigation.
      if (!item.link && ['rules', 'sections'].includes(item.label.toLowerCase())) {
        return nested;
      }

      return [{ ...item, items: nested }];
    });

  const result = flatten(items);

  // These overview pages already act as links on the parent categories in sidebars.ts.
  const overviews: Record<string, string> = {
    'docs/workflow': 'docs/workflow/index',
    'docs/agents': 'docs/agents/index',
  };
  const overview = overviews[args.item.dirName];

  return result.filter((item) => item.type !== 'doc' || item.id !== overview);
};
