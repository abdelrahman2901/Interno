using AutoMapper;
using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.RepositoryContracts.ICategoryRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.CategoryDTO;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

namespace E_Commerce_Inerno.Core.Features.Categories.Commands.UpdateCategoryCommand
{
    public class UpdateCategoryHandler : IRequestHandler<UpdateCategoryCommand, Result<CategoryResponse>>
    {
        private readonly ICategoryRepository _CatRepo;
        private readonly IMapper _Mapper;
        private readonly CategoryImageStorage _imageStorage;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly string CatKey = "AllSubCategories";

        public UpdateCategoryHandler(ICategoryRepository catRepo, IDistributedCache cache, IInternoEventPublisher Publisher, CategoryImageStorage imageStorage, IMapper mapper)
        {
            _CatRepo = catRepo;
            _Mapper = mapper;
            _imageStorage = imageStorage;
            _Publisher = Publisher;
            _cache = cache;
        }

        public async Task<Result<CategoryResponse>> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
        {
            Category? cat = await _CatRepo.GetCategoryById(request.CategoryID);
            if (cat == null)
            {
                return Result<CategoryResponse>.NotFound("Category Wasnt FOund.");
            }
            string JsonOldValues = GetCategoryJson(cat);

            cat.CategoryName = request.CategoryName ?? cat.CategoryName;
            cat.ParentCategoryID = request.ParentCategoryID ?? cat.ParentCategoryID;
            if (request.CategoryImage != null && cat.HashImage != _imageStorage.HashImage(request.CategoryImage))
            {
                string? path = await _imageStorage.UpdateImage(request.CategoryImage, cat.CategoryImageUrl);
                if (path == null)
                {
                    return Result<CategoryResponse>.InternalError("Failed To Update Category Image");
                }
                cat.CategoryImageUrl = path;
                cat.HashImage = _imageStorage.HashImage(request.CategoryImage);
            }

            if (!await _CatRepo.SaveChanges())
            {
                return Result<CategoryResponse>.InternalError("Failed To Save Chnages");
            }

            string JsonNewValues = GetCategoryJson(cat);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Update, nameof(Category), JsonOldValues, JsonNewValues);
            var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

            var cacheTask = _cache.RemoveAsync(CatKey);
            Task.WaitAll(auditTask, cacheTask);

            return Result<CategoryResponse>.Success(_Mapper.Map<CategoryResponse>(cat));
        }
        public string GetCategoryJson(Category cat)
        {
            string metadata = JsonSerializer.Serialize(new
            {
                cat.CategoryID,
                cat.CategoryName,
                cat.ParentCategoryID,
                cat.CategoryImageUrl,
                cat.HashImage
            });
            return metadata;
        }

    }
}
