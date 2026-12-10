import type { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';

/** One lazy route per feature. Every page except login needs a logged-in user. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'members' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'members',
    canActivate: [authGuard],
    loadChildren: () => import('./features/members/members.routes').then((m) => m.MEMBER_ROUTES),
  },
  {
    path: 'books',
    canActivate: [authGuard],
    loadChildren: () => import('./features/books/books.routes').then((m) => m.BOOK_ROUTES),
  },
  {
    path: 'categories',
    canActivate: [authGuard],
    loadChildren: () => import('./features/categories/categories.routes').then((m) => m.CATEGORY_ROUTES),
  },
  {
    path: 'loans',
    canActivate: [authGuard],
    loadChildren: () => import('./features/loans/loans.routes').then((m) => m.LOAN_ROUTES),
  },
  { path: '**', redirectTo: 'members' },
];