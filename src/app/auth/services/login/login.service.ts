import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Login } from '../../models/login.model';
import { Usuario } from '../../../models/usuario';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private baseUrl = `${environment.apiUrl}/auth`;
  private tokenKey = 'token';
  private userKey = 'usuario';
  private loggedIn$ = new BehaviorSubject<boolean>(this.tieneToken());

  constructor(
    private http: HttpClient,
    private router: Router,
    private logger: LoggerService
  ) {}

  // Login
  login(data: Login) {
    this.logger.debug('📩 [LoginService] Intentando autenticación...', data);

    return this.http.post<any>(`${this.baseUrl}/login`, data).pipe(
      tap((res) =>
        this.logger.info('📨 [LoginService] Respuesta del backend:', res)
      ),
      map((res) => {
        if (res.success && res.data?.accessToken) {
          this.logger.success('✅ [LoginService] Inicio de sesión exitoso');
          localStorage.setItem(this.tokenKey, res.data.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(res.data.usuario));
          this.loggedIn$.next(true);
          return true;
        } else {
          this.logger.warn('⚠️ [LoginService] Credenciales incorrectas');
          return false;
        }
      }),
      catchError((err) => {
        this.logger.error('❌ [LoginService] Error en el login:', err);
        return of(false);
      })
    );
  }

  // Logout
  logout() {
    this.logger.info('🚪 [LoginService] Cerrando sesión...');
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.loggedIn$.next(false);
    this.router.navigate(['/auth/login']);
  }

  // Obtener token
  obtenerToken(): string | null {
    const token = localStorage.getItem(this.tokenKey);
    this.logger.debug('🔑 [LoginService] Token obtenido:', token);
    return token;
  }

  // Obtener usuario
  obtenerUsuario(): Usuario | null {
    const user = localStorage.getItem(this.userKey);
    const usuario = user ? (JSON.parse(user) as Usuario) : null;
    this.logger.debug('👤 [LoginService] Usuario actual:', usuario);
    return usuario;
  }

  // Estado de sesión
  estaLogeado(): boolean {
    const estado = this.loggedIn$.value;
    this.logger.debug('🔎 [LoginService] Estado de sesión:', estado);
    return estado;
  }

  // Verifica token al iniciar la app
  private tieneToken(): boolean {
    const tiene = !!localStorage.getItem(this.tokenKey);
    this.logger.debug('🧩 [LoginService] Token existente:', tiene);
    return tiene;
  }

  // Observable para otros componentes
  getLoggedIn$() {
    return this.loggedIn$.asObservable();
  }
}
