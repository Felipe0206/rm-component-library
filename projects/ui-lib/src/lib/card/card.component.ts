import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Visual style of the card container. */
export type CardElevation = 'flat' | 'raised' | 'outlined';

const ELEVATION_CLASSES: Record<CardElevation, string> = {
  flat: 'bg-ui-surface',
  raised:
    'bg-ui-surface shadow-lg shadow-black/30 hover:-translate-y-1 hover:shadow-ui-glow motion-reduce:hover:translate-y-0',
  outlined: 'border border-ui-border bg-transparent hover:border-ui-primary/60',
};

const BASE_CLASSES =
  'group flex h-full flex-col overflow-hidden rounded-ui text-ui-foreground ' +
  'transition duration-200 motion-reduce:transition-none';

/**
 * Container with a clickable header, a projected body and optional slots.
 *
 * Content projection slots:
 * - default: body content.
 * - `[uiCardMedia]`: image or banner shown above the header.
 * - `[uiCardHeaderAside]`: badge or icon aligned to the right of the title.
 * - `[uiCardFooter]`: actions shown at the bottom.
 *
 * Empty slots are not rendered.
 *
 * @example
 * <ui-card title="Rick Sanchez" subtitle="Human" (headerClicked)="toggle()">
 *   <img uiCardMedia src="rick.jpeg" alt="Rick Sanchez" />
 *   <span uiCardHeaderAside>Alive</span>
 *   <p>Body content</p>
 *   <div uiCardFooter>
 *     <ui-button label="Close" (clicked)="close()" />
 *   </div>
 * </ui-card>
 */
@Component({
  selector: 'ui-card',
  templateUrl: './card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    // `title` is also a native HTML attribute: remove it from the host so the
    // browser does not show it as a tooltip over the whole card.
    '[attr.title]': 'null',
  },
})
export class CardComponent {
  /** Title shown in the card header. */
  readonly title = input.required<string>();

  /** Optional subtitle shown below the title. Not rendered when `null`. */
  readonly subtitle = input<string | null>(null);

  /** Visual style of the container. Defaults to `'raised'`. */
  readonly elevation = input<CardElevation>('raised');

  /** Emitted when the header is clicked or activated with the keyboard. */
  readonly headerClicked = output<void>();

  /** Tailwind classes resolved from the current elevation. */
  protected readonly classes = computed(
    () => `${BASE_CLASSES} ${ELEVATION_CLASSES[this.elevation()]}`,
  );

  /** Emits `headerClicked`. */
  protected handleHeaderClick(): void {
    this.headerClicked.emit();
  }
}
