namespace RetroGames.Services;

/// <summary>Um item que o cliente quer comprar: só o jogo e a quantidade. O preço vem sempre do banco.</summary>
public class NovoItemPedidoServiceModel
{
    public int IdJogo { get; set; }

    public int Quantidade { get; set; }
}
