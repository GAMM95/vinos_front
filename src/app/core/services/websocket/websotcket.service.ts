// import { inject, Injectable } from '@angular/core';
// import { Subject } from 'rxjs';
// import { Client } from '@stomp/stompjs';
// import { environment } from '../../../../environments/environment';
// import { LoggerService } from '../../../core/services/logger.service';

// @Injectable({
//   providedIn: 'root'
// })
// export class WebsocketService {

//   private client!: Client;

//   private refreshDashboardSubject = new Subject<void>();
//   private mercaderiaSubject = new Subject<void>();
//   private comprasSubject = new Subject<void>();
//   private ventasSubject = new Subject<void>();
//   private cajaSubject = new Subject<void>();

//   private logger = inject(LoggerService);

//   refreshDashboard$ = this.refreshDashboardSubject.asObservable();
//   mercaderia$ = this.mercaderiaSubject.asObservable();
//   compras$ = this.comprasSubject.asObservable();
//   ventas$ = this.ventasSubject.asObservable();
//   caja$ = this.cajaSubject.asObservable();

//   connect(): void {
//     if (this.client && this.client.active) return;

//     const token = localStorage.getItem('token');
//     const wsProtocol = environment.apiUrl.startsWith('https') ? 'wss' : 'ws';

//     this.client = new Client({
//       brokerURL: `${wsProtocol}://${environment.apiUrl.replace(/^https?:\/\//, '')}/ws`,
//       reconnectDelay: 3000,
//       connectHeaders: token ? {
//         Authorization: `Bearer ${token}`
//       } : {},
//       debug: (str) => {
//         if (!environment.production)
//           this.logger.debug(str);
//       },
//     });

//     this.client.onConnect = () => {
//       this.logger.info('📡 Conectado al backend');

//       // Dashboard
//       this.client.subscribe('/topic/dashboard', () => {
//         this.logger.info('🔄 Evento dashboard recibido');
//         this.refreshDashboardSubject.next();
//       });

//       // 🔹 MERCADERÍA (NUEVO)
//       this.client.subscribe('/topic/mercaderia', () => {
//         this.logger.info('📦 Evento mercadería recibido');
//         this.mercaderiaSubject.next();
//       });

//       // Compras
//       this.client.subscribe('/topic/compras', () => {
//         this.logger.info('📦 Evento compras recibido');
//         this.comprasSubject.next();
//       });

//       // Ventas
//       this.client.subscribe('/topic/ventas', () => {
//         this.logger.info('📦 Evento ventas recibido');
//         this.ventasSubject.next();
//       });

//       // Caja
//       this.client.subscribe('/topic/caja', () => {
//         this.logger.info('📦 Evento caja recibido');
//         this.cajaSubject.next();
//       });
//     };

//     this.client.activate();
//   }

//   disconnect(): void {
//     if (this.client) {
//       this.client.deactivate();
//     }
//   }
// }
import { inject, Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Interfaces para tipado de eventos
 */
export interface WebsocketEvent<T = any> {
  type: string;
  payload: T;
}

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {

  private client!: Client;

  private logger = inject(LoggerService);

  // 🔹 Estado de conexión
  private connectionStatusSubject = new Subject<boolean>();
  connectionStatus$ = this.connectionStatusSubject.asObservable();

  // 🔹 Subjects de eventos
  private refreshDashboardSubject = new Subject<void>();
  private mercaderiaSubject = new Subject<WebsocketEvent>();
  private comprasSubject = new Subject<WebsocketEvent>();
  private ventasSubject = new Subject<WebsocketEvent>();
  private cajaSubject = new Subject<WebsocketEvent>();
  private precioSubject = new Subject<WebsocketEvent>();

  // 🔹 Observables públicos
  refreshDashboard$ = this.refreshDashboardSubject.asObservable();
  mercaderia$ = this.mercaderiaSubject.asObservable();
  compras$ = this.comprasSubject.asObservable();
  ventas$ = this.ventasSubject.asObservable();
  caja$ = this.cajaSubject.asObservable();
  precio$ = this.precioSubject.asObservable();

  /**
   * Conexión principal
   */
  connect(): void {
    if (this.client?.active) {
      this.logger.warn('⚠️ WebSocket ya está conectado');
      return;
    }

    const token = localStorage.getItem('token');

    const wsProtocol = environment.apiUrl.startsWith('https') ? 'wss' : 'ws';
    const host = environment.apiUrl.replace(/^https?:\/\//, '');

    this.client = new Client({
      brokerURL: `${wsProtocol}://${host}/ws`,
      reconnectDelay: 3000,

      connectHeaders: token
        ? { Authorization: `Bearer ${token}` }
        : {},

      debug: (msg) => {
        if (!environment.production) {
          this.logger.debug(msg);
        }
      }
    });

    this.client.onConnect = () => {
      this.logger.info('📡 Conectado al backend');
      this.connectionStatusSubject.next(true);

      this.initializeSubscriptions();
    };

    this.client.onStompError = (frame) => {
      this.logger.error('❌ Error STOMP', frame);
    };

    this.client.onWebSocketClose = () => {
      this.logger.warn('⚠️ WebSocket desconectado');
      this.connectionStatusSubject.next(false);
    };

    this.client.activate();
  }

  /**
   * Inicializa todas las suscripciones
   */
  private initializeSubscriptions(): void {
    this.subscribe('/topic/dashboard', this.refreshDashboardSubject, '🔄 Evento dashboard recibido');

    this.subscribe('/topic/mercaderia', this.mercaderiaSubject, '📦 Evento mercadería recibido');

    this.subscribe('/topic/compras', this.comprasSubject, '📦 Evento compras recibido');

    this.subscribe('/topic/ventas', this.ventasSubject, '📦 Evento ventas recibido');

    this.subscribe('/topic/caja', this.cajaSubject, '📦 Evento caja recibido');

    this.subscribe('/topic/precio', this.precioSubject, '📦 Evento precio recibido');
  }

  /**
   * Método genérico para suscribirse a topics
   */
  private subscribe<T>(
    topic: string,
    subject: Subject<T>,
    logMessage: string
  ): void {
    this.client.subscribe(topic, (message: IMessage) => {
      this.logger.info(logMessage);

      try {
        const body = message.body ? JSON.parse(message.body) : null;
        subject.next(body);
      } catch (error) {
        this.logger.warn('⚠️ Error parseando mensaje, enviando raw');
        subject.next(message.body as unknown as T);
      }
    });
  }

  /**
   * Desconexión segura
   */
  disconnect(): void {
    if (this.client?.active) {
      this.client.deactivate();
      this.connectionStatusSubject.next(false);
      this.logger.info('🔌 WebSocket desconectado');
    }
  }
}