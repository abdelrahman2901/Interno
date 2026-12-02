using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Enums;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.OrderCoupon.Command.UpdateCouponCmd
{
    public record UpdateCouponRequest([property: JsonIgnore] Guid ActorID, Guid OrderCouponID, string CouponCode, decimal Discount, DiscountTypeEnum DiscountType, bool IsActive, bool IsDeleted) : IRequest<Result<bool>>;
}
