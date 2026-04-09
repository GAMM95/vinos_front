// import { Component, inject, ViewChild } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective, ModalHeaderComponent, ModalFooterComponent, ModalComponent, ModalBodyComponent, ButtonDirective, DropdownComponent, ButtonGroupComponent, DropdownToggleDirective, DropdownMenuDirective, DropdownItemDirective, DropdownDividerDirective, FormCheckComponent, FormCheckInputDirective, FormCheckLabelDirective } from '@coreui/angular';
// import { LoggerService } from '../../../core/services/logger.service';
// import { NotificationService } from '../../../core/services/notification/notification.service';
// import { SelectorVinoComponent } from './selector-vino/selector-vino.component';
// import { StockView } from '../../../models/dto/views/StockView';
// import { IconDirective } from '@coreui/icons-angular';
// import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { CarritoVentaView } from '../../../models/dto/views/CarritoVentaView';
// import { VentasService } from '../../../services/ventas/ventas/ventas.service';
// import { Venta } from '../../../models/venta';
// import { FormsModule } from '@angular/forms';
// import { MetodoPago } from '../../../models/enum/metodoPago';
// import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
// import { CajaService } from '../../../services/caja/caja.service';
// import { OffcanvasComponent } from '../../../shared/components/offcanvas/offcanvas.component';
// import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
// import { map } from 'rxjs';
// @Component({
//   selector: 'app-registrar-venta',
//   standalone: true,
//   imports: [CommonModule, IconDirective, FormsModule, FormCheckComponent, FormCheckInputDirective, FormCheckLabelDirective,
//     CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective,
//     ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent, ButtonDirective,
//     ButtonDirective, SelectorVinoComponent, ReactiveFormsModule, EmptyResultsComponent, OffcanvasComponent,

//   ],
//   templateUrl: './registrar-venta.component.html',
//   styleUrl: './registrar-venta.component.scss',
// })
// export class RegistrarVentaComponent {
//   // Propiedades
//   loading = false;
//   errorMessage: string | null = null;
//   totalRegistros = 0;

//   form!: FormGroup;
//   stockDisponible = 0;

//   // Data seleccionada
//   carritoUsuario: CarritoVentaView[] = [];
//   venta: Venta | null = null;

//   // Totales
//   subtotal: number = 0;
//   descuento: number = 0;
//   total: number = 0;
//   aplicarDescuento: boolean = false;

//   private websocketService = inject(WebsocketService);
//   private refresh$ = this.websocketService.ventas$.pipe(
//     map(() => void 0)
//   );

//   // Método de pago
//   metodoPagoSeleccionado: MetodoPago | null = null;

//   // Campos efectivo
//   MetodoPago = MetodoPago;
//   montoRecibido: number = 0;
//   faltante: number = 0;
//   cambio: number = 0;

//   tieneCajaAbierta = false;

//   // Modal
//   @ViewChild(SelectorVinoComponent) selectorVino!: SelectorVinoComponent;
//   modalSelectorVino = false;
//   vinoSeleccionadoActual?: StockView;

//   /* Constructor */
//   constructor(
//     private fb: FormBuilder,
//     private logger: LoggerService,
//     private notify: NotificationService,
//     private cajaService: CajaService,
//     private ventasService: VentasService,
//   ) { }

//   ngOnInit(): void {
//     this.websocketService.connect(); // 🔥 NUEVO

//     this.form = this.fb.group({
//       cantidad: [{ value: null, disabled: true }, [Validators.min(1)]],
//       precioUnitario: [null, [Validators.required, Validators.min(0)]]
//     });

//     this.verificarCajaAbierta();
//     this.initStreams();
//   }

//   private initStreams(): void {
//     this.logger.info('📡 Suscribiendo streams de ventas');

//     this.refresh$
//       .pipe(
//         startWith(void 0),
//         switchMap(() => {
//           this.logger.info('🔄 Recargando carrito por stream');
//           return this.ventasService.listarCarritoUsuario();
//         })
//       )
//       .subscribe({
//         next: (data) => {
//           this.carritoUsuario = data;
//           this.recalcularTotales();
//         },
//         error: (err) => {
//           this.logger.error('❌ Error en stream de ventas', err);
//         }
//       });
//   }

//   /** Metodo para avisar que el usuario tienen una caja abierta antes de realizar compra */
//   private verificarCajaAbierta(): void {
//     this.cajaService.obtenerMiUltimaCajaAbierta().subscribe({
//       next: (caja) => {
//         this.tieneCajaAbierta = !!caja;

