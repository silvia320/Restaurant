using FluentValidation;
using Restaurante.Domain.Entities;

namespace Restaurante.Application.Validators;

public class ClienteValidator : AbstractValidator<Cliente>
{
    public ClienteValidator()
    {
        RuleFor(x => x.Nombre).NotEmpty().WithMessage("El nombre es obligatorio.").MaximumLength(80);
        RuleFor(x => x.Apellido).NotEmpty().WithMessage("El apellido es obligatorio.").MaximumLength(80);
        RuleFor(x => x.Email).NotEmpty().WithMessage("El correo es obligatorio.")
            .EmailAddress().WithMessage("El correo no es valido.")
            .MaximumLength(120);
        RuleFor(x => x.Telefono).MaximumLength(20);
    }
}
