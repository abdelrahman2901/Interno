using E_Commerce_Inerno.Core.Features.Color.Command.CreateColorCmd;
using E_Commerce_Inerno.Core.Features.Color.Command.DeleteColorCmd;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.ColorDTO;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce_Inerno.API.Controllers.ColorControl.Commands
{
    [Authorize(Roles = "Admin")]
    [Route("api/Color")]
    [ApiController]
    public class ColorCommandsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ColorCommandsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("[action]")]
        [Authorize]
        public async Task<Result<ColorResponse>> CraeteColor(ColorRequest request)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            request.ActorID = UserID;
            return await _mediator.Send(request);
        }

        [HttpPut("[action]/{ColorID}")]
        [Authorize]
        public async Task<Result<bool>> DeleteColor(Guid ColorID)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
 
            return await _mediator.Send(new DeleteColorRequest(UserID,ColorID));
        }
    }
}
