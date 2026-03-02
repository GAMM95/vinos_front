import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultarCajasComponent } from './consultar-cajas.component';

describe('ConsultarCajasComponent', () => {
  let component: ConsultarCajasComponent;
  let fixture: ComponentFixture<ConsultarCajasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultarCajasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultarCajasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
