import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../core/services/logger.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { ResponseVO } from '../../core/models/response-vo.model';
import { MovimientosView } from '../../models/dto/views/movimientosView';
import { buildParams } from '../../core/api/http-params.util';
import { API } from '../../core/api/api.endpoint';

@Injectable({
  providedIn: 'root',
})
export class MovimientosService {

  private baseUrl = `${environment.apiUrl}/api/movimientos`;

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Listar mis movimientos (paginado) */
  listarMisMovimientos(pagina = 1, limite = 10): Observable<MovimientosView[]> {
    const params = buildParams({ pagina, limite });

    return this.http.get<ResponseVO>(API.movimientos.mios(), { params }).pipe(
      map(resp => resp.data as MovimientosView[]),
      tap(data => this.logger.info('Mis movimientos cargados', data)),
      catchError(err => {
        this.logger.error('Error al listar mis movimientos', err);
        return of([]);
      })
    );
  }

  /** Filtrar mis movimientos por rango de fechas */
  filtrarMisMovimientosPorRango(
    fechaInicio: string,
    fechaFin: string,
    pagina = 1,
    limite = 10
  ): Observable<ResponseVO<MovimientosView[]>> {

    const params = buildParams({ fechaInicio, fechaFin, pagina, limite });

    return this.http
      .get<ResponseVO<MovimientosView[]>>(API.movimientos.miosFiltro(), { params })
      .pipe(
        tap(resp =>
          this.logger.info('Mis movimientos filtrados cargados', resp.data)
        ),
        catchError(err => {
          this.logger.error('Error al filtrar mis movimientos', err);
          return of({
            success: false,
            message: 'Error al filtrar movimientos',
            data: [],
            totalPaginas: 1,
            totalRegistros: 0,
          });
        })
      );
  }

  /** Filtrar movimientos por usuario y/o rango (Admin / Vendedor) */
  filtrarMovimientosPorUsuarioORango(
    filtros: {
      idUsuario?: number;
      fechaInicio?: string;
      fechaFin?: string;
      pagina?: number;
      limite?: number;
    }
  ): Observable<{ movimientos: MovimientosView[]; mensaje: string | null }> {

    let params = new HttpParams();

    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ResponseVO<MovimientosView[]>>(API.movimientos.filtro(), { params }).pipe(
      map(resp => {
        return {
          movimientos: resp.success ? resp.data || [] : [],
          mensaje: resp.success ? null : resp.message
        };
      }),
      catchError(err => {
        this.logger.error('Error al filtrar movimientos', err);
        return of({ movimientos: [], mensaje: 'Error al filtrar movimientos' });
      })
    );
  }

  /** Listar todos los movimientos (Admin) */
  listarTotalMovimientos(pagina = 1, limite = 10): Observable<MovimientosView[]> {
    const params = new HttpParams()
      .set('pagina', pagina)
      .set('limite', limite);

    return this.http.get<ResponseVO>(API.movimientos.base(), { params })
      .pipe(
        map(resp => resp.data as MovimientosView[]),
        tap(data => this.logger.info('Total de movimientos cargados', data)),
        catchError(err => {
          this.logger.error('Error al listar total de movimientos', err);
          return of([]);
        })
      );
  }

  /** Detalle de movimientos de una caja (vendedor) */
  obtenerDetalleMovimientosUsuario(idCaja: number): Observable<MovimientosView[]> {
    return this.http
      .get<ResponseVO>(API.movimientos.cajaUsuario(idCaja))
      .pipe(
        tap(res => {
          if (res.success) {
            this.logger.info(
              `🟢 Detalle de movimientos (usuario) caja ${idCaja} cargado`,
              res.data
            );
          } else {
            this.logger.warn(
              `⚠️ No se pudo cargar el detalle de movimientos (usuario)`,
              res.message
            );
          }
        }),
        map(res => res.data as MovimientosView[]),
        catchError(err => {
          this.logger.error(
            `❌ Error al obtener detalle de movimientos (usuario) caja ${idCaja}`,
            err
          );
          return of([]);
        })
      );
  }

  /** Detalle de movimientos de una caja (admin) */
  obtenerDetalleMovimientosAdmin(idCaja: number): Observable<MovimientosView[]> {
    return this.http
      .get<ResponseVO>(API.movimientos.cajaAdmin(idCaja))
      .pipe(
        tap(res => {
          if (res.success) {
            this.logger.info(
              `🟢 Detalle de movimientos (admin) caja ${idCaja} cargado`,
              res.data
            );
          } else {
            this.logger.warn(
              `⚠️ No se pudo cargar el detalle de movimientos (admin)`,
              res.message
            );
          }
        }),
        map(res => res.data as MovimientosView[]),
        catchError(err => {
          this.logger.error(
            `❌ Error al obtener detalle de movimientos (admin) caja ${idCaja}`,
            err
          );
          return of([]);
        })
      );
  }

  /** Filtrar movimientos por caja */
  filtrarMovimientosPorCaja(idCaja: number): Observable<MovimientosView[]> {
    const params = new HttpParams().set('idCaja', idCaja.toString());

    return this.http
      .get<ResponseVO>(API.movimientos.filtroCaja(), { params })
      .pipe(
        map(res => res.data as MovimientosView[]),
        tap(data =>
          this.logger.info(
            `Movimientos filtrados por caja ${idCaja} cargados`,
            data
          )
        ),
        catchError(err => {
          this.logger.error(
            `Error al filtrar movimientos por caja ${idCaja}`,
            err
          );
          return of([]);
        })
      );
  }
}