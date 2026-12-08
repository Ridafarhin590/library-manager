import type { Routes } from '@angular/router';

export const BOOK_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./components/book-list-page.component').then((m) => m.BookListPageComponent) },
  { path: 'new', loadComponent: () => import('./components/book-form-page.component').then((m) => m.BookFormPageComponent) },
  { path: ':id', loadComponent: () => import('./components/book-form-page.component').then((m) => m.BookFormPageComponent) },
];