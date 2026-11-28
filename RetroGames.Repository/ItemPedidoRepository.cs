using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class ItemPedidoRepository : RepositoryBase, IItemPedidoRepository
{
    public ItemPedidoRepository(RepositoryConfig config) : base(config)
    {
    }

    public async Task<int> InserirAsync(ItemPedido item)
    {
        const string sql = @"INSERT INTO tb_item_pedido (qt_item, vl_unitario, co_pedido, co_jogo)
                             VALUES (@quantidade, @valorUnitario, @idPedido, @idJogo)";

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@quantidade", item.Quantidade);
        AdicionarParametro(comando, "@valorUnitario", item.ValorUnitario);
        AdicionarParametro(comando, "@idPedido", item.IdPedido);
        AdicionarParametro(comando, "@idJogo", item.IdJogo);
        await ExecutarGravacaoAsync(comando);

        return (int)comando.LastInsertedId;
    }

    public async Task<IReadOnlyList<ItemPedido>> ListarPorPedidosAsync(IReadOnlyCollection<int> idsPedidos)
    {
        var itens = new List<ItemPedido>();
        if (idsPedidos.Count == 0)
        {
            return itens;
        }

        // Só os nomes dos parâmetros (@idPedido0, @idPedido1...) são montados; os valores entram como parâmetro.
        var nomes = idsPedidos.Select((_, indice) => $"@idPedido{indice}").ToList();
        var sql = "SELECT co_seq_item_pedido, qt_item, vl_unitario, co_pedido, co_jogo FROM tb_item_pedido " +
                  $"WHERE co_pedido IN ({string.Join(", ", nomes)}) ORDER BY co_pedido, co_seq_item_pedido";

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        var indiceParametro = 0;
        foreach (var id in idsPedidos)
        {
            AdicionarParametro(comando, nomes[indiceParametro++], id);
        }

        await using var leitor = (MySqlDataReader)await comando.ExecuteReaderAsync();
        while (await leitor.ReadAsync())
        {
            itens.Add(new ItemPedido
            {
                Id = leitor.GetInt32("co_seq_item_pedido"),
                Quantidade = leitor.GetInt32("qt_item"),
                ValorUnitario = leitor.GetDecimal("vl_unitario"),
                IdPedido = leitor.GetInt32("co_pedido"),
                IdJogo = leitor.GetInt32("co_jogo"),
            });
        }

        return itens;
    }
}
