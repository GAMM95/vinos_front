import {
  Component,
  Input,
  OnChanges,
  Output,
  EventEmitter,
  OnInit,
} from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { FormModule, ButtonModule } from '@coreui/angular';

import { CatalogoService } from '../../../../services/mantenedores/catalogo/catalogo.service';
import { ComboService } from '../../../../services/combos/combo.service';
import { LoggerService } from '../../../../core/services/logger.service';

import { Catalogo } from '../../../../models/catalogo';
import { Proveedor } from '../../../../models/proveedor';
import { VinoCbo } from '../../../../models/dropdowns/vinoCbo';
import { PresentacionCbo } from '../../../../models/dropdowns/presentacionCbo';
import { TipoVino } from '../../../../models/enum/tipoVino';
import { CatalogoView } from '../../../../models/views/catalogoView';

@Component({
  selector: 'app-catalogo-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './catalogo-form.component.html',
  styleUrl: './catalogo-form.component.scss',
})
export class CatalogoFormComponent implements OnInit, OnChanges {
  // Para crear desde proveedor
  @Input() proveedor: Proveedor | null = null;

  // Para editar: siempre llega la vista
  @Input() catalogo: CatalogoView | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  tiposVino = Object.values(TipoVino);
  vinos: VinoCbo[] = [];
  presentaciones: PresentacionCbo[] = [];

  form: FormGroup = new FormGroup({
    idCatalogo: new FormControl<number | null>(null),
    idProveedor: new FormControl<number | null>(null, Validators.required),
    codProveedor: new FormControl('', Validators.required),
    idVino: new FormControl<number | null>(null, Validators.required),
    idPresentacion: new FormControl<number | null>(null, Validators.required),
    precioUnidad: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0),
    ]),
    tipoVino: new FormControl<TipoVino | null>(null, Validators.required),
  });

  constructor(
    private catalogoService: CatalogoService,
    private comboService: ComboService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.cargarCombos();
  }

  ngOnChanges(): void {
    if (this.proveedor) {
      // CREAR NUEVO CATÁLOGO DESDE PROVEEDOR
      this.modo = 'crear';
      this.form.reset({
        idCatalogo: null,
        idProveedor: this.proveedor.idProveedor,
        codProveedor: this.proveedor.codProveedor,
        idVino: null,
        idPresentacion: null,
        precioUnidad: null,
        tipoVino: null,
      });

      this.logger.debug(
        '📌 Formulario listo para crear catálogo desde proveedor:',
        this.form.value
      );
      return;
    }

    if (this.catalogo?.idCatalogo) {
      // EDITAR CATÁLOGO EXISTENTE
      this.modo = 'editar';
      this.form.reset({
        idCatalogo: this.catalogo.idCatalogo,
        idProveedor: this.catalogo.idProveedor,
        codProveedor: this.catalogo.codProveedor,
        idVino: this.catalogo.idVino,
        idPresentacion: this.catalogo.idPresentacion,
        precioUnidad: this.catalogo.precioUnidad,
        tipoVino: this.catalogo.tipoVino,
      });

      this.logger.debug(
        '✏️ Formulario inicializado para edición de catálogo:',
        this.form.value
      );
      return;
    }

    // LIMPIAR FORM SI NO HAY DATOS
    this.limpiarFormulario();
  }

  private cargarCombos(): void {
    // Combo de vinos
    this.logger.debug('🍷 Solicitando combo de vinos...');
    this.comboService.listarCboVino().subscribe({
      next: (data: VinoCbo[]) => {
        this.vinos = data;
        this.logger.info(
          `✅ Combo de vinos cargado. Total registros: ${data.length}`
        );
        this.logger.debug('Detalle vinos:', data);
      },
      error: (err) => {
        this.logger.error('❌ Error al cargar combo de vinos:', err);
      },
    });

    // Combo de presentaciones
    this.logger.debug('📦 Solicitando combo de presentaciones...');
    this.comboService.listarCboPresentacion().subscribe({
      next: (data: PresentacionCbo[]) => {
        this.presentaciones = data;
        this.logger.info(
          `✅ Combo de presentaciones cargado. Total registros: ${data.length}`
        );
        this.logger.debug('Detalle presentaciones:', data);
      },
      error: (err) => {
        this.logger.error('❌ Error al cargar combo de presentaciones:', err);
      },
    });
  }

  private limpiarFormulario(): void {
    this.logger.debug('🧹 Limpiando formulario de catálogo...');
    this.form.reset({
      idCatalogo: null,
      idProveedor: null,
      codProveedor: '',
      idVino: null,
      idPresentacion: null,
      precioUnidad: null,
      tipoVino: null,
    });
    this.modo = 'crear';
    this.catalogo = null;
    this.logger.debug('✅ Formulario limpio y listo para creación');
  }

  guardarCatalogo(): void {
    this.form.markAllAsTouched();

    if (!this.form.value.idProveedor) {
      this.logger.error('❌ No hay proveedor asignado al catálogo');
      alert('No se ha definido el proveedor para este catálogo.');
      return;
    }

    if (this.form.invalid) {
      this.logger.warn('⚠️ Formulario inválido');
      alert('Complete todos los campos requeridos.');
      return;
    }

    const f = this.form.value;

    const catalogo: Catalogo = {
      idCatalogo: f.idCatalogo ?? undefined,
      idProveedor: f.idProveedor!,
      idVino: f.idVino!,
      idPresentacion: f.idPresentacion!,
      precioUnidad: f.precioUnidad!,
      tipoVino: f.tipoVino!,
    };

    this.logger.debug('📦 Catálogo armado para envío:', catalogo);

    if (this.modo === 'crear') {
      this.catalogoService.registrarCatalogo(catalogo).subscribe({
        next: (res) => {
          this.logger.info(`📥 [CatalogoFormComponent] ${res.message}`);
          alert(res.message);
          if (res.success) {
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          }
        },
        error: (err) => alert(err.error?.message || 'Error inesperado'),
      });
    } else {
      this.catalogoService.actualizarCatalogo(catalogo).subscribe({
        next: (res) => {
          this.logger.info(`📥 [CatalogoFormComponent] ${res.message}`);
          alert(res.message);
          if (res.success) {
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          }
        },
        error: (err) => alert(err.error?.message || 'Error inesperado'),
      });
    }
  }

  /** Cancelar formulario */
  cancelarFormulario(): void {
    this.logger.debug('🚫 Cancelando formulario de catálogo...');
    this.close.emit();
    this.limpiarFormulario();
  }
}
