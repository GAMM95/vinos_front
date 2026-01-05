import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoggerService } from '../../../../core/services/logger.service';
import { LoginService } from '../../../services/login/login.service';

@Component({
  selector: 'app-recuperar-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './recuperar-password.component.html',
  styleUrls: ['./recuperar-password.component.scss'],
})
export class RecuperarPasswordComponent {
  /** Eventos para comunicar cierre o refresco al padre */
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  /** Formulario reactivo */
  form: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
  });

  /** Mensajes visibles en la UI */
  mensaje = '';
  error = '';

  /** Indicador de carga */
  loading = false;

  constructor(
    private fb: FormBuilder,
    private logger: LoggerService,
    private loginService: LoginService
  ) {
    // Suscribirse a cambios del input de email
    this.form.get('email')?.valueChanges.subscribe((value) => {
      // Ocultar mensajes si el usuario escribe o deja el input vacío
      if (!value || value.trim() === '') {
        this.limpiarMensajes();
      }
    });
  }

  /** Limpiar mensajes */
  private limpiarMensajes() {
    this.mensaje = '';
    this.error = '';
  }

  /** Reiniciar todo el estado del formulario */
  public reiniciarFormulario(): void {
    this.limpiarMensajes();
    this.form.reset();
  }

  /** Envía la solicitud de recuperación de contraseña */
  recuperarContrasena() {
    if (this.form.invalid) {
      this.error = 'Por favor, ingresa un email válido.';
      this.mensaje = '';
      this.logger.warn(
        '[RecuperarPasswordComponent] Formulario inválido',
        this.form.value
      );
      return;
    }

    const email = this.form.get('email')?.value.trim();
    this.logger.info(
      '[RecuperarPasswordComponent] Enviando solicitud de recuperación',
      { email }
    );

    this.loading = true; // Activar spinner
    this.limpiarMensajes(); // Limpiar mensajes anteriores

    this.loginService.solicitarRecuperacion(email).subscribe({
      next: (res) => {
        this.loading = false; // Desactivar spinner
        if (res.success) {
          this.mensaje = res.message;
          this.error = '';
          this.logger.success(
            '[RecuperarPasswordComponent] Solicitud de recuperación exitosa'
          );

          // Cerrar automaticamente el modal
          setTimeout(() => {
            this.cancelarFormulario();
          }, 30000);
        } else {
          this.error = res.message;
          this.mensaje = '';
          this.logger.warn(
            '[RecuperarPasswordComponent] Error en solicitud de recuperación',
            res.message
          );
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Error de conexión con el servidor';
        this.mensaje = '';
        this.logger.error(
          '[RecuperarPasswordComponent] Error al solicitar recuperación',
          err
        );
      },
    });
  }

  /** Cierra el formulario de recuperación y notifica al padre */
  cancelarFormulario() {
    this.logger.debug(
      '[RecuperarPasswordComponent] Usuario canceló el formulario'
    );

    // Limpiar mensajes y resetear campos antes de cerrar
    this.reiniciarFormulario();

    this.close.emit();
  }

  /** Inicializa el formulario al abrir modal */
  inicializarFormulario() {
    this.logger.debug('[RecuperarPasswordComponent] Inicializando formulario');
    this.reiniciarFormulario();
  }
}
