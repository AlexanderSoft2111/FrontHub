import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Si el signal dice que está autenticado, pasa.
  if (authService.isAuthenticated()) {
    return true;
  }

  // Si no, lo mandamos a una pantalla de Login pública
  return router.parseUrl('/login');
};
