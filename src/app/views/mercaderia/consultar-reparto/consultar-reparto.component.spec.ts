import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultarRepartoComponent } from './consultar-reparto.component';

describe('ConsultarRepartoComponent', () => {
  let component: ConsultarRepartoComponent;
  let fixture: ComponentFixture<ConsultarRepartoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultarRepartoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultarRepartoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
