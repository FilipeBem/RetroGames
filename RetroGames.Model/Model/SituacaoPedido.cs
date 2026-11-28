namespace RetroGames.Model.Model;

/// <summary>Tabela tb_situacao_pedido (dados fixos: 1 Pendente, 2 Pago, 3 Enviado, 4 Cancelado).</summary>
public class SituacaoPedido
{
    /// <summary>Coluna co_situacao_pedido.</summary>
    public int Id { get; set; }

    /// <summary>Coluna ds_situacao_pedido.</summary>
    public string Descricao { get; set; } = string.Empty;
}
