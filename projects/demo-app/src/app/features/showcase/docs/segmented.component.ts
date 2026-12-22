import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

/** Segmented control used by the playgrounds to pick one value of a union type. */
@Component({
  selector: 'app-segmented',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="inline-flex max-w-full flex-wrap gap-1 rounded-xl border-2 border-ui-border bg-ui-surface p-1" role="group" [attr.aria-label]="label()">
      @for (option of options(); track option) {
        <button
          type="button"
          class="min-h-8 rounded-lg px-2.5 font-mono text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-primary motion-reduce:transition-none"
          [class]="value() === option ? 'bg-ui-foreground text-ui-background' : 'text-ui-muted hover:bg-ui-foreground/5 hover:text-ui-foreground'"
          [attr.aria-pressed]="value() === option"
          (click)="value.set(option)"
        >
          {{ option }}
        </button>
      }
    </div>
  `,
})
export class SegmentedComponent<T extends string> {
  /** Accessible name of the group. */
  readonly label = input.required<string>();

  /** Values to choose from. */
  readonly options = input.required<readonly T[]>();

  /** Selected value. */
  readonly value = model.required<T>();
}
