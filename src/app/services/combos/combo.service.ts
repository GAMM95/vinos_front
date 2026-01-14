import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../core/services/logger.service';
import { ResponseVO } from '../../core/models/response-vo.model';
import { UnidadVolumenCbo } from '../../models/dropdowns/unidadVolumenCbo';
import { CategoriaCbo } from '../../models/dropdowns/categoriaCbo';
import { SucursalCbo } from '../../models/dropdowns/sucursalCbo';
import { VinoCbo } from '../../models/dropdowns/vinoCbo';
import { PresentacionCbo } from '../../models/dropdowns/presentacionCbo';

@Injectable({
  providedIn: 'root',
})
export class ComboService {
  private baseUrl = `${environment.apiUrl}/api/combo`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Combo de unidades de volumen */
  listarCboUnidadVolumen() {
    return this.http
      .get<ResponseVO<UnidadVolumenCbo[]>>(`${this.baseUrl}/unidad-volumen`)
      .pipe(
        map((res) => res.data as UnidadVolumenCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboUnidadVolumen:', err);
          return of([]);
        })
      );
  }

  /** Combo de categorias */
  listarCboCategoria() {
    return this.http
      .get<ResponseVO<CategoriaCbo[]>>(`${this.baseUrl}/categoria`)
      .pipe(
        map((res) => res.data as CategoriaCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboCategoria:', err);
          return of([]);
        })
      );
  }

  /** Combo de sucursales */
  listarCboSucursal() {
    return this.http
      .get<ResponseVO<SucursalCbo[]>>(`${this.baseUrl}/sucursal`)
      .pipe(
        map((res) => res.data as SucursalCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboSucursal:', err);
          return of([]);
        })
      );
  }

  /** Combo de vinos*/
  listarCboVino() {
    return this.http.get<ResponseVO<VinoCbo[]>>(`${this.baseUrl}/vino`).pipe(
      map((res) => res.data as VinoCbo[]),
      catchError((err) => {
        this.logger.error('❌ [ComboService] listarCboVino:', err);
        return of([]);
      })
    );
  }

  /** Combo de presentaciones*/
  listarCboPresentacion() {
    return this.http
      .get<ResponseVO<PresentacionCbo[]>>(`${this.baseUrl}/presentacion`)
      .pipe(
        map((res) => res.data as PresentacionCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboPresentacion:', err);
          return of([]);
        })
      );
  }
}
