import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

/** Visual style of the button. */
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'ghost-danger';

/** Size of the button. */
export type ButtonSize = 'sm' | 'md' | 'lg';

/** Native type of the inner `<button>`. */
export type ButtonType = 'button' | 'submit' | 'reset';

/** Raised variants share shadow and movement, both driven by theme tokens. */
const RAISED =
  'shadow-ui hover:-translate-x-ui-hover hover:-translate-y-ui-hover hover:shadow-ui-hover ' +
  'active:translate-x-ui-press active:translate-y-ui-press active:shadow-ui-active';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: `${RAISED} border-transparent bg-ui-primary text-ui-on-primary hover:bg-ui-primary/90`,
  secondary: `${RAISED} border-ui-border bg-ui-surface text-ui-foreground hover:border-ui-muted/60 hover:bg-ui-foreground/5`,
  danger: `${RAISED} border-transparent bg-ui-danger text-ui-on-danger hover:bg-ui-danger/90`,
  ghost: 'border-transparent bg-transparent text-ui-muted hover:bg-ui-foreground/5 hover:text-ui-foreground',
  'ghost-danger': 'border-transparent bg-transparent text-ui-muted hover:bg-ui-danger/10 hover:text-ui-danger',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-base gap-2',
  lg: 'h-12 px-6 text-lg gap-2.5',
};

/** Square sizes used when only the icon is visible. */
const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-base',
  lg: 'h-12 w-12 text-lg',
};

/**
 * Shape, shadow and movement come from theme tokens (`--ui-border-width`,
 * `--ui-shadow*`, `--ui-hover-shift`, `--ui-press-shift`), so each theme decides
 * whether the button lifts, sinks or stays still.
 */
const BASE_CLASSES =
  'inline-flex items-center justify-center rounded-ui border-ui font-ui-heading font-semibold ' +
  'transition duration-150 ease-out motion-reduce:transform-none motion-reduce:transition-none ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-primary ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-ui-background ' +
  'disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none';

/**
 * Button with visual variants, sizes and a loading state.
 *
 * @example
 * <ui-button label="Save" variant="primary" size="md" (clicked)="save()" />
 * <ui-button label="Delete" variant="danger" [loading]="isDeleting()" />
 * <ui-button label="Save" type="submit" />
 *
 * Icon slot: project an element with the `uiButtonIcon` attribute. With `iconOnly`
 * the label is kept for screen readers and shown as a tooltip.
 * <ui-button label="Delete" variant="ghost-danger" iconOnly>
 *   <svg uiButtonIcon ...></svg>
 * </ui-button>
 */
@Component({
  selector: 'ui-button',
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block' },
})
export class ButtonComponent {
  /** Visible text of the button. */
  readonly label = input.required<string>();

  /** Visual style. Defaults to `'primary'`. */
  readonly variant = input<ButtonVariant>('primary');

  /** Button size. Defaults to `'md'`. */
  readonly size = input<ButtonSize>('md');

  /**
   * Native type of the button. Defaults to `'button'` so it never submits a form by accident;
   * use `'submit'` inside a `<form>` to send it with a click or with Enter.
   */
  readonly type = input<ButtonType>('button');

  /** Blocks interaction. Accepts the bare attribute: `<ui-button disabled />`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Shows an inline spinner and blocks interaction while `true`. */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Shows only the projected icon; `label` becomes the accessible name and tooltip. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  /** Emitted on click, only when the button is neither `disabled` nor `loading`. */
  readonly clicked = output<void>();

  /** `true` when the button must not react to user interaction. */
  protected readonly isInactive = computed(() => this.disabled() || this.loading());

  /** Tailwind classes resolved from the current variant and size. */
  protected readonly classes = computed(
    () =>
      `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]} ` +
      (this.iconOnly() ? ICON_SIZE_CLASSES[this.size()] : SIZE_CLASSES[this.size()]),
  );

  /** Handles the native click and emits `clicked` only when the button is active. */
  protected handleClick(): void {
    if (this.isInactive()) {
      return;
    }
    this.clicked.emit();
  }
}
