using FluentValidation;
using Restaurante.Domain.Entities;

namespace Restaurante.Application.Validators;

public class OrdenValidator : AbstractValidator<Orden>
{
    private static readonly string[] Estados = ["PENDIENTE", "PREPARANDO", "SERVIDA", "PAGADA", "CANCELADA"];

    public OrdenValidator()
    {
        RuleFor(x => x.ClienteId).GreaterThan(0).WithMessage("Elige un cliente.");
        RuleFor(x => x.Estado).Must(e => Estados.Contains(e)).WithMessage("El estado no es valido.");
    }
}
