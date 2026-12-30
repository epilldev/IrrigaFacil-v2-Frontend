import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Mensagens } from '../../compartilhado/mensagens';
import { Api } from '../../nucleo/api';
import { Operacao } from '../../nucleo/operacao';
import { Sessao } from '../../nucleo/sessao';

/** Cadastro de uma horta e de seu responsável. */
@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule, RouterLink, Mensagens],
  templateUrl: './cadastro.html',
  styleUrl: './acesso.scss',
})
export class CadastroHorta {
  private readonly api = inject(Api);
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);

  readonly operacao = new Operacao();
  readonly formulario = inject(FormBuilder).nonNullable.group({
    nomeHorta: ['', [Validators.required, Validators.maxLength(100)]],
    localizacao: ['', [Validators.required, Validators.maxLength(150)]],
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });

  async cadastrar(): Promise<void> {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;

    const concluida = await this.operacao.executar(async () =>
      this.sessao.definir(await this.api.cadastrar(this.formulario.getRawValue())),
    );
    if (concluida) await this.router.navigateByUrl(this.sessao.paginaInicial());
  }
}
