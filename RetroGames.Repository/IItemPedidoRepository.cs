using RetroGames.Model.Model;

namespace RetroGames.Repository;

/// <summary>Todo o SQL da tabela tb_item_pedido.</summary>
public interface IItemPedidoRepository
{
    /// <summary>Grava um item de pedido e devolve o id gerado pelo banco.</summary>
    Task<int> InserirAsync(ItemPedido item);

    /// <summary>Itens dos pedidos informados (lista vazia não encontra nenhum item).</summary>
    Task<IReadOnlyList<ItemPedido>> ListarPorPedidosAsync(IReadOnlyCollection<int> idsPedidos);
}
