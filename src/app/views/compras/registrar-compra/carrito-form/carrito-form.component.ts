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
import { VinoCompraView } from '../../../../models/dto/views/vinoCompraView';
import { LoggerService } from '../../../../core/services/logger.service';
import { ComprasService } from '../../../../services/logistica/compras/compras.service';
import { Compra } from '../../../../models/compra';
import { NotificationService } from '../../../../core/services/notification/notification.service';

@Component({
  selector: 'app-carrito-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './carrito-form.component.html',
  styleUrl: './carrito-form.component.scss',
})
export class CarritoFormComponent implements OnChanges {
  @Input() catalogo: VinoCompraView | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  form = new FormGroup({
    cantidad: new FormControl(1, [Validators.required, Validators.min(1)]),
  });

  constructor(
    private logger: LoggerService,
    private compraService: ComprasService,
    private notify: NotificationService,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['catalogo'] && this.catalogo) {
      this.form.reset({ cantidad: 1 });
    }
  }

  /** Agregar al carrito */
  agregarAlCarrito(): void {
    if (!this.catalogo) return;

    const cantidad = this.form.value.cantidad ?? 1;

    const compra: Compra = {
      detalles: [
        {
          idCatalogo: this.catalogo.idCatalogo,
          cantidad: cantidad,
        },
      ],
    };

    this.logger.info('🛒 Enviando al carrito', compra);

    this.compraService.agregarProductoAlCarrito(compra).subscribe({
      next: (res) => {
        if (res.success) {
          this.logger.info(
            '✅ [CarritoFormComponent] Agregado al carrito:',
            res.message,
          );
          this.notify.success(res.message);
          this.compraService.actualizarCarrito();
          this.form.reset({ cantidad: 1 });
          this.close.emit(); // cerramos modal
        } else {
          this.logger.warn('⚠️ No se pudo agregar:', res.message);
          this.notify.warning(res.message);
        }
      },
      error: (err) => {
        this.logger.error('❌ Error al agregar al carrito', err);
        this.notify.error(err.error?.message || 'Error al agregar al carrito');
      },
    });
  }

  /** Incrementar cantidad en el modal */
  incrementar() {
    const valor = this.form.value.cantidad ?? 1;
    this.form.patchValue({ cantidad: valor + 1 });
  }

  /** Decrementar cantidad en el modal */
  decrementar() {
    const valor = this.form.value.cantidad ?? 1;
    if (valor > 1) {
      this.form.patchValue({ cantidad: valor - 1 });
    }
  }

  /** Calcular subtotal del producto seleccionado */
  get subtotal(): number {
    if (!this.catalogo) return 0;
    return (this.form.value.cantidad ?? 1) * this.catalogo.precioUnidad;
  }

  /** Continuar compra */
  continuarCompra(): void {
    this.logger.info('➡️ Continuar compra', this.catalogo);
    this.close.emit();
  }
}
