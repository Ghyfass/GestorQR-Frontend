import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html'
})
export class LoginComponent {

  usuario  = signal('');
  password = signal('');
  error    = signal('');
  cargando = signal(false);
  mostrarPassword = signal(false);

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    if (!this.usuario() || !this.password()) {
      this.error.set('Completa todos los campos');
      return;
    }

    this.cargando.set(true);
    this.error.set('');

    this.authService.login(this.usuario(), this.password()).subscribe({
      next: (res) => {
        if (res.ok) {
          // Admin va al dashboard, los demás al inventario
          const destino = res.data.rol === 'admin' ? '/dashboard' : '/inventario';
          this.router.navigate([destino]);
        }
      },
      error: () => {
        this.error.set('Usuario o contraseña incorrectos');
        this.cargando.set(false);
      }
    });
  }
}
