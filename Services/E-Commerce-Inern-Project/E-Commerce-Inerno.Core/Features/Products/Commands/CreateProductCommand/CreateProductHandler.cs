using AutoMapper;
using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Domain.RepositoryContracts.ITransectionRepo;
using E_Commerce_Inerno.Core.Features.Products.CacheHelper;
using E_Commerce_Inerno.Core.RepositoryContracts.ICategoryRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IColorRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IProductRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

namespace E_Commerce_Inerno.Core.Features.Products.Commands.CreateProductCommand
{
    public class CreateProductHandler : IRequestHandler<ProductRequest, Result<bool>>
    {
        private readonly IProductRepository _productRepo;
        private readonly ICategoryRepository _CategoryRepo;
        private readonly IColorRepository _ColorRepo;
        private readonly IMapper _Mapper;
        private readonly IInternoEventPublisher _Publisher;
        private readonly IDistributedCache _cache;
        private readonly ITransectionRepository _Transection;
        private readonly ProductImageStorage _imageStorage;
        private readonly string _ProductsVersionKey = "Products:Version";

        public CreateProductHandler(IProductRepository productRepo, IColorRepository ColorRepo, ITransectionRepository Transection, ICategoryRepository CategoryRepo, IInternoEventPublisher Publisher, IDistributedCache cache, ProductImageStorage imageStorage, IMapper mapper)
        {
            _productRepo = productRepo;
            _CategoryRepo = CategoryRepo;
            _ColorRepo = ColorRepo;
            _Publisher = Publisher;
            _Mapper = mapper;
            _cache = cache;
            _imageStorage = imageStorage;
            _Transection = Transection;
        }

        public async Task<Result<bool>> Handle(ProductRequest request, CancellationToken cancellationToken)
        {
            var transection = await _Transection.BeginTransactionAsync();
            if (transection == null)
            {
                return Result<bool>.InternalError("Failed To Initial Transetcion");
            }

            try
            {
                Category? Category = await _CategoryRepo.GetCategoryById(request.CategoryID.Value);
                if (Category == null)
                {
                    return Result<bool>.BadRequest("Category Doesnt Exists");
                }

                if (request.ColorID == null)
                {
                    Colors color = new()
                    {
                        ColorID = Guid.NewGuid(),
                        ColorHexCode = request.ColorHexCode,
                        IsDeleted = false,
                        ColorName = null,
                    };
                    await _ColorRepo.CreateColors(color);
                    await _ColorRepo.SaveChanges();
                    request.ColorID = color.ColorID;
                }

                Product newProduct = _Mapper.Map<Product>(request);

                if (request.ProductImage != null)
                {
                    string? imagePath = await _imageStorage.UploadImage(request.ProductImage, Category);
                    if (imagePath == null)
                    {
                        return Result<bool>.InternalError("Failed To Upload Image");
                    }
                    newProduct.ProductImageUrl = imagePath;
                    newProduct.HashImage = _imageStorage.HashImage(request.ProductImage);
                }

                if (_productRepo.AddProduct(newProduct) == null)
                {
                    _imageStorage.DeleteImage(Path.Combine(_imageStorage.CategoryDir(Category), newProduct.ProductImageUrl));

                    return Result<bool>.InternalError("Failed To Add New PRoduct");
                }

                if (!await _productRepo.SaveChanges())
                {
                    _imageStorage.DeleteImage(Path.Combine(_imageStorage.CategoryDir(Category), newProduct.ProductImageUrl));
                    return Result<bool>.InternalError("Failed To Save Changes");
                }

                string JsonNewValues = GetProductJson(newProduct);
                AuditRequest AuditRequest = new(request.ActorID, ActionTypeEnum.Create, nameof(Product), null, JsonNewValues);

                var productVersion = await _cache.GetStringAsync(_ProductsVersionKey);
                var version = ProductCacheKeys.GetNewProductVersion(productVersion);

                var cacheTask = _cache.SetStringAsync(_ProductsVersionKey, version.ToString());
                var auditTask = _Publisher.PublishAuditAsync(AuditRequest);

                Task.WaitAll(cacheTask, auditTask);

                await transection.CommitAsync();
                return Result<bool>.Success(true);
            }
            catch (Exception ex)
            {
                await transection.RollbackAsync();
                return Result<bool>.InternalError($"An Error Occured While Creating Product Check logs,  Possible reasons :{ex.Message}");
            }
        }

        public string GetProductJson(Product product)
        {
            string metadata = JsonSerializer.Serialize(new
            {
                product.ProductID,
                product.ProductName,
                product.Price,
                product.SalePrice,
                product.Stock,
                product.CategoryID,
                product.ProductImageUrl,
                product.HashImage
            });
            return metadata;
        }
    }
}
