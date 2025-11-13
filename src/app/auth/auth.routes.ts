import { Routes } from '@angular/router';
import { LoginGuard } from './guards/login-guard';

export const authRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
    canActivate: [LoginGuard],
    data: { title: 'Login Page' },
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.component').then(
        (m) => m.RegisterComponent
      ),
    canActivate: [LoginGuard],
    data: { title: 'Register Page' },
  },
];
