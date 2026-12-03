using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.ColorDTO;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.Color.Query.GetUsedColorsQ
{
    public record GetUsedColorsQuery() : IRequest<Result<IEnumerable<ColorResponse>>>;
}
