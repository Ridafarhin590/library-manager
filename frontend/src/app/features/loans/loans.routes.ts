import type { Routes } from '@angular/router';

export const LOAN_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./components/issue-page.component').then((m) => m.IssuePageComponent) },
  { path: 'return', loadComponent: () => import('./components/return-page.component').then((m) => m.ReturnPageComponent) },
];