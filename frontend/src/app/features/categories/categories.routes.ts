import type { Routes } from '@angular/router';

export const CATEGORY_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./components/category-page.component').then((m) => m.CategoryPageComponent) },
];