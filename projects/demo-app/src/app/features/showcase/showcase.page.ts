import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  ButtonComponent,
  ButtonSize,
  ButtonVariant,
  CardComponent,
  CardElevation,
  SelectAppearance,
  SelectComponent,
  SelectOption,
  SelectSize,
  TableAction,
  TableColumn,
  TableComponent,
  TableDensity,
  TableSort,
} from 'ui-lib';
import { ApiTableComponent } from './docs/api-table.component';
import { CodeBlockComponent } from './docs/code-block.component';
import { DocExampleComponent } from './docs/doc-example.component';
import { LogEntry } from './docs/doc.models';
import { EventLogComponent } from './docs/event-log.component';
import { tag } from './docs/highlight';
import { SegmentedComponent } from './docs/segmented.component';
import { SwitchComponent } from './docs/switch.component';
import {
  BUTTON_API,
  BUTTON_TYPES,
  CARD_API,
  CARD_TYPES,
  SELECT_API,
  SELECT_TYPES,
  TABLE_API,
  TABLE_TYPES,
  THEME_TOKENS,
} from './showcase.api';
import * as SNIPPETS from './showcase.snippets';

/** States the table playground can show. */
type TableState = 'data' | 'loading' | 'empty' | 'error';

/** Row shape used by the table docs. */
interface DocCharacter {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  image: string;
  origin: { name: string };
}

const docCharacter = (
  id: number,
  name: string,
  status: DocCharacter['status'],
  species: string,
  origin: string,
): DocCharacter => ({
  id,
  name,
  status,
  species,
  image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
  origin: { name: origin },
});

const TABLE_ROWS: DocCharacter[] = [
  docCharacter(1, 'Rick Sanchez', 'Alive', 'Human', 'Earth (C-137)'),
  docCharacter(2, 'Morty Smith', 'Alive', 'Human', 'unknown'),
  docCharacter(3, 'Summer Smith', 'Alive', 'Human', 'Earth (Replacement Dimension)'),
  docCharacter(8, 'Adjudicator Rick', 'Dead', 'Human', 'unknown'),
  docCharacter(15, 'Alien Rick', 'unknown', 'Alien', 'unknown'),
  docCharacter(47, 'Birdperson', 'Dead', 'Alien', 'Bird World'),
];

/** [name, species, origin, disabled?] */
const CHARACTERS: [string, string, string, boolean?][] = [
  ['Rick Sanchez', 'Human', 'Earth (C-137)'],
  ['Morty Smith', 'Human', 'Earth (C-137)'],
  ['Summer Smith', 'Human', 'Earth (Replacement Dimension)'],
  ['Beth Smith', 'Human', 'Earth (Replacement Dimension)'],
  ['Jerry Smith', 'Human', 'Earth (Replacement Dimension)'],
  ['Evil Morty', 'Human', 'unknown', true],
  ['Birdperson', 'Alien', 'Bird World'],
  ['Squanchy', 'Alien', 'Planet Squanch'],
  ['Krombopulos Michael', 'Alien', 'unknown'],
  ['Unity', 'Alien', 'unknown'],
  ['Mr. Poopybutthole', 'Poopybutthole', 'unknown'],
  ['Mr. Meeseeks', 'Humanoid', 'Mr. Meeseeks Box'],
  ['Abradolf Lincler', 'Human', 'Earth (Replacement Dimension)'],
  ['Scary Terry', 'Mythological Creature', 'Nightmares'],
  ['Noob-Noob', 'Alien', 'unknown'],
];

/** Parts every component section has, in page order. */
const PARTS = [
  { key: 'playground', label: 'Playground' },
  { key: 'examples', label: 'Examples' },
  { key: 'api', label: 'API' },
  { key: 'a11y', label: 'Accessibility' },
];

/** Sub-links of a component section. */
const partsOf = (id: string) => PARTS.map((part) => ({ id: `${id}-${part.key}`, label: part.label }));

/** Sections of the side navigation. */
const NAV = [
  { id: 'getting-started', label: 'Getting started', tag: null, subs: [] },
  { id: 'theming', label: 'Theming', tag: null, subs: [] },
  { id: 'button', label: 'Button', tag: 'ui-button', subs: partsOf('button') },
  { id: 'card', label: 'Card', tag: 'ui-card', subs: partsOf('card') },
  { id: 'select', label: 'Select', tag: 'ui-select', subs: partsOf('select') },
  { id: 'table', label: 'Table', tag: 'ui-table', subs: partsOf('table') },
];

