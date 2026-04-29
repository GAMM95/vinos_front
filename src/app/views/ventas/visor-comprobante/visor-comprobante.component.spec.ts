import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisorComprobanteComponent } from './visor-comprobante.component';

describe('VisorComprobanteComponent', () => {
  let component: VisorComprobanteComponent;
  let fixture: ComponentFixture<VisorComprobanteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VisorComprobanteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VisorComprobanteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
