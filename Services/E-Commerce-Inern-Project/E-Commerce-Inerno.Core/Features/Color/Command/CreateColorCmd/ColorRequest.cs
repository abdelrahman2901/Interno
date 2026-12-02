using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.ColorDTO;
using MediatR;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.Color.Command.CreateColorCmd
{
    public class ColorRequest : IRequest<Result<ColorResponse>>
    {
        [JsonIgnore]
        public Guid ActorID { get; set; }
        public string? ColorName { get; set; }
        public string? ColorHexCode { get; set; }
    }
}
