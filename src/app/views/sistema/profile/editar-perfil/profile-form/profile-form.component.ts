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
  AsyncValidatorFn,
  AbstractControl,
} from '@angular/forms';
import { IconDirective } from '@coreui/icons-angular';

import { FormModule, ButtonModule } from '@coreui/angular';
import { PerfilService } from '../../../../../services/sistema/perfil/perfil.service';
import { UsuarioService } from '../../../../../services/sistema/usuario/usuario.service';
import { LoggerService } from '../../../../../core/services/logger.service';
import { Usuario } from '../../../../../models/usuario';
import { catchError, debounceTime, first, map, of, switchMap } from 'rxjs';
import { NotificationService } from '../../../../../core/services/notification/notification.service';

@Component({
  selector: 'app-profile-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule, IconDirective],
  templateUrl: './profile-form.component.html',
  styleUrl: './profile-form.component.scss',
})
export class ProfileFormComponent implements OnChanges {
  // Usuario completo recibido desde ProfileComponent
  @Input() perfil: Usuario | null = null;
  // Eventos para cerrar modal y refrescar datos
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  // Control del modo (solo edición en este caso)
  modo: 'crear' | 'editar' = 'crear';

  // Formulario reactivo
  form: FormGroup = new FormGroup({
    username: new FormControl('', {
      // validators: [Validators.required],
      asyncValidators: [this.usernameValidator()],
      updateOn: 'change', // validación en cada tecla
    }),
    nombres: new FormControl('', Validators.required),
    apellidoPaterno: new FormControl('', Validators.required),
    apellidoMaterno: new FormControl('', Validators.required),
    celular: new FormControl(''),
    email: new FormControl('', Validators.email),
    domicilio: new FormControl(''),
  });

  usernameStatus: 'checking' | 'available' | 'taken' | null = null;

  constructor(
    private perfilService: PerfilService,
    private usuarioService: UsuarioService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

  /** Se ejecuta cada vez que cambia el @Input perfil */
  ngOnChanges(): void {
    if (this.perfil?.persona) {
      this.modo = 'editar';

      // Mapeo correcto desde perfil.persona
      this.form.patchValue({
        username: this.perfil.username,
        nombres: this.perfil.persona.nombres,
        apellidoPaterno: this.perfil.persona.apellidoPaterno,
        apellidoMaterno: this.perfil.persona.apellidoMaterno,
        celular: this.perfil.persona.celular,
        email: this.perfil.persona.email ?? '',
        domicilio: this.perfil.persona.domicilio,
      });

      this.logger.debug(
        '📝 Formulario cargado con datos del perfil',
        this.form.value,
      );
    } else {
      // Seguridad por si se abre sin datos
      this.modo = 'crear';
      this.form.reset();
    }
  }

  /** Async validator para username */
  usernameValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value?.trim()) {
        this.usernameStatus = null;
        return of(null);
      }

      // Ignorar el username actual del usuario
      if (this.perfil && control.value === this.perfil.username) {
        this.usernameStatus = 'available';
        return of(null);
      }

      this.usernameStatus = 'checking';

      return of(control.value).pipe(
        debounceTime(500),
        switchMap((username) =>
          this.usuarioService
            .verificarUsername(username, this.perfil?.idUsuario)
            .pipe(
              map((disponible) => {
                if (disponible) {
                  this.usernameStatus = 'available';
                  return null; // válido
                } else {
                  this.usernameStatus = 'taken';
                  return { usernameTaken: true };
                }
              }),
              catchError(() => {
                this.usernameStatus = 'taken';
                return of({ usernameTaken: true });
              }),
              first(),
            ),
        ),
      );
    };
  }

  /** Actualizar perfil */
  actualizarPerfil(): void {
    if (this.form.invalid || !this.perfil) {
      this.logger.warn('⚠️ Formulario inválido');
      return;
    }

    const payload = {
      username: this.form.value.username?.trim() || this.perfil.username,
      persona: {
        ...this.perfil.persona,
        ...this.form.value,
        email: this.form.value.email || null,
      },
    };

    this.logger.debug('🔄 Enviando actualización de perfil:', payload);

    const usernameCambiado = payload.username !== this.perfil.username;

    // Llamar al servicio
    this.perfilService
      .actualizarPerfil(this.perfil.idUsuario, payload)
      .subscribe({
        next: (res) => {
          if (res.message) this.logger.info(res.message); // Mostrar mensaje de respuesta

          // Si la actualización fue exitosa, actualizar BehaviorSubject
          if (res.success) {
            this.notify.success(res.message);
            this.logger.info(res.message);
            const usuarioActualizado = {
              ...this.perfil!,
              username: payload.username,
              persona: { ...payload.persona },
            };
            this.perfilService['usuarioSubject'].next(usuarioActualizado);

            // Cerrar modal y refrescar datos
            this.close.emit();
            this.refresh.emit();
          } else {
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al actualizar perfil');
          }
        },
        error: (err) => {
          // Mostrar mensaje de error del backend
          const mensajeError =
            err.error?.message || 'Error al actualizar perfil';
          this.notify.error(mensajeError);
          this.logger.error('❌ Error al actualizar perfil:', err);

          // Restaurar valores originales en el formulario
          if (this.perfil) {
            this.resetUsernameControl(this.perfil.username);
            this.patchForm(this.perfil);
            this.perfilService['usuarioSubject'].next(this.perfil);
          }
          // Cerrar modal
          this.close.emit();
        },
      });
  }

  /** Cancelar formulario  */
  cancelarFormulario(): void {
    this.logger.debug('🚫 Cancelando formulario de edición de perfil...');

    // Restaurar los valores originales del usuario
    if (this.perfil) {
      this.resetUsernameControl(this.perfil.username);
      this.patchForm(this.perfil);
    }
    this.close.emit();
  }

  /** Aplicar valores del usuario al formulario */
  private patchForm(perfil: Usuario) {
    this.form.patchValue({
      username: perfil.username,
      nombres: perfil.persona.nombres,
      apellidoPaterno: perfil.persona.apellidoPaterno,
      apellidoMaterno: perfil.persona.apellidoMaterno,
      celular: perfil.persona.celular,
      email: perfil.persona.email,
      domicilio: perfil.persona.domicilio,
    });
  }

  /** Restablecer el control de username */
  private resetUsernameControl(username: string) {
    const control = this.form.get('username');
    if (!control) return;
    this.usernameStatus = null;
    control.reset(username, {
      emitEvent: false,
      onlySelf: true,
    });
    control.markAsPristine();
    control.markAsUntouched();
    control.updateValueAndValidity({ onlySelf: true });
  }
}
