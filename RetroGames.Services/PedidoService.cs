using System.Transactions;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class PedidoService : IPedidoService
{
    private readonly IRepositorySet _repositorio;
    private readonly IUsuarioAtualService _usuarioAtual;

    public PedidoService(IRepositorySet repositorio, IUsuarioAtualService usuarioAtual)
    {
        _repositorio = repositorio;
        _usuarioAtual = usuarioAtual;
    }

    public async Task<PedidoDetalheServiceModel> CriarAsync(IReadOnlyCollection<NovoItemPedidoServiceModel> itens)
    {
        var idUsuario = ObterIdUsuarioLogado();
        var pedido = new Pedido();
        Dictionary<int, Jogo> jogos;

        var transactionOptions = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted,
            Timeout = TransactionManager.DefaultTimeout,
        };
        using (var transactionScope = new TransactionScope(TransactionScopeOption.Required,
                   transactionOptions, TransactionScopeAsyncFlowOption.Enabled))
        {
            // O preço e o estoque vêm do banco, nunca do front-end.
            var idsJogos = itens.Select(i => i.IdJogo).Distinct().ToList();
            jogos = (await _repositorio.Jogo.ListarPorIdsAsync(idsJogos)).ToDictionary(j => j.Id);

            // Jogo inexistente ou inativo: nada é gravado.
            if (idsJogos.Any(id => !jogos.TryGetValue(id, out var jogo) || !jogo.Ativo))
            {
                throw new BusinessRuleException(BusinessErrors.JogoIndisponivel);
            }

            // Estoque insuficiente: a mensagem diz de qual jogo.
            foreach (var item in itens)
            {
                if (jogos[item.IdJogo].Estoque < item.Quantidade)
                {
                    throw EstoqueInsuficiente(jogos[item.IdJogo]);
                }
            }

            pedido.Data = DateTime.UtcNow;
            pedido.ValorTotal = itens.Sum(i => jogos[i.IdJogo].Preco * i.Quantidade);
            pedido.IdUsuario = idUsuario;
            pedido.IdSituacaoPedido = SituacaoPedidoIds.Pendente;
            pedido.Id = await _repositorio.Pedido.InserirAsync(pedido);

            foreach (var item in itens)
            {
                var jogo = jogos[item.IdJogo];

                await _repositorio.ItemPedido.InserirAsync(new ItemPedido
                {
                    IdPedido = pedido.Id,
                    IdJogo = jogo.Id,
                    Quantidade = item.Quantidade,
                    ValorUnitario = jogo.Preco, // preço no momento da compra
                });

                // O UPDATE só baixa se ainda houver estoque (outra compra pode ter chegado antes).
                // Se não baixou, a exceção sai do bloco sem Complete(): o pedido e os itens são desfeitos.
                if (!await _repositorio.Jogo.BaixarEstoqueAsync(jogo.Id, item.Quantidade))
                {
                    throw EstoqueInsuficiente(jogo);
                }
            }

            transactionScope.Complete();
        }

        var situacoes = (await _repositorio.SituacaoPedido.ListarAsync()).ToDictionary(s => s.Id);
        var itensGravados = itens
            .Select(i => new ItemPedido
            {
                IdPedido = pedido.Id,
                IdJogo = i.IdJogo,
                Quantidade = i.Quantidade,
                ValorUnitario = jogos[i.IdJogo].Preco,
            })
            .ToList();

        return MontarDetalhe(pedido, itensGravados, jogos, situacoes);
    }

    public async Task<IReadOnlyList<PedidoDetalheServiceModel>> ListarMeusAsync()
    {
        var idUsuario = ObterIdUsuarioLogado();

        // Só os pedidos do usuário logado: o id vem da sessão, nunca de um parâmetro da requisição.
        var pedidos = await _repositorio.Pedido.ListarPorUsuarioAsync(idUsuario);
        if (pedidos.Count == 0)
        {
            return new List<PedidoDetalheServiceModel>();
        }

        // Quatro consultas, qualquer que seja o número de pedidos: nunca uma por pedido.
        var itens = await _repositorio.ItemPedido.ListarPorPedidosAsync(pedidos.Select(p => p.Id).ToList());
        var jogos = (await _repositorio.Jogo.ListarPorIdsAsync(itens.Select(i => i.IdJogo).Distinct().ToList()))
            .ToDictionary(j => j.Id);
        var situacoes = (await _repositorio.SituacaoPedido.ListarAsync()).ToDictionary(s => s.Id);

        var itensPorPedido = itens.GroupBy(i => i.IdPedido).ToDictionary(g => g.Key, g => g.ToList());

        // A ordem (mais recente primeiro) vem do Repository e é mantida.
        return pedidos
            .Select(p => MontarDetalhe(
                p,
                itensPorPedido.TryGetValue(p.Id, out var lista) ? lista : new List<ItemPedido>(),
                jogos,
                situacoes))
            .ToList();
    }

    private int ObterIdUsuarioLogado() =>
        _usuarioAtual.Id ?? throw new InvalidOperationException("Operação de pedido sem usuário logado.");

    private static BusinessRuleException EstoqueInsuficiente(Jogo jogo) =>
        new(BusinessErrors.EstoqueInsuficiente with { Message = $"Estoque insuficiente para {jogo.Nome}." });

    private static PedidoDetalheServiceModel MontarDetalhe(
        Pedido pedido,
        IReadOnlyList<ItemPedido> itens,
        IReadOnlyDictionary<int, Jogo> jogos,
        IReadOnlyDictionary<int, SituacaoPedido> situacoes) => new()
    {
        Pedido = pedido,
        DescricaoSituacao = situacoes.TryGetValue(pedido.IdSituacaoPedido, out var situacao)
            ? situacao.Descricao
            : string.Empty,
        Itens = itens
            .Select(i => new ItemPedidoDetalheServiceModel
            {
                Item = i,
                NomeJogo = jogos.TryGetValue(i.IdJogo, out var jogo) ? jogo.Nome : string.Empty,
            })
            .ToList(),
    };
}
