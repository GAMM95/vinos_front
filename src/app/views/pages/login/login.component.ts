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
} from '@coreui/angular';
import { ColorModeService } from '@coreui/angular';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LoginService } from '../../../services/login/login.service';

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
    private auth: LoginService,
    private router: Router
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
      console.log('Formulario no válido', this.form.value);
      return;
    }

    this.loading = true;
    this.error = false;

    const { username, password } = this.form.getRawValue();
    console.log('Intentando login con:', { username, password });

    this.auth
      .login({ username: username || '', password: password || '' })
      .subscribe({
        next: (success: boolean) => {
          console.log('Resultado del login:', success);
          this.loading = false;
          if (success) {
            console.log('Login exitoso, redirigiendo...');
            setTimeout(() => {
              this.router.navigate(['/dashboard']); // <-- aquí
            }, 1200);
          } else {
            console.warn('Login fallido: credenciales incorrectas');
            this.error = true;
          }
        },
        error: (err) => {
          console.error('Error al llamar al servicio de login:', err);
          this.loading = false;
          this.error = true;
        },
      });
  }
}
