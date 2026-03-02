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
import { ComprasService } from '../../../services/logistica/compras/compras.service';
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
  private loginInProgress = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private logger: LoggerService,
    private idl: IdleService,
    private perfilService: PerfilService,
    private comprasService: ComprasService,
  ) {
    const valido = this.validarToken();
    this.loggedIn$.next(valido);

    if (valido) {
      // Si refrescan la página con sesión activa
      this.idl.start(() => this.logout());
    }
  }

  // --------------------
  // LOGIN
  // --------------------
  login(data: Login) {
    this.loginInProgress = true;
    this.loggedIn$.next(false);

    return this.http.post<ResponseVO>(`${this.baseUrl}/login`, data).pipe(
      tap(res => this.logger.info('📨 Backend:', res.message)),
      map(res => {
        if (res.success && res.data?.accessToken) {

          localStorage.setItem(this.tokenKey, res.data.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(res.data.usuario));

          this.perfilService.setUsuario(res.data.usuario);
          this.comprasService.inicializarCarrito();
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

  // --------------------
  // LOGOUT
  // --------------------
  logout(): void {
    this.logger.info('🚪 Cerrando sesión');

    this.idl.stop();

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

  // --------------------
  // RECUPERACIÓN PASSWORD
  // --------------------
  solicitarRecuperacion(email: string) {
    return this.http
      .post<ResponseVO>(`${this.baseUrl}/password/recuperar`, { email })
      .pipe(
        map(res => ({ success: res.success, message: res.message })),
        catchError(err =>
          of({
            success: false,
            message: err.error?.message || 'Error de conexión',
          })
        )
      );
  }
}