using System.Globalization;
using System.Linq.Expressions;
using System.Reflection;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Restaurante.Domain;
using Restaurante.Infrastructure.Persistence;

namespace Restaurante.Api;

[ApiController]
public abstract class CrudController<T>(AppDbContext db, IValidator<T> validador) : ControllerBase
    where T : class, IEntidad
{
    [HttpGet]
    public async Task<ActionResult<List<T>>> Listar(CancellationToken ct)
    {
        var consulta = Filtrar(db.Set<T>().AsNoTracking());
        return await consulta.OrderBy(x => x.Id).ToListAsync(ct);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<T>> Obtener(int id, CancellationToken ct)
    {
        var entidad = await db.Set<T>().AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entidad is null)
        {
            return NotFound();
        }
        return entidad;
    }

    [HttpPost]
    public async Task<ActionResult<T>> Crear(T entidad, CancellationToken ct)
    {
        entidad.Id = 0;
        var problema = await Validar(entidad, ct);
        if (problema is not null)
        {
            return problema;
        }
        db.Set<T>().Add(entidad);
        return await Guardar(entidad, ct);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<T>> Actualizar(int id, T entidad, CancellationToken ct)
    {
        entidad.Id = id;
        if (!await db.Set<T>().AnyAsync(x => x.Id == id, ct))
        {
            return NotFound();
        }
        var problema = await Validar(entidad, ct);
        if (problema is not null)
        {
            return problema;
        }
        db.Set<T>().Update(entidad);
        return await Guardar(entidad, ct);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id, CancellationToken ct)
    {
        var entidad = await db.Set<T>().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entidad is null)
        {
            return NotFound();
        }
        db.Set<T>().Remove(entidad);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "No se puede eliminar: tiene registros relacionados." });
        }
        return NoContent();
    }

    private async Task<ActionResult<T>> Guardar(T entidad, CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "No se pudo guardar: hay un dato duplicado o una relacion invalida." });
        }
        return entidad;
    }

    private async Task<ActionResult?> Validar(T entidad, CancellationToken ct)
    {
        var resultado = await validador.ValidateAsync(entidad, ct);
        if (resultado.IsValid)
        {
            return null;
        }
        var errores = resultado.Errors
            .GroupBy(e => e.PropertyName)
            .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray());
        return BadRequest(new { errors = errores });
    }

    private IQueryable<T> Filtrar(IQueryable<T> consulta)
    {
        foreach (var par in Request.Query)
        {
            var propiedad = typeof(T).GetProperty(par.Key, BindingFlags.Public | BindingFlags.Instance | BindingFlags.IgnoreCase);
            if (propiedad is null)
            {
                continue;
            }

            var tipo = Nullable.GetUnderlyingType(propiedad.PropertyType) ?? propiedad.PropertyType;
            object? valor;
            try
            {
                valor = Convert.ChangeType(par.Value.ToString(), tipo, CultureInfo.InvariantCulture);
            }
            catch (Exception)
            {
                continue;
            }

            var x = Expression.Parameter(typeof(T), "x");
            var igual = Expression.Equal(
                Expression.Property(x, propiedad),
                Expression.Convert(Expression.Constant(valor), propiedad.PropertyType));
            consulta = consulta.Where(Expression.Lambda<Func<T, bool>>(igual, x));
        }
        return consulta;
    }
}
