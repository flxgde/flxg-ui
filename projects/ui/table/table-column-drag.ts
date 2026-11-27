import { Injector } from '@angular/core';
import { Direction } from '@angular/cdk/bidi';
import { DragRef, DropListRef, createDropListRef } from '@angular/cdk/drag-drop';

/** What a finished header drag reports: the fields in DOM order before the move, and the moved indexes. */
export interface FxColumnDrop {
  fields: string[];
  previousIndex: number;
  currentIndex: number;
}

/**
 * The CDK drop lists behind column reorder, one per header `tr` that holds `th[fxReorderableColumn]` cells (the
 * CDK wants the items to be direct children of the list element). Created with the `DragRef` / `DropListRef`
 * API because the table host cannot be a `cdkDropList` (it would overwrite the host's `id`).
 */
export class FxColumnDragLists {
  private readonly lists = new Map<HTMLElement, { ref: DropListRef; drags: Set<DragRef> }>();
  private direction: Direction = 'ltr';

  constructor(
    private readonly injector: Injector,
    private readonly onDrop: (drop: FxColumnDrop) => void,
  ) {}

  /** Adds a drag item (its element is a `th`); returns the function that removes it. */
  register(drag: DragRef<string>, cell: HTMLElement): () => void {
    const row = cell.parentElement!;
    let entry = this.lists.get(row);
    if (!entry) entry = this.create(row);
    entry.drags.add(drag);
    entry.ref.withItems(this.sorted(entry.drags));
    return () => {
      entry.drags.delete(drag);
      if (entry.drags.size) {
        entry.ref.withItems(this.sorted(entry.drags));
      } else {
        entry.ref.dispose();
        this.lists.delete(row);
      }
    };
  }

  setDirection(direction: Direction): void {
    this.direction = direction;
    this.lists.forEach(({ ref }) => ref.withDirection(direction));
  }

  dispose(): void {
    this.lists.forEach(({ ref }) => ref.dispose());
    this.lists.clear();
  }

  private create(row: HTMLElement) {
    const entry = { ref: createDropListRef(this.injector, row), drags: new Set<DragRef>() };
    const sorted = () => this.sorted(entry.drags);
    entry.ref.withOrientation('horizontal').withDirection(this.direction);
    // A column cannot be dropped on a slot of a fixed (disabled) column.
    entry.ref.sortPredicate = (index) => !sorted()[index]?.disabled;
    entry.ref.beforeStarted.subscribe(() => {
      entry.ref.withItems(sorted()).withScrollableParents(scrollParents(row));
    });
    entry.ref.dropped.subscribe((event) =>
      this.onDrop({
        fields: sorted().map((drag) => String(drag.data)),
        previousIndex: event.previousIndex,
        currentIndex: event.currentIndex,
      }),
    );
    this.lists.set(row, entry);
    return entry;
  }

  private sorted(drags: Set<DragRef>): DragRef[] {
    return [...drags].sort((a, b) =>
      a.getRootElement().compareDocumentPosition(b.getRootElement()) &
      Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
    );
  }
}

/** The scroll containers around `element` (for auto-scroll while dragging, e.g. a horizontally scrolling table). */
function scrollParents(element: HTMLElement): HTMLElement[] {
  const parents: HTMLElement[] = [];
  for (let el = element.parentElement; el; el = el.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(el);
    if (/auto|scroll/.test(overflowX + overflowY)) parents.push(el);
  }
  return parents;
}
