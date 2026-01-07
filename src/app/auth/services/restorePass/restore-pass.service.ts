import { Injectable } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { HttpClient } from '@angular/common/http';
@Injectable({
  providedIn: 'root',
})
export class RestorePassService {
  baseUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  // Restablecer contraseña usando token
  restaurarPassword(token: string, nuevaPassword: string) {
    this.logger.debug('🔑 [RestorePassService] Restableciendo contraseña...');
    return this.http
      .post<ResponseVO>(`${this.baseUrl}/password/reset/token`, {
        token,
        nuevaPassword,
      })
      .pipe(
        tap((res) =>
          this.logger.info(
            '📨 Mensaje backend restaurar password:',
            res.message
          )
        ),
        map((res) => ({
          success: res.success,
          message: res.message,
        })),
        catchError((err) => {
          this.logger.error('❌ Error en restaurarPassword', err);
          return of({
            success: false,
            message: err.error?.message || 'Error de conexión con el servidor',
          });
        })
      );
  }
}
