import { ScCode } from '../../shared';

export const TABLE_SCROLL_CODE = {
  scroll: {
    html: `<!-- The body scrolls inside 240px, the header stays visible -->
<fx-table [value]="members" [columns]="columns" scrollHeight="240px" />`,
  },
  virtual: {
    html: `<!-- 10 000 rows, only the visible ones are in the DOM -->
<fx-table
  [value]="members"
  [columns]="columns"
  scrollHeight="360px"
  virtualScroll
  [virtualScrollItemSize]="42"
/>`,
    ts: `// Rows must have a fixed height (default 42px = a one-line row with the default padding).
// Set width on columns that need more room: virtual scroll uses a fixed column layout.
protected readonly members = Array.from({ length: 10_000 }, (_, i) => ({ id: i + 1, name: \`Member \${i + 1}\` }));`,
  },
} satisfies Record<string, ScCode>;
