import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Transaction, TransactionType } from '../../../core/models/models';
import { SessionService } from '../../../core/services/session.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';
import { PhonePipe } from '../../../shared/pipes/phone.pipe';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, XofPipe, PhonePipe, LoaderComponent],
  template: `
    <div class="container">
      <h1>Historique des transactions</h1>
      <p class="muted">Tous les mouvements de votre compte.</p>

      <div class="card" style="margin-top:1.2rem;">
        <div class="filters">
          <div class="field" style="margin:0;">
            <label>Type</label>
            <select [(ngModel)]="typeFilter">
              <option value="">Tous</option>
              <option value="DEPOSIT">Depot</option>
              <option value="WITHDRAW">Retrait</option>
              <option value="TRANSFER">Transfert</option>
              <option value="PAYMENT">Paiement</option>
            </select>
          </div>
          <div class="field" style="margin:0;">
            <label>Du</label>
            <input type="date" [(ngModel)]="startDate">
          </div>
          <div class="field" style="margin:0;">
            <label>Au</label>
            <input type="date" [(ngModel)]="endDate">
          </div>
          <div class="spacer"></div>
          <button class="btn btn-ghost btn-sm" (click)="reset()">Reinitialiser</button>
        </div>

        <app-loader *ngIf="loading()"></app-loader>

        <div class="table-wrap" *ngIf="!loading()">
          <table>
            <thead>
              <tr><th>Reference</th><th>Type</th><th>Date</th><th>De / Vers</th><th class="right">Montant</th><th class="right">Frais</th><th>Statut</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of filtered()">
                <td><code>{{ t.transactionId }}</code></td>
                <td><span class="badge" [ngClass]="typeClass(t.type)">{{ label(t.type) }}</span></td>
                <td>{{ t.date | date:'dd/MM/yyyy HH:mm' }}</td>
                <td class="muted">
                  <span *ngIf="t.senderPhone">de {{ t.senderPhone | phone }}</span>
                  <span *ngIf="t.receiverPhone"> → {{ t.receiverPhone | phone }}</span>
                </td>
                <td class="right">{{ t.amount | xof }}</td>
                <td class="right muted">{{ t.fees | xof }}</td>
                <td><span class="badge badge-success" *ngIf="t.status==='SUCCESS'">Reussie</span>
                    <span class="badge badge-failed" *ngIf="t.status==='FAILED'">Echouee</span>
                    <span class="badge badge-pending" *ngIf="t.status==='PENDING'">En cours</span></td>
              </tr>
              <tr *ngIf="!filtered().length"><td colspan="7" class="empty">Aucune transaction.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters { display:flex; align-items:flex-end; gap:1rem; margin-bottom:1rem; flex-wrap:wrap; }
    code { font-size:.78rem; color: var(--indigo); }
  `]
})
export class TransactionsComponent implements OnInit {
  private api = inject(WalletApiService);
  private session = inject(SessionService);

  loading = signal(true);
  private txs = signal<Transaction[]>([]);

  // ngModel bindings
  typeFilter = '';
  startDate = '';
  endDate = '';

  // re-evaluation via getters wrapped in a computed-like method
  /** Methode (et non computed) : reevaluee a chaque cycle pour reagir aux filtres ngModel. */
  filtered(): Transaction[] {
    return this.txs().filter(t => {
      if (this.typeFilter && t.type !== this.typeFilter) { return false; }
      const d = (t.date ?? '').substring(0, 10);
      if (this.startDate && d < this.startDate) { return false; }
      if (this.endDate && d > this.endDate) { return false; }
      return true;
    });
  }

  ngOnInit() {
    this.api.getTransactions(this.session.phone()!).subscribe({
      next: (list) => { this.txs.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  reset() { this.typeFilter = ''; this.startDate = ''; this.endDate = ''; }

  label(t: TransactionType) {
    return { DEPOSIT: 'Depot', WITHDRAW: 'Retrait', TRANSFER: 'Transfert', PAYMENT: 'Paiement' }[t];
  }
  typeClass(t: TransactionType) {
    return { DEPOSIT: 'badge-deposit', WITHDRAW: 'badge-withdraw', TRANSFER: 'badge-transfer', PAYMENT: 'badge-payment' }[t];
  }
}
