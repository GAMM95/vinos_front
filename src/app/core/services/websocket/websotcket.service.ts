import { inject, Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { Notificacion } from '../../../models/Notificacion';

export interface WebsocketEvent<T = any> {
  type: string;
  payload: T;
}

@Injectable({ providedIn: 'root' })
export class WebsocketService {

  private client!: Client;
  private esAdmin = false;
  private logger = inject(LoggerService);

  private connectionStatusSubject = new Subject<boolean>();
  private refreshDashboardSubject = new Subject<void>();
  private mercaderiaSubject = new Subject<WebsocketEvent>();
  private comprasSubject = new Subject<WebsocketEvent>();
  private ventasSubject = new Subject<WebsocketEvent>();
  private cajaSubject = new Subject<WebsocketEvent>();
  private precioSubject = new Subject<WebsocketEvent>();
  private usuarioSubject = new Subject<WebsocketEvent>();
  private notificacionSubject = new Subject<Notificacion>();

  connectionStatus$ = this.connectionStatusSubject.asObservable();
  refreshDashboard$ = this.refreshDashboardSubject.asObservable();
  mercaderia$ = this.mercaderiaSubject.asObservable();
  compras$ = this.comprasSubject.asObservable();
  ventas$ = this.ventasSubject.asObservable();
  caja$ = this.cajaSubject.asObservable();
  precio$ = this.precioSubject.asObservable();
  usuario$ = this.usuarioSubject.asObservable();
  notificacion$ = this.notificacionSubject.asObservable();

  connect(esAdmin: boolean = false): void {
    if (this.client?.active) {
      this.logger.warn('⚠️ WebSocket ya está conectado');
      return;
    }

    this.esAdmin = esAdmin; // ← guardar rol para usarlo en suscripciones

    const token = localStorage.getItem('token');
    const wsProtocol = environment.apiUrl.startsWith('https') ? 'wss' : 'ws';
    const host = environment.apiUrl.replace(/^https?:\/\//, '');

    this.client = new Client({
      brokerURL: `${wsProtocol}://${host}/ws`,
      reconnectDelay: 3000,
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      debug: (msg) => {
        if (!environment.production) this.logger.debug(msg);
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

  reconnect(esAdmin: boolean = false): void {
    this.disconnect();
    setTimeout(() => this.connect(esAdmin), 300);
  }

  disconnect(): void {
    if (this.client?.active) {
      this.client.deactivate();
      this.connectionStatusSubject.next(false);
      this.logger.info('🔌 WebSocket desconectado');
    }
  }

  private initializeSubscriptions(): void {
    this.subscribe('/topic/dashboard', this.refreshDashboardSubject, '🔄 Dashboard');
    this.subscribe('/topic/mercaderia', this.mercaderiaSubject, '📦 Mercadería');
    this.subscribe('/topic/compras', this.comprasSubject, '📦 Compras');
    this.subscribe('/topic/ventas', this.ventasSubject, '📦 Ventas');
    this.subscribe('/topic/caja', this.cajaSubject, '📦 Caja');
    this.subscribe('/topic/precio', this.precioSubject, '📦 Precio');
    this.subscribe('/topic/usuario', this.usuarioSubject, '📦 Usuario');

    // Cola personal
    this.client.subscribe('/user/queue/notificaciones', (msg: IMessage) => {
      try {
        const notif: Notificacion = JSON.parse(msg.body);
        this.logger.info('🔔 Notificación personal recibida:', notif);
        this.notificacionSubject.next(notif);
      } catch {
        this.logger.error('❌ Error al parsear notificación personal');
      }
    });

    // Cola por rol — usa this.esAdmin en lugar de llamar LoginService
    const topicRol = this.esAdmin
      ? '/topic/notificaciones-admin'
      : '/topic/notificaciones-vendedor';

    this.client.subscribe(topicRol, (msg: IMessage) => {
      try {
        const notif: Notificacion = JSON.parse(msg.body);
        this.logger.info(`🔔 Notificación [${this.esAdmin ? 'admin' : 'vendedor'}] recibida`, notif);
        this.notificacionSubject.next(notif);
      } catch {
        this.logger.warn('⚠️ Error parseando notificación por rol');
      }
    });
  }

  private subscribe<T>(topic: string, subject: Subject<T>, logMessage: string): void {
    this.client.subscribe(topic, (message: IMessage) => {
      this.logger.info(logMessage);
      try {
        const body = message.body ? JSON.parse(message.body) : null;
        subject.next(body);
      } catch {
        this.logger.warn('⚠️ Error parseando mensaje, enviando raw');
        subject.next(message.body as unknown as T);
      }
    });
  }
}