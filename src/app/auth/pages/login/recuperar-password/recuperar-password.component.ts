import { Component, Output, EventEmitter, inject } from '@angular/core';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoggerService } from '../../../../core/services/logger.service';
import { LoginService } from '../../../services/login/login.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { RestorePassService } from '../../../services/restorePass/restore-pass.service';

@Component({
  selector: 'app-recuperar-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './recuperar-password.component.html',
  styleUrls: ['./recuperar-password.component.scss'],
})
export class RecuperarPasswordComponent {
  /** Eventos para comunicar cierre o refresco al padre */
  @Output() close = new EventEmitter<void>();

  /** Indicador de carga */
  loading = false;

  // Inyección moderna
  private fb = inject(FormBuilder);
  private logger = inject(LoggerService);
  private restorePassService = inject(RestorePassService);
  private notify = inject(NotificationService);

  /** Formulario reactivo */
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  /** Reiniciar todo el estado del formulario */
  public reiniciarFormulario(): void {
    this.form.reset();
  }

  /** Envía la solicitud de recuperación de contraseña */
  recuperarContrasena(): void {
    if (this.form.invalid) {
      this.notify.warning('Ingresa un email válido.');
      this.logger.warn(
        '[RecuperarPasswordComponent] Formulario inválido',
        this.form.value,
      );
      return;
    }

    const email = this.form.controls.email.value.trim();

    this.logger.info(
      '[RecuperarPasswordComponent] Enviando solicitud de recuperación',
      { email },
    );

    this.loading = true;

    this.restorePassService.solicitarRecuperacion(email).subscribe({
      next: (res) => {
        this.loading = false;

        if (res.success) {
          this.notify.success(res.message);
          this.logger.success(
            '[RecuperarPasswordComponent] Recuperación solicitada correctamente',
          );

          // Cerrar modal automáticamente
          setTimeout(() => {
            this.cancelarFormulario();
          }, 3000);
        } else {
          this.notify.warning(res.message);
          this.logger.warn(
            '[RecuperarPasswordComponent] Error en recuperación',
            res.message,
          );
        }
      },
      error: (err) => {
        this.loading = false;

        this.notify.error(
          err?.error?.message || 'Error de conexión con el servidor',
        );

        this.logger.error('[RecuperarPasswordComponent] Error servidor', err);
      },
    });
  }

  /** Cierra el formulario y notifica al padre */
  cancelarFormulario(): void {
    this.logger.debug(
      '[RecuperarPasswordComponent] Cerrando formulario de recuperación',
    );

    this.reiniciarFormulario();
    this.close.emit();
  }

  /** Inicializa el formulario al abrir el modal */
  inicializarFormulario(): void {
    this.logger.debug('[RecuperarPasswordComponent] Inicializando formulario');
    this.reiniciarFormulario();
  }
}
