import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective,
  ModalHeaderComponent, ModalFooterComponent, ModalComponent, ModalBodyComponent, ButtonDirective,
  FormCheckComponent, FormCheckInputDirective, FormCheckLabelDirective
} from '@coreui/angular';

import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { SelectorVinoComponent } from './selector-vino/selector-vino.component';
import { StockView } from '../../../models/dto/views/StockView';
import { IconDirective } from '@coreui/icons-angular';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CarritoVentaView } from '../../../models/dto/views/CarritoVentaView';
import { VentasService } from '../../../services/ventas/ventas/ventas.service';
import { Venta } from '../../../models/venta';
import { FormsModule } from '@angular/forms';
import { MetodoPago } from '../../../models/enum/metodoPago';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';

// RxJS necesario para flujo reactivo
import { map, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-registrar-venta',
  standalone: true,
  imports: [
    CommonModule, IconDirective, FormsModule,
    FormCheckComponent, FormCheckInputDirective, FormCheckLabelDirective,
    CardComponent, CardHeaderComponent, CardBodyComponent,
    TableDirective, TooltipDirective,
    ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent, ButtonDirective,
    ButtonDirective, SelectorVinoComponent, ReactiveFormsModule,
    EmptyResultsComponent,
  ],
  templateUrl: './registrar-venta.component.html',
  styleUrl: './registrar-venta.component.scss',
})
export class RegistrarVentaComponent {

  // ===================== ESTADO GENERAL =====================
  loadingVenta = false;
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // ===================== FORMULARIO =====================
  form!: FormGroup;
  stockDisponible = 0;

  // ===================== DATA =====================
  carritoUsuario: CarritoVentaView[] = [];
  venta: Venta | null = null;

  // ===================== TOTALES =====================
  subtotal: number = 0;
  descuento: number = 0;
  total: number = 0;
  aplicarDescuento: boolean = false;

  // ===================== WEBSOCKET =====================
  private websocketService = inject(WebsocketService);

  private refresh$ = this.websocketService.ventas$.pipe(
    map(() => void 0)
  );

  // ===================== PAGO =====================
  metodoPagoSeleccionado: MetodoPago | null = null;
  MetodoPago = MetodoPago;

  montoRecibido: number = 0;
  faltante: number = 0;
  cambio: number = 0;

  // ===================== CAJA =====================
  tieneCajaAbierta = false;

  // ===================== MODAL =====================
  @ViewChild(SelectorVinoComponent) selectorVino!: SelectorVinoComponent;
  modalSelectorVino = false;
  vinoSeleccionadoActual?: StockView;

  /* ===================== CONSTRUCTOR ===================== */
  constructor(
    private fb: FormBuilder,
    private logger: LoggerService,
    private notify: NotificationService,
    private ventasService: VentasService,
  ) { }

  /* ===================== INIT ===================== */
  ngOnInit(): void {
    // 🔌 Conectar WebSocket
    this.websocketService.connect();

    // 🧾 Inicializar formulario
    this.form = this.fb.group({
      cantidad: [{ value: null, disabled: true }, [Validators.min(1)]]
    });

    // Inicializar flujo reactivo
    this.initStreams();
  }

  private initStreams(): void {
    this.logger.info('📡 Suscribiendo streams de ventas');

    this.refresh$
      .pipe(
        startWith(void 0),
        switchMap(() => {
          this.logger.info('🔄 Recargando carrito por stream');
          return this.ventasService.listarCarritoUsuario();
        })
      )
      .subscribe({
        next: (data) => {
          this.carritoUsuario = data;
          this.recalcularTotales();
        },
        error: (err) => {
          this.logger.error('❌ Error en stream de ventas', err);
        }
      });
  }

  // 🏦 Verifica si existe caja abierta
  // private verificarCajaAbierta(): void {
  //   this.cajaService.obtenerMiUltimaCajaAbierta().subscribe({
  //     next: (caja) => {
  //       this.tieneCajaAbierta = !!caja;

  //       if (caja) {
  //         this.notify.info(`Tienes una caja abierta con saldo S/. ${caja.saldoActual}`);
  //       } else {
  //         this.notify.warning('Debes abrir una caja antes de realizar una compra');
  //       }
  //     },
  //     error: (err) => {
  //       this.logger.error('Error verificando caja abierta', err);
  //     }
  //   });
  // }

  // 📦 Método manual (fallback)
  cargarCarritoUsuario() {
    this.ventasService.listarCarritoUsuario().subscribe({
      next: data => {
        this.carritoUsuario = data;
        this.recalcularTotales();
      }
    });
  }

  // Agregar producto al carrito
  agregarAlCarrito() {
    if (!this.vinoSeleccionadoActual) {
      this.notify.warning('Seleccione un vino');
      return;
    }
    const { cantidad } = this.form.getRawValue();

    if (!cantidad || cantidad < 1) {
      this.notify.warning('Ingresa una cantidad válida');
      return;
    }

    const precioLitro = this.vinoSeleccionadoActual.precioVenta;

    if (!precioLitro || precioLitro <= 0) {
      this.notify.warning('El vino seleccionado no tiene precio asignado');
      return;
    }

    const venta: Venta = {
      sucursal: { idSucursal: this.vinoSeleccionadoActual.idSucursal },
      detalles: [{
        idVino: this.vinoSeleccionadoActual.idVino,
        cantidadLitros: cantidad,
        precioLitro: precioLitro
      }]
    };

    this.logger.debug('📦 Payload:', venta);

    this.ventasService.agregarProductoCarrito(venta).subscribe({
      next: (res) => {
        if (res.success) {
          this.notify.success(res.message);
          this.cargarCarritoUsuario();
          this.vinoSeleccionadoActual = undefined;
          this.form.reset();
          this.cantidadCtrl.disable();
        } else {
          this.notify.warning(res.message);
        }
      },
      error: (err) => {
        this.logger.error('❌ Error al agregar al carrito', err);
        this.notify.error(err.error?.message || 'Error al agregar producto');
      }
    });
  }

