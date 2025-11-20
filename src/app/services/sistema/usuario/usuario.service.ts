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
    return this.http.get<ResponseVO<Usuario[]>>(this.baseUrl).pipe(
      map((res) => res.data || []),
      catchError((err) => {
        this.logger.error('❌ [UsuarioService] listarUsuarios:', err);
        return of([]);
      })
    );
  }

  /** Filtrar usuarios */
  filtrarUsuarios(termino: string) {
    return this.http
      .get<ResponseVO<Usuario[]>>(`${this.baseUrl}/filtrar`, {
        params: { termino },
      })
      .pipe(
        map((res) => res.data || []),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] filtrarUsuarios:', err);
          return of([]);
        })
      );
  }

  // filtrarUsuarios(termino: string) {
  //   return this.http
  //     .get<ResponseVO<Usuario[]>>(`${this.baseUrl}/filtrar`, {
  //       params: { termino },
  //     })
  //     .pipe(
  //       tap(() =>
  //         console.log(
  //           'URL llamada:',
  //           `${this.baseUrl}/filtrar?termino=${termino}`
  //         )
  //       ),
  //       map((res) => {
  //         const data = res.data;

  //         if (!data) return [];

  //         // Si el backend manda una lista → retornar tal cual
  //         if (Array.isArray(data)) return data;

  //         // Si el backend manda un objeto → envolverlo en una lista
  //         return [data];
  //       }),
  //       catchError((err) => {
  //         this.logger.error('❌ [UsuarioService] filtrarUsuarios:', err);
  //         return of([]);
  //       })
  //     );
  // }

  /** Activar usuario */
  activarUsuario(id: number) {
    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${id}/activar`, {})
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
}
