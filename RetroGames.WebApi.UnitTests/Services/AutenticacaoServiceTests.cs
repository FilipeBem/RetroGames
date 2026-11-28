using Microsoft.AspNetCore.Identity;
using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
using Xunit;

namespace RetroGames.WebApi.UnitTests.Services;

/// <summary>Testes do cadastro de cliente (C01) no AutenticacaoService. Sem banco: repositório e hasher são mocks.</summary>
public class AutenticacaoServiceTests
{
    private readonly Mock<IUsuarioRepository> _usuarios = new();
    private readonly Mock<IRepositorySet> _repositorio = new();
    private readonly Mock<IPasswordHasher<Usuario>> _hasher = new();

    public AutenticacaoServiceTests()
    {
        _repositorio.SetupGet(r => r.Usuario).Returns(_usuarios.Object);
        _hasher.Setup(h => h.HashPassword(It.IsAny<Usuario>(), It.IsAny<string>())).Returns("HASH-GERADO");
    }

    private AutenticacaoService CriarService() => new(_repositorio.Object, _hasher.Object);

    [Fact]
    public async Task CadastrarCliente_EmailJaCadastrado_LancaEmailJaCadastradoENaoGrava()
    {
        // Arrange
        _usuarios.Setup(u => u.BuscarPorEmailAsync("ana@exemplo.com")).ReturnsAsync(new Usuario { Id = 1 });
        var service = CriarService();

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => service.CadastrarClienteAsync("Ana", "ana@exemplo.com", "senha-forte-1"));

        // Assert
        Assert.Equal(BusinessErrors.EmailJaCadastrado.Code, erro.Erro.Code);
        Assert.Equal(106, erro.Erro.Code);
        _usuarios.Verify(u => u.InserirAsync(It.IsAny<Usuario>()), Times.Never);
    }

    [Fact]
    public async Task CadastrarCliente_RepositorioLancaDuplicado_LancaEmailJaCadastrado()
    {
        // Arrange: duas pessoas cadastrando o mesmo e-mail ao mesmo tempo; o UNIQUE do banco recusa a segunda
        _usuarios.Setup(u => u.BuscarPorEmailAsync(It.IsAny<string>())).ReturnsAsync((Usuario?)null);
        _usuarios.Setup(u => u.InserirAsync(It.IsAny<Usuario>())).ThrowsAsync(new RegistroDuplicadoException());
        var service = CriarService();

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => service.CadastrarClienteAsync("Ana", "ana@exemplo.com", "senha-forte-1"));

        // Assert
        Assert.Equal(BusinessErrors.EmailJaCadastrado.Code, erro.Erro.Code);
    }

    [Fact]
    public async Task CadastrarCliente_DadosValidos_GravaClienteAtivoComSenhaEmHash()
    {
        // Arrange
        _usuarios.Setup(u => u.BuscarPorEmailAsync(It.IsAny<string>())).ReturnsAsync((Usuario?)null);
        _usuarios.Setup(u => u.InserirAsync(It.IsAny<Usuario>())).ReturnsAsync(42);
        var service = CriarService();
        var antes = DateTime.UtcNow;

        // Act
        var cliente = await service.CadastrarClienteAsync("  Ana Souza  ", "  ana@exemplo.com  ", "senha-forte-1");

        // Assert: perfil Cliente, ativo, nome e e-mail sem espaços, id gerado pelo banco
        Assert.Equal(42, cliente.Id);
        Assert.Equal("Ana Souza", cliente.Nome);
        Assert.Equal("ana@exemplo.com", cliente.Email);
        Assert.Equal(PerfilIds.Cliente, cliente.IdPerfil);
        Assert.True(cliente.Ativo);
        Assert.True(cliente.DataCadastro >= antes);

        // RS04: só o hash é guardado, nunca a senha
        Assert.Equal("HASH-GERADO", cliente.SenhaHash);
        Assert.NotEqual("senha-forte-1", cliente.SenhaHash);
        _usuarios.Verify(u => u.InserirAsync(It.Is<Usuario>(x =>
            x.SenhaHash == "HASH-GERADO" && x.IdPerfil == PerfilIds.Cliente && x.Ativo)), Times.Once);
    }
}
