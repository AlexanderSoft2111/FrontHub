import { inject, Injectable, signal } from '@angular/core';

// 1. Tipados estrictos (Cero any)
export interface MenuItem {
    label: string;
    icon: string;
    routerLink?: string;
    items?: MenuItem[]; // Para submenús desplegables
}

export interface MenuGroup {
    label: string; // Ej: 'OPERACIONES DE BODEGA'
    items: MenuItem[];
}

@Injectable({
    providedIn: 'root'
})

export class LayoutService {

    // 2. Signal que almacena el estado del menú lateral
  /*     menuData = signal<MenuGroup[]>([
          {
              label: 'SOLICITUDES',
              items: [
                  { label: 'Retail', icon: 'pi pi-map-marker', routerLink: '/last-mile' },
                  { label: 'B2B', icon: 'pi pi-truck', routerLink: '/b2b-dispatch' }
              ]
          },
          {
              label: 'APROBACIONES',
              items: [
                  { label: 'Pendientes', icon: 'pi pi-calendar', routerLink: '/dock-scheduling' },
              ]
          },
          {
              label: 'PLANIFICACIÓN',
              items: [
                  { label: 'Asignar Transporte', icon: 'pi pi-refresh', routerLink: '/replenishment' },
                  { label: 'Tracking', icon: 'pi pi-file', routerLink: '/technical-sheets' }
              ]
          },
          {
              label: 'OPERACIONES',
              items: [
                  { label: 'Alistar', icon: 'pi pi-refresh', routerLink: '/replenishment' },
              ]
          }
      ]); */
menuData = signal<MenuGroup[]>([
    {
        label: 'SOLICITUDES',
        items: [
            // Última milla (cliente final)
            { label: 'Retail', icon: 'pi pi-send', routerLink: '/last-mile' },

            // B2B (andenes / carga programada)
            { label: 'B2B', icon: 'pi pi-calendar-plus', routerLink: '/b2b-dispatch' }
        ]
    },
    {
        label: 'APROBACIONES',
        items: [
            { label: 'Pendientes', icon: 'pi pi-check-circle', routerLink: '/dock-scheduling' },
        ]
    },
    {
        label: 'PLANIFICACIÓN',
        items: [
            { label: 'Asignar Transporte', icon: 'pi pi-truck', routerLink: '/replenishment' },
            { label: 'Tracking', icon: 'pi pi-map-marker', routerLink: '/technical-sheets' }
        ]
    },
    {
        label: 'OPERACIONES',
        items: [
            { label: 'Alistar', icon: 'pi pi-warehouse', routerLink: '/replenishment' },
        ]
    }
]);
    // Signal para controlar si el sidebar está colapsado en móviles
    sidebarVisible = signal<boolean>(false);

    toggleSidebar() {
        this.sidebarVisible.update(visible => !visible);
    }

}
