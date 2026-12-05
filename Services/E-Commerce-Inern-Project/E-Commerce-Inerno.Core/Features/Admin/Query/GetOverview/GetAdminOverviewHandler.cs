using E_Commerce_Inerno.Core.RepositoryContracts.IOrdersRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IProductRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.AdminDTO;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace E_Commerce_Inerno.Core.Features.Admin.Query.GetOverview
{
    internal class GetAdminOverviewHandler : IRequestHandler<GetAdminOverviewQuery, Result<AdminOverviewResponse>>
    {
        private readonly IOrdersRepository _ordersRepository;
        private readonly IUserRepository _usersRepository;
        private readonly IProductViewRepository _productsRepository;

        public GetAdminOverviewHandler(IOrdersRepository ordersRepository, IUserRepository usersRepository, IProductViewRepository productsRepository)
        {
            _ordersRepository = ordersRepository;
            _usersRepository = usersRepository;
            _productsRepository = productsRepository;
        }

        public async Task<Result<AdminOverviewResponse>> Handle(GetAdminOverviewQuery request, CancellationToken cancellationToken)
        {
            var userQuery = _usersRepository.GetAllUsersQuery();
            var ordersQuery = _ordersRepository.GetAllOrdersQuery();
            var productsQuery = _productsRepository.GetProductsQuery(cancellationToken);

            var totalUsers = await userQuery.CountAsync(cancellationToken);
            var totalProducts = await productsQuery.CountAsync(cancellationToken);
            
            var orderstats = await ordersQuery.GroupBy(_=>1).Select(r=>new {totalOrders = r.Count(), totalRevenue = r.Sum(o => o.TotalAmount)}).FirstOrDefaultAsync(cancellationToken);

            var response = new AdminOverviewResponse
            {
                TotalUsers = totalUsers,
                TotalOrders = orderstats.totalOrders,
                TotalRevenue = orderstats.totalRevenue,
                TotalProducts = totalProducts
            };
            return Result<AdminOverviewResponse>.Success(response);
        }
    }
}
