using AutoMapper;
using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Domain.RepositoryContracts.ITransectionRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IBannerRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IColorRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;

namespace E_Commerce_Inerno.Core.Features.BannerSlides.Command.CreateBannerCmd
{
    public class CreateBannerHandler : IRequestHandler<CreateBannerCommand, Result<bool>>
    {
        private readonly IBannerRepository _bannerRepository;
        private readonly IColorRepository _ColorRepo;
        private readonly IMapper _mapper;
        private readonly ITransectionRepository _transection;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly BannerImageStorage _imageStorage;
        private readonly string _cacheKey = "AllBanners";

        public CreateBannerHandler(IBannerRepository bannerRepository, IInternoEventPublisher Publisher, IDistributedCache cache, ITransectionRepository transection, IColorRepository ColorRepo, BannerImageStorage imageStorage, IMapper mapper)
        {
            _bannerRepository = bannerRepository;
            _transection = transection;
            _ColorRepo = ColorRepo;
            _mapper = mapper;
            _cache = cache;
            _Publisher = Publisher;
            _imageStorage = imageStorage;
        }

        public async Task<Result<bool>> Handle(CreateBannerCommand request, CancellationToken cancellationToken)
        {
            var transection = await _transection.BeginTransactionAsync();
            if (transection == null)
            {
                return Result<bool>.InternalError("Failed To Start Transection");
            }

            try
            {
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

                BannerSlide Banner = _mapper.Map<BannerSlide>(request);
                if (request.BannerImage != null)
                {
                    string? path = await _imageStorage.UploadImage(request.BannerImage);
                    if (path == null)
                    {
                        return Result<bool>.InternalError("Failed To Upload Banner Image");
                    }
                    Banner.ImageUrl = path;
                    Banner.ImageHash = _imageStorage.HashImage(request.BannerImage);
                }
                else
                {
                    // The image is optional; the column is required, so store empty values instead of null.
                    Banner.ImageUrl = string.Empty;
                    Banner.ImageHash = string.Empty;
                }

                var result = await _bannerRepository.AddAsync(Banner);
                if (!result)
                {
                    return Result<bool>.InternalError("Failed To Add Banner");
                }

                if (!await _bannerRepository.SaveChanges())
                {
                    return Result<bool>.InternalError("Failed To SaveChanges");
                }

                string JsonNewValues = AuditMetadataBuilder.BuildCreate(Banner);
                AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Delete, nameof(BannerSlide), null, JsonNewValues);
                var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

                var cacheTask = _cache.RemoveAsync(_cacheKey);
                Task.WaitAll(auditTask, cacheTask);

                await transection.CommitAsync();
                return Result<bool>.Success(result);
            }
            catch (Exception ex)
            {
                await transection.RollbackAsync();
                return Result<bool>.InternalError("SomeThing Went Wrong Check Logs");
            }
        }
    }
}
