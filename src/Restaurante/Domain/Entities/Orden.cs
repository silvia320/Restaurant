namespace Restaurante.Domain.Entities;

public class Orden : IEntidad
{
    public int Id { get; set; }
    public int ClienteId { get; set; }
    public DateOnly Fecha { get; set; } = DateOnly.FromDateTime(DateTime.Today);
    public string Estado { get; set; } = "PENDIENTE";
    public decimal Total { get; set; }
}
