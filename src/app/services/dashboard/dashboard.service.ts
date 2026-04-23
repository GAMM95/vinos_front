import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ResponseVO } from '../../core/models/response-vo.model';
import { catchError, map, of } from 'rxjs';
import { LoggerService } from '../../core/services/logger.service';
import { DashboardAdmin, DashboardUser } from '../../models/Dashboard';
import { API } from '../../core/api/api.endpoint';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Obtener dashboard del usuario */
  obtenerDashboardUser() {
    return this.http
      .get<ResponseVO<DashboardUser>>(API.dashboard.vendedor())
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
      .get<ResponseVO<DashboardAdmin>>(API.dashboard.administrador())
      .pipe(
        map((res) => res.data as DashboardAdmin),
        catchError((err) => {
          this.logger.error('❌ [DashboardService] obtenerDashboardAdmin:', err);
          return of(null);
        }),
      );
  }
}