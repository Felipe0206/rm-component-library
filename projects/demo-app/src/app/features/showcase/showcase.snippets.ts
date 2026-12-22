/* Code of the static examples shown in the docs. */

export const INSTALL = `# Build the library (the demo consumes dist/ui-lib)
ng build ui-lib

# Run the demo
ng serve demo-app`;

export const IMPORT = `import { ButtonComponent, CardComponent, SelectComponent, TableComponent } from 'ui-lib';

@Component({
  imports: [ButtonComponent, CardComponent, SelectComponent, TableComponent],
  // ...
})
export class ExplorerPage {}`;

export const TAILWIND = `// tailwind.config.js
module.exports = {
  presets: [require('./dist/ui-lib/tailwind-preset.cjs')],
  content: [
    './projects/demo-app/src/**/*.{html,ts}',
    './dist/ui-lib/**/*.mjs', // compiled templates of the library
  ],
};`;

export const BUTTON_VARIANTS = `<ui-button label="Primary" />
<ui-button label="Secondary" variant="secondary" />
<ui-button label="Danger" variant="danger" />
<ui-button label="Ghost" variant="ghost" />`;

export const BUTTON_SIZES = `<ui-button label="Small" size="sm" />
<ui-button label="Medium" size="md" />
<ui-button label="Large" size="lg" />`;

export const BUTTON_STATES = `<ui-button label="Disabled" disabled />
<ui-button label="Loading" loading />
<ui-button
  label="Simulate loading"
  variant="secondary"
  [loading]="isLoading()"
  (clicked)="simulateLoading()"
/>`;

export const BUTTON_ICONS = `<ui-button label="Open another portal" variant="secondary">
  <svg uiButtonIcon class="h-5 w-5" …></svg>
</ui-button>

<!-- iconOnly: the label becomes the accessible name and the tooltip -->
<ui-button label="Delete Morty Smith" variant="ghost-danger" iconOnly>
  <svg uiButtonIcon class="h-5 w-5" …></svg>
</ui-button>`;

export const BUTTON_FORM = `<form (submit)="search($event)">
  <input name="query" placeholder="Character name" />
  <ui-button label="Search" type="submit" />
  <ui-button label="Clear" type="reset" variant="secondary" />
</form>`;

export const CARD_EPISODE = `<ui-card title="Pilot" subtitle="December 2, 2013" elevation="outlined">
  <span uiCardHeaderAside class="font-mono text-xs">S01E01</span>
  <p>Rick moves in with his daughter's family…</p>
</ui-card>`;

export const CARD_STAT = `<ui-card title="Characters" subtitle="Total in the API" elevation="flat">
  <p class="text-5xl font-black">826</p>
</ui-card>`;

export const CARD_CONFIRM = `<ui-card title="Delete record?" subtitle="This action needs confirmation">
  <p>Morty Smith will be removed from the list.</p>
  <div uiCardFooter class="flex gap-2">
    <ui-button label="Cancel" variant="secondary" size="sm" />
    <ui-button label="Delete" variant="danger" size="sm" />
  </div>
</ui-card>`;

export const SELECT_FILTER = `<ui-select
  label="Resource"
  [options]="resources"
  [(value)]="resource"
  (selectionChange)="onResourceChange()"
/>

<!-- onResourceChange() resets status to null -->
<ui-select
  label="Status"
  placeholder="All statuses"
  [options]="statuses"
  [(value)]="status"
  clearable
/>`;

export const SELECT_STATES = `<ui-select label="Loading" [options]="statuses" loading />
<ui-select label="Disabled" [options]="statuses" disabled />
<ui-select label="With error" [options]="statuses" error="Could not load the options." />
<ui-select label="With hint" [options]="statuses" hint="Only characters have a status." />`;

export const SELECT_MULTIPLE = `<ui-select
  label="Build your team"
  placeholder="Pick up to 5 characters"
  [options]="characters"
  [(values)]="team"
  [maxSelections]="5"
  multiple
  searchable
  clearable
/>`;

export const SELECT_REMOTE = `<ui-select
  label="Search the multiverse"
  [options]="results()"
  [loading]="searching()"
  [(value)]="character"
  (searchChange)="search($event)"
  searchable
  remoteSearch
/>`;

export const SELECT_SIZES = `<ui-select label="Small" size="sm" [options]="statuses" />
<ui-button label="Go" size="sm" />`;

export const TABLE_COLUMNS = `protected readonly columns: TableColumn<Character>[] = [
  { key: 'image', header: 'Avatar', type: 'image', width: '5rem', imageAlt: (row) => row.name },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'status',
    header: 'Status',
    type: 'badge',
    badgeTone: (row) => (row.status === 'Alive' ? 'success' : row.status === 'Dead' ? 'danger' : 'neutral'),
  },
  { key: 'origin', header: 'Origin', cell: (row) => row.origin.name },
];

protected onAction({ action, row }: TableAction<Character>): void {
  if (action === 'view') this.selected.set(row);
  if (action === 'delete') this.confirmDelete(row);
}`;

export const TABLE_EMPTY = `<ui-table [columns]="columns" [rows]="[]">
  <div uiTableEmpty class="text-center">
    <p class="font-bold">This dimension is empty</p>
    <p>Try another filter or open a new portal.</p>
  </div>
</ui-table>`;
