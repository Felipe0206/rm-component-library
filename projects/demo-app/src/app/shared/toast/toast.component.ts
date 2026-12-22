import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

/** Renders the current toast at the bottom of the screen. Announced politely to screen readers. */
@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4" aria-live="polite">
      @if (toasts.current(); as toast) {
        <div
          class="toast-in pointer-events-auto flex items-center gap-3 rounded-ui bg-ui-foreground py-2 pl-4 pr-2 text-sm text-ui-background shadow-ui-hover"
          role="status"
        >
          <span>{{ toast.message }}</span>
          @if (toast.actionLabel) {
            <button
              type="button"
              class="rounded-[calc(var(--ui-radius)-0.25rem)] px-2.5 py-1 font-semibold underline underline-offset-4 transition-colors hover:bg-ui-background/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-primary"
              (click)="toasts.runAction()"
            >
              {{ toast.actionLabel }}
            </button>
          }
          <button
            type="button"
            class="grid h-7 w-7 place-items-center rounded-full opacity-70 transition hover:bg-ui-background/10 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-primary"
            aria-label="Dismiss"
            (click)="toasts.dismiss()"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  protected readonly toasts = inject(ToastService);
}
