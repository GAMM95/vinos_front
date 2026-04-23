import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Usuario } from '../../../models/usuario';
import { UsuarioView } from '../../../models/dto/views/usuarioView';
import { API } from '../../../core/api/api.endpoint';
import { ApiConfig } from '../../../core/api/api.config';
import { buildParams } from '../../../core/api/http-params.util';
import { Rol } from '../../../models/enum/rol';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  // ─── Inyección de dependencias ────────────────────────────────────────────
  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  // Helper 
  private mapUsuarioFoto<T extends { rutaFoto?: string | null }>(u: T) {
    return {
      ...u,
      urlFoto:
        u.rutaFoto && u.rutaFoto.trim() !== ''
          ? `${ApiConfig.baseUrl}${u.rutaFoto}`
          : 'assets/images/avatarSinFoto.png',
    };
  }

  // ─── Consultas ────────────────────────────────────────────────────────────

  /** Listar todos los usuarios */
  listarUsuarios() {
    return this.http.get<ResponseVO<UsuarioView[]>>(API.usuarios.base()).pipe(
      map(res => (res.data || []).map(u => this.mapUsuarioFoto(u))),
      catchError(err => {
        this.logger.error('❌ listarUsuarios:', err);
        return throwError(() => err);
      })
    );
  }

  /** Listar usuarios con paginación */
  listarUsuariosPaginados(pagina = 1, limite = 10) {
    return this.http.get<ResponseVO<UsuarioView[]>>(
      API.usuarios.paginado(),
      { params: buildParams({ pagina, limite }) }
    ).pipe(
      map(res => {
        const data = (res.data || []).map(u => this.mapUsuarioFoto(u));

        return {
          usuarios: data,
          pagina,
          limite,
          totalPaginas: (res as any).totalPaginas || 1,
          totalRegistros: (res as any).totalRegistros || 0,
        };
      }),
      catchError(err => {
        this.logger.error('❌ listarUsuariosPaginados:', err);
        return of({
          usuarios: [],
          pagina,
          limite,
          totalPaginas: 1,
          totalRegistros: 0,
        });
      })
    );
  }

  /** Obtener usuario por ID */
  obtenerUsuarioPorId(id: number) {
    return this.http.get<ResponseVO<Usuario>>(API.usuarios.byId(id)).pipe(
      map(res => res.data ? this.mapUsuarioFoto(res.data) : null),
      catchError(err => {
        this.logger.error('❌ obtenerUsuarioPorId:', err);
        return of(null);
      })
    );
  }

  /** Filtrar usuarios por término de búsqueda */
  filtrarUsuarios(termino: string) {
    return this.http.get<ResponseVO<UsuarioView[]>>(
      API.usuarios.filtro(),
      { params: buildParams({ termino }) }
    ).pipe(
      map(res => (res.data || []).map(u => this.mapUsuarioFoto(u))),
      catchError(err => {
        this.logger.error('❌ filtrarUsuarios:', err);
        return of([]);
      })
    );
  }

  /** Actualizar datos del usuario  */
  actualizarUsuario(id: number, usuario: any) {
    return this.http.put<ResponseVO>(API.usuarios.byId(id), usuario).pipe(
      tap((res) => this.logger.info(`✏️ [UsuarioService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error actualizarUsuario:', err);

        return of({
          success: false,
          message: err.error?.message || 'Error al actualizar usuario',
          data: null,
        } as ResponseVO);
      })
    );
  }

  /** Inactivar usuario */
  inactivarUsuario(id: number) {
    return this.http
      .patch<ResponseVO>(API.usuarios.inactivar(id), {})
      .pipe(
        tap((res) => {
          this.logger.info(
            `✅ [UsuarioService] Inactivar usuario: ${res.message}`
          );
        }),
        catchError((err) => {
          const mensaje = err.error?.message || 'Error al inactivar usuario';
          this.logger.error(`❌ [UsuarioService] inactivarUsuario:`, err);
          return of({
            success: false,
            message: mensaje,
            data: null,
          } as ResponseVO);
        })
      );
  }


  /** Activar usuario y asignar sucursal */
  activarUsuario(id: number, idSucursal?: number) {
    return this.http.patch<ResponseVO>(
      API.usuarios.activar(id),
      null,
      { params: buildParams({ idSucursal }) }
    ).pipe(
      tap(res => this.logger.info(`✅ ${res.message}`)),
      catchError(err => {
        this.logger.error('❌ activarUsuario:', err);
        return of({
          success: false,
          message: err.error?.message || 'Error al activar usuario',
          data: null,
        });
      })
    );
  }


  /**  Verificar disponibilidad de username en tiempo real */
  verificarUsername(username: string, idUsuario?: number) {
    return this.http.get<ResponseVO>(
      API.usuarios.usernameDisponible(),
      { params: buildParams({ username, idUsuario }) }
    ).pipe(
      map(res => res.success),
      catchError(err => {
        this.logger.error('❌ verificarUsername:', err);
        return of(false);
      })
    );
  }

  /* Cambiar rol de usuario */
  cambiarRol(id: number, rol: Rol) {
    return this.http.patch<ResponseVO>(
      API.usuarios.cambiarRol(id),
      null,
      { params: buildParams({ rol }) }
    ).pipe(
      tap(res => this.logger.info(`🔁 Cambio de rol: ${res.message}`)),
      catchError(err => {
        this.logger.error('❌ cambiarRol:', err);
        return of({
          success: false,
          message: err.error?.message || 'Error al cambiar rol',
          data: null,
        } as ResponseVO);
      })
    );
  }
}
