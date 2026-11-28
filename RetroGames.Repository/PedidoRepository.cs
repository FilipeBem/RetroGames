using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class PedidoRepository : RepositoryBase, IPedidoRepository
{
    private const string Colunas = "co_seq_pedido, dt_pedido, vl_total, co_usuario, co_situacao_pedido";

    public PedidoRepository(RepositoryConfig config) : base(config)
    {
    }

    public async Task<int> InserirAsync(Pedido pedido)
    {
        const string sql = @"INSERT INTO tb_pedido (dt_pedido, vl_total, co_usuario, co_situacao_pedido)
                             VALUES (@data, @valorTotal, @idUsuario, @idSituacaoPedido)";

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@data", pedido.Data);
        AdicionarParametro(comando, "@valorTotal", pedido.ValorTotal);
        AdicionarParametro(comando, "@idUsuario", pedido.IdUsuario);
        AdicionarParametro(comando, "@idSituacaoPedido", pedido.IdSituacaoPedido);
        await ExecutarGravacaoAsync(comando);

        return (int)comando.LastInsertedId;
    }

    public async Task<IReadOnlyList<Pedido>> ListarPorUsuarioAsync(int idUsuario)
    {
        var sql = $"SELECT {Colunas} FROM tb_pedido WHERE co_usuario = @idUsuario " +
                  "ORDER BY dt_pedido DESC, co_seq_pedido DESC";

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@idUsuario", idUsuario);
        await using var leitor = (MySqlDataReader)await comando.ExecuteReaderAsync();

        var pedidos = new List<Pedido>();
        while (await leitor.ReadAsync())
        {
            pedidos.Add(new Pedido
            {
                Id = leitor.GetInt32("co_seq_pedido"),
                Data = leitor.GetDateTime("dt_pedido"),
                ValorTotal = leitor.GetDecimal("vl_total"),
                IdUsuario = leitor.GetInt32("co_usuario"),
                IdSituacaoPedido = leitor.GetInt32("co_situacao_pedido"),
            });
        }

        return pedidos;
    }
}
