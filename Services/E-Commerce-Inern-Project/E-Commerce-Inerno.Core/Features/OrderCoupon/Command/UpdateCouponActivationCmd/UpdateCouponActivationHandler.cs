using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.RepositoryContracts.IOrderCouponRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.OrderCoupon.Command.UpdateCouponActivationCmd
{
    public class UpdateCouponActivationHandler : IRequestHandler<UpdateCouponActivationRequest, Result<bool>>
    {
        private readonly IOrderCouponRepository _orderCouponRepository;
        private readonly IInternoEventPublisher _Publisher;

        public UpdateCouponActivationHandler(IOrderCouponRepository orderCouponRepository, IInternoEventPublisher Publisher)
        {
            _orderCouponRepository = orderCouponRepository;
            _Publisher = Publisher;
        }

        public async Task<Result<bool>> Handle(UpdateCouponActivationRequest request, CancellationToken cancellationToken)
        {
            OrderCoupons? Coupon = await _orderCouponRepository.GetCoupon(request.CouponID, true);
            if (Coupon == null)
            {
                return Result<bool>.NotFound("Coupon Wasnt Found.");
            }
            var auditSnapshot = AuditMetadataBuilder.Capture(Coupon);

            Coupon.IsActive = !Coupon.IsActive;
            if (!await _orderCouponRepository.SaveChanges())
            {
                return Result<bool>.InternalError("Failed To SaevChanges");
            }

            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, Coupon);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Update, nameof(OrderCoupons), auditMetadata.OldValues, auditMetadata.NewValues);
            await _Publisher.PublishAuditAsync(AuditRequest);

            return Result<bool>.Success(Coupon.IsDeleted);
        }
    }
}
