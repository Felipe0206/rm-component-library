import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonComponent, CardComponent, SelectComponent, SelectOption } from 'ui-lib';

/** Showcase data: [name, species, origin, disabled?] */
const CHARACTERS: [string, string, string, boolean?][] = [
  ['Rick Sanchez', 'Human', 'Earth (C-137)'],
  ['Morty Smith', 'Human', 'Earth (C-137)'],
  ['Summer Smith', 'Human', 'Earth (Replacement Dimension)'],
  ['Beth Smith', 'Human', 'Earth (Replacement Dimension)'],
  ['Jerry Smith', 'Human', 'Earth (Replacement Dimension)'],
  ['Evil Morty', 'Human', 'unknown', true],
  ['Birdperson', 'Alien', 'Bird World'],
  ['Squanchy', 'Alien', 'Planet Squanch'],
  ['Krombopulos Michael', 'Alien', 'unknown'],
  ['Unity', 'Alien', 'unknown'],
  ['Mr. Poopybutthole', 'Poopybutthole', 'unknown'],
  ['Mr. Meeseeks', 'Humanoid', 'Mr. Meeseeks Box'],
  ['Abradolf Lincler', 'Human', 'Earth (Replacement Dimension)'],
  ['Scary Terry', 'Mythological Creature', 'Nightmares'],
  ['Noob-Noob', 'Alien', 'unknown'],
];

@Component({
  imports: [RouterOutlet, ButtonComponent, CardComponent, SelectComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly clicks = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly headerClicks = signal(0);

  protected readonly resourceOptions: SelectOption[] = [
    { label: 'Characters', value: 'character' },
    { label: 'Episodes', value: 'episode' },
    { label: 'Locations', value: 'location' },
  ];

  protected readonly statusOptions: SelectOption[] = [
    { label: 'Alive', value: 'alive' },
    { label: 'Dead', value: 'dead' },
    { label: 'Unknown', value: 'unknown' },
  ];

  /** Characters grouped by species, with origin as description and one disabled option. */
  protected readonly characterOptions: SelectOption[] = CHARACTERS.map(([name, species, origin, disabled]) => ({
    label: name,
    value: name.toLowerCase().replace(/[^a-z]+/g, '-'),
    description: origin,
    group: species,
    disabled,
  }));

  protected readonly resource = signal<string | null>('character');
  protected readonly status = signal<string | null>(null);
  protected readonly character = signal<string | null>(null);
  protected readonly team = signal<string[]>(['rick-sanchez', 'morty-smith']);
  protected readonly lastSelection = signal<SelectOption | null>(null);

  protected readonly remoteOptions = signal<SelectOption[]>([]);
  protected readonly remoteLoading = signal(false);
  protected readonly remoteValue = signal<string | null>(null);
  private remoteTimer: ReturnType<typeof setTimeout> | undefined;

  protected onHeaderClicked(): void {
    this.headerClicks.update((count) => count + 1);
  }

  protected onClicked(): void {
    this.clicks.update((count) => count + 1);
  }

  protected simulateLoading(): void {
    this.isLoading.set(true);
    setTimeout(() => this.isLoading.set(false), 2000);
  }

  protected onSelectionChange(option: SelectOption): void {
    this.lastSelection.set(option);
  }

  protected onResourceChange(option: SelectOption): void {
    this.lastSelection.set(option);
    this.status.set(null);
  }

  /** Simulates a server-side search with a 600 ms delay. */
  protected onRemoteSearch(query: string): void {
    clearTimeout(this.remoteTimer);
    if (!query.trim()) {
      this.remoteOptions.set([]);
      this.remoteLoading.set(false);
      return;
    }
    this.remoteLoading.set(true);
    this.remoteTimer = setTimeout(() => {
      const term = query.toLowerCase();
      this.remoteOptions.set(
        this.characterOptions
          .filter((option) => option.label.toLowerCase().includes(term))
          .map(({ label, value, description }) => ({ label, value, description })),
      );
      this.remoteLoading.set(false);
    }, 600);
  }
}
