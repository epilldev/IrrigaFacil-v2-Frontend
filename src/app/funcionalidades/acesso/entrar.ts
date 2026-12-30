import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { Operacao } from '../../nucleo/operacao';
import { Sessao } from '../../nucleo/sessao';

/** Tela de acesso com e-mail e senha. */
@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule, RouterLink, Mensagens],
  templateUrl: './entrar.html',
  styleUrl: './acesso.scss',
})
export class Entrar {
  private readonly api = inject(Api);
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);

  readonly operacao = new Operacao();
  readonly formulario = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });

  async entrar(): Promise<void> {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;

    const concluida = await this.operacao.executar(async () =>
      this.sessao.definir(await this.api.entrar(this.formulario.getRawValue())),
    );
    if (concluida) await this.router.navigateByUrl(this.sessao.paginaInicial());
  }
}
