using RetroGames.Model.Model;

namespace RetroGames.Services;

/// <summary>Um pedido combinado com a situação e os itens (montado com LINQ no PedidoService).</summary>
public class PedidoDetalheServiceModel
{
    /// <summary>O pedido, como vem do Repository.</summary>
    public Pedido Pedido { get; set; } = new();

    /// <summary>Descrição da situação (tb_situacao_pedido).</summary>
    public string DescricaoSituacao { get; set; } = string.Empty;

    /// <summary>Itens do pedido (tb_item_pedido), com o nome do jogo (tb_jogo).</summary>
    public IReadOnlyList<ItemPedidoDetalheServiceModel> Itens { get; set; } = new List<ItemPedidoDetalheServiceModel>();
}

/// <summary>Um item de pedido com o nome do jogo.</summary>
public class ItemPedidoDetalheServiceModel
{
    public ItemPedido Item { get; set; } = new();

    /// <summary>Nome do jogo (tb_jogo).</summary>
    public string NomeJogo { get; set; } = string.Empty;
}
