import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonComponent, CardComponent } from 'ui-lib';

@Component({
  imports: [RouterOutlet, ButtonComponent, CardComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly clicks = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly headerClicks = signal(0);

  protected onHeaderClicked(): void {
    this.headerClicks.update((count) => count + 1);
  }

  protected onClicked(): void {
    this.clicks.update((count) => count + 1);
  }

  protected simulateLoading(): void {
    this.isLoading.set(true);
    setTimeout(() => this.isLoading.set(false), 2000);
  }
}
