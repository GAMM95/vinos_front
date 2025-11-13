import { Component, computed, inject } from '@angular/core';
import { NgStyle } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { RouterModule, Router } from '@angular/router';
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
} from '@coreui/angular';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LoginService } from '../../../auth/services/login/login.service';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: true,
  imports: [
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
  ],
})
export class LoginComponent {
  readonly colorModeService = inject(ColorModeService);
  readonly colorMode = this.colorModeService.colorMode;

  form;
  loading = false;
  error = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router,
    private logger: LoggerService
  ) {
    this.form = fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  readonly logo = computed(() =>
    this.colorMode() === 'dark'
      ? 'assets/images/logo_viñaCascasDark.png'
      : 'assets/images/logo_viñaCascas.png'
  );

  login() {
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
      next: (success: boolean) => {
        this.loading = false;

        if (success) {
          this.logger.success('✅ Autenticación exitosa');
          setTimeout(() => {
            this.logger.info('➡️ Redirigiendo al panel de control...');
            this.router.navigate(['/dashboard']);
          }, 1200);
        } else {
          this.logger.warn('⚠️ Credenciales incorrectas');
          this.error = true;
        }
      },
      error: (err) => {
        this.logger.error('❌ Error en el servicio de login', err);
        this.loading = false;
        this.error = true;
      },
    });
  }
}
