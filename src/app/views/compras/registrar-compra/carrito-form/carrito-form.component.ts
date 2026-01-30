import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VinoCompraView } from '../../../../models/views/vinoCompraView';
import { LoggerService } from '../../../../core/services/logger.service';

@Component({
  selector: 'app-carrito-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './carrito-form.component.html',
  styleUrl: './carrito-form.component.scss',
})
export class CarritoFormComponent implements OnChanges {
  @Input() catalogo!: VinoCompraView;
  @Output() close = new EventEmitter<void>();

  form = new FormGroup({
    cantidad: new FormControl(1, [Validators.required, Validators.min(1)]),
  });

  constructor(private logger: LoggerService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['catalogo']) {
      this.form.patchValue({ cantidad: 1 });
    }
  }

  incrementar() {
    this.logger.info('Incrementando cantidad');
    const valor = this.form.value.cantidad ?? 1;
    this.form.patchValue({ cantidad: valor + 1 });
  }

  decrementar() {
    this.logger.info('Decrementando cantidad');
    const valor = this.form.value.cantidad ?? 1;
    if (valor > 1) {
      this.form.patchValue({ cantidad: valor - 1 });
    }
  }

  get subtotal(): number {
    if (!this.catalogo) return 0;
    return (this.form.value.cantidad ?? 1) * this.catalogo.precioUnidad;
  }

  /** Agregar al carrito */
  agregarAlCarrito() {
    const cantidad = this.form.value.cantidad!;
    this.logger.info('🛒 Agregar', this.catalogo, 'Cantidad:', cantidad);
  }

  /** Continuar compra */
  continuarCompra(): void {
    this.logger.info('➡️ Continuar compra', this.catalogo);
    this.close.emit();
  }
}
