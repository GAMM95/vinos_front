import { inject, Injectable } from '@angular/core';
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
import { ComprasService } from '../../../services/logistica/compras/compras.service';
import { API } from '../../../core/api/api.endpoint';
import { NotificacionService } from '../../../services/notificaciones/notificacion.service';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
interface JwtPayload {
  exp: number; // fecha de expiración en segundos desde epoch
}
@Injectable({
  providedIn: 'root',
})
export class LoginService {

  private tokenKey = 'token';
  private userKey = 'usuario';
  private loggedIn$ = new BehaviorSubject<boolean>(false);
  private loginInProgress = false;

  // Reemplazar el constructor con inject()
  private http = inject(HttpClient);
  private router = inject(Router);
  private logger = inject(LoggerService);
  private idl = inject(IdleService);
  private perfilService = inject(PerfilService);
  private comprasService = inject(ComprasService);
  private notificacionService = inject(NotificacionService);
  private websocketService = inject(WebsocketService);

  constructor() {
    const valido = this.validarToken();
    this.loggedIn$.next(valido);

    if (valido) {
      this.idl.start(() => this.logout());
      // ✅ Reconectar WS y notificaciones al refrescar la página
      this.websocketService.connect(this.esAdministrador());
      this.notificacionService.cargarNotificaciones();
    }
  }

  // Inicio de sesión
  login(data: Login) {
    this.loginInProgress = true;
    this.loggedIn$.next(false);

    return this.http.post<ResponseVO>(API.auth.login(), data).pipe(
      tap(res => this.logger.info('📨 Backend:', res.message)),
      map(res => {
        if (res.success && res.data?.accessToken) {

          localStorage.setItem(this.tokenKey, res.data.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(res.data.usuario));

          this.perfilService.setUsuario(res.data.usuario);
          this.comprasService.inicializarCarrito();

          // reconectar WS con el nuevo token y cargar notificaciones del nuevo usuario
          this.websocketService.reconnect();
          this.notificacionService.cargarNotificaciones();

          this.loggedIn$.next(true);
          // INICIAR CONTROL DE INACTIVIDAD
          this.idl.start(() => this.logout());

          this.loginInProgress = false;
          return { success: true, message: res.message };
        }

        this.loginInProgress = false;
        return { success: false, message: res.message || 'Credenciales incorrectas' };
      }),
      catchError(err => {
        this.loginInProgress = false;
        this.logger.error('❌ Login error:', err);
        return of({
          success: false,
          message: err.error?.message || 'Error de conexión',
        });
      })
    );
  }

  get isLoginInProgress(): boolean {
    return this.loginInProgress;
  }

  // Cerrar sesión
  logout(): void {
    this.logger.info('🚪 Cerrando sesión');
    this.idl.stop();

    // Limpiar estado de notificaciones y websocket antes de borrar el token
    this.notificacionService.reset();
    this.websocketService.disconnect();

    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);

    this.perfilService.limpiarUsuario();
    this.loggedIn$.next(false);

    this.router.navigate(['/login']);
  }

  // --------------------
  // TOKEN
  // --------------------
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

  // --------------------
  // ESTADO
  // --------------------
  estaLogeado(): boolean {
    const estado = this.validarToken();

    if (!estado) {
      this.idl.stop();
    }

    this.loggedIn$.next(estado);
    return estado;
  }

  getLoggedIn$() {
    return this.loggedIn$.asObservable();
  }

  // --------------------
  // USUARIO / ROL
  // --------------------
  obtenerUsuario(): Usuario | null {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) as Usuario : null;
  }

  obtenerRol(): Rol | null {
    return this.obtenerUsuario()?.rol ?? null;
  }

  esAdministrador(): boolean {
    return this.obtenerRol() === Rol.Administrador;
  }

}