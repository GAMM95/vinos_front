import { Component, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { ProveedorService } from '../../../services/mantenedores/proveedor/proveedor.service';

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

import { CommonModule, NgOptimizedImage } from '@angular/common';
import { InfoPanelComponent } from '../../../shared/components/info-panel/info-panel.component';
import { ProveedorFormComponent } from './proveedor-form/proveedor-form.component';
import { Proveedor, EstadoProveedor } from '../../../models/proveedor';

@Component({
  selector: 'app-proveedor',
  standalone: true,
  templateUrl: './proveedor.component.html',
  styleUrls: ['./proveedor.component.scss'],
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
    ProveedorFormComponent,
  ],
})
export class ProveedorComponent {
  proveedores: Proveedor[] = [];
  loading = true;
  loadingSwitch: number | null = null;

  searchControl: FormControl = new FormControl('');
  modo: 'crear' | 'editar' = 'crear';
  proveedorSeleccionado: Proveedor | null = null;
  modalVisible = false;

  @ViewChild('modalProveedor') modalProveedor!: ModalComponent;

  constructor(private proveedorService: ProveedorService) {}

  ngOnInit(): void {
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.cargarProveedores();
  }

  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((termino: string) => {
        if (!termino) {
          this.cargarProveedores();
        } else {
          this.filtrarProveedores(termino);
        }
      });
  }

  cargarProveedores(): void {
    this.loading = true;
    this.proveedorService.listarProveedores().subscribe({
      next: (data: Proveedor[]) => {
        this.proveedores = data.map((p) => ({
          ...p,
          estado: p.estado?.toUpperCase() === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO',
        }));
        this.loading = false;
        console.log(`✅ Se cargaron ${data.length} proveedores`);
      },
      error: (err) => {
        this.proveedores = [];
        this.loading = false;
        alert('Error al cargar proveedores.');
        console.error('❌ Error al cargar proveedores', err);
      },
    });
  }

  filtrarProveedores(termino: string) {
    this.loading = true;
    console.info(`🔎 Filtrando proveedores por: "${termino}"`);
    this.proveedorService.filtrarProveedor(termino).subscribe({
      next: (data: Proveedor[]) => {
        this.proveedores = data.map((p) => ({
          ...p,
          estado: p.estado?.toUpperCase() === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO',
        }));
        this.loading = false;
        console.log(`✅ Resultados encontrados: ${this.proveedores.length}`);
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Error al filtrar categorías', err);
      },
    });
  }

  onToggleEstado(prov: Proveedor) {
    if (!prov.idProveedor) return;

    if (prov.estado !== 'ACTIVO' && prov.estado !== 'INACTIVO') {
      alert(`No se puede cambiar el estado "${prov.estado}" desde aquí.`);
      return;
    }

    this.loadingSwitch = prov.idProveedor;

    const nuevoEstado: EstadoProveedor =
      prov.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';

    console.info(
      `🔄 Cambiando estado de categoría (ID: ${prov.idProveedor}) → ${nuevoEstado}`
    );
    this.proveedorService
      .cambiarEstado(prov.idProveedor, nuevoEstado === 'ACTIVO')
      .subscribe({
        next: (res) => {
          console.log(`🔄 [Estado] ${res.message}`);
          alert(res.message);
          if (res.success) prov.estado = nuevoEstado;
          this.loadingSwitch = null;
        },
        error: (err) => {
          this.loadingSwitch = null;
          console.error(
            `❌ Error al cambiar estado (ID: ${prov.idProveedor})`,
            err
          );
          alert('Error al cambiar estado.');
        },
      });
  }

  abrirFormulario(prov?: Proveedor) {
    console.log('Abriendo formulario de proveedor...');
    this.proveedorSeleccionado = prov || null;
    this.modo = prov ? 'editar' : 'crear';
    this.modalVisible = true;
  }
}
