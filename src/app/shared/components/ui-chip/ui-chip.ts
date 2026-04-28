import { CommonModule } from '@angular/common';
import { Component,input } from '@angular/core';

@Component({
  selector: 'app-ui-chip',
  imports: [CommonModule],
  template: `
    <div [ngClass]="getThemeClasses()"
         class="inline-flex items-center justify-center px-1.5 py-0.5 rounded border shadow-sm transition-colors cursor-default">
      <span [ngClass]="getTextClasses()" class="text-[11px] font-bold leading-none tracking-wide">
        {{ label() }}
      </span>
    </div>
  `
})
export class UiChip {
  label = input.required<string>();
  theme = input<'blue' | 'gray'>('gray'); // 'gray' por defecto

  getThemeClasses() {
    return this.theme() === 'blue'
      ? 'border-blue-100 bg-blue-50/50 hover:bg-blue-100/50'
      : 'border-slate-200/80 bg-slate-50 hover:bg-slate-100/50';
  }

  getTextClasses() {
    return this.theme() === 'blue' ? 'text-blue-700' : 'text-slate-600';
  }
}
