import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { LibroFormComponent } from './libro-form.component';
import { LibroService } from '../../services/libro.service';
import { Libro } from '../../models/libro.model';

describe('LibroFormComponent', () => {
  const libro: Libro = {
    id: 1,
    titulo: 'Rayuela',
    autor: 'Julio Cortázar',
    anioPublicacion: 1963,
    genero: 'Novela',
  };

  let servicio: jasmine.SpyObj<LibroService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    servicio = jasmine.createSpyObj<LibroService>('LibroService', [
      'obtenerPorId',
      'crear',
      'actualizar',
    ]);
    servicio.obtenerPorId.and.returnValue(of({ ...libro }));
    servicio.crear.and.returnValue(of(libro));
    servicio.actualizar.and.returnValue(of(libro));
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  });

  // Sin id = pantalla "Agregar"; con id = pantalla "Editar"
  async function crear(id?: string) {
    const ruta = { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } };

    await TestBed.configureTestingModule({
      imports: [LibroFormComponent],
      providers: [
        { provide: LibroService, useValue: servicio },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: ruta },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(LibroFormComponent);
    await fixture.whenStable();
    return {
      fixture,
      component: fixture.componentInstance,
      pantalla: fixture.nativeElement as HTMLElement,
    };
  }

  function escribir(pantalla: HTMLElement, selector: string, valor: string) {
    const campo = pantalla.querySelector<HTMLInputElement>(selector)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  it('sin id muestra "Agregar libro" y no busca nada', async () => {
    const { component, pantalla } = await crear();

    expect(component.idEdicion).toBeNull();
    expect(pantalla.querySelector('h2')?.textContent).toContain('Agregar libro');
    expect(servicio.obtenerPorId).not.toHaveBeenCalled();
  });

  it('con id carga el libro y muestra "Editar libro"', async () => {
    const { component, pantalla } = await crear('1');

    expect(servicio.obtenerPorId).toHaveBeenCalledWith(1);
    expect(component.libro).toEqual(libro);
    expect(pantalla.querySelector('h2')?.textContent).toContain('Editar libro');
  });

  it('lo escrito en el formulario llega al libro', async () => {
    const { component, pantalla } = await crear();

    escribir(pantalla, '#titulo', 'Ficciones');
    escribir(pantalla, '#autor', 'Borges');
    escribir(pantalla, '#anio', '1944');
    escribir(pantalla, '#genero', 'Cuento');

    expect(component.libro).toEqual({
      titulo: 'Ficciones',
      autor: 'Borges',
      anioPublicacion: 1944,
      genero: 'Cuento',
    });
  });

  it('al enviar el formulario nuevo crea el libro y vuelve al inicio', async () => {
    const { component, pantalla } = await crear();

    pantalla.querySelector('form')!.dispatchEvent(new Event('submit'));

    expect(servicio.crear).toHaveBeenCalledWith(component.libro);
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('en edición actualiza el libro y vuelve al inicio', async () => {
    const { component } = await crear('1');

    component.guardar();

    expect(servicio.actualizar).toHaveBeenCalledWith(1, libro);
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('al presionar Cancelar vuelve al inicio', async () => {
    const { pantalla } = await crear();

    pantalla.querySelector<HTMLButtonElement>('.btn-cancelar')!.click();

    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('registra el error si no puede cargar el libro', async () => {
    const consola = spyOn(console, 'error');
    servicio.obtenerPorId.and.returnValue(throwError(() => new Error('sin back')));

    await crear('1');

    expect(consola).toHaveBeenCalledWith('Error al cargar el libro', jasmine.any(Error));
  });

  it('registra el error si falla la creación', async () => {
    const consola = spyOn(console, 'error');
    servicio.crear.and.returnValue(throwError(() => new Error('sin back')));
    const { component } = await crear();

    component.guardar();

    expect(consola).toHaveBeenCalledWith('Error al crear', jasmine.any(Error));
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('registra el error si falla la actualización', async () => {
    const consola = spyOn(console, 'error');
    servicio.actualizar.and.returnValue(throwError(() => new Error('sin back')));
    const { component } = await crear('1');

    component.guardar();

    expect(consola).toHaveBeenCalledWith('Error al actualizar', jasmine.any(Error));
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
