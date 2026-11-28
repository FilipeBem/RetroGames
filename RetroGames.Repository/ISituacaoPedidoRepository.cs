using RetroGames.Model.Model;

namespace RetroGames.Repository;

/// <summary>Leitura da tabela tb_situacao_pedido.</summary>
public interface ISituacaoPedidoRepository
{
    /// <summary>Todas as situações de pedido, na ordem das chaves.</summary>
    Task<IReadOnlyList<SituacaoPedido>> ListarAsync();
}
