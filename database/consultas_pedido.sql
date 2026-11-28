-- =====================================================================
-- RetroGames - consultas_pedido.sql
-- Todas as consultas do modulo de compras (versao basica), uma tabela por consulta.
-- Teste cada uma no Workbench antes de usar no Repository. Valores de exemplo entre aspas.
-- =====================================================================
USE retrogames;

-- PedidoRepository.InserirAsync
-- INSERT INTO tb_pedido (dt_pedido, vl_total, co_usuario, co_situacao_pedido)
-- VALUES (UTC_TIMESTAMP(), 129.80, 2, 1);

-- PedidoRepository.ListarPorUsuarioAsync (mais recente primeiro)
SELECT co_seq_pedido, dt_pedido, vl_total, co_usuario, co_situacao_pedido
  FROM tb_pedido
 WHERE co_usuario = 2
 ORDER BY dt_pedido DESC, co_seq_pedido DESC;

-- ItemPedidoRepository.InserirAsync
-- INSERT INTO tb_item_pedido (qt_item, vl_unitario, co_pedido, co_jogo) VALUES (2, 59.90, 1, 3);

-- ItemPedidoRepository.ListarPorPedidosAsync
SELECT co_seq_item_pedido, qt_item, vl_unitario, co_pedido, co_jogo
  FROM tb_item_pedido
 WHERE co_pedido IN (1, 2, 3)
 ORDER BY co_pedido, co_seq_item_pedido;

-- SituacaoPedidoRepository.ListarAsync
SELECT co_situacao_pedido, ds_situacao_pedido FROM tb_situacao_pedido ORDER BY co_situacao_pedido;

-- JogoRepository.ListarPorIdsAsync (jogos do pedido, ativos ou nao)
SELECT co_seq_jogo, no_jogo, ds_jogo, nu_ano_lancamento, vl_preco, qt_estoque, st_ativo,
       dt_cadastro, co_plataforma, co_condicao_jogo
  FROM tb_jogo
 WHERE co_seq_jogo IN (1, 2, 3);

-- JogoRepository.BaixarEstoqueAsync (a condicao qt_estoque >= @quantidade impede estoque negativo
-- mesmo se duas compras chegarem juntas: 0 linhas afetadas = estoque insuficiente)
-- UPDATE tb_jogo SET qt_estoque = qt_estoque - 2 WHERE co_seq_jogo = 3 AND qt_estoque >= 2;

-- UsuarioRepository.InserirAsync (cadastro de cliente) ja existe: veja consultas_usuario.sql
