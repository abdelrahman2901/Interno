using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.AreaDTO;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Areas.Commands.CreateAreaCmd
{
    public record AreaRequest([property: JsonIgnore] Guid ActorID, Guid CityID, string AreaName) : IRequest<Result<AreaResponse>>;
}
