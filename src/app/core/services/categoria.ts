import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../config';
export interface Categoria {
  id: number;
  nombre: string;
  total_items: number;
}

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private apiUrl = `${API_URL}/categorias`;
  constructor(private http: HttpClient) {}

  getCategorias() {
    return this.http.get<{ ok: boolean; data: Categoria[] }>(this.apiUrl);
  }
  createCategoria(nombre: string) {
    return this.http.post<any>(this.apiUrl, { nombre });
  }
  updateCategoria(id: number, nombre: string) {
    return this.http.put<any>(`${this.apiUrl}/${id}`, { nombre });
  }
  deleteCategoria(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
