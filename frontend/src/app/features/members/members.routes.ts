import type { Routes } from '@angular/router';

export const MEMBER_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./components/member-list-page.component').then((m) => m.MemberListPageComponent) },
  { path: 'new', loadComponent: () => import('./components/member-form-page.component').then((m) => m.MemberFormPageComponent) },
  { path: ':id', loadComponent: () => import('./components/member-detail-page.component').then((m) => m.MemberDetailPageComponent) },
  { path: ':id/edit', loadComponent: () => import('./components/member-form-page.component').then((m) => m.MemberFormPageComponent) },
];