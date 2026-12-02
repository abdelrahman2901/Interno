using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Color.Command.DeleteColorCmd
{
    public record DeleteColorRequest([property: JsonIgnore] Guid ActorID, Guid ColorID) : IRequest<Result<bool>>;

}
