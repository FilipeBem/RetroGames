using Microsoft.Extensions.FileProviders;

namespace RetroGames.WebApi.Configuration;

/// <summary>
/// Versão web: a API serve a página inicial (index.html da raiz do repositório) e o front-end já compilado
/// (retrogames.web/dist). Front e API ficam na mesma origem, o que dispensa CORS e mantém o cookie
/// SameSite=Strict funcionando. Só são expostos esses dois itens: o resto do repositório (.env, código) não é servido.
/// </summary>
public static class FrontEstaticoConfig
{
    public static void UseFrontEstatico(this WebApplication app)
    {
        var raiz = LocalizarRaizDoRepositorio(Directory.GetCurrentDirectory())
                   ?? LocalizarRaizDoRepositorio(AppContext.BaseDirectory);
        if (raiz is null)
        {
            return;
        }

        var pastaDist = Path.Combine(raiz, "retrogames.web", "dist");
        if (Directory.Exists(pastaDist))
        {
            // http://localhost:5080/retrogames.web/dist/index.html
            app.UseStaticFiles(new StaticFileOptions
            {
                FileProvider = new PhysicalFileProvider(pastaDist),
                RequestPath = "/retrogames.web/dist",
            });
        }

        var paginaInicial = Path.Combine(raiz, "index.html");
        if (File.Exists(paginaInicial))
        {
            // http://localhost:5080/  (a página com o botão ENTRAR)
            app.MapGet("/", async () => Results.Content(await File.ReadAllTextAsync(paginaInicial), "text/html; charset=utf-8"))
                .AllowAnonymous();
        }
    }

    // Sobe as pastas até achar a que tem retrogames.web (a raiz do repositório), como o .env faz com o TraversePath.
    private static string? LocalizarRaizDoRepositorio(string inicio)
    {
        var pasta = new DirectoryInfo(inicio);
        while (pasta is not null)
        {
            if (Directory.Exists(Path.Combine(pasta.FullName, "retrogames.web")))
            {
                return pasta.FullName;
            }

            pasta = pasta.Parent;
        }

        return null;
    }
}
