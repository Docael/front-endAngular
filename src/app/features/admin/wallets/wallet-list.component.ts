import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Wallet } from '../../../core/models/models';
import { ToastService } from '../../../core/services/toast.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { phoneValidator } from '../../../core/validators/phone.validator';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { PhonePipe } from '../../../shared/pipes/phone.pipe';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-wallet-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, XofPipe, PhonePipe, LoaderComponent],
  template: `
    <div class="container">
      <div class="head">
        <div><h1>Portefeuilles</h1><p class="muted">Gestion operationnelle des comptes clients.</p></div>
        <div class="row">
          <button class="btn btn-ghost btn-sm" (click)="seed()" [disabled]="seeding()">
            {{ seeding() ? 'Injection...' : 'Injecter donnees demo' }}
          </button>
          <button class="btn btn-primary btn-sm" (click)="showCreate.set(!showCreate())">
            {{ showCreate() ? 'Fermer' : '+ Nouveau portefeuille' }}
          </button>
        </div>
      </div>

      <!-- Creation -->
      <div class="card" *ngIf="showCreate()" style="margin-top:1.2rem;">
        <div class="card-title"><h2>Creer un portefeuille</h2></div>
        <form [formGroup]="createForm" (ngSubmit)="create()" class="grid grid-2">
          <div class="field">
            <label>Telephone</label>
            <input formControlName="phoneNumber" placeholder="771112233"
                   [class.invalid]="cc('phoneNumber').invalid && cc('phoneNumber').touched">
            <div class="hint" *ngIf="cc('phoneNumber').touched && cc('phoneNumber').hasError('phone')">Numero invalide.</div>
          </div>
          <div class="field">
            <label>Email</label>
            <input formControlName="email" placeholder="client@ism.sn"
                   [class.invalid]="cc('email').invalid && cc('email').touched">
            <div class="hint" *ngIf="cc('email').touched && cc('email').hasError('email')">Email invalide.</div>
          </div>
          <div class="field">
            <label>Solde initial (XOF)</label>
            <input type="number" formControlName="initialBalance" min="0" placeholder="0">
          </div>
          <div class="field">
            <label>Devise</label>
            <input formControlName="currency" placeholder="XOF">
          </div>
          <div style="grid-column:1/-1;">
            <button class="btn btn-accent" type="submit" [disabled]="createForm.invalid || creating()">
              {{ creating() ? 'Creation...' : 'Creer le portefeuille' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Recherche + detail -->
      <div class="card" style="margin-top:1.2rem;">
        <div class="card-title"><h2>Rechercher un client</h2></div>
        <div class="row">
          <input class="search" [value]="query()" (input)="onQuery($event)" placeholder="Numero de telephone (ex 770000001)">
          <button class="btn btn-primary" (click)="search()">Rechercher</button>
        </div>

        <div class="detail" *ngIf="found() as w">
          <div class="detail-grid">
            <div><span class="dl">Telephone</span><strong>{{ w.phoneNumber | phone }}</strong></div>
            <div><span class="dl">Code</span><strong>{{ w.code }}</strong></div>
            <div><span class="dl">Email</span><strong>{{ w.email }}</strong></div>
            <div><span class="dl">Solde</span><strong class="text-accent">{{ w.balance | xof }}</strong></div>
          </div>

          <div class="grid grid-2" style="margin-top:1rem;">
            <form [formGroup]="depositForm" (ngSubmit)="deposit(w)">
              <h4>Depot</h4>
              <div class="field">
                <label>Montant</label>
                <input type="number" formControlName="amount" min="1" placeholder="10000">
              </div>
              <div class="field">
                <label>Methode</label>
                <select formControlName="paymentMethod">
                  <option value="ESPECES">Especes</option>
                  <option value="WAVE">Wave</option>
                  <option value="ORANGE_MONEY">Orange Money</option>
                  <option value="CARTE_BANCAIRE">Carte bancaire</option>
                </select>
              </div>
              <button class="btn btn-accent btn-block" type="submit" [disabled]="depositForm.invalid">Crediter</button>
            </form>

            <form [formGroup]="withdrawForm" (ngSubmit)="withdraw(w)">
              <h4>Retrait</h4>
              <div class="field">
                <label>Montant</label>
                <input type="number" formControlName="amount" min="1" placeholder="5000">
              </div>
              <button class="btn btn-danger btn-block" type="submit" [disabled]="withdrawForm.invalid" style="margin-top:2.65rem;">Debiter</button>
            </form>
          </div>
        </div>
      </div>

      <!-- Listing paginee -->
      <div class="card" style="margin-top:1.2rem;">
        <div class="card-title">
          <h2>Tous les portefeuilles</h2>
          <span class="muted">{{ wallets().length }} compte(s)</span>
        </div>
        <app-loader *ngIf="loading()"></app-loader>
        <div class="table-wrap" *ngIf="!loading()">
          <table>
            <thead>
              <tr><th>Telephone</th><th>Email</th><th>Code</th><th class="right">Solde</th><th>Devise</th><th>Cree le</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let w of page()">
                <td>{{ w.phoneNumber | phone }}</td>
                <td>{{ w.email }}</td>
                <td><code>{{ w.code }}</code></td>
                <td class="right">{{ w.balance | xof }}</td>
                <td>{{ w.currency }}</td>
                <td class="muted">{{ w.createdAt | date:'dd/MM/yyyy' }}</td>
              </tr>
              <tr *ngIf="!wallets().length"><td colspan="6" class="empty">Aucun portefeuille. Cliquez sur « Injecter donnees demo ».</td></tr>
            </tbody>
          </table>
        </div>

        <div class="pager" *ngIf="totalPages() > 1">
          <button class="btn btn-ghost btn-sm" [disabled]="pageIndex() === 0" (click)="prev()">Precedent</button>
          <span class="muted">Page {{ pageIndex() + 1 }} / {{ totalPages() }}</span>
          <button class="btn btn-ghost btn-sm" [disabled]="pageIndex() >= totalPages() - 1" (click)="next()">Suivant</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .head { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
    .search { flex:1; min-width:240px; padding:.7rem .85rem; border:1px solid var(--border); border-radius:10px; font-family:inherit; font-size:.95rem; }
    .detail { margin-top:1.2rem; padding-top:1.2rem; border-top:1px solid var(--border); }
    .detail-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:1rem; }
    .dl { display:block; font-size:.74rem; text-transform:uppercase; letter-spacing:.04em; color:var(--muted); }
    h4 { margin-bottom:.6rem; }
    .pager { display:flex; align-items:center; justify-content:center; gap:1rem; margin-top:1rem; }
    code { font-size:.8rem; color:var(--indigo); }
  `]
})
export class WalletListComponent implements OnInit {
  private api = inject(WalletApiService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  loading = signal(true);
  seeding = signal(false);
  creating = signal(false);
  showCreate = signal(false);

  wallets = signal<Wallet[]>([]);
  found = signal<Wallet | null>(null);
  query = signal('');

  // pagination cote client (le backend renvoie la liste complete)
  pageIndex = signal(0);
  readonly pageSize = 10;
  totalPages = computed(() => Math.max(1, Math.ceil(this.wallets().length / this.pageSize)));
  page = computed(() => {
    const start = this.pageIndex() * this.pageSize;
    return this.wallets().slice(start, start + this.pageSize);
  });

  createForm = this.fb.nonNullable.group({
    phoneNumber: ['', [Validators.required, phoneValidator()]],
    email: ['', [Validators.required, Validators.email]],
    initialBalance: [0, [Validators.min(0)]],
    currency: ['XOF']
  });

  depositForm = this.fb.nonNullable.group({
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
    paymentMethod: ['ESPECES']
  });

  withdrawForm = this.fb.nonNullable.group({
    amount: [null as number | null, [Validators.required, Validators.min(1)]]
  });

  cc(name: 'phoneNumber' | 'email' | 'initialBalance' | 'currency') { return this.createForm.controls[name]; }

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.loading.set(true);
    this.api.findAll().subscribe({
      next: (list) => { this.wallets.set(list); this.pageIndex.set(0); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onQuery(e: Event) { this.query.set((e.target as HTMLInputElement).value); }

  search() {
    const phone = this.query().trim();
    if (!phone) { return; }
    this.api.findByPhone(phone).subscribe({
      next: (w) => this.found.set(w),
      error: () => this.found.set(null)
    });
  }

  create() {
    if (this.createForm.invalid) { return; }
    this.creating.set(true);
    this.api.create(this.createForm.getRawValue()).subscribe({
      next: () => {
        this.creating.set(false);
        this.toast.success('Portefeuille cree.');
        this.createForm.reset({ phoneNumber: '', email: '', initialBalance: 0, currency: 'XOF' });
        this.showCreate.set(false);
        this.loadAll();
      },
      error: () => this.creating.set(false)
    });
  }

  deposit(w: Wallet) {
    if (this.depositForm.invalid) { return; }
    const { amount, paymentMethod } = this.depositForm.getRawValue();
    this.api.deposit(w.phoneNumber, { amount: amount!, paymentMethod }).subscribe({
      next: () => { this.toast.success('Depot effectue.'); this.depositForm.reset({ amount: null, paymentMethod: 'ESPECES' }); this.refreshAfterOp(w.phoneNumber); }
    });
  }

  withdraw(w: Wallet) {
    if (this.withdrawForm.invalid) { return; }
    const { amount } = this.withdrawForm.getRawValue();
    this.api.withdraw({ phoneNumber: w.phoneNumber, amount: amount! }).subscribe({
      next: () => { this.toast.success('Retrait effectue.'); this.withdrawForm.reset({ amount: null }); this.refreshAfterOp(w.phoneNumber); }
    });
  }

  seed() {
    this.seeding.set(true);
    this.api.seed().subscribe({
      next: () => { this.seeding.set(false); this.toast.success('Donnees de demonstration injectees.'); this.loadAll(); },
      error: () => this.seeding.set(false)
    });
  }

  prev() { if (this.pageIndex() > 0) { this.pageIndex.update(i => i - 1); } }
  next() { if (this.pageIndex() < this.totalPages() - 1) { this.pageIndex.update(i => i + 1); } }

  private refreshAfterOp(phone: string) {
    this.loadAll();
    this.api.findByPhone(phone).subscribe({ next: (w) => this.found.set(w) });
  }
}
