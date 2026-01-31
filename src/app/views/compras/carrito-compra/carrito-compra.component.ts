import { Component, Input, OnInit } from '@angular/core';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { LoggerService } from '../../../core/services/logger.service';
import { ProductoCarritoView } from '../../../models/views/productosCarritoView';
import { ComprasService } from '../../../services/compras/compras.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { Router } from '@angular/router';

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
  /** Productos del carrito */
  @Input() vinosSeleccionados: ProductoCarritoView[] = [];

  /** Estados UI */
  loading = false;
  errorMessage: string | null = null;

  // Estados del componente confirm dialog
  mostrarConfirmEliminar = false;
  productoAEliminar: ProductoCarritoView | null = null;
  loadingEliminar = false; // Indica si se está eliminando un producto

  /** Formulario de costos de envío */
  envioForm!: FormGroup;

  constructor(
    private logger: LoggerService,
    private compraService: ComprasService,
    private router: Router,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initEnvioForm();
    this.cargarProductosCarrito();
  }

  /** Formulario de envío */
  private initEnvioForm(): void {
    this.envioForm = this.fb.group({
      embalaje: [0],
      agencia: [0],
      transporte: [0],
      observaciones: [''],
    });
  }

  /** Listar productos del carrito */
  cargarProductosCarrito(): void {
    this.loading = true;
    this.logger.info('📄 Cargando productos del carrito');

    this.compraService.listarProductosCarrito().subscribe({
      next: (data) => {
        this.vinosSeleccionados = data ?? [];
        this.loading = false;
        this.logger.info(
          `✅ ${this.vinosSeleccionados.length} productos cargados`,
        );
      },
      error: (err) => {
        this.vinosSeleccionados = [];
        this.loading = false;
        this.errorMessage = 'No fue posible cargar el carrito.';
        this.logger.error('❌ Error carrito', err);
      },
    });
  }

  /** Subtotal de productos */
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

  /** Actualizar cantidad de producto en el carrito */
  incrementarCantidad(vino: ProductoCarritoView): void {
    vino.cantidad++;
    this.actualizarCantidadBackend(vino);
  }

  decrementarCantidad(vino: ProductoCarritoView): void {
    if (vino.cantidad > 1) {
      vino.cantidad--;
      this.actualizarCantidadBackend(vino);
    }
  }

  private actualizarCantidadBackend(vino: ProductoCarritoView): void {
    // this.compraService
    //   .actualizarCantidadProducto(vino.idCatalogo, vino.cantidad)
    //   .subscribe({
    //     next: (res) => {
    //       if (!res.success)
    //         alert(res.message || 'No se pudo actualizar la cantidad');
    //     },
    //     error: (err) => {
    //       console.error('❌ Error al actualizar cantidad', err);
    //       alert('Error al actualizar cantidad');
    //     },
    //   });
  }

  /** Eliminar producto */
  confirmarEliminarProducto(): void {
    if (!this.productoAEliminar) return;

    this.loadingEliminar = true;

    this.compraService
      .eliminarProductoDelCarrito(this.productoAEliminar.idDetCompra)
      .subscribe({
        next: (res) => {
          if (res?.success) {
            this.logger.info('🧨 Eliminado producto del carrito');
            this.resetConfirmEliminar();
            this.cargarProductosCarrito();
            alert('Producto eliminado del carrito');
          } else {
            alert(res?.message || 'No se pudo eliminar el producto');
          }
        },
        error: (err) => {
          console.error('❌ Error al eliminar producto', err);
          this.resetConfirmEliminar();
          alert(err.error?.message || 'Error inesperado al eliminar');
        },
      });
  }

  /** Mostrar dialogo de confirmación para eliminar producto */
  mostrarConfirmacionEliminar(producto: ProductoCarritoView): void {
    this.resetConfirmEliminar();
    setTimeout(() => {
      this.productoAEliminar = producto;
      this.mostrarConfirmEliminar = true;
    });
  }

  /** Resetear confirmacion de eliminar producto */
  resetConfirmEliminar(): void {
    this.logger.debug('🔁 Reset confirm dialog');
    this.mostrarConfirmEliminar = false;
    this.productoAEliminar = null;
    this.loadingEliminar = false;
  }

  /** Confirmar compra */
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

    this.logger.info('🧾 Confirmando compra', payload);

    // this.compraService.confirmarCompra(payload).subscribe(...)
  }

  seguirComprando(): void {
    this.router.navigate(['/compras/registrar-compra']);
  }
}
