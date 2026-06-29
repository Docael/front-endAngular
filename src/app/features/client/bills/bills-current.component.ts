import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Facture } from '../../../core/models/models';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { BillingApiService } from '../../../core/services/billing-api.service';
import { SessionService } from '../../../core/services/session.service';
import { ToastService } from '../../../core/services/toast.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-bills-current',
  standalone: true,
  imports: [CommonModule, RouterLink, XofPipe, LoaderComponent],
  template: `
    <div class="container">
      <div class="head">
        <div>
          <h1>Factures du mois</h1>
          <p class="muted">Selectionnez les factures impayees et reglez-les en un clic.</p>
        </div>
        <a routerLink="/bills/history" class="btn btn-ghost btn-sm">Historique des paiements</a>
      </div>

      <div class="card" style="margin-top:1.2rem;">
        <div class="filters">
          <div class="field" style="margin:0;">
            <label>Fournisseur</label>
            <select [value]="filter()" (change)="onFilter($event)">
              <option value="">Tous</option>
              <option *ngFor="let p of providers()" [value]="p">{{ p }}</option>
            </select>
          </div>
          <div class="spacer"></div>
          <button class="btn btn-ghost btn-sm" (click)="load()">Rafraichir</button>
        </div>

        <app-loader *ngIf="loading()" label="Chargement des factures..."></app-loader>

        <div class="table-wrap" *ngIf="!loading()">
          <table>
            <thead>
              <tr>
                <th style="width:42px;"></th>
                <th>Reference</th>
                <th>Fournisseur</th>
                <th>Periode</th>
                <th class="right">Montant</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let f of visible()">
                <td>
                  <input type="checkbox" [disabled]="f.status === 'PAID'"
                         [checked]="selected().has(f.reference)" (change)="toggle(f)">
                </td>
                <td><code>{{ f.reference }}</code></td>
                <td>{{ f.serviceName }}</td>
                <td>{{ f.month }}/{{ f.year }}</td>
                <td class="right">{{ f.amount | xof }}</td>
                <td>
                  <span class="badge" [class.badge-pending]="f.status==='PENDING'" [class.badge-success]="f.status==='PAID'">
                    {{ f.status === 'PAID' ? 'Payee' : 'Impayee' }}
                  </span>
                </td>
              </tr>
              <tr *ngIf="!visible().length">
                <td colspan="6" class="empty">Aucune facture pour ce filtre.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="paybar" *ngIf="selected().size">
        <span><strong>{{ selected().size }}</strong> facture(s) — total : <strong>{{ total() | xof }}</strong></span>
        <button class="btn btn-accent" [disabled]="paying()" (click)="pay()">
          {{ paying() ? 'Paiement...' : 'Payer la selection' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .head { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
    .filters { display:flex; align-items:flex-end; gap:1rem; margin-bottom:1rem; }
    .filters .field { min-width: 200px; }
    .paybar { position: sticky; bottom: 1rem; margin-top:1.2rem; display:flex; align-items:center;
      justify-content:space-between; gap:1rem; background: var(--navy); color:#fff;
      padding:.9rem 1.2rem; border-radius:12px; box-shadow: var(--shadow); }
    code { font-size:.82rem; color: var(--indigo); }
  `]
})
export class BillsCurrentComponent implements OnInit {
  private billing = inject(BillingApiService);
  private api = inject(WalletApiService);
  private session = inject(SessionService);
  private store = inject(BalanceStore);
  private toast = inject(ToastService);

  loading = signal(true);
  paying = signal(false);
  factures = signal<Facture[]>([]);
  filter = signal<string>('');
  selected = signal<Set<string>>(new Set());

  providers = computed(() => Array.from(new Set(this.factures().map(f => f.serviceName))).sort());
  visible = computed(() => {
    const f = this.filter();
    return f ? this.factures().filter(x => x.serviceName === f) : this.factures();
  });
  total = computed(() =>
    this.factures().filter(f => this.selected().has(f.reference)).reduce((s, f) => s + f.amount, 0));

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.selected.set(new Set());
    this.billing.getCurrent(this.session.phone()!).subscribe({
      next: (list) => { this.factures.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onFilter(e: Event) { this.filter.set((e.target as HTMLSelectElement).value); }

  toggle(f: Facture) {
    const next = new Set(this.selected());
    next.has(f.reference) ? next.delete(f.reference) : next.add(f.reference);
    this.selected.set(next);
  }

  pay() {
    const refs = Array.from(this.selected());
    if (!refs.length) { return; }
    const service = this.filter() || this.factures().find(f => f.reference === refs[0])?.serviceName;
    this.paying.set(true);
    this.api.payFactures({
      phoneNumber: this.session.phone()!,
      serviceName: service,
      factureReferences: refs
    }).subscribe({
      next: () => {
        this.paying.set(false);
        this.toast.success('Factures payees avec succes.');
        this.store.refresh(this.session.phone()!);
        this.load();
      },
      error: () => this.paying.set(false)
    });
  }
}
