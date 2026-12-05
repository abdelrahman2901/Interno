using E_Commerce_Interno.Domain.Entity;

namespace E_Commerce_Inerno.Core.RepositoryContracts.IBannerRepo
{
    public interface IBannerRepository
    {

        Task<IEnumerable<BannerSlide>> GetAllBanners();
        Task<IEnumerable<BannerSlide>> GetAllBannersForAdmin();
        Task<BannerSlide?> GetBannerByID(Guid id,bool AsTracking);
        Task<bool> AddAsync(BannerSlide slide);
        Task<bool> SaveChanges();
    }
}
