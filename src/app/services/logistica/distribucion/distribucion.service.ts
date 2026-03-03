import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { DistribucionView } from '../../../models/views/distribucionView';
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
  listarRepartos(): Observable<DistribucionView[]> {
    return this.http.get<ResponseVO>(`${this.baseUrl}/reparto`).pipe(
      map(resp => (resp.data as DistribucionView[]).map(x => ({
        ...x,
      }))),
      tap(data => this.logger.info('Repartos cargados', data)),
      catchError(err => {
        this.logger.error('Error al cargar repartos', err);
        return of([]);
      })
    );
  }

  /** Registrar un nuevo reparto */
  // registrarReparto(payload: DistribucionSucursal): Observable<ResponseVO> {
  //   return this.http.post<ResponseVO>(`${this.baseUrl}`, payload).pipe(
  //     tap(resp => this.logger.info('Reparto registrado correctamente', resp)),
  //     catchError(err => {
  //       this.logger.error('Error al registrar reparto', err);
  //       return of({
  //         success: false,
  //         message: 'Error al registrar reparto',
  //         data: null
  //       } as ResponseVO);
  //     })
  //   );
  // }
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
}
