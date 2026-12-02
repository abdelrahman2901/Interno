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

            var totalUsersTask = await userQuery.CountAsync(cancellationToken);
            var totalOrdersTask = await ordersQuery.CountAsync(cancellationToken);
            var totalRevenueTask = await ordersQuery.SumAsync(o => o.TotalAmount, cancellationToken);
            var totalProductsTask = await productsQuery.CountAsync(cancellationToken);


            var totalUsers = totalUsersTask;
            var totalOrders = totalOrdersTask;
            var totalRevenue = totalRevenueTask;
            var totalProducts = totalProductsTask;
            var totalProfit = totalRevenue - (totalProducts * 10); // Example profit calculation

            var response = new AdminOverviewResponse
            {
                TotalUsers = totalUsers,
                TotalOrders = totalOrders,
                TotalRevenue = totalRevenue,
                TotalProfit = totalProfit,
                TotalProducts = totalProducts
            };
            return Result<AdminOverviewResponse>.Success(response);
        }
    }
}
