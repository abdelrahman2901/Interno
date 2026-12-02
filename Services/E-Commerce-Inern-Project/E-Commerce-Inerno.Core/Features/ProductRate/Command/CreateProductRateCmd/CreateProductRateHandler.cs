using AutoMapper;
using E_Commerce_Inerno.Core.Domain.RepositoryContracts.ITransectionRepo;
using E_Commerce_Inerno.Core.Communication;

using E_Commerce_Inerno.Core.RepositoryContracts.IProductRatesRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using System.Text.Json;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;

namespace E_Commerce_Inerno.Core.Features.ProductRate.Command.CreateProductRateCmd
{
    public class CreateProductRateHandler : IRequestHandler<CreateProductRateRequest, Result<bool>>
    {
        private readonly IProductRatesRepository _ProductRatesRepo;
        private readonly ITransectionRepository _transection;
        private readonly IMapper _mapper;
        private readonly IInternoEventPublisher _Publisher;
        

        public CreateProductRateHandler(IProductRatesRepository productRatesRepo, IInternoEventPublisher Publisher, ITransectionRepository transection, IMapper mapper)
        {
            _ProductRatesRepo = productRatesRepo;
            _mapper = mapper;
            _Publisher = Publisher;
            _transection = transection;
        }

        public async Task<Result<bool>> Handle(CreateProductRateRequest request, CancellationToken cancellationToken)
        {
            var NewRates = request.rates;
            var transection = await _transection.BeginTransactionAsync();
            if (transection == null)
            {
                return Result<bool>.InternalError("Failed To initial Transection");
            }
            try
            {
                foreach (var rate in NewRates)
                {
                    if (await _ProductRatesRepo.isUserHasRatingForProduct(rate))
                    {
                        return Result<bool>.BadRequest("User Already Posted A Rate For That Product");
                    }
                }

                var NewRatesEntities = NewRates.Select(rate => _mapper.Map<ProductRates>(rate)).ToList();
                var result = await _ProductRatesRepo.AddListAsync(NewRatesEntities);
                if (!result)
                {
                    return Result<bool>.InternalError("Failed To Add Rate");
                }

                if (!await _ProductRatesRepo.SaveChanges())
                {
                    return Result<bool>.InternalError("Failed To SaveChanges");
                }

                string JsonNewValues = AuditMetadataBuilder.BuildCreate(NewRatesEntities);
                AuditRequest AuditRequest = new(NewRates.FirstOrDefault().UserID, ActionTypeEnum.Create, nameof(ProductRates), null, JsonNewValues);
                await _Publisher.PublishAuditAsync(AuditRequest);

                await transection.CommitAsync();
                return Result<bool>.Success(result);
            }
            catch (Exception ex)
            {
                await transection.RollbackAsync();
                return Result<bool>.InternalError($"Error: {ex.Message}");
            }
        }
    }
}
