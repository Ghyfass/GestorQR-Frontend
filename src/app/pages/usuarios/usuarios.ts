import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuarioService, Usuario } from '../../core/services/usuario';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.html'
})
export class UsuariosComponent implements OnInit {
  usuarios = signal<Usuario[]>([]);
  cargando = signal(true);
  busqueda = signal('');
  mostrarModal = signal(false);
  modoEdicion = signal(false);
  guardando = signal(false);
  error = signal('');
  usuarioSeleccionado = signal<Usuario | null>(null);

  form = signal({ nombre: '', password: '', rol: 'consultor', activo: 1 });

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.cargando.set(true);
    this.usuarioService.getUsuarios().subscribe({
      next: (res) => { this.usuarios.set(res.data); this.cargando.set(false); },
      error: () => this.cargando.set(false)
    });
  }

  filtrados = computed(() => {
    const q = this.busqueda().toLowerCase();
    if (!q) return this.usuarios();
    return this.usuarios().filter(u => u.nombre.toLowerCase().includes(q) || u.rol.toLowerCase().includes(q));
  });

  abrirCrear() {
    this.modoEdicion.set(false);
    this.form.set({ nombre: '', password: '', rol: 'consultor', activo: 1 });
    this.error.set('');
    this.mostrarModal.set(true);
  }

  abrirEditar(u: Usuario) {
    this.modoEdicion.set(true);
    this.usuarioSeleccionado.set(u);
    this.form.set({ nombre: u.nombre, password: '', rol: u.rol, activo: u.activo });
    this.error.set('');
    this.mostrarModal.set(true);
  }

  cerrarModal() { this.mostrarModal.set(false); }

  guardar() {
    const f = this.form();
    if (!f.nombre || (!this.modoEdicion() && !f.password)) {
      this.error.set('Nombre y contraseña son requeridos');
      return;
    }
    this.guardando.set(true);

    const obs = this.modoEdicion()
      ? this.usuarioService.updateUsuario(this.usuarioSeleccionado()!.id, {
          nombre: f.nombre, rol: f.rol, activo: f.activo,
          ...(f.password ? { nueva_password: f.password } : {})
        })
      : this.usuarioService.createUsuario({ nombre: f.nombre, password: f.password, rol: f.rol });

    obs.subscribe({
      next: () => { this.cerrarModal(); this.cargar(); this.guardando.set(false); },
      error: (err) => { this.error.set(err.error?.error || 'Error al guardar'); this.guardando.set(false); }
    });
  }

  toggleActivo(u: Usuario) {
    const nuevoEstado = u.activo ? 0 : 1;
    this.usuarioService.updateUsuario(u.id, { nombre: u.nombre, rol: u.rol, activo: nuevoEstado })
      .subscribe({ next: () => this.cargar() });
  }

  eliminar(u: Usuario) {
    if (!confirm(`¿Eliminar al usuario "${u.nombre}"?`)) return;
    this.usuarioService.deleteUsuario(u.id).subscribe({
      next: () => this.cargar(),
      error: (err) => alert(err.error?.error || 'No se puede eliminar')
    });
  }

  iniciales(nombre: string) {
    return nombre.slice(0, 2).toUpperCase();
  }
}
