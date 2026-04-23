import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { PrecioView } from '../../../models/dto/views/PrecioView';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Precio } from '../../../models/precio';
import { API } from '../../../core/api/api.endpoint';
import { buildParams } from '../../../core/api/http-params.util';

@Injectable({
  providedIn: 'root',
})
export class PreciosService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Asignar precio */
  asignarPrecio(precio: Precio): Observable<ResponseVO> {
    return this.http.post<ResponseVO>(API.precios.asignar(), precio)
      .pipe(
        tap((res) => {
          if (res.success) {
            this.logger.info('🟢 Precio asignado correctamente', res.data);
          } else {
            this.logger.error('⚠️ No se pudo asignar precio', res.message);
          }
        }),
        catchError((err) =>
          of({
            success: false,
            message: err?.error?.message || 'Error al asignar precio',
            data: null,
          }),
        ),
      );
  }

  /** Listar todos los precios */
  listarTotalPreciosStock(): Observable<PrecioView[]> {
    return this.http.get<ResponseVO>(API.precios.listar())
      .pipe(
        map(resp => resp.data as PrecioView[]),
        tap(data => this.logger.info('Total de precios cargados', data)),
        catchError(err => {
          this.logger.error('Error al listar todos los precios', err);
          return of([]);
        })
      );
  }

  /** Listar precios de mi sucursal (vendedor)  */
  listarPreciosMiSucursal(): Observable<PrecioView[]> {
    return this.http.get<ResponseVO>(API.precios.miSucursal())
      .pipe(
        map(resp => resp.data as PrecioView[]),
        tap(data => this.logger.info('Precios de mi sucursal cargados', data)),
        catchError(err => {
          this.logger.error('Error al listar precios de mi sucursal', err);
          return of([]);
        })
      );
  }

  /** Filtrar por nombre de vino o sucursal (ADMIN) */
  filtrarPorVinoOSucursal(nombreVino?: string, idSucursal?: number): Observable<PrecioView[]> {
    const params = buildParams({ nombreVino: nombreVino?.toString(), idSucursal: idSucursal?.toString() });

    return this.http.get<ResponseVO>(API.precios.filtro(), { params })
      .pipe(
        map(resp => resp.data as PrecioView[]),
        tap(data => this.logger.info('Resultado filtro precios', data)),
        catchError(err => {
          this.logger.error('Error al filtrar precios', err);
          return of([]);
        })
      );
  }

  /** Ver historial de precios por vino y sucursal */
  listarDetallePrecios(idVino: number, idSucursal: number): Observable<PrecioView[]> {
    const params = buildParams({ idVino: idVino.toString(), idSucursal: idSucursal.toString() });
    return this.http.get<ResponseVO>(API.precios.historial(), { params })
      .pipe(
        map(resp => resp.data as PrecioView[]),
        tap(data => this.logger.info('Historial de precios cargado', data)),
        catchError(err => {
          this.logger.error('Error al listar historial de precios', err);
          return of([]);
        })
      );
  }

  /** Filtrar precios por nombre de vino (vendedor) */
  filtrarPorNombreVino(nombreVino: string): Observable<PrecioView[]> {
    const params = buildParams({ nombreVino: nombreVino.toString() });
    return this.http.get<ResponseVO>(API.precios.historialFiltro(), { params })
      .pipe(
        map(resp => resp.data as PrecioView[]),
        tap(data => this.logger.info('Precios de mi sucursal filtrados por vino', data)),
        catchError(err => {
          this.logger.error('Error al filtrar precios de mi sucursal por vino', err);
          return of([]);
        })
      );
  }
}
