# Sequência de comandos: um commit por etapa, com push ao fim de cada aula

Rode tudo na **raiz do repositório** (onde estão `RetroGames.sln` e `AGENTS.md`). Os comandos funcionam no PowerShell e no Git Bash.
Os caminhos abaixo usam `git add` com nomes de arquivo, nunca `git add -A`: assim o `.env` jamais entra por engano.

## 0. Antes de começar (uma vez)
```
git pull
git status --short
git check-ignore -v .env
```
- `git status --short` deve estar limpo (ou só com o que você espera).
- `git check-ignore -v .env` deve mostrar a linha do `.gitignore` que ignora o `.env`. Se não mostrar nada, **pare** e corrija o `.gitignore` antes de seguir.

Configure o `.env` (pergunta as senhas e grava só no arquivo local):
```
node scripts/configurar-env.mjs
git status --short
```
O `.env` não pode aparecer nessa lista.

---

## AULA 5
Copie o conteúdo da pasta `aula5/RetroGames/` para a raiz do repositório (PowerShell: `Copy-Item -Recurse -Force <caminho>\aula5\RetroGames\* .` ; Git Bash: `cp -r <caminho>/aula5/RetroGames/. .`). Instale os pacotes:
```
dotnet add RetroGames.WebApi package FluentValidation --version 12.1.0
dotnet add RetroGames.WebApi package FluentValidation.DependencyInjectionExtensions --version 12.1.0
dotnet build
```
Só continue se o build passar. Depois:

**Etapa 1**
```
git add RetroGames.WebApi.ApiModels/ResponseCodes.cs RetroGames.WebApi.ApiModels/InserirPlataformaRequestApiModel.cs RetroGames.WebApi.ApiModels/AlterarPlataformaRequestApiModel.cs
git add RetroGames.WebApi/Validators/InserirPlataformaRequestValidator.cs RetroGames.WebApi/Validators/AlterarPlataformaRequestValidator.cs
git add RetroGames.WebApi/Filters/FluentValidationFilter.cs RetroGames.WebApi/Configuration/ModelStateConfig.cs RetroGames.WebApi/Program.cs RetroGames.WebApi/RetroGames.WebApi.csproj
git status --short
git commit -m "Aula 5, etapa 1: validação de entrada com FluentValidation"
```

**Etapa 2**
```
git add RetroGames.WebApi/Mappers/PlataformaMapper.cs RetroGames.WebApi/Controllers/PlataformaController.cs
git commit -m "Aula 5, etapa 2: POST, PUT e DELETE de plataformas"
```

**Etapa 3**
```
git add RetroGames.WebApi.ApiModels/InserirJogoRequestApiModel.cs RetroGames.WebApi.ApiModels/AlterarJogoRequestApiModel.cs
git add RetroGames.WebApi/Validators/InserirJogoRequestValidator.cs RetroGames.WebApi/Validators/AlterarJogoRequestValidator.cs
git add RetroGames.WebApi/Mappers/JogoMapper.cs RetroGames.WebApi/Controllers/JogoController.cs RetroGames.Repository/JogoRepository.cs
git commit -m "Aula 5, etapa 3: POST, PUT e DELETE (desativar) de jogos"
```

**Etapa 4** (com a API rodando em outro terminal: `dotnet run --project RetroGames.WebApi`)
```
node scripts/testar-api.mjs 5
git add docs/TESTES_AULA_5.md
git commit -m "Aula 5, etapa 4: resultado dos testes das respostas da API"
```
Se algum caso aparecer como FALHOU, corrija a causa antes de commitar. Depois rode `database/limpeza_testes.sql` no Workbench.

**Fim da aula**
```
git status --short
git push
```

---

## AULA 6
Antes: `.env` com `AdminInicial__Email` e `AdminInicial__Senha` (o `configurar-env.mjs` já fez), e no Workbench rode `database/consultas_usuario.sql`.
Copie `aula6/RetroGames/` por cima do repositório e instale o pacote:
```
dotnet add RetroGames.Services package Microsoft.Extensions.Identity.Core
dotnet build
```

**Etapa 1**
```
git add RetroGames.Model/Constantes/Perfis.cs RetroGames.Repository/IUsuarioRepository.cs RetroGames.Repository/UsuarioRepository.cs RetroGames.Repository/IRepositorySet.cs RetroGames.Repository/RepositorySet.cs
git add RetroGames.Services/IAutenticacaoService.cs RetroGames.Services/AutenticacaoService.cs RetroGames.Services/RetroGames.Services.csproj
git add .env.example database/consultas_usuario.sql
git status --short
git commit -m "Aula 6, etapa 1: usuários, hash de senha e administrador inicial"
```

