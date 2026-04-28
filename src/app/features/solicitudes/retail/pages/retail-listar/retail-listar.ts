import { Component, inject, OnInit, OnDestroy, signal, DestroyRef, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';

// Importaciones de PrimeNG para el CRUD
import { TableLazyLoadEvent } from 'primeng/table';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { FileUploadModule } from 'primeng/fileupload';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';
import { ChipModule } from 'primeng/chip';
import { SkeletonModule } from 'primeng/skeleton';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TooltipModule } from 'primeng/tooltip';
import { AvatarModule } from 'primeng/avatar';

// Servicios de PrimeNG requeridos
import { MessageService, ConfirmationService, MenuItem } from 'primeng/api';

// Ajusta las rutas según tu estructura exacta

import { RetailService } from '../../services/retail-service';
import { PedidoResumen } from '../../models/retail.models';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BadgeModule } from 'primeng/badge';
import { UiChip } from "../../../../../shared/components/ui-chip/ui-chip";
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-retail-listar',
  imports: [
    FormsModule, CommonModule, TableModule, ButtonModule, TagModule,
    ToastModule, ToolbarModule, ConfirmDialogModule, DialogModule,
    SelectModule, FileUploadModule, IconFieldModule, InputIconModule,
    InputTextModule, MenuModule, ChipModule, SkeletonModule, DatePickerModule, MultiSelectModule, AvatarModule, TooltipModule, BadgeModule,
    DatePipe, DecimalPipe, CardModule,
    UiChip,
    RouterLink
],
  providers: [MessageService, ConfirmationService],
  templateUrl: './retail-listar.html',
})
export class RetailListar implements OnInit {

  private retailService = inject(RetailService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroyRef = inject(DestroyRef); // <--- Reemplaza a ngOnDestroy

// ==========================================
  // ESTADO DE LA VISTA (SIGNALS)
  // ==========================================
  pedidos = signal<PedidoResumen[]>([]);
  selectedPedidos = signal<PedidoResumen[]>([]);
  totalRecords = signal<number>(0);
  loading = signal<boolean>(true);
  facets = signal<Record<string, number>>({});

  // ==========================================
  // ESTADO DE PAGINACIÓN Y BÚSQUEDA (SIGNALS)
  // ==========================================
  currentPage = signal<number>(1);
  currentLimit = signal<number>(10);
  currentSearch = signal<string>('');
  currentFechas = signal<Date[] | null>(null);
  currentEstados = signal<string[]>([]);

  // Añade este Computed Signal para transformar las facetas para el dropdown
estadosDisponibles = computed(() => {
  const currentFacets = this.facets();

  // Transformamos el objeto { "Pendiente": 12, "Aprobado": 5 } en un arreglo para PrimeNG
  return Object.keys(currentFacets).map(estadoKey => ({
    label: estadoKey,
    value: estadoKey,
    count: currentFacets[estadoKey] // Usaremos esto en el HTML para mostrar el badge
  }));
});

  // 2. Computed Signal para saber si hay algún filtro activo y mostrar el botón de limpiar
  hasFiltrosActivos = computed(() => {
    return this.currentSearch().trim().length > 0 ||
           this.currentEstados().length > 0 ||
           (this.currentFechas() !== null && this.currentFechas()!.length > 0);
  });

  // ¡NUEVO!: Signal para manejar las opciones del menú de forma dinámica
  opcionesMenu = signal<MenuItem[]>([]);

  // Mantenemos Subject para el debounce del input (RxJS es el rey para eventos en el tiempo)
  searchSubject = new Subject<string>();

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================
  ngOnInit() {
    this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef) // <--- Angular limpia la suscripción automáticamente
    ).subscribe((searchValue) => {
      this.currentSearch.set(searchValue);
      this.currentPage.set(1); // Reseteamos a la página 1
      this.fetchPedidos();
    });
  }

  // ==========================================
  // LÓGICA DE TABLA (PrimeNG Lazy Load)
  // ==========================================
  loadPedidos(event: TableLazyLoadEvent) {
    const first = event.first || 0;
    const rows = event.rows || 10;

    this.currentPage.set(Math.floor(first / rows) + 1);
    this.currentLimit.set(rows);

    this.fetchPedidos();
  }

  // 3. Método para disparar la búsqueda cuando cambian Fechas o Estados
  onFiltrosAvanzadosChange() {
    this.currentPage.set(1);
    this.fetchPedidos(); // Al llamar fetchPedidos(), debes enviar las fechas y estados a tu retailService
  }

  // 4. Método para resetear todo
  limpiarFiltros() {
    this.currentSearch.set('');
    this.currentFechas.set(null);
    this.currentEstados.set([]);

    // Reseteamos el input text visualmente
    const searchInput = document.querySelector('input[placeholder^="Buscar"]') as HTMLInputElement;
    if (searchInput) searchInput.value = '';

    this.onFiltrosAvanzadosChange();
  }

