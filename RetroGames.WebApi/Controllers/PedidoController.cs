using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Mappers;

namespace RetroGames.WebApi.Controllers;

/// <summary>
/// Pedidos do cliente. Sem [AllowAnonymous] e sem política própria: vale a política padrão (usuário logado).
/// Sem sessão, a API responde 401 com código 4.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PedidoController : ControllerBase
{
    private readonly IPedidoService _service;

    public PedidoController(IPedidoService service)
    {
        _service = service;
    }

    /// <summary>C04: finaliza a compra. Responde 201 com o pedido criado (situação Pendente).</summary>
    [HttpPost]
    public async Task<ActionResult<RetroGamesResponseApiModel<ListarPedidoResponseApiModel>>> Criar(
        CriarPedidoRequestApiModel request)
    {
        var criado = await _service.CriarAsync(request.ParaServiceModel());
        return Created("/api/Pedido/meus",
            new RetroGamesResponseApiModel<ListarPedidoResponseApiModel>(criado.ParaResponse()));
    }

    /// <summary>C05: pedidos do usuário logado, do mais recente para o mais antigo.</summary>
    [HttpGet("meus")]
    public async Task<ActionResult<RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>>> ListarMeus()
    {
        var pedidos = await _service.ListarMeusAsync();
        return Ok(new RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>(
            pedidos.Select(p => p.ParaResponse()).ToList()));
    }
}
