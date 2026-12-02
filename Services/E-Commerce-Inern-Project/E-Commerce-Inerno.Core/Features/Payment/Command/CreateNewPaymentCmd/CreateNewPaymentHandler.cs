using AutoMapper;
using E_Commerce_Inerno.Core.Communication;

using E_Commerce_Inerno.Core.RepositoryContracts.IPaymentRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.PaymentDTO;
using E_Commerce_Interno.Domain.Entity;
using E_Commerce_Interno.Domain.Enums;
using MediatR;
using System.Text.Json;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;

namespace E_Commerce_Inerno.Core.Features.Payment.Command.CreateNewPaymentCmd
{
    public class CreateNewPaymentHandler : IRequestHandler<PaymentRequest, Result<PaymentResponse>>
    {
        private readonly IPaymentRepository _PaymentRepo;
        private readonly IMapper _Mapper;
        private readonly IInternoEventPublisher _Publisher;
        

        public CreateNewPaymentHandler(IPaymentRepository PaymentRepo, IInternoEventPublisher Publisher, IMapper Mapper)
        {
            _PaymentRepo = PaymentRepo;
            _Publisher = Publisher;
            _Mapper = Mapper;
        }

        public async Task<Result<PaymentResponse>> Handle(PaymentRequest request, CancellationToken cancellationToken)
        {
            Payments newPayment = _Mapper.Map<Payments>(request);
            if (request.PaymentMethod == PaymentMethods.CreditCard)
            {
                newPayment.Status = StatusEnum.Approved;
            }
            bool result = await _PaymentRepo.AddNewPayment(newPayment);

            if (!result)
            {
                return Result<PaymentResponse>.InternalError("Failed to add new payment.");
            }
            if (!await _PaymentRepo.SaveChanges())
            {
                return Result<PaymentResponse>.InternalError("Failed To Save Changes.");
            }
            string JsonNewValues = AuditMetadataBuilder.BuildCreate(newPayment);
            AuditRequest AuditRequest = new(request.UserID, ActionTypeEnum.Create, nameof(Payments), null, JsonNewValues);
            await _Publisher.PublishAuditAsync(AuditRequest);

            return Result<PaymentResponse>.Success(_Mapper.Map<PaymentResponse>(newPayment));
        }
    }
}
