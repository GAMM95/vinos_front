import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisMovimientosComponent } from './mis-movimientos.component';

describe('MisMovimientosComponent', () => {
  let component: MisMovimientosComponent;
  let fixture: ComponentFixture<MisMovimientosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisMovimientosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MisMovimientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
