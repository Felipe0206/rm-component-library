import { TableBadgeTone, TableColumn } from 'ui-lib';
import { Character, CharacterStatus, Episode, Location } from '../../core/models';

const STATUS_TONES: Record<CharacterStatus, TableBadgeTone> = {
  Alive: 'success',
  Dead: 'danger',
  unknown: 'neutral',
};

const count = (list: string[]): string => list.length.toLocaleString();

/** Zero-padded record number, e.g. `001`. */
export const fileNumber = (id: number): string => String(id).padStart(3, '0');

const idColumn = <T extends { id: number }>(): TableColumn<T> => ({
  key: 'id',
  header: '#',
  width: '4.5rem',
  sortable: true,
  cell: (row) => fileNumber(row.id),
});

/** Columns of the characters table. */
export const CHARACTER_COLUMNS: TableColumn<Character>[] = [
  idColumn(),
  { key: 'image', header: 'Avatar', type: 'image', width: '5rem', imageAlt: (row) => row.name },
  { key: 'name', header: 'Name', sortable: true },
  { key: 'status', header: 'Status', type: 'badge', sortable: true, badgeTone: (row) => STATUS_TONES[row.status] },
  { key: 'species', header: 'Species', sortable: true },
  { key: 'gender', header: 'Gender', sortable: true },
  { key: 'origin', header: 'Origin', cell: (row) => row.origin.name },
];

/** Columns of the episodes table. */
export const EPISODE_COLUMNS: TableColumn<Episode>[] = [
  idColumn(),
  { key: 'episode', header: 'Code', type: 'badge', sortable: true, width: '7rem', badgeTone: () => 'info' },
  { key: 'name', header: 'Name', sortable: true },
  { key: 'air_date', header: 'Air date' },
  { key: 'characters', header: 'Characters', align: 'end', cell: (row) => count(row.characters) },
];

/** Columns of the locations table. */
export const LOCATION_COLUMNS: TableColumn<Location>[] = [
  idColumn(),
  { key: 'name', header: 'Name', sortable: true },
  { key: 'type', header: 'Type', sortable: true },
  { key: 'dimension', header: 'Dimension', sortable: true },
  { key: 'residents', header: 'Residents', align: 'end', cell: (row) => count(row.residents) },
];
