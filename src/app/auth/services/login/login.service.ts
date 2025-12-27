import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Login } from '../../models/login.model';
import { Usuario } from '../../../models/usuario';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { IdleService } from '../../../core/services/idle.service';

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
    private logger: LoggerService,
    private idl: IdleService
  ) {}

  // Login
  login(data: Login) {
    this.logger.debug('📩 [LoginService] Intentando autenticación...', data);

    return this.http.post<ResponseVO>(`${this.baseUrl}/login`, data).pipe(
      tap((res) => {
        // Mostrar siempre el mensaje del backend
        console.log('Mensaje backend:', res.message);
        this.logger.info('📨 Mensaje backend: ', res.message);
      }),
      map((res) => {
        if (res.success && res.data?.accessToken) {
          localStorage.setItem(this.tokenKey, res.data.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(res.data.usuario));
          this.loggedIn$.next(true);
          this.idl.start(() => {
            this.logout();
          });
          return { success: true, message: res.message };
        } else {
          return {
            success: false,
            message: res.message || 'Credenciales incorrectas',
          };
        }
      }),
      catchError((err) => {
        this.logger.error('❌ [LoginService] Error en el login:', err);

        // Si el backend envía una respuesta con mensaje, la usamos
        if (err.error && err.error.message) {
          return of({
            success: false,
            message: err.error.message, // <-- Mensaje del backend (e.g. "Usuario no existe.")
          });
        }

        // Si no hay mensaje del backend, es un error real de conexión
        return of({
          success: false,
          message: 'Error de conexión con el servidor',
        });
      })
    );
  }

  // Logout
  logout() {
    this.logger.info('🚪 [LoginService] Cerrando sesión...');
    this.idl.stop(); // Detiene el control de inactividad
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.loggedIn$.next(false);
    this.router.navigate(['/login']);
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
