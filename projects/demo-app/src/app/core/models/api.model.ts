/** Pagination metadata returned by every list endpoint of the Rick and Morty API. */
export interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

/** Generic list response of the Rick and Morty API. */
export interface ApiResponse<T> {
  info: ApiInfo;
  results: T[];
}

/** Reference to another resource (name + URL), used by `origin` and `location`. */
export interface ResourceRef {
  name: string;
  url: string;
}
