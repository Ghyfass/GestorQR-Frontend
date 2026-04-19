import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../config';

export interface Usuario {
  id: number;
  nombre: string;
  rol: string;
  activo: number;
  fecha_desactivacion: string | null;
}

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private apiUrl = `${API_URL}/usuarios`;
  constructor(private http: HttpClient) {}

  getUsuarios() {
    return this.http.get<{ ok: boolean; data: Usuario[] }>(this.apiUrl);
  }
  createUsuario(data: { nombre: string; password: string; rol: string }) {
    return this.http.post<any>(this.apiUrl, data);
  }
  updateUsuario(id: number, data: any) {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data);
  }
  deleteUsuario(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
