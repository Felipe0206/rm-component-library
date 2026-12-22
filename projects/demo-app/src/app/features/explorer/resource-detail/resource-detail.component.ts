import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output } from '@angular/core';
import { ButtonComponent, CardComponent } from 'ui-lib';
import { Character, CharacterStatus, Episode, ResourceItem, idFromUrl } from '../../../core/models';
import { ResourceStore } from '../../../core/services/resource.store';
import { STATUS_META, statusPillClasses } from '../status';

/** Most related characters shown as portraits. */
const RELATED_LIMIT = 23;

/** One season of the appearance timeline. */
interface SeasonGroup {
  season: number;
  appeared: number;
  cells: { id: number; on: boolean; label: string }[];
}

/** Season number read from an episode code such as `S02E05`. */
const seasonOf = (code: string): number => Number(/^S(\d+)/.exec(code)?.[1] ?? 0);

interface DetailField {
  label: string;
  value: string;
}

interface DetailView {
  id: number;
  title: string;
  subtitle: string;
  image: string | null;
  status: CharacterStatus | null;
  fields: DetailField[];
  /** Title of the related list ("Episodes", "Cast", "Residents"). */
  relatedTitle: string;
  relatedKind: 'episode' | 'character';
  relatedIds: number[];
}

const toView = (entry: ResourceItem): DetailView => {
  switch (entry.resource) {
    case 'character': {
      const { item } = entry;
      return {
        id: item.id,
        title: item.name,
        subtitle: [item.species, item.type].filter(Boolean).join(' · '),
        image: item.image,
        status: item.status,
        fields: [
          { label: 'Gender', value: item.gender },
          { label: 'Origin', value: item.origin.name },
          { label: 'Last known location', value: item.location.name },
        ],
        relatedTitle: 'Episodes',
        relatedKind: 'episode',
        relatedIds: item.episode.map(idFromUrl),
      };
    }
    case 'episode': {
      const { item } = entry;
      return {
        id: item.id,
        title: item.name,
        subtitle: item.episode,
        image: null,
        status: null,
        fields: [
          { label: 'Air date', value: item.air_date },
        ],
        relatedTitle: 'Cast',
        relatedKind: 'character',
        relatedIds: item.characters.map(idFromUrl),
      };
    }
    case 'location': {
      const { item } = entry;
      return {
        id: item.id,
        title: item.name,
        subtitle: item.type || 'Unknown type',
        image: null,
        status: null,
        fields: [
          { label: 'Dimension', value: item.dimension || 'Unknown' },
        ],
        relatedTitle: 'Residents',
        relatedKind: 'character',
        relatedIds: item.residents.map(idFromUrl),
      };
    }
  }
};

/** Detail card of a character, episode or location, including its related items. */
@Component({
  selector: 'app-resource-detail',
  imports: [CardComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './resource-detail.component.html',
})
export class ResourceDetailComponent {
  private readonly store = inject(ResourceStore);

  /** Item to show, tagged with its resource. */
  readonly entry = input.required<ResourceItem>();

  /** Emitted when the user presses the close button. */
  readonly closed = output<void>();

  protected readonly view = computed(() => toView(this.entry()));

  /** Ids listed in the detail (characters are capped). */
  private readonly shownIds = computed(() => this.view().relatedIds.slice(0, RELATED_LIMIT));

  /** Every episode id of the show, from the API total (needed to draw the full timeline). */
  private readonly allEpisodeIds = computed(() => {
    const total = this.store.totals().episode ?? Math.max(0, ...this.view().relatedIds);
    return Array.from({ length: total }, (_, index) => index + 1);
  });

  /** Appearance timeline grouped by season; seasons come from each episode's code. */
  protected readonly seasons = computed<SeasonGroup[]>(() => {
    const view = this.view();
    if (view.relatedKind !== 'episode') {
      return [];
    }
    const index = this.store.episodeById();
    const episodes = this.allEpisodeIds().map((id) => index.get(id));
    if (episodes.some((episode) => !episode)) {
      return [];
    }
    const seen = new Set(view.relatedIds);
    const groups = new Map<number, SeasonGroup>();
    for (const episode of episodes as Episode[]) {
      const season = seasonOf(episode.episode);
      const group = groups.get(season) ?? { season, appeared: 0, cells: [] };
      const on = seen.has(episode.id);
      group.cells.push({ id: episode.id, on, label: `${episode.episode} · ${episode.name}` });
      group.appeared += on ? 1 : 0;
      groups.set(season, group);
    }
    return [...groups.values()].sort((a, b) => a.season - b.season);
  });

  /** First / last appearance and share of the show, for characters. */
  protected readonly appearance = computed(() => {
    const view = this.view();
    const index = this.store.episodeById();
    if (view.relatedKind !== 'episode' || !view.relatedIds.length) {
      return null;
    }
    const first = index.get(Math.min(...view.relatedIds));
    const last = index.get(Math.max(...view.relatedIds));
    const total = this.allEpisodeIds().length;
    if (!first || !last || !total) {
      return null;
    }
    return { first, last, count: view.relatedIds.length, total, percent: Math.round((view.relatedIds.length / total) * 100) };
  });

  /** Related items not listed because of the cap. */
  protected readonly hiddenCount = computed(() => this.view().relatedIds.length - this.shownIds().length);

  /** Related episodes, `null` while loading. */
  protected readonly relatedEpisodes = computed<(Episode | null)[]>(() => {
    if (this.view().relatedKind !== 'episode') {
      return [];
    }
    const index = this.store.episodeById();
    return this.shownIds().map((id) => index.get(id) ?? null);
  });

  /** Related characters, `null` while loading. */
  protected readonly relatedCharacters = computed<(Character | null)[]>(() => {
    if (this.view().relatedKind !== 'character') {
      return [];
    }
    const index = this.store.characterById();
    return this.shownIds().map((id) => index.get(id) ?? null);
  });

  constructor() {
    effect(() => {
      if (this.view().relatedKind === 'episode') {
        this.store.ensureEpisodes(this.allEpisodeIds());
      } else {
        this.store.ensureCharacters(this.shownIds());
      }
    });
  }

  protected dot(status: CharacterStatus): string {
    return STATUS_META[status].dot;
  }

  protected pill(status: CharacterStatus): { label: string; classes: string } {
    return { label: STATUS_META[status].label, classes: statusPillClasses(status) };
  }

  protected fileNumber(id: number): string {
    return String(id).padStart(3, '0');
  }
}
