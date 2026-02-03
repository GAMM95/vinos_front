import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  ColComponent,
  ContainerComponent,
  FormControlDirective,
  InputGroupComponent,
  InputGroupTextDirective,
  RowComponent,
} from '@coreui/angular';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RestorePassService } from '../../services/restorePass/restore-pass.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LoggerService } from '../../../core/services/logger.service';
import { EyeToggleComponent } from '../../../shared/components/eye-toggle/eye-toggle.component';
import { PasswordStrengthComponent } from '../../../shared/components/password-strength/password-strength.component';
import { NotificationService } from '../../../core/services/notification/notification.service';

@Component({
  selector: 'app-restore-pass',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconDirective,
    ButtonDirective,
    CardBodyComponent,
    CardComponent,
    ColComponent,
    ContainerComponent,
    FormControlDirective,
    InputGroupComponent,
    InputGroupTextDirective,
    RowComponent,
    EyeToggleComponent,
    PasswordStrengthComponent,
  ],
  templateUrl: './restore-pass.component.html',
  styleUrl: './restore-pass.component.scss',
})
export class RestorePassComponent {
  form: FormGroup;

  token = '';
  loading = false;
  tokenInvalido = false;

  constructor(
    private fb: FormBuilder,
    private restorePassService: RestorePassService,
    private route: ActivatedRoute,
    private router: Router,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {
    this.form = this.fb.group(
      {
        nuevaPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmarPassword: ['', Validators.required],
      },
      { validators: this.passwordsMatch },
    );

    this.route.queryParams.subscribe((params) => {
      this.token = params['token'] || '';

      if (!this.token) {
        this.tokenInvalido = true;
        this.logger.warn('[RestorePass] Token no proporcionado o inválido');
        this.notify.error('Token inválido o no proporcionado');
      }
    });
  }

  /** Validador: las contraseñas deben coincidir */
  private passwordsMatch(control: AbstractControl): ValidationErrors | null {
    const p1 = control.get('nuevaPassword')?.value;
    const p2 = control.get('confirmarPassword')?.value;
    return p1 === p2 ? null : { passwordsMismatch: true };
  }

  /** Getter para el mensaje de error de coincidencia */
  get passwordsMismatch(): boolean {
    const mismatch = this.form.errors?.['passwordsMismatch'] === true;
    const touched =
      this.form.get('confirmarPassword')?.touched === true ||
      this.form.get('confirmarPassword')?.dirty === true;

    return mismatch && touched;
  }

  /** Valor actual de la contraseña */
  get passwordValue(): string {
    return this.form.get('nuevaPassword')?.value || '';
  }

  /** Enviar nueva contraseña */
  restablecerPassword() {
    // 1. Bloqueo inmediato si el token ya fue marcado como inválido
    if (this.tokenInvalido) {
      this.logger.warn('[RestorePass] Intento de uso con token inválido');
      return;
    }

    // 2. Validación del formulario
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // 3. Validación defensiva del token
    if (!this.token) {
      this.tokenInvalido = true;
      this.logger.warn('[RestorePass] Token inválido o expirado');
      this.notify.error('Token inválido o expirado');
      return;
    }

    // 4. Inicio de carga
    this.loading = true;

    const nuevaPassword = this.form.value.nuevaPassword.trim();

    // 5. Llamada al backend
    this.restorePassService
      .restaurarPassword(this.token, nuevaPassword)
      .subscribe({
        next: (res) => {
          this.loading = false;

          // 6. Caso éxito
          if (res?.success === true) {
            this.notify.success(
              res.message || 'Contraseña actualizada correctamente',
            );
            this.logger.success('[RestorePass] Contraseña actualizada');

            setTimeout(() => {
              this.router.navigate(['/login']);
            }, 3000);

            return;
          }

          // 7. Token inválido / lógica de negocio fallida
          this.tokenInvalido = true;
          this.notify.warning(res?.message || 'El enlace ya no es válido');
          this.logger.warn('[RestorePass] Token inválido o expirado');
        },

        // 8. Error técnico / HTTP
        error: (err) => {
          this.loading = false;
          this.tokenInvalido = true;

          this.logger.error('[RestorePass] Error en restablecer contraseña');
          this.notify.error(
            err?.error?.message ||
              'El enlace de recuperación no es válido o ha expirado',
          );
        },
      });
  }

  /** Enviar al inicion de sesion */
  enviarAlInicioSesion() {
    this.logger.info('[RestorePass] Enviando al inicio de sesión...');
    this.router.navigate(['/login']);
  }
}
