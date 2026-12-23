import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectComponent, SelectOption } from './select.component';

const STATUSES: SelectOption[] = [
  { label: 'Alive', value: 'alive' },
  { label: 'Dead', value: 'dead' },
  { label: 'Unknown', value: 'unknown' },
];

describe('SelectComponent (native mode)', () => {
  let fixture: ComponentFixture<SelectComponent>;
  const select = (): HTMLSelectElement => fixture.nativeElement.querySelector('select');

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectComponent);
    fixture.componentRef.setInput('label', 'Status');
    fixture.componentRef.setInput('placeholder', 'All statuses');
    fixture.componentRef.setInput('options', STATUSES);
    fixture.detectChanges();
  });

  it('renders the label linked to the select', () => {
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
    expect(label.textContent).toContain('Status');
    expect(label.htmlFor).toBe(select().id);
  });

  it('renders the placeholder and every option', () => {
    const texts = Array.from(select().options).map((option) => option.textContent?.trim());
    expect(texts).toEqual(['All statuses', 'Alive', 'Dead', 'Unknown']);
  });

  it('updates the value model and emits the full option on change', () => {
    const emitted = vi.fn<(option: SelectOption) => void>();
    fixture.componentInstance.selectionChange.subscribe(emitted);

    select().value = 'dead';
    select().dispatchEvent(new Event('change'));

    expect(fixture.componentInstance.value()).toBe('dead');
    expect(emitted).toHaveBeenCalledWith({ label: 'Dead', value: 'dead' });
  });

  it('reflects a value set from outside (two-way binding)', () => {
    fixture.componentInstance.value.set('unknown');
    fixture.detectChanges();

    expect(select().value).toBe('unknown');
  });

  it('blocks the control while disabled or loading', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(select().disabled).toBe(true);

    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(select().disabled).toBe(true);
  });

  it('shows the error message and marks the control as invalid', () => {
    fixture.componentRef.setInput('error', 'Could not load the options.');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Could not load the options.');
    expect(select().getAttribute('aria-invalid')).toBe('true');
  });
});
