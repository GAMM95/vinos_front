import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective, ModalHeaderComponent, ModalFooterComponent, ModalComponent, ModalBodyComponent, ButtonDirective, DropdownComponent, ButtonGroupComponent, DropdownToggleDirective, DropdownMenuDirective, DropdownItemDirective, DropdownDividerDirective } from '@coreui/angular';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { SelectorVinoComponent } from './selector-vino/selector-vino.component';
import { StockView } from '../../../models/dto/views/StockView';
import { IconDirective } from '@coreui/icons-angular';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CarritoVentaView } from '../../../models/dto/views/CarritoVentaView';
import { VentasService } from '../../../services/ventas/ventas/ventas.service';
import { Venta } from '../../../models/venta';

@Component({
  selector: 'app-registrar-venta',
  standalone: true,
  imports: [CommonModule, IconDirective,
    CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective,
    ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent, ButtonDirective,
    ButtonDirective, SelectorVinoComponent, ReactiveFormsModule
  ],
  templateUrl: './registrar-venta.component.html',
  styleUrl: './registrar-venta.component.scss',
})
export class RegistrarVentaComponent {
  // Propiedades
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  form!: FormGroup;
  stockDisponible = 0;

  // Data seleccionada
  carritoUsuario: CarritoVentaView[] = [];

  // Modal
  @ViewChild(SelectorVinoComponent) selectorVino!: SelectorVinoComponent;
  modalSelectorVino = false;
  vinoSeleccionadoActual?: StockView;

  /* Constructor */
  constructor(
    private fb: FormBuilder,
    private logger: LoggerService,
    private notify: NotificationService,
    private ventasService: VentasService,
  ) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      cantidad: [null, [Validators.min(1)]],
      precioUnitario: [null, [Validators.required, Validators.min(0)]]
    });
    this.cargarCarritoUsuario();
  }

  /** Cargar carrito del usuario logueado */
  cargarCarritoUsuario() {
    this.ventasService.listarCarritoUsuario().subscribe({
      next: data => {
        this.carritoUsuario = data;
        this.logger.debug('Carrito usuario', data);
      },
      error: err => {
        this.logger.error('Error al cargar carrito', err);
      }
    });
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

  /** Agregar al carrito */
  agregarAlCarrito() {
    this.logger.debug('Intentando agregar producto al carrito');
    if (!this.vinoSeleccionadoActual) {
      this.logger.debug('No hay vino seleccionado');
      this.notify.warning('Seleccione un vino');
      return;
    }

    const cantidad = this.cantidadCtrl.value;

    if (!cantidad || cantidad <= 0) {
      this.logger.debug('Cantidad inválida', cantidad);
      this.notify.warning('Ingrese una cantidad válida');
      return;
    }

    const venta: Venta = {
      sucursal: {
        idSucursal: this.vinoSeleccionadoActual.idSucursal
      },
      detalles: [
        {
          idVino: this.vinoSeleccionadoActual.idVino,
          cantidadLitros: cantidad
        }
      ]
    };

    this.logger.debug('Enviando venta al carrito', venta);
    this.ventasService.agregarProductoCarrito(venta).subscribe({
      next: (res) => {

        this.logger.info('Respuesta recibida al agregar producto al carrito', res);

        if (res.success) {
          this.notify.success(res.message || 'Producto agregado al carrito');
          this.logger.debug('Recargando carrito del usuario...');

          this.cargarCarritoUsuario();

          this.logger.debug('Limpiando selección actual');
          this.vinoSeleccionadoActual = undefined;
          this.form.reset();

        } else {
          this.logger.warn('No se pudo agregar el producto al carrito', res.message);
          this.notify.warning(res.message || 'No se pudo agregar el producto al carrito');
        }
      },
      error: (err) => {
        this.logger.error('Error al agregar producto al carrito', err);
        this.notify.error(err.error?.message || 'Error al agregar producto al carrito');
      }
    });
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

  get cantidadCtrl() {
    return this.form.controls['cantidad'];
  }

  get precioTotal(): number | null {
    if (!this.vinoSeleccionadoActual) return null;
    const precio = this.vinoSeleccionadoActual.precioVenta ?? 0;
    const cantidad = this.cantidadCtrl.value ?? 0;
    return precio * cantidad;
  }
}
