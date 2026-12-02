using AutoMapper;
using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.RepositoryContracts.ICityRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;

namespace E_Commerce_Inerno.Core.Features.Cities.Commands.CreateCityCmd
{
    public class CityRequestHandler : IRequestHandler<CityRequest, Result<bool>>
    {
        private readonly ICityRepository _cityRepository;
        private readonly IMapper _mapper;
        private readonly IDistributedCache _cache;
        private readonly IInternoEventPublisher _Publisher;
        private readonly string CitiesKey = "Cities";

        public CityRequestHandler(ICityRepository cityRepository, IDistributedCache cache, IInternoEventPublisher Publisher, IMapper mapper)
        {
            _cityRepository = cityRepository;
            _mapper = mapper;
            _Publisher = Publisher;
            _cache = cache;
        }

        public async Task<Result<bool>> Handle(CityRequest request, CancellationToken cancellationToken)
        {
            if (await _cityRepository.IsCityExistsByName(request.CityName))
            {
                return Result<bool>.BadRequest("City with the same name already exists.");
            }
            City city = _mapper.Map<City>(request);
            bool result = await _cityRepository.AddCity(city);
            if (!result)
            {
                return Result<bool>.InternalError("Failed to add city.");
            }
            if (!await _cityRepository.SaveChanges())
            {
                return Result<bool>.InternalError("Failed to save Changes for city.");
            }

            string JsonNewValues = AuditMetadataBuilder.BuildCreate(city);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Create, nameof(City), null, JsonNewValues);
            var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

            var cacheTask = _cache.RemoveAsync(CitiesKey);
            Task.WaitAll(auditTask, cacheTask);

            return Result<bool>.Success(city.IsDeleted);
        }
    }
}
