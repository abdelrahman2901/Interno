using E_Commerce_Inerno.Core.Communication;

using E_Commerce_Inerno.Core.RepositoryContracts.IColorRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;

namespace E_Commerce_Inerno.Core.Features.Color.Command.DeleteColorCmd
{
    public class DeleteColorHandler : IRequestHandler<DeleteColorRequest, Result<bool>>
    {
        private readonly IColorRepository _colorRepo;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IUserRepository _UserRepo;
        private readonly IDistributedCache _cache;
        

        public DeleteColorHandler(IColorRepository colorRepository, IDistributedCache cache, IUserRepository UserRepo, IInternoEventPublisher Publisher)
        {
            _colorRepo = colorRepository;
            _UserRepo = UserRepo;
            _Publisher = Publisher;
            _cache = cache;
        }

        public async Task<Result<bool>> Handle(DeleteColorRequest request, CancellationToken cancellationToken)
        {
            Colors? color = await _colorRepo.GetColor(request.ColorID);
            if (color == null)
            {
                return Result<bool>.NotFound("Color not found.");
            }
            var auditSnapshot = AuditMetadataBuilder.Capture(color);
            color.IsDeleted = true;
            if (!await _colorRepo.SaveChanges())
            {
                return Result<bool>.InternalError("Failed to delete color.");
            }
            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, color);

            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Delete, nameof(Colors), auditMetadata.OldValues, auditMetadata.NewValues);
            var AuditTask= _Publisher.PublishAuditAsync(AuditRequest);

            //Removing Data From Cahce
            string ColorKey = $"Color:{color.ColorID}";
            var cacheTask = _cache.RemoveAsync(ColorKey);
            Task.WaitAll(AuditTask, cacheTask);

            return Result<bool>.Success(true);
        }
    }
}
