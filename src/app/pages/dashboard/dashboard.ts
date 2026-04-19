import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../core/config';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html'
})
export class DashboardComponent implements OnInit {
  stats = signal<any>(null);
  cargando = signal(true);

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any>(`${API_URL}/inventario/stats`).subscribe({
      next: (res) => { this.stats.set(res.data); this.cargando.set(false); },
      error: () => this.cargando.set(false)
    });
  }
}
