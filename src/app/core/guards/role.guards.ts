import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../services/session.service';

export const clientGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (session.isClient() && session.phone()) { return true; }
  router.navigate(['/login']);
  return false;
};

export const agentGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (session.isAgent()) { return true; }
  router.navigate(['/login']);
  return false;
};
