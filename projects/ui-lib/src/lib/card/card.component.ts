import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, output } from '@angular/core';

/** Visual style of the card container. */
export type CardElevation = 'flat' | 'raised' | 'outlined';

const ELEVATION_CLASSES: Record<CardElevation, string> = {
  flat: 'border-transparent bg-ui-surface',
  raised:
    'border-ui-border bg-ui-surface shadow-ui hover:-translate-x-ui-hover hover:-translate-y-ui-hover hover:shadow-ui-hover',
  outlined: 'border-ui-border bg-transparent hover:border-ui-primary/60',
};

const BASE_CLASSES =
  'group flex h-full flex-col overflow-hidden rounded-ui border-ui text-ui-foreground ' +
  'transition duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none';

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

  /**
   * Whether thin lines separate the header, body and footer. Turn it off for compact
   * cards in a grid, where the sections read as one block.
   */
  readonly divided = input(true, { transform: booleanAttribute });

  /** Emitted when the header is clicked or activated with the keyboard. */
  readonly headerClicked = output<void>();

  /** Tailwind classes resolved from the current elevation. */
  protected readonly classes = computed(
    () => `${BASE_CLASSES} ${ELEVATION_CLASSES[this.elevation()]}`,
  );

  /** Section classes, with or without separators. */
  protected readonly sections = computed(() =>
    this.divided()
      ? { header: 'border-b border-ui-foreground/[0.06]', body: 'py-4', footer: 'border-t border-ui-foreground/[0.06] py-3' }
      : { header: '', body: 'pb-4 empty:hidden', footer: 'pb-4' },
  );

  /** Emits `headerClicked`. */
  protected handleHeaderClick(): void {
    this.headerClicked.emit();
  }
}
