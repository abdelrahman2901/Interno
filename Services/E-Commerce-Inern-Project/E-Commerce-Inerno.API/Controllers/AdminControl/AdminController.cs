using E_Commerce_Inerno.Core.Features.Admin.Query.GetOverview;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.AdminDTO;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace E_Commerce_Inerno.API.Controllers.AdminControl
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly ILogger<AdminController> _logger;
        public AdminController(IMediator mediator, ILogger<AdminController> logger)
        {
            _mediator = mediator;
            _logger = logger;
        }

        [HttpGet("[action]")]
        public async Task<Result<AdminOverviewResponse>> GetOverView()
        {
            _logger.LogInformation("Fetching admin overview data.");
            var result = await _mediator.Send(new GetAdminOverviewQuery());
            _logger.LogInformation("Admin overview data fetched successfully.");
            return result;
        }
    }
}
