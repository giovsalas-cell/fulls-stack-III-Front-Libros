import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { LibroListaComponent } from './libro-lista.component';

describe('LibroListaComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibroListaComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LibroListaComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
