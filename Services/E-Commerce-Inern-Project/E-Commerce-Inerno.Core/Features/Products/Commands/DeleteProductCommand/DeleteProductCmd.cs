using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Products.Commands.DeleteProductCommand
{
    public record DeleteProductCmd([property: JsonIgnore] Guid ActorID, Guid ProductID) : IRequest<Result<bool>>;
}
