using E_Commerce_Inerno.Core.Features.Categories.Commands.CreateCategoryCommad;
using E_Commerce_Inerno.Core.Features.Categories.Commands.DeleteCategoryCommand;
using E_Commerce_Inerno.Core.Features.Categories.Commands.UpdateCategoryCommand;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.CategoryDTO;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce_Inerno.API.Controllers.CategoryControl.Commands
{
    [Authorize(Roles = "Admin")]
    [Route("api/Category")]
    [ApiController]
    public class CategoryCommandsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CategoryCommandsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("[action]")]
        public async Task<Result<CategoryResponse>> CreateNewCategory([FromForm] CreateCategoryRequest Request)
        {
            Guid ActorID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            return await _mediator.Send(ToCommand(Request, ActorID));
        }

        [HttpPut("[action]/{CategoryID}")]
        public async Task<Result<bool>> DeleteCategory(Guid CategoryID)
        {
            Guid ActorID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            return await _mediator.Send(new DeleteCategoryCmd(ActorID, CategoryID));
        }

        [HttpPut("[action]")]
        public async Task<Result<CategoryResponse>> UpdateCategory([FromForm] UpdateCategoryRequest Request)
        {
            Guid ActorID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            return await _mediator.Send(ToCommand(Request, ActorID));
        }

        private static CreateCategoryCommand ToCommand(CreateCategoryRequest request, Guid actorID) => new()
        {
            ActorID = actorID,
            CategoryName = request.CategoryName,
            ParentCategoryID = request.ParentCategoryID,
            CategoryImage = request.CategoryImage
        };

        private static UpdateCategoryCommand ToCommand(UpdateCategoryRequest request, Guid actorID) => new()
        {
            ActorID = actorID,
            CategoryID = request.CategoryID,
            CategoryName = request.CategoryName,
            ParentCategoryID = request.ParentCategoryID,
            CategoryImage = request.CategoryImage
        };
    }
}
