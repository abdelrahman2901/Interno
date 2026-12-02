using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Areas.Commands.DeleteAreaCmd
{
    public record DeleteAreaCmd([property: JsonIgnore] Guid ActorID, Guid AreaID) : IRequest<Result<bool>>;
}
