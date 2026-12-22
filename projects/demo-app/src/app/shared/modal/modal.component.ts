import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * Modal built on the native `<dialog>` element: focus trap, Escape key and
 * top-layer rendering come from the browser. Clicking the backdrop also closes it.
 */
@Component({
  selector: 'app-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      [attr.aria-label]="label()"
      [class.max-w-lg]="size() === 'md'"
      [class.max-w-2xl]="size() === 'lg'"
      [class.max-w-4xl]="size() === 'xl'"
      class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto bg-transparent p-0 text-ui-foreground backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      (close)="closed.emit()"
      (click)="onDialogClick($event)"
    >
      <ng-content />
    </dialog>
  `,
})
export class ModalComponent {
  /** Whether the modal is shown. */
  readonly open = input(false, { transform: booleanAttribute });

  /** Maximum width of the dialog. */
  readonly size = input<'md' | 'lg' | 'xl'>('md');

  /** Accessible name of the dialog. */
  readonly label = input.required<string>();

  /** Emitted when the dialog closes (Escape, backdrop click or `open` set to false). */
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open() && !element.open) {
        element.showModal();
      } else if (!this.open() && element.open) {
        element.close();
      }
    });
  }

  /** The dialog itself is only the click target when the backdrop is clicked. */
  protected onDialogClick(event: MouseEvent): void {
    const element = this.dialog().nativeElement;
    if (event.target === element) {
      element.close();
    }
  }
}
