import { Component, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-retail-list-toolbar',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, IconFieldModule,
    InputIconModule, InputTextModule, DatePickerModule, MultiSelectModule, TooltipModule
  ],
  templateUrl: './retail-list-toolbar.html'
})
export class RetailListToolbar {
  // Outputs modernos
  onNewOrder = output<void>();
  onFiltersChange = output<{ search: string, dates: Date[] | null, statuses: string[] }>();

  // Estado reactivo
  searchTerm = signal<string>('');
  dateRange = signal<Date[] | null>(null);
  selectedStatuses = signal<string[]>([]);

  statusOptions = [
    { label: 'Solicitado', value: 'SOLICITADO' },
    { label: 'Planificado', value: 'PLANIFICADO' },
    { label: 'En Tránsito', value: 'EN_TRANSITO' },
    { label: 'Entregado', value: 'ENTREGADO' }
  ];

  // Magia Zoneless: Evalúa dinámicamente si hay algún filtro activo
  hasFilters = computed(() => {
    return this.searchTerm().trim().length > 0 ||
           (this.dateRange() !== null && this.dateRange()!.length > 0) ||
           this.selectedStatuses().length > 0;
  });

  // Emisión centralizada
  emitFilters() {
    this.onFiltersChange.emit({
      search: this.searchTerm(),
      dates: this.dateRange(),
      statuses: this.selectedStatuses()
    });
  }

  updateSearch(val: string) {
    this.searchTerm.set(val);
    this.emitFilters();
  }

  updateDateRange(val: Date[]) {
    this.dateRange.set(val);
    this.emitFilters();
  }

  updateStatuses(val: string[]) {
    this.selectedStatuses.set(val);
    this.emitFilters();
  }

  clearFilters() {
    this.searchTerm.set('');
    this.dateRange.set(null);
    this.selectedStatuses.set([]);
    this.emitFilters();
  }
}
