using AutoMapper;
using E_Commerce_Inerno.Core.Domain.RepositoryContracts.ITransectionRepo;
using E_Commerce_Inerno.Core.Communication;

using E_Commerce_Inerno.Core.RepositoryContracts.IBannerRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IColorRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using System.Text.Json;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using Microsoft.Extensions.Caching.Distributed;

namespace E_Commerce_Inerno.Core.Features.BannerSlides.Command.UpdateBannerCmd
{
    public class UpdateBannerHandler : IRequestHandler<UpdateBannerRequest, Result<bool>>
    {
        private readonly IBannerRepository _bannerRepository;
        private readonly IMapper _mapper;
        private readonly IColorRepository _ColorRepo;
        private readonly ITransectionRepository _transection;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly BannerImageStorage _imageStorage;
        private readonly string _cacheKey = "AllBanners";

        public UpdateBannerHandler(IBannerRepository bannerRepository, IDistributedCache cache, IInternoEventPublisher Publisher, ITransectionRepository transection, IColorRepository ColorRepo, BannerImageStorage imageStorage, IMapper mapper)
        {
            _bannerRepository = bannerRepository;
            _transection = transection;
            _ColorRepo = ColorRepo;
            _mapper = mapper;
            _Publisher = Publisher;
            _cache = cache;
            _imageStorage = imageStorage;
        }

        public async Task<Result<bool>> Handle(UpdateBannerRequest request, CancellationToken cancellationToken)
        {
            var transection = await _transection.BeginTransactionAsync();
            if (transection == null)
            {
                return Result<bool>.InternalError("Failed To Start Transection");
            }
            try
            {
                var existing = await _bannerRepository.GetBannerByID(request.BannerSlideID, true);
                if (existing == null)
                {
                    return Result<bool>.NotFound("Banner Wasnt Found");
                }

                var auditSnapshot = AuditMetadataBuilder.Capture(existing);

                if (request.AccentColorID == null || request.BackgroundColorID == null)
                {
                    if (request.AccentColorID == null)
                    {

                        Colors NewColor = new()
                        {
                            ColorID = Guid.NewGuid(),
                            ColorName = null,
                            IsDeleted = false,
                            ColorHexCode = request.AccentColorHex
                        };
                        request.AccentColorID = NewColor.ColorID;
                        await _ColorRepo.CreateColors(NewColor);
                    }
                    if (request.BackgroundColorID == null)
                    {

                        Colors NewColor = new()
                        {
                            ColorID = Guid.NewGuid(),
                            ColorName = null,
                            IsDeleted = false,
                            ColorHexCode = request.BackgroundColorHex
                        };
                        request.BackgroundColorID = NewColor.ColorID;
                        await _ColorRepo.CreateColors(NewColor);
                    }
                    await _ColorRepo.SaveChanges();
                }

                _mapper.Map(request, existing);

                if (request.BannerImage != null)
                {
                    string? NewPath = await _imageStorage.UpdateImage(request.BannerImage, existing.ImageUrl);
                    if (NewPath == null)
                    {
                        return Result<bool>.InternalError("Failed To Update Image");
                    }
                    existing.ImageUrl = NewPath;
                    existing.ImageHash = _imageStorage.HashImage(request.BannerImage);
                }

                if (!await _bannerRepository.SaveChanges())
                {
                    return Result<bool>.InternalError("Failed To SaveChanges");
                }
                var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, existing);

                AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Update, nameof(BannerSlide), auditMetadata.OldValues, auditMetadata.NewValues);
                var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

                var cacheTask = _cache.RemoveAsync(_cacheKey);
                Task.WaitAll(auditTask, cacheTask);

                await transection.CommitAsync();
                return Result<bool>.Success(true);
            }
            catch (Exception)
            {
                await transection.RollbackAsync();
                return Result<bool>.InternalError("Failed To SaveChanges");
            }
        }
    }
}
