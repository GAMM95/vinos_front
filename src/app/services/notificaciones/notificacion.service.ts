import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, map } from 'rxjs';
import { WebsocketService } from '../../core/services/websocket/websotcket.service';
import { LoggerService } from '../../core/services/logger.service';
import { Notificacion } from '../../models/Notificacion';
import { API } from '../../core/api/api.endpoint';

@Injectable({ providedIn: 'root' })
export class NotificacionService {

  private titleService = inject(Title);
  private http = inject(HttpClient);
  private router = inject(Router);
  private websocketService = inject(WebsocketService);
  private logger = inject(LoggerService);

  private audio = new Audio('/assets/sounds/notif1.mp3');

  // Estado reactivo
  private notificacionesSubject = new BehaviorSubject<Notificacion[]>([]);
  notificaciones$ = this.notificacionesSubject.asObservable();

  noLeidas$ = this.notificaciones$.pipe(
    map(lista => lista.filter(n => !n.leida).length)
  );


  constructor() {

    this.websocketService.notificacion$.subscribe(notificacion => {

      this.logger.debug('🔔 Notificación WS recibida:', notificacion);

      // Sonido
      this.reproducirSonido();

      // 1. Mostrar inmediatamente (UX)
      const actual = this.notificacionesSubject.getValue();
      this.notificacionesSubject.next([notificacion, ...actual]);

      // 2. Sincronizar con backend (consistencia)
      setTimeout(() => {
        this.cargarNotificaciones();
      }, 500); // pequeño delay para asegurar persistencia en backend
    });

    //  Título
    this.noLeidas$.subscribe(count => {
      this.actualizarTitulo(count);
    });
  }

  cargarNotificaciones(): void {
    this.logger.info('🔄 Cargando notificaciones desde backend');

    this.http.get<any>(API.notificaciones.listar()).subscribe({
      next: (res) => {
        const data: Notificacion[] = res.data ?? res;

        this.logger.debug('📥 Respuesta backend', data);

        const actual = this.notificacionesSubject.getValue();
        this.logger.debug('📦 Estado actual antes de merge', actual);

        const mapa = new Map(actual.map(n => [n.idNotificacion, n]));
        data.forEach(n => {
          const existente = mapa.get(n.idNotificacion);

          if (existente) {
            this.logger.debug('🔁 Merge notif', {
              id: n.idNotificacion,
              backend: n.leida,
              local: existente.leida
            });
          }

          mapa.set(n.idNotificacion, {
            ...n,
            leida: existente?.leida ?? n.leida
          });
        });

        const final = Array.from(mapa.values());
        this.logger.debug('📤 Estado final después de merge', final);
        this.notificacionesSubject.next(final);
      },
      error: (err) => this.logger.error('❌ Error al cargar notificaciones', err)
    });
  }

  /** Marcar una como leída y navegar a la ruta */
  marcarLeida(notif: Notificacion): void {

    this.logger.info('📌 CLICK notificación', {
      id: notif.idNotificacion,
      leidaAntes: notif.leida
    });

    const actual = this.notificacionesSubject.getValue();

    this.notificacionesSubject.next(
      actual.map(n =>
        n.idNotificacion === notif.idNotificacion
          ? { ...n, leida: true }
          : n
      )
    );

    this.logger.debug('🟡 Estado local actualizado (optimista)',
      this.notificacionesSubject.getValue()
    );

    this.http.patch<void>(
      `${API.notificaciones.marcarLeida(notif.idNotificacion)}`, {}
    ).subscribe({
      next: () => {
        this.logger.info('✅ Backend confirmó lectura', notif.idNotificacion);
      },
      error: (err) => {
        this.logger.error('❌ Error al marcar leída', err);
        this.cargarNotificaciones();
      }
    });

    if (notif.ruta) {
      this.router.navigate([notif.ruta]);
    }
  }

  /** Marcar todas como leídas */
  marcarTodasLeidas(): void {

    const actual = this.notificacionesSubject.getValue();

    // 1. UI inmediata
    this.notificacionesSubject.next(
      actual.map(n => ({ ...n, leida: true }))
    );

    // 2. Backend
    this.http.patch<void>(API.notificaciones.marcarTodasLeidas(), {}).subscribe({
      error: (err) => {
        this.logger.error('❌ Error al marcar todas leídas', err);
        //  sincronizar
        this.cargarNotificaciones();
      }
    });
  }

  private lastCount = -1;

  private actualizarTitulo(count: number) {

    // evitar renders innecesarios
    if (count === this.lastCount) return;
    this.lastCount = count;
    const base = 'Viña Cascas';
    const titulo = count > 0
      ? `(${count}) ${base}`
      : base;
    this.titleService.setTitle(titulo);
  }


  private reproducirSonido(): void {

    // 🔕 No sonar si el usuario ya está viendo la app
    if (document.visibilityState === 'visible') return;

    this.audio.currentTime = 0;
    this.audio.play().catch(() => {
      this.logger.warn('🔇 Audio bloqueado');
    });
  }

  reset(): void {
    this.notificacionesSubject.next([]);
    this.lastCount = -1;
  }
}