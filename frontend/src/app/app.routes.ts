import type { Routes } from '@angular/router';

/** One lazy route per feature. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'members' },
  { path: 'members', loadChildren: () => import('./features/members/members.routes').then((m) => m.MEMBER_ROUTES) },
  { path: 'books', loadChildren: () => import('./features/books/books.routes').then((m) => m.BOOK_ROUTES) },
  {
    path: 'categories',
    loadChildren: () => import('./features/categories/categories.routes').then((m) => m.CATEGORY_ROUTES),
  },
  { path: 'loans', loadChildren: () => import('./features/loans/loans.routes').then((m) => m.LOAN_ROUTES) },
  { path: '**', redirectTo: 'members' },
];