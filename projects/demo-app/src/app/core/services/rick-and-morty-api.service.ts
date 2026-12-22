import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse, Character, Episode, GenderFilter, Location, StatusFilter } from '../models';

/** Base URL of the API. Overridable in tests or other environments. */
export const RICK_AND_MORTY_API_URL = new InjectionToken<string>('RICK_AND_MORTY_API_URL', {
  providedIn: 'root',
  factory: () => 'https://rickandmortyapi.com/api',
});

/** Filters accepted by `GET /character`. */
export interface CharacterFilters {
  name: string;
  status: StatusFilter | null;
  gender: GenderFilter | null;
}

/** Filters accepted by `GET /episode`. */
export interface EpisodeFilters {
  name: string;
  season: number | null;
}

/** Filters accepted by `GET /location`. */
export interface LocationFilters {
  name: string;
}

/** Builds query params, skipping empty values. */
const toParams = (values: Record<string, string | number | null>): HttpParams =>
  Object.entries(values).reduce(
    (params, [key, value]) => (value === null || value === '' ? params : params.set(key, value)),
    new HttpParams(),
  );

/** `GET /character/1` returns an object and `GET /character/1,2` an array: normalize to an array. */
const asArray = <T>(response: T | T[]): T[] => (Array.isArray(response) ? response : [response]);

/**
 * Thin HTTP layer over the Rick and Morty REST API.
 * It only knows endpoints and query params; state lives in `ResourceStore`.
 */
@Injectable({ providedIn: 'root' })
export class RickAndMortyApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(RICK_AND_MORTY_API_URL);

  /** Fetches one page of characters. */
  getCharacters(page: number, filters: CharacterFilters): Observable<ApiResponse<Character>> {
    const params = toParams({ page, name: filters.name, status: filters.status, gender: filters.gender });
    return this.http.get<ApiResponse<Character>>(`${this.baseUrl}/character`, { params });
  }

  /** Fetches one page of episodes. */
  getEpisodes(page: number, filters: EpisodeFilters): Observable<ApiResponse<Episode>> {
    const episode = filters.season === null ? null : `S${String(filters.season).padStart(2, '0')}`;
    const params = toParams({ page, name: filters.name, episode });
    return this.http.get<ApiResponse<Episode>>(`${this.baseUrl}/episode`, { params });
  }

  /** Fetches one page of locations. */
  getLocations(page: number, filters: LocationFilters): Observable<ApiResponse<Location>> {
    const params = toParams({ page, name: filters.name });
    return this.http.get<ApiResponse<Location>>(`${this.baseUrl}/location`, { params });
  }

  /** Fetches several characters in a single request. */
  getCharactersByIds(ids: readonly number[]): Observable<Character[]> {
    return this.http.get<Character | Character[]>(`${this.baseUrl}/character/${ids.join(',')}`).pipe(map(asArray));
  }

  /** Fetches several episodes in a single request. */
  getEpisodesByIds(ids: readonly number[]): Observable<Episode[]> {
    return this.http.get<Episode | Episode[]>(`${this.baseUrl}/episode/${ids.join(',')}`).pipe(map(asArray));
  }
}
