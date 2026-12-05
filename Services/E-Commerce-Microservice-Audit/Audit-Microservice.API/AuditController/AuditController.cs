using Audit_Microservice.API.Authorization;
using MediatR;
using Microservice_Audit.Application.Features.Audit.Command.CreateAuditCmd;
using Microservice_Audit.Application.Features.Audit.Query.GetAllAuditQ;
using Microservice_Audit.Core.Common;
using Microservice_Audit.Core.DTO.AuditDTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Audit_Microservice.API.AuditController
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuditController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AuditController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("[action]")]
        public async Task<Result<PagedResult<AuditResponse>>> GetAllAudit([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20)
        {
            return await _mediator.Send(new GetAllAuditQuery(pageNumber, pageSize));
        }

        [InternalApiKey]
        [HttpPost("[action]")]
        public async Task<Result<bool>> CreateAudit(CreateAuditRequest request)
        {
            return await _mediator.Send(request);
        }
    }
}