namespace RetroGames.WebApi.ApiModels;

/// <summary>Entrada da finalização da compra (C04): só jogo e quantidade. O preço nunca vem do front-end.</summary>
public class CriarPedidoRequestApiModel
{
    public List<ItemPedidoRequestApiModel> Itens { get; set; } = new();
}

/// <summary>Um item do pedido na entrada.</summary>
public class ItemPedidoRequestApiModel
{
    public int IdJogo { get; set; }
    public int Quantidade { get; set; }
}
