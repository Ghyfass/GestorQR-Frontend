import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_URL } from '../config';
export interface HistorialItem {
  id: number;
  fecha_modificacion: string;
  fecha_formateada: string;
  accion: string;
  nombre_usuario: string;
  inventario_id: number;
  producto_nombre: string;
  producto_estado: string;
  categoria_nombre: string;
  responsable_nombre: string;
}

@Injectable({ providedIn: 'root' })
export class HistorialService {
  private apiUrl = `${API_URL}/historial`;
  constructor(private http: HttpClient) {}

  getHistorial(filtros: { anio?: string; mes?: string; responsable?: string }) {
    let params = new HttpParams();
    if (filtros.anio) params = params.set('anio', filtros.anio);
    if (filtros.mes) params = params.set('mes', filtros.mes);
    if (filtros.responsable) params = params.set('responsable', filtros.responsable);
    return this.http.get<{ ok: boolean; data: HistorialItem[] }>(this.apiUrl, { params });
  }

  getResponsables() {
    return this.http.get<{ ok: boolean; data: string[] }>(`${this.apiUrl}/responsables`);
  }
}
