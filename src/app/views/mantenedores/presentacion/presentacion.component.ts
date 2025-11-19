import { Component, OnInit } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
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

} from '@coreui/angular';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { InfoPanelComponent } from './../../../shared/components/info-panel/info-panel.component';
import { Presentacion } from '../../../models/presentacion';
import { PresentacionService } from '../../../services/mantenedores/presentacion/presentacion.service';

@Component({
  selector: 'app-presentacion',
  standalone: true,
  imports: [

    CommonModule,
    NgOptimizedImage,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ReactiveFormsModule,
    FormsModule,
    // ModalBodyComponent,
    // ModalComponent,
    // ModalFooterComponent,
    // ModalHeaderComponent,
    // ModalTitleDirective,
    ModalToggleDirective,
    TooltipDirective,
    InfoPanelComponent,
  ],
  templateUrl: './presentacion.component.html',
  styleUrls: ['./presentacion.component.scss'],
})
export class PresentacionComponent implements OnInit {
  presentaciones: Presentacion[] = [];
  loading = true;
  loadingSwitch: number | null = null;

  searchControl: FormControl = new FormControl('');

  constructor(private presentacionService: PresentacionService) {}

  ngOnInit(): void {
    // this.setupSearch();
  }

  // private setupSearch() {
  //   this.searchControl.valueChanges
  //     .pipe(debounceTime(300), distinctUntilChanged())
  //     .subscribe((termino: string) => {
  //       if (!termino) {
  //         this.cargarPresentaciones();
  //       } else {
  //         this.filtrarPresentaciones(termino);
  //       }
  //     });
  // }

  ngAfterViewInit(): void {
    this.cargarPresentaciones();
  }

  cargarPresentaciones() {
    this.loading = true;
    this.presentacionService.listarPresentaciones().subscribe({
      next: (data: Presentacion[]) => {
        this.presentaciones = data.map((p) => ({
          ...p,
          estado: p.estado?.toUpperCase() === 'DISPONIBLE' ? 'DISPONIBLE' : 'DESCONTINUADO',
        }));
        this.loading = false;
        console.log(`✅ Se cargaron ${data.length} presentaciones`);
      },
      error: (err) => {
        this.presentaciones = [];
        this.loading = false;
        alert('Error al cargar presentaciones.');
        console.error('❌ Error al cargar presentaciones', err);
      },
    });
  }
}
