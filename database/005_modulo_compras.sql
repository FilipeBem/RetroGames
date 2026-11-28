-- =====================================================================
-- RetroGames - 005_modulo_compras.sql  (Desafio: Modulo de Compras, versao basica)
-- Cria as tabelas de pedido. Segue a convencao de nomes (Espec. 4.1) e nao usa
-- trigger, function, CHECK nem acao referencial (Espec. 4.3).
-- Os scripts 001 a 004 ja foram executados e NAO sao alterados: este e um script novo.
-- Execute com o banco retrogames selecionado (USE retrogames;).
-- =====================================================================

USE retrogames;

-- Tabela de dominio (chave fixa, sem AUTO_INCREMENT)
CREATE TABLE tb_situacao_pedido (
    co_situacao_pedido  INT         NOT NULL,
    ds_situacao_pedido  VARCHAR(50) NOT NULL,
    CONSTRAINT pk_situacao_pedido PRIMARY KEY (co_situacao_pedido),
    CONSTRAINT uq_situacao_pedido_ds UNIQUE (ds_situacao_pedido)
);

INSERT INTO tb_situacao_pedido (co_situacao_pedido, ds_situacao_pedido) VALUES
    (1, 'Pendente'),
    (2, 'Pago'),
    (3, 'Enviado'),
    (4, 'Cancelado');

-- Pedido: dt_pedido em UTC; vl_total calculado no Service
CREATE TABLE tb_pedido (
    co_seq_pedido       INT            NOT NULL AUTO_INCREMENT,
    dt_pedido           DATETIME       NOT NULL,
    vl_total            DECIMAL(10,2)  NOT NULL,
    co_usuario          INT            NOT NULL,
    co_situacao_pedido  INT            NOT NULL,
    CONSTRAINT pk_pedido PRIMARY KEY (co_seq_pedido),
    CONSTRAINT fk_pedido_usuario FOREIGN KEY (co_usuario)
        REFERENCES tb_usuario (co_seq_usuario),
    CONSTRAINT fk_pedido_situacao FOREIGN KEY (co_situacao_pedido)
        REFERENCES tb_situacao_pedido (co_situacao_pedido)
);

CREATE INDEX ix_pedido_usuario ON tb_pedido (co_usuario);

-- Item do pedido: vl_unitario e o preco no momento da compra.
-- Um jogo aparece uma so vez em cada pedido (UNIQUE).
CREATE TABLE tb_item_pedido (
    co_seq_item_pedido  INT            NOT NULL AUTO_INCREMENT,
    qt_item             INT            NOT NULL,
    vl_unitario         DECIMAL(10,2)  NOT NULL,
    co_pedido           INT            NOT NULL,
    co_jogo             INT            NOT NULL,
    CONSTRAINT pk_item_pedido PRIMARY KEY (co_seq_item_pedido),
    CONSTRAINT uq_item_pedido_pedido_jogo UNIQUE (co_pedido, co_jogo),
    CONSTRAINT fk_item_pedido_pedido FOREIGN KEY (co_pedido)
        REFERENCES tb_pedido (co_seq_pedido),
    CONSTRAINT fk_item_pedido_jogo FOREIGN KEY (co_jogo)
        REFERENCES tb_jogo (co_seq_jogo)
);

-- Conferencia
-- SELECT * FROM tb_situacao_pedido;   -- 4 linhas
-- SHOW TABLES;                        -- inclui tb_pedido e tb_item_pedido
