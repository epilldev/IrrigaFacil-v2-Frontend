import { Component, input } from '@angular/core';
import { Operacao } from '../nucleo/operacao';

/** Apresenta o resultado de uma operação e falhas de carregamento. */
@Component({
  selector: 'app-mensagens',
  template: `
    @if (operacao()?.erro() || erroCarga(); as erro) {
      <p class="mensagem erro" role="alert">{{ erro }}</p>
    }
    @if (operacao()?.sucesso(); as sucesso) {
      <p class="mensagem sucesso" role="status">✓ {{ sucesso }}</p>
    }
  `,
})
export class Mensagens {
  readonly operacao = input<Operacao>();
  readonly erroCarga = input('');
}
