using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Restaurante.Domain.Entities;
using Restaurante.Infrastructure.Persistence;

namespace Restaurante.Api;

[Route("api/menu")]
public class MenuController(AppDbContext db, IValidator<Menu> validador) : CrudController<Menu>(db, validador)
{
}

[Route("api/cliente")]
public class ClienteController(AppDbContext db, IValidator<Cliente> validador) : CrudController<Cliente>(db, validador)
{
}

[Route("api/orden")]
public class OrdenController(AppDbContext db, IValidator<Orden> validador) : CrudController<Orden>(db, validador)
{
}

[Route("api/orden-detalle")]
public class OrdenDetalleController(AppDbContext db, IValidator<OrdenDetalle> validador) : CrudController<OrdenDetalle>(db, validador)
{
}
