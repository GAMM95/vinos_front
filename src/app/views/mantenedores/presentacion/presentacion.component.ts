import { Component, ViewChild } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { InfoPanelComponent } from './../../../shared/components/info-panel/info-panel.component';
import { Presentacion, EstadoPresentacion } from '../../../models/presentacion';
import { PresentacionService } from '../../../services/mantenedores/presentacion/presentacion.service';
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

@Component({
  selector: 'app-presentacion',
  standalone: true,
  imports: [
    CommonModule,
    NgOptimizedImage,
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

    InfoPanelComponent,
    PresentacionFormComponent,
    TableModule,
    BadgeModule,
    ModalModule,
  ],
  templateUrl: './presentacion.component.html',
  styleUrls: ['./presentacion.component.scss'],
})
export class PresentacionComponent {
  presentaciones: PresentacionView[] = [];
  loading = true;
  loadingSwitch: number | null = null;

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
        console.error('❌ Error al cargar presentaciones', err);
        alert('Error al cargar presentaciones.');
      },
    });
  }

  filtrarPresentaciones(termino: string) {
    this.loading = true;
    console.info(`🔎 Filtrando presentaciones por: "${termino}"`);

    // Filtrado desde el backend para eficiencia:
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

  private normalizarEstado(data: PresentacionView[]): PresentacionView[] {
    return data.map((p) => ({
      ...p,
      estado:
        p.estado?.toUpperCase() === 'DISPONIBLE'
          ? 'DISPONIBLE'
          : 'DESCONTINUADO',
    }));
  }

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

  abrirFormulario(p?: PresentacionView) {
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
}
