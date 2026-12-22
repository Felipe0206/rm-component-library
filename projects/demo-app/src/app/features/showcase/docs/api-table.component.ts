import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ApiKind, ApiRow } from './doc.models';

const KIND_CLASS: Record<ApiKind, string> = {
  input: 'bg-ui-primary/15 text-ui-primary',
  model: 'bg-[#7c3aed]/15 text-[#6d28d9]',
  output: 'bg-[#f59e0b]/20 text-[#92400e]',
  slot: 'bg-ui-foreground/10 text-ui-muted',
};

/** API reference of a component: a table on desktop, stacked entries on phones. */
@Component({
  selector: 'app-api-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <div class="overflow-hidden rounded-2xl border-2 border-ui-border bg-ui-surface shadow-[4px_4px_0_rgb(var(--ui-color-border))]">
      <table class="hidden w-full border-collapse text-left text-sm md:table">
        <caption class="sr-only">{{ caption() }}</caption>
        <thead class="border-b-2 border-ui-border bg-ui-background/60">
          <tr>
            <th scope="col" class="w-[24%] px-4 py-3 font-ui-label text-xs font-bold uppercase tracking-wider">Name</th>
            <th scope="col" class="w-[26%] px-4 py-3 font-ui-label text-xs font-bold uppercase tracking-wider">Type</th>
            <th scope="col" class="w-[14%] px-4 py-3 font-ui-label text-xs font-bold uppercase tracking-wider">Default</th>
            <th scope="col" class="px-4 py-3 font-ui-label text-xs font-bold uppercase tracking-wider">Description</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-ui-border/15">
          @for (row of rows(); track row.name) {
            <tr class="align-top">
              <td class="px-4 py-3">
                <code class="font-mono text-[13px] font-bold">{{ row.name }}</code>
                @if (row.required) {
                  <span class="ml-1 text-ui-danger" title="Required">*</span>
                }
                <span class="mt-1 block">
                  <span class="rounded-md px-1.5 py-0.5 font-ui-label text-[10px] font-bold uppercase tracking-wider" [class]="kindClass[row.kind]">{{ row.kind }}</span>
                </span>
              </td>
              <td class="px-4 py-3"><code class="break-words font-mono text-[12.5px] text-ui-muted">{{ row.type }}</code></td>
              <td class="px-4 py-3"><code class="font-mono text-[12.5px]">{{ row.default ?? '—' }}</code></td>
              <td class="px-4 py-3 leading-relaxed text-ui-muted">{{ row.description }}</td>
            </tr>
          }
        </tbody>
      </table>

      <ul class="divide-y divide-ui-border/15 md:hidden" [attr.aria-label]="caption()">
        @for (row of rows(); track row.name) {
          <li class="space-y-1.5 px-4 py-3.5 text-sm">
            <div class="flex flex-wrap items-center gap-2">
              <code class="font-mono text-[13px] font-bold">{{ row.name }}@if (row.required) {<span class="text-ui-danger">*</span>}</code>
              <span class="rounded-md px-1.5 py-0.5 font-ui-label text-[10px] font-bold uppercase tracking-wider" [class]="kindClass[row.kind]">{{ row.kind }}</span>
            </div>
            <code class="block break-words font-mono text-[12.5px] text-ui-muted">{{ row.type }}@if (row.default) { = {{ row.default }}}</code>
            <p class="leading-relaxed text-ui-muted">{{ row.description }}</p>
          </li>
        }
      </ul>
    </div>
  `,
})
export class ApiTableComponent {
  /** Entries of the table. */
  readonly rows = input.required<readonly ApiRow[]>();

  /** Accessible name of the table. */
  readonly caption = input<string>('API');

  protected readonly kindClass = KIND_CLASS;
}
