import type { CategoryRow } from '@/lib/db/schema';

export type CategoryTreeItem = CategoryRow & {
  depth: number;
  parentName: string | null;
  childCount: number;
};

const byOrder = (a: CategoryRow, b: CategoryRow) =>
  a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });

/** Every category in reading order: each parent followed by its children (display order, then name). */
export function categoryTree(categories: CategoryRow[]): CategoryTreeItem[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const sorted = [...categories].sort(byOrder);
  const children = new Map<number | null, CategoryRow[]>();
  for (const c of sorted) {
    // A missing parent puts the category back at the top level rather than hiding it.
    const parent = c.parentId !== null && c.parentId !== c.id && byId.has(c.parentId) ? c.parentId : null;
    const list = children.get(parent);
    if (list) list.push(c);
    else children.set(parent, [c]);
  }

  const out: CategoryTreeItem[] = [];
  const placed = new Set<number>();
  const place = (c: CategoryRow, depth: number) => {
    placed.add(c.id);
    const parent = depth > 0 && c.parentId !== null ? byId.get(c.parentId) : undefined;
    out.push({
      ...c,
      parentId: parent ? parent.id : null,
      depth,
      parentName: parent?.name ?? null,
      childCount: children.get(c.id)?.length ?? 0,
    });
    for (const child of children.get(c.id) ?? []) {
      if (!placed.has(child.id)) place(child, depth + 1);
    }
  };

  for (const c of children.get(null) ?? []) {
    if (!placed.has(c.id)) place(c, 0);
  }
  // Rows caught in a parent loop are unreachable from the top; list them rather than drop them.
  for (const c of sorted) {
    if (!placed.has(c.id)) place(c, 0);
  }
  return out;
}
