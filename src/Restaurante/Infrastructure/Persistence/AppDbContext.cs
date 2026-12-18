using Microsoft.EntityFrameworkCore;
using Restaurante.Domain.Entities;

namespace Restaurante.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Menu> Menus => Set<Menu>();
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Orden> Ordenes => Set<Orden>();
    public DbSet<OrdenDetalle> OrdenDetalles => Set<OrdenDetalle>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Menu>(e =>
        {
            e.ToTable("menus");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("menu_id");
            e.Property(x => x.Nombre).HasColumnName("nombre").HasMaxLength(100).IsRequired();
            e.Property(x => x.Descripcion).HasColumnName("descripcion").HasMaxLength(250);
            e.Property(x => x.Precio).HasColumnName("precio").HasPrecision(10, 2);
            e.Property(x => x.Disponible).HasColumnName("disponible");
        });

        modelBuilder.Entity<Cliente>(e =>
        {
            e.ToTable("clientes");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("cliente_id");
            e.Property(x => x.Nombre).HasColumnName("nombre").HasMaxLength(80).IsRequired();
            e.Property(x => x.Apellido).HasColumnName("apellido").HasMaxLength(80).IsRequired();
            e.Property(x => x.Email).HasColumnName("email").HasMaxLength(120).IsRequired();
            e.Property(x => x.Telefono).HasColumnName("telefono").HasMaxLength(20);
            e.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<Orden>(e =>
        {
            e.ToTable("ordenes");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("orden_id");
            e.Property(x => x.ClienteId).HasColumnName("cliente_id");
            e.Property(x => x.Fecha).HasColumnName("fecha").HasColumnType("date");
            e.Property(x => x.Estado).HasColumnName("estado").HasMaxLength(20).IsRequired();
            e.Property(x => x.Total).HasColumnName("total").HasPrecision(12, 2);
            e.HasOne<Cliente>().WithMany().HasForeignKey(x => x.ClienteId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<OrdenDetalle>(e =>
        {
            e.ToTable("orden_detalle");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("orden_detalle_id");
            e.Property(x => x.OrdenId).HasColumnName("orden_id");
            e.Property(x => x.MenuId).HasColumnName("menu_id");
            e.Property(x => x.Cantidad).HasColumnName("cantidad");
            e.Property(x => x.PrecioUnitario).HasColumnName("precio_unitario").HasPrecision(10, 2);
            e.Property(x => x.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2);
            e.HasOne<Orden>().WithMany().HasForeignKey(x => x.OrdenId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne<Menu>().WithMany().HasForeignKey(x => x.MenuId).OnDelete(DeleteBehavior.Restrict);
        });
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var lineas = ChangeTracker.Entries<OrdenDetalle>()
            .Where(e => e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted)
            .ToList();

        foreach (var linea in lineas.Where(e => e.State != EntityState.Deleted))
        {
            linea.Entity.Subtotal = Math.Round(linea.Entity.Cantidad * linea.Entity.PrecioUnitario, 2, MidpointRounding.AwayFromZero);
        }

        var ordenesModificadas = ChangeTracker.Entries<Orden>()
            .Where(e => e.State == EntityState.Modified)
            .Select(e => e.Entity.Id);

        var afectadas = lineas
            .Select(e => e.Entity.OrdenId)
            .Concat(ordenesModificadas)
            .Distinct()
            .ToList();

        var filas = await base.SaveChangesAsync(cancellationToken);

        foreach (var ordenId in afectadas)
        {
            await RecalcularTotalAsync(ordenId, cancellationToken);
        }

        return filas;
    }

    private async Task RecalcularTotalAsync(int ordenId, CancellationToken ct)
    {
        var total = (await Set<OrdenDetalle>()
            .Where(x => x.OrdenId == ordenId)
            .SumAsync(x => (decimal?)x.Subtotal, ct)) ?? 0m;

        await Set<Orden>()
            .Where(x => x.Id == ordenId)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Total, total), ct);

        var rastreada = ChangeTracker.Entries<Orden>().FirstOrDefault(e => e.Entity.Id == ordenId);
        if (rastreada is not null)
        {
            await rastreada.ReloadAsync(ct);
        }
    }
}
