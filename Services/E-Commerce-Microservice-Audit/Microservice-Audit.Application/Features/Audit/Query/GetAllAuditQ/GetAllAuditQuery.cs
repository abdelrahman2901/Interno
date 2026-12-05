using MediatR;
using Microservice_Audit.Core.Common;
using Microservice_Audit.Core.DTO.AuditDTO;


namespace Microservice_Audit.Application.Features.Audit.Query.GetAllAuditQ
{
    public record GetAllAuditQuery(int PageNumber = 1, int PageSize = 20) : IRequest<Result<PagedResult<AuditResponse>>>;
    
}
