import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PresentacionFormComponent } from './presentacion-form.component';

describe('PresentacionFormComponent', () => {
  let component: PresentacionFormComponent;
  let fixture: ComponentFixture<PresentacionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PresentacionFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PresentacionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
