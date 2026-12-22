import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Illustrated empty state: a closed portal and a short message. */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col items-center gap-4 text-center', '[attr.title]': 'null' },
  template: `
    <!-- A closed portal -->
    <svg class="h-24 w-24" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="44" fill="rgb(var(--ui-color-primary) / 0.06)" />
      <circle cx="48" cy="48" r="32" stroke="rgb(var(--ui-color-primary) / 0.35)" stroke-width="2" stroke-dasharray="5 6" />
      <path d="M48 26a22 22 0 0 1 22 22" stroke="rgb(var(--ui-color-primary))" stroke-width="3" stroke-linecap="round" />
      <path d="M48 70a22 22 0 0 1-22-22" stroke="rgb(var(--ui-color-primary))" stroke-width="3" stroke-linecap="round" />
      <circle cx="48" cy="48" r="5" fill="rgb(var(--ui-color-muted) / 0.5)" />
    </svg>
    <div class="space-y-1">
      <p class="text-lg font-semibold">{{ title() }}</p>
      <p class="max-w-sm text-sm text-ui-muted">{{ message() }}</p>
    </div>
  `,
})
export class EmptyStateComponent {
  /** Main line of the empty state. */
  readonly title = input<string>('Nothing in this dimension');

  /** Secondary explanation. */
  readonly message = input<string>('');
}
