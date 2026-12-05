namespace E_Commerce_Inerno.Core.Features.Orders.Query.GetAllOrdersQ.Models
{
    public class GetAllOrderResponse
    {
        public int TotalOrders { get; set; }
        public int TotalDeliveredOrders { get; set; }
        public int TotalShippedOrders { get; set; }
        public int TotalCancelledOrders { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal TotalProfit { get; set; }
        public List<GetAllORdersList> Orders { get; set; } = [];
    }
}
