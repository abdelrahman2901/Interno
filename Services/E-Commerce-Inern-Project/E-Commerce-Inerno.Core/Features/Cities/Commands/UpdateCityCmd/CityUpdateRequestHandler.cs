using AutoMapper;
using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.RepositoryContracts.ICityRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;

namespace E_Commerce_Inerno.Core.Features.Cities.Commands.UpdateCityCmd
{
    public class CityUpdateRequestHandler : IRequestHandler<CityUpdateRequest, Result<bool>>
    {
        private readonly ICityRepository _cityRepository;
        private readonly IMapper _mapper;
        private readonly IDistributedCache _cache;
        private readonly IInternoEventPublisher _Publisher;
        private readonly string CitiesKey = "Cities";

        public CityUpdateRequestHandler(ICityRepository cityRepository, IDistributedCache cache, IInternoEventPublisher Publisher, IMapper mapper)
        {
            _cityRepository = cityRepository;
            _mapper = mapper;
            _Publisher = Publisher;
            _cache = cache;
        }

        public async Task<Result<bool>> Handle(CityUpdateRequest request, CancellationToken cancellationToken)
        {
            City? city = await _cityRepository.GetCity(request.CityID, true);
            if (city == null)
            {
                return Result<bool>.NotFound("City with the given id does not exist.");
            }

            var auditSnapshot = AuditMetadataBuilder.Capture(city);

            _mapper.Map(request, city);
            if (!await _cityRepository.SaveChanges())
            {
                return Result<bool>.InternalError("Failed to update city.");
            }

            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, city);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Update, nameof(City), auditMetadata.OldValues, auditMetadata.NewValues);

            var auditTask = _Publisher.PublishAuditAsync(AuditRequest);
            var cacheTask = _cache.RemoveAsync(CitiesKey);
            Task.WaitAll(auditTask, cacheTask);
            
            return Result<bool>.Success(city.IsDeleted);
        }
    }
}
