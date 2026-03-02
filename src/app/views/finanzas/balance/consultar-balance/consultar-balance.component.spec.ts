import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultarBalanceComponent } from './consultar-balance.component';

describe('ConsultarBalanceComponent', () => {
  let component: ConsultarBalanceComponent;
  let fixture: ComponentFixture<ConsultarBalanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultarBalanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultarBalanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
