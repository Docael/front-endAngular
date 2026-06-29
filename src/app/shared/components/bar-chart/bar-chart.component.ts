import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { XofPipe } from '../../pipes/xof.pipe';

export interface ChartItem {
  label: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [CommonModule, XofPipe],
  template: `
    <div class="chart">
      <div class="bar-row" *ngFor="let item of data">
        <div class="bar-head">
          <span class="bar-label">{{ item.label }}</span>
          <span class="bar-value">{{ item.value | xof }}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill"
               [style.width.%]="pct(item.value)"
               [style.background]="item.color"></div>
        </div>
      </div>
      <p class="empty" *ngIf="!data?.length">Aucune donnee a afficher.</p>
    </div>
  `,
  styles: [`
    .chart { display:flex; flex-direction:column; gap:1rem; }
    .bar-head { display:flex; justify-content:space-between; font-size:.85rem; margin-bottom:.35rem; }
    .bar-label { font-weight:600; }
    .bar-value { color: var(--muted); }
    .bar-track { height:12px; background:#eef0f7; border-radius:999px; overflow:hidden; }
    .bar-fill { height:100%; border-radius:999px; transition: width .5s ease; min-width:2px; }
  `]
})
export class BarChartComponent {
  @Input() data: ChartItem[] = [];

  pct(value: number): number {
    const max = Math.max(...this.data.map(d => d.value), 1);
    return Math.round((value / max) * 100);
  }
}