/** Small event log for a playground: newest first, last 4 kept. */
class EventLog {
  readonly entries = signal<LogEntry[]>([]);
  private seq = 0;

  push(name: string, payload = ''): void {
    this.entries.update((entries) => [{ id: ++this.seq, name, payload }, ...entries].slice(0, 4));
  }
}

/**
 * Documentation of ui-lib: getting started, theming and, for every component,
 * a playground with live code, examples, the API reference and accessibility notes.
 */
@Component({
  imports: [
    NgTemplateOutlet,
    ButtonComponent,
    CardComponent,
    SelectComponent,
    TableComponent,
    ApiTableComponent,
    CodeBlockComponent,
    DocExampleComponent,
    EventLogComponent,
    SegmentedComponent,
    SwitchComponent,
  ],
  selector: 'app-showcase-page',
  templateUrl: './showcase.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcasePage {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly nav = NAV;
  protected readonly activeSection = signal<string>(NAV[0].id);
  protected readonly activeSub = signal<string | null>(null);
  protected readonly activeItem = computed(() => NAV.find((item) => item.id === this.activeSection()) ?? NAV[0]);

  protected readonly snippets = SNIPPETS;
  protected readonly api = { button: BUTTON_API, card: CARD_API, select: SELECT_API, table: TABLE_API };
  protected readonly types = { button: BUTTON_TYPES, card: CARD_TYPES, select: SELECT_TYPES, table: TABLE_TYPES };
  protected readonly themeTokens = THEME_TOKENS;

  protected readonly facts = [
    'Standalone + OnPush',
    'input() · output() · model()',
    'Strict TypeScript, no any',
    'Themeable with CSS variables',
    'No UI dependencies',
  ];

  protected readonly steps = [
    {
      title: 'Build and run',
      text: 'npm start builds the library first: the demo reads it from dist/ui-lib, exactly like an app that installs it from npm.',
      language: 'bash' as const,
      code: SNIPPETS.INSTALL,
    },
    {
      title: 'Import what you use',
      text: 'Components are standalone: import them in the component that renders them, always from the public API.',
      language: 'ts' as const,
      code: SNIPPETS.IMPORT,
    },
    {
      title: 'Add the Tailwind preset',
      text: 'The preset maps the theme tokens to utilities such as bg-ui-primary or shadow-ui. The library folder goes in content so its classes are generated.',
      language: 'ts' as const,
      code: SNIPPETS.TAILWIND,
    },
  ];
  protected readonly imports = {
    button: "import { ButtonComponent } from 'ui-lib';",
    card: "import { CardComponent } from 'ui-lib';",
    select: "import { SelectComponent, SelectOption } from 'ui-lib';",
    table: "import { TableAction, TableColumn, TableComponent } from 'ui-lib';",
  };

  /** Theme colors shown as swatches. */
  protected readonly swatches = [
    { token: 'primary', className: 'bg-ui-primary' },
    { token: 'on-primary', className: 'bg-ui-on-primary' },
    { token: 'danger', className: 'bg-ui-danger' },
    { token: 'background', className: 'bg-ui-background' },
    { token: 'surface', className: 'bg-ui-surface' },
    { token: 'foreground', className: 'bg-ui-foreground' },
    { token: 'muted', className: 'bg-ui-muted' },
    { token: 'border', className: 'bg-ui-border' },
  ];

  /** Keyboard support of the custom select dropdown. */
  protected readonly selectKeys = [
    { keys: ['↑', '↓'], action: 'Move through the options, skipping disabled ones and wrapping around' },
    { keys: ['Home', 'End'], action: 'First or last option' },
    { keys: ['Enter'], action: 'Select the highlighted option (toggle in multiple mode)' },
    { keys: ['Esc'], action: 'Close and return the focus to the box' },
    { keys: ['Tab'], action: 'Close and move to the next control' },
    { keys: ['Backspace'], action: 'Multiple mode, empty search: remove the last chip' },
  ];

  // ---------------------------------------------------------------- Button
  protected readonly buttonVariants: readonly ButtonVariant[] = ['primary', 'secondary', 'danger', 'ghost', 'ghost-danger'];
  protected readonly sizes: readonly ButtonSize[] = ['sm', 'md', 'lg'];

  protected readonly bLabel = signal('Open portal');
  protected readonly bVariant = signal<ButtonVariant>('primary');
  protected readonly bSize = signal<ButtonSize>('md');
  protected readonly bDisabled = signal(false);
  protected readonly bLoading = signal(false);
  protected readonly bIcon = signal(true);
  protected readonly bIconOnly = signal(false);
  protected readonly buttonLog = new EventLog();

  protected readonly buttonCode = computed(() => {
    const attributes = [`label="${this.bLabel() || 'Button'}"`];
    if (this.bVariant() !== 'primary') attributes.push(`variant="${this.bVariant()}"`);
    if (this.bSize() !== 'md') attributes.push(`size="${this.bSize()}"`);
    if (this.bDisabled()) attributes.push('disabled');
    if (this.bLoading()) attributes.push('loading');
    if (this.bIconOnly()) attributes.push('iconOnly');
    attributes.push('(clicked)="openPortal()"');
    const icon = this.bIcon() || this.bIconOnly() ? '<svg uiButtonIcon …></svg>' : undefined;
    return tag('ui-button', attributes, icon);
  });

  protected readonly isLoading = signal(false);
  protected readonly submitted = signal<string | null>(null);

  /** Form example: a submit button sends the form with a click or with Enter. */
  protected onSearchSubmit(event: Event, query: string): void {
    event.preventDefault();
    this.submitted.set(query.trim() || '(empty)');
  }

  protected simulateLoading(): void {
    this.isLoading.set(true);
    setTimeout(() => this.isLoading.set(false), 2000);
  }

  // ---------------------------------------------------------------- Card
  protected readonly elevations: readonly CardElevation[] = ['raised', 'outlined', 'flat'];

  protected readonly cTitle = signal('Rick Sanchez');
  protected readonly cSubtitle = signal(true);
  protected readonly cElevation = signal<CardElevation>('raised');
  protected readonly cDivided = signal(true);
  protected readonly cMedia = signal(true);
  protected readonly cAside = signal(true);
  protected readonly cFooter = signal(true);
  protected readonly cardLog = new EventLog();

  protected readonly cardCode = computed(() => {
    const attributes = [`title="${this.cTitle() || 'Card'}"`];
    if (this.cSubtitle()) attributes.push('subtitle="Human · Male"');
    if (this.cElevation() !== 'raised') attributes.push(`elevation="${this.cElevation()}"`);
    if (!this.cDivided()) attributes.push('[divided]="false"');
    attributes.push('(headerClicked)="toggle()"');
    const children = [
      this.cMedia() ? '<img uiCardMedia src="…/avatar/1.jpeg" alt="Rick Sanchez" />' : null,
      this.cAside() ? '<span uiCardHeaderAside>Alive</span>' : null,
      '<p>Projected body content…</p>',
      this.cFooter() ? '<div uiCardFooter>\n  <ui-button label="Open file" size="sm" />\n</div>' : null,
    ].filter((line): line is string => line !== null);
    return tag('ui-card', attributes, children.join('\n'));
  });

  // ---------------------------------------------------------------- Select
  protected readonly appearances: readonly SelectAppearance[] = ['outline', 'filled'];
  protected readonly selectSizes: readonly SelectSize[] = ['sm', 'md', 'lg'];

  protected readonly resourceOptions: SelectOption[] = [
    { label: 'Characters', value: 'character' },
    { label: 'Episodes', value: 'episode' },
    { label: 'Locations', value: 'location' },
  ];

  protected readonly statusOptions: SelectOption[] = [
    { label: 'Alive', value: 'alive' },
    { label: 'Dead', value: 'dead' },
    { label: 'Unknown', value: 'unknown' },
  ];

  /** Characters grouped by species, with origin as description and one disabled option. */
  protected readonly characterOptions: SelectOption[] = CHARACTERS.map(([name, species, origin, disabled]) => ({
    label: name,
    value: name.toLowerCase().replace(/[^a-z]+/g, '-'),
    description: origin,
    group: species,
    disabled,
  }));

  protected readonly sMultiple = signal(false);
  protected readonly sSearchable = signal(true);
  protected readonly sClearable = signal(true);
  protected readonly sLoading = signal(false);
  protected readonly sDisabled = signal(false);
  protected readonly sError = signal(false);
  protected readonly sRequired = signal(false);
  protected readonly sAppearance = signal<SelectAppearance>('outline');
  protected readonly sSize = signal<SelectSize>('md');
  protected readonly sValue = signal<string | null>('rick-sanchez');
  protected readonly sValues = signal<string[]>(['rick-sanchez', 'morty-smith']);
  protected readonly selectLog = new EventLog();

  protected readonly selectCode = computed(() => {
    const attributes = ['label="Character"', 'placeholder="Pick a character"', '[options]="characters"'];
    attributes.push(this.sMultiple() ? '[(values)]="team"' : '[(value)]="character"');
    if (this.sSize() !== 'md') attributes.push(`size="${this.sSize()}"`);
    if (this.sAppearance() !== 'outline') attributes.push(`appearance="${this.sAppearance()}"`);
    if (this.sError()) attributes.push('error="Could not reach the Citadel."');
    if (this.sMultiple()) attributes.push('multiple');
    if (this.sSearchable()) attributes.push('searchable');
    if (this.sClearable()) attributes.push('clearable');
    if (this.sRequired()) attributes.push('required');
    if (this.sLoading()) attributes.push('loading');
    if (this.sDisabled()) attributes.push('disabled');
    attributes.push(this.sMultiple() ? '(selectionsChange)="onTeam($event)"' : '(selectionChange)="onPick($event)"');
    return tag('ui-select', attributes);
  });

  protected readonly selectState = computed(() =>
    this.sMultiple() ? `values = ${JSON.stringify(this.sValues())}` : `value = ${JSON.stringify(this.sValue())}`,
  );

  protected readonly character = signal<string | null>(null);
  protected readonly team = signal<string[]>(['rick-sanchez', 'morty-smith']);
  protected readonly resource = signal<string | null>('character');
  protected readonly status = signal<string | null>(null);

  protected readonly remoteOptions = signal<SelectOption[]>([]);
  protected readonly remoteLoading = signal(false);
  protected readonly remoteValue = signal<string | null>(null);
  private remoteTimer: ReturnType<typeof setTimeout> | undefined;

  /** Simulates a server-side search with a 600 ms delay. */
  protected onRemoteSearch(query: string): void {
    clearTimeout(this.remoteTimer);
    if (!query.trim()) {
      this.remoteOptions.set([]);
      this.remoteLoading.set(false);
      return;
    }
    this.remoteLoading.set(true);
    this.remoteTimer = setTimeout(() => {
      const term = query.toLowerCase();
      this.remoteOptions.set(
        this.characterOptions
          .filter((option) => option.label.toLowerCase().includes(term))
          .map(({ label, value, description }) => ({ label, value, description })),
      );
      this.remoteLoading.set(false);
    }, 600);
  }

  protected onPick(option: SelectOption): void {
    this.selectLog.push('selectionChange', `{ label: '${option.label}', value: '${option.value}' }`);
  }

  protected onTeam(options: SelectOption[]): void {
    this.selectLog.push('selectionsChange', `[${options.map((option) => option.label).join(', ')}]`);
  }

  protected onSearch(query: string): void {
    this.selectLog.push('searchChange', `'${query}'`);
  }

  protected onResourceChange(): void {
    this.status.set(null);
  }

  // ---------------------------------------------------------------- Table
  protected readonly tableStates: readonly TableState[] = ['data', 'loading', 'empty', 'error'];
  protected readonly densities: readonly TableDensity[] = ['comfortable', 'compact'];

  protected readonly tState = signal<TableState>('data');
  protected readonly tDensity = signal<TableDensity>('comfortable');
  protected readonly tView = signal(true);
  protected readonly tDelete = signal(true);
  protected readonly tSortable = signal(true);
  protected readonly tScroll = signal(false);
  protected readonly tRows = signal<DocCharacter[]>(TABLE_ROWS);
  protected readonly tableLog = new EventLog();

  protected readonly tableColumns = computed<TableColumn<DocCharacter>[]>(() => [
    { key: 'image', header: 'Avatar', type: 'image', width: '5rem', imageAlt: (row) => row.name },
    { key: 'name', header: 'Name', sortable: this.tSortable() },
    {
      key: 'status',
      header: 'Status',
      type: 'badge',
      sortable: this.tSortable(),
      badgeTone: (row) => (row.status === 'Alive' ? 'success' : row.status === 'Dead' ? 'danger' : 'neutral'),
    },
    { key: 'species', header: 'Species', sortable: this.tSortable() },
    { key: 'origin', header: 'Origin', cell: (row) => row.origin.name },
  ]);

  protected readonly tableActions = computed(() => [
    ...(this.tView() ? (['view'] as const) : []),
    ...(this.tDelete() ? (['delete'] as const) : []),
  ]);

  protected readonly tableError = computed(() =>
    this.tState() === 'error' ? 'The portal gun misfired: could not reach the Rick and Morty API.' : null,
  );

  protected readonly tableCode = computed(() => {
    const attributes = [
      '[columns]="columns"',
      `[rows]="${this.tState() === 'empty' ? '[]' : 'characters()'}"`,
      `[loading]="${this.tState() === 'loading'}"`,
      `[errorMessage]="${this.tState() === 'error' ? 'error()' : 'null'}"`,
      'emptyMessage="No characters in this dimension."',
    ];
    const actions = this.tableActions();
    if (actions.length !== 2) attributes.push(`[actions]="[${actions.map((action) => `'${action}'`).join(', ')}]"`);
    if (this.tDensity() !== 'comfortable') attributes.push(`density="${this.tDensity()}"`);
    if (this.tScroll()) attributes.push('maxHeight="16rem"');
    attributes.push('(actionTriggered)="onAction($event)"', '(retry)="reload()"');
    return tag('ui-table', attributes);
  });

  protected onTableAction(event: TableAction<DocCharacter>): void {
    this.tableLog.push('actionTriggered', `{ action: '${event.action}', row: ${event.row.name} }`);
    if (event.action === 'delete') {
      this.tRows.update((rows) => rows.filter((row) => row.id !== event.row.id));
    }
  }

  protected onTableSort(sort: TableSort | null): void {
    this.tableLog.push('sortChange', sort ? `{ key: '${sort.key}', direction: '${sort.direction}' }` : 'null');
  }

  protected onTableRetry(): void {
    this.tableLog.push('retry');
    this.tState.set('loading');
    setTimeout(() => this.tState.set('data'), 1200);
  }

  protected restoreRows(): void {
    this.tRows.set(TABLE_ROWS);
  }

  protected readonly emptyRows: DocCharacter[] = [];

  // ---------------------------------------------------------------- Navigation
  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => clearTimeout(this.remoteTimer));

    // Scroll spy: the last heading above the upper third of the viewport marks the current section and part.
    afterNextRender(() => {
      const headings = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-doc], [data-sub]'));
      let frame = 0;
      const update = () => {
        frame = 0;
        const line = window.innerHeight * 0.3;
        let section = NAV[0].id;
        let sub: string | null = null;
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top > line) {
            break;
          }
          if (heading.hasAttribute('data-doc')) {
            section = heading.id;
            sub = null;
          } else {
            sub = heading.id;
          }
        }
        const changed = section !== this.activeSection() || sub !== this.activeSub();
        this.activeSection.set(section);
        this.activeSub.set(sub);
        if (changed) {
          setTimeout(() => this.revealActiveChips());
        }
      };
      const onScroll = () => {
        if (!frame) {
          frame = requestAnimationFrame(update);
        }
      };
      update();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        cancelAnimationFrame(frame);
      });
    });
  }

  /** Phone navigation: scrolls each chip strip so its active chip is visible. */
  private revealActiveChips(): void {
    this.host.nativeElement.querySelectorAll<HTMLElement>('[data-strip]').forEach((strip) => {
      const chip = strip.querySelector<HTMLElement>('a[aria-current="true"]');
      if (!chip) {
        return;
      }
      const left = chip.offsetLeft - strip.offsetLeft;
      if (left < strip.scrollLeft || left + chip.offsetWidth > strip.scrollLeft + strip.clientWidth) {
        strip.scrollTo({ left: Math.max(0, left - 16), behavior: 'smooth' });
      }
    });
  }

  /** Scrolls to a section without changing the route (the app uses a base href). */
  protected goTo(event: Event, id: string): void {
    event.preventDefault();
    const target = this.host.nativeElement.querySelector<HTMLElement>(`#${id}`);
    if (!target) {
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }
}
