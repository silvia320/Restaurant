namespace Restaurante.Domain.Entities;

public class OrdenDetalle : IEntidad
{
    public int Id { get; set; }
    public int OrdenId { get; set; }
    public int MenuId { get; set; }
    public int Cantidad { get; set; } = 1;
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }
}
