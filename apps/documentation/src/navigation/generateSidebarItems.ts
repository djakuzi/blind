import type { Options } from '@docusaurus/plugin-content-docs';
import { readingOrder } from './readingOrder';
import { getOverviewDocument, getStandaloneDocumentClass } from './sections';

type SidebarItemsGenerator = NonNullable<Options['sidebarItemsGenerator']>;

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
  const overview = getOverviewDocument(args.item.dirName);

  return result
    .filter((item) => item.type !== 'doc' || item.id !== overview)
    .map((item) => {
      const className = item.type === 'doc' ? getStandaloneDocumentClass(item.id) : undefined;
      return className ? { ...item, className } : item;
    });
};
