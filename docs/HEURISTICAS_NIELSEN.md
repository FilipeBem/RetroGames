# Heurísticas de Nielsen no RetroGames (para a apresentação)

O desafio pede exemplos de **pelo menos cinco** heurísticas, apontados no próprio projeto. Abaixo há um exemplo real de
cada uma das dez, com a tela e o arquivo onde ele está. Na apresentação, escolham as que vocês conseguem mostrar e explicar.

| # | Heurística | Exemplo no projeto | Onde |
|---|---|---|---|
| 1 | Visibilidade do status do sistema | "Carregando..." com animação em toda lista; botões "Entrando...", "Criando conta...", "Finalizando..." ficam desabilitados durante o envio; contador do carrinho no menu | `MensagensEstado.jsx`, `Login.jsx`, `Cadastro.jsx`, `Carrinho.jsx`, `Layout.jsx` |
| 2 | Correspondência com o mundo real | Preço em R$ (`R$ 129,90`), data `dd/mm/aaaa às hh:mm`, "Esgotado", "Restam só 1 unidade"; os erros da API viram frases ("Estoque insuficiente para Zelda."), nunca "erro 409" | `formato.js`, `DetalheJogo.jsx`, `PedidoService.cs` |
| 3 | Controle e liberdade do usuário | Remover item do carrinho; "Voltar ao carrinho" no diálogo de confirmação; "← Continuar comprando"; "← Voltar ao catálogo"; "Cancelar" nos formulários de administração | `Carrinho.jsx`, `DetalheJogo.jsx`, `FormularioJogo.jsx` |
| 4 | Consistência e padrões | Botão principal sempre rosa com contorno escuro; "Excluir/Remover/Desativar" sempre vermelho; títulos de página sempre no mesmo estilo; mesmos cartões "cartucho" em todas as telas | `index.css` |
| 5 | Prevenção de erros | Quantidade só de 1 a 10 (e nunca acima do estoque), em lista de seleção; botão de comprar desabilitado para jogo esgotado; "Finalizar compra" bloqueado se houver item indisponível; confirmação do pedido antes de enviar; `window.confirm` antes de excluir; senha digitada duas vezes no cadastro | `Carrinho.jsx`, `DetalheJogo.jsx`, `Cadastro.jsx` |
| 6 | Reconhecer em vez de lembrar | Plataformas e gêneros nos filtros do catálogo (lista, sem digitar); resumo do pedido (itens, quantidades e total) antes de confirmar; filtros ficam visíveis na URL | `Catalogo.jsx`, `Carrinho.jsx` |
| 7 | Flexibilidade e eficiência | Filtros na URL (o link do catálogo filtrado pode ser compartilhado e o Voltar funciona); Enter envia a busca; "Pular para o conteúdo" para teclado; carrinho guardado entre visitas | `Catalogo.jsx`, `Layout.jsx`, `CarrinhoProvider.jsx` |
| 8 | Estética e design minimalista | Cartão do jogo só com capa, plataforma, nome, ano/condição, gêneros, preço e um botão | `CardJogo.jsx` |
| 9 | Reconhecer, diagnosticar e corrigir erros | Erro embaixo do campo ("A senha deve ter no mínimo 8 caracteres."); e-mail repetido aparece no campo e-mail; falha de compra explica e mantém o carrinho (e atualiza o estoque mostrado) | `CampoTexto.jsx`, `Cadastro.jsx`, `Carrinho.jsx` |
| 10 | Ajuda e documentação | "Use pelo menos 8 caracteres." no cadastro; lista vazia que diz o próximo passo ("Escolha um jogo no catálogo e use o botão Adicionar ao carrinho." + botão Ver o catálogo); aviso "Entre na sua conta para continuar." quando o login foi exigido | `Cadastro.jsx`, `Carrinho.jsx`, `Login.jsx` |

## Responsividade (testar em 360 px e 1366 px: F12, Ctrl+Shift+M)
- Grade do Bootstrap: 1 coluna no celular, 2 a 4 no computador (`row-cols-*`); carrinho em 2 colunas só a partir de `lg`.
- Menu vira botão em tela estreita e fecha ao trocar de página.
- Tabelas largas usam `table-responsive` (Meus pedidos, administração).
- Em telas de toque, botões, campos e links têm altura mínima de 44 px (`index.css`).

## Identidade visual própria
- Marca "RETROGAMES" com ícone de controle em pixels (SVG criado para o projeto, `Logo.jsx` e `favicon.svg`).
- Paleta: roxo-noite `#1a1033`, rosa-arcade `#c2185b`, ciano `#18c7bd`, amarelo `#ffcf33`, creme `#fff7e0`.
- Fontes: *Press Start 2P* (marca e títulos curtos) e *Nunito* (texto), carregadas do Google Fonts no `index.html`.
- Capas dos jogos desenhadas em SVG a partir do nome e da plataforma (`CapaJogo.jsx`): cada console tem sempre as mesmas cores. Não há imagens de terceiros.
- Estados de carregando, vazio e erro desenhados com o mesmo cuidado (`MensagensEstado.jsx`).

## Acessibilidade
- Foco visível em tudo (`:focus-visible`), link "Ir para o conteúdo", rótulos em todos os campos, `role="alert"`/`role="status"` nas mensagens, `aria-invalid` e `aria-describedby` nos campos com erro.
- Contraste: texto escuro sobre fundo claro (≈ 15:1), texto secundário `#5b5575` (≈ 6:1), botão rosa com texto branco (≈ 6:1). **Conferam no navegador** (Lighthouse, aba Acessibilidade) antes de apresentar.
- `prefers-reduced-motion` respeitado (animações desligadas).
