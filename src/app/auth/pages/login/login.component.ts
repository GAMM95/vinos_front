import { Component, computed, inject, OnInit } from '@angular/core';
import { NgStyle, CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  CardGroupComponent,
  ColComponent,
  ContainerComponent,
  FormControlDirective,
  FormDirective,
  InputGroupComponent,
  InputGroupTextDirective,
  RowComponent,
  ColorModeService,
  // Modal
  ModalBodyComponent,
  ModalComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ModalModule,
  // Carousel
  CarouselComponent,
  CarouselIndicatorsComponent,
  CarouselInnerComponent,
  CarouselItemComponent,
} from '@coreui/angular';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LoginService } from '../../../auth/services/login/login.service';
import { LoggerService } from '../../../core/services/logger.service';
import { EyeToggleComponent } from '../../../shared/components/eye-toggle/eye-toggle.component';
import { RecuperarPasswordComponent } from './recuperar-password/recuperar-password.component';
import { NotificationService } from '../../../core/services/notification/notification.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ContainerComponent,
    RowComponent,
    ColComponent,
    CardGroupComponent,
    CardComponent,
    CardBodyComponent,
    FormDirective,
    InputGroupComponent,
    InputGroupTextDirective,
    IconDirective,
    FormControlDirective,
    ButtonDirective,
    NgStyle,
    RouterModule,
    ReactiveFormsModule,
    // Modal
    ModalBodyComponent,
    ModalComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ModalModule,
    // Carousel
    CarouselComponent,
    CarouselIndicatorsComponent,
    CarouselInnerComponent,
    CarouselItemComponent,

    EyeToggleComponent,
    RecuperarPasswordComponent,
  ],
})
export class LoginComponent implements OnInit {
  readonly colorModeService = inject(ColorModeService);
  readonly colorMode = this.colorModeService.colorMode;

  // Formulario reactivo
  modalRecuperarContrasenaVisible = false;

  form;
  loading = false;
  error = false;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router,
    private logger: LoggerService,
    private route: ActivatedRoute,
    private notify: NotificationService,
  ) {
    this.form = fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  /** Inicializa el componente */
  ngOnInit() {
    // El login SIEMPRE arranca con el modal cerrado
    this.modalRecuperarContrasenaVisible = false;

    // Limpieza mínima del backdrop
    document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
    document.body.classList.remove('modal-open');

    this.route.queryParams.subscribe((params) => {
      if (params['expired'] === '1') {
        this.notify.warning(
          'Tu sesión ha expirado. Por favor vuelve a iniciar sesión.',
        );
        this.logger.warn('Sesión expirada detectada');
      }
    });
  }

  /** Logo del componente */
  readonly logo = computed(() =>
    this.colorMode() === 'dark'
      ? 'assets/images/logo_viñaCascasDark.png'
      : 'assets/images/logo_viñaCascas.png',
  );

  /** Envía la solicitud de login */
  login() {
    this.error = false;

    const username = this.form.get('username')?.value?.trim();
    const password = this.form.get('password')?.value;

    if (!username && !password) {
      this.notify.warning('Por favor, ingrese su usuario y contraseña.');
      return;
    }
    if (!username) {
      this.notify.warning('Ingrese su usuario.');
      return;
    }
    if (!password) {
      this.notify.warning('Ingrese su contraseña.');
      return;
    }

    if (this.form.invalid) {
      this.logger.warn('Formulario inválido', this.form.value);
      return;
    }

    this.loading = true;
    this.error = false;

    const raw = this.form.getRawValue();
    const formData = {
      username: raw.username || '',
      password: raw.password || '',
    };

    this.logger.info('🔐 Iniciando autenticación...', {
      usuario: formData.username,
    });
    this.logger.debug('📤 Datos enviados al backend', formData);

    this.loginService.login(formData).subscribe({
      next: (res) => {
        this.loading = false;
        this.logger.info('Mensaje backend:', res.message);

        if (res.success) {
          this.notify.success(res.message);
          this.logger.success('✅ ', res.message);
          setTimeout(() => {
            this.logger.info('➡️ Redirigiendo al panel de control...');
            this.router.navigate(['/dashboard']);
          }, 1200);
        } else {
          this.notify.warning(res.message);
          this.logger.warn('⚠️ ', res.message);
          this.error = true;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = true;
        this.logger.error('❌ Error en el servicio de login', err);
        this.notify.error(err?.error?.message || 'Error inesperado');
      },
    });
  }

  /** Abrir modal de recuperación de contraseña */
  mostrarRecuperarContrasena() {
    this.logger.debug('Abriendo modal de recuperación de contraseña...');
    this.modalRecuperarContrasenaVisible = true;
  }

  /** Cerrar modal de recuperación de contraseña */
  cerrarFormularioRecuperarContrasena() {
    this.logger.debug('Cerrando modal de recuperación de contraseña...');
    this.modalRecuperarContrasenaVisible = false;
  }
}
