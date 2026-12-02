using AutoMapper;
using E_Commerce_Inerno.Core.Communication;

using E_Commerce_Inerno.Core.RepositoryContracts.IColorRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.ColorDTO;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;

namespace E_Commerce_Inerno.Core.Features.Color.Command.CreateColorCmd
{
    public class CreateColorHandler : IRequestHandler<ColorRequest, Result<ColorResponse>>
    {
        private readonly IColorRepository _colorRepo;
        private readonly IMapper _mapper;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly string ColorsKey = "Colors";
        

        public CreateColorHandler(IColorRepository colorRepository, IDistributedCache cache, IInternoEventPublisher Publisher, IMapper mapper)
        {
            _colorRepo = colorRepository;
            _mapper = mapper;
            _Publisher = Publisher;
            _cache = cache;
        }

        public async Task<Result<ColorResponse>> Handle(ColorRequest request, CancellationToken cancellationToken)
        {
            Colors color = _mapper.Map<Colors>(request);
            bool result = await _colorRepo.CreateColors(color);
            if (!result)
            {
                return Result<ColorResponse>.InternalError("Failed to create color.");
            }

            string JsonNewValues = AuditMetadataBuilder.BuildCreate(color);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Create, nameof(Colors), null, JsonNewValues);
            var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

            var cacheTask = _cache.RemoveAsync(ColorsKey);
            Task.WaitAll(auditTask,cacheTask);

            return Result<ColorResponse>.Success(_mapper.Map<ColorResponse>(color));
        }
    }
}
