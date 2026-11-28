using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators;

/// <summary>Só formato: o que depende do banco (jogo existe, estoque) é regra de negócio, no PedidoService.</summary>
public class CriarPedidoRequestValidator : AbstractValidator<CriarPedidoRequestApiModel>
{
    public CriarPedidoRequestValidator()
    {
        RuleFor(x => x.Itens)
            .NotEmpty().WithMessage("O pedido deve ter ao menos um item.");

        RuleForEach(x => x.Itens)
            .NotNull().WithMessage("Item inválido.")
            .SetValidator(new ItemPedidoRequestValidator());

        // Um jogo aparece uma só vez em cada pedido (UNIQUE no banco).
        RuleFor(x => x.Itens)
            .Must(itens => itens.Where(i => i is not null).Select(i => i.IdJogo).Distinct().Count()
                           == itens.Count(i => i is not null))
            .WithMessage("Cada jogo deve aparecer uma só vez no pedido.");
    }
}

public class ItemPedidoRequestValidator : AbstractValidator<ItemPedidoRequestApiModel>
{
    public ItemPedidoRequestValidator()
    {
        RuleFor(x => x.IdJogo)
            .GreaterThan(0).WithMessage("Informe o jogo.");
        RuleFor(x => x.Quantidade)
            .InclusiveBetween(1, 10).WithMessage("A quantidade deve ser de 1 a 10.");
    }
}
