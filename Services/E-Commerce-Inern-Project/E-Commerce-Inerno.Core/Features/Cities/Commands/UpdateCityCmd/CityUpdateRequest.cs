using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Cities.Commands.UpdateCityCmd
{
    public record CityUpdateRequest([property: JsonIgnore] Guid ActorID, Guid CityID, string CityName) : IRequest<Result<bool>>;
}
