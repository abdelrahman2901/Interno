namespace E_Commerce_Interno.Domain.DTO.AdminDTO
{
    public class AdminOverviewResponse
    {
        public int TotalUsers { get; set; }
        public int TotalOrders { get; set; }
        public decimal TotalRevenue { get; set; }
        //public decimal TotalProfit { get; set; }
        public int TotalProducts { get; set; }
    }
}
