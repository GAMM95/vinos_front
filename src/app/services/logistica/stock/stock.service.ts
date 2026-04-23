import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { StockView } from '../../../models/dto/views/StockView';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { API } from '../../../core/api/api.endpoint';

@Injectable({
  providedIn: 'root',
})
export class StockService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);


  /** Listar todos los stocks */
  listarStocks(): Observable<StockView[]> {
    return this.http.get<ResponseVO>(API.stock.listar())
      .pipe(
        map(resp => resp.data as StockView[]),
        tap(data => this.logger.info('Total de stocks cargados', data)),
        catchError(err => {
          this.logger.error('Error al listar todos los stocks', err);
          return of([]);
        })
      );
  }

  /** Listar stock detallado por sucursal específica */
  listarStockPorSucursal(idSucursal: number): Observable<StockView[]> {
    return this.http.get<ResponseVO>(API.stock.porSucursal(idSucursal))
      .pipe(
        map(resp => resp.data as StockView[]),
        tap(data => this.logger.info(`Stock detallado cargado para la sucursal ${idSucursal}`, data)),
        catchError(err => {
          this.logger.error(`Error al listar stock de la sucursal ${idSucursal}`, err);
          return of([]);
        })
      );
  }

  /** Listar mi stock */
  listarMiStock(): Observable<StockView[]> {
    return this.http.get<ResponseVO>(API.stock.miSucursal())
      .pipe(
        map(resp => resp.data as StockView[]),
        tap(data => this.logger.info('Mi stock cargado', data)),
        catchError(err => {
          this.logger.error('Error al listar mi stock', err);
          return of([]);
        })
      );
  }

  /* Listar stock de cada sucursal para ventas */
  listarStockVenta(): Observable<StockView[]> {
    return this.http.get<ResponseVO>(API.stock.stockVenta())
      .pipe(
        map(resp => resp.data as StockView[]),
        tap(data => this.logger.info('Stock de ventas cargado', data)),
        catchError(err => {
          this.logger.error('Error al listar stock de ventas', err);
          return of([]);
        })
      );
  }
}
