import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { Sucursal } from '../../../models/sucursal';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { SucursalView } from '../../../models/dto/views/sucursalView';

@Injectable({
  providedIn: 'root',
})
export class SucursalService {
  private baseUrl = `${environment.apiUrl}/api/sucursales`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Listar sucursales */
  listarSucursales() {
    return this.http.get<ResponseVO<SucursalView[]>>(this.baseUrl).pipe(
      map((res) => res.data as SucursalView[]),
      catchError((err) => {
        this.logger.error('❌  [SucursalService] listarSucursales:', err);
        return throwError(() => err);
      })
    );
  }

  /** Registrar sucursal */

  registrarSucursal(sucursal: Sucursal) {
    return this.http.post<ResponseVO>(this.baseUrl, sucursal).pipe(
      tap((res) => this.logger.info(`📥 [SucursalService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error registrarSucursal:', err);

        return of({
          success: false,
          message: err.error?.message || 'Error al registrar sucursal',
          data: null,
        } as ResponseVO);
      })
    );
  }

  /** Actualizar sucursal */
  actualizarSucursal(id: number, sucursal: Sucursal) {
    return this.http.put<ResponseVO>(`${this.baseUrl}/${id}`, sucursal).pipe(
      tap((res) => this.logger.info(`✏️ [SucursalService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error actualizarSucursal:', err);

        return of({
          success: false,
          message: err.error?.message || 'Error al actualizar sucursal',
          data: null,
        } as ResponseVO);
      })
    );
  }

  /** Cambiar de estado de sucursal */
  cambiarEstado(id: number, abierto: boolean) {
    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${id}/estado`, null, {
        params: { abierto },
      })
      .pipe(
        tap((res) => this.logger.info(`✏️ [SucursalService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ [SucursalService] Error cambiarEstado:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar estado',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Filtrar sucursal por nombre */
  filtrarSucursalPorNombre(nombre: string) {
    return this.http
      .get<ResponseVO<SucursalView[]>>(
        `${this.baseUrl}/filtrar?nombre=${nombre}`
      )
      .pipe(
        map((res) => res.data as SucursalView[]),
        catchError((err) => {
          this.logger.error(
            '❌ [SucursalService] filtrarSucursalPorNombre:',
            err
          );
          return throwError(() => err);
        })
      );
  }
}
