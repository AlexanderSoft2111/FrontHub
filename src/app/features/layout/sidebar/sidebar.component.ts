import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LayoutService } from '../layout.service';
import { AuthService } from '../../../core/auth/auth.service';


@Component({
    selector: 'app-sidebar',
    // Importamos las directivas de enrutamiento nativas de Angular
    imports: [CommonModule, RouterLink, RouterLinkActive],
    templateUrl: './sidebar.component.html'
})
export class SidebarComponent {
    layoutService = inject(LayoutService);
    authService = inject(AuthService);
    router = inject(Router);

    // El motor reactivo a prueba de balas
    isHovered = signal<boolean>(false);

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
