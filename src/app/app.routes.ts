import { Routes } from '@angular/router';
import { agentGuard, clientGuard } from './core/guards/role.guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },

  // ---- Espace Client ----
  {
    path: 'dashboard',
    canActivate: [clientGuard],
    loadComponent: () => import('./features/client/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'transfer',
    canActivate: [clientGuard],
    loadComponent: () => import('./features/client/transfer/transfer.component').then(m => m.TransferComponent)
  },
  {
    path: 'transactions',
    canActivate: [clientGuard],
    loadComponent: () => import('./features/client/transactions/transactions.component').then(m => m.TransactionsComponent)
  },
  { path: 'bills', pathMatch: 'full', redirectTo: 'bills/current' },
  {
    path: 'bills/current',
    canActivate: [clientGuard],
    loadComponent: () => import('./features/client/bills/bills-current.component').then(m => m.BillsCurrentComponent)
  },
  {
    path: 'bills/history',
    canActivate: [clientGuard],
    loadComponent: () => import('./features/client/bills/bills-history.component').then(m => m.BillsHistoryComponent)
  },

  // ---- Espace Agent ----
  {
    path: 'admin/wallets',
    canActivate: [agentGuard],
    loadComponent: () => import('./features/admin/wallets/wallet-list.component').then(m => m.WalletListComponent)
  },

  { path: '**', redirectTo: 'login' }
];
