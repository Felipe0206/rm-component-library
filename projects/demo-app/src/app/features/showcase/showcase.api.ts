import { ApiRow } from './docs/doc.models';

/* API reference of every ui-lib component. Mirrors the JSDoc of the library source. */

export const BUTTON_API: readonly ApiRow[] = [
  { name: 'label', kind: 'input', type: 'string', required: true, description: 'Visible text. With iconOnly it becomes the accessible name and the tooltip.' },
  { name: 'variant', kind: 'input', type: "'primary' | 'secondary' | 'danger' | 'ghost' | 'ghost-danger'", default: "'primary'", description: 'Visual style.' },
  { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size. Same heights as ui-select sizes.' },
  { name: 'type', kind: 'input', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'Native type. Use submit inside a form to send it with a click or with Enter.' },
  { name: 'disabled', kind: 'input', type: 'boolean', default: 'false', description: 'Blocks interaction. Accepts the bare attribute.' },
  { name: 'loading', kind: 'input', type: 'boolean', default: 'false', description: 'Shows an inline spinner and blocks the click while true.' },
  { name: 'iconOnly', kind: 'input', type: 'boolean', default: 'false', description: 'Shows only the projected icon, in a square button.' },
  { name: 'clicked', kind: 'output', type: 'void', description: 'Emitted on click, only when the button is neither disabled nor loading.' },
  { name: '[uiButtonIcon]', kind: 'slot', type: 'element', description: 'Icon shown before the label (or alone with iconOnly).' },
];

export const CARD_API: readonly ApiRow[] = [
  { name: 'title', kind: 'input', type: 'string', required: true, description: 'Title of the header.' },
  { name: 'subtitle', kind: 'input', type: 'string | null', default: 'null', description: 'Optional text below the title. Not rendered when null.' },
  { name: 'elevation', kind: 'input', type: "'flat' | 'raised' | 'outlined'", default: "'raised'", description: 'Visual style of the container.' },
  { name: 'divided', kind: 'input', type: 'boolean', default: 'true', description: 'Thin lines between header, body and footer.' },
  { name: 'headerClicked', kind: 'output', type: 'void', description: 'Emitted when the header is clicked or activated with the keyboard.' },
  { name: '(default)', kind: 'slot', type: 'content', description: 'Body of the card.' },
  { name: '[uiCardMedia]', kind: 'slot', type: 'element', description: 'Image or banner above the header.' },
  { name: '[uiCardHeaderAside]', kind: 'slot', type: 'element', description: 'Badge or action aligned to the right of the title.' },
  { name: '[uiCardFooter]', kind: 'slot', type: 'element', description: 'Actions at the bottom. Empty slots are not rendered.' },
];

export const SELECT_API: readonly ApiRow[] = [
  { name: 'label', kind: 'input', type: 'string', required: true, description: 'Visible label above the select.' },
  { name: 'options', kind: 'input', type: 'SelectOption[]', default: '[]', description: 'Options to render, in order.' },
  { name: 'placeholder', kind: 'input', type: 'string', default: "'—'", description: 'Text shown when nothing is selected.' },
  { name: 'loading', kind: 'input', type: 'boolean', default: 'false', description: 'Shows a spinner. Closed: blocks the control. Open: shows loadingText in the list.' },
  { name: 'disabled', kind: 'input', type: 'boolean', default: 'false', description: 'Blocks interaction.' },
  { name: 'error', kind: 'input', type: 'string | null', default: 'null', description: 'Error message below the select. Sets aria-invalid.' },
  { name: 'hint', kind: 'input', type: 'string | null', default: 'null', description: 'Helper text below the select.' },
  { name: 'required', kind: 'input', type: 'boolean', default: 'false', description: 'Adds an asterisk and aria-required.' },
  { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height, aligned with ui-button sizes.' },
  { name: 'appearance', kind: 'input', type: "'outline' | 'filled'", default: "'outline'", description: 'Visual style of the box.' },
  { name: 'searchable', kind: 'input', type: 'boolean', default: 'false', description: 'Adds a search box (accent and case insensitive).' },
  { name: 'remoteSearch', kind: 'input', type: 'boolean', default: 'false', description: 'Turns off local filtering: the parent answers searchChange with new options.' },
  { name: 'multiple', kind: 'input', type: 'boolean', default: 'false', description: 'Multiple selection, bound through [(values)].' },
  { name: 'maxSelections', kind: 'input', type: 'number | null', default: 'null', description: 'Limit of selected options in multiple mode.' },
  { name: 'maxVisibleChips', kind: 'input', type: 'number', default: '2', description: 'Chips shown before collapsing the rest into "+N".' },
  { name: 'clearable', kind: 'input', type: 'boolean', default: 'false', description: 'Shows a button to clear the selection.' },
  { name: 'searchPlaceholder', kind: 'input', type: 'string', default: "'Search…'", description: 'Placeholder of the search box.' },
  { name: 'noResultsText', kind: 'input', type: 'string', default: "'No results'", description: 'Text when no option matches.' },
  { name: 'loadingText', kind: 'input', type: 'string', default: "'Loading…'", description: 'Text in the open list while loading.' },
  { name: 'selectAllLabel', kind: 'input', type: 'string', default: "'Select all'", description: 'Label of the "select all" row in multiple mode.' },
  { name: 'clearLabel', kind: 'input', type: 'string', default: "'Clear selection'", description: 'Accessible label of the clear buttons.' },
  { name: 'value', kind: 'model', type: 'string | null', default: 'null', description: 'Selected value in single mode. Two-way binding: [(value)].' },
  { name: 'values', kind: 'model', type: 'string[]', default: '[]', description: 'Selected values in multiple mode. Two-way binding: [(values)].' },
  { name: 'selectionChange', kind: 'output', type: 'SelectOption', description: 'Single mode: emits the full option the user selected.' },
  { name: 'selectionsChange', kind: 'output', type: 'SelectOption[]', description: 'Multiple mode: emits every selected option on each change.' },
  { name: 'searchChange', kind: 'output', type: 'string', description: 'Text typed in the search box. Use it with remoteSearch.' },
];

export const TABLE_API: readonly ApiRow[] = [
  { name: 'columns', kind: 'input', type: 'TableColumn<T>[]', default: '[]', description: 'Column definitions, in display order.' },
  { name: 'rows', kind: 'input', type: 'T[]', default: '[]', description: 'Data to render. The table never inspects its domain.' },
  { name: 'loading', kind: 'input', type: 'boolean', default: 'false', description: 'Shows skeleton rows instead of the data.' },
  { name: 'emptyMessage', kind: 'input', type: 'string', default: "'No results'", description: 'Message when rows is empty.' },
  { name: 'errorMessage', kind: 'input', type: 'string | null', default: 'null', description: 'Network error. When set, the table shows the error state.' },
  { name: 'showRetry', kind: 'input', type: 'boolean', default: 'true', description: 'Retry button in the error state.' },
  { name: 'retryLabel', kind: 'input', type: 'string', default: "'Retry'", description: 'Text of the retry button.' },
  { name: 'actions', kind: 'input', type: 'TableActionType[]', default: "['view', 'delete']", description: 'Actions on every row. An empty array hides the column.' },
  { name: 'actionLabels', kind: 'input', type: 'Partial<Record<TableActionType, string>>', default: '{}', description: 'Custom labels for the action buttons.' },
  { name: 'actionsHeader', kind: 'input', type: 'string', default: "'Actions'", description: 'Header of the actions column.' },
  { name: 'skeletonRows', kind: 'input', type: 'number', default: '5', description: 'Skeleton rows shown while loading.' },
  { name: 'density', kind: 'input', type: "'comfortable' | 'compact'", default: "'comfortable'", description: 'Vertical spacing of the rows.' },
  { name: 'maxHeight', kind: 'input', type: 'string | null', default: 'null', description: 'Scrollable body with a fixed header, e.g. "20rem".' },
  { name: 'caption', kind: 'input', type: 'string | null', default: 'null', description: 'Accessible description (visually hidden).' },
  { name: 'trackBy', kind: 'input', type: '(row: T, index: number) => unknown', default: 'row.id ?? index', description: 'Stable identity of each row for DOM reuse.' },
  { name: 'actionTriggered', kind: 'output', type: 'TableAction<T>', description: "Emits { action: 'view' | 'delete', row } when an action button is clicked." },
  { name: 'retry', kind: 'output', type: 'void', description: 'Emitted by the retry button of the error state.' },
  { name: 'sortChange', kind: 'output', type: 'TableSort | null', description: 'New sort after a header click. null means original order.' },
  { name: '[uiTableEmpty]', kind: 'slot', type: 'element', description: 'Custom empty state. Replaces emptyMessage.' },
  { name: '[uiTableFooter]', kind: 'slot', type: 'element', description: 'Content below the table, e.g. pagination.' },
];

export const BUTTON_TYPES = `export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'ghost-danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';`;

export const CARD_TYPES = `export type CardElevation = 'flat' | 'raised' | 'outlined';`;

export const SELECT_TYPES = `export interface SelectOption {
  label: string;          // text shown to the user
  value: string;          // value stored in the model
  disabled?: boolean;     // shown but not selectable
  description?: string;   // secondary text (custom dropdown)
  group?: string;         // options with the same group are listed together
}

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectAppearance = 'outline' | 'filled';`;

export const TABLE_TYPES = `export interface TableColumn<T> {
  key: string;                            // property of the row, also the column id
  header: string;                         // header text
  cell?: (row: T) => string;              // custom accessor for nested values
  type?: 'text' | 'badge' | 'image';      // how the cell is rendered
  badgeTone?: (row: T) => TableBadgeTone; // 'success' | 'danger' | 'warning' | 'info' | 'neutral'
  imageAlt?: (row: T) => string;
  align?: 'start' | 'center' | 'end';
  width?: string;                         // e.g. '4rem' or '20%'
  sortable?: boolean;
}

export type TableActionType = 'view' | 'delete';

export interface TableAction<T> {
  action: TableActionType;
  row: T;
}

export interface TableSort {
  key: string;
  direction: 'asc' | 'desc';
}`;

/** Design tokens of the theme (CSS variables). Colors hold RGB channels. */
export const THEME_TOKENS = `:root {
  /* Colors: RGB channels, so Tailwind can apply opacity (bg-ui-primary/10) */
  --ui-color-primary: 37 122 35;
  --ui-color-on-primary: 255 255 255;
  --ui-color-danger: 205 32 32;
  --ui-color-background: 251 231 161;
  --ui-color-surface: 255 255 255;
  --ui-color-foreground: 17 17 17;
  --ui-color-muted: 84 78 62;
  --ui-color-border: 17 17 17;

  /* Shape and motion: each theme decides if buttons lift, sink or stay still */
  --ui-radius: 0.875rem;
  --ui-border-width: 2px;
  --ui-shadow: 3px 3px 0 rgb(17 17 17);
  --ui-shadow-hover: 5px 5px 0 rgb(17 17 17);
  --ui-shadow-active: 0 0 0 rgb(17 17 17);
  --ui-hover-shift: 2px;
  --ui-press-shift: 3px;
}`;
