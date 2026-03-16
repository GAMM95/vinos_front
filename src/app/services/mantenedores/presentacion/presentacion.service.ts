import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Presentacion } from '../../../models/presentacion';
import { PresentacionView } from '../../../models/dto/views/presentacionView';
@Injectable({
  providedIn: 'root',
})
export class PresentacionService {
  private baseUrl = `${environment.apiUrl}/api/presentaciones`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Registrar presentación */
  registrarPresentacion(presentacion: Presentacion) {
    return this.http.post<ResponseVO>(this.baseUrl, presentacion).pipe(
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
      .put<ResponseVO>(`${this.baseUrl}/${id}`, presentacion)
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
      .patch<ResponseVO>(
        `${this.baseUrl}/${idPresentacion}/estado?disponible=${disponible}`,
        {}
      )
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
      .get<ResponseVO<PresentacionView[]>>(
        `${this.baseUrl}/filtrar?descripcion=${descripcion}`
      )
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
    return this.http.get<ResponseVO<PresentacionView[]>>(this.baseUrl).pipe(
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
