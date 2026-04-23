import { Component, inject } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';

import { DataStatePanelComponent } from '../../../../shared/components/data-state-panel/data-state-panel.component';
import { UsuarioService } from '../../../../services/sistema/usuario/usuario.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { passwordFuerte } from '../../../../shared/utils/validators/password-fuerte.validator';
import { PasswordStrengthComponent } from '../../../../shared/components/password-strength/password-strength.component';
import { EyeToggleComponent } from '../../../../shared/components/eye-toggle/eye-toggle.component';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { RestorePassService } from '../../../../auth/services/restorePass/restore-pass.service';

@Component({
  selector: 'app-cambiar-contrasena',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DataStatePanelComponent,
    PasswordStrengthComponent,
    EyeToggleComponent,
  ],
  templateUrl: './cambiar-contrasena.component.html',
  styleUrls: ['./cambiar-contrasena.component.scss'],
})
export class CambiarContrasenaComponent {
  loading = false; // Controla el estado de carga del formulario
  errorMessage: string | null = null; // Mensaje de error a mostrar en el panel

  /** Formulario reactivo para cambio de contraseña */
  form = new FormGroup(
    {
      passwordActual: new FormControl('', Validators.required),
      password: new FormControl('', [Validators.required, passwordFuerte]),
      passwordConfirm: new FormControl('', Validators.required),
    },
    { validators: this.passwordsMatch },
  );

  // Inyeccion de dependencias
  private logger = inject(LoggerService);
  private notify = inject(NotificationService);
  private restorePassService = inject(RestorePassService);


  /** Valida que las contraseñas coincidan */
  private passwordsMatch(control: AbstractControl): ValidationErrors | null {
    const p1 = control.get('password')?.value;
    const p2 = control.get('passwordConfirm')?.value;
    return p1 === p2 ? null : { passwordsMismatch: true };
  }

  /** Indica si el usuario ya interactuó con el campo password */
  get passwordTouched(): boolean {
    const control = this.form.get('password');
    return !!control && (control.dirty || control.touched);
  }

  /** Valor actual de la contraseña */
  get passwordValue(): string {
    return this.form.get('password')?.value || '';
  }

  /** Envía la solicitud para cambiar la contraseña del usuario */
  cambiarPassword(): void {
    this.logger.debug('🔐 Intentando cambiar contraseña');

    if (this.form.invalid) {
      this.logger.warn('⚠️ Formulario inválido', this.form.errors);
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    const { passwordActual, password } = this.form.value;

    this.logger.debug('📤 Enviando solicitud de cambio de contraseña');

    this.restorePassService.cambiarPassword(passwordActual!, password!).subscribe({
      next: (res) => {
        this.loading = false;
        this.logger.debug('📥 Respuesta del backend:', res);

        if (!res.success) {
          this.logger.warn('❌ Cambio rechazado:', res.message);
          this.errorMessage = res.message;
          this.notify.warning(
            res.message || 'No se pudo cambiar la contraseña.',
          );
          return;
        } else {
          this.logger.info('✅ Contraseña cambiada correctamente');
          this.notify.success(
            res.message || 'Contraseña cambiada correctamente',
          );
          this.form.reset();
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'Error al cambiar la contraseña';
        this.logger.error('❌ Error:', err);
        this.notify.error(
          err.error?.message || 'Error al cambiar la contraseña',
        );
      },
    });
  }
}
