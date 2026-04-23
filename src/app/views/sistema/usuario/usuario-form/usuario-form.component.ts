import { Component, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, AsyncValidatorFn, AbstractControl } from '@angular/forms';
import { IconDirective } from '@coreui/icons-angular';
import { FormModule, ButtonModule } from '@coreui/angular';
import { catchError, debounceTime, first, map, of, Subscription, switchMap } from 'rxjs';
import { Usuario } from '../../../../models/usuario';
import { UsuarioService } from '../../../../services/sistema/usuario/usuario.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { Rol, ROL_LABEL } from '../../../../models/enum/rol';

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule, IconDirective, CommonModule],
  templateUrl: './usuario-form.component.html',
  styleUrl: './usuario-form.component.scss',
})
export class UsuarioFormComponent implements OnChanges {
  @Input() usuario: Usuario | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  public Rol = Rol; // Exponer el enum Rol al template
  public ROL_LABEL = ROL_LABEL; // Exponer el enum ROL_LABEL al template

  private subs = new Subscription();

  usernameStatus: 'checking' | 'available' | 'taken' | null = null;

  form: FormGroup = new FormGroup({
    rol: new FormControl(''),
    estado: new FormControl({ value: '', disabled: true }),
    username: new FormControl('', {
      validators: [Validators.required],
      asyncValidators: [this.usernameValidator()],
      updateOn: 'change',
    }),
    nombres: new FormControl('', Validators.required),
    apellidoPaterno: new FormControl('', Validators.required),
    apellidoMaterno: new FormControl('', Validators.required),
    celular: new FormControl(''),
    email: new FormControl('', Validators.required),
    domicilio: new FormControl(''),
  });

  constructor(
    private usuarioService: UsuarioService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) { }

  /* Inicio del componente */
  ngOnChanges(): void {
    if (!this.usuario?.persona) return;

    this.patchForm(this.usuario);

    this.logger.debug('📝 Formulario cargado con datos del usuario', this.form.value,);
  }

  /* Validación del username */
  private usernameValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) {
        this.usernameStatus = null;
        return of(null);
      }

      if (this.usuario && control.value === this.usuario.username) {
        this.usernameStatus = 'available';
        return of(null);
      }

      this.usernameStatus = 'checking';

      return of(control.value).pipe(
        debounceTime(500),
        switchMap((username) =>
          this.usuarioService
            .verificarUsername(username, this.usuario?.idUsuario)
            .pipe(
              map((disponible) => {
                this.usernameStatus = disponible ? 'available' : 'taken';
                return disponible ? null : { usernameTaken: true };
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

  /* Actualizar usuario */
  actualizarUsuario(): void {
    if (this.form.invalid || !this.usuario?.persona) {
      this.logger.warn('⚠️ Formulario inválido');
      return;
    }

    const usuarioActualizado: Usuario = {
      idUsuario: this.usuario.idUsuario,
      username: this.form.value.username!,
      rol: this.usuario.rol,
      estado: this.usuario.estado,
      rutaFoto: this.usuario.rutaFoto,
      persona: {
        idPersona: this.usuario.persona.idPersona,
        nombres: this.form.value.nombres!,
        apellidoPaterno: this.form.value.apellidoPaterno!,
        apellidoMaterno: this.form.value.apellidoMaterno!,
        celular: this.form.value.celular,
        email: this.form.value.email,
        domicilio: this.form.value.domicilio,
      },
    };

    this.logger.debug(
      '🔄 Enviando actualización de usuario',
      usuarioActualizado,
    );

    this.usuarioService
      .actualizarUsuario(usuarioActualizado.idUsuario, usuarioActualizado)
      .subscribe({
        next: (res) => {
          if (!res.success) {
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al actualizar usuario');
            return;
          } else {
            this.logger.info(res.message);
            this.notify.success(res.message);
            this.refresh.emit();
            this.close.emit();
          }
        },
        error: (err) => {
          this.notify.error('Error al actualizar usuario');
          this.logger.error('❌ Error al actualizar usuario', err);

          if (this.usuario) {
            this.resetUsernameControl(this.usuario.username);
            this.patchForm(this.usuario);
          }

          this.close.emit();
        },
      });
  }

  /** Cancelar formulario de edición de usuario */
  cancelarFormulario(): void {
    this.logger.debug('🚫 Cancelando formulario de edición de usuario...');

    if (this.usuario?.persona) {
      this.resetUsernameControl(this.usuario.username);
      this.patchForm(this.usuario);
    } else {
      this.form.reset();
      this.usernameStatus = null;
    }

    this.close.emit();
  }

  /** Resetear el control de username */
  private patchForm(usuario: Usuario): void {
    this.form.patchValue({
      rol: usuario.rol,
      estado: usuario.estado,
      username: usuario.username,
      nombres: usuario.persona.nombres,
      apellidoPaterno: usuario.persona.apellidoPaterno,
      apellidoMaterno: usuario.persona.apellidoMaterno,
      celular: usuario.persona.celular,
      email: usuario.persona.email,
      domicilio: usuario.persona.domicilio,
    });
  }

  /** Restablecer el control de username */
  private resetUsernameControl(username: string): void {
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

  onRolChange(event: Event): void {
    const nuevoRol = (event.target as HTMLSelectElement).value as Rol;

    if (!this.usuario?.idUsuario) return;

    this.usuarioService.cambiarRol(this.usuario.idUsuario, nuevoRol)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success(res.message);
            this.logger.info('Rol actualizado correctamente');

            // actualizar estado local
            if (this.usuario) {
              this.usuario.rol = nuevoRol as any;
            }

            this.refresh.emit();
          } else {
            this.notify.warning(res.message);
          }
        },
        error: (err) => {
          this.notify.error('Error al cambiar rol');
          this.logger.error(err);
        }
      });
  }
}
