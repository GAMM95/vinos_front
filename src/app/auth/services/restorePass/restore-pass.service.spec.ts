import { TestBed } from '@angular/core/testing';

import { RestorePassService } from './restore-pass.service';

describe('RestorePassService', () => {
  let service: RestorePassService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RestorePassService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
