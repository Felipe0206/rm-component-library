import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardComponent, CardElevation } from './card.component';

@Component({
  imports: [CardComponent],
  template: `
    <ui-card title="Rick Sanchez" [subtitle]="subtitle()" [elevation]="elevation()" (headerClicked)="headerClicks.set(headerClicks() + 1)">
      <p class="body">Projected body</p>
      <button uiCardFooter class="footer-action">Close</button>
    </ui-card>
  `,
})
class HostComponent {
  readonly subtitle = signal<string | null>('Human · Male');
  readonly elevation = signal<CardElevation>('raised');
  readonly headerClicks = signal(0);
}

describe('CardComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  const element = (): HTMLElement => fixture.nativeElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('renders the title and subtitle in the header', () => {
    const header = element().querySelector('article button');
    expect(header?.textContent).toContain('Rick Sanchez');
    expect(header?.textContent).toContain('Human · Male');
  });

  it('does not render the subtitle when it is null', () => {
    fixture.componentInstance.subtitle.set(null);
    fixture.detectChanges();

    expect(element().querySelector('article button p')).toBeNull();
  });

  it('projects the body and the footer slot', () => {
    expect(element().querySelector('.body')?.textContent).toBe('Projected body');
    expect(element().querySelector('.footer-action')).not.toBeNull();
  });

  it('emits headerClicked when the header is clicked', () => {
    element().querySelector<HTMLButtonElement>('article button')?.click();
    expect(fixture.componentInstance.headerClicks()).toBe(1);
  });

  it('changes the container style with the elevation', () => {
    const article = (): string => element().querySelector('article')?.className ?? '';
    const raised = article();

    fixture.componentInstance.elevation.set('flat');
    fixture.detectChanges();

    expect(article()).not.toBe(raised);
  });
});
