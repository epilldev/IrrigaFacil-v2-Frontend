import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Historico } from './historico';

describe('Historico', () => {
  let component: Historico;
  let fixture: ComponentFixture<Historico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Historico],
    }).compileComponents();

    fixture = TestBed.createComponent(Historico);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters events by category and search, and clears both filters', () => {
    component.tipoSelecionado = 'Sensor';
    component.termoPesquisa = 'horta';
    expect(component.eventosFiltrados).toHaveLength(1);

    component.tipoSelecionado = 'Irrigação';
    component.termoPesquisa = 'IRRIGACAO';
    expect(component.eventosFiltrados).toHaveLength(3);

    component.limparFiltros();
    expect(component.eventosFiltrados).toHaveLength(component.totalEventos);
    expect(component.termoPesquisa).toBe('');
    expect(component.tipoSelecionado).toBe('Todos');
  });
});
