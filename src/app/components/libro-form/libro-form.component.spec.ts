import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { LibroFormComponent } from './libro-form.component';

describe('LibroFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibroFormComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LibroFormComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
