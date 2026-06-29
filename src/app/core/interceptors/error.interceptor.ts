import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

/**
 * Gestion globale des erreurs HTTP : affiche un toast contextuel
 * (message metier du backend si present, ex: "Solde insuffisant").
 * Les requetes portant l'entete X-Skip-Toast sont ignorees (validation async).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!req.headers.has('X-Skip-Toast')) {
        const message =
          err?.error?.message ||
          (err.status === 0 ? 'Backend injoignable. Le serveur (port 8080) est-il demarre ?' : err.message) ||
          'Erreur reseau inattendue';
        toast.error(message);
      }
      return throwError(() => err);
    })
  );
};
