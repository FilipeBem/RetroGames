using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Mappers;

public static class PedidoMapper
{
    public static List<NovoItemPedidoServiceModel> ParaServiceModel(this CriarPedidoRequestApiModel request) =>
        request.Itens
            .Select(i => new NovoItemPedidoServiceModel { IdJogo = i.IdJogo, Quantidade = i.Quantidade })
            .ToList();

    public static ListarPedidoResponseApiModel ParaResponse(this PedidoDetalheServiceModel detalhe) => new()
    {
        Id = detalhe.Pedido.Id,
        // O banco guarda UTC sem informar o fuso; marcar como UTC faz o JSON sair com "Z" e o navegador converter.
        Data = DateTime.SpecifyKind(detalhe.Pedido.Data, DateTimeKind.Utc),
        ValorTotal = detalhe.Pedido.ValorTotal,
        IdSituacaoPedido = detalhe.Pedido.IdSituacaoPedido,
        DescricaoSituacao = detalhe.DescricaoSituacao,
        Itens = detalhe.Itens
            .Select(i => new ItemPedidoResponseApiModel
            {
                IdJogo = i.Item.IdJogo,
                NomeJogo = i.NomeJogo,
                Quantidade = i.Item.Quantidade,
                ValorUnitario = i.Item.ValorUnitario,
            })
            .ToList(),
    };
}
