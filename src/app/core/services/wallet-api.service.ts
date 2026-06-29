import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  ApiResponse, Balance, DepositRequest, PayFactureRequest, PaymentRequest,
  Transaction, TransferRequest, Wallet, WalletRequest, WithdrawRequest
} from '../models/models';

/**
 * Centralise tous les appels vers /api/wallets/* (BadWallet API, port 8080).
 * Le backend enveloppe ses reponses dans ApiResponse<T> : on extrait .data ici
 * pour que les composants manipulent directement le modele.
 */
@Injectable({ providedIn: 'root' })
export class WalletApiService {
  private readonly BASE = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  create(req: WalletRequest): Observable<Wallet> {
    return this.http.post<ApiResponse<Wallet>>(`${this.BASE}/wallets`, req).pipe(map(r => r.data));
  }

  findAll(): Observable<Wallet[]> {
    return this.http.get<ApiResponse<Wallet[]>>(`${this.BASE}/wallets`).pipe(map(r => r.data));
  }

  findByPhone(phone: string): Observable<Wallet> {
    return this.http.get<ApiResponse<Wallet>>(`${this.BASE}/wallets/${phone}`).pipe(map(r => r.data));
  }

  getBalance(phone: string): Observable<Balance> {
    return this.http.get<ApiResponse<Balance>>(`${this.BASE}/wallets/${phone}/balance`).pipe(map(r => r.data));
  }

  getTransactions(phone: string): Observable<Transaction[]> {
    return this.http.get<ApiResponse<Transaction[]>>(`${this.BASE}/wallets/${phone}/transactions`).pipe(map(r => r.data));
  }

  seed(): Observable<Wallet[]> {
    return this.http.post<ApiResponse<Wallet[]>>(`${this.BASE}/wallets/seed`, {}).pipe(map(r => r.data));
  }

  deposit(phone: string, req: DepositRequest): Observable<Transaction> {
    return this.http.post<ApiResponse<Transaction>>(`${this.BASE}/deposit/${phone}`, req).pipe(map(r => r.data));
  }

  withdraw(req: WithdrawRequest): Observable<Transaction> {
    return this.http.post<ApiResponse<Transaction>>(`${this.BASE}/withdraw`, req).pipe(map(r => r.data));
  }

  transfer(req: TransferRequest): Observable<Transaction> {
    return this.http.post<ApiResponse<Transaction>>(`${this.BASE}/transfer`, req).pipe(map(r => r.data));
  }

  pay(req: PaymentRequest): Observable<Transaction> {
    return this.http.post<ApiResponse<Transaction>>(`${this.BASE}/pay`, req).pipe(map(r => r.data));
  }

  payFactures(req: PayFactureRequest): Observable<Transaction> {
    return this.http.post<ApiResponse<Transaction>>(`${this.BASE}/pay-factures`, req).pipe(map(r => r.data));
  }

  /** Verifie l'existence d'un portefeuille SANS declencher de toast d'erreur (validation async). */
  exists(phone: string): Observable<boolean> {
    const headers = new HttpHeaders({ 'X-Skip-Toast': 'true' });
    return this.http.get<ApiResponse<Wallet>>(`${this.BASE}/wallets/${phone}`, { headers }).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }
}
