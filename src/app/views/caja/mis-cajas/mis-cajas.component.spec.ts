import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisCajasComponent } from './mis-cajas.component';

describe('MisMovimientosComponent', () => {
  let component: MisCajasComponent;
  let fixture: ComponentFixture<MisCajasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisCajasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MisCajasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
