import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective, ModalHeaderComponent, ModalFooterComponent, ModalComponent, ModalBodyComponent, ButtonDirective } from '@coreui/angular';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { SelectorVinoComponent } from './selector-vino/selector-vino.component';
import { StockView } from '../../../models/views/StockView';
import { IconDirective } from '@coreui/icons-angular';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-registrar-venta',
  standalone: true,
  imports: [CommonModule, IconDirective,
    CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective,
    ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent, ButtonDirective,
    SelectorVinoComponent, ReactiveFormsModule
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

  // Modal
  @ViewChild(SelectorVinoComponent) selectorVino!: SelectorVinoComponent;
  modalSelectorVino = false;
  vinoSeleccionadoActual?: StockView;

  /* Constructor */
  constructor(
    private fb: FormBuilder,
    private logger: LoggerService,
    private notify: NotificationService,
    // private ventasService: VentasService,
  ) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      cantidad: [null, [Validators.min(1)]],
      precioUnitario: [null, [Validators.required, Validators.min(0)]]
    });
  }

  // vinoSeleccionado(vino: StockView) {
  //   this.logger.debug('Vino seleccionado', vino);
  //   this.vinoSeleccionadoActual = vino;
  //   this.cerrarModalSelectorVino();
  // }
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
    this.modalSelectorVino = true;
  }

  cerrarModalSelectorVino() {
    this.logger.debug('Cerrando modal de selección de vino...');
    this.modalSelectorVino = false;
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
