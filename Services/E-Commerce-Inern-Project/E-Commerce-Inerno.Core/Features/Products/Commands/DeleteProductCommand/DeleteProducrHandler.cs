using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Features.Products.CacheHelper;
using E_Commerce_Inerno.Core.RepositoryContracts.ICategoryRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IProductRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;

namespace E_Commerce_Inerno.Core.Features.Products.Commands.DeleteProductCommand
{
    public class DeleteProducrHandler : IRequestHandler<DeleteProductCmd, Result<bool>>
    {
        private readonly IProductRepository _productRepo;
        private readonly ICategoryRepository _CategoryRepo;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly ProductImageStorage _imageStorage;

        private readonly string _ProductsVersionKey = "Products:Version";


        public DeleteProducrHandler(IProductRepository productRepo, ICategoryRepository CategoryRepo, IInternoEventPublisher Publisher, IDistributedCache cache, ProductImageStorage imageStorage)
        {
            _productRepo = productRepo;
            _CategoryRepo = CategoryRepo;
            _Publisher = Publisher;
            _cache = cache;
            _imageStorage = imageStorage;
        }

        public async Task<Result<bool>> Handle(DeleteProductCmd request, CancellationToken cancellationToken)
        {
            Product? Product = await _productRepo.GetProductByID(request.ProductID, true);
            Category? Category = await _CategoryRepo.GetCategoryById(Product.CategoryID);

            if (Product == null)
            {
                return Result<bool>.NotFound("Product Doesnt Exists");
            }
            var auditSnapshot = AuditMetadataBuilder.Capture(Product);
            Product.IsDeleted = true;

            bool result = await _productRepo.SaveChanges();
            if (!result)
            {
                return Result<bool>.InternalError("Failed To Save Changes");
            }

            if (!_imageStorage.DeleteImage(Path.Combine(_imageStorage.CategoryDir(Category), Product.ProductImageUrl)))
            {
                return Result<bool>.InternalError("Failed To Delete Image");
            }

            var auditMetadata = AuditMetadataBuilder.BuildUpdate(auditSnapshot, Product);
            AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Delete, nameof(Product), auditMetadata.OldValues, auditMetadata.NewValues);

            var productVersion = await _cache.GetStringAsync(_ProductsVersionKey);
            var version = ProductCacheKeys.GetNewProductVersion(productVersion);

            var cacheTask = _cache.SetStringAsync(_ProductsVersionKey, version.ToString());
            var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

            return Result<bool>.Success(result);
        }
    }
}
