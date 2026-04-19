import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaService, Categoria } from '../../core/services/categoria';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categorias.html'
})
export class CategoriasComponent implements OnInit {
  categorias = signal<Categoria[]>([]);
  cargando = signal(true);
  busqueda = signal('');
  mostrarModal = signal(false);
  modoEdicion = signal(false);
  guardando = signal(false);
  error = signal('');
  categoriaSeleccionada = signal<Categoria | null>(null);
  nombreForm = signal('');

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.cargando.set(true);
    this.categoriaService.getCategorias().subscribe({
      next: (res) => { this.categorias.set(res.data); this.cargando.set(false); },
      error: () => this.cargando.set(false)
    });
  }

  filtradas = computed(() => {
    const q = this.busqueda().toLowerCase();
    if (!q) return this.categorias();
    return this.categorias().filter(c => c.nombre.toLowerCase().includes(q));
  });

  abrirCrear() {
    this.modoEdicion.set(false);
    this.nombreForm.set('');
    this.error.set('');
    this.mostrarModal.set(true);
  }

  abrirEditar(cat: Categoria) {
    this.modoEdicion.set(true);
    this.categoriaSeleccionada.set(cat);
    this.nombreForm.set(cat.nombre);
    this.error.set('');
    this.mostrarModal.set(true);
  }

  cerrarModal() { this.mostrarModal.set(false); }

  guardar() {
    if (!this.nombreForm().trim()) { this.error.set('El nombre es requerido'); return; }
    this.guardando.set(true);
    const obs = this.modoEdicion()
      ? this.categoriaService.updateCategoria(this.categoriaSeleccionada()!.id, this.nombreForm())
      : this.categoriaService.createCategoria(this.nombreForm());

    obs.subscribe({
      next: () => { this.cerrarModal(); this.cargar(); this.guardando.set(false); },
      error: (err) => { this.error.set(err.error?.error || 'Error al guardar'); this.guardando.set(false); }
    });
  }

  eliminar(cat: Categoria) {
    if (!confirm(`¿Eliminar la categoría "${cat.nombre}"?`)) return;
    this.categoriaService.deleteCategoria(cat.id).subscribe({
      next: () => this.cargar(),
      error: (err) => alert(err.error?.error || 'No se puede eliminar')
    });
  }
}
