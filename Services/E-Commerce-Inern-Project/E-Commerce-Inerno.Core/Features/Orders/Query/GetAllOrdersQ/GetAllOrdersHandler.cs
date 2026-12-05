using E_Commerce_Inerno.Core.Features.Orders.Query.GetAllOrdersQ.Models;
using E_Commerce_Inerno.Core.RepositoryContracts.IOrdersRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace E_Commerce_Inerno.Core.Features.Orders.Query.GetAllOrdersQ
{
    public class GetAllOrdersHandler : IRequestHandler<GetAllOrdersQuery, Result<GetAllOrderResponse>>
    {
        private readonly IOrdersRepository _ordersRepository;

        public GetAllOrdersHandler(IOrdersRepository ordersRepository)
        {
            _ordersRepository = ordersRepository;
        }

        public async Task<Result<GetAllOrderResponse>> Handle(GetAllOrdersQuery request, CancellationToken cancellationToken)
        {
            var pageNumber = request.PageNumber < 1 ? 1 : request.PageNumber;
            var pageSize = request.PageSize < 1 ? 20 : request.PageSize;

            var query = _ordersRepository.GetAllOrdersQuery();

            var stats = await query
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    TotalOrders = g.Count(),
                    TotalProcessingOrders = g.Count(o => o.OrderStatus == OrderStatus.Processing),
                    TotalDeliveredOrders = g.Count(o => o.OrderStatus == OrderStatus.Delivered),
                    TotalShippedOrders = g.Count(o => o.OrderStatus == OrderStatus.Shipped),
                    TotalCancelledOrders = g.Count(o => o.OrderStatus == OrderStatus.Cancelled),
                    TotalRevenue = g.Sum(o => o.TotalAmount),
                    TotalDiscount = g.Sum(o => o.DiscountAmount)
                })
                .FirstOrDefaultAsync(cancellationToken);

            if (stats is null)
            {
                return Result<GetAllOrderResponse>.NotFound("Orders Wasnt Found.");
            }

            var orders = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(o => new GetAllORdersList
                {
                    OrderID = o.OrderID,
                    OrderItemsCount = o.OrderItems.Count(i => !i.IsDeleted),
                    PaymentMethod = o.PaymentMethod,
                    UserName = o.UserName,
                    UserEmail = o.UserEmail,
                    OrderNumber = o.OrderNumber,
                    OrderDate = o.OrderDate,
                    Subtotal = o.Subtotal,
                    DiscountAmount = o.DiscountAmount,
                    TotalAmount = o.TotalAmount,
                    OrderStatus = o.OrderStatus
                })
                .ToListAsync(cancellationToken);

            return Result<GetAllOrderResponse>.Success(new GetAllOrderResponse
            {
                TotalOrders = stats.TotalOrders,
                TotalDeliveredOrders = stats.TotalDeliveredOrders,
                TotalShippedOrders = stats.TotalShippedOrders,
                TotalCancelledOrders = stats.TotalCancelledOrders,
                TotalRevenue = stats.TotalRevenue,
                TotalProfit = stats.TotalRevenue - stats.TotalDiscount,
                Orders = orders
            });
        }
    }
}
