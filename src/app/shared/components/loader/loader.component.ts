import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loader-wrap">
      <span class="spinner"></span>
      <span class="label" *ngIf="label">{{ label }}</span>
    </div>
  `,
  styles: [`
    .loader-wrap { display:flex; align-items:center; gap:.6rem; justify-content:center; padding:1.5rem; color:var(--muted); }
    .spinner { width:22px; height:22px; border:3px solid var(--border); border-top-color: var(--indigo);
      border-radius:50%; animation: spin .7s linear infinite; }
    .label { font-size:.85rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LoaderComponent {
  @Input() label = '';
}
