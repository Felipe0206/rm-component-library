import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';

/** Option rendered by `ui-select`. */
export interface SelectOption {
  /** Text shown to the user. */
  label: string;
  /** Value stored in the model when the option is selected. */
  value: string;
  /** When `true`, the option is shown but cannot be selected. */
  disabled?: boolean;
  /** Secondary text shown below the label (custom dropdown only). */
  description?: string;
  /** Options sharing the same group are listed together under this title. */
  group?: string;
}

/** Size of the select. */
export type SelectSize = 'sm' | 'md' | 'lg';

/** Visual style of the select box. */
export type SelectAppearance = 'outline' | 'filled';

/** Options of one group, with their position in the navigable list. */
interface OptionGroupView {
  name: string | null;
  headerId: string;
  items: { option: SelectOption; index: number }[];
}

const SIZE_CLASSES: Record<SelectSize, string> = {
  sm: 'h-8 pl-2.5 text-sm',
  md: 'h-10 pl-3 text-base',
  lg: 'h-12 pl-4 text-lg',
};

const APPEARANCE_CLASSES: Record<SelectAppearance, string> = {
  outline: 'border-ui-border bg-ui-surface hover:border-ui-primary/60',
  filled: 'border-transparent bg-ui-foreground/10 hover:bg-ui-foreground/15',
};

const BASE_CLASSES =
  'w-full appearance-none rounded-ui border-ui text-ui-foreground transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-2';

/** Lowercases and removes accents so "episodio" matches "Episódio". */
const normalize = (text: string): string =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

let nextId = 0;

/**
 * Select supporting single and multiple selection, search, groups,
 * disabled options, descriptions and remote search.
 *
 * Rendering modes:
 * - default: native `<select>` (best accessibility and mobile support).
 * - `searchable` and/or `multiple`: custom dropdown.
 *
 * Single selection uses `[(value)]` + `selectionChange`.
 * Multiple selection uses `[(values)]` + `selectionsChange`.
 *
 * @example
 * <ui-select label="Resource" [options]="resources" [(value)]="resource" />
 *
 * <ui-select
 *   label="Characters"
 *   [options]="characters"
 *   [(values)]="selected"
 *   [maxSelections]="5"
 *   multiple
 *   searchable
 *   clearable
 * />
 */
