using AutoMapper;
using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.RepositoryContracts.IOrderCouponRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.OrderCoupon.Command.UpdateCouponCmd
{
    public class UpdateCouponHandler : IRequestHandler<UpdateCouponRequest, Result<bool>>
    {
        private readonly IOrderCouponRepository _orderCouponRepository;
        private readonly IMapper _mapper;
        private readonly IInternoEventPublisher _Publisher;
        public UpdateCouponHandler(IOrderCouponRepository orderCouponRepository, IInternoEventPublisher Publisher, IMapper mapper)
        {
            _orderCouponRepository = orderCouponRepository;
            _mapper = mapper;
            _Publisher = Publisher;
        }

        public async Task<Result<bool>> Handle(UpdateCouponRequest request, CancellationToken cancellationToken)
        {
            OrderCoupons? Coupon = await _orderCouponRepository.GetCoupon(request.OrderCouponID, true);
            if (Coupon == null)
            {
                return Result<bool>.NotFound("Coupon Wasnt Found.");
            }
            var auditSnapshot = AuditMetadataBuilder.Capture(Coupon);

            _mapper.Map(request, Coupon);

            if (!await _orderCouponRepository.SaveChanges())
            {
                return Result<bool>.InternalError("Failed To SaevChanges");
            }

            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, Coupon);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Update, nameof(OrderCoupons), auditMetadata.OldValues, auditMetadata.NewValues);
            await _Publisher.PublishAuditAsync(AuditRequest);

            return Result<bool>.Success(Coupon != null);
        }
    }
}
