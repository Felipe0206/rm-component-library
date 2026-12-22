import { Directive, ElementRef, inject } from '@angular/core';

/**
 * Hides an image that fails to load instead of showing the browser's broken-image icon and alt
 * text. The space is kept, so whatever the container draws behind it (initials, a tint) shows.
 */
@Directive({
  selector: 'img[appImageFallback]',
  host: { '(error)': 'hide()' },
})
export class ImageFallbackDirective {
  private readonly image = inject<ElementRef<HTMLImageElement>>(ElementRef);

  protected hide(): void {
    this.image.nativeElement.classList.add('invisible');
  }
}
