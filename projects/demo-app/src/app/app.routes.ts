import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Explorer · Rick & Morty',
    loadComponent: () => import('./features/explorer/explorer.page').then((m) => m.ExplorerPage),
  },
  {
    path: 'components',
    title: 'Components · Rick & Morty',
    loadComponent: () => import('./features/showcase/showcase.page').then((m) => m.ShowcasePage),
  },
  { path: '**', redirectTo: '' },
];
