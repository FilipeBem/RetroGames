# Sprint do Módulo de Compras (versão básica)

> Para copiar para o quadro da sprint (GitHub Projects, Trello, Jira...). O quadro precisa estar compartilhado com o
> professor desde o primeiro dia. As **datas, os responsáveis e a situação** (A fazer, Em andamento, Concluído) são
> preenchidos por vocês, no quadro, conforme o trabalho anda: este arquivo traz só o conteúdo.

**Objetivo da sprint:** o cliente se cadastra, monta o carrinho, compra e acompanha os pedidos.
**Período:** início ____/____ · fim até **29/11** (entrega). **Apresentação:** 01/12.

## História C01 — Cadastro de cliente
**Como** visitante, **quero** criar uma conta com nome, e-mail e senha, **para** poder comprar.

Critérios de aceite
- `POST /api/Autenticacao/cadastrar` é público (`[AllowAnonymous]`).
- Nome, e-mail válido e senha (8 a 100 caracteres) obrigatórios: dado inválido responde **400, código 3**, com os erros por campo.
- Cria usuário **ativo**, perfil **Cliente** (`co_perfil = 2`), senha guardada só como **hash** (RS04).
- E-mail já cadastrado: **409, código 106**.
- Depois do cadastro a **sessão já começa** (cookie `retrogames.sessao`); a resposta nunca traz o hash.

Tarefas: Service (`CadastrarClienteAsync`) · Validator · endpoint · testes do Service · tela `/cadastro` (com link na tela de Login).

## História C02 — Cliente logado
**Como** cliente logado, **quero** ver no menu Carrinho e Meus pedidos, **para** acessá-los rápido, sem ver a Administração.

Critérios de aceite
- Menu mostra Carrinho (com contador) e Meus pedidos para quem está logado.
- Cliente **não** vê o menu Administração; `/admin/*` leva ao catálogo.
- Rota de administrador chamada por cliente: **403, código 5**.

Tarefas: Layout por perfil · `RotaProtegida` · teste 403.

## História C03 — Carrinho
**Como** cliente, **quero** adicionar jogos ao carrinho, alterar quantidades e remover itens, **para** montar a compra.

Critérios de aceite
- Adicionar a partir do **detalhe do jogo**; **não** para jogo esgotado.
- Quantidade de **1 a 10** (e nunca acima do estoque); remover itens; ver o total.
- O carrinho fica no navegador (**localStorage**), sem dados de sessão: a RS01 continua valendo.
- `/carrinho` exige login: sem sessão vai ao Login e volta depois.

Tarefas: `CarrinhoProvider` (localStorage) · botão no detalhe · tela `/carrinho` · conferência de preço/estoque ao abrir.

## História C04 — Finalizar compra
**Como** cliente, **quero** finalizar o pedido, **para** comprar os jogos do carrinho.

Critérios de aceite
- `POST /api/Pedido` só com sessão: sem login **401, código 4**.
- Pelo menos 1 item e quantidade de 1 a 10: senão **400, código 3**.
- Jogo inexistente ou inativo: **400, código 110**. Estoque insuficiente: **409, código 111**.
- O **preço vem do banco**, nunca do front-end. O pedido nasce **Pendente**, com data em **UTC** e total calculado no Service.
- **Pedido, itens e baixa de estoque numa só transação**: se algo falha, nada é gravado.

Tarefas: tabelas (script 005) · `PedidoRepository`/`ItemPedidoRepository`/`SituacaoPedidoRepository` · baixa de estoque · `PedidoService` com `TransactionScope` · Validator · endpoint · testes do Service · confirmação na tela.

## História C05 — Meus pedidos
**Como** cliente, **quero** ver meus pedidos, **para** acompanhar o que comprei.

Critérios de aceite
- `GET /api/Pedido/meus` (usuário logado) lista **só** os pedidos do cliente logado, do mais recente para o mais antigo.
- Cada pedido traz situação, total e itens (jogo, quantidade e **preço pago**).
- `/meus-pedidos` exige login.

Tarefas: `GET /meus` · LINQ no Service (situação + itens + nomes dos jogos) · testes do Service · tela.

## Itens transversais
- Interface responsiva (360 px e 1366 px), heurísticas de Nielsen, identidade visual própria (`docs/HEURISTICAS_NIELSEN.md`).
- Testes unitários do `PedidoService` (sem banco, com Moq) cobrindo cada regra, inclusive o caminho que dá certo.
- Atualizar a especificação (`docs/ESPECIFICACAO_COMPRAS.md`).

## Revisão da sprint (preencher no fim)
| História | Pronta? | O que ficou de fora e por quê |
|---|---|---|
| C01 | | |
| C02 | | |
| C03 | | |
| C04 | | |
| C05 | | |
