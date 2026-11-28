namespace RetroGames.Services;

public interface IPedidoService
{
    /// <summary>
    /// C04: cria o pedido do usuário logado. Jogo inexistente ou inativo lança JOGO_INDISPONIVEL; estoque menor
    /// que a quantidade lança ESTOQUE_INSUFICIENTE. Pedido, itens e baixa de estoque ficam numa só transação.
    /// </summary>
    Task<PedidoDetalheServiceModel> CriarAsync(IReadOnlyCollection<NovoItemPedidoServiceModel> itens);

    /// <summary>C05: pedidos do usuário logado, do mais recente para o mais antigo, com situação e itens.</summary>
    Task<IReadOnlyList<PedidoDetalheServiceModel>> ListarMeusAsync();
}
