using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.NotificationsDTO;
using E_Commerce_Inerno.Core.Policies;
using E_Commerce_Inerno.Core.RepositoryContracts.IOrdersRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Polly;
using System.Text.Json;

namespace E_Commerce_Inerno.Core.Features.Orders.Command.UpdateOrderStatusCmd
{
    public class UpdateOrderStatusHandler : IRequestHandler<UpdateOrderStatusRequest, Result<bool>>
    {
        private readonly IOrdersRepository _ordersRepository;
        private readonly IInternoEventPublisher _Publisher;

        private readonly string _NotificationRoutingKey = "Interno.Notification";

        public UpdateOrderStatusHandler(IOrdersRepository ordersRepository, IInternoEventPublisher Publisher)
        {
            _ordersRepository = ordersRepository;
            _Publisher = Publisher;
        }

        public async Task<Result<bool>> Handle(UpdateOrderStatusRequest request, CancellationToken cancellationToken)
        {
            Order? order = await _ordersRepository.GetOrderByID(request.OrderID, true);
            if (order == null)
            {
                return Result<bool>.NotFound("Order Wasnt Found.");
            }
            var auditSnapshot = AuditMetadataBuilder.Capture(order);

            order.OrderStatus = request.NewStatus;
            if (!await _ordersRepository.SaveChanges())
            {
                return Result<bool>.InternalError("Failed To SaveChanges.");
            }

            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, order);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Update, nameof(Order), auditMetadata.OldValues, auditMetadata.NewValues);
            CreateNotificationRequest NotifeRequest = new(order.UserID, $"Order {request.NewStatus} Successfully");
            var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

            var notificationTask = _Publisher.PublishNotificationAsync(NotifeRequest);
            Task.WaitAll(auditTask, notificationTask);

            return Result<bool>.Success(order != null);
        }
    }
}
