import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { Vino } from '../../../models/vino';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { VinoView } from '../../../models/views/vinoView';

@Injectable({
  providedIn: 'root',
})
export class VinoService {
  private baseUrl = `${environment.apiUrl}/api/vinos`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Registrar vino */
  registrarVino(vino: Vino) {
    return this.http.post<ResponseVO>(this.baseUrl, vino).pipe(
      tap((res) => this.logger.info(`📥 [VinoService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error registrarVino:', err);

        return of({
          success: false,
          message: err.error?.message || 'Error al registrar vino',
          data: null,
        } as ResponseVO);
      })
    );
  }

  /** Actualizar vino */
  actualizarVino(id: number, vino: Vino) {
    return this.http.put<ResponseVO>(`${this.baseUrl}/${id}`, vino).pipe(
      tap((res) => this.logger.info(`✏️ [VinoService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error actualizarVino:', err);

        return of({
          success: false,
          message: err.error?.message || 'Error al actualizar vino',
          data: null,
        } as ResponseVO);
      })
    );
  }

  /** Eliminar vino */
  eliminarVino(idVino: number) {
    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${idVino}/eliminar`, null)
      .pipe(
        tap((res) => this.logger.info(`🗑️ [VinoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error eliminarVino:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al eliminar vino',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Buscar vino por nombre   */
  buscarVinoPorNombre(nombre: string) {
    return this.http
      .get<ResponseVO<VinoView[]>>(`${this.baseUrl}/filtrar?nombre=${nombre}`)
      .pipe(
        map((res) => res.data as VinoView[]),
        catchError((err) => {
          this.logger.error('❌ [VinoService] buscarVinoPorNombre:', err);
          return of([]);
        })
      );
  }

  /** Listar todos los vinos */
  listarVinos() {
    return this.http.get<ResponseVO<VinoView[]>>(this.baseUrl).pipe(
      map((res) => res.data as VinoView[]),
      catchError((err) => {
        this.logger.error('❌  [VinoService] listarVinos:', err);
        return throwError(() => err);
      })
    );
  }
}
