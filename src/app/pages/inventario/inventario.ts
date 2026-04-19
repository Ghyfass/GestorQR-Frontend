import { CategoriaService, Categoria } from '../../core/services/categoria';
import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth';
import { InventarioService, ItemInventario } from '../../core/services/inventario';
import { UsuarioService, Usuario } from '../../core/services/usuario';
import * as QRCode from 'qrcode';
import { APP_URL } from '../../core/config';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventario.html'
})
export class InventarioComponent implements OnInit {

  items = signal<ItemInventario[]>([]);
  usuarios = signal<Usuario[]>([]);
  categorias = signal<Categoria[]>([]);
  cargando = signal(true);
  busqueda = signal('');
  error = signal('');

  // Modal QR
  mostrarQR = signal(false);
  itemSeleccionado = signal<ItemInventario | null>(null);
  qrDataUrl = signal('');

  // Modal crear/editar
  mostrarModal = signal(false);
  modoEdicion = signal(false);
  guardando = signal(false);
  form = signal({
    nombre: '',
    categoria_id: '',
    estado: 'activo',
    responsable_nombre: ''
  });

  constructor(
    public authService: AuthService,
    private inventarioService: InventarioService,
    private categoriaService: CategoriaService,
    private usuarioService: UsuarioService
  ) {}

  ngOnInit() {
    this.cargarInventario();
    this.categoriaService.getCategorias().subscribe({
      next: (res) => this.categorias.set(res.data)
    });
    this.usuarioService.getUsuarios().subscribe({
      next: (res) => this.usuarios.set(res.data)
    });
  }

  cargarInventario() {
    this.cargando.set(true);
    const usuario = this.authService.usuario();

    this.inventarioService.getInventario(
      usuario?.rol || '',
      usuario?.nombre || ''
    ).subscribe({
      next: (res) => {
        if (res.ok) this.items.set(res.data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('Error al cargar el inventario');
        this.cargando.set(false);
      }
    });
  }

  itemsFiltrados = computed(() => {
    const q = this.busqueda().toLowerCase();
    if (!q) return this.items();
    return this.items().filter(i =>
      i.nombre.toLowerCase().includes(q) ||
      i.categoria.toLowerCase().includes(q) ||
      i.responsable.toLowerCase().includes(q)
    );
  });

  async verQR(item: ItemInventario) {
    this.itemSeleccionado.set(item);
    this.mostrarQR.set(true);

    const url = `${APP_URL}/scan/${item.hash_actual}`;
    console.log('URL del QR:', url);  // ← agrega esto
    console.log('Hash:', item.hash_actual);  // ← y esto

    const dataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' }
    });
    this.qrDataUrl.set(dataUrl);
  }

  cerrarQR() {
    this.mostrarQR.set(false);
    this.itemSeleccionado.set(null);
    this.qrDataUrl.set('');
  }

  exportarQRPNG() {
    const link = document.createElement('a');
    link.download = `QR-${this.itemSeleccionado()?.nombre || 'item'}.png`;
    link.href = this.qrDataUrl();
    link.click();
  }

  async exportarQRSVG() {
    const url = `${APP_URL}/scan/${this.itemSeleccionado()?.hash_actual}`;
    const svgString = await QRCode.toString(url, {
      type: 'svg',
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' }
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.download = `QR-${this.itemSeleccionado()?.nombre || 'item'}.svg`;
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  }

  abrirCrear() {
    this.modoEdicion.set(false);
    this.form.set({ nombre: '', categoria_id: '', estado: 'activo', responsable_nombre: '' });
    this.mostrarModal.set(true);
  }

  abrirEditar(item: ItemInventario) {
    this.modoEdicion.set(true);
    this.form.set({
      nombre: item.nombre,
      categoria_id: String(item.categoria_id || ''),
      estado: item.estado,
      responsable_nombre: item.responsable
    });
    this.itemSeleccionado.set(item);
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
  }

  guardar() {
    this.guardando.set(true);
    const f = this.form();
    const usuario = this.authService.usuario()?.nombre || 'system';

    const obs = this.modoEdicion()
      ? this.inventarioService.updateInventario(this.itemSeleccionado()!.id, { ...f, usuario_logueado: usuario })
      : this.inventarioService.createInventario({ ...f, usuario_logueado: usuario });

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrarModal();
        this.cargarInventario();
      },
      error: (err) => {
        console.error('Error al guardar:', err);
        this.guardando.set(false);
      }
    });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este item?')) return;
    const usuario = this.authService.usuario()?.nombre || 'system';
    this.inventarioService.deleteInventario(id, usuario).subscribe({
      next: () => this.cargarInventario()
    });
  }
}
