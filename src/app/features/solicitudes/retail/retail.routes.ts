import { Routes } from '@angular/router';

export const RetailRoutes: Routes =[
  {
    path: '', // Esta es la ruta /solicitudes/retail
    loadComponent: () => import('./pages/retail-listar/retail-listar').then(m => m.RetailListar),
    title: ' Hub Logístico'
  },
  {
    path: 'nuevo', // Esta será /solicitudes/retail/nuevo
    loadComponent: () => import('./pages/retail-create/retail-create').then(m => m.RetailCreate),
    title: 'Nuevo Pedido | Hub Logístico'
  }
];

export default RetailRoutes;
