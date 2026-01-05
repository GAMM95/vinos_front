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
import { jwtDecode } from 'jwt-decode';
import { Rol } from '../../../models/enum/rol';
import { PerfilService } from '../../../services/sistema/perfil/perfil.service';
interface JwtPayload {
  exp: number; // fecha de expiración en segundos desde epoch
}

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private baseUrl = `${environment.apiUrl}/auth`;
  private tokenKey = 'token';
  private userKey = 'usuario';
  private loggedIn$ = new BehaviorSubject<boolean>(false);

  constructor(
    private http: HttpClient,
    private router: Router,
    private logger: LoggerService,
    private idl: IdleService,
    private perfilService: PerfilService
  ) {
    this.loggedIn$.next(this.validarToken());
  }

  // Login
  login(data: Login) {
    this.logger.debug('📩 [LoginService] Intentando autenticación...', data);

    return this.http.post<ResponseVO>(`${this.baseUrl}/login`, data).pipe(
      tap((res) => {
        // Mostrar siempre el mensaje del backend
        this.logger.info('📨 Mensaje backend: ', res.message);
      }),
      map((res) => {
        if (res.success && res.data?.accessToken) {
          // Persistencia minima
          localStorage.setItem(this.tokenKey, res.data.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(res.data.usuario));

          // Estado en memoria
          this.perfilService.setUsuario(res.data.usuario);
          this.loggedIn$.next(true);

          // Iniciar control de inactividad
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
            message: err.error.message,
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

    // Limpiar memoria
    this.perfilService.limpiarUsuario();
    this.loggedIn$.next(false);

    this.router.navigate(['/login']);
  }

  // Obtener token
  obtenerToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private validarToken(): boolean {
    const token = this.obtenerToken();
    if (!token) return false;

    try {
      const payload = jwtDecode<JwtPayload>(token);
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  // Estado de sesión
  estaLogeado(): boolean {
    const estado = this.validarToken();
    this.loggedIn$.next(estado);
    this.logger.debug('🔎 [LoginService] Estado de sesión:', estado);
    return estado;
  }

  // Obtener usuario
  obtenerUsuario(): Usuario | null {
    const user = localStorage.getItem(this.userKey);
    const usuario = user ? (JSON.parse(user) as Usuario) : null;
    this.logger.debug('👤 [LoginService] Usuario actual:', usuario);
    return usuario;
  }

  // Observable para otros componentes
  getLoggedIn$() {
    return this.loggedIn$.asObservable();
  }

  // Obtener rol del usuario
  obtenerRol(): Rol | null {
    const user = localStorage.getItem(this.userKey);
    const usuario = user ? (JSON.parse(user) as Usuario) : null;
    return usuario?.rol ?? null;
  }

  // Validar si es administrador
  esAdministrador(): boolean {
    return this.obtenerRol() === Rol.Administrador;
  }

  // login.service.ts
  // -----------------

  // Solicitar recuperación de contraseña (envía email)
  solicitarRecuperacion(email: string) {
    this.logger.debug(
      '📩 [LoginService] Solicitando recuperación de contraseña...',
      { email }
    );
    return this.http
      .post<ResponseVO>(`${this.baseUrl}/password/recuperar`, { email })
      .pipe(
        tap((res) =>
          this.logger.info('📨 Mensaje backend recuperación:', res.message)
        ),
        map((res) => ({
          success: res.success,
          message: res.message,
        })),
        catchError((err) => {
          this.logger.error('❌ Error en solicitarRecuperacion', err);
          return of({
            success: false,
            message: err.error?.message || 'Error de conexión con el servidor',
          });
        })
      );
  }

  // Restablecer contraseña usando token
  restaurarPassword(token: string, nuevaPassword: string) {
    this.logger.debug(
      '🔑 [LoginService] Restableciendo contraseña con token...',
      { token }
    );
    return this.http
      .post<ResponseVO>(`${this.baseUrl}/password/reset/token`, {
        token,
        nuevaPassword,
      })
      .pipe(
        tap((res) =>
          this.logger.info(
            '📨 Mensaje backend restaurar password:',
            res.message
          )
        ),
        map((res) => ({
          success: res.success,
          message: res.message,
        })),
        catchError((err) => {
          this.logger.error('❌ Error en restaurarPassword', err);
          return of({
            success: false,
            message: err.error?.message || 'Error de conexión con el servidor',
          });
        })
      );
  }
}
