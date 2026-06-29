import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, of, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { WalletApiService } from '../services/wallet-api.service';

/**
 * Validateur ASYNCHRONE : verifie que le numero destinataire correspond
 * a un portefeuille existant. Debounce de 400 ms pour limiter les appels.
 */
export function walletExistsValidator(api: WalletApiService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = (control.value ?? '').toString().trim();
    if (!value) { return of(null); }
    return timer(400).pipe(
      switchMap(() => api.exists(value)),
      map(found => (found ? null : { walletNotFound: true }))
    );
  };
}
