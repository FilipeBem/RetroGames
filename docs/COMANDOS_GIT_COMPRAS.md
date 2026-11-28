# Comandos git do Módulo de Compras (versão básica)

Regras: um commit por parte, **a mensagem cita a história** (C01 a C05), `git status` antes de cada commit
(o `.env` **nunca** pode aparecer) e push no fim. Nunca use `git add -A` nem `git add .`.
Rode tudo na raiz do repositório, depois de copiar os arquivos do pacote (veja o GUIA_COMPRAS.md).

Antes de começar:
```
git status
```

## Parte 1 — API (rode depois de `dotnet build` passar)

```
git add database/005_modulo_compras.sql database/consultas_pedido.sql
git commit -m "C04: tabelas de pedido e itens de pedido (script 005) e consultas"

git add RetroGames.Services/BusinessErrors.cs RetroGames.Services/IAutenticacaoService.cs RetroGames.Services/AutenticacaoService.cs RetroGames.WebApi.ApiModels/CadastrarClienteRequestApiModel.cs RetroGames.WebApi/Validators/CadastrarClienteRequestValidator.cs RetroGames.WebApi/Controllers/AutenticacaoController.cs
git commit -m "C01: cadastro de cliente com senha em hash e sessão iniciada (POST /api/Autenticacao/cadastrar)"

git add RetroGames.Model/Model/Pedido.cs RetroGames.Model/Model/ItemPedido.cs RetroGames.Model/Model/SituacaoPedido.cs RetroGames.Model/Constantes/SituacaoPedidoIds.cs RetroGames.Repository/IPedidoRepository.cs RetroGames.Repository/PedidoRepository.cs RetroGames.Repository/IItemPedidoRepository.cs RetroGames.Repository/ItemPedidoRepository.cs RetroGames.Repository/ISituacaoPedidoRepository.cs RetroGames.Repository/SituacaoPedidoRepository.cs RetroGames.Repository/IJogoRepository.cs RetroGames.Repository/JogoRepository.cs RetroGames.Repository/IRepositorySet.cs RetroGames.Repository/RepositorySet.cs
git commit -m "C04: repositórios de pedido, item e situação, e baixa de estoque condicional"

git add RetroGames.Services/IPedidoService.cs RetroGames.Services/PedidoService.cs RetroGames.Services/ServiceModels/NovoItemPedidoServiceModel.cs RetroGames.Services/ServiceModels/PedidoDetalheServiceModel.cs RetroGames.WebApi/Configuration/InjecaoDependenciaConfig.cs
git commit -m "C04: PedidoService grava pedido, itens e baixa de estoque na mesma transação; C05: lista os pedidos do usuário"

git add RetroGames.WebApi.ApiModels/CriarPedidoRequestApiModel.cs RetroGames.WebApi.ApiModels/ListarPedidoResponseApiModel.cs RetroGames.WebApi/Mappers/PedidoMapper.cs RetroGames.WebApi/Validators/CriarPedidoRequestValidator.cs RetroGames.WebApi/Controllers/PedidoController.cs
git commit -m "C04: POST /api/Pedido com validação de formato; C05: GET /api/Pedido/meus"

git add RetroGames.WebApi.UnitTests/Services/PedidoServiceTests.cs RetroGames.WebApi.UnitTests/Services/AutenticacaoServiceTests.cs
git commit -m "C04/C05/C01: testes unitários do PedidoService e do cadastro de cliente (Moq, sem banco)"

git status
git push
```

## Parte 2 — Testes reais da API (depois do `node scripts/testar-compras.mjs`)

```
git add scripts/testar-compras.mjs docs/TESTES_COMPRAS.md database/limpeza_compras.sql
git commit -m "C01-C05: roteiro de testes da API e resultado real da execução"
git push
```

## Parte 3 — Front-end (rode depois de `npm run build` passar, dentro de retrogames.web)

