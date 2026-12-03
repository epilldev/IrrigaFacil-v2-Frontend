import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Plantas } from './plantas';

describe('Plantas', () => {
  let component: Plantas;
  let fixture: ComponentFixture<Plantas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Plantas],
    }).compileComponents();

    fixture = TestBed.createComponent(Plantas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters plants by name, species, and location', () => {
    component.termoPesquisa = 'samambaia';
    expect(component.plantasFiltradas.map(planta => planta.id)).toEqual([1]);

    component.termoPesquisa = 'monstera';
    expect(component.plantasFiltradas.map(planta => planta.id)).toEqual([3]);

    component.termoPesquisa = 'cozinha';
    expect(component.plantasFiltradas.map(planta => planta.id)).toEqual([5]);

    component.termoPesquisa = 'lirío';
    expect(component.plantasFiltradas.map(planta => planta.id)).toEqual([4]);

    component.termoPesquisa = '   ';
    expect(component.plantasFiltradas).toHaveLength(component.totalPlantas);
  });
});
