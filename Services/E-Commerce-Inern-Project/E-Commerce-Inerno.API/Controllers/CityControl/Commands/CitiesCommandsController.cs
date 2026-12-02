using E_Commerce_Inerno.Core.Features.Cities.Commands.CreateCityCmd;
using E_Commerce_Inerno.Core.Features.Cities.Commands.DeleteCityCmd;
using E_Commerce_Inerno.Core.Features.Cities.Commands.UpdateCityCmd;
using E_Commerce_Interno.Domain.Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce_Inerno.API.Controllers.CityControl.Commands
{
    [AllowAnonymous]
    [Route("api/Cities")]
    [ApiController]
    public class CitiesCommandsController : ControllerBase
    {
        private readonly IMediator _MediatR;

        public CitiesCommandsController(IMediator MediatR)
        {
            _MediatR = MediatR;
        }

        [HttpPut("[action]")]
        public async Task<Result<bool>> PutCity(CityUpdateRequest CityRequest)
        {
            var ActorID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            CityRequest = CityRequest with { ActorID = ActorID };

            return await _MediatR.Send(CityRequest);
        }

        [HttpPost("[action]")]
        public async Task<Result<bool>> PostCity(CityRequest CityRequest)
        {
            var ActorID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            CityRequest = CityRequest with { ActorID = ActorID };
            return await _MediatR.Send(CityRequest);
        }

        [HttpPut("[action]/{id}")]
        public async Task<Result<bool>> DeleteCity(Guid id)
        {
            var ActorID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

            return await _MediatR.Send(new DeleteCityRequest(ActorID, id));
        }
    }
}
