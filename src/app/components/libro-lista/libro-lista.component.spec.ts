import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { LibroListaComponent } from './libro-lista.component';
import { LibroService } from '../../services/libro.service';
import { Libro } from '../../models/libro.model';

describe('LibroListaComponent', () => {
  const libro: Libro = {
    id: 1,
    titulo: 'Rayuela',
    autor: 'Julio Cortázar',
    anioPublicacion: 1963,
    genero: 'Novela',
  };

  let servicio: jasmine.SpyObj<LibroService>;

  beforeEach(async () => {
    // Servicio falso: nosotros decidimos qué responde cada método
    servicio = jasmine.createSpyObj<LibroService>('LibroService', ['obtenerTodos', 'eliminar']);
    servicio.obtenerTodos.and.returnValue(of([libro]));
    servicio.eliminar.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      imports: [LibroListaComponent],
      providers: [provideRouter([]), { provide: LibroService, useValue: servicio }],
    }).compileComponents();
  });

  async function crear() {
    const fixture = TestBed.createComponent(LibroListaComponent);
    await fixture.whenStable();
    return {
      fixture,
      component: fixture.componentInstance,
      pantalla: fixture.nativeElement as HTMLElement,
    };
  }

  it('muestra los libros al iniciar', async () => {
    const { component, pantalla } = await crear();

    expect(component.libros()).toEqual([libro]);
    expect(pantalla.querySelector('.nombre')?.textContent).toContain('Rayuela');
  });

  it('muestra un aviso cuando no hay libros', async () => {
    servicio.obtenerTodos.and.returnValue(of([]));
    const { pantalla } = await crear();

    expect(pantalla.querySelector('.vacio')?.textContent).toContain('No hay libros');
  });

  it('al presionar Eliminar borra el libro y recarga la lista', async () => {
    const { pantalla } = await crear();

    pantalla.querySelector<HTMLButtonElement>('.btn-eliminar')!.click();

    expect(servicio.eliminar).toHaveBeenCalledWith(1);
    expect(servicio.obtenerTodos).toHaveBeenCalledTimes(2);
  });

  it('no elimina si el id no existe', async () => {
    const { component } = await crear();

    component.eliminar(undefined);

    expect(servicio.eliminar).not.toHaveBeenCalled();
  });

  it('registra el error si falla la carga', async () => {
    const consola = spyOn(console, 'error');
    servicio.obtenerTodos.and.returnValue(throwError(() => new Error('sin back')));

    await crear();

    expect(consola).toHaveBeenCalledWith('Error al cargar libros', jasmine.any(Error));
  });

  it('registra el error si falla la eliminación', async () => {
    const consola = spyOn(console, 'error');
    servicio.eliminar.and.returnValue(throwError(() => new Error('sin back')));
    const { component } = await crear();

    component.eliminar(1);

    expect(consola).toHaveBeenCalledWith('Error al eliminar', jasmine.any(Error));
  });
});
