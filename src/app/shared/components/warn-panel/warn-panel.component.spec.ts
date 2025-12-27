import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarnPanelComponent } from './warn-panel.component';

describe('WarnPanelComponent', () => {
  let component: WarnPanelComponent;
  let fixture: ComponentFixture<WarnPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WarnPanelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WarnPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
