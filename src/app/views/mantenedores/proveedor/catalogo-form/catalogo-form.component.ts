import {
  Component,
  Input,
  OnChanges,
  Output,
  EventEmitter,
  OnInit,
} from '@angular/core';
import { CatalogoService } from '../../../../services/mantenedores/catalogo/catalogo.service';
import { Catalogo } from '../../../../models/catalogo';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { FormModule, ButtonModule } from '@coreui/angular';
import { LoggerService } from '../../../../core/services/logger.service';
import { VinoCbo } from '../../../../models/dropdowns/vinoCbo';
import { PresentacionCbo } from '../../../../models/dropdowns/presentacionCbo';
import { ComboService } from '../../../../services/combos/combo.service';
import { Proveedor } from '../../../../models/proveedor';

@Component({
  selector: 'app-catalogo-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './catalogo-form.component.html',
  styleUrl: './catalogo-form.component.scss',
})
export class CatalogoFormComponent implements OnChanges, OnInit {
  @Input() proveedor: Proveedor | null = null;
  @Input() catalogo: Catalogo | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  // Formulario Reactivo
  form: FormGroup = new FormGroup({
    idCatalogo: new FormControl(null),
    idProveedor: new FormControl(null, Validators.required),
    codProveedor: new FormControl('', Validators.required),
    idVino: new FormControl('', Validators.required), // string
    idPresentacion: new FormControl('', Validators.required), // string
    litrosUnidad: new FormControl(''),
    precioUnidad: new FormControl('', [Validators.required, Validators.min(0)]),
    observacion: new FormControl(''),
  });

  // Combos
  vinos: VinoCbo[] = [];
  presentaciones: PresentacionCbo[] = [];

  constructor(
    private catalogoService: CatalogoService,
    private logger: LoggerService,
    private comboService: ComboService
  ) {}

  ngOnInit(): void {
    this.cargarCombos();
  }

  private cargarCombos(): void {
    this.comboService.listarCboVino().subscribe({
      next: (data: VinoCbo[]) => {
        this.vinos = data;
      },
      error: (err) => {
        alert('Error al cargar el combo de vinos');
        this.logger.error('❌ [CatalogoComponent] listarCboVino:', err);
      },
    });

    this.comboService.listarCboPresentacion().subscribe({
      next: (data: PresentacionCbo[]) => {
        this.presentaciones = data;
      },
      error: (err) => {
        alert('Error al cargar el combo de presentaciones');
        this.logger.error('❌ [CatalogoComponent] listarCboPresentacion:', err);
      },
    });
  }

  ngOnChanges(): void {
    // CASO 1: Crear catálogo desde proveedor
    if (this.proveedor && !this.catalogo) {
      this.modo = 'crear';

      this.form.patchValue({
        idCatalogo: null,
        idProveedor: this.proveedor.idProveedor,
        codProveedor: this.proveedor.codProveedor,
        idVino: null,
        idPresentacion: null,
        litrosUnidad: '',
        precioUnidad: null,
        observacion: '',
      });
      return;
    }

    // CASO 2: Editar catálogo existente
    if (this.catalogo?.idCatalogo) {
      this.modo = 'editar';

      this.form.patchValue({
        idCatalogo: this.catalogo.idCatalogo,
        idProveedor: this.catalogo.idProveedor,
        codProveedor: this.catalogo.codProveedor,
        idVino: this.catalogo.idVino,
        idPresentacion: this.catalogo.idPresentacion,
        litrosUnidad: this.catalogo.litrosUnidad,
        precioUnidad: this.catalogo.precioUnidad,
        observacion: this.catalogo.observacion,
      });
      return;
    }

    // CASO 3: Limpieza total
    this.limpiarFormulario();
  }

  private limpiarFormulario(): void {
    this.form.reset({
      idCatalogo: null,
      idProveedor: null,
      codProveedor: '',
      idVino: null,
      idPresentacion: null,
      litrosUnidad: '',
      precioUnidad: null,
      observacion: '',
    });
    this.modo = 'crear';
    this.catalogo = null;
  }

  guardarCatalogo(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload: Catalogo = {
      ...this.form.value,
    } as Catalogo;

    if (this.modo === 'crear') {
      this.catalogoService.registrarCatalogo(payload).subscribe({
        next: (res) => {
          if (res.success) {
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          } else {
            alert(res.message);
          }
        },
        error: (err) => {
          this.logger.error('❌ Error al registrar catálogo:', err);
        },
      });
    } else {
      const id = this.form.get('idCatalogo')?.value;
      if (!id) {
        alert('No se pudo obtener el ID del catálogo para actualizar.');
        return;
      }

      this.catalogoService.actualizarCatalogo(id, payload).subscribe({
        next: (res) => {
          if (res.success) {
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          } else {
            alert(res.message);
          }
        },
        error: (err) => {
          this.logger.error('❌ Error al actualizar catálogo:', err);
        },
      });
    }
  }

  cancelarFormulario() {
    this.logger.debug('Cancelando formulario de catálogo...');
    this.close.emit();
    this.limpiarFormulario();
  }
}
