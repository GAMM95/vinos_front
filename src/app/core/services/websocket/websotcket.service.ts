import { inject, Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { Notificacion } from '../../../models/Notificacion';
import { LoginService } from '../../../auth/services/login/login.service';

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

  private isSub = false;
  private logger = inject(LoggerService);
  private loginService = inject(LoginService);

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
  private usuarioSubject = new Subject<WebsocketEvent>();
  private notificacionSubject = new Subject<Notificacion>();

  // 🔹 Observables públicos
  refreshDashboard$ = this.refreshDashboardSubject.asObservable();
  mercaderia$ = this.mercaderiaSubject.asObservable();
  compras$ = this.comprasSubject.asObservable();
  ventas$ = this.ventasSubject.asObservable();
  caja$ = this.cajaSubject.asObservable();
  precio$ = this.precioSubject.asObservable();
  usuario$ = this.usuarioSubject.asObservable();
  notificacion$ = this.notificacionSubject.asObservable();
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
    this.subscribe('/topic/usuario', this.usuarioSubject, '📦 Evento usuario recibido');

    // Notificacion personal
    this.client.subscribe('/user/queue/notificaciones', (msg: IMessage) => {
      try {
        const notif: Notificacion = JSON.parse(msg.body);
        this.logger.info('🔔 Notificación recibida:', notif);
        this.notificacionSubject.next(notif);
      } catch {
        this.logger.error('❌ Error al parsear notificación recibida');
      }
    });

    // Notificaciones por rol
    // Notificaciones por rol — usar if/else para evitar doble suscripción
    if (this.isAdmin()) {
      this.client.subscribe('/topic/notificaciones-admin', (msg: IMessage) => {
        try {
          const notif: Notificacion = JSON.parse(msg.body);
          this.logger.info('🔔 Notificación admin recibida', notif);
          this.notificacionSubject.next(notif);
        } catch {
          this.logger.warn('⚠️ Error parseando notificación admin');
        }
      });
    } else {
      this.client.subscribe('/topic/notificaciones-vendedor', (msg: IMessage) => {
        try {
          const notif: Notificacion = JSON.parse(msg.body);
          this.logger.info('🔔 Notificación vendedor recibida', notif);
          this.notificacionSubject.next(notif);
        } catch {
          this.logger.warn('⚠️ Error parseando notificación vendedor');
        }
      });
    }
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

  // Helpers
  private isAdmin(): boolean {
    const esAdmin = this.loginService.esAdministrador();
    this.logger.debug('🔐 Verificando si es administrador');
    this.logger.debug('🔐 ¿Es administrador?:', esAdmin);
    return esAdmin

  }
}