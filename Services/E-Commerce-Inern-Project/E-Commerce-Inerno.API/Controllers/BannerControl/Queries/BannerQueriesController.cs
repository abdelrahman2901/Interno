using E_Commerce_Inerno.Core.Features.BannerSlides.Query.GetAllBannersQ;
using E_Commerce_Inerno.Core.Features.BannerSlides.Query.GetBannerByIDQ;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.BannerSlideDTO;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce_Inerno.API.Controllers.BannerControl.Queries
{
    [Route("api/Banner")]
    [ApiController]
    public class BannerQueriesController : ControllerBase
    {
        private readonly IMediator _MediatR;

        public BannerQueriesController(IMediator mediator)
        {
            _MediatR = mediator;
        }

        [HttpGet("[action]")]
        [AllowAnonymous]
        public async Task<Result<IEnumerable<BannerSlideResponse>>> GetAllBanners()
        {
            return await _MediatR.Send(new GetAllBannersQuery());
        }

        [HttpGet("[action]")]
        [Authorize(Roles = "Admin")]
        public async Task<Result<IEnumerable<BannerSlideResponse>>> GetAllBannersAdmin()
        {
            return await _MediatR.Send(new GetAllAdminBannersQuery());
        }

        [HttpGet("[action]/{BannerID}")]
        [Authorize(Roles = "Admin")]
        public async Task<Result<BannerSlideResponse>> GetBannnerByID(Guid BannerID)
        {
            return await _MediatR.Send(new GetBannerByIDQuery(BannerID));
        }
    }
}
