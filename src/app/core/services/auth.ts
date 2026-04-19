import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { API_URL } from '../config';
export interface Usuario {
  id: number;
  nombre: string;
  rol: string;
}

export interface LoginResponse {
  ok: boolean;
  token: string;
  data: Usuario;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${API_URL}/auth`;

  // ✅ Signals — estado reactivo moderno de Angular 21
  private _usuario = signal<Usuario | null>(this.cargarUsuarioLocal());
  private _token = signal<string | null>(localStorage.getItem('token'));

  // Computed públicos (solo lectura)
  usuario = computed(() => this._usuario());
  token   = computed(() => this._token());
  estaLogueado = computed(() => !!this._token());
  esAdmin      = computed(() => this._usuario()?.rol === 'admin');

  constructor(private http: HttpClient, private router: Router) {}

  // =============================================
  // LOGIN
  // =============================================
  login(usuario: string, password: string) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { usuario, password })
      .pipe(
        tap(res => {
          if (res.ok) {
            localStorage.setItem('token', res.token);
            localStorage.setItem('usuario', JSON.stringify(res.data));
            this._token.set(res.token);
            this._usuario.set(res.data);
          }
        })
      );
  }

  // =============================================
  // LOGOUT
  // =============================================
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this._token.set(null);
    this._usuario.set(null);
    this.router.navigate(['/login']);
  }

  // =============================================
  // HELPERS
  // =============================================
  getToken(): string | null {
    return this._token();
  }

  private cargarUsuarioLocal(): Usuario | null {
    const stored = localStorage.getItem('usuario');
    return stored ? JSON.parse(stored) : null;
  }
}
