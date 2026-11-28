namespace RetroGames.Model.Model;

/// <summary>Tabela tb_item_pedido.</summary>
public class ItemPedido
{
    /// <summary>Coluna co_seq_item_pedido.</summary>
    public int Id { get; set; }

    /// <summary>Coluna qt_item.</summary>
    public int Quantidade { get; set; }

    /// <summary>Coluna vl_unitario (preço do jogo no momento da compra).</summary>
    public decimal ValorUnitario { get; set; }

    /// <summary>Coluna co_pedido (FK para tb_pedido).</summary>
    public int IdPedido { get; set; }

    /// <summary>Coluna co_jogo (FK para tb_jogo).</summary>
    public int IdJogo { get; set; }
}
