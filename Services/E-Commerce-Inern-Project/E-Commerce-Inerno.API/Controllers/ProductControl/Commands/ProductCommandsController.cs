using E_Commerce_Inerno.Core.Features.Products.Commands.CreateProductCommand;
using E_Commerce_Inerno.Core.Features.Products.Commands.DeleteProductCommand;
using E_Commerce_Inerno.Core.Features.Products.Commands.UpdateProductCommand;
using E_Commerce_Interno.Domain.Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce_Inerno.API.Controllers.ProductControl.Commands
{
    [Authorize(Roles = "Admin")]
    [AllowAnonymous]
    [Route("api/Product")]
    public class ProductCommandsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ProductCommandsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost]
        public async Task<Result<bool>> CreateNewProduct([FromForm] ProductRequest Request)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            Request.ActorID = UserID;
            return await _mediator.Send(Request);
        }

        [HttpPut]
        public async Task<Result<bool>> UpdateProduct(ProductUpdateRequest Request)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            Request.ActorID = UserID;
            return await _mediator.Send(Request);
        }

        [HttpDelete("{ProductID}")]
        public async Task<Result<bool>> DeleteProduct(Guid ProductID)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return await _mediator.Send(new DeleteProductCmd(UserID, ProductID));
        }
    }
}
