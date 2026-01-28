import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultarCompraComponent } from './consultar-compra.component';

describe('ConsultarCompraComponent', () => {
  let component: ConsultarCompraComponent;
  let fixture: ComponentFixture<ConsultarCompraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultarCompraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultarCompraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
