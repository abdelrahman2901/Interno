using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Cities.Commands.CreateCityCmd
{
    public record CityRequest([property: JsonIgnore] Guid ActorID, string CityName) : IRequest<Result<bool>>;
}
