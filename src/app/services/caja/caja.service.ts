import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../core/services/logger.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { ResponseVO } from '../../core/models/response-vo.model';
import { CajaView } from '../../models/dto/views/cajaView';

@Injectable({
  providedIn: 'root',
})
export class CajaService {
  private baseUrl = `${environment.apiUrl}/api/caja`;

  constructor(private http: HttpClient, private logger: LoggerService) { }


  /** Abrir caja */
  abrirCaja(caja: any) {
    return this.http.post<ResponseVO>(`${this.baseUrl}/abrir`, caja).pipe(
      tap((res) => {
        if (res.success) {
          this.logger.info('🟢 Caja abierta correctamente', res.data);
        } else {
          this.logger.warn('⚠️ No se pudo abrir la caja', res.message);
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
        } else {
          this.logger.warn(`⚠️ No se pudo cerrar la caja`, resp.message);
        }
      }),
      catchError(err => {
        this.logger.error(`❌ Error al cerrar caja ${idCaja}`, err);
        // Retornamos un ResponseVO de error genérico para que el componente maneje
        return of({ success: false, message: 'Error inesperado al cerrar la caja', data: null });
      })
    );
  }


  /** Listar mis cajas  */
  listarMisCajas(pagina = 1, limite = 10): Observable<CajaView[]> {
    const params = new HttpParams()
      .set('pagina', pagina)
      .set('limite', limite);

    return this.http.get<ResponseVO>(`${this.baseUrl}/mis-cajas`, { params }).pipe(
      map(resp => resp.data as CajaView[]),
      tap(data => this.logger.info('Mis cajas cargadas', data)),
      catchError(err => {
        this.logger.error('Error al listar mis cajas', err);
        return of([]);
      })
    );
  }

  /** Listar todas las cajas  */
  listarTotalCajas(pagina = 1, limite = 10): Observable<CajaView[]> {
    const params = new HttpParams()
      .set('pagina', pagina)
      .set('limite', limite);

    return this.http.get<ResponseVO>(this.baseUrl, { params }).pipe(
      map(resp => resp.data as CajaView[]),
      tap(data => this.logger.info('Total de cajas cargadas', data)),
      catchError(err => {
        this.logger.error('Error al listar todas las cajas', err);
        return of([]);
      })
    );
  }

  /** Filtrar mis cajas por rango de fechas  */
  filtrarMisCajasPorRango(
    filtros: {
      fechaInicio: string;
      fechaFin: string;
      pagina?: number;
      limite?: number;
    }
  ): Observable<{ cajas: CajaView[]; mensaje: string | null }> {

    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio)
      .set('fechaFin', filtros.fechaFin)
      .set('pagina', filtros.pagina ?? 1)
      .set('limite', filtros.limite ?? 10);

    return this.http.get<ResponseVO<CajaView[]>>(`${this.baseUrl}/mis-cajas/filtrar`, { params }).pipe(
      map(res => ({
        cajas: res.success ? res.data || [] : [],
        mensaje: res.success ? null : res.message
      })),
      catchError(err => {
        this.logger.error('Error al filtrar mis cajas', err);
        return of({ cajas: [], mensaje: 'Error al filtrar mis cajas' });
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
  ): Observable<{ cajas: CajaView[]; mensaje: string | null }> {

    let params = new HttpParams();
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ResponseVO<CajaView[]>>(`${this.baseUrl}/filtrar`, { params }).pipe(
      map(res => {
        return {
          cajas: res.success ? res.data || [] : [],
          mensaje: res.success ? null : res.message
        };
      }),
      catchError(err => {
        this.logger.error('Error al filtrar cajas', err);
        return of({ cajas: [], mensaje: 'Error al filtrar cajas' });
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
          if (caja) {
            this.logger.info('Última caja abierta encontrada', caja);
          } else {
            this.logger.info('No existe caja abierta para el usuario');
          }
        }),
        catchError(err => {
          this.logger.error('Error al obtener mi última caja abierta', err);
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


// obtenerSiguienteCodigoCaja() {
//   return this.http.get<ResponseVO<{ codCaja: string }>>(
//     `${this.baseUrl}/siguiente-codigo`
//   );
// }