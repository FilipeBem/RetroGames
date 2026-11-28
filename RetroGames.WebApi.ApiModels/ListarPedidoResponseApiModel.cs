namespace RetroGames.WebApi.ApiModels;

/// <summary>Um pedido, com situação, total e itens (usado na criação e em "Meus pedidos").</summary>
public class ListarPedidoResponseApiModel
{
    public int Id { get; set; }

    /// <summary>Data do pedido em UTC (o JSON traz o sufixo Z).</summary>
    public DateTime Data { get; set; }

    public decimal ValorTotal { get; set; }
    public int IdSituacaoPedido { get; set; }
    public string DescricaoSituacao { get; set; } = string.Empty;
    public List<ItemPedidoResponseApiModel> Itens { get; set; } = new();
}

/// <summary>Um item do pedido na saída: jogo, quantidade e preço pago.</summary>
public class ItemPedidoResponseApiModel
{
    public int IdJogo { get; set; }
    public string NomeJogo { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal ValorUnitario { get; set; }
}
