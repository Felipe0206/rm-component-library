import { Injectable, signal } from '@angular/core';

/** A short message with an optional action (e.g. "Undo"). */
export interface Toast {
  id: number;
  message: string;
  actionLabel?: string;
  action?: () => void;
}

const DURATION_MS = 5000;

/** Shows one toast at a time; a new toast replaces the previous one. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  /** Toast currently shown, or null. */
  readonly current = signal<Toast | null>(null);

  /** Shows a toast that hides itself after 5 seconds. */
  show(toast: Omit<Toast, 'id'>): void {
    clearTimeout(this.timer);
    this.current.set({ ...toast, id: ++this.nextId });
    this.timer = setTimeout(() => this.dismiss(), DURATION_MS);
  }

  /** Runs the toast action and closes it. */
  runAction(): void {
    this.current()?.action?.();
    this.dismiss();
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }
}
