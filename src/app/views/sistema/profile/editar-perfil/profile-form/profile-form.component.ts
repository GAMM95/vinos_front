import {
  Component,
  Input,
  OnChanges,
  EventEmitter,
  Output,
} from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { FormModule, ButtonModule } from '@coreui/angular';
import { PerfilService } from '../../../../../services/sistema/perfil/perfil.service';
import { LoggerService } from '../../../../../core/services/logger.service';

@Component({
  selector: 'app-profile-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './profile-form.component.html',
  styleUrl: './profile-form.component.scss',
})
export class ProfileFormComponent implements OnChanges {
  @Input() perfil: any | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  form: FormGroup = new FormGroup({
    nombres: new FormControl('', Validators.required),
    apellidoPaterno: new FormControl('', Validators.required),
    apellidoMaterno: new FormControl('', Validators.required),
    celular: new FormControl('', Validators.required),
    domicilio: new FormControl('', Validators.required),
  });

  constructor(
    private perfilService: PerfilService,
    private logger: LoggerService
  ) {}

  ngOnChanges(): void {
    if (this.perfil) {
      this.modo = 'editar';
      this.form.patchValue({
        nombres: this.perfil.nombres,
        apellidoPaterno: this.perfil.apellidoPaterno,
        apellidoMaterno: this.perfil.apellidoMaterno,
        celular: this.perfil.celular,
        domicilio: this.perfil.domicilio,
      });
    } else {
      this.modo = 'crear';
      this.form.reset();
    }
  }

  /** Actualizar perfil */
  actualizarPerfil(): void {
    this.logger.debug('🔄 Actualizando perfil...');
    this.logger.debug('Datos de perfil:', this.perfil);
  }

  /** Cancelar formulario */
  cancelarFormulario() {
    this.logger.debug('🚫 Cancelando formulario de edicion de perfil...');
    this.form.reset();
    this.close.emit();
  }
}
