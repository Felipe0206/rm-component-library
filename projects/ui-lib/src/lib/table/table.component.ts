import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import {
  TableAction,
  TableActionType,
  TableAlign,
  TableBadgeTone,
  TableColumn,
  TableDensity,
  TableSort,
} from './table.models';

const ALIGN_CLASSES: Record<TableAlign, string> = {
  start: 'text-left',
  center: 'text-center',
  end: 'text-right',
};

const ALIGN_FLEX_CLASSES: Record<TableAlign, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
};

const DENSITY_CLASSES: Record<TableDensity, string> = {
  comfortable: 'px-4 py-3',
  compact: 'px-3 py-1.5',
};

const BADGE_CLASSES: Record<TableBadgeTone, string> = {
  success: 'bg-ui-primary/10 text-ui-primary ring-ui-primary/30',
  danger: 'bg-ui-danger/10 text-ui-danger ring-ui-danger/30',
  warning: 'bg-ui-accent/10 text-ui-accent ring-ui-accent/30',
  info: 'bg-ui-secondary/10 text-ui-secondary ring-ui-secondary/30',
  neutral: 'bg-ui-foreground/5 text-ui-muted ring-ui-muted/30',
};

const DEFAULT_ACTION_LABELS: Record<TableActionType, string> = {
  view: 'View',
  delete: 'Delete',
};

/** Widths used by the skeleton cells so loading rows do not look identical. */
const SKELETON_WIDTHS = ['70%', '85%', '55%', '90%', '65%', '80%'];

/**
 * Generic data table. It knows nothing about the data domain: it renders the
 * given columns and rows and emits the action requested for a row. The parent
 * decides what each action means.
 *
 * Handles loading (skeleton rows), empty and error states, client-side sorting,
 * badge and image cells, and switches to a card layout on small screens.
 *
 * Content projection slots:
 * - `[uiTableEmpty]`: custom empty state (replaces `emptyMessage`).
 * - `[uiTableFooter]`: content below the table, e.g. pagination.
 *
 * @example
 * <ui-table
 *   [columns]="columns"
 *   [rows]="characters"
 *   [loading]="loading()"
 *   [errorMessage]="error()"
 *   emptyMessage="No characters found"
 *   (actionTriggered)="onAction($event)"
 *   (retry)="reload()"
 * />
 */
