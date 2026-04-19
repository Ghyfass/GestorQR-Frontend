import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../config';
export interface ItemScan {
  id: number;
  nombre: string;
  categoria: string;
  estado: string;
  responsable_nombre: string;
  hash_actual: string;
  fecha_creacion: string;
  fecha_ultima_actualizacion: string;
}

@Injectable({ providedIn: 'root' })
export class ScanService {
  private apiUrl = `${API_URL}/scan`;

  constructor(private http: HttpClient) {}

  getItemPorHash(hash: string) {
    return this.http.get<{ ok: boolean; data: ItemScan }>(`${this.apiUrl}/${hash}`);
  }

  registrarScan(hash: string) {
    return this.http.post<{ ok: boolean; mensaje: string }>(`${this.apiUrl}/${hash}/registrar`, {});
  }
}
