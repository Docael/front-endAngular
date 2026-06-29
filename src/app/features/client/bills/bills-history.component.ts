import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Transaction } from '../../../core/models/models';
import { SessionService } from '../../../core/services/session.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-bills-history',
  standalone: true,
  imports: [CommonModule, RouterLink, XofPipe, LoaderComponent],
  template: `
    <div class="container">
      <div class="head">
        <div>
          <h1>Historique des paiements</h1>
          <p class="muted">Vos reglements de factures et services.</p>
        </div>
        <a routerLink="/bills/current" class="btn btn-ghost btn-sm">Factures du mois</a>
      </div>

      <div class="card" style="margin-top:1.2rem;">
        <app-loader *ngIf="loading()"></app-loader>
        <div class="table-wrap" *ngIf="!loading()">
          <table>
            <thead>
              <tr><th>Reference</th><th>Description</th><th>Date</th><th class="right">Montant</th><th class="right">Frais</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of payments()">
                <td><code>{{ t.transactionId }}</code></td>
                <td>{{ t.description }}</td>
                <td>{{ t.date | date:'dd/MM/yyyy HH:mm' }}</td>
                <td class="right">{{ t.amount | xof }}</td>
                <td class="right muted">{{ t.fees | xof }}</td>
              </tr>
              <tr *ngIf="!payments().length"><td colspan="5" class="empty">Aucun paiement enregistre.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .head { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
    code { font-size:.8rem; color: var(--indigo); }
  `]
})
export class BillsHistoryComponent implements OnInit {
  private api = inject(WalletApiService);
  private session = inject(SessionService);

  loading = signal(true);
  private txs = signal<Transaction[]>([]);
  payments = computed(() => this.txs().filter(t => t.type === 'PAYMENT'));

  ngOnInit() {
    this.api.getTransactions(this.session.phone()!).subscribe({
      next: (list) => { this.txs.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
