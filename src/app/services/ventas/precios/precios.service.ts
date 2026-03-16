import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { PrecioView } from '../../../models/dto/views/PrecioView';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Precio } from '../../../models/precio';

@Injectable({
  providedIn: 'root',
})
export class PreciosService {

  private baseUrl = `${environment.apiUrl}/api/precios`;

  constructor(private http: HttpClient, private logger: LoggerService) { }

  /** Asignar precio */
  asignarPrecio(precio: Precio): Observable<ResponseVO> {
    return this.http.post<ResponseVO>(this.baseUrl, precio).pipe(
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
    return this.http.get<ResponseVO>(this.baseUrl).pipe(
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
    return this.http.get<ResponseVO>(`${this.baseUrl}/mi-sucursal`).pipe(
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
    const params: any = {};
    if (nombreVino) params.nombreVino = nombreVino;
    if (idSucursal) params.idSucursal = idSucursal;

    return this.http.get<ResponseVO>(`${this.baseUrl}/filtrar`, { params }).pipe(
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
    return this.http.get<ResponseVO>(`${this.baseUrl}/detalle`, {
      params: { idVino, idSucursal }
    }).pipe(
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
    return this.http.get<ResponseVO>(`${this.baseUrl}/filtrar-vino`, {
      params: { nombreVino }
    }).pipe(
      map(resp => resp.data as PrecioView[]),
      tap(data => this.logger.info('Precios de mi sucursal filtrados por vino', data)),
      catchError(err => {
        this.logger.error('Error al filtrar precios de mi sucursal por vino', err);
        return of([]);
      })
    );
  }
}
