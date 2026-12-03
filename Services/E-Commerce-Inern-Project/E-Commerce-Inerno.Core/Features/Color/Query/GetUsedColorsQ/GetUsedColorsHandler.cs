using AutoMapper;
using E_Commerce_Inerno.Core.RepositoryContracts.IColorRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.ColorDTO;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.Color.Query.GetUsedColorsQ
{
    public class GetUsedColorsHandler : IRequestHandler<GetUsedColorsQuery, Result<IEnumerable<ColorResponse>>>
    {
        private readonly IColorRepository _colorRepo;
        private readonly IMapper _mapper;

        public GetUsedColorsHandler(IColorRepository colorRepository, IMapper mapper)
        {
            _colorRepo = colorRepository;
            _mapper = mapper;
        }

        public async Task<Result<IEnumerable<ColorResponse>>> Handle(GetUsedColorsQuery request, CancellationToken cancellationToken)
        {
            var colors = await _colorRepo.GetColorsUsedInProducts();
            if (!colors.Any())
            {
                return Result<IEnumerable<ColorResponse>>.NotFound("No colors used in products were found.");
            }

            return Result<IEnumerable<ColorResponse>>.Success(colors.Select(c => _mapper.Map<ColorResponse>(c)));
        }
    }
}
