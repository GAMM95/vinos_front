import { Component } from '@angular/core';
import { FooterComponent } from '@coreui/angular';

@Component({
  selector: 'app-default-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class DefaultFooterComponent extends FooterComponent {

  // Propiedades
  currentYear = new Date().getFullYear();
  version = '1.0.0';

  constructor() {
    super();
  }
}
