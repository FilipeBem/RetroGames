using RetroGames.Model.Model;

namespace RetroGames.Repository;

/// <summary>Todo o SQL da tabela tb_pedido.</summary>
public interface IPedidoRepository
{
    /// <summary>Grava um novo pedido e devolve o id gerado pelo banco.</summary>
    Task<int> InserirAsync(Pedido pedido);

    /// <summary>Pedidos de um usuário, do mais recente para o mais antigo.</summary>
    Task<IReadOnlyList<Pedido>> ListarPorUsuarioAsync(int idUsuario);
}
