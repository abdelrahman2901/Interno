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
            return await _MediatR.Send(ToCommand(request, UserID));
        }

        [HttpPut("[action]")]
        public async Task<Result<bool>> UpdateBanner([FromForm] UpdateBannerRequest request)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return await _MediatR.Send(ToCommand(request, UserID));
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

        private static CreateBannerCommand ToCommand(CreateBannerRequest request, Guid actorID) => new()
        {
            ActorID = actorID,
            Title = request.Title,
            Subtitle = request.Subtitle,
            CTA = request.CTA,
            BackgroundColorID = request.BackgroundColorID,
            BackgroundColorHex = request.BackgroundColorHex,
            AccentColorID = request.AccentColorID,
            AccentColorHex = request.AccentColorHex,
            Label = request.Label,
            BannerLink= request.BannerLink,
            BannerImage = request.BannerImage
        };

        private static UpdateBannerCommand ToCommand(UpdateBannerRequest request, Guid actorID) => new()
        {
            ActorID = actorID,
            BannerSlideID = request.BannerSlideID,
            Title = request.Title,
            Subtitle = request.Subtitle,
            CTA = request.CTA,
            BackgroundColorID = request.BackgroundColorID,
            BackgroundColorHex = request.BackgroundColorHex,
            AccentColorID = request.AccentColorID,
            AccentColorHex = request.AccentColorHex,
            Label = request.Label,
            BannerLink= request.BannerLink,
            BannerImage = request.BannerImage
        };
    }
}
