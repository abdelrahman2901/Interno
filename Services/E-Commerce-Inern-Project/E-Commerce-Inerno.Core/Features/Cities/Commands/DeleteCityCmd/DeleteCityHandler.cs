using E_Commerce_Inerno.Core.Communication;

using E_Commerce_Inerno.Core.RepositoryContracts.ICityRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;

namespace E_Commerce_Inerno.Core.Features.Cities.Commands.DeleteCityCmd
{
    public class DeleteCityHandler : IRequestHandler<DeleteCityRequest, Result<bool>>
    {
        private readonly ICityRepository _cityRepository;
        private readonly IDistributedCache _cache;
        private readonly IInternoEventPublisher _Publisher;
        private readonly string CitiesKey = "Cities";

        public DeleteCityHandler(ICityRepository cityRepository, IDistributedCache cache, IInternoEventPublisher Publisher)
        {
            _cityRepository = cityRepository;
            _Publisher = Publisher;
            _cache = cache;
        }

        public async Task<Result<bool>> Handle(DeleteCityRequest request, CancellationToken cancellationToken)
        {
            City? city = await _cityRepository.GetCity(request.CityID, true);
            if (city == null)
            {
                return Result<bool>.NotFound("City with the given id does not exist.");
            }
            var auditSnapshot = AuditMetadataBuilder.Capture(city);
            city.IsDeleted = true;
            if (!await _cityRepository.SaveChanges())
            {
                return Result<bool>.InternalError("Failed to delete city.");
            }

            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, city);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Delete, nameof(City), auditMetadata.OldValues, auditMetadata.NewValues);
            var auditTask= _Publisher.PublishAuditAsync(AuditRequest);

            var cacheTask = _cache.RemoveAsync(CitiesKey);
            Task.WaitAll(auditTask, cacheTask);
            return Result<bool>.Success(true);
        }
    }
}
