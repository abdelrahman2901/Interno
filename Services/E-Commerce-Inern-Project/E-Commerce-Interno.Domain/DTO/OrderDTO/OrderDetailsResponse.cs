using E_Commerce_Interno.Domain.DTO.AddressDTO;
using E_Commerce_Interno.Domain.DTO.OrderItemsDTO;
using E_Commerce_Interno.Domain.DTO.ShippingCostsDTO;
using E_Commerce_Interno.Domain.Enums;

namespace E_Commerce_Interno.Domain.DTO.OrderDTO
{
    public class OrderDetailsResponse
    {
        public Guid OrderID { get; set; }
        public Guid UserID { get; set; }
        public string OrderNumber { get; set; }
        public DateTime OrderDate { get; set; }
        public OrderStatus OrderStatus { get; set; }
        public string PaymentMethod { get; set; }
        public string UserName { get; set; }
        public string UserEmail { get; set; }
        public OrderAddressResponse? Address { get; set; }
        public decimal Subtotal { get; set; }
        public decimal DiscountAmount { get; set; }
        public OrderShippingResponse? ShippingCosts { get; set; }
        public decimal TotalAmount { get; set; }
        public IEnumerable<OrderItemResponse> OrderItems { get; set; }
    }
}
