import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../servicios/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  // En SSR (servidor) no existe sessionStorage; la validación real ocurre en el navegador
  if (typeof window === 'undefined') {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);

  // Verificamos en el servicio si existe el token en sessionStorage
  if (authService.isLoggedIn()) {
    return true;
  }

  // Si no está logueado, redirigimos al login y bloqueamos el acceso
  return router.createUrlTree(['/login']);
};
