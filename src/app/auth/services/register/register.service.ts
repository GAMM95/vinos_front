import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Register } from '../../models/register.model';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';

@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  private baseUrl = `${environment.apiUrl}/auth`;
  private registrado$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient, private logger: LoggerService) {}

  registrar(data: Register) {
    this.logger.debug('📩 [RegisterService] Enviando datos al backend...', data);

    return this.http.post<any>(`${this.baseUrl}/registrar`, data).pipe(
      tap((res) =>
        this.logger.info('📨 [RegisterService] Respuesta del backend:', res)
      ),
      map((res) => {
        if (res.success) {
          this.logger.success('✅ [RegisterService] Registro exitoso');
          this.registrado$.next(true);
          return true;
        } else {
          this.logger.warn('⚠️ [RegisterService] Registro fallido');
          this.registrado$.next(false);
          return false;
        }
      }),
      catchError((err) => {
        this.logger.error('❌ [RegisterService] Error en registrar:', err);
        this.registrado$.next(false);
        return of(false);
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
