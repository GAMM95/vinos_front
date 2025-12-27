import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataStatePanelComponent } from './data-state-panel.component';

describe('DataStatePanelComponent', () => {
  let component: DataStatePanelComponent;
  let fixture: ComponentFixture<DataStatePanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataStatePanelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DataStatePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
