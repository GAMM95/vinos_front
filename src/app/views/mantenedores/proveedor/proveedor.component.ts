import { Component, ViewChild } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  FormsModule,
  Validators,
} from '@angular/forms';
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
import { Proveedor } from '../../../models/proveedor';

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

  formProveedor: FormGroup = new FormGroup({});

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
      },
      error: () => {
        this.proveedores = [];
        this.loading = false;
        alert('Error al cargar proveedores.');
      },
    });
  }

  filtrarProveedores(termino: string) {
    this.loading = true;
    this.proveedorService.filtrarProveedor(termino).subscribe({
      next: (data: Proveedor[]) => {
        this.proveedores = data.map((p) => ({
          ...p,
          estado: p.estado?.toUpperCase() === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO',
        }));
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
      },
    });
  }

  onToggleEstado(prov: Proveedor) {
    if (prov.idProveedor == null) return;

    this.loadingSwitch = prov.idProveedor;

    // Determina el nuevo estado
    const nuevoEstado: 'ACTIVO' | 'INACTIVO' =
      prov.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';

    this.proveedorService
      .cambiarEstado(prov.idProveedor, nuevoEstado === 'ACTIVO')
      .subscribe({
        next: (res) => {
          alert(res.message);
          if (res.success) {
            prov.estado = nuevoEstado;
          }
          this.loadingSwitch = null;
        },
        error: () => {
          this.loadingSwitch = null;
          alert('Error al cambiar estado.');
        },
      });
  }

  abrirFormulario(prov?: Proveedor) {
    if (prov) {
      this.modo = 'editar';
      this.proveedorSeleccionado = prov;
      this.formProveedor.patchValue({
        razonSocial: prov.razonSocial,
        ruc: prov.ruc,
        contacto: prov.contacto,
        ubicacion: prov.ubicacion,
      });
    } else {
      this.modo = 'crear';
      this.proveedorSeleccionado = null;
      this.formProveedor.reset();
    }

    this.modalVisible = true;
  }

  guardar() {
    if (this.formProveedor.invalid) return;

    const data: Proveedor = this.formProveedor.getRawValue();

    if (this.modo === 'crear') {
      this.proveedorService.registrarProveedor(data).subscribe({
        next: (res) => {
          alert(res.message);
          if (res.success) {
            this.modalVisible = false;
            this.cargarProveedores();
          }
        },
      });
    } else {
      this.proveedorService
        .actualizarProveedor(this.proveedorSeleccionado!.idProveedor!, data)
        .subscribe({
          next: (res) => {
            alert(res.message);
            if (res.success) {
              this.modalVisible = false;
              this.cargarProveedores();
            }
          },
        });
    }
  }
}
