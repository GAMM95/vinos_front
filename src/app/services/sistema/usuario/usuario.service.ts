import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Usuario } from '../../../models/usuario';
import { UsuarioView } from '../../../models/dto/views/usuarioView';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private baseUrl = `${environment.apiUrl}/api/usuarios`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Listar todos los usuarios */
  listarUsuarios() {
    return this.http.get<ResponseVO<UsuarioView[]>>(this.baseUrl).pipe(
      map((res) => {
        const data = res.data || [];

        return data.map((u) => ({
          ...u,
          urlFoto:
            u.rutaFoto && u.rutaFoto.trim() !== ''
              ? `${environment.apiUrl}${u.rutaFoto}`
              : 'assets/images/avatarSinFoto.png',
        }));
      }),
      catchError((err) => {
        this.logger.error('❌ [UsuarioService] listarUsuarios:', err);
        return throwError(() => err);
      })
    );
  }

  /** Filtrar usuarios */
  filtrarUsuarios(termino: string) {
    return this.http
      .get<ResponseVO<UsuarioView[]>>(`${this.baseUrl}/filtrar`, {
        params: { termino },
      })
      .pipe(
        map((res) => {
          const data = res.data || [];

          return data.map((u) => ({
            ...u,
            urlFoto:
              u.rutaFoto && u.rutaFoto.trim() !== ''
                ? `${environment.apiUrl}${u.rutaFoto}`
                : 'assets/images/avatarSinFoto.png',
          }));
        }),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] filtrarUsuarios:', err);
          return of([]);
        })
      );
  }

  /** Activar usuario y asignar sucursal */
  activarUsuario(id: number, idSucursal?: number) {
    // Preparar params opcional, solo enviar si existe
    const params: { [key: string]: string } = {};
    if (idSucursal != null) {
      params['idSucursal'] = idSucursal.toString();
    }

    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${id}/activar`, null, { params })
      .pipe(
        tap((res) => {
          this.logger.info(
            `✅ [UsuarioService] Activar usuario: ${res.message}`
          );
        }),
        catchError((err) => {
          const mensaje = err.error?.message || 'Error al activar usuario';
          this.logger.error(`❌ [UsuarioService] activarUsuario:`, err);
          return of({
            success: false,
            message: mensaje,
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Inactivar usuario */
  inactivarUsuario(id: number) {
    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${id}/inactivar`, {})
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

  /** Actualizar usuario  */
  actualizarUsuario(id: number, usuario: any) {
    return this.http.put<ResponseVO>(`${this.baseUrl}/${id}`, usuario).pipe(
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

  /** Cambiar contraseña (usuario autenticado) */
  cambiarPassword(actual: string, nueva: string) {
    return this.http
      .patch<ResponseVO>(`${environment.apiUrl}/auth/password`, {
        actual,
        nueva,
      })
      .pipe(
        tap((res) => {
          this.logger.info(`🔐 [UsuarioService] ${res.message}`);
        }),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] cambiarPassword:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar contraseña',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Resetear contraseña (ADMIN) */
  resetearPassword(idUsuario: number, nuevaPassword: string) {
    const token = localStorage.getItem('token'); // obtener token
    if (!token) {
      this.logger.error('❌ No hay token de autenticación disponible');
      return of({
        success: false,
        message: 'No estás autenticado',
        data: null,
      } as ResponseVO);
    }

    return this.http
      .patch<ResponseVO>(
        `${environment.apiUrl}/auth/password/reset/${idUsuario}`, // path variable
        { nuevaPassword },
        {
          headers: {
            Authorization: `Bearer ${token}`, // enviar token en headers
          },
        }
      )
      .pipe(
        tap((res) => {
          this.logger.info(`🔑 [UsuarioService] ${res.message}`);
        }),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] resetearPassword:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al resetear contraseña',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /**  Verificar si el username esta disponible */
  verificarUsername(username: string, idUsuario?: number) {
    return this.http
      .post<boolean>(`${this.baseUrl}/verificar-username`, {
        username,
        idUsuario,
      })
      .pipe(
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] verificarUsername:', err);
          return of(false); // falso = no disponible
        })
      );
  }

  /** Obtener datos del usuario por su ID */
  obtenerUsuarioPorId(id: number) {
    return this.http.get<ResponseVO<Usuario>>(`${this.baseUrl}/${id}`).pipe(
      map((res) => {
        const u = res.data;
        if (!u) return null;

        return {
          ...u,
          urlFoto:
            u.rutaFoto && u.rutaFoto.trim() !== ''
              ? `${environment.apiUrl}${u.rutaFoto}`
              : 'assets/images/avatarSinFoto.png',
        } as Usuario;
      }),
      catchError((err) => {
        this.logger.error('❌ [UsuarioService] obtenerUsuarioPorId:', err);
        return of(null);
      })
    );
  }

  /** Listar usuarios con paginación */
  listarUsuariosPaginados(pagina: number = 1, limite: number = 10) {
    return this.http
      .get<ResponseVO<UsuarioView[]>>(`${this.baseUrl}/paginado`, {
        params: {
          pagina: pagina.toString(),
          limite: limite.toString(),
        },
      })
      .pipe(
        map((res) => {
          const data = res.data || [];
          const totalPaginas = (res as any).totalPaginas || 1; // totalPaginas viene en ResponseVO
          const totalRegistros = (res as any).totalRegistros || 0;

          const usuarios = data.map((u) => ({
            ...u,
            urlFoto:
              u.rutaFoto && u.rutaFoto.trim() !== ''
                ? `${environment.apiUrl}${u.rutaFoto}`
                : 'assets/images/avatarSinFoto.png',
          }));

          return {
            usuarios,
            pagina,
            limite,
            totalPaginas,
            totalRegistros,
          };
        }),
        catchError((err) => {
          this.logger.error(
            '❌ [UsuarioService] listarUsuariosPaginados:',
            err
          );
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
}
