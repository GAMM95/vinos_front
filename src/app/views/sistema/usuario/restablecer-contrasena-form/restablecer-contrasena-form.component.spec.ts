import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RestablecerContrasenaFormComponent } from './restablecer-contrasena-form.component';

describe('RestablecerContrasenaFormComponent', () => {
  let component: RestablecerContrasenaFormComponent;
  let fixture: ComponentFixture<RestablecerContrasenaFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RestablecerContrasenaFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RestablecerContrasenaFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
