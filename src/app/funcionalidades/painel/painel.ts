
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Componente responsável pela exibição do painel principal
 * do IrrigaFácil 2.0.
 *
 * Apresenta os indicadores gerais, monitoramento dos sensores,
 * situação da irrigação e atividades recentes.
 */
@Component({
  selector: 'app-painel',

  // Diretivas necessárias para navegação entre funcionalidades.
  imports: [
    RouterLink,
    RouterLinkActive
  ],

  // Arquivos responsáveis pela estrutura e aparência do componente.
  templateUrl: './painel.html',
  styleUrl: './painel.scss',
})
export class Painel {
}
