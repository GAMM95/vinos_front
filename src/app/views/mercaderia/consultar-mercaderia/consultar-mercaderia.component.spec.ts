import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultarMercaderiaComponent } from './consultar-mercaderia.component';

describe('ConsultarMercaderiaComponent', () => {
  let component: ConsultarMercaderiaComponent;
  let fixture: ComponentFixture<ConsultarMercaderiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultarMercaderiaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultarMercaderiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