  // Eliminar producto del carrito
  eliminarProducto(item: CarritoVentaView) {
    this.ventasService.retirarProductoCarrito(item.idVenta, item.idVino).subscribe({
      next: (res) => {
        if (res.success) {
          this.notify.success(res.message);
          this.cargarCarritoUsuario();
        }
      }
    });
  }

  // 💰 Confirmar venta
  // confirmarVenta() {
  //   if (!this.carritoUsuario.length) return;
  //   const idVenta = this.carritoUsuario[0].idVenta;
  //   this.ventasService.confirmarVenta(idVenta, this.metodoPagoSeleccionado!, this.descuento)
  //     .subscribe({
  //       next: (res) => {
  //         if (res.success) {
  //           this.notify.success(res.message);

  //           this.carritoUsuario = [];
  //           this.form.reset();
  //           this.recalcularTotales();
  //         }
  //       }
  //     });
  // }




confirmarVenta() {
  if (!this.carritoUsuario.length) return;

  const idVenta = this.carritoUsuario[0].idVenta;

  this.loadingVenta = true; // 🔥 activar loader

  this.ventasService
    .confirmarVenta(idVenta, this.metodoPagoSeleccionado!, this.descuento)
    .subscribe({
      next: (res) => {
        this.loadingVenta = false; // 🔥 apagar loader

        const blob = res.body!;
        const headers = res.headers;

        const mensaje = headers.get('X-Mensaje') || 'Venta confirmada';
        const numero = headers.get('X-Numero-Comprobante');

        // ✅ Notificación
        this.notify.success(mensaje);

        // =========================
        // 🖨️ IMPRIMIR AUTOMÁTICO
        // =========================
        const url = window.URL.createObjectURL(blob);
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = url;

        document.body.appendChild(iframe);

        iframe.onload = () => {
          iframe.contentWindow?.print();
        };

        this.carritoUsuario = [];
        this.form.reset();
        this.recalcularTotales();
      },

      error: () => {
        this.loadingVenta = false;
        this.notify.error('Error al confirmar la venta');
      }
    });
}
  // ===================== HELPERS =====================
  get cantidadCtrl() {
    return this.form.controls['cantidad'];
  }

  /**
   * 🧮 Recalcula totales
   */
  recalcularTotales() {
    this.subtotal = this.carritoUsuario.reduce(
      (acc, item) => acc + (item.subTotal || 0),
      0
    );

    if (this.descuento > this.subtotal) {
      this.descuento = this.subtotal;
    }

    this.total = this.subtotal - this.descuento;
  }


  /* Eventos */
  vinoSeleccionado(vino: StockView) {
    this.logger.debug('Vino seleccionado', vino);

    this.vinoSeleccionadoActual = vino;
    this.stockDisponible = vino.stockLitros;

    const cantidadCtrl = this.form.controls['cantidad'];

    cantidadCtrl.setValidators([
      Validators.required,
      Validators.min(1),
      Validators.max(this.stockDisponible)
    ]);

    cantidadCtrl.enable();
    cantidadCtrl.setValue(1);
    cantidadCtrl.updateValueAndValidity();

    this.cerrarModalSelectorVino();
  }

  confirmarSeleccion() {
    this.selectorVino.confirmarSeleccion();
  }

  /** Abrir modal de selección de vino */
  mostrarModalSelectorVino() {
    this.logger.debug('Abriendo modal de selección de vino...');
    // Limpiar selección
    if (this.selectorVino) {
      this.selectorVino.limpiarSeleccion();
      this.selectorVino.cargarStockVentas();
    }
    this.modalSelectorVino = true;
  }

  cerrarModalSelectorVino() {
    this.logger.debug('Cerrando modal de selección de vino...');
    this.modalSelectorVino = false;
    // Limpiar selección
    if (this.selectorVino) {
      this.selectorVino.limpiarSeleccion();
    }
  }


  /* Helpers */
  incrementar(): void {
    const cantidad = this.cantidadCtrl.value ?? 0;
    if (cantidad >= this.stockDisponible) return;

    this.cantidadCtrl.setValue(cantidad + 1);
  }

  decrementar(): void {
    const cantidad = this.cantidadCtrl.value ?? 1;
    if (cantidad > 1) {
      this.cantidadCtrl.setValue(cantidad - 1);
    }
  }

  get precioTotal(): number | null {
    if (!this.vinoSeleccionadoActual) return null;
    const precio = this.vinoSeleccionadoActual.precioVenta ?? 0;
    const cantidad = this.cantidadCtrl.value ?? 0;
    return precio * cantidad;
  }

  get esEfectivo(): boolean {
    return this.metodoPagoSeleccionado === MetodoPago.EFECTIVO;
  }

  calcularCambio() {
    const totalFinal = this.total;

    if (this.montoRecibido >= totalFinal) {
      this.cambio = this.montoRecibido - totalFinal;
      this.faltante = 0;
    } else {
      this.cambio = 0;
      this.faltante = totalFinal - this.montoRecibido;
    }
  }

  onMetodoPagoChange(metodo: MetodoPago) {
    this.metodoPagoSeleccionado = metodo;

    // Reset de valores (importante para efectivo)
    this.montoRecibido = 0;
    this.faltante = 0;
    this.cambio = 0;
  }

  get puedeAgregar(): boolean {
    return !!this.vinoSeleccionadoActual &&
      this.cantidadCtrl.enabled &&
      this.cantidadCtrl.valid;
  }
}