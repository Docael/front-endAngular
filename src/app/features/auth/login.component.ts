import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { SessionService } from '../../core/services/session.service';
import { BalanceStore } from '../../core/services/balance-store.service';
import { ToastService } from '../../core/services/toast.service';
import { phoneValidator } from '../../core/validators/phone.validator';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  template: `
    <div class="auth">
      <div class="auth-card card">
        <div class="brand">
          <span class="logo">B</span>
          <h1>Bad<span class="accent">Wallet</span></h1>
        </div>
        <p class="muted">Choisissez votre espace pour continuer.</p>

        <div class="tabs">
          <button class="tab" [class.on]="mode() === 'client'" (click)="mode.set('client')">Espace Client</button>
          <button class="tab" [class.on]="mode() === 'agent'" (click)="mode.set('agent')">Agent de guichet</button>
        </div>

        <!-- Client -->
        <form *ngIf="mode() === 'client'" [formGroup]="form" (ngSubmit)="loginClient()">
          <div class="field">
            <label>Numero de telephone</label>
            <input type="text" formControlName="phone" placeholder="770000001"
                   [class.invalid]="form.controls.phone.invalid && form.controls.phone.touched">
            <div class="hint" *ngIf="form.controls.phone.touched && form.controls.phone.hasError('phone')">
              Numero invalide (ex : 770000001).
            </div>
          </div>
          <app-loader *ngIf="loading()" label="Verification..."></app-loader>
          <button type="submit" class="btn btn-primary btn-block" [disabled]="form.invalid || loading()">
            Acceder a mon compte
          </button>
          <p class="tip muted">Astuce : seed les donnees depuis l'espace Agent, puis connectez-vous avec 770000001.</p>
        </form>

        <!-- Agent -->
        <div *ngIf="mode() === 'agent'">
          <p class="muted small">L'espace guichet permet de creer, lister et crediter/debiter les portefeuilles.</p>
          <button class="btn btn-accent btn-block" (click)="loginAgent()">Ouvrir l'espace guichet</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth { min-height: 100vh; display:grid; place-items:center; padding:1.5rem;
      background: radial-gradient(1200px 500px at 50% -10%, #21306b, var(--navy)); }
    .auth-card { width:100%; max-width:420px; }
    .brand { display:flex; align-items:center; gap:.6rem; }
    .brand h1 { font-size:1.5rem; } .accent { color: var(--accent); }
    .logo { width:40px; height:40px; border-radius:11px; display:grid; place-items:center; font-weight:800; color:#fff;
      background: linear-gradient(135deg, var(--indigo), var(--accent)); }
    .tabs { display:flex; gap:.4rem; margin:1.2rem 0; background:#f0f2f8; padding:.3rem; border-radius:11px; }
    .tab { flex:1; border:none; background:none; padding:.6rem; border-radius:8px; font-family:inherit; font-weight:600;
      cursor:pointer; color:var(--muted); }
    .tab.on { background:#fff; color:var(--indigo); box-shadow: var(--shadow-sm); }
    .tip, .small { font-size:.78rem; margin-top:.8rem; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private api = inject(WalletApiService);
  private session = inject(SessionService);
  private store = inject(BalanceStore);
  private toast = inject(ToastService);
  private router = inject(Router);

  mode = signal<'client' | 'agent'>('client');
  loading = signal(false);

  form = this.fb.nonNullable.group({
    phone: ['', [Validators.required, phoneValidator()]]
  });

  loginClient() {
    if (this.form.invalid) { return; }
    const phone = this.form.controls.phone.value.trim();
    this.loading.set(true);
    this.api.findByPhone(phone).subscribe({
      next: () => {
        this.loading.set(false);
        this.session.loginClient(phone);
        this.store.refresh(phone);
        this.toast.success('Bienvenue sur BadWallet !');
        this.router.navigate(['/dashboard']);
      },
      error: () => { this.loading.set(false); /* toast gere par l'intercepteur */ }
    });
  }

  loginAgent() {
    this.session.loginAgent();
    this.router.navigate(['/admin/wallets']);
  }
}
