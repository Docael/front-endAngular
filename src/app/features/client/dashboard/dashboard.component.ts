import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Transaction } from '../../../core/models/models';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { SessionService } from '../../../core/services/session.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { BarChartComponent, ChartItem } from '../../../shared/components/bar-chart/bar-chart.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, XofPipe, BarChartComponent, LoaderComponent],
  template: `
    <div class="container">
      <h1>Tableau de bord</h1>
      <p class="muted">Vue d'ensemble de votre portefeuille BadWallet.</p>

      <div class="grid grid-3" style="margin-top:1.2rem;">
        <div class="card stat">
          <span class="stat-label">Solde actuel</span>
          <span class="stat-value accent">{{ store.balance() | xof }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Revenus (depots)</span>
          <span class="stat-value">{{ revenus() | xof }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Depenses</span>
          <span class="stat-value coral">{{ depenses() | xof }}</span>
        </div>
      </div>

      <div class="grid grid-2" style="margin-top:1.2rem;">
        <div class="card">
          <div class="card-title"><h2>Revenus vs Depenses</h2></div>
          <app-loader *ngIf="loading()"></app-loader>
          <app-bar-chart *ngIf="!loading()" [data]="chart()"></app-bar-chart>
        </div>

        <div class="card">
          <div class="card-title"><h2>Raccourcis</h2></div>
          <div class="actions">
            <a routerLink="/transfer" class="action">
              <span class="ic">→</span><div><strong>Transferer</strong><small>Envoyer de l'argent</small></div>
            </a>
            <a routerLink="/bills/current" class="action">
              <span class="ic">⛁</span><div><strong>Payer une facture</strong><small>Factures du mois</small></div>
            </a>
            <a routerLink="/transactions" class="action">
              <span class="ic">≡</span><div><strong>Historique</strong><small>Vos mouvements</small></div>
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stat { display:flex; flex-direction:column; gap:.3rem; }
    .stat-label { font-size:.78rem; text-transform:uppercase; letter-spacing:.04em; color:var(--muted); }
    .stat-value { font-size:1.7rem; font-weight:800; }
    .accent { color: var(--accent-dark); } .coral { color: var(--coral); }
    .actions { display:flex; flex-direction:column; gap:.6rem; }
    .action { display:flex; align-items:center; gap:.8rem; padding:.8rem; border:1px solid var(--border);
      border-radius:11px; transition: background .15s, border .15s; }
    .action:hover { background:#f7f8fd; border-color: var(--indigo); }
    .action .ic { width:38px; height:38px; border-radius:10px; background:#eef0fb; color:var(--indigo);
      display:grid; place-items:center; font-size:1.1rem; font-weight:700; }
    .action small { display:block; color:var(--muted); font-size:.78rem; }
  `]
})
export class DashboardComponent implements OnInit {
  store = inject(BalanceStore);
  private api = inject(WalletApiService);
  private session = inject(SessionService);

  loading = signal(true);
  private txs = signal<Transaction[]>([]);

  revenus = computed(() =>
    this.txs().filter(t => t.type === 'DEPOSIT').reduce((s, t) => s + t.amount, 0));

  depenses = computed(() =>
    this.txs().filter(t => t.type === 'WITHDRAW' || t.type === 'PAYMENT' || t.type === 'TRANSFER')
              .reduce((s, t) => s + t.amount + (t.fees || 0), 0));

  chart = computed<ChartItem[]>(() => [
    { label: 'Revenus', value: this.revenus(), color: 'var(--accent)' },
    { label: 'Depenses', value: this.depenses(), color: 'var(--coral)' }
  ]);

  ngOnInit() {
    const phone = this.session.phone()!;
    this.store.refresh(phone);
    this.api.getTransactions(phone).subscribe({
      next: (list) => { this.txs.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
