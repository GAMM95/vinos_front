import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormAsignarPrecioComponent } from './form-asignar-precio.component';

describe('FormAsignarPrecioComponent', () => {
  let component: FormAsignarPrecioComponent;
  let fixture: ComponentFixture<FormAsignarPrecioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormAsignarPrecioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormAsignarPrecioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
