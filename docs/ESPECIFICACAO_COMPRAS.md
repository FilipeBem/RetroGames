# Especificação — Módulo de Compras (versão básica)

> Complemento à especificação "RetroGames — Arquitetura e Stack" (seções 4, 5, 6 e 7.1). Se o documento oficial for
> mantido neste repositório, copie estas seções para ele; este arquivo reúne tudo o que o módulo acrescentou.

## 1. Banco de dados (script `database/005_modulo_compras.sql`)

| Tabela | Colunas | Observações |
|---|---|---|
| `tb_situacao_pedido` | `co_situacao_pedido` (PK, sem AUTO_INCREMENT), `ds_situacao_pedido` (UNIQUE) | Dados fixos: 1 Pendente, 2 Pago, 3 Enviado, 4 Cancelado |
| `tb_pedido` | `co_seq_pedido` (PK), `dt_pedido` (UTC), `vl_total`, `co_usuario` (FK), `co_situacao_pedido` (FK) | Índice `ix_pedido_usuario` |
| `tb_item_pedido` | `co_seq_item_pedido` (PK), `qt_item`, `vl_unitario`, `co_pedido` (FK), `co_jogo` (FK) | `UNIQUE (co_pedido, co_jogo)`: um jogo aparece uma só vez por pedido. `vl_unitario` = preço no momento da compra |

Sem trigger, function, CHECK ou ação referencial. Consultas em `database/consultas_pedido.sql`.

## 2. Endpoints

| Método | Rota | Acesso | Sucesso | Erros |
|---|---|---|---|---|
| POST | `/api/Autenticacao/cadastrar` | Público | 201, `responseCode 0`, usuário logado (sessão iniciada) | 400/3 · 409/106 |
| POST | `/api/Pedido` | Usuário logado | 201, `responseCode 0`, pedido criado (Pendente) | 400/3 · 400/110 · 409/111 · 401/4 |
| GET | `/api/Pedido/meus` | Usuário logado | 200, lista de pedidos do usuário logado | 401/4 |

Entrada de `POST /api/Pedido`: `{ "itens": [ { "idJogo": 3, "quantidade": 2 } ] }`. **Não há campo de preço**: qualquer
valor extra enviado é ignorado.

## 3. Códigos de erro (BusinessErrors)

| Código · Status | Constante | Mensagem |
|---|---|---|
| 106 · 409 | `EmailJaCadastrado` | Já existe uma conta com este e-mail. |
| 110 · 400 | `JogoIndisponivel` | Um ou mais jogos não estão disponíveis para venda. |
| 111 · 409 | `EstoqueInsuficiente` | Estoque insuficiente. (o Service acrescenta o jogo: "Estoque insuficiente para Zelda.") |

Os códigos 107 a 109, 112 e 113 pertencem à versão completa e não foram criados.

## 4. Regras de negócio e rastreabilidade

| Req. | Regra | Onde está | Teste |
|---|---|---|---|
| C01 | Cria usuário ativo, perfil Cliente, senha em hash; e-mail repetido = 106; sessão já começa | `AutenticacaoService.CadastrarClienteAsync`, `AutenticacaoController.Cadastrar`, `CadastrarClienteRequestValidator` | `AutenticacaoServiceTests` (3 testes) |
| C02 | Menu por perfil; cliente não acessa a Administração (403 na API) | `Layout.jsx`, `RotaProtegida.jsx`, política `SomenteAdministrador` (Aula 6) | `scripts/testar-compras.mjs` caso 7 |
| C03 | Carrinho no navegador (localStorage), quantidade 1 a 10, nunca acima do estoque, sem jogo esgotado | `CarrinhoProvider.jsx`, `DetalheJogo.jsx`, `Carrinho.jsx` | Manual (navegador) |
| C04 | Só com sessão; itens ≥ 1 e quantidade 1 a 10 (400/3); jogo inexistente/inativo (400/110); estoque insuficiente (409/111); preço do banco; pedido Pendente; data UTC; total no Service; pedido + itens + baixa numa transação | `CriarPedidoRequestValidator`, `PedidoService.CriarAsync`, `JogoRepository.BaixarEstoqueAsync`, `PedidoController.Criar` | `PedidoServiceTests` (8 testes de criação) + `testar-compras.mjs` casos 1, 8 a 16 |
| C05 | Só os pedidos do usuário logado, do mais recente para o mais antigo, com situação, total e itens | `PedidoService.ListarMeusAsync`, `PedidoRepository.ListarPorUsuarioAsync`, `PedidoController.ListarMeus` | `PedidoServiceTests` (3 testes de listagem) + `testar-compras.mjs` casos 17 a 19 |

### Como a transação e o estoque funcionam
`PedidoService.CriarAsync` abre um `TransactionScope` (ReadCommitted, `AsyncFlowOption.Enabled`). Dentro dele: lê os jogos,
confere disponibilidade e estoque, grava o pedido, grava cada item e baixa o estoque. A baixa é um
`UPDATE ... SET qt_estoque = qt_estoque - @qtd WHERE co_seq_jogo = @id AND qt_estoque >= @qtd`: se outra compra levou o
estoque entre a leitura e o UPDATE, nenhuma linha é afetada, o Service lança `EstoqueInsuficiente` e, como `Complete()` não
é chamado, o pedido e os itens são desfeitos. O estoque nunca fica negativo.

## 5. Telas

| Rota | Tela | Acesso |
|---|---|---|
| `/cadastro` | Cadastro (link na tela de Login) | Público |
| `/login` | Login (com `?voltarPara=`) | Público |
| `/carrinho` | Carrinho e finalização | Logado (sem sessão: Login e volta) |
| `/meus-pedidos` | Meus pedidos | Logado |
| `/admin/jogos`, `/admin/jogos/novo`, `/admin/jogos/:id/editar`, `/admin/plataformas` | Administração (Aula 8) | Administrador |

## 6. Decisões tomadas onde o desafio não define (confirmar com o professor)
1. **Senha do cadastro:** 8 a 100 caracteres, sem outra regra de composição.
2. **`POST /api/Pedido`** responde **201** com `Location: /api/Pedido/meus` (a consulta de um pedido por id é do C06, versão completa).
3. **Cadastro** responde **201** e inicia a sessão (cookie igual ao do login).
4. **Mensagem do código 111** cita o jogo; código e status seguem o catálogo.
5. **Carrinho:** o visitante já pode adicionar itens (ficam no navegador); a rota `/carrinho` é que exige login.
6. **Item repetido** no mesmo pedido é recusado pelo Validator (400/3), pois o banco só permite um item por jogo e pedido.
7. **`GET /api/Pedido/meus`** não é paginado.
