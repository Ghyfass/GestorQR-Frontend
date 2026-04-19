import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HistorialService, HistorialItem } from '../../core/services/historial';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './historial.html'
})
export class HistorialComponent implements OnInit {
  items = signal<HistorialItem[]>([]);
  responsables = signal<string[]>([]);
  cargando = signal(true);

  filtroAnio = signal('');
  filtroMes = signal('');
  filtroResponsable = signal('');
  busqueda = signal('');

  anios = ['2024', '2025', '2026'];
  meses = [
    { valor: '1', nombre: 'Enero' }, { valor: '2', nombre: 'Febrero' },
    { valor: '3', nombre: 'Marzo' }, { valor: '4', nombre: 'Abril' },
    { valor: '5', nombre: 'Mayo' }, { valor: '6', nombre: 'Junio' },
    { valor: '7', nombre: 'Julio' }, { valor: '8', nombre: 'Agosto' },
    { valor: '9', nombre: 'Septiembre' }, { valor: '10', nombre: 'Octubre' },
    { valor: '11', nombre: 'Noviembre' }, { valor: '12', nombre: 'Diciembre' }
  ];

  constructor(private historialService: HistorialService) {}

  ngOnInit() {
    this.cargar();
    this.historialService.getResponsables().subscribe({
      next: (res) => this.responsables.set(res.data)
    });
  }

  cargar() {
    this.cargando.set(true);
    this.historialService.getHistorial({
      anio: this.filtroAnio() || undefined,
      mes: this.filtroMes() || undefined,
      responsable: this.filtroResponsable() || undefined
    }).subscribe({
      next: (res) => { this.items.set(res.data); this.cargando.set(false); },
      error: () => this.cargando.set(false)
    });
  }

  aplicarFiltros() { this.cargar(); }

  limpiarFiltros() {
    this.filtroAnio.set('');
    this.filtroMes.set('');
    this.filtroResponsable.set('');
    this.busqueda.set('');
    this.cargar();
  }

  itemsFiltrados() {
    const q = this.busqueda().toLowerCase();
    if (!q) return this.items();
    return this.items().filter(i =>
      i.producto_nombre?.toLowerCase().includes(q) ||
      i.nombre_usuario?.toLowerCase().includes(q)
    );
  }

  colorAccion(accion: string) {
    switch (accion) {
      case 'INSERT': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'UPDATE': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'DELETE': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  }

  labelAccion(accion: string) {
    switch (accion) {
      case 'INSERT': return 'Creación';
      case 'UPDATE': return 'Edición';
      case 'DELETE': return 'Eliminación';
      default: return accion;
    }
  }
}
