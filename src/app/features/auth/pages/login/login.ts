import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
  selector: 'login',
  imports: [ButtonModule], // Importamos el botón de PrimeNG
  templateUrl: './login.html'
})
export default class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Este método se conectará luego a Azure AD (MSAL)
  loginWithMicrosoft() {
    this.authService.login(); // Ejecuta el Mock que hicimos antes

    // Una vez logueado, lo enviamos a la raíz (que cargará el Layout y el Dashboard)
    this.router.navigate(['/']);
  }
}
