using E_Commerce_Inerno.Core.Features.Products.CacheHelper;
using E_Commerce_Inerno.Core.Features.Products.Query.FilterProductsDetailsQ.Models;
using E_Commerce_Inerno.Core.RepositoryContracts.IProductRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.ProductsDTO;
using E_Commerce_Interno.Domain.ViewEntites;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

namespace E_Commerce_Inerno.Core.Features.Products.Query.FilterProductsDetailsQ
{
    public class FilterProductsDetailsHandler : IRequestHandler<FilterProductsDetailsQuery, Result<GetProductsDto>>
    {
        private readonly IProductViewRepository _productViewRepo;
        private readonly IDistributedCache _Cache;
        private readonly string _totalCountCacheKey = "ProductCount_{0}_{1}_{2}_{3}_{4}_{5}";
        private readonly string _queryCacheKey = "ProductQuery_{0}_{1}_{2}_{3}_{4}_{5}_{6}_{7}";
        private readonly string _ProductsVersionKey = "Products:Version";
        public FilterProductsDetailsHandler(IProductViewRepository productViewRepo, IDistributedCache Cache)
        {
            _productViewRepo = productViewRepo;
            _Cache = Cache;
        }

        public async Task<Result<GetProductsDto>> Handle(FilterProductsDetailsQuery request, CancellationToken cancellationToken)
        {
            var pageNumber = request.PageNumber < 1 ? 1 : request.PageNumber;
            var pageSize = request.PageSize < 1 ? 20 : request.PageSize;

            var cachedQueryFormat = string.Format(_queryCacheKey, request.CategoryID, request.SubCategoryID, request.SizeID, request.Sort, request.ColorID, request.Price, pageNumber, pageSize);
            var cachedtotalCountFormat = string.Format(_totalCountCacheKey, request.CategoryID, request.SubCategoryID, request.SizeID, request.Sort, request.ColorID, request.Price);
            var productKeyVersion = await GetProductsVersion(cancellationToken);


            var cachedQuery = await _Cache.GetAsync(ProductCacheKeys.Query(productKeyVersion, cachedQueryFormat), cancellationToken);
            var cachedtotalCount = await _Cache.GetAsync(ProductCacheKeys.Count(productKeyVersion, cachedtotalCountFormat), cancellationToken);

            var totalCount = cachedtotalCount != null ? BitConverter.ToInt32(cachedtotalCount) : 0;

            if (cachedQuery != null)
            {
                var cachedProducts = JsonSerializer.Deserialize<List<ProductDetails_vw>>(cachedQuery);
                return Result<GetProductsDto>.Success(GetProductsDto.Create(cachedProducts, totalCount, pageNumber, pageSize));
            }

            (IEnumerable<ProductRaw> rawProducts, int total) = await _productViewRepo.FilterProductsQuery(request, pageNumber, pageSize, cancellationToken);
            totalCount = total;

            var products = rawProducts.Select(r => new ProductDetails_vw
            {
                ProductID = r.ProductID,
                CategoryName = r.CategoryName,
                ParentCategoryName = r.ParentCategoryName,
                ProductName = r.ProductName,
                Price = r.Price,
                SalePrice = r.SalePrice,
                Stock = r.Stock,
                TotalRating = r.RatingCount,
                Rating = r.RatingCount == 0
                    ? 0
                    : CalculateRatingCls.CalcuateTheRating(r.RatingCount, r.AvgRating),
                SizeName = r.SizeName,
                ColorName = r.ColorName,
                ProductImageUrl = r.ProductImageUrl,
            }).ToList();

            var cahceQueryTask = _Cache.SetStringAsync(cachedQueryFormat, JsonSerializer.Serialize<List<ProductDetails_vw>>(products), new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10)
            }, cancellationToken);

            var cacheTotalCountTask = _Cache.SetStringAsync(cachedtotalCountFormat, totalCount.ToString(), new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10)
            }, cancellationToken);

            Task.WaitAll(cahceQueryTask, cacheTotalCountTask);
            return Result<GetProductsDto>.Success(GetProductsDto.Create(products, totalCount, pageNumber, pageSize));
        }
        private async Task<int> GetProductsVersion(CancellationToken cancellationToken)
        {
            var ProductsVersion = await _Cache.GetStringAsync(_ProductsVersionKey, cancellationToken);
            return string.IsNullOrEmpty(ProductsVersion) ? 1 : int.Parse(ProductsVersion);
        }

    }
}