fetchPedidos() {
    this.loading.set(true);

    // 1. Preparar Estados (de array a string separado por comas)
    const estadosActivos = this.currentEstados();
    const estadoParam = estadosActivos.length > 0 ? estadosActivos.join(',') : undefined;

    // 2. Preparar Fechas (neutralizando la zona horaria para enviar YYYY-MM-DD exacto)
    let fechaInicioParam: string | undefined;
    let fechaFinParam: string | undefined;

    const rangoFechas = this.currentFechas();
    if (rangoFechas && rangoFechas.length > 0) {
      if (rangoFechas[0]) {
        const d1 = new Date(rangoFechas[0].getTime() - (rangoFechas[0].getTimezoneOffset() * 60000));
        fechaInicioParam = d1.toISOString().split('T')[0];
      }
      if (rangoFechas[1]) {
        const d2 = new Date(rangoFechas[1].getTime() - (rangoFechas[1].getTimezoneOffset() * 60000));
        fechaFinParam = d2.toISOString().split('T')[0];
      }
    }

    // 3. Llamar al servicio con TODOS los filtros
    this.retailService.obtenerPedidosPaginados({
      page: this.currentPage(),
      limit: this.currentLimit(),
      search: this.currentSearch().trim() || undefined,
      estado: estadoParam,
      fechaInicio: fechaInicioParam,
      fechaFin: fechaFinParam
    }).subscribe({
      next: (response) => {
        this.pedidos.set(response.data);
        this.totalRecords.set(response.meta.totalItems);

        // ¡NUEVO! Guardamos las facetas
        if (response.facets) {
           this.facets.set(response.facets);
        }

        this.loading.set(false);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los pedidos.' });
        this.loading.set(false);
      }
    });
  }
  onGlobalSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchSubject.next(target.value);
  }

  // ==========================================
  // ACCIONES Y NAVEGACIÓN
  // ==========================================


  verDetalle(pedido: PedidoResumen) {
    this.router.navigate(['../detalle', pedido.pedido], { relativeTo: this.router.routerState.root.firstChild });
  }

  editPedido(pedido: PedidoResumen) {
    if (pedido.estado !== 'Pendiente' && pedido.estado !== 'Rechazado') {
      this.messageService.add({
        severity: 'warn',
        summary: 'Acción no permitida',
        detail: 'Solo se pueden editar pedidos en estado Pendiente o Rechazado.'
      });
      return;
    }
    this.router.navigate(['../editar', pedido.pedido], { relativeTo: this.router.routerState.root.firstChild });
  }

  // ¡NUEVO!: Eliminar un solo pedido (desde el menú)
  deletePedido(pedido: PedidoResumen) {
    this.confirmationService.confirm({
      message: `¿Está seguro que desea eliminar el pedido #${pedido.pedido}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Pedido eliminado lógicamente' });
        this.fetchPedidos();
      }
    });
  }

  deleteSelectedPedidos() {
    this.confirmationService.confirm({
      message: '¿Está seguro que desea eliminar los pedidos seleccionados?',
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Pedidos eliminados lógicamente' });
        this.selectedPedidos.set([]); // Limpiamos la selección
        this.fetchPedidos();
      }
    });
  }

  exportCSV() {
    this.messageService.add({ severity: 'info', summary: 'Exportación', detail: 'Generando archivo Excel...' });
  }

  // 3. LÓGICA DE PRESENTACIÓN
  obtenerEstiloEstado(estado: string): string {
    if (!estado) return 'bg-surface-container-high text-on-surface-variant';

    const estadoNormalizado = estado.trim().charAt(0).toUpperCase() + estado.trim().slice(1).toLowerCase();

    const estilos: Record<string, string> = {
      'Pendiente': 'bg-slate-100 text-slate-700 border border-slate-200',
      'Aprobado': 'bg-blue-50 text-blue-700 border border-blue-100',
      'Rechazado': 'bg-red-50 text-red-700 border border-red-100',
      'Coordinado': 'bg-indigo-50 text-indigo-700 border border-indigo-100',
      'Enviado': 'bg-amber-50 text-amber-700 border border-amber-100',
      'Descargando': 'bg-cyan-50 text-cyan-700 border border-cyan-100',
      'Entregado': 'bg-emerald-50 text-emerald-700 border border-emerald-100',
      'Cancelado': 'bg-zinc-100 text-zinc-500 border border-zinc-200'
    };

    return estilos[estadoNormalizado] || 'bg-surface-container-high text-on-surface-variant';
  }

  // ==========================================
  // ¡NUEVO!: LÓGICA DEL MENÚ DE ACCIONES
  // ==========================================
  abrirMenu(event: Event, menu: any, pedido: PedidoResumen) {
    const esEditable = pedido.estado === 'Pendiente' || pedido.estado === 'Rechazado';

    this.opcionesMenu.set([
      {
        label: 'Ver Detalles',
        icon: 'pi pi-eye',
        linkClass: 'hover:bg-slate-50 text-slate-700 hover:text-blue-600', // Gris, se vuelve azul al hover
        command: () => {
          this.verDetalle(pedido);
          menu.hide(); // Cierra el menú al hacer clic
        }
      },
      {
        label: 'Editar Pedido',
        icon: 'pi pi-pencil',
        disabled: !esEditable,
        linkClass: 'hover:bg-slate-50 text-slate-700 hover:text-amber-600', // Gris, se vuelve ámbar al hover
        command: () => {
          this.editPedido(pedido);
          menu.hide();
        }
      },
      {
        separator: true
      },
      {
        label: 'Cancelar Pedido',
        icon: 'pi pi-trash',
        // ¡Aquí está la magia del rojo!
        // Texto rojo por defecto, fondo rojo muy clarito al hover
        linkClass: 'text-red-500 hover:text-red-700 hover:bg-red-50',
        command: () => {
          this.deletePedido(pedido);
          menu.hide();
        }
      }
    ]);
    menu.toggle(event);
  }

}
