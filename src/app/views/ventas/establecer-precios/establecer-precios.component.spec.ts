import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstablecerPreciosComponent } from './establecer-precios.component';

describe('EstablecerPreciosComponent', () => {
  let component: EstablecerPreciosComponent;
  let fixture: ComponentFixture<EstablecerPreciosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstablecerPreciosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EstablecerPreciosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
