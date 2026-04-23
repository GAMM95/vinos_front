import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { DistribucionView } from '../../../models/dto/views/distribucionView';
import { DistribucionSucursal } from '../../../models/distribucion';
import { buildParams } from '../../../core/api/http-params.util';
import { API } from '../../../core/api/api.endpoint';

@Injectable({
  providedIn: 'root',
})
export class DistribucionService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);



  /** Listar todos los repartos a las sucursales */
  listarRepartos(pagina = 1, limite = 10): Observable<DistribucionView[]> {
    const params = buildParams({ pagina: pagina.toString(), limite: limite.toString() });

    return this.http.get<ResponseVO>(API.distribuciones.baseListar(), { params })
      .pipe(
        map(resp => resp.data as DistribucionView[]),
        tap(data => this.logger.info('Total de repartos cargados', data)),
        catchError(err => {
          this.logger.error('Error al listar todas los repartos', err);
          return of([]);
        })
      );
  }

  /** Registrar un nuevo reparto */
  registrarReparto(payload: DistribucionSucursal): Observable<{ success: boolean; mensaje: string }> {
    return this.http
      .post<ResponseVO<null>>(API.distribuciones.distribuir(), payload)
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
  ): Observable<{ repartos: DistribucionView[]; mensaje: string | null }> {
    let params = buildParams({ filtros });

    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ResponseVO<DistribucionView[]>>(API.distribuciones.filtro(), { params })
      .pipe(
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
