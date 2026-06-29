import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { SessionService } from '../../../core/services/session.service';
import { ToastService } from '../../../core/services/toast.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { notSamePhoneValidator, phoneValidator } from '../../../core/validators/phone.validator';
import { walletExistsValidator } from '../../../core/validators/wallet-exists.validator';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent, XofPipe],
  template: `
    <div class="container narrow">
      <h1>Transfert d'argent</h1>
      <p class="muted">Envoyez de l'argent vers un autre portefeuille BadWallet.</p>

      <div class="card" style="margin-top:1.2rem;">
        <div class="balance-pill">Solde disponible : <strong>{{ store.balance() | xof }}</strong></div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label>Numero du destinataire</label>
            <input type="text" formControlName="receiverPhone" placeholder="770000002"
                   [class.invalid]="ctrl('receiverPhone').invalid && ctrl('receiverPhone').touched">
            <div class="hint" *ngIf="ctrl('receiverPhone').touched && ctrl('receiverPhone').hasError('phone')">Numero invalide.</div>
            <div class="hint" *ngIf="ctrl('receiverPhone').touched && ctrl('receiverPhone').hasError('samePhone')">
              Vous ne pouvez pas transferer vers votre propre numero.
            </div>
            <div class="hint" *ngIf="ctrl('receiverPhone').touched && ctrl('receiverPhone').hasError('walletNotFound')">
              Aucun portefeuille ne correspond a ce numero.
            </div>
            <div class="ok" *ngIf="ctrl('receiverPhone').pending">Verification du destinataire...</div>
            <div class="ok" *ngIf="ctrl('receiverPhone').valid && ctrl('receiverPhone').value">Destinataire valide ✓</div>
          </div>

          <div class="field">
            <label>Montant (XOF)</label>
            <input type="number" formControlName="amount" placeholder="5000" min="1"
                   [class.invalid]="ctrl('amount').invalid && ctrl('amount').touched">
            <div class="hint" *ngIf="ctrl('amount').touched && ctrl('amount').hasError('required')">Montant requis.</div>
            <div class="hint" *ngIf="ctrl('amount').touched && ctrl('amount').hasError('min')">Le montant doit etre superieur a 0.</div>
          </div>

          <div class="field">
            <label>Description (optionnel)</label>
            <input type="text" formControlName="description" placeholder="Remboursement...">
          </div>

          <app-loader *ngIf="loading()" label="Transfert en cours..."></app-loader>
          <button type="submit" class="btn btn-primary btn-block"
                  [disabled]="form.invalid || form.pending || loading()">
            Envoyer
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .narrow { max-width: 560px; }
    .balance-pill { background:#eef0fb; color:var(--indigo); padding:.6rem .9rem; border-radius:10px;
      font-size:.9rem; margin-bottom:1.2rem; display:inline-block; }
  `]
})
export class TransferComponent {
  private fb = inject(FormBuilder);
  private api = inject(WalletApiService);
  private session = inject(SessionService);
  store = inject(BalanceStore);
  private toast = inject(ToastService);

  loading = signal(false);

  form = this.fb.nonNullable.group({
    receiverPhone: ['',
      [Validators.required, phoneValidator(), notSamePhoneValidator(() => this.session.phone())],
      [walletExistsValidator(this.api)]
    ],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
    description: ['']
  });

  ctrl(name: 'receiverPhone' | 'amount' | 'description') { return this.form.controls[name]; }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const sender = this.session.phone()!;
    const { receiverPhone, amount } = this.form.getRawValue();
    this.loading.set(true);
    this.api.transfer({ senderPhone: sender, receiverPhone: receiverPhone.trim(), amount: amount! }).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Transfert effectue avec succes.');
        this.store.refresh(sender);
        this.form.reset({ receiverPhone: '', amount: null, description: '' });
      },
      error: () => this.loading.set(false)
    });
  }
}
