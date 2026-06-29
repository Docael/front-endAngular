import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack">
      <div *ngFor="let t of toast.toasts()"
           class="toast"
           [class.toast-success]="t.type === 'success'"
           [class.toast-error]="t.type === 'error'"
           [class.toast-info]="t.type === 'info'">
        <span class="dot"></span>
        <span class="msg">{{ t.message }}</span>
        <button class="close" (click)="toast.dismiss(t.id)">&times;</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-stack { position: fixed; top: 1rem; right: 1rem; z-index: 1000;
      display: flex; flex-direction: column; gap: .6rem; max-width: 360px; }
    .toast { display:flex; align-items:center; gap:.6rem; background:#fff;
      border:1px solid var(--border); border-left-width:4px; border-radius:10px;
      padding:.8rem 1rem; box-shadow: var(--shadow); animation: slide .2s ease; }
    .toast-success { border-left-color: var(--accent); }
    .toast-error   { border-left-color: var(--coral); }
    .toast-info    { border-left-color: var(--indigo); }
    .dot { width:8px; height:8px; border-radius:50%; background: var(--muted); flex:0 0 auto; }
    .toast-success .dot { background: var(--accent); }
    .toast-error .dot   { background: var(--coral); }
    .toast-info .dot    { background: var(--indigo); }
    .msg { flex:1; font-size:.88rem; }
    .close { border:none; background:none; font-size:1.2rem; cursor:pointer; color:var(--muted); line-height:1; }
    @keyframes slide { from { transform: translateX(20px); opacity:0; } to { transform:none; opacity:1; } }
  `]
})
export class ToastComponent {
  toast = inject(ToastService);
}
