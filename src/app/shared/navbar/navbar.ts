import { Component, computed, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html'
})
export class NavbarComponent {

  abierto = signal(false);

  constructor(public authService: AuthService) {}

  esAdmin = computed(() => this.authService.esAdmin());
  usuario = computed(() => this.authService.usuario());

  iniciales = computed(() => {
    const nombre = this.authService.usuario()?.nombre || '';
    return nombre.slice(0, 2).toUpperCase();
  });

  toggle() { this.abierto.set(!this.abierto()); }
  cerrar() { this.abierto.set(false); }
  logout() { this.authService.logout(); }
}
