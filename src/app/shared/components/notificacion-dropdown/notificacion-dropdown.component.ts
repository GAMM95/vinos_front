import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { NotificacionService } from '../../../services/notificaciones/notificacion.service';
import { Notificacion } from '../../../models/Notificacion';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { LoggerService } from '../../../core/services/logger.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notificacion-dropdown',
  standalone: true,
  imports: [CommonModule, IconDirective],
  templateUrl: './notificacion-dropdown.component.html',
  styleUrl: './notificacion-dropdown.component.scss',
})
export class NotificacionDropdownComponent {

  // Inyecciones
  private notifService = inject(NotificacionService);
  private logger = inject(LoggerService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);

  // Observables
  notificaciones$ = this.notifService.notificaciones$;
  noLeidas$ = this.notifService.noLeidas$;

  // Estado UI
  abierto = false;

  // 🔘 Abrir / cerrar dropdown
  toggleDropdown(event: MouseEvent): void {
    event.stopPropagation(); // evita cierre inmediato por document click
    this.abierto = !this.abierto;
  }
  // 🚪 Click fuera → cerrar dropdown
  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.abierto) return;

    const clickedInside = this.elementRef.nativeElement.contains(event.target);

    if (!clickedInside) {
      this.abierto = false;
    }
  }
  // Abrir notificación
  abrirNotificacion(notif: Notificacion): void {
    this.logger.debug('📍 Navegando a:', notif.ruta);
    this.logger.info('📍 Abriendo notificación:', notif);
    this.notifService.marcarLeida(notif);
    this.abierto = false;

    if (notif.ruta) {
      this.router.navigateByUrl(notif.ruta).catch(err => {
        this.logger.error("Ruta invalida", notif.ruta, err);
      })
    }
  }

  /** Marcar todas como leídas */
  marcarTodasLeidas(): void {
    this.notifService.marcarTodasLeidas();
  }

  // Helpers
  iconEmoji(tipo: string): string {
    const map: Record<string, string> = {
      'SUCCESS': '✅',
      'INFO': 'ℹ️',
      'WARNING': '⚠️',
      'ERROR': '❌'
    };
    return map[tipo] ?? '🔔';
  }

  iconClass(tipo: string): string {
    const map: Record<string, string> = {
      'SUCCESS': 'text-success',
      'INFO': 'text-info',
      'WARNING': 'text-warning',
      'ERROR': 'text-danger'
    };
    return map[tipo] ?? 'text-muted';
  }
}
