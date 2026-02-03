import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { IconDirective } from '@coreui/icons-angular';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { LoggerService } from '../../../core/services/logger.service';
import { ProductoCarritoView } from '../../../models/views/productosCarritoView';
import { ComprasService } from '../../../services/compras/compras.service';

import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { NotificationService } from 'src/app/core/services/notification/notification.service';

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
  ],
  templateUrl: './carrito-compra.component.html',
  styleUrls: ['./carrito-compra.component.scss'],
})
export class CarritoCompraComponent implements OnInit {
  // =========================
  // 🔗 INYECCIONES
  // =========================
  private destroyRef = inject(DestroyRef);

  constructor(
    private logger: LoggerService,
    private compraService: ComprasService,
    private router: Router,
    private notify: NotificationService,
    private fb: FormBuilder,
  ) {}

  // =========================
  // 📦 ESTADO
  // =========================
  vinosSeleccionados: ProductoCarritoView[] = [];
  loading = false;
  errorMessage: string | null = null;

  // Modal eliminar
  mostrarConfirmEliminar = false;
  productoAEliminar: ProductoCarritoView | null = null;
  loadingEliminar = false;

  // Form envío
  envioForm!: FormGroup;

  // =========================
  // 🔄 CICLO DE VIDA
  // =========================
  ngOnInit(): void {
    this.logger.info('🚀 [CarritoCompraComponent] Init');
    this.initEnvioForm();
    this.suscribirseAlCarrito();

    // 🔥 fuerza primera carga (por si se entra directo a la vista)
    this.compraService.actualizarCarrito();
  }

  // =========================
  // 📡 SUBSCRIPCIÓN CARRITO
  // =========================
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

  // =========================
  // 🧾 FORMULARIO ENVÍO
  // =========================
  private initEnvioForm(): void {
    this.envioForm = this.fb.group({
      embalaje: [0],
      agencia: [0],
      transporte: [0],
      observaciones: [''],
    });
  }

  // =========================
  // 💰 CÁLCULOS
  // =========================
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

  // =========================
  // ➕➖ CANTIDAD
  // =========================
  incrementarCantidad(vino: ProductoCarritoView): void {
    vino.cantidad++;
    this.actualizarCantidad(vino);
  }

  decrementarCantidad(vino: ProductoCarritoView): void {
    if (vino.cantidad > 1) {
      vino.cantidad--;
      this.actualizarCantidad(vino);
    }
  }

  private actualizarCantidad(vino: ProductoCarritoView): void {
    const payload = {
      detalles: [
        {
          idCatalogo: vino.idCatalogo,
          cantidad: vino.cantidad,
        },
      ],
    };

    this.logger.debug(
      '✏️ [CarritoCompraComponent] Actualizando cantidad',
      payload,
    );

    this.compraService.actualizarCantidadProducto(payload).subscribe({
      next: (res) => {
        if (!res.success) {
          this.logger.warn('⚠️ No se pudo actualizar cantidad', res);
          this.notify.warning(
            res.message || 'No se pudo actualizar la cantidad',
          );
        } else {
          this.compraService.actualizarCarrito();
        }
      },
      error: (err) => {
        this.logger.error('❌ Error actualizar cantidad', err);
        this.notify.error('Error al actualizar cantidad');
      },
    });
  }

  // =========================
  // ❌ ELIMINAR PRODUCTO
  // =========================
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

  // =========================
  // ✅ CONFIRMAR COMPRA
  // =========================
  confirmarCompra(): void {
    const payload = {
      detalles: this.vinosSeleccionados.map((v) => ({
        idCatalogo: v.idCatalogo,
        cantidad: v.cantidad,
      })),
      costosEnvio: {
        ...this.envioForm.value,
        totalEnvio: this.costoEnvio,
      },
      subtotal: this.subtotal,
      total: this.total,
    };

    this.logger.info('🧾 [CarritoCompraComponent] Confirmando compra', payload);

    this.compraService.confirmarCompra(payload).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message || 'Compra confirmada');
          this.router.navigate(['/compras/registrar-compra']);
        } else {
          alert(res.message || 'No se pudo confirmar la compra');
        }
      },
      error: (err) => {
        this.logger.error('❌ Error confirmar compra', err);
        alert('Error inesperado al confirmar compra');
      },
    });
  }

  seguirComprando(): void {
    this.router.navigate(['/compras/registrar-compra']);
  }
}
