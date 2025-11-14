// import { Injectable } from '@angular/core';
// import { BehaviorSubject, of } from 'rxjs';
// import { map, catchError, tap } from 'rxjs/operators';
// import { HttpClient } from '@angular/common/http';
// import { environment } from '../../../../environments/environment';
// import { LoggerService } from '../../../core/services/logger.service';
// import { Usuario } from '../../../models/usuario';
// import { ResponseVO } from '../../../core/models/response-vo.model';

// @Injectable({
//   providedIn: 'root',
// })
// export class UsuarioService {
//   private baseUrl = `${environment.apiUrl}/api/usuarios`;
//   private tokenKey = 'token';
//   private userKey = 'usuario';
//   private loggedIn$ = new BehaviorSubject<boolean>(this.tieneToken());

//   constructor(private http: HttpClient, private logger: LoggerService) {}

//   /** Estado de sesión */
//   estaLogeado(): boolean {
//     const estado = this.loggedIn$.value;
//     this.logger.debug('🔎 [UsuarioService] Estado de sesión:', estado);
//     return estado;
//   }

//   /** Observable de sesión */
//   getLoggedIn$() {
//     return this.loggedIn$.asObservable();
//   }

//   /** Obtener usuario actual desde localStorage */
//   obtenerUsuario(): Usuario | null {
//     const user = localStorage.getItem(this.userKey);
//     const usuario = user ? (JSON.parse(user) as Usuario) : null;
//     this.logger.debug('👤 [UsuarioService] Usuario actual:', usuario);
//     return usuario;
//   }

//   /** Listar todos los usuarios */
//   listarUsuarios() {
//     return this.http.get<ResponseVO>(this.baseUrl).pipe(
//       map((res) => res.data),
//       catchError((err) => {
//         this.logger.error('❌ [UsuarioService] Error listarUsuarios:', err);
//         return of([]);
//       })
//     );
//   }

//   /** Filtrar usuarios por término */
//   filtrarUsuarios(termino: string) {
//     return this.http
//       .get<ResponseVO>(`${this.baseUrl}/filtrar`, { params: { termino } })
//       .pipe(
//         map((res) => res.data),
//         catchError((err) => {
//           this.logger.error('❌ [UsuarioService] Error filtrarUsuarios:', err);
//           return of([]);
//         })
//       );
//   }

//   /** Activar usuario */
//   activarUsuario(id: number) {
//     return this.http
//       .patch<ResponseVO>(`${this.baseUrl}/${id}/activar`, {})
//       .pipe(
//         tap((res) => this.logger.info('✅ Usuario activado:', id, res)),
//         catchError((err) => {
//           this.logger.error('❌ Error activarUsuario:', err);
//           return of(null);
//         })
//       );
//   }

//   /** Inactivar usuario */
//   inactivarUsuario(id: number) {
//     return this.http
//       .patch<ResponseVO>(`${this.baseUrl}/${id}/inactivar`, {})
//       .pipe(
//         tap((res) => this.logger.info('✅ Usuario inactivado:', id, res)),
//         catchError((err) => {
//           this.logger.error('❌ Error inactivarUsuario:', err);
//           return of(null);
//         })
//       );
//   }

//   /** Verifica token al iniciar la app */
//   private tieneToken(): boolean {
//     const tiene = !!localStorage.getItem(this.tokenKey);
//     this.logger.debug('🧩 [UsuarioService] Token existente:', tiene);
//     return tiene;
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Usuario } from '../../../models/usuario';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private baseUrl = `${environment.apiUrl}/api/usuarios`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Listar todos los usuarios */
  listarUsuarios() {
    return this.http.get<ResponseVO>(this.baseUrl).pipe(
      map((res) => res.data),
      catchError((err) => {
        this.logger.error('❌ [UsuarioService] Error listarUsuarios:', err);
        return of([]);
      })
    );
  }

  /** Filtrar usuarios */
  filtrarUsuarios(termino: string) {
    return this.http
      .get<ResponseVO>(`${this.baseUrl}/filtrar`, { params: { termino } })
      .pipe(
        map((res) => res.data),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] Error filtrarUsuarios:', err);
          return of([]);
        })
      );
  }

  /** Activar usuario */
  activarUsuario(id: number) {
    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${id}/activar`, {})
      .pipe(
        tap((res) =>
          this.logger.info('✅ [UsuarioService] Usuario activado:', id)
        ),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] Error activarUsuario:', err);
          return of(null);
        })
      );
  }

  /** Inactivar usuario */
  inactivarUsuario(id: number) {
    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${id}/inactivar`, {})
      .pipe(
        tap((res) =>
          this.logger.info('✅ [UsuarioService] Usuario inactivado:', id)
        ),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] Error inactivarUsuario:', err);
          return of(null);
        })
      );
  }
}
