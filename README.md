# IrrigaFácil 2.0 — Front-end

Interface web do IrrigaFácil, em Angular 22. Consome a API do repositório
[IrrigaFacil-v2-Backend](https://github.com/epilldev/IrrigaFacil-v2-Backend).

## Executar

Com a API em `http://localhost:5080`:

```bash
npm ci
npm start
```

Acesse `http://localhost:4200`. As chamadas para `/api` são encaminhadas à API pelo
`proxy.conf.json`, então o cookie de sessão funciona sem configurar CORS.

## Verificar

```bash
npm test -- --watch=false
npm run build
npm audit
```

## Páginas

| Rota | Perfil | Função |
|---|---|---|
| `/entrar`, `/cadastro` | Visitante | Acesso e cadastro da horta |
| `/painel` | Produtor | Indicadores e atividades recentes |
| `/plantas` | Produtor | Plantas, faixas ideais e condição atual |
| `/irrigacao` | Produtor | Sistema, setores e programações |
| `/sensores` | Produtor | Sensores, leituras e registro manual |
| `/historico` | Produtor | Pesquisa de eventos |
| `/configuracoes` | Produtor | Origem das leituras, preferências, chave dos dispositivos e senha |
| `/administracao` | Administrador | Todas as hortas cadastradas |

O registro manual de leituras aparece em `/sensores` quando a origem **Manual** está
selecionada em `/configuracoes`.

## Organização

- `src/app/nucleo`: contratos e cliente da API, sessão, guardas de rota e atualização periódica.
- `src/app/compartilhado`: componentes usados em várias páginas.
- `src/app/funcionalidades`: uma pasta por página.
- `src/app/utils`: formatação de medidas e textos.
- `src/styles.scss`: elementos visuais comuns.

As temperaturas trafegam sempre em Celsius; a conversão para Fahrenheit ocorre só na interface.

## Publicar

A própria API pode servir a interface: copie o conteúdo de
`dist/irriga-facil-web/browser` para a pasta `wwwroot` da API publicada.
