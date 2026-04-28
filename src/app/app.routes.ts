import { Routes } from '@angular/router';
import { LayoutComponent } from './features/layout/layout.component';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  // 1. Ruta Pública: Login
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login/login'),
    title: 'Iniciar Sesión | Hub Logístico'
  },

  // 2. Rutas Privadas: Protegidas por Layout y Guard
  {
    path: '',
    component: LayoutComponent, // El cascarón de tu app (Sidebar + Topbar)
    //canActivate: [authGuard],   // Guardián que verifica la sesión
    children: [
      {
        path: 'solicitudes/retail',
        loadChildren: () => import('./features/solicitudes/retail/retail.routes')
      },
      // ... aquí irán las demás features (aprobaciones, planificacion, etc.)
      {
        path: '',
        redirectTo: 'solicitudes/retail', // Temporal: redirección inicial
        pathMatch: 'full'
      }
    ]
  },

  // 3. Ruta de caída (404)
  {
    path: '**',
    redirectTo: 'login'
  }
];
