import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ImageFallbackDirective } from '../image-fallback/image-fallback.directive';

/** Minimal shape needed to draw a portrait. */
export interface Avatar {
  name: string;
  image: string;
}

/** Grid layout for 1 to 4 tiles. */
const LAYOUTS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 grid-rows-2 [&>*:first-child]:row-span-2',
  4: 'grid-cols-2 grid-rows-2',
};

/**
 * Collage of up to four portraits, used as the image of cards that have no picture
 * of their own (episodes and locations). `null` entries render as placeholders.
 */
@Component({
  selector: 'app-collage',
  imports: [ImageFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (avatars().length) {
      <div class="grid h-full w-full gap-px bg-ui-border" [class]="layout()">
        @for (avatar of avatars(); track $index) {
          @if (avatar) {
            <div class="relative overflow-hidden bg-ui-foreground/5">
              <span class="absolute inset-0 grid place-items-center text-lg font-semibold text-ui-muted" aria-hidden="true">
                {{ initials(avatar.name) }}
              </span>
              <img
                appImageFallback
                [src]="avatar.image"
                [alt]="avatar.name"
                width="300"
                height="300"
                loading="lazy"
                class="relative h-full w-full object-cover object-[center_25%] transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </div>
          } @else {
            <div class="h-full w-full animate-pulse bg-ui-foreground/5"></div>
          }
        }
      </div>
    } @else {
      <div class="grid h-full w-full place-items-center bg-ui-foreground/5 text-ui-muted">
        <span class="flex flex-col items-center gap-2 text-xs">
          <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM21 19a6 6 0 0 0-4-5.6M15 3.1a4 4 0 0 1 0 7.8" />
          </svg>
          {{ emptyText() }}
        </span>
      </div>
    }
  `,
})
export class CollageComponent {
  /** Up to four portraits; `null` means still loading. */
  readonly avatars = input<(Avatar | null)[]>([]);

  /** Text shown when there is nobody to show. */
  readonly emptyText = input<string>('Nobody here');

  protected initials(name: string): string {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase();
  }

  protected readonly layout = computed(() => LAYOUTS[Math.min(this.avatars().length, 4)] ?? LAYOUTS[4]);
}
