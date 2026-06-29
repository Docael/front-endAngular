import { Injectable, signal } from '@angular/core';
import { WalletApiService } from './wallet-api.service';

/**
 * State du solde courant (Signals). Le Header s'y abonne pour s'actualiser
 * automatiquement apres chaque operation, sans rechargement de page.
 */
@Injectable({ providedIn: 'root' })
export class BalanceStore {
  readonly balance = signal<number>(0);
  readonly currency = signal<string>('XOF');

  constructor(private api: WalletApiService) {}

  refresh(phone: string) {
    this.api.getBalance(phone).subscribe({
      next: (b) => { this.balance.set(b.balance); this.currency.set(b.currency); },
      error: () => { /* erreur deja affichee par l'intercepteur */ }
    });
  }

  reset() {
    this.balance.set(0);
    this.currency.set('XOF');
  }
}
