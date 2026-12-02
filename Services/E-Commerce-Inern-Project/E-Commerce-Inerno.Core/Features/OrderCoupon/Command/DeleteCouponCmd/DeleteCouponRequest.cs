using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.OrderCoupon.Command.DeleteCouponCmd
{
    public record DeleteCouponRequest([property: JsonIgnore] Guid ActorID, Guid CouponID) : IRequest<Result<bool>>;
}
