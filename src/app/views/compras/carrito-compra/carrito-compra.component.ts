import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IconDirective } from '@coreui/icons-angular';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { LoggerService } from '../../../core/services/logger.service';
import { ProductoCarritoView } from '../../../models/dto/views/productosCarritoView';
import { ComprasService } from '../../../services/logistica/compras/compras.service';

import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { FormCheckComponent, FormCheckInputDirective, FormCheckLabelDirective } from '@coreui/angular';
import { MetodoPago } from '../../../models/enum/metodoPago';
import { CajaService } from '../../../services/caja/caja.service';
import { OffcanvasComponent } from '../../../shared/components/offcanvas/offcanvas.component';
import { map, Observable, of } from 'rxjs';
import { CajaView } from '../../../models/dto/views/cajaView';

@Component({
  selector: 'app-carrito-compra',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconDirective,
    ConfirmDialogComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    FormCheckComponent,
    FormCheckInputDirective,
    FormCheckLabelDirective,
    OffcanvasComponent,
  ],
  templateUrl: './carrito-compra.component.html',
  styleUrls: ['./carrito-compra.component.scss'],
})
export class CarritoCompraComponent implements OnInit {
  MetodoPago = MetodoPago;
  // =========================
  // 🔗 INYECCIONES
  // =========================
  private destroyRef = inject(DestroyRef);
  tieneCajaAbierta$!: Observable<boolean>;

  constructor(
    private logger: LoggerService,
    private compraService: ComprasService,
    private router: Router,
    private notify: NotificationService,
    private cajaService: CajaService,
    private fb: FormBuilder,
  ) { }

  get mostrarResumen(): boolean {
    return (document.getElementById('toggleResumen') as HTMLInputElement)
      ?.checked;
  }

  // 📦 ESTADO
  vinosSeleccionados: ProductoCarritoView[] = [];
  loading = false;
  errorMessage: string | null = null;

  // Modal eliminar
  mostrarConfirmEliminar = false;
  productoAEliminar: ProductoCarritoView | null = null;
  loadingEliminar = false;
  cajaActual$!: Observable<CajaView | null>;

  // Form envío
  envioForm!: FormGroup;

  // 🔄 CICLO DE VIDA
  ngOnInit(): void {
    this.logger.info('🚀 [CarritoCompraComponent] Init');
    this.initEnvioForm();
    this.suscribirseAlCarrito();
    this.avisarCajaAbierta();
    this.initCajaStream();
    this.cajaService.obtenerMiUltimaCajaAbierta().subscribe();
    this.compraService.actualizarCarrito();
  }

  /** Metodo para avisar que el usuario tienen una caja abierta antes de realizar compra */
  private avisarCajaAbierta(): void {
    this.cajaService.obtenerMiUltimaCajaAbierta().subscribe({
      next: (caja) => {
        if (caja) {
          this.notify.info(`💰 Tienes una caja abierta con saldo S/. ${caja.saldoActual}`);
        } else {
          this.notify.warning('Debes abrir una caja antes de realizar una compra.');
        }
      },
      error: (err) => {
        this.logger.error(err.error?.message || 'Error verificando caja abierta');
        this.notify.error(err.error?.message || 'Error verificando caja abierta');
      }
    });
  }

  private initCajaStream(): void {
    this.cajaActual$ = this.cajaService.cajaActual$;
    this.tieneCajaAbierta$ = this.cajaActual$.pipe(
      map(caja => !!caja)
    );
  }

