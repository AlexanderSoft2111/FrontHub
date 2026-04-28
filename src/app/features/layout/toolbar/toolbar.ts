import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AvatarModule } from 'primeng/avatar';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';

import { AuthService } from '../../../core/auth/auth.service';
import { MenuItem } from 'primeng/api';
import { LayoutService } from '../layout.service';

@Component({
  selector: 'app-toolbar',
  imports: [InputTextModule, IconFieldModule, InputIconModule, AvatarModule, MenuModule],
  templateUrl: './toolbar.html',
})
export class Toolbar {
  authService = inject(AuthService);
  layoutService = inject(LayoutService);
  private router = inject(Router);

  menuItems: MenuItem[] = [
    { label: 'Mi Perfil', icon: 'pi pi-user' },
    { label: 'Configuración', icon: 'pi pi-cog' },
    { separator: true },
    {
      label: 'Cerrar Sesión',
      icon: 'pi pi-sign-out',
      command: () => {
        this.authService.logout();
        this.router.navigate(['/login']);
      }
    }
  ];
}
