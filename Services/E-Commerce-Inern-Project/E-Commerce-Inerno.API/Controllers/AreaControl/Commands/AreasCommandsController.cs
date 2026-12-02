using E_Commerce_Inerno.Core.Features.Areas.Commands.CreateAreaCmd;
using E_Commerce_Inerno.Core.Features.Areas.Commands.DeleteAreaCmd;
using E_Commerce_Inerno.Core.Features.Areas.Commands.UpdateAreaCmd;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.AreaDTO;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce_Inerno.API.Controllers.AreaControl.Commands
{
    [Route("api/Areas")]
    [ApiController]
    public class AreasCommandsController : ControllerBase
    {
        private readonly IMediator _MediatR;

        public AreasCommandsController(IMediator MediatR)
        {
            _MediatR = MediatR;
        }

        [HttpPut("[action]")]
        [Authorize(Roles = "Admin")]
        public async Task<Result<bool>> PutArea(AreaUpdateRequest areaRequest)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            areaRequest = areaRequest with { ActorID = UserID };
            return await _MediatR.Send(areaRequest);
        }

        [HttpPost("[action]")]
        [Authorize(Roles = "Admin")]
        public async Task<Result<AreaResponse>> PostArea(AreaRequest areaRequest)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            areaRequest = areaRequest with { ActorID = UserID };
            return await _MediatR.Send(areaRequest);
        }

        [HttpPut("[action]/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<Result<bool>> DeleteArea(Guid id)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return await _MediatR.Send(new DeleteAreaCmd(UserID, id));
        }
    }
}
