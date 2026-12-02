using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.RepositoryContracts.ICategoryRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Categories.Commands.DeleteCategoryCommand
{
    public class DeleteCategoryHandler : IRequestHandler<DeleteCategoryCmd, Result<bool>>
    {
        private readonly ICategoryRepository _CatRepo;
        private readonly CategoryImageStorage _imageStorage;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly JsonSerializerOptions options = new JsonSerializerOptions
        {
           ReferenceHandler = ReferenceHandler.IgnoreCycles
        };
        public DeleteCategoryHandler(ICategoryRepository catRepo, IDistributedCache cache, IInternoEventPublisher Publisher, CategoryImageStorage imageStorage)
        {
            _CatRepo = catRepo;
            _imageStorage = imageStorage;
            _Publisher = Publisher;
            _cache = cache;
        }

        public async Task<Result<bool>> Handle(DeleteCategoryCmd request, CancellationToken cancellationToken)
        {
            Category? Cat = await _CatRepo.GetCategoryByIdIncludingSubCat(request.CatID);

            if (Cat == null)
            {
                return Result<bool>.NotFound("Category Doesnt Exists");
            }

            var auditSnapshot = AuditMetadataBuilder.Capture(Cat);
            Cat.IsDeleted = true;
            Cat.SubCategories.ToList().ForEach(subcat => subcat.IsDeleted = true);

            bool result = await _CatRepo.SoftDeleteCategoryHierarchy(request.CatID, cancellationToken);
            if (!result)
            {
                return Result<bool>.InternalError("Failed To Save Changes");
            }

            if (!string.IsNullOrEmpty(Cat.CategoryImageUrl))
                if (!_imageStorage.DeleteImage(Cat.CategoryImageUrl))
                {
                    return Result<bool>.NotFound("Failed To Delete  Category Image");
                }

            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, Cat);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Delete, nameof(Category), auditMetadata.OldValues, auditMetadata.NewValues);
            var publishTask= _Publisher.PublishAuditAsync(AuditRequest);

            string CatKey = $"Category:{Cat.CategoryID}";
            var cahceTask = _cache.RemoveAsync(CatKey);
            Task.WaitAll(publishTask, cahceTask);

            return Result<bool>.Success(result);
        }
    }
}
