import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, Facture } from '../models/models';

/**
 * Appels vers /api/external/factures/* (proxy du wallet vers le payment-service).
 */
@Injectable({ providedIn: 'root' })
export class BillingApiService {
  private readonly BASE = 'http://localhost:8080/api/external/factures';

  constructor(private http: HttpClient) {}

  /** Factures du mois courant pour un numero, filtrables par fournisseur (unite). */
  getCurrent(phone: string, unite?: string): Observable<Facture[]> {
    let params = new HttpParams().set('phone', phone);
    if (unite) { params = params.set('unite', unite); }
    return this.http.get<ApiResponse<Facture[]>>(`${this.BASE}/current`, { params }).pipe(map(r => r.data));
  }

  /** Factures sur une periode (dates ISO yyyy-MM-dd). */
  getPeriode(phone: string, start: string, end: string): Observable<Facture[]> {
    const params = new HttpParams().set('phone', phone).set('start', start).set('end', end);
    return this.http.get<ApiResponse<Facture[]>>(`${this.BASE}/periode`, { params }).pipe(map(r => r.data));
  }
}
