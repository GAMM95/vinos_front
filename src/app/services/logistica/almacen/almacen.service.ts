import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { AlmacenView } from '../../../models/dto/views/almacenView';
import { OrigenVino } from '../../../models/enum/origenVino';

@Injectable({
  providedIn: 'root',
})
export class AlmacenService {
  private baseUrl = `${environment.apiUrl}/api/almacen`;

  constructor(
    private http: HttpClient,
    private logger: LoggerService,
  ) { }


  /** Listar los detalles del stock */
  listarStockDetallado(): Observable<AlmacenView[]> {
    return this.http.get<ResponseVO>(`${this.baseUrl}/stock-detallado`).pipe(
      map(resp => (resp.data as AlmacenView[]).map(x => ({
        ...x,
        origen: x.origen.toUpperCase() as OrigenVino // <-- normalizamos
      }))),
      tap(data => this.logger.info('Stock detallado cargado', data)),
      catchError(err => {
        this.logger.error('Error al cargar stock detallado', err);
        return of([]); // devolvemos array vacío en caso de error
      })
    );
  }

  /** Mostrar stock por vino */
  listarStockPorVino(): Observable<AlmacenView[]> {
    return this.http.get<ResponseVO>(`${this.baseUrl}/stock-vino`).pipe(
      map(resp => (resp.data as AlmacenView[]).map(x => ({
        ...x,
        origen: x.origen.toUpperCase() as OrigenVino
      }))),
      tap(data => this.logger.info('Stock por vino cargado', data)),
      catchError(err => {
        this.logger.error('Error al cargar stock por vino', err);
        return of([]);
      })
    );
  }

  /** Mostrar stock por origen del vino */
  listarStockPorOrigen(): Observable<AlmacenView[]> {
    return this.http.get<ResponseVO>(`${this.baseUrl}/stock-origen`).pipe(
      map(resp => (resp.data as AlmacenView[]).map(x => ({
        ...x,
        origen: x.origen.toUpperCase() as OrigenVino
      }))),
      tap(data => this.logger.info('Stock por origen cargado', data)),
      catchError(err => {
        this.logger.error('Error al cargar stock por origen', err);
        return of([]);
      })
    );
  }
}
