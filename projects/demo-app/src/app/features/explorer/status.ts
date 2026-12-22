import { CharacterStatus } from '../../core/models';

/** Label and colors of each character status. */
export const STATUS_META: Record<CharacterStatus, { label: string; tone: string; dot: string }> = {
  Alive: { label: 'Alive', tone: 'text-ui-primary', dot: 'bg-ui-primary' },
  Dead: { label: 'Dead', tone: 'text-ui-danger', dot: 'bg-ui-danger' },
  unknown: { label: 'Unknown', tone: 'text-ui-muted', dot: 'bg-ui-muted' },
};

/** Classes of the status pill: a small white sticker with an ink outline. */
export const statusPillClasses = (status: CharacterStatus): string =>
  'inline-flex items-center gap-1.5 rounded-full border-2 border-ui-border bg-ui-surface px-2.5 py-0.5 text-xs font-bold ' +
  STATUS_META[status].tone;
