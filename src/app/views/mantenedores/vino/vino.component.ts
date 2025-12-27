import { Component, ViewChild } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Vino, EstadoVino } from '../../../models/vino';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { VinoService } from '../../../services/mantenedores/vino/vino.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';

import {
  TableDirective,
  TooltipDirective,
  BadgeComponent,
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  FormFloatingDirective,
  FormControlDirective,
  FormLabelDirective,
  ModalComponent,
  ModalBodyComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ModalModule,
  ButtonDirective,
} from '@coreui/angular';
import { VinoFormComponent } from './vino-form/vino-form.component';
import { VinoView } from '../../../models/views/vinoView';

@Component({
  selector: 'app-vino',
  standalone: true,
  imports: [
    CommonModule,
    NgOptimizedImage,
    TableDirective,
    TooltipDirective,
    BadgeComponent,

    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,

    FormFloatingDirective,
    FormControlDirective,
    FormLabelDirective,
    ReactiveFormsModule,
    FormsModule,
    DataStatePanelComponent,

    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,

    ModalModule,
    ButtonDirective,
    VinoFormComponent,
  ],
  templateUrl: './vino.component.html',
  styleUrl: './vino.component.scss',
})
export class VinoComponent {
  vinos: VinoView[] = [];
  loading = true;
  errorMessage: string | null = null;

  searchControl: FormControl = new FormControl('');
  modo: 'crear' | 'editar' = 'crear';
  vinoSeleccionado: Vino | null = null;
  modalVisible = false;

  @ViewChild('modalVino') modalVino!: ModalComponent;

  constructor(private vinoService: VinoService) {}

  /** Inicializar componente */
  ngOnInit(): void {
    this.setupSearch();
  }

  /** Cargar vinos después de inicializar vista */
  ngAfterViewInit(): void {
    this.cargarVinos();
  }

  /** Comportamiento de la búsqueda */
  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((termino: string) => {
        if (!termino) {
          this.cargarVinos();
        } else {
          this.filtrarVinos(termino);
        }
      });
  }

  /** Listar vinos */
  cargarVinos(): void {
    this.loading = true;
    this.errorMessage = null;
    this.vinoService.listarVinos().subscribe({
      next: (data: VinoView[]) => {
        this.vinos = this.normalizarEstadoVinos(data);
        this.loading = false;
        console.log(`✅ Se cargaron ${data.length} vinos`);
      },
      error: (err) => {
        this.vinos = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de los vinos registrados en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        alert('Error al cargar vinos.');
        console.error('❌ Error al cargar vinos', err);
      },
    });
  }

  /** Filtrar vinos por nombre*/
  filtrarVinos(nombre: string) {
    this.loading = true;
    console.info(`🔎 Filtrando vinos por: "${nombre}"`);

    // Filtrado desde el backend para eficiencia:
    this.vinoService.buscarVinoPorNombre(nombre).subscribe({
      next: (data: VinoView[]) => {
        this.vinos = this.normalizarEstadoVinos(data);
        this.loading = false;
        console.log(`✅ Resultados encontrados: ${this.vinos.length}`);
      },
      error: (err) => {
        this.vinos = [];
        this.loading = false;
        console.error('❌ Error al filtrar vinos', err);
      },
    });
  }

  /** Normalizar estado de vinos */
  private normalizarEstadoVinos(data: VinoView[]): VinoView[] {
    return data.map((v) => ({
      ...v,
      estado:
        v.estadoVino?.toUpperCase() === 'DISPONIBLE' ? 'DISPONIBLE' : 'INACTIVO',
    }));
  }

  /** Abrir formulario de vino */
  abrirFormulario(v?: VinoView) {
    this.vinoSeleccionado = v
      ? {
          idVino: v.idVino,
          nombre: v.nombreVino,
          descripcion: v.descripcionVino,
          categoria: {
            idCategoria: v.idCategoria,
            nombreCategoria: v.nombreCategoria,
          },
          estado: v.estadoVino,
        }
      : null;
    this.modo = v ? 'editar' : 'crear';
    this.modalVisible = true;
  }
}
