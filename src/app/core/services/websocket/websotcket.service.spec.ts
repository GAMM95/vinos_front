import { TestBed } from '@angular/core/testing';

import { WebsotcketService } from './websotcket.service';

describe('WebsotcketService', () => {
  let service: WebsotcketService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WebsotcketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