//         if (caja) {
//           this.notify.info(
//             `Tienes una caja abierta con saldo S/. ${caja.saldoActual}`
//           );
//         } else {
//           this.notify.warning(
//             'Debes abrir una caja antes de realizar una compra'
//           );
//         }
//       },
//       error: (err) => {
//         this.logger.error('Error verificando caja abierta', err);
//       }
//     });
//   }

//   /** Cargar carrito del usuario logueado */
//   cargarCarritoUsuario() {
//     this.ventasService.listarCarritoUsuario().subscribe({
//       next: data => {
//         this.carritoUsuario = data;
//         this.logger.debug('Carrito usuario', data);
//         this.recalcularTotales();
//       },
//       error: err => {
//         this.logger.error('Error al cargar carrito', err);
//       }
//     });
//   }

//   /* Eventos */
//   vinoSeleccionado(vino: StockView) {
//     this.logger.debug('Vino seleccionado', vino);

//     this.vinoSeleccionadoActual = vino;
//     this.stockDisponible = vino.stockLitros;

//     const cantidadCtrl = this.form.controls['cantidad'];

//     cantidadCtrl.setValidators([
//       Validators.required,
//       Validators.min(1),
//       Validators.max(this.stockDisponible)
//     ]);

//     cantidadCtrl.enable(); // 👈 AQUI
//     cantidadCtrl.setValue(1);
//     cantidadCtrl.updateValueAndValidity();

//     this.cerrarModalSelectorVino();
//   }

//   confirmarSeleccion() {
//     this.selectorVino.confirmarSeleccion();
//   }

//   /** Abrir modal de selección de vino */
//   mostrarModalSelectorVino() {
//     this.logger.debug('Abriendo modal de selección de vino...');
//     // Limpiar selección
//     if (this.selectorVino) {
//       this.selectorVino.limpiarSeleccion();
//       this.selectorVino.cargarStockVentas();
//     }
//     this.modalSelectorVino = true;
//   }

//   cerrarModalSelectorVino() {
//     this.logger.debug('Cerrando modal de selección de vino...');
//     this.modalSelectorVino = false;
//     // Limpiar selección
//     if (this.selectorVino) {
//       this.selectorVino.limpiarSeleccion();
//     }
//   }

//   /** Agregar al carrito */
//   agregarAlCarrito() {
//     this.logger.debug('Intentando agregar producto al carrito');
//     if (!this.vinoSeleccionadoActual) {
//       this.logger.debug('No hay vino seleccionado');
//       this.notify.warning('Seleccione un vino');
//       return;
//     }

//     const cantidad = this.cantidadCtrl.value;

//     if (!cantidad || cantidad <= 0) {
//       this.logger.debug('Cantidad inválida', cantidad);
//       this.notify.warning('Ingrese una cantidad válida');
//       return;
//     }

//     const venta: Venta = {
//       sucursal: {
//         idSucursal: this.vinoSeleccionadoActual.idSucursal
//       },
//       detalles: [
//         {
//           idVino: this.vinoSeleccionadoActual.idVino,
//           cantidadLitros: cantidad
//         }
//       ]
//     };

//     this.logger.debug('Enviando venta al carrito', venta);
//     this.ventasService.agregarProductoCarrito(venta).subscribe({
//       next: (res) => {

//         this.logger.info('Respuesta recibida al agregar producto al carrito', res);

//         if (res.success) {
//           this.notify.success(res.message || 'Producto agregado al carrito');
//           this.logger.debug('Recargando carrito del usuario...');

//           this.cargarCarritoUsuario();

//           this.logger.debug('Limpiando selección actual');
//           this.vinoSeleccionadoActual = undefined;
//           this.form.reset();
//           this.cantidadCtrl.enable();

//         } else {
//           this.logger.warn('No se pudo agregar el producto al carrito', res.message);
//           this.notify.warning(res.message || 'No se pudo agregar el producto al carrito');
//         }
//       },
//       error: (err) => {
//         this.logger.error('Error al agregar producto al carrito', err);
//         this.notify.error(err.error?.message || 'Error al agregar producto al carrito');
//       }
//     });
//   }

//   /** Retirar producto del carrito */
//   eliminarProducto(item: CarritoVentaView) {
//     const idVenta = item.idVenta;
//     const idVino = item.idVino;
//     this.logger.debug('Intentando eliminar producto', { idVenta, idVino });
//     this.ventasService.retirarProductoCarrito(idVenta, idVino).subscribe({
//       next: (res) => {
//         this.logger.info('Respuesta al eliminar producto', res);
//         if (res.success) {
//           this.notify.success(res.message || 'Producto eliminado del carrito');
//           // Recargar carrito
//           this.cargarCarritoUsuario();
//         } else {
//           this.notify.warning(res.message || 'No se pudo eliminar el producto');
//         }
//       },
//       error: (err) => {
//         this.logger.error('Error al eliminar producto', err);
//         this.notify.error(err.error?.message || 'Error al eliminar producto');
//       }
//     });
//   }

