import { inject, Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Client } from '@stomp/stompjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {

  private client!: Client;

  private refreshDashboardSubject = new Subject<void>();
  private mercaderiaSubject = new Subject<void>();
  private comprasSubject = new Subject<void>();
  private ventasSubject = new Subject<void>();
  private cajaSubject = new Subject<void>();

  private logger = inject(LoggerService);

  refreshDashboard$ = this.refreshDashboardSubject.asObservable();
  mercaderia$ = this.mercaderiaSubject.asObservable();
  compras$ = this.comprasSubject.asObservable();
  ventas$ = this.ventasSubject.asObservable();
  caja$ = this.cajaSubject.asObservable();

  connect(): void {
    if (this.client && this.client.active) return;

    const token = localStorage.getItem('token');

    this.client = new Client({
      brokerURL: `ws://${environment.apiUrl.replace('http://', '')}/ws`,
      reconnectDelay: 3000,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: (str) => {
        if (!environment.production)
          this.logger.debug(str);
      },
    });

    this.client.onConnect = () => {
      this.logger.info('📡 Conectado al backend');

      // Dashboard
      this.client.subscribe('/topic/dashboard', () => {
        this.logger.info('🔄 Evento dashboard recibido');
        this.refreshDashboardSubject.next();
      });

      // 🔹 MERCADERÍA (NUEVO)
      this.client.subscribe('/topic/mercaderia', () => {
        this.logger.info('📦 Evento mercadería recibido');
        this.mercaderiaSubject.next();
      });

      // Compras
      this.client.subscribe('/topic/compras', () => {
        this.logger.info('📦 Evento compras recibido');
        this.comprasSubject.next();
      });

      // Ventas
      this.client.subscribe('/topic/ventas', () => {
        this.logger.info('📦 Evento ventas recibido');
        this.ventasSubject.next();
      });

      // Caja
      this.client.subscribe('/topic/caja', () => {
        this.logger.info('📦 Evento caja recibido');
        this.cajaSubject.next();
      });
    };

    this.client.activate();
  }

  disconnect(): void {
    if (this.client) {
      this.client.deactivate();
    }
  }
}