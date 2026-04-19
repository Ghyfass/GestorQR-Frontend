import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_URL } from '../config';
export interface ItemInventario {
  id: number;
  nombre: string;
  categoria: string;
  categoria_id?: number;
  estado: string;
  responsable: string;
  hash_actual: string;
  fecha_creacion: string;
  fecha_ultima_actualizacion: string;
}

export interface InventarioResponse {
  ok: boolean;
  data: ItemInventario[];
}

@Injectable({ providedIn: 'root' })
export class InventarioService {

  private apiUrl = `${API_URL}/inventario`;

  constructor(private http: HttpClient) {}

  getInventario(rol: string, usuario_actual: string) {
    const params = new HttpParams()
      .set('rol', rol)
      .set('usuario_actual', usuario_actual);
    return this.http.get<InventarioResponse>(this.apiUrl, { params });
  }

  createInventario(data: any) {
    return this.http.post<any>(this.apiUrl, data);
  }

  updateInventario(id: number, data: any) {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data);
  }

  deleteInventario(id: number, usuario_logueado: string) {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, {
      body: { usuario_logueado }
    });
  }

  getQR(id: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}/qr`);
  }
}
