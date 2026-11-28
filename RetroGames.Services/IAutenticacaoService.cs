using RetroGames.Model.Model;

namespace RetroGames.Services;

public interface IAutenticacaoService
{
    /// <summary>
    /// Devolve o usuário se e-mail e senha conferem. Devolve nulo, sem distinguir o motivo, se o e-mail
    /// não existe, a senha não confere ou o usuário está inativo.
    /// </summary>
    Task<Usuario?> AutenticarAsync(string email, string senha);

    /// <summary>
    /// C01: cria um usuário ativo com perfil Cliente e senha em hash. E-mail já usado lança EMAIL_JA_CADASTRADO.
    /// Devolve o usuário com o id gerado.
    /// </summary>
    Task<Usuario> CadastrarClienteAsync(string nome, string email, string senha);

    /// <summary>Cria o administrador inicial se ainda não houver nenhum administrador.</summary>
    Task GarantirAdministradorInicialAsync(string? email, string? senha);
}
