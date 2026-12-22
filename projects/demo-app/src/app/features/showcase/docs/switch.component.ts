import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

/** On/off switch used by the playgrounds for boolean inputs. */
@Component({
  selector: 'app-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <button
      type="button"
      role="switch"
      class="group flex min-h-9 w-full items-center justify-between gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-primary focus-visible:ring-offset-2"
      [attr.aria-checked]="checked()"
      (click)="checked.set(!checked())"
    >
      <code class="font-mono text-[13px] font-semibold">{{ label() }}</code>
      <span
        class="relative h-6 w-11 shrink-0 rounded-full border-2 border-ui-border transition-colors duration-200 motion-reduce:transition-none"
        [class]="checked() ? 'bg-ui-primary' : 'bg-ui-surface'"
      >
        <span
          class="absolute left-0.5 top-0.5 h-4 w-4 rounded-full border-2 border-ui-border bg-ui-surface transition-transform duration-200 ease-out motion-reduce:transition-none"
          [class.translate-x-5]="checked()"
        ></span>
      </span>
    </button>
  `,
})
export class SwitchComponent {
  /** Name of the input it controls. */
  readonly label = input.required<string>();

  /** Current value. */
  readonly checked = model(false);
}
