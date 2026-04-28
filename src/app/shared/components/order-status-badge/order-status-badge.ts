import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-order-status-badge',
  imports: [CommonModule],
  template: `
  <div class="inline-flex items-center justify-center gap-1.5 px-2 py-1 rounded-md border shadow-sm bg-white"
         [ngClass]="obtenerEstiloEstado(estado())">
      <div class="w-1.5 h-1.5 rounded-full bg-current shrink-0"></div>
      <span class="text-[9px] font-extrabold uppercase tracking-widest mt-px leading-none">
        {{ estado() }}
      </span>
    </div>
    `,
})
export class OrderStatusBadge {
  estado = input.required<string>();

  obtenerEstiloEstado(estado: string): string {
    const estilos: Record<string, string> = {
      'Pendiente': 'bg-slate-100 text-slate-700 border-slate-200',
      'Aprobado': 'bg-blue-50 text-blue-700 border-blue-100',
      // ... (agrega aquí todos tus demás estados)
    };
    return estilos[estado] || 'bg-slate-100 text-slate-700 border-slate-200';
  }
}
