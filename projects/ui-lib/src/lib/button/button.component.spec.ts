import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { Mock } from 'vitest';
import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let fixture: ComponentFixture<ButtonComponent>;
  let clicked: Mock<() => void>;

  const button = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');

  beforeEach(() => {
    fixture = TestBed.createComponent(ButtonComponent);
    fixture.componentRef.setInput('label', 'Open portal');
    clicked = vi.fn<() => void>();
    fixture.componentInstance.clicked.subscribe(clicked);
    fixture.detectChanges();
  });

  it('renders the label', () => {
    expect(button().textContent).toContain('Open portal');
  });

  it('emits clicked when the button is active', () => {
    button().click();
    expect(clicked).toHaveBeenCalledTimes(1);
  });

  it('does not emit clicked while disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    button().click();

    expect(button().disabled).toBe(true);
    expect(clicked).not.toHaveBeenCalled();
  });

  it('shows a spinner and does not emit clicked while loading', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    button().click();

    expect(button().querySelector('svg.animate-spin')).not.toBeNull();
    expect(button().getAttribute('aria-busy')).toBe('true');
    expect(clicked).not.toHaveBeenCalled();
  });

  it('applies different styles for each variant', () => {
    const classesFor = (variant: string): string => {
      fixture.componentRef.setInput('variant', variant);
      fixture.detectChanges();
      return button().className;
    };

    const primary = classesFor('primary');
    const secondary = classesFor('secondary');
    const danger = classesFor('danger');

    expect(primary).toContain('bg-ui-primary');
    expect(danger).toContain('bg-ui-danger');
    expect(new Set([primary, secondary, danger]).size).toBe(3);
  });

  it('uses type="button" by default and accepts submit', () => {
    expect(button().type).toBe('button');

    fixture.componentRef.setInput('type', 'submit');
    fixture.detectChanges();

    expect(button().type).toBe('submit');
  });

  it('keeps the label as accessible name when iconOnly', () => {
    fixture.componentRef.setInput('iconOnly', true);
    fixture.detectChanges();

    expect(button().getAttribute('title')).toBe('Open portal');
  });
});
