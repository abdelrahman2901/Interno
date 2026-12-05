
using E_Commerce_Inerno.Core.RepositoryContracts.IBannerRepo;
using E_Commerce_Inerno.Infrastructure.ApplicationDbContext;
using E_Commerce_Interno.Domain.Entity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace E_Commerce_Inerno.Infrastructure.Repository.BannerRepo
{
    public class BannerRepository : IBannerRepository
    {
        private readonly ApplicationDBContext _context;
        private readonly ILogger<BannerRepository> _logger;

        public BannerRepository(ApplicationDBContext context, ILogger<BannerRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<bool> AddAsync(BannerSlide slide)
        {
            try
            {
                await _context.BannerSlides.AddAsync(slide);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError("Error while adding BannerSlide Exception :{message}", ex.Message);
                if (ex.InnerException != null) 
                {
                    _logger.LogError("Error while adding BannerSlide InnerException: {message}", ex.InnerException.Message);
                }
                return false;
            }
        }

         

        public async Task<IEnumerable<BannerSlide>> GetAllBanners()
        {
            try
            {
                return await _context.BannerSlides.AsNoTracking().Include(r => r.BackgroundColor).Include(c => c.AccentColor).Where(x => !x.IsDeleted && x.IsActive)
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError("Error while adding BannerSlide Exception :{message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("Error while adding BannerSlide InnerException: {message}", ex.InnerException.Message);
                }
                return [];
            }
        }

        public async Task<IEnumerable<BannerSlide>> GetAllBannersForAdmin()
        {
            try
            {
                return await _context.BannerSlides.AsNoTracking().Include(r => r.BackgroundColor).Include(c => c.AccentColor).Where(x => !x.IsDeleted)
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError("Error while getting BannerSlides for admin Exception :{message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("Error while getting BannerSlides for admin InnerException: {message}", ex.InnerException.Message);
                }
                return [];
            }
        }

        public async Task<BannerSlide?> GetBannerByID(Guid id,bool AsTracking)
        {
            try
            {
                IQueryable<BannerSlide> query = _context.BannerSlides;
                if (!AsTracking)
                {
                    query = query.AsNoTracking();
                }
                return await query.Include(r=>r.BackgroundColor).Include(c=>c.AccentColor).FirstOrDefaultAsync(x => x.BannerSlideID == id && !x.IsDeleted);
            }
            catch (Exception ex)
            {
                _logger.LogError("Error while GetByID_NoTracking BannerSlide Exception :{message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("Error while GetByID_NoTracking BannerSlide InnerException: {message}", ex.InnerException.Message);
                }
                return null;
            }
        }
        public async Task<bool> SaveChanges()
        {
            try
            {
               return  await _context.SaveChangesAsync()>0;
            }
            catch (Exception ex)
            {
                _logger.LogError("Error while SaveChanges BannerSlide Exception :{message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("Error while SaveChanges BannerSlide InnerException: {message}", ex.InnerException.Message);
                }
                return false;
            }
        }
    }
}
