import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ResponseVO } from '../../core/models/response-vo.model';
import { catchError, map, of } from 'rxjs';
import { LoggerService } from '../../core/services/logger.service';
import { DashboardAdmin, DashboardUser } from '../../models/Dashboard';
@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private baseUrl = `${environment.apiUrl}/api/dashboard`;

  constructor(private http: HttpClient, private logger: LoggerService) { }
  /** Obtener dashboard del usuario */
  obtenerDashboardUser() {
    return this.http
      .get<ResponseVO<DashboardUser>>(`${this.baseUrl}/user`)
      .pipe(
        map((res) => res.data as DashboardUser),
        catchError((err) => {
          this.logger.error('❌ [DashboardService] obtenerDashboard:', err);
          return of(null);
        }),
      );
  }
  
  /** Obtener dashboard del administrador */
  obtenerDashboardAdmin() {
    return this.http
      .get<ResponseVO<DashboardAdmin>>(`${this.baseUrl}/admin`)
      .pipe(
        map((res) => res.data as DashboardAdmin),
        catchError((err) => {
          this.logger.error('❌ [DashboardService] obtenerDashboardAdmin:', err);
          return of(null);
        }),
      );
  }
}
