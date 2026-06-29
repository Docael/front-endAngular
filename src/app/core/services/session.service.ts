import { Injectable, computed, signal } from '@angular/core';

export type Role = 'client' | 'agent' | null;

/**
 * Session minimaliste (pas d'auth backend) : un client s'identifie par son numero,
 * un agent ouvre l'espace guichet. L'etat est conserve via des signals + localStorage.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly KEY = 'badwallet_session';

  readonly role = signal<Role>(null);
  readonly phone = signal<string | null>(null);

  readonly isClient = computed(() => this.role() === 'client');
  readonly isAgent = computed(() => this.role() === 'agent');
  readonly isLoggedIn = computed(() => this.role() !== null);

  constructor() { this.restore(); }

  loginClient(phone: string) {
    this.role.set('client');
    this.phone.set(phone);
    this.persist();
  }

  loginAgent() {
    this.role.set('agent');
    this.phone.set(null);
    this.persist();
  }

  logout() {
    this.role.set(null);
    this.phone.set(null);
    localStorage.removeItem(this.KEY);
  }

  private persist() {
    localStorage.setItem(this.KEY, JSON.stringify({ role: this.role(), phone: this.phone() }));
  }

  private restore() {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) { return; }
    try {
      const s = JSON.parse(raw);
      this.role.set(s.role ?? null);
      this.phone.set(s.phone ?? null);
    } catch {
      localStorage.removeItem(this.KEY);
    }
  }
}
