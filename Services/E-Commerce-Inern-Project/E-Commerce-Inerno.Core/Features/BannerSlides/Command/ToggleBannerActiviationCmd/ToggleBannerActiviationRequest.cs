using E_Commerce_Interno.Domain.Common;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.BannerSlides.Command.ToggleBannerActiviationCmd
{
    public record ToggleBannerActiviationRequest([property: JsonIgnore] Guid ActorID, Guid BannerID) : IRequest<Result<bool>>;
}
