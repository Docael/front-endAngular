import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Numero senegalais : 9 chiffres commencant par 7 (ex 770000001),
 * avec prefixe +221 / 221 optionnel.
 */
export function phoneValidator(): ValidatorFn {
  const re = /^(?:\+?221)?7\d{8}$/;
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '').toString().trim();
    if (!value) { return null; }
    return re.test(value) ? null : { phone: true };
  };
}

/**
 * Empeche de saisir un numero egal a celui de l'expediteur (transfert vers soi-meme).
 * `current` est une fonction afin de toujours lire la valeur a jour.
 */
export function notSamePhoneValidator(current: () => string | null): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '').toString().trim();
    if (!value || !current()) { return null; }
    return value === current() ? { samePhone: true } : null;
  };
}
