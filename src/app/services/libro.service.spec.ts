import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { LibroService } from './libro.service';
import { Libro } from '../models/libro.model';

describe('LibroService', () => {
  const url = 'http://localhost:8080/libros';
  const libro: Libro = {
    id: 1,
    titulo: 'Rayuela',
    autor: 'Julio Cortázar',
    anioPublicacion: 1963,
    genero: 'Novela',
  };

  let service: LibroService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LibroService);
    http = TestBed.inject(HttpTestingController);
  });

  // Falla si quedó alguna petición sin responder o una que no esperábamos
  afterEach(() => http.verify());

  it('obtenerTodos() hace GET y devuelve la lista', () => {
    let respuesta: Libro[] = [];
    service.obtenerTodos().subscribe((datos) => (respuesta = datos));

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([libro]);

    expect(respuesta).toEqual([libro]);
  });

  it('obtenerPorId() hace GET con el id', () => {
    let respuesta: Libro | undefined;
    service.obtenerPorId(1).subscribe((datos) => (respuesta = datos));

    const peticion = http.expectOne(`${url}/1`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush(libro);

    expect(respuesta).toEqual(libro);
  });

  it('crear() hace POST y envía el libro', () => {
    service.crear(libro).subscribe();

    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(libro);
    peticion.flush(libro);
  });

  it('actualizar() hace PUT con el id y el libro', () => {
    service.actualizar(1, libro).subscribe();

    const peticion = http.expectOne(`${url}/1`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(libro);
    peticion.flush(libro);
  });

  it('eliminar() hace DELETE con el id', () => {
    service.eliminar(1).subscribe();

    const peticion = http.expectOne(`${url}/1`);
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush(null);
  });
});
