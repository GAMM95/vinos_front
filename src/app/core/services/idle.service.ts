import { Injectable, NgZone } from '@angular/core';
import { NotificationService } from './notification/notification.service';

@Injectable({
  providedIn: 'root',
})
export class IdleService {
  private logoutTimeout: any;
  private warningTimeout: any;
  private listenersInicializados = false;

  private tiempoInactivo = 30 * 60 * 1000; // 30m
  private tiempoWarning = 28 * 60 * 1000; // 28m

  private onLogout!: () => void;

  constructor(
    private ngZone: NgZone,
    private notify: NotificationService,
  ) {}

  /** Inicia el control de inactividad */
  start(onLogout: () => void): void {
    if (this.listenersInicializados) return;

    this.onLogout = onLogout;
    this.listenersInicializados = true;
    this.resetTimer();

    const eventos = ['mousemove', 'keypress', 'click', 'scroll'];
    eventos.forEach((evento) =>
      window.addEventListener(evento, this.resetTimer),
    );
  }

  /** Detiene completamente el control */
  stop(): void {
    clearTimeout(this.logoutTimeout);
    clearTimeout(this.warningTimeout);

    const eventos = ['mousemove', 'keypress', 'click', 'scroll'];
    eventos.forEach((evento) =>
      window.removeEventListener(evento, this.resetTimer),
    );

    this.listenersInicializados = false;
  }

  /** Reinicia timers */
  private resetTimer = (): void => {
    clearTimeout(this.logoutTimeout);
    clearTimeout(this.warningTimeout);

    this.ngZone.runOutsideAngular(() => {
      this.warningTimeout = setTimeout(() => {
        this.ngZone.run(() => this.mostrarWarning());
      }, this.tiempoWarning);

      this.logoutTimeout = setTimeout(() => {
        this.ngZone.run(() => this.onLogout());
      }, this.tiempoInactivo);
    });
  };

  /** Aviso previo */
  private mostrarWarning(): void {
    this.notify.warning('Tu sesión está por expirar por inactividad');
  }
}
