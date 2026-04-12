import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificacionDropdownComponent } from './notificacion-dropdown.component';

describe('NotificacionDropdownComponent', () => {
  let component: NotificacionDropdownComponent;
  let fixture: ComponentFixture<NotificacionDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificacionDropdownComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificacionDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
