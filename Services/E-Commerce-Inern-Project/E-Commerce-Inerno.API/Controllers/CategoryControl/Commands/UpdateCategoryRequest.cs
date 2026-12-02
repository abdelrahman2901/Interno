using Microsoft.AspNetCore.Http;
using Swashbuckle.AspNetCore.Annotations;

namespace E_Commerce_Inerno.API.Controllers.CategoryControl.Commands
{
    public class UpdateCategoryRequest
    {
        public Guid? CategoryID { get; set; }
        public string? CategoryName { get; set; }
        [SwaggerSchema(Nullable = true)]
        public Guid? ParentCategoryID { get; set; }
        [SwaggerSchema(Nullable = true)]
        public IFormFile? CategoryImage { get; set; }
    }
}
