import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { highlight } from './highlight';

/** Dark code block with syntax highlighting and a copy button. */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <div class="overflow-hidden rounded-xl border-2 border-ui-border bg-[#15181d] text-white">
      <div class="flex items-center justify-between gap-3 border-b border-white/10 py-1.5 pl-4 pr-1.5">
        <span class="font-ui-label text-[11px] font-bold uppercase tracking-widest text-white/45">{{ language() }}</span>
        <button
          type="button"
          class="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-white/70 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fe870] active:scale-[0.97] motion-reduce:transition-none"
          (click)="copy()"
        >
          @if (copied()) {
            <svg class="h-3.5 w-3.5 text-[#9fe870]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5" /></svg>
            Copied
          } @else {
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
            Copy
          }
        </button>
        <span class="sr-only" aria-live="polite">{{ copied() ? 'Code copied to the clipboard' : '' }}</span>
      </div>
      <pre class="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-6"><code [innerHTML]="html()"></code></pre>
    </div>
  `,
})
export class CodeBlockComponent {
  /** Source code to show. */
  readonly code = input.required<string>();

  /** Label shown in the top bar. */
  readonly language = input<'html' | 'ts' | 'css' | 'bash'>('html');

  protected readonly html = computed(() => highlight(this.code()));
  protected readonly copied = signal(false);

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.code());
    } catch {
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 1800);
  }
}
