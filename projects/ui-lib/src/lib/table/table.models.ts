/** Actions the table can emit for a row. */
export type TableActionType = 'view' | 'delete';

/** Payload emitted by `actionTriggered`. */
export interface TableAction<T> {
  /** Action requested by the user. */
  action: TableActionType;
  /** Row the action applies to. */
  row: T;
}

/** How a cell is rendered. */
export type TableCellType = 'text' | 'badge' | 'image';

/** Color of a badge cell. */
export type TableBadgeTone = 'success' | 'danger' | 'warning' | 'info' | 'neutral';

/** Horizontal alignment of a column. */
export type TableAlign = 'start' | 'center' | 'end';

/** Vertical spacing of the rows. */
export type TableDensity = 'comfortable' | 'compact';

/** Sort direction of a column. */
export type TableSortDirection = 'asc' | 'desc';

/** Current sort of the table. `null` means original order. */
export interface TableSort {
  key: string;
  direction: TableSortDirection;
}

/** Column definition of `ui-table`. */
export interface TableColumn<T> {
  /** Property of the row to display. Also identifies the column. */
  key: string;
  /** Text of the column header. */
  header: string;
  /** Custom accessor for nested or formatted values. Overrides `key` for the cell content. */
  cell?: (row: T) => string;
  /** How the cell is rendered. Defaults to `'text'`. For `'image'`, the value is the image URL. */
  type?: TableCellType;
  /** Badge color for `type: 'badge'`. Defaults to `'neutral'`. */
  badgeTone?: (row: T) => TableBadgeTone;
  /** Alternative text for `type: 'image'`. Defaults to the column header. */
  imageAlt?: (row: T) => string;
  /** Horizontal alignment. Defaults to `'start'`. */
  align?: TableAlign;
  /** CSS width of the column, e.g. `'4rem'` or `'20%'`. */
  width?: string;
  /** Allows sorting the rows by this column. */
  sortable?: boolean;
}
