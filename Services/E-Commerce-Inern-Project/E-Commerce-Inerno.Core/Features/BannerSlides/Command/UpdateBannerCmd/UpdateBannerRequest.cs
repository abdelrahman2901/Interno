using E_Commerce_Interno.Domain.Common;
using MediatR;
using Microsoft.AspNetCore.Http;
using Swashbuckle.AspNetCore.Annotations;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.BannerSlides.Command.UpdateBannerCmd
{
    public class UpdateBannerCommand : IRequest<Result<bool>>
    {
        [JsonIgnore]
        public Guid ActorID { get; set; }

        public Guid BannerSlideID { get; set; }
        public string Title { get; set; }
        public string Subtitle { get; set; }
        public string CTA { get; set; }

        [SwaggerSchema(Nullable = true)]
        public Guid? BackgroundColorID { get; set; }
        [SwaggerSchema(Nullable = true)]
        public string? BackgroundColorHex { get; set; }
        [SwaggerSchema(Nullable = true)]
        public Guid? AccentColorID { get; set; }
        [SwaggerSchema(Nullable = true)]
        public string? AccentColorHex { get; set; }

        public string Label { get; set; }
        [SwaggerSchema(Nullable = true)]
        public string? BannerLink { get; set; }
        public IFormFile? BannerImage { get; set; }
    }
}