**Etapa 2**
```
git add RetroGames.WebApi.ApiModels/ResponseCodes.cs RetroGames.WebApi.ApiModels/LoginRequestApiModel.cs RetroGames.WebApi.ApiModels/UsuarioLogadoResponseApiModel.cs
git add RetroGames.WebApi/Configuration/AutenticacaoConfig.cs RetroGames.WebApi/Extensions/ClaimsPrincipalExtensions.cs RetroGames.WebApi/Validators/LoginRequestValidator.cs RetroGames.WebApi/Mappers/UsuarioMapper.cs RetroGames.WebApi/Controllers/AutenticacaoController.cs
git commit -m "Aula 6, etapa 2: login, logout e eu com cookie de sessão"
```

**Etapa 3**
```
git add RetroGames.WebApi/Configuration/Politicas.cs RetroGames.WebApi/Configuration/AutorizacaoConfig.cs RetroGames.WebApi/Configuration/InjecaoDependenciaConfig.cs RetroGames.WebApi/Program.cs
git add RetroGames.Services/IUsuarioAtualService.cs RetroGames.Services/JogoService.cs RetroGames.Services/ServiceModels/FiltroJogoServiceModel.cs RetroGames.WebApi/Services/UsuarioAtualService.cs
git add RetroGames.WebApi.ApiModels/ListarJogoRequestApiModel.cs RetroGames.WebApi/Mappers/JogoMapper.cs
git add RetroGames.WebApi/Controllers/PlataformaController.cs RetroGames.WebApi/Controllers/JogoController.cs RetroGames.WebApi/Controllers/GeneroController.cs RetroGames.WebApi/Controllers/CondicaoJogoController.cs
git commit -m "Aula 6, etapa 3: política padrão, SomenteAdministrador e RN04"
```

**Etapa 4** (API rodando em outro terminal)
```
node scripts/testar-api.mjs 6
git add docs/TESTES_AULA_6.md
git commit -m "Aula 6, etapa 4: resultado dos testes de acesso"
```
No Workbench: `SELECT co_seq_usuario, ds_email, LENGTH(ds_senha_hash) FROM tb_usuario;` deve mostrar um único administrador.

**Fim da aula**
```
git status --short
git push
```

---

## AULA 7
Dentro de `retrogames.web`: `npm install axios bootstrap react-router-dom`. Apague `src/App.css` e `src/assets`. Copie `aula7/RetroGames/` por cima do repositório. Crie, **antes do commit da etapa 1**, o `src/App.jsx` mínimo do guia (a versão final entra na etapa 3), ou rode a etapa 1 já com os arquivos todos copiados, como abaixo.
```
cd retrogames.web
npm install axios bootstrap react-router-dom
cd ..
```
(Depois de copiar tudo:) `cd retrogames.web` e `npm run build` devem passar; volte com `cd ..`.

**Etapa 1**
```
git add retrogames.web/package.json retrogames.web/package-lock.json retrogames.web/vite.config.js retrogames.web/src/main.jsx retrogames.web/src/index.css
git add retrogames.web/src/App.css retrogames.web/src/assets
git commit -m "Aula 7, etapa 1: projeto React com Vite, Bootstrap e proxy"
```
(O `git add` das duas últimas pastas registra a remoção dos exemplos do Vite.)

**Etapa 2**
```
git add retrogames.web/src/api retrogames.web/src/lib
git commit -m "Aula 7, etapa 2: camada de acesso à API"
```

**Etapa 3**
```
git add retrogames.web/src/App.jsx retrogames.web/src/components/Layout.jsx retrogames.web/src/components/MensagensEstado.jsx retrogames.web/src/pages/NaoEncontrada.jsx
git commit -m "Aula 7, etapa 3: layout, rotas e mensagens de estado"
```

**Etapa 4**
```
git add retrogames.web/src/components/CardJogo.jsx retrogames.web/src/components/Paginacao.jsx retrogames.web/src/pages/Catalogo/Catalogo.jsx
git commit -m "Aula 7, etapa 4: catálogo com busca, filtros e paginação"
```

**Etapa 5**
```
git add retrogames.web/src/pages/Catalogo/DetalheJogo.jsx
git commit -m "Aula 7, etapa 5: detalhe do jogo"
```

**Fim da aula**
```
git status --short
git push
```
`git status --short` não pode listar `.env`, `node_modules` nem `dist`.

---

## Observação sobre os commits intermediários
Como os arquivos de uma aula são copiados de uma vez, um commit de etapa inicial pode não compilar sozinho (por exemplo, o `Program.cs` final da aula 6 usa classes da etapa 3). O que conta é o histórico por etapa e o resultado final compilando. Se o professor exigir que cada commit compile, avise.
