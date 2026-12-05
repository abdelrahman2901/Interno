namespace E_Commerce_Interno.Domain.DTO.OrderItemsDTO
{
    public class OrderItemProductResponse
    {
        public Guid ProductID { get; set; }
        public string ProductName { get; set; }
        public decimal Price { get; set; }
        public decimal? SalePrice { get; set; }
        public string? SizeName { get; set; }
        public string? ColorName { get; set; }
        public string ProductImageUrl { get; set; }
    }
}
