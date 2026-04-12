import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../core/services/logger.service';
import { BehaviorSubject, catchError, map, Observable, of, tap } from 'rxjs';
import { ResponseVO } from '../../core/models/response-vo.model';
import { CajaView } from '../../models/dto/views/cajaView';

@Injectable({
  providedIn: 'root',
})
export class CajaService {
  private baseUrl = `${environment.apiUrl}/api/caja`;

  private cajaAbiertaSubject = new BehaviorSubject<boolean>(false);
  cajaAbierta$ = this.cajaAbiertaSubject.asObservable();
  private cajaSubject = new BehaviorSubject<CajaView | null>(null);
  cajaActual$ = this.cajaSubject.asObservable();

  constructor(private http: HttpClient, private logger: LoggerService) { }


  /** Abrir caja */
  abrirCaja(caja: any) {
    return this.http.post<ResponseVO>(`${this.baseUrl}/abrir`, caja).pipe(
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
    return this.http.post<ResponseVO>(`${this.baseUrl}/cerrar/${idCaja}`, {}).pipe(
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
    const params = new HttpParams()
      .set('pagina', pagina)
      .set('limite', limite);

    return this.http.get<ResponseVO<CajaView[]>>(`${this.baseUrl}/mis-cajas`, { params }).pipe(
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
    const params = new HttpParams()
      .set('pagina', pagina)
      .set('limite', limite);

    return this.http.get<ResponseVO<CajaView[]>>(this.baseUrl, { params }).pipe(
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
  filtrarMisCajasPorRango(filtros: {
    fechaInicio: string;
    fechaFin: string;
    pagina?: number;
    limite?: number;
  }): Observable<ResponseVO<CajaView[]>> {

    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio)
      .set('fechaFin', filtros.fechaFin)
      .set('pagina', filtros.pagina ?? 1)
      .set('limite', filtros.limite ?? 10);

    return this.http.get<ResponseVO<CajaView[]>>(`${this.baseUrl}/mis-cajas/filtrar`, { params }).pipe(
      tap(resp => this.logger.info('Mis cajas filtradas', resp)),
      catchError(err => {
        this.logger.error('Error al filtrar mis cajas', err);
        return of({
          success: false,
          message: 'Error al filtrar mis cajas',
          data: [],
          totalRegistros: 0,
          totalPaginas: 1,
          pagina: 1,
          limite: filtros.limite ?? 10
        });
      })
    );
  }

  /** Filtrar cajas por usuario y/o rango (Admin) */
  filtrarCajasPorUsuarioORango(
    filtros: {
      idUsuario?: number;
      fechaInicio?: string;
      fechaFin?: string;
      pagina?: number;
      limite?: number;
    }
  ): Observable<ResponseVO<CajaView[]>> {

    let params = new HttpParams();

    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ResponseVO<CajaView[]>>(`${this.baseUrl}/filtrar`, { params }).pipe(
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
    return this.http
      .get<ResponseVO>(`${this.baseUrl}/mi-ultima-caja-abierta`)
      .pipe(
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
    return this.http.get<ResponseVO<{ codCaja: string }>>(
      `${this.baseUrl}/siguiente-codigo`
    ).pipe(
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


