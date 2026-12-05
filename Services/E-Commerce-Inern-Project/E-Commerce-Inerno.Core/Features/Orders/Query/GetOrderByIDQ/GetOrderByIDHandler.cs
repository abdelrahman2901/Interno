using E_Commerce_Inerno.Core.RepositoryContracts.IOrdersRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.OrderDTO;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.Orders.Query.GetOrderByIDQ
{
    public class GetOrderByIDHandler : IRequestHandler<GetOrderByIDQuery, Result<OrderDetailsResponse>>
    {
        private readonly IOrdersRepository _ordersRepository;

        public GetOrderByIDHandler(IOrdersRepository ordersRepository)
        {
            _ordersRepository = ordersRepository;
        }

        public async Task<Result<OrderDetailsResponse>> Handle(GetOrderByIDQuery request, CancellationToken cancellationToken)
        {
            OrderDetailsResponse? order = await _ordersRepository.GetOrderDetailsByID(request.OrderID, cancellationToken);
            if (order == null)
            {
                return Result<OrderDetailsResponse>.NotFound("Order Wasnt Found.");
            }
            return Result<OrderDetailsResponse>.Success(order);
        }
    }
}
