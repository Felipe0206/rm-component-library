import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonComponent } from 'ui-lib';
import { ThemeService } from './core/services/theme.service';
import { ToastComponent } from './shared/toast/toast.component';

/** App shell: header with navigation and theme switch, routed page, footer and toasts. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ButtonComponent, ToastComponent],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly theme = inject(ThemeService);

  protected readonly links = [
    { path: '/', label: 'Explorer', exact: true },
    { path: '/components', label: 'Components', exact: false },
  ];
}
