import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, MonoTypeOperatorFunction, Observable, catchError, map, of, retry, switchMap, tap, throwError, timer } from 'rxjs';
import {
  Character,
  Episode,
  Location,
  RESOURCE_TYPES,
  STATUS_FILTERS,
  StatusFilter,
  ResourceItems,
  ResourcePage,
  ResourceQuery,
  ResourceType,
  idFromUrl,
} from '../models';
import { RickAndMortyApi } from './rick-and-morty-api.service';

const LOAD_ERROR = 'The portal gun misfired: we could not reach the Rick and Morty API. Try again in a moment.';

/**
 * Retries transient failures (network down, 429 rate limit, 5xx) twice with a growing
 * delay. A 404 is a real answer ("no results"), so it is not retried.
 */
const retryTransient = <T>(): MonoTypeOperatorFunction<T> =>
  retry({
    count: 2,
    delay: (error: unknown, attempt) => {
      const status = error instanceof HttpErrorResponse ? error.status : 0;
      const transient = status === 0 || status === 429 || status >= 500;
      return transient ? timer(attempt * 600) : throwError(() => error);
    },
  });

/** How many related avatars a card previews. */
export const PREVIEW_SIZE = 4;

/** Ids of the Smith family (Rick, Morty, Summer, Beth, Jerry), listed first in almost every cast. */
const MAIN_CAST = new Set([1, 2, 3, 4, 5]);

/**
 * Character ids a card previews. The API lists the main family first in nearly every episode,
 * so guest characters go first to make each preview tell its episode apart; the family fills
 * the remaining slots.
 */
export const previewIds = (urls: readonly string[]): number[] => {
  const ids = urls.map(idFromUrl);
  const guests = ids.filter((id) => !MAIN_CAST.has(id));
  const family = ids.filter((id) => MAIN_CAST.has(id));
  return [...guests, ...family].slice(0, PREVIEW_SIZE);
};

const emptyItems = (resource: ResourceType): ResourceItems => {
  switch (resource) {
    case 'character':
      return { resource, items: [] };
    case 'episode':
      return { resource, items: [] };
    case 'location':
      return { resource, items: [] };
  }
};

const emptyPage = (resource: ResourceType): ResourcePage => ({ data: emptyItems(resource), info: null });

const DEFAULT_QUERY: ResourceQuery = { resource: 'character', page: 1, name: '', status: null, gender: null, season: null };

const cacheKey = (q: ResourceQuery): string =>
  [q.resource, q.page, q.name.toLowerCase(), q.status ?? '', q.gender ?? '', q.season ?? ''].join('|');

const sameQuery = (a: ResourceQuery, b: ResourceQuery): boolean => cacheKey(a) === cacheKey(b);

const itemKey = (resource: ResourceType, id: number): string => `${resource}:${id}`;

/** Adds entities to an id index, returning a new map (signals need a new reference). */
const indexed = <T extends { id: number }>(index: ReadonlyMap<number, T>, items: T[]): ReadonlyMap<number, T> => {
  const next = new Map(index);
  items.forEach((item) => next.set(item.id, item));
  return next;
};

/**
 * Explorer state built on signals.
 *
 * - `load()` sets the query; a `switchMap` cancels any request still in flight.
 * - Pages are cached per query, so going back and forth does not hit the API again.
 * - The API answers 404 when a filter has no results: that is an empty list, not an error.
 * - Related entities (first episode, cast, residents) are fetched in batches and kept in
 *   id indexes, so each character or episode is requested at most once.
 * - Deleting is local to the session (the public API is read-only).
 */
@Injectable({ providedIn: 'root' })
export class ResourceStore {
  private readonly api = inject(RickAndMortyApi);
  private readonly cache = new Map<string, ResourcePage>();
  private readonly pendingCharacters = new Set<number>();
  private readonly pendingEpisodes = new Set<number>();

  private readonly query = signal<ResourceQuery>(DEFAULT_QUERY, { equal: sameQuery });
  private readonly reloadCount = signal(0);
  private readonly pageState = signal<ResourcePage>(emptyPage('character'));
  private readonly removed = signal<ReadonlySet<string>>(new Set());
  private readonly loadingState = signal(true);
  private readonly errorState = signal<string | null>(null);
  private readonly totalsState = signal<Partial<Record<ResourceType, number>>>({});
  private readonly statusCountsState = signal<Partial<Record<StatusFilter, number>>>({});
  private readonly characterIndex = signal<ReadonlyMap<number, Character>>(new Map());
  private readonly episodeIndex = signal<ReadonlyMap<number, Episode>>(new Map());

  // ---------------------------------------------------------------- Public state

