import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent, CardComponent, SelectComponent, SelectOption, TableAction, TableComponent } from 'ui-lib';
import {
  Character,
  CharacterStatus,
  Episode,
  GenderFilter,
  Location,
  RESOURCE_TYPES,
  ResourceItem,
  ResourceType,
  SEASONS,
  StatusFilter,
  isGenderFilter,
  isResourceType,
  isStatusFilter,
} from '../../core/models';
import { ImageFallbackDirective } from '../../shared/image-fallback/image-fallback.directive';
import { ResourceStore, previewIds } from '../../core/services/resource.store';
import { Avatar, CollageComponent } from '../../shared/collage/collage.component';
import { ToastService } from '../../shared/toast/toast.service';
import { EmptyStateComponent } from '../../shared/empty-state/empty-state.component';
import { ModalComponent } from '../../shared/modal/modal.component';
import { CHARACTER_COLUMNS, EPISODE_COLUMNS, LOCATION_COLUMNS, fileNumber } from './explorer.columns';
import { ResourceDetailComponent } from './resource-detail/resource-detail.component';
import { STATUS_META, statusPillClasses } from './status';

/** How the results are displayed. */
export type ViewMode = 'cards' | 'table';

const RESOURCE_LABELS: Record<ResourceType, string> = {
  character: 'characters',
  episode: 'episodes',
  location: 'locations',
};

const RESOURCE_TITLES: Record<ResourceType, string> = {
  character: 'Characters',
  episode: 'Episodes',
  location: 'Locations',
};

/** Wait after the last keystroke before searching. */
const SEARCH_DEBOUNCE_MS = 300;

/** Filters that can be written to the URL. */
interface Filters {
  resource: ResourceType;
  page: number;
  name: string;
  status: StatusFilter | null;
  gender: GenderFilter | null;
  season: number | null;
  view: ViewMode;
}

/** Season colors come from CSS variables (`--season-N`), so they follow the theme. */
const SEASON_TINTS = [
  'bg-[rgb(var(--season-1)/0.12)] text-[rgb(var(--season-1))]',
  'bg-[rgb(var(--season-2)/0.12)] text-[rgb(var(--season-2))]',
  'bg-[rgb(var(--season-3)/0.12)] text-[rgb(var(--season-3))]',
  'bg-[rgb(var(--season-4)/0.12)] text-[rgb(var(--season-4))]',
  'bg-[rgb(var(--season-5)/0.12)] text-[rgb(var(--season-5))]',
];

const SEASON_DOTS = [
  'bg-[rgb(var(--season-1))]',
  'bg-[rgb(var(--season-2))]',
  'bg-[rgb(var(--season-3))]',
  'bg-[rgb(var(--season-4))]',
  'bg-[rgb(var(--season-5))]',
];

const SEASON_TEXT = [
  'text-[rgb(var(--season-1))]',
  'text-[rgb(var(--season-2))]',
  'text-[rgb(var(--season-3))]',
  'text-[rgb(var(--season-4))]',
  'text-[rgb(var(--season-5))]',
];

/** Results per page returned by the API. */
const PAGE_SIZE = 20;

/** Characters the hero rotates through (Birdperson, Mr. Meeseeks, Squanchy, Evil Morty...). */
const FEATURED_IDS = [47, 242, 331, 118, 265, 103, 180, 15];

/** Time each featured character stays on screen. */
const FEATURE_ROTATE_MS = 7000;

/** A season block of the episodes grid. */
interface SeasonGroup {
  season: number;
  years: string;
  episodes: Episode[];
}

const parsePositive = (value: string | undefined): number | null => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

/**
 * Explorer of the Rick and Morty API.
 * The URL (`?resource=&name=&status=&gender=&season=&page=&view=`) is the source of truth: the selects,
 * the view switch and the pagination only navigate, and the query params feed the store.
 */
