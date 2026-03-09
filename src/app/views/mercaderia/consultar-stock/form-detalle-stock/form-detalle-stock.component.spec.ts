import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormDetalleStockComponent } from './form-detalle-stock.component';

describe('FormDetalleStockComponent', () => {
  let component: FormDetalleStockComponent;
  let fixture: ComponentFixture<FormDetalleStockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormDetalleStockComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormDetalleStockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