  // 📡 SUBSCRIPCIÓN CARRITO
  private suscribirseAlCarrito(): void {
    this.loading = true;
    this.logger.info('📦 [CarritoCompraComponent] Suscribiéndose al carrito');

    this.compraService.carrito$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (productos) => {
          this.logger.info(
            '🧾 [CarritoCompraComponent] Carrito actualizado',
            productos,
          );

          this.vinosSeleccionados = productos ?? [];
          this.loading = false;

          if (this.vinosSeleccionados.length === 0) {
            this.logger.info('🛒 [CarritoCompraComponent] Carrito vacío');
          }
        },
        error: (err) => {
          this.logger.error('❌ [CarritoCompraComponent] Error carrito', err);
          this.vinosSeleccionados = [];
          this.loading = false;
          this.errorMessage = 'No fue posible cargar el carrito.';
        },
      });
  }

  // 🧾 FORMULARIO ENVÍO
  private initEnvioForm(): void {
    this.envioForm = this.fb.group({
      embalaje: [0],
      agencia: [0],
      transporte: [0],
      observaciones: [''],
      metodoPago: [null as MetodoPago | null, Validators.required]
    });
  }

  // 💰 CÁLCULOS
  get subtotal(): number {
    return this.vinosSeleccionados.reduce(
      (acc, v) => acc + v.cantidad * v.precioUnidad,
      0,
    );
  }

  get costoEnvio(): number {
    const { embalaje, agencia, transporte } = this.envioForm.value;
    return (
      Number(embalaje || 0) + Number(agencia || 0) + Number(transporte || 0)
    );
  }

  get total(): number {
    return this.subtotal + this.costoEnvio;
  }

  // ➕➖ CANTIDAD
  incrementarCantidad(vino: ProductoCarritoView): void {
    this.cambiarCantidad(vino, +1);
  }

  decrementarCantidad(vino: ProductoCarritoView): void {
    this.cambiarCantidad(vino, -1);
  }

  private cambiarCantidad(vino: ProductoCarritoView, delta: number): void {
    const cantidadAnterior = vino.cantidad;
    const nuevaCantidad = vino.cantidad + delta;

    if (nuevaCantidad < 1) {
      this.logger.warn(
        '⛔ [CarritoCompraComponent] Cantidad mínima alcanzada',
        {
          producto: vino.nombreVino,
          cantidad: vino.cantidad,
        },
      );
      return;
    }

    // 🔁 Optimistic update
    vino.cantidad = nuevaCantidad;

    this.logger.info(
      delta > 0
        ? '➕ [CarritoCompraComponent] Cantidad incrementada'
        : '➖ [CarritoCompraComponent] Cantidad decrementada',
      {
        producto: vino.nombreVino,
        idCatalogo: vino.idCatalogo,
        antes: cantidadAnterior,
        ahora: vino.cantidad,
      },
    );

    this.compraService
      .actualizarCantidadProducto(vino.idCatalogo, vino.cantidad)
      .subscribe({
        next: (res) => {
          if (!res.success) {
            // 🔙 rollback
            vino.cantidad = cantidadAnterior;

            this.logger.warn(
              '⚠️ [CarritoCompraComponent] Backend rechazó actualización, rollback',
              res,
            );
          } else {
            this.logger.info(
              '📡 [CarritoCompraComponent] Cantidad sincronizada',
              {
                producto: vino.nombreVino,
                cantidad: vino.cantidad,
              },
            );
          }
        },
        error: (err) => {
          // 🔙 rollback
          vino.cantidad = cantidadAnterior;

          this.logger.error(
            '❌ [CarritoCompraComponent] Error backend, rollback aplicado',
            err,
          );
        },
      });
  }

  // ❌ ELIMINAR PRODUCTO
  mostrarConfirmacionEliminar(producto: ProductoCarritoView): void {
    this.logger.debug(
      '🗑️ [CarritoCompraComponent] Mostrar confirm eliminar',
      producto,
    );
    this.productoAEliminar = producto;
    this.mostrarConfirmEliminar = true;
  }

  confirmarEliminarProducto(): void {
    if (!this.productoAEliminar) return;

    this.logger.warn(
      '🧨 [CarritoCompraComponent] Eliminando producto',
      this.productoAEliminar,
    );

    this.loadingEliminar = true;

    this.compraService
      .eliminarProductoDelCarrito(this.productoAEliminar.idDetCompra)
      .subscribe({
        next: (res) => {
          this.logger.info(
            '📨 [CarritoCompraComponent] Respuesta eliminar',
            res,
          );

          // 🔴 cerrar modal primero
          this.resetConfirmEliminar();

          if (res.success) {
            this.compraService.actualizarCarrito();
            this.logger.info('✅ Producto eliminado y carrito refrescado');
            this.notify.success(res.message);
          } else {
            this.notify.error(res.message || 'No se pudo eliminar');
          }
        },
        error: (err) => {
          this.logger.error('❌ Error eliminar producto', err);
          this.resetConfirmEliminar();
          alert('Error al eliminar producto');
        },
      });
  }

  resetConfirmEliminar(): void {
    this.logger.debug('♻️ [CarritoCompraComponent] Reset confirm eliminar');
    this.mostrarConfirmEliminar = false;
    this.productoAEliminar = null;
    this.loadingEliminar = false;
  }

  // ✅ CONFIRMAR COMPRA
  confirmarCompra(): void {

    // 1️⃣ Validar carrito
    if (!this.vinosSeleccionados || this.vinosSeleccionados.length === 0) {
      this.notify.warning('No hay productos en el carrito');
      return;
    }

    // 2️⃣ Validar método de pago
    const metodoPago = this.envioForm.value.metodoPago as MetodoPago | null;

    if (!metodoPago) {
      this.notify.warning('Debes seleccionar un método de pago');
      return;
    }

    // 3️⃣ Validar caja abierta
    this.cajaService.obtenerMiUltimaCajaAbierta().subscribe({
      next: (caja) => {

        if (!caja) {
          this.notify.error('Debes abrir una caja antes de realizar la compra');
          return;
        }

        // 4️⃣ Ejecutar compra
        const payload = {
          idCompra: this.vinosSeleccionados[0]?.idCompra,
          costoEmbalaje: Number(this.envioForm.value.embalaje || 0),
          costoEnvioAgencia: Number(this.envioForm.value.agencia || 0),
          costoTransporte: Number(this.envioForm.value.transporte || 0),
          observaciones: this.envioForm.value.observaciones,
          metodoPago: metodoPago,
        };

        this.compraService.confirmarCompra(payload).subscribe({
          next: (res) => {
            if (res.success) {
              this.notify.success(res.message || 'Compra confirmada');
              this.router.navigate(['/compras/registrar-compra']);
            } else {
              this.notify.error(res.message || 'No se pudo confirmar la compra');
            }
          },
          error: (err) => {
            this.logger.error('Error inesperado al confirmar compra');
            this.notify.error(err.error?.message || 'Error inesperado al confirmar compra');
          }
        });

      },
      error: (err) => {
        this.logger.error('Error al validar el estado de la caja');
        this.notify.error(err.error?.message || 'Error al validar el estado de la caja');
      }
    });
  }

  seguirComprando(): void {
    this.logger.debug('Enviando al registro de compras');
    this.router.navigate(['/compras/registrar-compra']);
  }
}
