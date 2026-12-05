using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Domain.RepositoryContracts.ITransectionRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IBannerRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;

namespace E_Commerce_Inerno.Core.Features.BannerSlides.Command.DeleteBannerCmd
{
    public class DeleteBannerHandler : IRequestHandler<DeleteBannerRequest, Result<bool>>
    {
        private readonly IBannerRepository _bannerRepository;
        private readonly ITransectionRepository _transection;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly BannerImageStorage _imageStorage;
        private readonly string _cacheKey = "AllBanners";

        public DeleteBannerHandler(IBannerRepository bannerRepository, IInternoEventPublisher Publisher, ITransectionRepository transection, BannerImageStorage imageStorage, IDistributedCache cache)
        {
            _bannerRepository = bannerRepository;
            _cache = cache;
            _transection = transection;
            _Publisher = Publisher;
            _imageStorage = imageStorage;
        }

        public async Task<Result<bool>> Handle(DeleteBannerRequest request, CancellationToken cancellationToken)
        {
            var transection = await _transection.BeginTransactionAsync();
            if (transection == null)
            {
                return Result<bool>.InternalError("Failed To Start Transection");
            }

            try
            {
                var existing = await _bannerRepository.GetBannerByID(request.BannerID, false);
                if (existing == null)
                {
                    return Result<bool>.NotFound("Banner Wasnt Found");
                }

                var auditSnapshot = AuditMetadataBuilder.Capture(existing);
                existing.IsDeleted = true;

                if (!string.IsNullOrWhiteSpace(existing.ImageUrl)
                    && !_imageStorage.DeleteImage(Path.Combine(_imageStorage.CurrentDir, existing.ImageUrl)))
                {
                    return Result<bool>.InternalError("Failed To Delete image");
                }
                if (!await _bannerRepository.SaveChanges())
                {
                    return Result<bool>.InternalError("Failed To SaveChanges");
                }

                var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, existing);
                AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Delete, nameof(BannerSlide), auditMetadata.OldValues, auditMetadata.NewValues);
                var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

                var cacheTask = _cache.RemoveAsync(_cacheKey);
                Task.WaitAll(auditTask, cacheTask);

                await transection.CommitAsync();
                return Result<bool>.Success(existing.IsDeleted);
            }
            catch (Exception)
            {
                await transection.RollbackAsync();
                return Result<bool>.InternalError("SomeThing Went Wrong Check Logs");
            }
        }
    }
}
