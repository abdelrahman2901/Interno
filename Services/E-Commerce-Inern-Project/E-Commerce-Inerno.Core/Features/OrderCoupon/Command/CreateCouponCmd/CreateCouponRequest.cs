using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Enums;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.OrderCoupon.Command.CreateCouponCmd
{
   
    public record CreateCouponRequest([property: JsonIgnore]Guid ActorID, string CouponCode, decimal Discount, DiscountTypeEnum DiscountType, bool IsActive) : IRequest<Result<bool>>;
}