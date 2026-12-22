import { ApiInfo } from './api.model';
import { Character } from './character.model';
import { Episode } from './episode.model';
import { Location } from './location.model';

/** API endpoints the explorer can browse. */
export type ResourceType = 'character' | 'episode' | 'location';

/** Status filter accepted by `GET /character?status=`. */
export type StatusFilter = 'alive' | 'dead' | 'unknown';

/** Gender filter accepted by `GET /character?gender=`. */
export type GenderFilter = 'female' | 'male' | 'genderless' | 'unknown';

export const RESOURCE_TYPES: readonly ResourceType[] = ['character', 'episode', 'location'];
export const STATUS_FILTERS: readonly StatusFilter[] = ['alive', 'dead', 'unknown'];
export const GENDER_FILTERS: readonly GenderFilter[] = ['female', 'male', 'genderless', 'unknown'];

/** Seasons available in the API (`GET /episode?episode=S01`). */
export const SEASONS: readonly number[] = [1, 2, 3, 4, 5];

/**
 * Items of one page tagged with their resource. The discriminant lets TypeScript
 * narrow `items` without casts.
 */
export type ResourceItems =
  | { resource: 'character'; items: Character[] }
  | { resource: 'episode'; items: Episode[] }
  | { resource: 'location'; items: Location[] };

/** A single item tagged with its resource (used by the detail view). */
export type ResourceItem =
  | { resource: 'character'; item: Character }
  | { resource: 'episode'; item: Episode }
  | { resource: 'location'; item: Location };

/** One page already mapped for the store. `info` is null when the API has no results. */
export interface ResourcePage {
  data: ResourceItems;
  info: ApiInfo | null;
}

/** Parameters that identify a request. */
export interface ResourceQuery {
  resource: ResourceType;
  page: number;
  /** Name search, empty for none. Works on every resource. */
  name: string;
  /** Characters only. */
  status: StatusFilter | null;
  /** Characters only. */
  gender: GenderFilter | null;
  /** Episodes only. */
  season: number | null;
}

export const isResourceType = (value: unknown): value is ResourceType =>
  RESOURCE_TYPES.some((type) => type === value);

export const isStatusFilter = (value: unknown): value is StatusFilter =>
  STATUS_FILTERS.some((status) => status === value);

export const isGenderFilter = (value: unknown): value is GenderFilter =>
  GENDER_FILTERS.some((gender) => gender === value);

/** Extracts the numeric id from a resource URL (`…/character/42` → 42). */
export const idFromUrl = (url: string): number => Number(url.slice(url.lastIndexOf('/') + 1));
