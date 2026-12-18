using FluentValidation;
using Restaurante.Domain.Entities;

namespace Restaurante.Application.Validators;

public class OrdenDetalleValidator : AbstractValidator<OrdenDetalle>
{
    public OrdenDetalleValidator()
    {
        RuleFor(x => x.OrdenId).GreaterThan(0).WithMessage("Elige una orden.");
        RuleFor(x => x.MenuId).GreaterThan(0).WithMessage("Elige un plato.");
        RuleFor(x => x.Cantidad).GreaterThan(0).WithMessage("La cantidad debe ser mayor a cero.");
        RuleFor(x => x.PrecioUnitario).GreaterThanOrEqualTo(0).WithMessage("El precio no puede ser negativo.");
    }
}
