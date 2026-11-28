namespace RetroGames.Model.Model;

/// <summary>Tabela tb_pedido.</summary>
public class Pedido
{
    /// <summary>Coluna co_seq_pedido.</summary>
    public int Id { get; set; }

    /// <summary>Coluna dt_pedido (UTC).</summary>
    public DateTime Data { get; set; }

    /// <summary>Coluna vl_total (calculado no Service, com os preços do banco).</summary>
    public decimal ValorTotal { get; set; }

    /// <summary>Coluna co_usuario (FK para tb_usuario).</summary>
    public int IdUsuario { get; set; }

    /// <summary>Coluna co_situacao_pedido (FK para tb_situacao_pedido).</summary>
    public int IdSituacaoPedido { get; set; }
}