  /** Resource currently shown. */
  readonly resource = computed(() => this.query().resource);

  /** Current page, starting at 1. */
  readonly page = computed(() => this.query().page);

  /** Name search. */
  readonly name = computed(() => this.query().name);

  /** Status filter (characters only). */
  readonly status = computed(() => this.query().status);

  /** Gender filter (characters only). */
  readonly gender = computed(() => this.query().gender);

  /** Season filter (episodes only). */
  readonly season = computed(() => this.query().season);

  /** True when any filter is applied. */
  readonly hasFilters = computed(() => {
    const { name, status, gender, season } = this.query();
    return !!name || status !== null || gender !== null || season !== null;
  });

  /** True while a request is in flight. */
  readonly loading = this.loadingState.asReadonly();

  /** User-facing error message, or null. */
  readonly error = this.errorState.asReadonly();

  /** Pagination info of the current page (null when empty or on error). */
  readonly info = computed(() => this.pageState().info);

  /** Unfiltered total of each resource, for the overview. */
  readonly totals = this.totalsState.asReadonly();

  /** How many characters have each status (for the distribution bar). */
  readonly statusCounts = this.statusCountsState.asReadonly();

  /** Every character fetched so far, by id. */
  readonly characterById = this.characterIndex.asReadonly();

  /** Every episode fetched so far, by id. */
  readonly episodeById = this.episodeIndex.asReadonly();

  /** Items of the current page without the ones deleted in this session. */
  readonly items = computed<ResourceItems>(() => {
    const { data } = this.pageState();
    const removed = this.removed();
    const keep = <T extends { id: number }>(items: T[]): T[] =>
      items.filter((item) => !removed.has(itemKey(data.resource, item.id)));

    switch (data.resource) {
      case 'character':
        return { resource: 'character', items: keep(data.items) };
      case 'episode':
        return { resource: 'episode', items: keep(data.items) };
      case 'location':
        return { resource: 'location', items: keep(data.items) };
    }
  });

  /** Characters of the current page (empty when another resource is shown). */
  readonly characters = computed<Character[]>(() => {
    const data = this.items();
    return data.resource === 'character' ? data.items : [];
  });

  /** Episodes of the current page (empty when another resource is shown). */
  readonly episodes = computed<Episode[]>(() => {
    const data = this.items();
    return data.resource === 'episode' ? data.items : [];
  });

  /** Locations of the current page (empty when another resource is shown). */
  readonly locations = computed<Location[]>(() => {
    const data = this.items();
    return data.resource === 'location' ? data.items : [];
  });

  /** How many items of the current resource were deleted in this session. */
  readonly removedCount = computed(() => {
    const prefix = `${this.resource()}:`;
    return [...this.removed()].filter((key) => key.startsWith(prefix)).length;
  });

