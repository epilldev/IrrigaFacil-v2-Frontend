import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Sensores } from './sensores';

describe('Sensores', () => {
  let component: Sensores;
  let fixture: ComponentFixture<Sensores>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sensores],
    }).compileComponents();

    fixture = TestBed.createComponent(Sensores);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters sensors by name, type, and location without matching accents', () => {
    component.termoPesquisa = 'TEMPERATURA';
    expect(component.sensoresFiltrados).toHaveLength(2);

    component.termoPesquisa = 'jardim interno';
    expect(component.sensoresFiltrados.map(sensor => sensor.id)).toEqual([5]);

    component.termoPesquisa = 'umidade do solo';
    expect(component.sensoresFiltrados).toHaveLength(3);
  });
});
