import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableComponent } from './table.component';
import { TableAction, TableColumn } from './table.models';

interface Row {
  id: number;
  name: string;
  status: string;
  origin: { name: string };
}

const ROWS: Row[] = [
  { id: 1, name: 'Rick Sanchez', status: 'Alive', origin: { name: 'Earth (C-137)' } },
  { id: 2, name: 'Morty Smith', status: 'Alive', origin: { name: 'unknown' } },
  { id: 47, name: 'Birdperson', status: 'Dead', origin: { name: 'Bird World' } },
];

const COLUMNS: TableColumn<Row>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'status', header: 'Status' },
  { key: 'origin', header: 'Origin', cell: (row) => row.origin.name },
];

describe('TableComponent', () => {
  let fixture: ComponentFixture<TableComponent<Row>>;

  /** The desktop table (the phone layout renders the same data as a list). */
  const table = (): HTMLTableElement => fixture.nativeElement.querySelector('table');
  const bodyRows = (): HTMLTableRowElement[] => Array.from(table().querySelectorAll('tbody tr'));
  const set = (inputs: Partial<Record<string, unknown>>): void => {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent<TableComponent<Row>>(TableComponent);
    set({ columns: COLUMNS, rows: ROWS });
  });

  it('renders one header per column plus the actions column', () => {
    const headers = Array.from(table().querySelectorAll('thead th')).map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Name', 'Status', 'Origin', 'Actions']);
  });

  it('renders the rows, reading nested values with cell()', () => {
    expect(bodyRows().length).toBe(3);
    expect(bodyRows()[0].textContent).toContain('Rick Sanchez');
    expect(bodyRows()[0].textContent).toContain('Earth (C-137)');
  });

  it('shows skeleton rows instead of data while loading', () => {
    set({ loading: true, skeletonRows: 4 });

    expect(bodyRows().length).toBe(4);
    expect(table().textContent).not.toContain('Rick Sanchez');
    expect(table().getAttribute('aria-busy')).toBe('true');
  });

  it('shows the empty message when there are no rows', () => {
    set({ rows: [], emptyMessage: 'No characters in this dimension.' });

    expect(table()).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('No characters in this dimension.');
  });

  it('shows the error state with a retry button that emits retry', () => {
    const retry = vi.fn<() => void>();
    fixture.componentInstance.retry.subscribe(retry);
    set({ errorMessage: 'The portal gun misfired.' });

    const alert: HTMLElement = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('The portal gun misfired.');

    alert.querySelector('button')?.click();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('emits { action, row } for view and delete', () => {
    const actions: TableAction<Row>[] = [];
    fixture.componentInstance.actionTriggered.subscribe((event) => actions.push(event));

    const [view, remove] = Array.from(bodyRows()[2].querySelectorAll('button'));
    view.click();
    remove.click();

    expect(actions).toEqual([
      { action: 'view', row: ROWS[2] },
      { action: 'delete', row: ROWS[2] },
    ]);
  });

  it('hides the actions column when actions is empty', () => {
    set({ actions: [] });

    expect(table().querySelectorAll('thead th').length).toBe(3);
    expect(bodyRows()[0].querySelector('button')).toBeNull();
  });

  it('sorts by a sortable column: ascending, descending, then original order', () => {
    const names = (): string[] => bodyRows().map((row) => row.cells[0].textContent?.trim() ?? '');
    const sortButton = (): HTMLButtonElement => table().querySelector('thead button') as HTMLButtonElement;
    const sorts: unknown[] = [];
    fixture.componentInstance.sortChange.subscribe((sort) => sorts.push(sort));

    sortButton().click();
    fixture.detectChanges();
    expect(names()).toEqual(['Birdperson', 'Morty Smith', 'Rick Sanchez']);
    expect(table().querySelector('th[aria-sort]')?.getAttribute('aria-sort')).toBe('ascending');

    sortButton().click();
    fixture.detectChanges();
    expect(names()).toEqual(['Rick Sanchez', 'Morty Smith', 'Birdperson']);

    sortButton().click();
    fixture.detectChanges();
    expect(names()).toEqual(['Rick Sanchez', 'Morty Smith', 'Birdperson']);
    expect(sorts).toEqual([
      { key: 'name', direction: 'asc' },
      { key: 'name', direction: 'desc' },
      null,
    ]);
  });
});
