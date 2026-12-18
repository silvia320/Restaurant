using Microsoft.EntityFrameworkCore;
using Restaurante.Domain.Entities;

namespace Restaurante.Infrastructure.Persistence;

public static class DatosIniciales
{
    public static async Task CargarAsync(AppDbContext db)
    {
        await db.Database.EnsureCreatedAsync();

        if (await db.Menus.AnyAsync())
        {
            return;
        }

        db.Menus.AddRange(
            new Menu { Nombre = "Ceviche de camaron", Descripcion = "Camarones frescos marinados en limon con cebolla morada y cilantro", Precio = 8.50m },
            new Menu { Nombre = "Empanadas de queso", Descripcion = "Cuatro empanadas fritas rellenas de queso fundido", Precio = 4.00m },
            new Menu { Nombre = "Sopa del dia", Descripcion = "Caldo casero con verduras de temporada", Precio = 3.75m },
            new Menu { Nombre = "Ensalada cesar", Descripcion = "Lechuga romana, pollo a la parrilla, crutones y aderezo cesar", Precio = 6.25m },
            new Menu { Nombre = "Lomo a la parrilla", Descripcion = "Corte de res con papas rusticas y ensalada fresca", Precio = 14.90m },
            new Menu { Nombre = "Pollo al horno", Descripcion = "Medio pollo con arroz y menestra de lentejas", Precio = 9.80m },
            new Menu { Nombre = "Pasta alfredo", Descripcion = "Fettuccine en salsa cremosa de queso parmesano", Precio = 8.90m },
            new Menu { Nombre = "Tilapia frita", Descripcion = "Pescado entero con patacones y ensalada", Precio = 11.50m, Disponible = false },
            new Menu { Nombre = "Tres leches", Descripcion = "Bizcocho humedo banado en leche con crema chantilly", Precio = 3.50m },
            new Menu { Nombre = "Limonada natural", Descripcion = "Jarra individual de limonada con hielo", Precio = 2.00m });

        db.Clientes.AddRange(
            new Cliente { Nombre = "Maria", Apellido = "Gonzalez", Email = "maria.gonzalez@correo.com", Telefono = "0991234567" },
            new Cliente { Nombre = "Carlos", Apellido = "Mendoza", Email = "carlos.mendoza@correo.com", Telefono = "0987654321" },
            new Cliente { Nombre = "Lucia", Apellido = "Fernandez", Email = "lucia.fernandez@correo.com", Telefono = "0974561230" },
            new Cliente { Nombre = "Andres", Apellido = "Paredes", Email = "andres.paredes@correo.com", Telefono = "0963217894" },
            new Cliente { Nombre = "Sofia", Apellido = "Ramirez", Email = "sofia.ramirez@correo.com" });

        await db.SaveChangesAsync();

        var menus = await db.Menus.OrderBy(x => x.Id).ToListAsync();
        var clientes = await db.Clientes.OrderBy(x => x.Id).ToListAsync();
        var hoy = DateOnly.FromDateTime(DateTime.Today);

        db.Ordenes.AddRange(
            new Orden { ClienteId = clientes[0].Id, Fecha = hoy, Estado = "PAGADA" },
            new Orden { ClienteId = clientes[1].Id, Fecha = hoy, Estado = "PENDIENTE" },
            new Orden { ClienteId = clientes[2].Id, Fecha = hoy, Estado = "PREPARANDO" });

        await db.SaveChangesAsync();

        var ordenes = await db.Ordenes.OrderBy(x => x.Id).ToListAsync();

        db.OrdenDetalles.AddRange(
            new OrdenDetalle { OrdenId = ordenes[0].Id, MenuId = menus[0].Id, Cantidad = 2, PrecioUnitario = menus[0].Precio },
            new OrdenDetalle { OrdenId = ordenes[0].Id, MenuId = menus[8].Id, Cantidad = 1, PrecioUnitario = menus[8].Precio },
            new OrdenDetalle { OrdenId = ordenes[1].Id, MenuId = menus[4].Id, Cantidad = 1, PrecioUnitario = menus[4].Precio },
            new OrdenDetalle { OrdenId = ordenes[1].Id, MenuId = menus[9].Id, Cantidad = 2, PrecioUnitario = menus[9].Precio },
            new OrdenDetalle { OrdenId = ordenes[2].Id, MenuId = menus[6].Id, Cantidad = 1, PrecioUnitario = menus[6].Precio },
            new OrdenDetalle { OrdenId = ordenes[2].Id, MenuId = menus[2].Id, Cantidad = 1, PrecioUnitario = menus[2].Precio },
            new OrdenDetalle { OrdenId = ordenes[2].Id, MenuId = menus[1].Id, Cantidad = 1, PrecioUnitario = menus[1].Precio });

        await db.SaveChangesAsync();
    }
}