//   /** Confirmar la venta completa (checkout) */
//   confirmarVenta() {
//     if (!this.carritoUsuario || this.carritoUsuario.length === 0) {
//       this.logger.warn('Carrito vacío');
//       this.notify.warning('No hay productos en el carrito para confirmar');
//       return;
//     }

//     const idVenta = this.carritoUsuario[0].idVenta;
//     this.logger.debug('ID Venta obtenido:', idVenta);

//     if (!idVenta) {
//       this.logger.warn('ID Venta no encontrado');
//       this.notify.warning('No se encontró la venta del usuario');
//       return;
//     }

//     const metodoPago = this.metodoPagoSeleccionado;
//     this.logger.debug('Método de pago seleccionado:', metodoPago);

//     if (!metodoPago) {
//       this.logger.warn('Método de pago no seleccionado');
//       this.notify.warning('Seleccione un método de pago');
//       return;
//     }

//     // Validación efectivo
//     if (metodoPago === MetodoPago.EFECTIVO && this.montoRecibido < this.total) {
//       this.logger.warn('Monto insuficiente', {
//         montoRecibido: this.montoRecibido,
//         total: this.total
//       });
//       this.notify.warning('El monto recibido es insuficiente');
//       return;
//     }

//     // Carga el payload
//     const payload = {
//       idVenta: idVenta,
//       descuento: this.descuento,
//       metodoPago: metodoPago
//     };

//     this.logger.info('Payload enviado al backend:', payload);

//     // Llamada al servicio
//     this.ventasService.confirmarVenta(idVenta, metodoPago, this.descuento).subscribe({
//       next: (res) => {
//         this.logger.info('Respuesta del backend:', res);
//         if (res.success) {
//           this.logger.debug('Venta confirmada correctamente');
//           this.notify.success(res.message || 'Venta confirmada correctamente');
//           this.carritoUsuario = [];
//           this.form.reset();
//           this.recalcularTotales();
//           this.websocketService.
//         } else {
//           this.logger.warn('Backend respondió con error lógico:', res.message);
//           this.notify.error(res.message || 'No se pudo confirmar la venta');
//         }
//       },
//       error: (err) => {
//         this.logger.error('Error HTTP al confirmar venta:', err);
//         this.notify.error(err.error?.message || 'Error al confirmar la venta');
//       }
//     });
//   }

//   /* Helpers */
//   incrementar(): void {
//     const cantidad = this.cantidadCtrl.value ?? 0;
//     if (cantidad >= this.stockDisponible) return;
//     this.cantidadCtrl.setValue(cantidad + 1);
//   }

//   decrementar(): void {
//     const cantidad = this.cantidadCtrl.value ?? 1;
//     if (cantidad > 1) {
//       this.cantidadCtrl.setValue(cantidad - 1);
//     }
//   }

//   get cantidadCtrl() {
//     return this.form.controls['cantidad'];
//   }

//   get precioTotal(): number | null {
//     if (!this.vinoSeleccionadoActual) return null;
//     const precio = this.vinoSeleccionadoActual.precioVenta ?? 0;
//     const cantidad = this.cantidadCtrl.value ?? 0;
//     return precio * cantidad;
//   }

//   // =================== Totales ===================
//   recalcularTotales() {
//     this.subtotal = this.carritoUsuario.reduce(
//       (acc, item) => acc + (item.subTotal || 0),
//       0
//     );

//     if (this.descuento > this.subtotal) {
//       this.descuento = this.subtotal;
//     }

//     this.total = this.subtotal - this.descuento;
//   }

//   onDescuentoChange(event: Event) {
//     const input = event.target as HTMLInputElement;
//     this.aplicarDescuento = input.checked;
//     this.recalcularTotales();
//   }

//   // Getter (CLAVE)
//   get esEfectivo(): boolean {
//     return this.metodoPagoSeleccionado === MetodoPago.EFECTIVO;
//   }

//   // Cambio de método de pago
//   onMetodoPagoChange(metodo: MetodoPago) {
//     this.metodoPagoSeleccionado = metodo;
//     this.logger.debug('Método seleccionado (ENUM):', metodo);
//     this.montoRecibido = 0;
//     this.faltante = 0;
//     this.cambio = 0;
//   }

