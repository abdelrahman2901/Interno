namespace E_Commerce_Interno.Domain.DTO.OrderItemsDTO
{
    public class OrderItemResponse
    {
        public Guid OrderItemID { get; set; }
        public int Quantity { get; set; }
        public OrderItemProductResponse Product { get; set; }
    }
}
