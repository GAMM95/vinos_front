import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Register } from '../../models/register.model';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { API } from '../../../core/api/api.endpoint';

@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  private registrado$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /* Registrar nuevo usuario vendedor*/
  registrar(data: Register) {
    this.logger.debug(
      '📩 [RegisterService] Enviando datos al backend...',
      data
    );

    return this.http.post<ResponseVO>(API.auth.registro(), data).pipe(
      tap((res) =>
        this.logger.info('📨 [RegisterService] Respuesta del backend:', res)
      ),
      catchError((err) => {
        this.logger.error('❌ [RegisterService] Error en registrar:', err);
        if (err.error && err.error.message) {
          return of({
            success: false,
            message: err.error.message, // mensaje del backend
            data: null,
          });
        }
        return of({
          success: false,
          message: 'Error de conexión con el servidor.',
          data: null,
        });
      })
    );
  }

  getRegistered$() {
    return this.registrado$.asObservable();
  }

  setRegistered(value: boolean) {
    this.logger.debug('[RegisterService] Estado de registro manual:', value);
    this.registrado$.next(value);
  }
}
