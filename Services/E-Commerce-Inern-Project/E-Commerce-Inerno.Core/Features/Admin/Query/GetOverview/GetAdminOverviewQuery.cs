using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.AdminDTO;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.Admin.Query.GetOverview
{
    public record GetAdminOverviewQuery : IRequest<Result<AdminOverviewResponse>>;
}
