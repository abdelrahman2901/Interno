using E_Commerce_Inerno.Core.RepositoryContracts.IOrdersRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.OrderDTO;
using MediatR;
using Microsoft.Extensions.Logging;

namespace E_Commerce_Inerno.Core.Features.Orders.Query.GetOrderInvoiceQ
{
    public class GetOrderInvoiceHandler : IRequestHandler<GetOrderInvoiceQuery, Result<InvoicePdfResponse>>
    {
        private readonly IOrdersRepository _ordersRepository;
        private readonly ILogger<GetOrderInvoiceHandler> _logger;

        public GetOrderInvoiceHandler(IOrdersRepository ordersRepository, ILogger<GetOrderInvoiceHandler> logger)
        {
            _ordersRepository = ordersRepository;
            _logger = logger;
        }

        public async Task<Result<InvoicePdfResponse>> Handle(GetOrderInvoiceQuery request, CancellationToken cancellationToken)
        {
            OrderDetailsResponse? order = await _ordersRepository.GetOrderDetailsByID(request.OrderID, cancellationToken);
            if (order == null)
            {
                return Result<InvoicePdfResponse>.NotFound("Order Wasnt Found.");
            }

            if (!request.IsAdmin && order.UserID != request.ActorID)
            {
                return Result<InvoicePdfResponse>.Forbidden("You Are Not Allowed To Access This Order Invoice.");
            }

            try
            {
                string fileName = string.IsNullOrWhiteSpace(order.OrderNumber)
                    ? $"Order-{order.OrderID}"
                    : order.OrderNumber;

                return Result<InvoicePdfResponse>.Success(new InvoicePdfResponse
                {
                    Content = InvoicePdfBuilder.Build(order),
                    FileName = $"{fileName}-Invoice.pdf"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError("Error Occured WHile Generating Order Invoice Exception : {message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("Error Occured WHile Generating Order Invoice InnerException : {message}", ex.InnerException.Message);
                }
                return Result<InvoicePdfResponse>.InternalError("Failed To Generate Invoice");
            }
        }
    }
}
