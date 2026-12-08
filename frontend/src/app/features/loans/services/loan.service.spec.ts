import { provideHttpClient } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { API_MODE } from '../../../core/services/api-config';
import { HttpLoanService } from './http-loan.service';
import { InMemoryLoanService } from './in-memory-loan.service';
import { LoanService } from './loan.service';

describe('LoanService token', () => {
  function serviceFor(mode: 'http' | 'memory'): LoanService {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), { provide: API_MODE, useValue: mode }],
    });
    return TestBed.inject(LoanService);
  }

  it('gives the Http service in http mode', () => {
    expect(serviceFor('http')).toBeInstanceOf(HttpLoanService);
  });

  it('gives the InMemory service in memory mode', () => {
    expect(serviceFor('memory')).toBeInstanceOf(InMemoryLoanService);
  });
});