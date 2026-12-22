import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CodeBlockComponent } from './code-block.component';

/** Example of the docs: live preview with a toggle to reveal its code. */
@Component({
  selector: 'app-doc-example',
  imports: [CodeBlockComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h4 class="text-base font-extrabold">{{ heading() }}</h4>
        @if (description()) {
          <p class="mt-0.5 text-sm text-ui-muted">{{ description() }}</p>
        }
      </div>
      <button
        type="button"
        class="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold text-ui-muted transition-colors duration-150 hover:bg-ui-foreground/5 hover:text-ui-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-primary motion-reduce:transition-none"
        [attr.aria-expanded]="showCode()"
        (click)="showCode.set(!showCode())"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m8 8-4 4 4 4M16 8l4 4-4 4" /></svg>
        {{ showCode() ? 'Hide code' : 'Show code' }}
      </button>
    </div>
    <div class="doc-stage mt-3 rounded-2xl border-2 border-ui-border p-5 sm:p-6">
      <ng-content />
    </div>
    @if (showCode()) {
      <app-code-block class="feature-in mt-3" [code]="code()" [language]="language()" />
    }
  `,
})
export class DocExampleComponent {
  /** Title of the example. */
  readonly heading = input.required<string>();

  /** One line explaining what the example shows. */
  readonly description = input<string | null>(null);

  /** Code of the example. */
  readonly code = input.required<string>();

  readonly language = input<'html' | 'ts'>('html');

  protected readonly showCode = signal(false);
}
