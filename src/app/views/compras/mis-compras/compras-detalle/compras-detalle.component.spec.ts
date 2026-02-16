import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComprasDetalleComponent } from './compras-detalle.component';

describe('ComprasDetalleComponent', () => {
  let component: ComprasDetalleComponent;
  let fixture: ComponentFixture<ComprasDetalleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComprasDetalleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComprasDetalleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
