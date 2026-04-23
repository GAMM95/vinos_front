import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Presentacion } from '../../../models/presentacion';
import { PresentacionView } from '../../../models/dto/views/presentacionView';
import { API } from '../../../core/api/api.endpoint';
import { buildParams } from '../../../core/api/http-params.util';

@Injectable({
  providedIn: 'root',
})
export class PresentacionService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Registrar presentación */
  registrarPresentacion(presentacion: Presentacion) {
    return this.http.post<ResponseVO>(API.presentaciones.crear(), presentacion)
      .pipe(
        tap((res) => this.logger.info(`📥 [PresentacionService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error registrarPresentacion:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al registrar presentación',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Actualizar presentación */
  actualizarPresentacion(id: number, presentacion: Presentacion) {
    return this.http
      .put<ResponseVO>(API.presentaciones.actualizar(id), presentacion)
      .pipe(
        tap((res) =>
          this.logger.info(`✏️ [PresentacionService] ${res.message}`)
        ),
        catchError((err) => {
          this.logger.error('❌ Error actualizarPresentacion:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al actualizar presentación',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Cambiar estado: dar de alta o de baja (disponible o descontinuado) */
  cambiarEstado(idPresentacion: number, disponible: boolean) {
    return this.http
      .patch<ResponseVO>(API.presentaciones.cambiarEstado(idPresentacion), {}, { params: buildParams({ disponible }) })
      .pipe(
        tap((res) =>
          this.logger.info(`🔄 [PresentacionService] ${res.message}`)
        ),
        catchError((err) => {
          this.logger.error('❌[PresentacionService] cambiarEstado:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar estado',
            data: null,
          });
        })
      );
  }

  /** Filtrar presentaciones */
  filtrarPresentaciones(descripcion: string) {
    return this.http
      .get<ResponseVO<PresentacionView[]>>(API.presentaciones.filtrar(),
        {
          params: buildParams({ descripcion }) })
      .pipe(
        map((res) => res.data as PresentacionView[]),
        catchError((err) => {
          this.logger.error(
            '❌ [PresentacionService] filtrarPresentaciones:',
            err
          );
          return of([]);
        })
      );
  }

  /** Listar presentaciones */
  listarPresentaciones() {
    return this.http.get<ResponseVO<PresentacionView[]>>(API.presentaciones.base())
      .pipe(
        map((res) => res.data as PresentacionView[]),
        catchError((err) => {
          this.logger.error(
            '❌ [PresentacionService] listarPresentaciones:',
            err
          );
          return throwError(() => err);
        })
      );
  }
}
