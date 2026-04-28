import { Injectable, signal, computed } from '@angular/core';

// Interfaz limpia para nuestro usuario corporativo
export interface CorporativeUser {
  name: string;
  email: string;
  roles: string[]; // Aquí mapearemos si es Comercial, PAD, etc.
  accessToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // 1. El estado de la sesión es un Signal protegido
  private currentUserSignal = signal<CorporativeUser | null>(null);

  // 2. Computed signals para consumo del resto de la app (UI, Guards)
  public readonly currentUser = this.currentUserSignal.asReadonly();
  public readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);

  // (Opcional) Computed rápido para extraer el rol principal
  public readonly primaryRole = computed(() => {
    const user = this.currentUserSignal();
    return user?.roles.length ? user.roles[0] : null;
  });

  // Métodos que luego conectaremos a la librería de Microsoft (MSAL)
  login() {
    // TODO: Implementar msalService.loginPopup() o loginRedirect()
    // Por ahora, para avanzar en el desarrollo, inyectamos un MOCK
    this.currentUserSignal.set({
      name: 'ALEXANDER DAVID BAUTISTA GRANDA', // Tu cuenta de O365
      email: 'abautista@graiman.com',
      roles: ['Comercial'], // Mockeamos el rol inicial para probar Última Milla
      accessToken: 'mock-jwt-token'
    });
  }

  logout() {
    // TODO: Implementar msalService.logout()
    this.currentUserSignal.set(null);
  }
}
