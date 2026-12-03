import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Irrigacao } from './irrigacao';

describe('Irrigacao', () => {
  let component: Irrigacao;
  let fixture: ComponentFixture<Irrigacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Irrigacao],
    }).compileComponents();

    fixture = TestBed.createComponent(Irrigacao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only allows sector control in manual mode and turns the system off when all sectors stop', () => {
    const setor = component.setores[0];

    component.alternarSetor(setor);
    expect(setor.ativo).toBe(false);

    component.alternarModo();
    component.alternarSetor(setor);
    expect(setor.ativo).toBe(true);
    expect(component.sistemaLigado).toBe(true);

    component.alternarSetor(setor);
    expect(setor.ativo).toBe(false);
    expect(component.sistemaLigado).toBe(false);
  });
});
