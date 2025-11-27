import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { UnidadVolumen } from '../../../models/dropdowns/unidadVolumen';

@Injectable({
  providedIn: 'root',
})
export class ComboService {
  private baseUrl = `${environment.apiUrl}/api/combo/unidad-volumen`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Listar combo de unidades de volumen */
  listarCboUnidadVolumen() {
    return this.http.get<ResponseVO<UnidadVolumen[]>>(this.baseUrl).pipe(
      map((res) => res.data as UnidadVolumen[]),
      catchError((err) => {
        this.logger.error(
          '❌ [UnidadVolumenService] listarCboUnidadVolumen:',
          err
        );
        return of([] as UnidadVolumen[]);
      })
    );
  }
}
