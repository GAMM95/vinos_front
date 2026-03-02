import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DistribuirMercaderiaComponent } from './distribuir-mercaderia.component';

describe('DistribuirMercaderiaComponent', () => {
  let component: DistribuirMercaderiaComponent;
  let fixture: ComponentFixture<DistribuirMercaderiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistribuirMercaderiaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DistribuirMercaderiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
