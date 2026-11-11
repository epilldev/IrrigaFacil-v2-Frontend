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
});
