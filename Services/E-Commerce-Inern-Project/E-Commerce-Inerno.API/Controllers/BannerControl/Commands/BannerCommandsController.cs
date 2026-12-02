using E_Commerce_Inerno.Core.Features.BannerSlides.Command.CreateBannerCmd;
using E_Commerce_Inerno.Core.Features.BannerSlides.Command.DeleteBannerCmd;
using E_Commerce_Inerno.Core.Features.BannerSlides.Command.ToggleBannerActiviationCmd;
using E_Commerce_Inerno.Core.Features.BannerSlides.Command.UpdateBannerCmd;
using E_Commerce_Interno.Domain.Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce_Inerno.API.Controllers.BannerControl.Commands
{
    [Authorize(Roles = "Admin")]
    [Route("api/Banner")]
    [ApiController]
    public class BannerCommandsController : ControllerBase
    {
        private readonly IMediator _MediatR;

        public BannerCommandsController(IMediator mediator)
        {
            _MediatR = mediator;
        }

        [HttpPost("[action]")]
        public async Task<Result<bool>> CreateBanner([FromForm] CreateBannerRequest request)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            request.ActorID = UserID;
            return await _MediatR.Send(request);
        }

        [HttpPut("[action]")]
        public async Task<Result<bool>> UpdateBanner([FromForm] UpdateBannerRequest request)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            request.ActorID = UserID;
            return await _MediatR.Send(request);
        }

        [HttpPut("[action]/{BannerID}")]
        public async Task<Result<bool>> DeleteBanner(Guid BannerID)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            return await _MediatR.Send(new DeleteBannerRequest(UserID, BannerID));
        }

        [HttpPut("[action]/{BannerID}")]
        public async Task<Result<bool>> ToggleBannerActiviation(Guid BannerID)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return await _MediatR.Send(new ToggleBannerActiviationRequest(UserID, BannerID));
        }
    }
}
