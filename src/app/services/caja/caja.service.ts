import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { LoggerService } from '../../core/services/logger.service';
import { BehaviorSubject, catchError, map, Observable, of, tap } from 'rxjs';
import { ResponseVO } from '../../core/models/response-vo.model';
import { CajaView } from '../../models/dto/views/cajaView';
import { API } from '../../core/api/api.endpoint';
import { buildParams } from '../../core/api/http-params.util';

@Injectable({
  providedIn: 'root',
})
export class CajaService {
  // private baseUrl = `${environment.apiUrl}${API_ENDPOINTS.CAJA.BASE}`;

  private cajaAbiertaSubject = new BehaviorSubject<boolean>(false);
  cajaAbierta$ = this.cajaAbiertaSubject.asObservable();
  private cajaSubject = new BehaviorSubject<CajaView | null>(null);
  cajaActual$ = this.cajaSubject.asObservable();

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Abrir caja */
  abrirCaja(caja: any) {
    return this.http.post<ResponseVO>(API.cajas.abrir(), caja).pipe(
      tap((res) => {
        if (res.success) {
          this.logger.info('🟢 Caja abierta correctamente', res.data);
          this.cajaSubject.next(res.data as CajaView);
          this.cajaAbiertaSubject.next(true);
        }
      }),
      catchError((err) =>
        of({
          success: false,
          message: err?.error?.message || 'Error al abrir la caja',
          data: null,
        }),
      ),
    );
  }

  /** Cerrar caja */
  cerrarCaja(idCaja: number): Observable<ResponseVO> {
    return this.http.patch<ResponseVO>(API.cajas.cerrar(idCaja), {})
      .pipe(
        tap(resp => {
          if (resp.success) {
            this.logger.info(`🟢 Caja ${idCaja} cerrada correctamente`, resp.data);
            this.cajaSubject.next(null);
            this.cajaAbiertaSubject.next(false);
          }
        }),
        catchError(err => {
          this.logger.error(`❌ Error al cerrar caja ${idCaja}`, err);
          return of({ success: false, message: 'Error inesperado al cerrar la caja', data: null });
        })
      );
  }

  /** Listar mis cajas  */
  listarMisCajas(pagina = 1, limite = 5): Observable<ResponseVO<CajaView[]>> {
    const params = buildParams({
      pagina: pagina.toString(),
      limite: limite.toString(),
    });

    return this.http.get<ResponseVO<CajaView[]>>(API.cajas.mias(), { params })
      .pipe(
        tap(resp => this.logger.info('Mis cajas cargadas', resp)),
        catchError(err => {
          this.logger.error('Error al listar mis cajas', err);
          return of({
            success: false,
            message: 'Error al listar mis cajas',
            data: [],
            totalRegistros: 0,
            totalPaginas: 1,
            pagina,
            limite
          });
        })
      );
  }

  /** Listar todas las cajas  */
  listarTotalCajas(pagina = 1, limite = 5): Observable<ResponseVO<CajaView[]>> {
    const params = buildParams({
      pagina: pagina.toString(),
      limite: limite.toString(),
    });

    return this.http.get<ResponseVO<CajaView[]>>(API.cajas.base(), { params })
      .pipe(
        tap(resp => this.logger.info('Total de cajas cargadas', resp)),
        catchError(err => {
          this.logger.error('Error al listar todas las cajas', err);
          return of({
            success: false,
            message: 'Error al listar cajas',
            data: [],
            pagina: 1,
            limite,
            totalPaginas: 1,
            totalRegistros: 0
          });
        })
      );
  }

  /** Filtrar mis cajas por rango de fechas  */
  // filtrarMisCajasPorRango(filtros: {
  //   fechaInicio: string;
  //   fechaFin: string;
  //   pagina?: number;
  //   limite?: number;
  // }): Observable<ResponseVO<CajaView[]>> {

  //   let params = new HttpParams()
  //     .set('fechaInicio', filtros.fechaInicio)
  //     .set('fechaFin', filtros.fechaFin)
  //     .set('pagina', filtros.pagina ?? 1)
  //     .set('limite', filtros.limite ?? 10);

  //   return this.http.get<ResponseVO<CajaView[]>>(API.cajas.misCajasFiltro(), { params }).pipe(
  //     tap(resp => this.logger.info('Mis cajas filtradas', resp)),
  //     catchError(err => {
  //       this.logger.error('Error al filtrar mis cajas', err);
  //       return of({
  //         success: false,
  //         message: 'Error al filtrar mis cajas',
  //         data: [],
  //         totalRegistros: 0,
  //         totalPaginas: 1,
  //         pagina: 1,
  //         limite: filtros.limite ?? 10
  //       });
  //     })
  //   );
  // }
  filtrarMisCajasPorRango(filtros: {
    fechaInicio: string;
    fechaFin?: string;
    pagina?: number;
    limite?: number;
  }): Observable<ResponseVO<CajaView[]>> {

    return this.http.get<ResponseVO<CajaView[]>>(
      API.cajas.miasFiltro(),
      { params: buildParams(filtros) }
    ).pipe(
      tap(resp => this.logger.info('Mis cajas filtradas', resp)),
      catchError(err => {
        this.logger.error('Error al filtrar mis cajas', err);
        return of({
          success: false,
          message: 'Error al filtrar mis cajas',
          data: [],
          totalRegistros: 0,
          totalPaginas: 1,
        });
      })
    );
  }

  /** Filtrar cajas por usuario y/o rango (Admin) */
  filtrarCajasPorUsuarioORango(filtros: any): Observable<ResponseVO<CajaView[]>> {
    return this.http.get<ResponseVO<CajaView[]>>(
      API.cajas.adminFiltro(),
      { params: buildParams(filtros) }
    ).pipe(
      tap(resp => this.logger.info('Cajas filtradas', resp)),
      catchError(err => {
        this.logger.error('Error al filtrar cajas', err);
        return of({
          success: false,
          message: 'Error al filtrar cajas',
          data: [],
          totalPaginas: 1,
          totalRegistros: 0
        });
      })
    );
  }

  /** Obtener mi última caja abierta */
  obtenerMiUltimaCajaAbierta(): Observable<CajaView | null> {
    return this.http.get<ResponseVO>(API.cajas.miaAbierta()).pipe(
      map(resp => {
        const data = resp.data as CajaView[];
        return data && data.length > 0 ? data[0] : null;
      }),
      tap(caja => {
        this.cajaSubject.next(caja); // actualizar el stream

        const estado = !!caja;
        this.cajaAbiertaSubject.next(estado);

        if (caja) {
          this.logger.info('Última caja abierta encontrada', caja);
        } else {
          this.logger.info('No existe caja abierta para el usuario');
        }
      }),
      catchError(err => {
        this.logger.error('Error al obtener mi última caja abierta', err);
        this.cajaSubject.next(null);
        this.cajaAbiertaSubject.next(false);
        return of(null);
      })
    );
  }


  /** Obtener siguiente código */
  obtenerSiguienteCodigoCaja(): Observable<ResponseVO<{ codCaja: string }>> {
    return this.http.get<ResponseVO<{ codCaja: string }>>(API.cajas.siguienteCodigo()).pipe(
      catchError(err => {
        this.logger.error('Error al obtener código de caja', err);
        return of({
          success: false,
          message: 'Error al obtener código',
          data: { codCaja: '' }
        });
      })
    );
  }
}


