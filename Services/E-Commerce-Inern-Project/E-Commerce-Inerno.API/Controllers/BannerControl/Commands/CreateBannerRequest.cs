using Swashbuckle.AspNetCore.Annotations;

namespace E_Commerce_Inerno.API.Controllers.BannerControl.Commands
{
    public class CreateBannerRequest
    {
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
        [SwaggerSchema(Nullable = true)]
        public IFormFile? BannerImage { get; set; }
    }
}
