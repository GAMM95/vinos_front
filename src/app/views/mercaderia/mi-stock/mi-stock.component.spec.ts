import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiStockComponent } from './mi-stock.component';

describe('MiStockComponent', () => {
  let component: MiStockComponent;
  let fixture: ComponentFixture<MiStockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiStockComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MiStockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