@Component({
  selector: 'app-explorer-page',
  imports: [
    ButtonComponent,
    CardComponent,
    SelectComponent,
    TableComponent,
    EmptyStateComponent,
    ModalComponent,
    ResourceDetailComponent,
    CollageComponent, ImageFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './explorer.page.html',
  host: { '(document:keydown)': 'onDocumentKeydown($event)' },
})
export class ExplorerPage {
  protected readonly store = inject(ResourceStore);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private leavingTimer: ReturnType<typeof setTimeout> | undefined;

  /** `?resource=` query param (bound by the router). */
  readonly resourceParam = input<string | undefined>(undefined, { alias: 'resource' });

  /** `?status=` query param (bound by the router). */
  readonly statusParam = input<string | undefined>(undefined, { alias: 'status' });

  /** `?page=` query param (bound by the router). */
  readonly pageParam = input<string | undefined>(undefined, { alias: 'page' });

  /** `?view=` query param (bound by the router). */
  readonly viewParam = input<string | undefined>(undefined, { alias: 'view' });

  /** `?name=` query param (bound by the router). */
  readonly nameParam = input<string | undefined>(undefined, { alias: 'name' });

  /** `?gender=` query param (bound by the router). */
  readonly genderParam = input<string | undefined>(undefined, { alias: 'gender' });

  /** `?season=` query param (bound by the router). */
  readonly seasonParam = input<string | undefined>(undefined, { alias: 'season' });

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('search');
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  /** Text typed in the search box; follows the URL when it changes (back/forward). */
  protected readonly searchDraft = linkedSignal(() => this.nameParam() ?? '');

  /** Resource choices, with each resource's total once it is known. */
  protected readonly resourceOptions = computed<SelectOption[]>(() =>
    RESOURCE_TYPES.map((resource) => {
      const total = this.store.totals()[resource];
      const title = RESOURCE_TITLES[resource];
      return { label: total === undefined ? title : `${title} · ${total.toLocaleString()}`, value: resource };
    }),
  );

  protected readonly statusOptions: SelectOption[] = [
    { label: 'Alive', value: 'alive' },
    { label: 'Dead', value: 'dead' },
    { label: 'Unknown', value: 'unknown' },
  ];

  protected readonly genderOptions: SelectOption[] = [
    { label: 'Female', value: 'female' },
    { label: 'Male', value: 'male' },
    { label: 'Genderless', value: 'genderless' },
    { label: 'Unknown', value: 'unknown' },
  ];

  protected readonly seasonOptions: SelectOption[] = SEASONS.map((season) => ({
    label: `Season ${season}`,
    value: String(season),
  }));

  /** Character shown in the hero. */
  protected readonly featured = signal<Character | null>(null);

  /** Position in `FEATURED_IDS`; -1 while a random portal character is shown. */
  protected readonly featuredIndex = signal(0);

  protected readonly featuredSlots = FEATURED_IDS.map((id, index) => ({ id, index }));

  /** Rotation stopped by the user (pause button). */
  protected readonly rotationPaused = signal(false);

  /** Previous featured character, kept under the new one while the portal opens. */
  protected readonly leavingFeatured = signal<Character | null>(null);

  /** True while the carousel advances on its own (shows the progress bar). */
  protected readonly rotating = computed(
    () => !!this.featured() && !this.rotationPaused() && !this.selected() && !this.pendingDelete(),
  );

  protected readonly rotateMs = FEATURE_ROTATE_MS;

  /** True while a new featured character is being fetched. */
  protected readonly portalLoading = signal(false);

  /** Long names get a smaller title so they never break into three lines. */
  protected readonly featuredTitleSize = computed(() => {
    const length = this.featured()?.name.length ?? 0;
    if (length > 22) {
      return 'text-4xl sm:text-5xl lg:text-6xl';
    }
    return length > 13 ? 'text-5xl sm:text-6xl lg:text-7xl' : 'text-6xl sm:text-7xl lg:text-[6.5rem]';
  });

  /** Episodes of the page grouped by season. */
  protected readonly seasonGroups = computed<SeasonGroup[]>(() => {
    const groups = new Map<number, Episode[]>();
    this.store.episodes().forEach((episode) => {
      const season = this.seasonOf(episode.episode);
      groups.set(season, [...(groups.get(season) ?? []), episode]);
    });
    return [...groups.entries()].map(([season, episodes]) => {
      const years = [...new Set(episodes.map((episode) => episode.air_date.slice(-4)))];
      return { season, episodes, years: years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : (years[0] ?? '') };
    });
  });

  /** "Showing 1–20 of 826". */
  protected readonly range = computed(() => {
    const info = this.store.info();
    if (!info) {
      return null;
    }
    const start = (this.store.page() - 1) * PAGE_SIZE + 1;
    return { start, end: Math.min(start + PAGE_SIZE - 1, info.count), total: info.count };
  });

  /** Page numbers with gaps (`null`), e.g. 1 … 4 5 6 … 42. */
  protected readonly pageList = computed<(number | null)[]>(() => {
    const pages = this.store.info()?.pages ?? 0;
    const current = this.store.page();
    const wanted = new Set([1, pages, current - 1, current, current + 1].filter((page) => page >= 1 && page <= pages));
    const sorted = [...wanted].sort((a, b) => a - b);
    return sorted.flatMap((page, index) => (index > 0 && page - sorted[index - 1] > 1 ? [null, page] : [page]));
  });

  protected readonly viewModes: { value: ViewMode; label: string }[] = [
    { value: 'table', label: 'Table' },
    { value: 'cards', label: 'Cards' },
  ];

  protected readonly characterColumns = CHARACTER_COLUMNS;
  protected readonly episodeColumns = EPISODE_COLUMNS;
  protected readonly locationColumns = LOCATION_COLUMNS;
  protected readonly fileNumber = fileNumber;
  protected readonly skeletons = Array.from({ length: 10 }, (_, index) => index);

  /** Item shown in the detail modal. */
  protected readonly selected = signal<ResourceItem | null>(null);

  /** Item waiting for delete confirmation. */
  protected readonly pendingDelete = signal<ResourceItem | null>(null);

  protected readonly viewMode = computed<ViewMode>(() => (this.viewParam() === 'cards' ? 'cards' : 'table'));

  protected readonly statusEnabled = computed(() => this.store.resource() === 'character');

  protected readonly resourceLabel = computed(() => RESOURCE_LABELS[this.store.resource()]);

  protected readonly resourceTitle = computed(() => RESOURCE_TITLES[this.store.resource()]);

  protected readonly searchPlaceholder = computed(() => `Search ${this.resourceLabel()} by name`);

  protected readonly emptyMessage = computed(() =>
    this.store.hasFilters()
      ? `No ${this.resourceLabel()} match these filters. Try another name or reset the filters.`
      : `No ${this.resourceLabel()} on this page.`,
  );

  constructor() {
    effect(() => {
      const resource = this.resourceParam();
      const status = this.statusParam();
      const gender = this.genderParam();
      this.store.load({
        resource: isResourceType(resource) ? resource : 'character',
        page: parsePositive(this.pageParam()) ?? 1,
        name: this.nameParam() ?? '',
        status: isStatusFilter(status) ? status : null,
        gender: isGenderFilter(gender) ? gender : null,
        season: parsePositive(this.seasonParam()),
      });
    });

    this.startRotation();
    this.destroyRef.onDestroy(() => clearTimeout(this.leavingTimer));
  }

  // ---------------------------------------------------------------- Filters, view & pagination

  /** Changing the resource resets every filter and the page. */
  protected onResourceChange(value: string | null): void {
    if (isResourceType(value) && value !== this.store.resource()) {
      clearTimeout(this.searchTimer);
      this.navigate({ resource: value, page: 1, name: '', status: null, gender: null, season: null });
    }
  }

  /** A new status triggers a new request from page 1. */
  protected onStatusChange(value: string | null): void {
    const status = isStatusFilter(value) ? value : null;
    if (status !== this.store.status()) {
      this.navigate({ status, page: 1 });
    }
  }

  protected onGenderChange(value: string | null): void {
    const gender = isGenderFilter(value) ? value : null;
    if (gender !== this.store.gender()) {
      this.navigate({ gender, page: 1 });
    }
  }

  protected onSeasonChange(value: string | null): void {
    const season = parsePositive(value ?? undefined);
    if (season !== this.store.season()) {
      this.navigate({ season, page: 1 });
    }
  }

  /** Debounced: the request starts 300 ms after the last keystroke. */
  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchDraft.set(value);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.applySearch(value), SEARCH_DEBOUNCE_MS);
  }

  /** Enter searches right away. */
  protected submitSearch(): void {
    clearTimeout(this.searchTimer);
    this.applySearch(this.searchDraft());
  }

  protected clearSearch(): void {
    clearTimeout(this.searchTimer);
    this.searchDraft.set('');
    this.applySearch('');
    this.searchInput()?.nativeElement.focus();
  }

  protected resetFilters(): void {
    clearTimeout(this.searchTimer);
    this.searchDraft.set('');
    this.navigate({ page: 1, name: '', status: null, gender: null, season: null });
  }

  /** Features a random character from anywhere in the multiverse. */
  protected openPortal(): void {
    const total = this.store.totals().character ?? 826;
    let id = this.featured()?.id ?? 0;
    while (id === this.featured()?.id) {
      id = Math.floor(Math.random() * total) + 1;
    }
    this.featuredIndex.set(-1);
    this.feature(id);
  }

  /** Shows one of the rotating characters (indicator dots). */
  protected showFeatured(index: number): void {
    this.featuredIndex.set(index);
    this.feature(FEATURED_IDS[index]);
  }

  protected toggleRotation(): void {
    this.rotationPaused.update((paused) => !paused);
  }


  /** Opens the featured character's file in the detail modal. */
  protected openFeatured(): void {
    const character = this.featured();
    if (character) {
      this.selected.set({ resource: 'character', item: character });
    }
  }

  protected setView(view: ViewMode): void {
    this.navigate({ view });
  }

  protected goToPage(page: number): void {
    this.navigate({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** `/` focuses the search box, like many search UIs. */
  protected onDocumentKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const typing = !!target?.closest('input, textarea, select, [contenteditable="true"]');
    if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      this.searchInput()?.nativeElement.focus();
    }
  }

  // ---------------------------------------------------------------- Card helpers

  protected statusPill(status: CharacterStatus): string {
    return statusPillClasses(status);
  }

  protected statusLabel(status: CharacterStatus): string {
    return STATUS_META[status].label;
  }

  /** Tint of an episode card, based on its season (`S01E01` → season 1). */
  protected seasonTint(code: string): string {
    return SEASON_TINTS[(this.seasonOf(code) - 1) % SEASON_TINTS.length] ?? SEASON_TINTS[0];
  }

  protected seasonText(season: number): string {
    return SEASON_TEXT[(season - 1) % SEASON_TEXT.length] ?? SEASON_TEXT[0];
  }

  protected seasonDot(season: number): string {
    return SEASON_DOTS[(season - 1) % SEASON_DOTS.length] ?? SEASON_DOTS[0];
  }

  protected seasonOf(code: string): number {
    return Number(code.slice(1, 3));
  }

  protected episodeNumberOf(code: string): number {
    return Number(code.slice(4, 6));
  }

  /** Avatars previewed on a card; `null` while a character is still loading. */
  protected preview(urls: string[]): (Avatar | null)[] {
    const index = this.store.characterById();
    return previewIds(urls).map((id) => index.get(id) ?? null);
  }

  // ---------------------------------------------------------------- Actions

  protected viewCharacter(item: Character): void {
    this.selected.set({ resource: 'character', item });
  }

  protected viewEpisode(item: Episode): void {
    this.selected.set({ resource: 'episode', item });
  }

  protected viewLocation(item: Location): void {
    this.selected.set({ resource: 'location', item });
  }

  protected askDelete(entry: ResourceItem): void {
    this.pendingDelete.set(entry);
  }

  protected onCharacterAction({ action, row }: TableAction<Character>): void {
    this.handleAction(action, { resource: 'character', item: row });
  }

  protected onEpisodeAction({ action, row }: TableAction<Episode>): void {
    this.handleAction(action, { resource: 'episode', item: row });
  }

  protected onLocationAction({ action, row }: TableAction<Location>): void {
    this.handleAction(action, { resource: 'location', item: row });
  }

  /** Deletes and offers "Undo" for a few seconds. */
  protected confirmDelete(): void {
    const entry = this.pendingDelete();
    this.pendingDelete.set(null);
    if (!entry) {
      return;
    }
    const { resource, item } = entry;
    this.store.remove(resource, item.id);
    this.toasts.show({
      message: `${item.name} deleted`,
      actionLabel: 'Undo',
      action: () => this.store.restore(resource, item.id),
    });
  }

  private handleAction(action: TableAction<unknown>['action'], entry: ResourceItem): void {
    if (action === 'view') {
      this.selected.set(entry);
    } else {
      this.pendingDelete.set(entry);
    }
  }

  /** Writes the state to the URL; default values are left out to keep it clean. */
  private navigate(changes: Partial<Filters>): void {
    const next: Filters = {
      resource: this.store.resource(),
      page: this.store.page(),
      name: this.store.name(),
      status: this.store.status(),
      gender: this.store.gender(),
      season: this.store.season(),
      view: this.viewMode(),
      ...changes,
    };

    void this.router.navigate([], {
      queryParams: {
        resource: next.resource === 'character' ? null : next.resource,
        name: next.name.trim() || null,
        status: next.status,
        gender: next.gender,
        season: next.season,
        page: next.page > 1 ? next.page : null,
        view: next.view === 'cards' ? next.view : null,
      },
    });
  }

  /**
   * Preloads the rotating characters in one request, then schedules the next one each time a
   * character is shown. The timer stops while paused or while a modal is open.
   * With reduced motion the swap is instant (no animation) and the pause button stops it.
   */
  private startRotation(): void {
    this.store.ensureCharacters(FEATURED_IDS);
    this.feature(FEATURED_IDS[0]);

    effect((onCleanup) => {
      if (!this.rotating()) {
        return;
      }
      this.featured();
      const timer = setTimeout(() => this.showFeatured((this.featuredIndex() + 1) % FEATURED_IDS.length), FEATURE_ROTATE_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  private feature(id: number): void {
    this.portalLoading.set(true);
    this.store.loadCharacter(id).subscribe((character) => {
      this.portalLoading.set(false);
      if (!character) {
        this.toasts.show({ message: 'The portal collapsed. Try again.' });
        return;
      }
      // The old portrait stays underneath until the new one has fully opened.
      this.leavingFeatured.set(this.featured());
      this.featured.set(character);
      clearTimeout(this.leavingTimer);
      this.leavingTimer = setTimeout(() => this.leavingFeatured.set(null), 900);
      this.preloadNext();
    });
  }

  /** Warms the browser cache with the next portrait so the transition never shows a blank frame. */
  private preloadNext(): void {
    const next = this.store.characterById().get(FEATURED_IDS[(this.featuredIndex() + 1) % FEATURED_IDS.length]);
    if (next) {
      new Image().src = next.image;
    }
  }

  private applySearch(value: string): void {
    if (value.trim() !== this.store.name()) {
      this.navigate({ name: value, page: 1 });
    }
  }
}
