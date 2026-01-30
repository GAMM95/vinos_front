import {
  Component,
  Input,
  Output,
  EventEmitter,
  Type,
  ViewChild,
  ViewContainerRef,
  ComponentRef,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import {
  ModalComponent,
  ModalBodyComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ButtonDirective
} from '@coreui/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-generic-modal',
  standalone: true,
  imports: [
    CommonModule,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ButtonDirective,
  ],
  templateUrl: './modal.component.html',
})
export class GenericModalComponent implements OnChanges {
  @Input() visible = false;
  @Input() title = '';
  @Input() contentComponent!: Type<any>; // Componente dinámico a renderizar
  @Input() componentInputs: { [key: string]: any } = {}; // Inputs dinámicos para el componente hijo

  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  @ViewChild('dynamicContainer', { read: ViewContainerRef, static: true })
  container!: ViewContainerRef;

  private componentRef!: ComponentRef<any>;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['contentComponent'] && this.contentComponent) {
      this.loadComponent();
    }
  }

  private loadComponent() {
    this.container.clear();
    this.componentRef = this.container.createComponent(this.contentComponent);

    // Asignar inputs dinámicos
    Object.entries(this.componentInputs).forEach(([key, value]) => {
      this.componentRef.instance[key] = value;
    });

    // Subscribir a los outputs si existen
    if (this.componentRef.instance.close) {
      this.componentRef.instance.close.subscribe(() => this.close.emit());
    }
    if (this.componentRef.instance.refresh) {
      this.componentRef.instance.refresh.subscribe(() => this.refresh.emit());
    }
  }

  cerrar() {
    this.close.emit();
  }

  guardar() {
    if (this.componentRef && this.componentRef.instance.guardar) {
      this.componentRef.instance.guardar();
    }
  }
}