  constructor() {
    toObservable(computed(() => ({ query: this.query(), reload: this.reloadCount() })))
      .pipe(
        tap(() => {
          this.loadingState.set(true);
          this.errorState.set(null);
        }),
        switchMap(({ query }) =>
          this.fetch(query).pipe(
            map((page) => ({ page, error: null })),
            catchError(() => of({ page: emptyPage(query.resource), error: LOAD_ERROR })),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(({ page, error }) => {
        this.pageState.set(page);
        this.errorState.set(error);
        this.loadingState.set(false);
        this.loadRelated(page);
      });

    this.loadTotals();
  }

  // ---------------------------------------------------------------- Commands

  /** Loads a page. Filters that do not apply to the resource are dropped. */
  load(query: ResourceQuery): void {
    const { resource } = query;
    this.query.set({
      resource,
      page: Number.isInteger(query.page) && query.page > 0 ? query.page : 1,
      name: query.name.trim(),
      status: resource === 'character' ? query.status : null,
      gender: resource === 'character' ? query.gender : null,
      season: resource === 'episode' ? query.season : null,
    });
  }

  /** Repeats the last request (used by the retry button). */
  retry(): void {
    this.cache.delete(cacheKey(this.query()));
    this.reloadCount.update((count) => count + 1);
    if (Object.keys(this.totalsState()).length < RESOURCE_TYPES.length || Object.keys(this.statusCountsState()).length < STATUS_FILTERS.length) {
      this.loadTotals();
    }
  }

  /** Hides an item for the rest of the session. */
  remove(resource: ResourceType, id: number): void {
    this.removed.update((keys) => new Set(keys).add(itemKey(resource, id)));
  }

  /** Brings back one deleted item (used by "Undo"). */
  restore(resource: ResourceType, id: number): void {
    this.removed.update((keys) => {
      const next = new Set(keys);
      next.delete(itemKey(resource, id));
      return next;
    });
  }

  /** Fetches a single character (e.g. a random one) and adds it to the index. */
  loadCharacter(id: number): Observable<Character | null> {
    const known = this.characterIndex().get(id);
    if (known) {
      return of(known);
    }
    return this.api.getCharactersByIds([id]).pipe(
      retryTransient(),
      tap((characters) => this.characterIndex.update((index) => indexed(index, characters))),
      map(([character]) => character ?? null),
      catchError(() => of(null)),
    );
  }

  /** Brings back every item of the current resource deleted in this session. */
  restoreRemoved(): void {
    const prefix = `${this.resource()}:`;
    this.removed.update((keys) => new Set([...keys].filter((key) => !key.startsWith(prefix))));
  }

  /** Makes sure these characters are in the index (one batched request for the missing ones). */
  ensureCharacters(ids: readonly number[]): void {
    const missing = [...new Set(ids)].filter(
      (id) => id > 0 && !this.characterIndex().has(id) && !this.pendingCharacters.has(id),
    );
    if (!missing.length) {
      return;
    }
    missing.forEach((id) => this.pendingCharacters.add(id));
    this.api
      .getCharactersByIds(missing)
      .pipe(retryTransient(), catchError(() => EMPTY))
      .subscribe({
        next: (characters) => this.characterIndex.update((index) => indexed(index, characters)),
        complete: () => missing.forEach((id) => this.pendingCharacters.delete(id)),
      });
  }

  /** Makes sure these episodes are in the index (one batched request for the missing ones). */
  ensureEpisodes(ids: readonly number[]): void {
    const missing = [...new Set(ids)].filter(
      (id) => id > 0 && !this.episodeIndex().has(id) && !this.pendingEpisodes.has(id),
    );
    if (!missing.length) {
      return;
    }
    missing.forEach((id) => this.pendingEpisodes.add(id));
    this.api
      .getEpisodesByIds(missing)
      .pipe(retryTransient(), catchError(() => EMPTY))
      .subscribe({
        next: (episodes) => this.episodeIndex.update((index) => indexed(index, episodes)),
        complete: () => missing.forEach((id) => this.pendingEpisodes.delete(id)),
      });
  }

  // ---------------------------------------------------------------- Internals

  /** Indexes the page and fetches what its cards preview. */
  private loadRelated({ data }: ResourcePage): void {
    switch (data.resource) {
      case 'character':
        this.characterIndex.update((index) => indexed(index, data.items));
        break;
      case 'episode':
        this.episodeIndex.update((index) => indexed(index, data.items));
        this.ensureCharacters(data.items.flatMap((e) => previewIds(e.characters)));
        break;
      case 'location':
        this.ensureCharacters(data.items.flatMap((l) => previewIds(l.residents)));
        break;
    }
  }

  /** Unfiltered totals and status counts for the overview (first pages are cached and reused). */
  private loadTotals(): void {
    STATUS_FILTERS.forEach((status) =>
      this.fetch({ ...DEFAULT_QUERY, status })
        .pipe(catchError(() => EMPTY))
        .subscribe(({ info }) => {
          if (info) {
            this.statusCountsState.update((counts) => ({ ...counts, [status]: info.count }));
          }
        }),
    );
    RESOURCE_TYPES.forEach((resource) =>
      this.fetch({ ...DEFAULT_QUERY, resource })
        .pipe(catchError(() => EMPTY))
        .subscribe(({ info }) => {
          if (info) {
            this.totalsState.update((totals) => ({ ...totals, [resource]: info.count }));
          }
        }),
    );
  }

  private fetch(query: ResourceQuery): Observable<ResourcePage> {
    const key = cacheKey(query);
    const cached = this.cache.get(key);
    if (cached) {
      return of(cached);
    }
    return this.request(query).pipe(
      retryTransient(),
      catchError((error: unknown) =>
        error instanceof HttpErrorResponse && error.status === 404
          ? of(emptyPage(query.resource))
          : throwError(() => error),
      ),
      tap((page) => this.cache.set(key, page)),
    );
  }

  private request({ resource, page, name, status, gender, season }: ResourceQuery): Observable<ResourcePage> {
    switch (resource) {
      case 'character':
        return this.api
          .getCharacters(page, { name, status, gender })
          .pipe(map(({ info, results }) => ({ data: { resource, items: results }, info })));
      case 'episode':
        return this.api
          .getEpisodes(page, { name, season })
          .pipe(map(({ info, results }) => ({ data: { resource, items: results }, info })));
      case 'location':
        return this.api
          .getLocations(page, { name })
          .pipe(map(({ info, results }) => ({ data: { resource, items: results }, info })));
    }
  }
}
