import { Component, signal, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { ScanService, ItemScan } from '../../core/services/scan';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'app-scan',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './scan.html'
})
export class ScanComponent implements OnInit, OnDestroy {

  item = signal<ItemScan | null>(null);
  cargando = signal(false);
  error = signal('');
  registrando = signal(false);
  registrado = signal(false);
  escaneando = signal(false);
  hash = signal('');

  private qrScanner: Html5Qrcode | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public authService: AuthService,
    private scanService: ScanService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const hash = this.route.snapshot.paramMap.get('hash');
    if (hash) {
      this.hash.set(hash);
      if (!this.authService.estaLogueado()) {
        this.router.navigate(['/login'], {
          queryParams: { returnUrl: `/scan/${hash}` }
        });
        return;
      }
      this.cargarItem(hash);
    }
  }

  ngOnDestroy() {
    this.detenerEscaner();
  }

  cargarItem(hash: string) {
    this.cargando.set(true);
    this.error.set('');
    this.cdr.detectChanges();

    this.scanService.getItemPorHash(hash).subscribe({
      next: (res) => {
        this.item.set(res.data);
        this.cargando.set(false);
        this.cdr.detectChanges();
      },
      error: () => {
        this.error.set('QR inválido o item no encontrado');
        this.cargando.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  async iniciarEscaner() {
    this.escaneando.set(true);
    this.error.set('');
    this.item.set(null);
    this.registrado.set(false);
    this.cdr.detectChanges();

    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      this.qrScanner = new Html5Qrcode('qr-reader');
      await this.qrScanner.start(
        { facingMode: 'environment' },
        {
          fps: 15,
          qrbox: (w: number, h: number) => {
            const size = Math.min(w, h) * 0.8;
            return { width: size, height: size };
          }
        },
        (decodedText) => {
          const hash = this.extraerHash(decodedText);
          if (hash) {
            this.detenerEscaner();
            this.hash.set(hash);
            this.cargarItem(hash);
          } else {
            this.error.set('Este QR no pertenece al sistema');
            this.detenerEscaner();
            this.cdr.detectChanges();
          }
        },
        () => {}
      );
    } catch (err: any) {
      console.error('Error cámara:', err);
      this.error.set(`Error: ${err?.message || 'No se pudo acceder a la cámara'}`);
      this.escaneando.set(false);
      this.cdr.detectChanges();
    }
  }

  detenerEscaner() {
    if (this.qrScanner) {
      this.qrScanner.stop().catch(() => {});
      this.qrScanner = null;
    }
    this.escaneando.set(false);
    this.cdr.detectChanges();
  }

  extraerHash(texto: string): string | null {
    try {
      const url = new URL(texto);
      const partes = url.pathname.split('/');
      const idx = partes.indexOf('scan');
      if (idx !== -1 && partes[idx + 1]) return partes[idx + 1];
    } catch {
      if (/^[a-f0-9]{64}$/.test(texto)) return texto;
    }
    return null;
  }

  registrarInspeccion() {
    this.registrando.set(true);
    this.cdr.detectChanges();
    this.scanService.registrarScan(this.hash()).subscribe({
      next: () => {
        this.registrado.set(true);
        this.registrando.set(false);
        this.cdr.detectChanges();
      },
      error: () => {
        this.registrando.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  reiniciar() {
    this.item.set(null);
    this.error.set('');
    this.registrado.set(false);
    this.hash.set('');
    this.cdr.detectChanges();
  }

  labelEstado(estado: string) {
    switch (estado) {
      case 'activo': return 'Activo';
      case 'dado_baja': return 'Dado de baja';
      case 'en_mantenimiento': return 'En mantenimiento';
      default: return estado;
    }
  }

  colorEstado(estado: string) {
    switch (estado) {
      case 'activo': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'en_mantenimiento': return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      default: return 'bg-gray-600/20 text-gray-400 border border-gray-600/30';
    }
  }

  volver() { this.router.navigate(['/inventario']); }
}
