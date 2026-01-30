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
import { ComprasService } from '../../../../services/compras/compras.service';
import { Compra } from '../../../../models/compra';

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
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['catalogo'] && this.catalogo) {
      this.form.reset({ cantidad: 1 });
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
          alert(res.message);
          // Ver de resetear pero con los filtros
          // 🔔 Avisamos al padre
          this.refresh.emit();
          // opcional
          this.form.reset({ cantidad: 1 });
          this.close.emit();
        } else {
          this.logger.warn('⚠️ No se pudo agregar:', res.message);
          alert(res.message);
        }
      },
      error: (err) => {
        this.logger.error('❌ Error al agregar al carrito', err);
        alert(err.error?.message || 'Error al agregar al carrito');
      },
    });
  }

  /** Continuar compra */
  continuarCompra(): void {
    this.logger.info('➡️ Continuar compra', this.catalogo);
    this.close.emit();
  }
}