//   // Calcular cambio
//   calcularCambio() {
//     const totalFinal = this.total;

//     if (this.montoRecibido >= totalFinal) {
//       this.cambio = this.montoRecibido - totalFinal;
//       this.faltante = 0;
//     } else {
//       this.cambio = 0;
//       this.faltante = totalFinal - this.montoRecibido;
//     }
//   }

// }

import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective,
  ModalHeaderComponent, ModalFooterComponent, ModalComponent, ModalBodyComponent, ButtonDirective,
  DropdownComponent, ButtonGroupComponent, DropdownToggleDirective, DropdownMenuDirective,
  DropdownItemDirective, DropdownDividerDirective,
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
import { CajaService } from '../../../services/caja/caja.service';
import { OffcanvasComponent } from '../../../shared/components/offcanvas/offcanvas.component';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';

// 🔥 RxJS necesario para flujo reactivo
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
    EmptyResultsComponent, OffcanvasComponent,
  ],
  templateUrl: './registrar-venta.component.html',
  styleUrl: './registrar-venta.component.scss',
})
export class RegistrarVentaComponent {

  // ===================== ESTADO GENERAL =====================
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

  /**
   * 🔁 Stream reactivo que escucha eventos de ventas
   * Cada vez que el backend (o manualmente) emite,
   * esto dispara la recarga del carrito
   */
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
    private cajaService: CajaService,
    private ventasService: VentasService,
  ) { }

  /* ===================== INIT ===================== */
  ngOnInit(): void {
    // 🔌 Conectar WebSocket
    this.websocketService.connect();

    // 🧾 Inicializar formulario
    this.form = this.fb.group({
      cantidad: [{ value: null, disabled: true }, [Validators.min(1)]],
      precioUnitario: [null, [Validators.required, Validators.min(0)]]
    });

    // 🔍 Verificar caja
    this.verificarCajaAbierta();

    // 🔥 Inicializar flujo reactivo
    this.initStreams();
  }

  /**
   * 🔥 STREAM PRINCIPAL (igual que compras)
   * Se ejecuta:
   * - al iniciar
   * - cuando llega evento websocket
   */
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

  /**
   * 🏦 Verifica si existe caja abierta
   */
  private verificarCajaAbierta(): void {
    this.cajaService.obtenerMiUltimaCajaAbierta().subscribe({
      next: (caja) => {
        this.tieneCajaAbierta = !!caja;

        if (caja) {
          this.notify.info(`Tienes una caja abierta con saldo S/. ${caja.saldoActual}`);
        } else {
          this.notify.warning('Debes abrir una caja antes de realizar una compra');
        }
      },
      error: (err) => {
        this.logger.error('Error verificando caja abierta', err);
      }
    });
  }

  /**
   * 📦 Método manual (fallback)
   */
  cargarCarritoUsuario() {
    this.ventasService.listarCarritoUsuario().subscribe({
      next: data => {
        this.carritoUsuario = data;
        this.recalcularTotales();
      }
    });
  }

  /**
   * ➕ Agregar producto al carrito
   */
  agregarAlCarrito() {
    if (!this.vinoSeleccionadoActual) {
      this.notify.warning('Seleccione un vino');
      return;
    }

    const venta: Venta = {
      sucursal: { idSucursal: this.vinoSeleccionadoActual.idSucursal },
      detalles: [{
        idVino: this.vinoSeleccionadoActual.idVino,
        cantidadLitros: this.cantidadCtrl.value
      }]
    };

    this.ventasService.agregarProductoCarrito(venta).subscribe({
      next: (res) => {
        if (res.success) {
          this.notify.success(res.message);

          this.cargarCarritoUsuario();
        }
      }
    });
  }

  /**
   * ❌ Eliminar producto del carrito
   */
  eliminarProducto(item: CarritoVentaView) {
    this.ventasService.retirarProductoCarrito(item.idVenta, item.idVino).subscribe({
      next: (res) => {
        if (res.success) {
          this.notify.success(res.message);
        }
      }
    });
  }

  /**
   * 💰 Confirmar venta
   */
  confirmarVenta() {
    if (!this.carritoUsuario.length) return;

    const idVenta = this.carritoUsuario[0].idVenta;

    this.ventasService.confirmarVenta(idVenta, this.metodoPagoSeleccionado!, this.descuento)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success(res.message);

            this.carritoUsuario = [];
            this.form.reset();
            this.recalcularTotales();
          }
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

    cantidadCtrl.enable(); // 👈 AQUI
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
}