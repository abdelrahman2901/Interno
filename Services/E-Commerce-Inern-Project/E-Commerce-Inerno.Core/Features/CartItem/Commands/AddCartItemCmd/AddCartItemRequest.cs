using E_Commerce_Interno.Domain.Common;
using MediatR;
using Swashbuckle.AspNetCore.Annotations;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Features.CartItem.Commands.AddCartItemCmd
{
    public class AddCartItemRequest : IRequest<Result<bool>>
    {
        [JsonIgnore]
        [SwaggerSchema(Nullable = true)]
        public Guid UserID { get; set; }
        [SwaggerSchema(Nullable = true)]
        public Guid? ProductID { get; }
    }
}