@Component({
  selector: 'ui-select',
  templateUrl: './select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class SelectComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  /** Options selected at some point, kept so their labels survive a remote search. */
  private readonly knownOptions = new Map<string, SelectOption>();

  // ---------------------------------------------------------------- Inputs

  /** Options to render, in order. */
  readonly options = input<SelectOption[]>([]);

  /** Visible label above the select. */
  readonly label = input.required<string>();

  /** Text shown when nothing is selected. */
  readonly placeholder = input<string>('—');

  /** Helper text shown below the select. */
  readonly hint = input<string | null>(null);

  /** Marks the field as required (asterisk + `aria-required`). */
  readonly required = input(false, { transform: booleanAttribute });

  /** Select size. Defaults to `'md'`, aligned with `ui-button` sizes. */
  readonly size = input<SelectSize>('md');

  /** Visual style of the box. Defaults to `'outline'`. */
  readonly appearance = input<SelectAppearance>('outline');

  /**
   * Shows a spinner. When the dropdown is closed it also blocks interaction;
   * when it is open (e.g. during a remote search) it shows `loadingText` in the list.
   */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Blocks interaction. Accepts the bare attribute: `<ui-select disabled />`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Error message shown below the select. No error is shown when `null`. */
  readonly error = input<string | null>(null);

  /** Adds a search box to the dropdown. */
  readonly searchable = input(false, { transform: booleanAttribute });

  /**
   * Disables local filtering: the parent listens to `searchChange` and
   * updates `options` (e.g. with results from an API).
   */
  readonly remoteSearch = input(false, { transform: booleanAttribute });

  /** Enables multiple selection, bound through `[(values)]`. */
  readonly multiple = input(false, { transform: booleanAttribute });

  /** Maximum number of selected options in multiple mode. `null` means no limit. */
  readonly maxSelections = input<number | null, unknown>(null, {
    transform: (value: unknown) => (value === null || value === undefined ? null : numberAttribute(value)),
  });

  /** Number of chips shown in the box before collapsing the rest into "+N". */
  readonly maxVisibleChips = input(2, { transform: numberAttribute });

  /** Shows a button to clear the current selection. */
  readonly clearable = input(false, { transform: booleanAttribute });

  /** Placeholder of the search box. */
  readonly searchPlaceholder = input<string>('Search…');

  /** Text shown when there are no options to display. */
  readonly noResultsText = input<string>('No results');

  /** Text shown in the list while `loading` is `true` and the dropdown is open. */
  readonly loadingText = input<string>('Loading…');

  /** Label of the "select all" row in multiple mode. */
  readonly selectAllLabel = input<string>('Select all');

  /** Accessible label of the clear buttons. */
  readonly clearLabel = input<string>('Clear selection');

  // ---------------------------------------------------------------- Models & outputs

  /** Selected value in single mode. `null` means no selection. */
  readonly value = model<string | null>(null);

  /** Selected values in multiple mode. */
  readonly values = model<string[]>([]);

  /** Single mode: emitted with the full option when the user selects one. */
  readonly selectionChange = output<SelectOption>();

  /** Multiple mode: emitted with all selected options whenever the selection changes. */
  readonly selectionsChange = output<SelectOption[]>();

  /** Emitted with the text typed in the search box. Use it with `remoteSearch`. */
  readonly searchChange = output<string>();

  // ---------------------------------------------------------------- Ids

  protected readonly id = `ui-select-${nextId++}`;
  protected readonly labelId = `${this.id}-label`;
  protected readonly listId = `${this.id}-list`;
  protected readonly searchId = `${this.id}-search`;
  protected readonly errorId = `${this.id}-error`;
  protected readonly hintId = `${this.id}-hint`;

  // ---------------------------------------------------------------- State

  protected readonly isOpen = signal(false);
  protected readonly query = signal('');
  protected readonly activeIndex = signal(-1);

  // ---------------------------------------------------------------- Derived state

  /** Custom dropdown instead of the native select. */
  protected readonly isCustom = computed(() => this.searchable() || this.multiple());

  /** Blocks the control. While open, `loading` only affects the list content. */
  protected readonly isInactive = computed(
    () => this.disabled() || (this.loading() && !this.isOpen()),
  );

  private readonly optionsByValue = computed(
    () => new Map(this.options().map((option) => [option.value, option])),
  );

  private readonly selectedSet = computed(() => new Set(this.values()));

  /** Option matching `value` in single mode. */
  protected readonly selectedOption = computed(() => {
    const current = this.value();
    return current === null ? null : this.resolve(current);
  });

  /** Options matching `values` in multiple mode, in selection order. */
  protected readonly selectedOptions = computed(() => this.values().map((value) => this.resolve(value)));

  protected readonly visibleChips = computed(() => this.selectedOptions().slice(0, this.maxVisibleChips()));

  protected readonly hiddenChipsCount = computed(
    () => Math.max(this.selectedOptions().length - this.maxVisibleChips(), 0),
  );

  protected readonly hasSelection = computed(() =>
    this.multiple() ? this.values().length > 0 : this.value() !== null,
  );

  protected readonly showClear = computed(() => this.clearable() && this.hasSelection() && !this.isInactive());

  protected readonly limitReached = computed(() => {
    const max = this.maxSelections();
    return this.multiple() && max !== null && this.values().length >= max;
  });

  /** Options matching the search query (accent and case insensitive). */
  protected readonly filteredOptions = computed(() => {
    const query = normalize(this.query().trim());
    if (!query || this.remoteSearch()) {
      return this.options();
    }
    return this.options().filter(
      (option) =>
        normalize(option.label).includes(query) || normalize(option.description ?? '').includes(query),
    );
  });

  /** Filtered options grouped by `group`, keeping the original order. */
  protected readonly groupedOptions = computed<OptionGroupView[]>(() => {
    const groups = new Map<string | null, OptionGroupView>();
    this.filteredOptions().forEach((option, index) => {
      const name = option.group ?? null;
      let group = groups.get(name);
      if (!group) {
        group = { name, headerId: `${this.id}-group-${groups.size}`, items: [] };
        groups.set(name, group);
      }
      group.items.push({ option, index });
    });
    return [...groups.values()];
  });

  /** Options that "select all" acts on: filtered and not disabled. */
  private readonly bulkCandidates = computed(() => this.filteredOptions().filter((option) => !option.disabled));

  protected readonly bulkCandidatesCount = computed(() => this.bulkCandidates().length);

  protected readonly allSelected = computed(() => {
    const candidates = this.bulkCandidates();
    return candidates.length > 0 && candidates.every((option) => this.selectedSet().has(option.value));
  });

  protected readonly someSelected = computed(
    () => !this.allSelected() && this.bulkCandidates().some((option) => this.selectedSet().has(option.value)),
  );

  /** Ids for `aria-describedby`: error and hint. */
  protected readonly describedBy = computed(() => {
    const ids = [this.error() ? this.errorId : null, this.hint() ? this.hintId : null].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });

  protected readonly activeOptionId = computed(() =>
    this.isOpen() && this.activeIndex() >= 0 ? this.optionId(this.activeIndex()) : null,
  );

  /** Tailwind classes of the control box. */
  protected readonly controlClasses = computed(() => {
    const state = this.error()
      ? 'border-ui-danger bg-ui-surface focus-visible:ring-ui-danger'
      : `${APPEARANCE_CLASSES[this.appearance()]} focus-visible:ring-ui-primary`;
    const paddingRight = this.clearable() ? 'pr-16' : 'pr-10';
    const inactive = this.isInactive() ? 'cursor-not-allowed opacity-50 pointer-events-none' : '';
    return `${BASE_CLASSES} ${SIZE_CLASSES[this.size()]} ${paddingRight} ${state} ${inactive}`;
  });

  // ---------------------------------------------------------------- Template helpers

  protected optionId(index: number): string {
    return `${this.id}-option-${index}`;
  }

  protected isSelected(option: SelectOption): boolean {
    return this.multiple() ? this.selectedSet().has(option.value) : this.value() === option.value;
  }

  protected isOptionDisabled(option: SelectOption): boolean {
    return !!option.disabled || (this.limitReached() && !this.isSelected(option));
  }

  protected checkboxClasses(filled: boolean): string {
    const state = filled ? 'border-ui-primary bg-ui-primary text-ui-on-primary' : 'border-ui-muted';
    return `flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2 transition-colors ${state}`;
  }

  protected optionClasses(index: number, option: SelectOption): string {
    const base = 'flex items-center gap-3 px-3 py-2 text-sm transition-colors';
    if (this.isOptionDisabled(option)) {
      return `${base} cursor-not-allowed opacity-40`;
    }
    const active = index === this.activeIndex() ? 'bg-ui-primary/15' : '';
    const selected = this.isSelected(option) && !this.multiple() ? 'font-semibold text-ui-primary' : '';
    return `${base} cursor-pointer ${active} ${selected}`;
  }

  // ---------------------------------------------------------------- Event handlers

  /** Native mode: updates the model and emits `selectionChange`. */
  protected onNativeChange(event: Event): void {
    const option = this.optionsByValue().get((event.target as HTMLSelectElement).value);
    if (option) {
      this.selectSingle(option);
    }
  }

  /** Focuses the custom trigger when the label is clicked (native mode uses `for`). */
  protected onLabelClick(): void {
    if (this.isCustom()) {
      this.triggerElement()?.focus();
    }
  }

  protected onTriggerClick(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Backspace' && this.multiple() && this.values().length) {
      this.removeValue(this.values()[this.values().length - 1]);
    }
  }

  /** Keyboard navigation inside the open dropdown. */
  protected onPanelKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1);
        break;
      case 'Home':
        if (!this.searchable()) {
          event.preventDefault();
          this.setActive(this.firstEnabledIndex());
        }
        break;
      case 'End':
        if (!this.searchable()) {
          event.preventDefault();
          this.setActive(this.lastEnabledIndex());
        }
        break;
      case 'Enter': {
        event.preventDefault();
        const option = this.filteredOptions()[this.activeIndex()];
        if (option) {
          this.choose(option);
        }
        break;
      }
      case 'Backspace':
        if (this.multiple() && !this.query() && this.values().length) {
          this.removeValue(this.values()[this.values().length - 1]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        this.close(true);
        break;
      case 'Tab':
        this.close();
        break;
    }
  }

  protected onSearchInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.query.set(query);
    this.activeIndex.set(this.firstEnabledIndex());
    this.searchChange.emit(query);
  }

  protected onOptionClick(option: SelectOption): void {
    this.choose(option);
  }

  protected onOptionHover(index: number, option: SelectOption): void {
    if (!this.isOptionDisabled(option)) {
      this.activeIndex.set(index);
    }
  }

  /** Multiple mode: selects every filtered option, or deselects them if all are selected. */
  protected toggleAll(): void {
    const candidates = this.bulkCandidates();
    if (this.allSelected()) {
      const toRemove = new Set(candidates.map((option) => option.value));
      this.setValues(this.values().filter((value) => !toRemove.has(value)));
      return;
    }
    const next = [...this.values()];
    const max = this.maxSelections() ?? Infinity;
    for (const option of candidates) {
      if (next.length >= max) {
        break;
      }
      if (!next.includes(option.value)) {
        this.knownOptions.set(option.value, option);
        next.push(option.value);
      }
    }
    this.setValues(next);
  }

  /** Removes one value (chip ✕ button). */
  protected removeValue(value: string): void {
    this.setValues(this.values().filter((item) => item !== value));
  }

  /** Clears the whole selection. */
  protected clear(): void {
    if (this.multiple()) {
      this.setValues([]);
    } else {
      this.value.set(null);
    }
  }

  /** Closes the dropdown when the user clicks outside the component. */
  protected onDocumentClick(event: MouseEvent): void {
    // composedPath() is captured when the event is dispatched, so it still works
    // when the clicked element was removed from the DOM (e.g. a chip).
    if (this.isOpen() && !event.composedPath().includes(this.host.nativeElement)) {
      this.close();
    }
  }

  // ---------------------------------------------------------------- Internals

  private choose(option: SelectOption): void {
    if (this.isOptionDisabled(option)) {
      return;
    }
    if (this.multiple()) {
      if (this.isSelected(option)) {
        this.removeValue(option.value);
      } else {
        this.knownOptions.set(option.value, option);
        this.setValues([...this.values(), option.value]);
      }
    } else {
      this.selectSingle(option);
      this.close(true);
    }
  }

  private selectSingle(option: SelectOption): void {
    this.knownOptions.set(option.value, option);
    this.value.set(option.value);
    this.selectionChange.emit(option);
  }

  private setValues(values: string[]): void {
    this.values.set(values);
    this.selectionsChange.emit(values.map((value) => this.resolve(value)));
  }

  /** Finds the option of a value, falling back to options known from earlier selections. */
  private resolve(value: string): SelectOption {
    return this.optionsByValue().get(value) ?? this.knownOptions.get(value) ?? { label: value, value };
  }

  private open(): void {
    if (this.isInactive()) {
      return;
    }
    const selectedIndex = this.filteredOptions().findIndex((option) => this.isSelected(option));
    this.query.set('');
    this.activeIndex.set(selectedIndex >= 0 ? selectedIndex : this.firstEnabledIndex());
    this.isOpen.set(true);
    afterNextRender(
      () => {
        const target = this.searchable()
          ? this.host.nativeElement.querySelector<HTMLElement>(`#${this.searchId}`)
          : this.host.nativeElement.querySelector<HTMLElement>(`#${this.listId}`);
        target?.focus();
        this.scrollActiveIntoView();
      },
      { injector: this.injector },
    );
  }

  private close(restoreFocus = false): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    if (this.query() && !this.remoteSearch()) {
      this.query.set('');
    }
    if (restoreFocus) {
      this.triggerElement()?.focus();
    }
  }

  /** Moves the highlight up or down, skipping disabled options and wrapping around. */
  private moveActive(step: 1 | -1): void {
    const options = this.filteredOptions();
    if (!options.length) {
      return;
    }
    let index = this.activeIndex();
    for (let attempt = 0; attempt < options.length; attempt++) {
      index = (index + step + options.length) % options.length;
      if (!this.isOptionDisabled(options[index])) {
        this.setActive(index);
        return;
      }
    }
  }

  private setActive(index: number): void {
    this.activeIndex.set(index);
    this.scrollActiveIntoView();
  }

  private firstEnabledIndex(): number {
    return this.filteredOptions().findIndex((option) => !this.isOptionDisabled(option));
  }

  private lastEnabledIndex(): number {
    const options = this.filteredOptions();
    for (let index = options.length - 1; index >= 0; index--) {
      if (!this.isOptionDisabled(options[index])) {
        return index;
      }
    }
    return -1;
  }

  private scrollActiveIntoView(): void {
    if (this.activeIndex() < 0) {
      return;
    }
    this.host.nativeElement
      .querySelector(`#${this.optionId(this.activeIndex())}`)
      ?.scrollIntoView({ block: 'nearest' });
  }

  private triggerElement(): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>(`#${this.id}`);
  }
}
