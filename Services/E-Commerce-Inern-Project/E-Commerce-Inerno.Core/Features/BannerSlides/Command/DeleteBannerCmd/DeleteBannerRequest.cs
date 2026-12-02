using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.BannerSlides.Command.DeleteBannerCmd
{
    public record DeleteBannerRequest([property: JsonIgnore] Guid ActorID, Guid BannerID) : IRequest<Result<bool>>;
}