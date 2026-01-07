import { Component, ViewChild } from '@angular/core';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule } from '@angular/common';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Presentacion, EstadoPresentacion } from '../../../models/presentacion';
import { PresentacionService } from '../../../services/mantenedores/presentacion/presentacion.service';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import {
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  ModalBodyComponent,
  ModalComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ModalToggleDirective,
  ButtonDirective,
  TooltipDirective,
  TableModule,
  BadgeModule,
  ModalModule,
} from '@coreui/angular';
import { PresentacionFormComponent } from './presentacion-form/presentacion-form.component';
import { PresentacionView } from '../../../models/views/presentacionView';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';


@Component({
  selector: 'app-presentacion',
  standalone: true,
  imports: [
    IconDirective,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,

    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,

    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ModalToggleDirective,

    ButtonDirective,
    TooltipDirective,

    DataStatePanelComponent,
    PresentacionFormComponent,
    TableModule,
    BadgeModule,
    ModalModule,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
  ],
  templateUrl: './presentacion.component.html',
  styleUrls: ['./presentacion.component.scss'],
})
export class PresentacionComponent {
  presentaciones: PresentacionView[] = [];
  loading = true;
  loadingSwitch: number | null = null;
  errorMessage: string | null = null;

  searchControl: FormControl = new FormControl('');
  modo: 'crear' | 'editar' = 'crear';
  presentacionSeleccionada: Presentacion | null = null;
  modalVisible = false;

  @ViewChild('modalPresentacion') modalPresentacion!: ModalComponent;

  constructor(private presentacionService: PresentacionService) {}

  ngOnInit(): void {
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.cargarPresentaciones();
  }

  /** Comportamiento de la búsqueda */
  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((nombre: string) => {
        if (!nombre) {
          this.cargarPresentaciones();
        } else {
          this.filtrarPresentaciones(nombre);
        }
      });
  }

  /** Listar presentaciones */
  cargarPresentaciones() {
    this.loading = true;
    this.presentacionService.listarPresentaciones().subscribe({
      next: (data: PresentacionView[]) => {
        this.presentaciones = this.normalizarEstado(data);
        this.loading = false;
        console.log(`✅ Se cargaron ${data.length} presentaciones`);
      },
      error: (err) => {
        this.presentaciones = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de las presentaciones de vinos en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        console.error('❌ Error al cargar presentaciones', err);
        alert('Error al cargar presentaciones.');
      },
    });
  }

  /** Filtrar presentaciones */
  private filtrarPresentaciones(termino: string) {
    this.loading = true;
    console.info(`🔎 Filtrando presentaciones por: "${termino}"`);

    // Filtrado desde el backend:
    this.presentacionService.filtrarPresentaciones(termino).subscribe({
      next: (data: PresentacionView[]) => {
        this.presentaciones = this.normalizarEstado(data);
        this.loading = false;
        console.log(`✅ Resultados encontrados: ${this.presentaciones.length}`);
      },
      error: (err) => {
        this.presentaciones = [];
        this.loading = false;
        console.error('❌ Error al filtrar presentaciones', err);
      },
    });
  }

  /** Normalizar estado de presentaciones */
  private normalizarEstado(data: PresentacionView[]): PresentacionView[] {
    return data.map((p) => ({
      ...p,
      estado:
        p.estado?.toUpperCase() === 'DISPONIBLE'
          ? 'DISPONIBLE'
          : 'DESCONTINUADO',
    }));
  }

  /** Cambiar estado de presentación */
  onToggleEstado(p: PresentacionView) {
    if (!p.idPresentacion) return;

    if (p.estado !== 'DISPONIBLE' && p.estado !== 'DESCONTINUADO') {
      alert(`No se puede cambiar el estado "${p.estado}" desde aquí.`);
      return;
    }

    this.loadingSwitch = p.idPresentacion;
    const nuevoEstado: EstadoPresentacion =
      p.estado === 'DISPONIBLE' ? 'DESCONTINUADO' : 'DISPONIBLE';
    console.info(
      `🔄 Cambiando estado de presentación (ID: ${p.idPresentacion}) → ${nuevoEstado}`
    );

    this.presentacionService
      .cambiarEstado(p.idPresentacion, nuevoEstado === 'DISPONIBLE')
      .subscribe({
        next: (res) => {
          alert(res.message);
          if (res.success) p.estado = nuevoEstado;
          this.loadingSwitch = null;
        },
        error: (err) => {
          this.loadingSwitch = null;
          console.error(
            `❌ Error al cambiar estado (ID: ${p.idPresentacion})`,
            err
          );
          alert('Error al cambiar el estado.');
        },
      });
  }

  /** Abrir formulario de presentación */
  mostrarFormularioPresentacion(p?: PresentacionView) {
    console.log('Abriendo formulario de presentación...');
    this.presentacionSeleccionada = p
      ? {
          idPresentacion: p.idPresentacion,
          descripcion: p.descripcion,
          volumen: p.volumen,
          unidadVolumen: {
            idUnidadVolumen: p.idUnidadVolumen,
            unidad: p.unidad,
          },
          estado: p.estado,
        }
      : null;

    this.modo = p ? 'editar' : 'crear';
    this.modalVisible = true;
  }

  /** Cerrar formulario de presentación */
  cerrarFormularioPresentacion() {
    console.log('Cerrando formulario de presentación...');
    this.modalVisible = false;
    this.presentacionSeleccionada = null;
  }
}
