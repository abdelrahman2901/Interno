using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Enums;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Orders.Command.UpdateOrderStatusCmd
{
    public record UpdateOrderStatusRequest([property: JsonIgnore] Guid ActorID, Guid OrderID, OrderStatus NewStatus) : IRequest<Result<bool>>;
}