@Component({
  selector: 'ui-table',
  imports: [ButtonComponent],
  templateUrl: './table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class TableComponent<T extends object> {
  // ---------------------------------------------------------------- Inputs

  /** Column definitions, in display order. */
  readonly columns = input<TableColumn<T>[]>([]);

  /** Data to render. */
  readonly rows = input<T[]>([]);

  /** Shows skeleton rows instead of the data. */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Message shown when `rows` is empty. */
  readonly emptyMessage = input<string>('No results');

  /** Network error message. When set, the table shows the error state. */
  readonly errorMessage = input<string | null>(null);

  /** Shows a retry button in the error state. */
  readonly showRetry = input(true, { transform: booleanAttribute });

  /** Text of the retry button. */
  readonly retryLabel = input<string>('Retry');

  /** Actions available on every row. An empty array hides the actions column. */
  readonly actions = input<TableActionType[]>(['view', 'delete']);

  /** Custom labels for the action buttons. */
  readonly actionLabels = input<Partial<Record<TableActionType, string>>>({});

  /** Header text of the actions column. */
  readonly actionsHeader = input<string>('Actions');

  /** Number of skeleton rows shown while loading. */
  readonly skeletonRows = input(5, { transform: numberAttribute });

  /** Vertical spacing of the rows. */
  readonly density = input<TableDensity>('comfortable');

  /** Max height of the table body. When set, the body scrolls and the header stays fixed. */
  readonly maxHeight = input<string | null>(null);

  /** Accessible description of the table (visually hidden). */
  readonly caption = input<string | null>(null);

  /**
   * Returns a stable identity for each row, used by Angular to reuse DOM nodes.
   * Defaults to the row `id` property when present, otherwise the index.
   */
  readonly trackBy = input<(row: T, index: number) => unknown>(
    (row, index) => (row as Record<string, unknown>)['id'] ?? index,
  );

  // ---------------------------------------------------------------- Outputs

  /** Emitted when the user clicks an action button: `{ action, row }`. */
  readonly actionTriggered = output<TableAction<T>>();

  /** Emitted when the user clicks the retry button of the error state. */
  readonly retry = output<void>();

  /** Emitted when the sort changes. `null` means original order. */
  readonly sortChange = output<TableSort | null>();

  // ---------------------------------------------------------------- State

  /** Current client-side sort. */
  protected readonly sort = signal<TableSort | null>(null);

  // ---------------------------------------------------------------- Derived state

  protected readonly hasActions = computed(() => this.actions().length > 0);

  protected readonly labels = computed(() => ({ ...DEFAULT_ACTION_LABELS, ...this.actionLabels() }));

  protected readonly skeletonIndexes = computed(() => Array.from({ length: this.skeletonRows() }, (_, i) => i));

  protected readonly isEmpty = computed(() => !this.loading() && !this.errorMessage() && this.rows().length === 0);

  protected readonly cellPadding = computed(() => DENSITY_CLASSES[this.density()]);

  /** Rows in display order, sorted when a sort is active. */
  protected readonly sortedRows = computed(() => {
    const sort = this.sort();
    const column = sort ? this.columns().find((item) => item.key === sort.key) : undefined;
    if (!sort || !column) {
      return this.rows();
    }
    const factor = sort.direction === 'asc' ? 1 : -1;
    return [...this.rows()].sort(
      (a, b) =>
        factor *
        this.cellValue(a, column).localeCompare(this.cellValue(b, column), undefined, {
          numeric: true,
          sensitivity: 'base',
        }),
    );
  });

  // ---------------------------------------------------------------- Template helpers

  /** Text (or image URL) of a cell. Nullish values are shown as an em dash. */
  protected cellValue(row: T, column: TableColumn<T>): string {
    if (column.cell) {
      return column.cell(row);
    }
    const value = (row as Record<string, unknown>)[column.key];
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    return typeof value === 'object' ? '—' : String(value);
  }

  protected imageAlt(row: T, column: TableColumn<T>): string {
    return column.imageAlt ? column.imageAlt(row) : column.header;
  }

  protected badgeClasses(row: T, column: TableColumn<T>): string {
    const tone = column.badgeTone ? column.badgeTone(row) : 'neutral';
    return `inline-flex items-center gap-1.5 rounded-ui-pill px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE_CLASSES[tone]}`;
  }

  protected alignClass(column: TableColumn<T>): string {
    return ALIGN_CLASSES[column.align ?? 'start'];
  }

  protected alignFlexClass(column: TableColumn<T>): string {
    return ALIGN_FLEX_CLASSES[column.align ?? 'start'];
  }

  protected skeletonWidth(rowIndex: number, columnIndex: number): string {
    return SKELETON_WIDTHS[(rowIndex + columnIndex) % SKELETON_WIDTHS.length];
  }

  protected trackRow(row: T, index: number): unknown {
    return this.trackBy()(row, index);
  }

  protected sortDirection(column: TableColumn<T>): 'asc' | 'desc' | null {
    const sort = this.sort();
    return sort && sort.key === column.key ? sort.direction : null;
  }

  protected ariaSort(column: TableColumn<T>): string | null {
    if (!column.sortable) {
      return null;
    }
    const direction = this.sortDirection(column);
    return direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
  }

  protected actionVariant(action: TableActionType): 'secondary' | 'danger' {
    return action === 'delete' ? 'danger' : 'secondary';
  }

  // ---------------------------------------------------------------- Event handlers

  /** Cycles the sort of a column: ascending → descending → original order. */
  protected toggleSort(column: TableColumn<T>): void {
    const direction = this.sortDirection(column);
    const next: TableSort | null =
      direction === null
        ? { key: column.key, direction: 'asc' }
        : direction === 'asc'
          ? { key: column.key, direction: 'desc' }
          : null;
    this.sort.set(next);
    this.sortChange.emit(next);
  }

  /** Emits `actionTriggered` for a row. */
  protected emitAction(action: TableActionType, row: T): void {
    this.actionTriggered.emit({ action, row });
  }
}
