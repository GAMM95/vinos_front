import {
  Component,
  Input,
  OnChanges,
  EventEmitter,
  Output,
  OnInit,
} from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import { FormModule, ButtonModule } from '@coreui/angular';

import { Vino } from '../../../../models/vino';
import { VinoService } from '../../../../services/mantenedores/vino/vino.service';
import { CategoriaCbo } from '../../../../models/dto/dropdowns/categoriaCbo';
import { ComboService } from '../../../../services/combos/combo.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';

@Component({
  selector: 'app-vino-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './vino-form.component.html',
  styleUrl: './vino-form.component.scss',
})
export class VinoFormComponent implements OnChanges, OnInit {
  @Input() vino: Vino | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  /** Formulario de vino */
  form: FormGroup = new FormGroup({
    nombre: new FormControl('', [Validators.required]),
    descripcion: new FormControl(''),
    idCategoria: new FormControl('', [Validators.required]),
  });

  // Opciones de categoria
  categorias: CategoriaCbo[] = [];

  // Constructor
  constructor(
    private vinoService: VinoService,
    private comboService: ComboService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

  /** Inicializar componente */
  ngOnInit(): void {
    this.logger.info('[VinoFormComponent] Inicializando componente');
    this.comboService.listarCboCategoria().subscribe({
      next: (data: CategoriaCbo[]) => {
        this.categorias = data;
        this.logger.info('[VinoFormComponent] Categorias cargadas', data);
      },
      error: (err) => {
        this.logger.error(
          '[VinoFormComponent] Error al cargar categorias',
          err,
        );
        this.notify.error(
          err.error?.message || 'Error inesperado al cargar categorias',
        );
      },
    });
  }

  /** Detectar cambios en las propiedades de entrada */
  ngOnChanges(): void {
    if (this.vino) {
      this.modo = 'editar';
      this.form.patchValue({
        nombre: this.vino.nombre,
        descripcion: this.vino.descripcion,
        idCategoria: this.vino.categoria.idCategoria,
      });
      this.logger.info('[VinoFormComponent] Editando vino', this.vino);
    } else {
      this.limpiarFormulario();
    }
  }

  /** Limpiar formulario */
  private limpiarFormulario() {
    this.form.reset({
      nombre: '',
      descripcion: '',
      idCategoria: '',
    });
    this.modo = 'crear';
    this.vino = null;
    this.logger.warn('[VinoFormComponent] Formulario limpio, modo crear');
  }

  /** Registrar o actualizar vino */
  guardarVino() {
    this.form.markAllAsTouched();
    this.logger.info('[VinoFormComponent] Guardando vino', this.form.value);

    if (this.form.invalid) {
      this.notify.warning('Complete todos los campos requeridos.','Validación');
      this.logger.warn('[VinoFormComponent] Formulario inválido');
      return;
    }

    // Preparar datos
    const { nombre, descripcion, idCategoria } = this.form.value;
    const cat = this.categorias.find((c) => c.idCategoria === +idCategoria);
    const data: Vino = {
      nombre: nombre!.trim(),
      descripcion,
      categoria: cat
        ? { idCategoria: cat.idCategoria, nombreCategoria: cat.nombreCategoria }
        : { idCategoria },
    };

    // Crear vino
    if (this.modo === 'crear') {
      this.vinoService.registrarVino(data).subscribe({
        next: (res) => {
          this.logger.info('[VinoFormComponent] Vino registrado', res);
          if (res.success) {
            this.notify.success(res.message);
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          }else{
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al registrar vino');
          }
        },
        error: (err) => {
          this.logger.error('[VinoFormComponent] Error al registrar vino', err);
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });

      // Actualizar vino
    } else if (this.vino?.idVino) {
      this.vinoService.actualizarVino(this.vino.idVino, data).subscribe({
        next: (res) => {
          this.logger.info('[VinoFormComponent] Vino actualizado', res);
          if (res.success) {
            this.notify.success(res.message);
            this.refresh.emit();
            this.close.emit();
          }else{
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al actualizar vino');
          }
        },
        error: (err) => {
          this.logger.error(
            '[VinoFormComponent] Error al actualizar vino',
            err,
          );
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });
    }
  }

  /** Cancelar formulario */
  cancelarFormulario() {
    this.logger.warn('[VinoFormComponent] Cancelando formulario de vino');
    this.close.emit();
    this.limpiarFormulario();
  }
}
