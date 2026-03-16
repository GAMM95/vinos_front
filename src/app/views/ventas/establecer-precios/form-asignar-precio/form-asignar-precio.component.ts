import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Precio } from '../../../../models/precio';
import { PrecioView } from '../../../../models/dto/views/PrecioView';
import { EstadoRegistro } from '../../../../models/enum/estadoRegistro';
import { LoggerService } from '../../../../core/services/logger.service';

@Component({
  selector: 'app-form-asignar-precio',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-asignar-precio.component.html'
})
export class FormAsignarPrecioComponent implements OnInit, OnChanges {

  // Eventos
  @Input() vinoSeleccionado!: PrecioView | null;
  @Output() asignar = new EventEmitter<Precio>();

  form!: FormGroup;

  // Constructor
  constructor(
    private fb: FormBuilder,
    private logger: LoggerService
  ) { }

  /** Inicializar componente */
  ngOnInit(): void {
    this.form = this.fb.group({
      precioVenta: [null, [Validators.required, Validators.min(0)]]
    });
  }

  /** Estado de la UI */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['vinoSeleccionado'] && this.vinoSeleccionado && this.form) {
      this.logger.debug('Cargando precio en formulario', this.vinoSeleccionado);
      this.form.patchValue({
        precioVenta: this.vinoSeleccionado.precioVenta
      });
    }
  }

  /** Asignar precio */
  asignarPrecio() {
    this.logger.debug('Asignando precio...');
    if (this.form.invalid || !this.vinoSeleccionado) {
      this.form.markAllAsTouched();
      return;
    }

    const precio: Precio = {
      idPrecio: 0,
      vino: {
        idVino: this.vinoSeleccionado.idVino
      } as any,
      sucursal: {
        idSucursal: this.vinoSeleccionado.idSucursal
      } as any,
      precioVenta: this.form.value.precioVenta,
      fechaInicio: new Date().toISOString(),
      fechaFin: null as any,
      estado: EstadoRegistro.ACTIVO
    };
    this.logger.debug('Precio enviado', precio);
    this.asignar.emit(precio);
  }

  /** Helpers */
  get precioVenta() {
    return this.form.get('precioVenta');
  }

}