import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { BalanceStore } from '../../core/services/balance-store.service';
import { SessionService } from '../../core/services/session.service';
import { PhonePipe } from '../../shared/pipes/phone.pipe';
import { XofPipe } from '../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, XofPipe, PhonePipe],
  template: `
    <header class="hdr">
      <div class="hdr-inner container">
        <a class="brand" [routerLink]="home()">
          <span class="logo">B</span>
          <span>Bad<strong>Wallet</strong></span>
        </a>

        <nav class="nav" *ngIf="session.isClient()">
          <a routerLink="/dashboard" routerLinkActive="active">Tableau de bord</a>
          <a routerLink="/transfer" routerLinkActive="active">Transfert</a>
          <a routerLink="/bills/current" routerLinkActive="active">Factures</a>
          <a routerLink="/transactions" routerLinkActive="active">Historique</a>
        </nav>

        <nav class="nav" *ngIf="session.isAgent()">
          <a routerLink="/admin/wallets" routerLinkActive="active">Portefeuilles</a>
        </nav>

        <div class="spacer"></div>

        <div class="balance" *ngIf="session.isClient()">
          <span class="bl-label">Solde</span>
          <span class="bl-value">{{ store.balance() | xof }}</span>
        </div>

        <div class="user" *ngIf="session.isLoggedIn()">
          <span class="who" *ngIf="session.isClient()">{{ session.phone() | phone }}</span>
          <span class="who" *ngIf="session.isAgent()">Agent guichet</span>
          <button class="btn btn-ghost btn-sm" (click)="logout()">Quitter</button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .hdr { background: var(--navy); color:#fff; position: sticky; top:0; z-index:50; box-shadow: var(--shadow); }
    .hdr-inner { display:flex; align-items:center; gap:1.2rem; padding-top:.9rem; padding-bottom:.9rem; }
    .brand { display:flex; align-items:center; gap:.55rem; font-size:1.15rem; }
    .brand strong { color: var(--accent); }
    .logo { width:32px; height:32px; border-radius:9px; background: linear-gradient(135deg, var(--indigo), var(--accent));
      display:grid; place-items:center; font-weight:800; }
    .nav { display:flex; gap:.3rem; }
    .nav a { padding:.5rem .85rem; border-radius:8px; font-size:.9rem; color:#c9cee8; transition: background .15s, color .15s; }
    .nav a:hover { color:#fff; background: rgba(255,255,255,.08); }
    .nav a.active { color:#fff; background: var(--indigo); }
    .balance { text-align:right; line-height:1.1; margin-right:.4rem; }
    .bl-label { display:block; font-size:.68rem; text-transform:uppercase; letter-spacing:.05em; color:#9aa1c4; }
    .bl-value { font-weight:700; color: var(--accent); }
    .user { display:flex; align-items:center; gap:.7rem; }
    .who { font-size:.82rem; color:#c9cee8; }
    @media (max-width:760px){ .nav{display:none;} }
  `]
})
export class HeaderComponent {
  session = inject(SessionService);
  store = inject(BalanceStore);
  private router = inject(Router);

  home() { return this.session.isAgent() ? '/admin/wallets' : '/dashboard'; }

  logout() {
    this.session.logout();
    this.store.reset();
    this.router.navigate(['/login']);
  }
}
