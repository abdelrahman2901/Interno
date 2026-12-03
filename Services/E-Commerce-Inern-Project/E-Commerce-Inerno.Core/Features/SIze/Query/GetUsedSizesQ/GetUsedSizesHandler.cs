using AutoMapper;
using E_Commerce_Inerno.Core.RepositoryContracts.ISizeRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.SizeDTO;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.SIze.Query.GetUsedSizesQ
{
    public class GetUsedSizesHandler : IRequestHandler<GetUsedSizesQuery, Result<IEnumerable<SizeResponse>>>
    {
        private readonly ISizeRepository _sizeRepo;
        private readonly IMapper _mapper;

        public GetUsedSizesHandler(ISizeRepository sizeRepo, IMapper mapper)
        {
            _sizeRepo = sizeRepo;
            _mapper = mapper;
        }

        public async Task<Result<IEnumerable<SizeResponse>>> Handle(GetUsedSizesQuery request, CancellationToken cancellationToken)
        {
            var sizes = await _sizeRepo.GetSizesUsedInProducts();
            if (!sizes.Any())
            {
                return Result<IEnumerable<SizeResponse>>.NotFound("No sizes used in products were found.");
            }

            return Result<IEnumerable<SizeResponse>>.Success(sizes.Select(s => _mapper.Map<SizeResponse>(s)));
        }
    }
}
