import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormDistribucionComponent } from './form-distribucion.component';

describe('FormDistribucionComponent', () => {
  let component: FormDistribucionComponent;
  let fixture: ComponentFixture<FormDistribucionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormDistribucionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormDistribucionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
