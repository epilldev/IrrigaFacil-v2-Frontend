import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Perfil } from './modelos';
import { Sessao } from './sessao';

/** Permite a rota somente ao perfil informado. A API repete essa verificação. */
export function exigirPerfil(perfil: Perfil): CanActivateFn {
  return () => {
    const sessao = inject(Sessao);
    return sessao.usuario()?.perfil === perfil || inject(Router).parseUrl(sessao.paginaInicial());
  };
}

/** Impede que um usuário autenticado volte às telas de acesso. */
export const somenteVisitante: CanActivateFn = () => {
  const sessao = inject(Sessao);
  return !sessao.usuario() || inject(Router).parseUrl(sessao.paginaInicial());
};

/** Volta à tela de acesso quando a sessão expira. */
export const interceptadorSessao: HttpInterceptorFn = (requisicao, proximo) => {
  const sessao = inject(Sessao);
  const router = inject(Router);

  return proximo(requisicao).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status === 401 && sessao.usuario()) {
        sessao.definir(null);
        void router.navigateByUrl('/entrar');
      }
      return throwError(() => erro);
    }),
  );
};
