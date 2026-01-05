import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EyeToggleComponent } from './eye-toggle.component';

describe('EyeToggleComponent', () => {
  let component: EyeToggleComponent;
  let fixture: ComponentFixture<EyeToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EyeToggleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EyeToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
