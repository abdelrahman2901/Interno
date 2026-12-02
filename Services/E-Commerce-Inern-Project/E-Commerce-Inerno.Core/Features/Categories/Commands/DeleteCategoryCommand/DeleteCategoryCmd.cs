using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Categories.Commands.DeleteCategoryCommand
{
    public record DeleteCategoryCmd([property: JsonIgnore] Guid ActorID, Guid CatID) : IRequest<Result<bool>>;
}
