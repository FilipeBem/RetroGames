using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
using Xunit;

namespace RetroGames.WebApi.UnitTests.Services;

/// <summary>
/// Testes do PedidoService (C04 e C05). Nenhum teste usa o banco: todos os repositórios são mocks do Moq.
/// Nome dos testes: Metodo_Cenario_Resultado. Corpo: Arrange, Act, Assert.
/// </summary>
public class PedidoServiceTests
{
    private const int IdUsuarioLogado = 7;

    private readonly Mock<IJogoRepository> _jogos = new();
    private readonly Mock<IPedidoRepository> _pedidos = new();
    private readonly Mock<IItemPedidoRepository> _itens = new();
    private readonly Mock<ISituacaoPedidoRepository> _situacoes = new();
    private readonly Mock<IRepositorySet> _repositorio = new();
    private readonly Mock<IUsuarioAtualService> _usuarioAtual = new();

    public PedidoServiceTests()
    {
        _repositorio.SetupGet(r => r.Jogo).Returns(_jogos.Object);
        _repositorio.SetupGet(r => r.Pedido).Returns(_pedidos.Object);
        _repositorio.SetupGet(r => r.ItemPedido).Returns(_itens.Object);
        _repositorio.SetupGet(r => r.SituacaoPedido).Returns(_situacoes.Object);

        _usuarioAtual.SetupGet(u => u.EstaAutenticado).Returns(true);
        _usuarioAtual.SetupGet(u => u.Id).Returns(IdUsuarioLogado);

        _situacoes.Setup(s => s.ListarAsync()).ReturnsAsync(new List<SituacaoPedido>
        {
            new() { Id = SituacaoPedidoIds.Pendente, Descricao = "Pendente" },
            new() { Id = SituacaoPedidoIds.Pago, Descricao = "Pago" },
            new() { Id = SituacaoPedidoIds.Enviado, Descricao = "Enviado" },
            new() { Id = SituacaoPedidoIds.Cancelado, Descricao = "Cancelado" },
        });

        _pedidos.Setup(p => p.InserirAsync(It.IsAny<Pedido>())).ReturnsAsync(55);
        _itens.Setup(i => i.InserirAsync(It.IsAny<ItemPedido>())).ReturnsAsync(1);
        _jogos.Setup(j => j.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>())).ReturnsAsync(true);
    }

    private PedidoService CriarService() => new(_repositorio.Object, _usuarioAtual.Object);

    private static Jogo NovoJogo(int id, string nome, decimal preco, int estoque, bool ativo = true) => new()
    {
        Id = id,
        Nome = nome,
        Preco = preco,
        Estoque = estoque,
        Ativo = ativo,
    };

    private void JogosNoBanco(params Jogo[] jogos) =>
        _jogos.Setup(j => j.ListarPorIdsAsync(It.IsAny<IReadOnlyCollection<int>>()))
            .ReturnsAsync(jogos.ToList());

    private static NovoItemPedidoServiceModel Item(int idJogo, int quantidade) =>
        new() { IdJogo = idJogo, Quantidade = quantidade };

    private void NadaFoiGravado()
    {
        _pedidos.Verify(p => p.InserirAsync(It.IsAny<Pedido>()), Times.Never);
        _itens.Verify(i => i.InserirAsync(It.IsAny<ItemPedido>()), Times.Never);
        _jogos.Verify(j => j.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>()), Times.Never);
    }

    // ---------------------------------------------------------------- C04: finalizar compra

    [Fact]
    public async Task Criar_JogoInexistente_LancaJogoIndisponivel()
    {
        // Arrange: o banco não devolve o jogo 99
        JogosNoBanco();
        var service = CriarService();

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => service.CriarAsync(new[] { Item(99, 1) }));

        // Assert
        Assert.Equal(BusinessErrors.JogoIndisponivel.Code, erro.Erro.Code);
        Assert.Equal(110, erro.Erro.Code);
        NadaFoiGravado();
    }

    [Fact]
    public async Task Criar_JogoInativo_LancaJogoIndisponivel()
    {
        // Arrange
        JogosNoBanco(NovoJogo(1, "Tekken 3", 50m, 5, ativo: false));
        var service = CriarService();

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => service.CriarAsync(new[] { Item(1, 1) }));

        // Assert
        Assert.Equal(BusinessErrors.JogoIndisponivel.Code, erro.Erro.Code);
        NadaFoiGravado();
    }

    [Fact]
    public async Task Criar_UmJogoValidoEUmIndisponivel_NaoGravaNada()
    {
        // Arrange: o pedido tem dois itens e só o primeiro existe
        JogosNoBanco(NovoJogo(1, "Zelda", 100m, 5));
        var service = CriarService();

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => service.CriarAsync(new[] { Item(1, 1), Item(2, 1) }));

        // Assert: um item ruim recusa o pedido inteiro
        Assert.Equal(BusinessErrors.JogoIndisponivel.Code, erro.Erro.Code);
        NadaFoiGravado();
    }

    [Fact]
    public async Task Criar_QuantidadeMaiorQueEstoque_LancaEstoqueInsuficienteComNomeDoJogo()
    {
        // Arrange: só há 1 unidade e o cliente quer 2
        JogosNoBanco(NovoJogo(3, "Zelda", 100m, 1));
        var service = CriarService();

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => service.CriarAsync(new[] { Item(3, 2) }));

        // Assert
        Assert.Equal(BusinessErrors.EstoqueInsuficiente.Code, erro.Erro.Code);
        Assert.Equal(111, erro.Erro.Code);
        Assert.Equal(System.Net.HttpStatusCode.Conflict, erro.Erro.Status);
        Assert.Contains("Zelda", erro.Message);
        NadaFoiGravado();
    }

    [Fact]
    public async Task Criar_QuantidadeIgualAoEstoque_AceitaOPedido()
    {
        // Arrange: limite exato, 2 unidades pedidas e 2 em estoque
        JogosNoBanco(NovoJogo(3, "Zelda", 100m, 2));
        var service = CriarService();

        // Act
        var pedido = await service.CriarAsync(new[] { Item(3, 2) });

        // Assert
        Assert.Equal(55, pedido.Pedido.Id);
        _jogos.Verify(j => j.BaixarEstoqueAsync(3, 2), Times.Once);
    }

    [Fact]
    public async Task Criar_BaixaDeEstoqueNaoAfetaLinhas_LancaEstoqueInsuficiente()
    {
        // Arrange: na leitura havia estoque, mas outra compra levou tudo antes do UPDATE
        JogosNoBanco(NovoJogo(3, "Zelda", 100m, 1));
        _jogos.Setup(j => j.BaixarEstoqueAsync(3, 1)).ReturnsAsync(false);
        var service = CriarService();

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => service.CriarAsync(new[] { Item(3, 1) }));

        // Assert: o erro sai do bloco da transação sem Complete(), então o TransactionScope desfaz tudo
        Assert.Equal(BusinessErrors.EstoqueInsuficiente.Code, erro.Erro.Code);
    }

    [Fact]
    public async Task Criar_PedidoValido_GravaPedidoPendenteComTotalCalculadoPeloBanco()
    {
        // Arrange: preços e estoques vêm do banco; o pedido só informa jogo e quantidade
        JogosNoBanco(
            NovoJogo(1, "Zelda", 59.90m, 10),
            NovoJogo(2, "Mario", 30.00m, 4));
        var service = CriarService();
        var antes = DateTime.UtcNow;

        // Act
        var resultado = await service.CriarAsync(new[] { Item(1, 2), Item(2, 1) });

        // Assert: pedido Pendente, do usuário logado, com data em UTC e total = 2 x 59,90 + 1 x 30,00
        _pedidos.Verify(p => p.InserirAsync(It.Is<Pedido>(pedido =>
            pedido.IdUsuario == IdUsuarioLogado
            && pedido.IdSituacaoPedido == SituacaoPedidoIds.Pendente
            && pedido.ValorTotal == 149.80m
            && pedido.Data >= antes
            && pedido.Data <= DateTime.UtcNow
            && pedido.Data.Kind == DateTimeKind.Utc)), Times.Once);

        // Cada item guarda o preço do banco no momento da compra
        _itens.Verify(i => i.InserirAsync(It.Is<ItemPedido>(item =>
            item.IdPedido == 55 && item.IdJogo == 1 && item.Quantidade == 2 && item.ValorUnitario == 59.90m)), Times.Once);
        _itens.Verify(i => i.InserirAsync(It.Is<ItemPedido>(item =>
            item.IdPedido == 55 && item.IdJogo == 2 && item.Quantidade == 1 && item.ValorUnitario == 30.00m)), Times.Once);

        // O estoque é baixado jogo a jogo
        _jogos.Verify(j => j.BaixarEstoqueAsync(1, 2), Times.Once);
        _jogos.Verify(j => j.BaixarEstoqueAsync(2, 1), Times.Once);

        // O resultado já vem montado, com a situação e o nome dos jogos
        Assert.Equal(55, resultado.Pedido.Id);
        Assert.Equal(149.80m, resultado.Pedido.ValorTotal);
        Assert.Equal("Pendente", resultado.DescricaoSituacao);
        Assert.Equal(new[] { "Zelda", "Mario" }, resultado.Itens.Select(i => i.NomeJogo).ToArray());
    }

    [Fact]
    public async Task Criar_SemUsuarioLogado_LancaExcecaoENaoGravaNada()
    {
        // Arrange: a rota exige login, então isto só acontece se a configuração estiver errada
        _usuarioAtual.SetupGet(u => u.Id).Returns((int?)null);
        JogosNoBanco(NovoJogo(1, "Zelda", 100m, 5));
        var service = CriarService();

        // Act + Assert
        await Assert.ThrowsAsync<InvalidOperationException>(() => service.CriarAsync(new[] { Item(1, 1) }));
        NadaFoiGravado();
    }

    // ---------------------------------------------------------------- C05: meus pedidos

    [Fact]
    public async Task ListarMeus_UsuarioLogado_ConsultaSoOsPedidosDele()
    {
        // Arrange
        _pedidos.Setup(p => p.ListarPorUsuarioAsync(It.IsAny<int>())).ReturnsAsync(new List<Pedido>());
        var service = CriarService();

        // Act
        await service.ListarMeusAsync();

        // Assert: o id vem da sessão (IUsuarioAtualService), nunca de um parâmetro
        _pedidos.Verify(p => p.ListarPorUsuarioAsync(IdUsuarioLogado), Times.Once);
    }

    [Fact]
    public async Task ListarMeus_SemPedidos_DevolveListaVaziaESemConsultarItens()
    {
        // Arrange
        _pedidos.Setup(p => p.ListarPorUsuarioAsync(IdUsuarioLogado)).ReturnsAsync(new List<Pedido>());
        var service = CriarService();

        // Act
        var resultado = await service.ListarMeusAsync();

        // Assert
        Assert.Empty(resultado);
        _itens.Verify(i => i.ListarPorPedidosAsync(It.IsAny<IReadOnlyCollection<int>>()), Times.Never);
    }

    [Fact]
    public async Task ListarMeus_ComPedidos_MontaSituacaoEItensMantendoAOrdemDoRepository()
    {
        // Arrange: o Repository entrega o mais recente primeiro (pedido 20, depois o 10)
        _pedidos.Setup(p => p.ListarPorUsuarioAsync(IdUsuarioLogado)).ReturnsAsync(new List<Pedido>
        {
            new() { Id = 20, ValorTotal = 90m, IdUsuario = IdUsuarioLogado, IdSituacaoPedido = SituacaoPedidoIds.Pago },
            new() { Id = 10, ValorTotal = 30m, IdUsuario = IdUsuarioLogado, IdSituacaoPedido = SituacaoPedidoIds.Pendente },
        });
        _itens.Setup(i => i.ListarPorPedidosAsync(It.IsAny<IReadOnlyCollection<int>>())).ReturnsAsync(new List<ItemPedido>
        {
            new() { Id = 1, IdPedido = 10, IdJogo = 2, Quantidade = 1, ValorUnitario = 30m },
            new() { Id = 2, IdPedido = 20, IdJogo = 1, Quantidade = 3, ValorUnitario = 30m },
        });
        JogosNoBanco(NovoJogo(1, "Zelda", 30m, 5), NovoJogo(2, "Mario", 30m, 5, ativo: false));
        var service = CriarService();

        // Act
        var resultado = await service.ListarMeusAsync();

        // Assert
        Assert.Equal(new[] { 20, 10 }, resultado.Select(r => r.Pedido.Id).ToArray());
        Assert.Equal("Pago", resultado[0].DescricaoSituacao);
        Assert.Equal("Pendente", resultado[1].DescricaoSituacao);
        Assert.Equal("Zelda", resultado[0].Itens.Single().NomeJogo);
        Assert.Equal(3, resultado[0].Itens.Single().Item.Quantidade);
        // jogo inativo continua aparecendo no histórico do pedido
        Assert.Equal("Mario", resultado[1].Itens.Single().NomeJogo);
        Assert.Equal(30m, resultado[1].Itens.Single().Item.ValorUnitario);
    }
}
