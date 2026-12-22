/** Episode as returned by `GET /episode`. */
export interface Episode {
  id: number;
  name: string;
  air_date: string;
  /** Season/episode code, e.g. `S01E01`. */
  episode: string;
  characters: string[];
  url: string;
  created: string;
}
