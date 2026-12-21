import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

/** Visual style of the button. */
export type ButtonVariant = 'primary' | 'secondary' | 'danger';

/** Size of the button. */
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-ui-primary text-ui-on-primary hover:bg-ui-primary/90 hover:shadow-ui-glow',
  secondary:
    'border border-ui-secondary text-ui-secondary bg-transparent hover:bg-ui-secondary/10',
  danger: 'bg-ui-danger text-ui-on-danger hover:bg-ui-danger/85',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-base gap-2',
  lg: 'h-12 px-6 text-lg gap-2.5',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center rounded-ui font-semibold transition ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-primary ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-ui-background ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none';

/**
 * Button with visual variants, sizes and a loading state.
 *
 * @example
 * <ui-button label="Save" variant="primary" size="md" (clicked)="save()" />
 * <ui-button label="Delete" variant="danger" [loading]="isDeleting()" />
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

  /** Blocks interaction. Accepts the bare attribute: `<ui-button disabled />`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Shows an inline spinner and blocks interaction while `true`. */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Emitted on click, only when the button is neither `disabled` nor `loading`. */
  readonly clicked = output<void>();

  /** `true` when the button must not react to user interaction. */
  protected readonly isInactive = computed(() => this.disabled() || this.loading());

  /** Tailwind classes resolved from the current variant and size. */
  protected readonly classes = computed(
    () => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]} ${SIZE_CLASSES[this.size()]}`,
  );

  /** Handles the native click and emits `clicked` only when the button is active. */
  protected handleClick(): void {
    if (this.isInactive()) {
      return;
    }
    this.clicked.emit();
  }
}
