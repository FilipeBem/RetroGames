namespace RetroGames.WebApi.ApiModels;

/// <summary>Entrada do cadastro de cliente (C01). O perfil nunca vem do cliente: é sempre Cliente.</summary>
public class CadastrarClienteRequestApiModel
{
    public string Nome { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Senha { get; set; } = string.Empty;
}
