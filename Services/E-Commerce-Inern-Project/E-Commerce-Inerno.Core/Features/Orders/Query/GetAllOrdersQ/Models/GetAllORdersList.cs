using E_Commerce_Interno.Domain.Enums;

namespace E_Commerce_Inerno.Core.Features.Orders.Query.GetAllOrdersQ.Models
{
    public class GetAllORdersList
    {
        public Guid OrderID { get; set; }
        public int OrderItemsCount { get; set; }
        public string PaymentMethod { get; set; }
        public string UserName { get; set; }
        public string UserEmail { get; set; }
        public string OrderNumber { get; set; } // e.g., "ORD-2024-001"
        public DateTime OrderDate { get; set; }
        public decimal Subtotal { get; set; } = decimal.Zero;
        public decimal DiscountAmount { get; set; } = decimal.Zero;
        public decimal TotalAmount { get; set; } = decimal.Zero;
        public OrderStatus OrderStatus { get; set; } = OrderStatus.Processing;
    }
}
