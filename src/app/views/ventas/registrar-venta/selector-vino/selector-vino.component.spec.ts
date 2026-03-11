import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectorVinoComponent } from './selector-vino.component';

describe('SelectorVinoComponent', () => {
  let component: SelectorVinoComponent;
  let fixture: ComponentFixture<SelectorVinoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectorVinoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelectorVinoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
