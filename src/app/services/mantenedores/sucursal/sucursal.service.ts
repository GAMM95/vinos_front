import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import { Sucursal } from '../../../models/sucursal';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { SucursalView } from '../../../models/dto/views/sucursalView';
import { API } from '../../../core/api/api.endpoint';
import { buildParams } from '../../../core/api/http-params.util';

@Injectable({
  providedIn: 'root',
})
export class SucursalService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Listar sucursales */
  listarSucursales() {
    return this.http.get<ResponseVO<SucursalView[]>>(API.sucursales.base())
      .pipe(
        map((res) => res.data as SucursalView[]),
        catchError((err) => {
          this.logger.error('❌  [SucursalService] listarSucursales:', err);
          return throwError(() => err);
        })
      );
  }

  /** Registrar sucursal */
  registrarSucursal(sucursal: Sucursal) {
    return this.http.post<ResponseVO>(API.sucursales.crear(), sucursal)
      .pipe(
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
    return this.http.put<ResponseVO>(API.sucursales.actualizar(id), sucursal)
      .pipe(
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
      .patch<ResponseVO>(API.sucursales.cambiarEstado(id), {}, {
        params: buildParams({ abierto })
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
      .get<ResponseVO<SucursalView[]>>(API.sucursales.filtrar(),
        { params: buildParams({ nombre }) }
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
