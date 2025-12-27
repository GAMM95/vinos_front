import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VinoFormComponent } from './vino-form.component';

describe('VinoFormComponent', () => {
  let component: VinoFormComponent;
  let fixture: ComponentFixture<VinoFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VinoFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VinoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
