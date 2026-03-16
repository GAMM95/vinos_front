import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { DistribucionView } from '../../../models/dto/views/distribucionView';
import { DistribucionSucursal } from '../../../models/distribucion';
@Injectable({
  providedIn: 'root',
})
export class DistribucionService {
  private baseUrl = `${environment.apiUrl}/api/distribucion`;


  constructor(
    private http: HttpClient,
    private logger: LoggerService,
  ) { }


  /** Listar todos los repartos a las sucursales */
  listarRepartos(pagina = 1, limite = 10): Observable<DistribucionView[]> {
    const params = new HttpParams()
      .set('pagina', pagina.toString())
      .set('limite', limite.toString());

    return this.http.get<ResponseVO>(this.baseUrl, { params }).pipe(
      map(resp => resp.data as DistribucionView[]),
      tap(data => this.logger.info('Total de repartos cargados', data)),
      catchError(err => {
        this.logger.error('Error al listar todas los repartos', err);
        return of([]);
      })
    );
  }

  /** Registrar un nuevo reparto */
  registrarReparto(
    payload: DistribucionSucursal
  ): Observable<{ success: boolean; mensaje: string }> {

    return this.http
      .post<ResponseVO<null>>(`${this.baseUrl}`, payload)
      .pipe(
        map(res => ({
          success: res.success,
          mensaje: res.message
        })),
        tap(res => {
          if (res.success) {
            this.logger.info('🟢 Reparto registrado correctamente');
          } else {
            this.logger.warn('⚠️ No se pudo registrar el reparto', res.mensaje);
          }
        }),
        catchError(err => {
          this.logger.error('❌ Error al registrar reparto', err);
          return of({
            success: false,
            mensaje: err?.error?.message || 'Error al registrar reparto'
          });
        })
      );
  }

  /** Filtrar repartos por sucursal y/o fechas */
  filtrarRepartosPorSucursalORango(
    filtros: {
      idSucursal?: number;
      fechaInicio?: string;
      fechaFin?: string;
      pagina?: number;
      limite?: number;
    }
  ): Observable< {repartos : DistribucionView[]; mensaje: string | null}> {
    let params = new HttpParams();
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ResponseVO<DistribucionView[]>>(`${this.baseUrl}/filtrar`, { params }).pipe(
      map(res => ({
        repartos: res.success ? res.data || [] : [],
        mensaje: res.success ? null : res.message
      })),
      catchError(err => {
        this.logger.error('Error al filtrar repartos', err);
        return of({ repartos: [], mensaje: 'Error al filtrar repartos' });
      })
    );
  }
    
}