```
git add retrogames.web/index.html retrogames.web/public/favicon.svg retrogames.web/src/index.css retrogames.web/src/lib/formato.js retrogames.web/src/components/Logo.jsx retrogames.web/src/components/CapaJogo.jsx retrogames.web/src/components/MensagensEstado.jsx retrogames.web/src/components/CardJogo.jsx retrogames.web/src/pages/Catalogo/Catalogo.jsx
git commit -m "Interface: identidade visual própria (cores, fontes, logotipo, capas) e estados carregando, vazio e erro"

git add retrogames.web/src/api/api.js retrogames.web/src/api/servicos.js retrogames.web/src/api/erros.js retrogames.web/src/lib/constantes.js retrogames.web/src/lib/destino.js retrogames.web/src/contexts/autenticacaoContext.js retrogames.web/src/contexts/AutenticacaoProvider.jsx retrogames.web/src/hooks/useAutenticacao.js retrogames.web/src/components/CampoTexto.jsx retrogames.web/src/components/RotaProtegida.jsx retrogames.web/src/pages/Login/Login.jsx
git commit -m "Aula 8: sessão no front-end, interceptor de 401, tela de Login e rota protegida"

git add retrogames.web/src/pages/Cadastro/Cadastro.jsx
git commit -m "C01: tela de cadastro de cliente (/cadastro), com link no Login"

git add retrogames.web/src/lib/carrinho.js retrogames.web/src/contexts/carrinhoContext.js retrogames.web/src/contexts/CarrinhoProvider.jsx retrogames.web/src/hooks/useCarrinho.js retrogames.web/src/pages/Catalogo/DetalheJogo.jsx retrogames.web/src/pages/Carrinho/Carrinho.jsx
git commit -m "C03: carrinho no navegador (localStorage); C04: finalização da compra com confirmação"

git add retrogames.web/src/pages/Pedidos/MeusPedidos.jsx
git commit -m "C05: tela Meus pedidos (/meus-pedidos)"

git add retrogames.web/src/pages/Auxiliares/Plataforma.jsx retrogames.web/src/pages/Administracao/Jogos.jsx retrogames.web/src/pages/Administracao/FormularioJogo.jsx
git commit -m "Aula 8: telas de administração de plataformas e jogos"

git add retrogames.web/src/components/Layout.jsx retrogames.web/src/App.jsx retrogames.web/src/main.jsx
git commit -m "C02: menu por perfil (Carrinho, Meus pedidos, Administração) e rotas protegidas"

git status
git push
```

> O front só funciona por inteiro depois do **último** commit desta parte (o `Layout.jsx`, o `App.jsx` e o `main.jsx`
> ligam tudo). O `npm run build` passa em todos os commits.

## Parte 4 — Documentos

```
git add docs/SPRINT_COMPRAS.md docs/HEURISTICAS_NIELSEN.md docs/ESPECIFICACAO_COMPRAS.md docs/COMANDOS_GIT_COMPRAS.md
git commit -m "C01-C05: sprint, heurísticas de Nielsen e atualização da especificação"
git status
git push
```

## Parte 5 — Versão web (página inicial + retrogames.web/dist)

Antes: `cd retrogames.web && npm run build` (gera a pasta `dist`) e volte à raiz do repositório.

```
git add index.html
git commit -m "Página inicial na raiz com o botão ENTRAR para a versão web"

git add RetroGames.WebApi/Configuration/FrontEstaticoConfig.cs RetroGames.WebApi/Program.cs
git commit -m "API serve a página inicial e o front compilado (retrogames.web/dist)"

git add .gitignore retrogames.web/.gitignore retrogames.web/vite.config.js retrogames.web/src/main.jsx
git commit -m "Build web com caminhos relativos e HashRouter; dist deixa de ser ignorado"

git add retrogames.web/dist
git commit -m "Versão web compilada (retrogames.web/dist)"

git status
git push
```

> `git add retrogames.web/dist` só funciona porque o `.gitignore` já não ignora `dist`. Se o `git status` não mostrar
> a pasta, confira os dois `.gitignore`.
> Se o `main.jsx` já foi commitado na Parte 3, o commit 3 continua válido: ele só leva a troca para o HashRouter.
> **Atenção:** o roteiro da Aula 7 pede `dist` fora do Git. Se o professor exigir isso, desfaça com
> `git rm -r --cached retrogames.web/dist` e volte a pôr `dist/` no `.gitignore` (a página inicial deixa de funcionar
> sem rodar `npm run build` antes).

## Parte 6 — Codespaces (API + MySQL rodando no GitHub)

```
git add .devcontainer/devcontainer.json .devcontainer/docker-compose.yml .devcontainer/preparar.sh .devcontainer/iniciar-api.sh
git commit -m "Codespaces: MySQL, banco e API sobem sozinhos na porta 5080"
git push
```

## Se algo der errado
- Arquivo adicionado por engano, antes do commit: `git restore --staged caminho/do/arquivo`.
- Commit feito, sem push: `git reset --soft HEAD~1`.
- Já deu push: não reescreva o histórico; faça um commit novo corrigindo.
- `.env` apareceu no `git status`: `git restore --staged .env` e confira o `.gitignore`.
