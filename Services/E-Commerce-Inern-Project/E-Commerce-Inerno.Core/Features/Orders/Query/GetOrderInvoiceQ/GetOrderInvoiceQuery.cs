using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.OrderDTO;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.Orders.Query.GetOrderInvoiceQ
{
    public record GetOrderInvoiceQuery(Guid OrderID, Guid ActorID, bool IsAdmin) : IRequest<Result<InvoicePdfResponse>>;
}
