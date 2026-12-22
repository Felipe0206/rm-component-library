import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LogEntry } from './doc.models';

/** Shows the last outputs emitted by a playground component. */
@Component({
  selector: 'app-event-log',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <div class="rounded-xl border-2 border-ui-border bg-[#15181d] px-4 py-3 font-mono text-[12.5px] text-white/85">
      <p class="mb-1.5 font-ui-label text-[11px] font-bold uppercase tracking-widest text-white/45">Outputs</p>
      <ol class="space-y-1" aria-live="polite">
        @for (entry of entries(); track entry.id) {
          <li class="log-in truncate"><span class="text-[#ffd479]">({{ entry.name }})</span> {{ entry.payload }}</li>
        } @empty {
          <li class="text-white/45">Interact with the component to see its outputs.</li>
        }
      </ol>
    </div>
  `,
})
export class EventLogComponent {
  /** Most recent events first. */
  readonly entries = input.required<readonly LogEntry[]>();
}
