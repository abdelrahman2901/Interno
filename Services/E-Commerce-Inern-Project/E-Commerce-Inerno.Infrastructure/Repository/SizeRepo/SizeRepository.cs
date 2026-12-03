using E_Commerce_Inerno.Core.RepositoryContracts.ISizeRepo;
using E_Commerce_Inerno.Infrastructure.ApplicationDbContext;
using E_Commerce_Interno.Domain.Entity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace E_Commerce_Inerno.Infrastructure.Repository.SizeRepo
{
    public class SizeRepository : ISizeRepository
    {
        private readonly ApplicationDBContext _context;
        private readonly ILogger<SizeRepository> _logger;

        public SizeRepository(ApplicationDBContext context, ILogger<SizeRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<bool> CreateSize(Size size)
        {
            try
            {
                await _context.Size.AddAsync(size);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while creating a size Exception :{Message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while creating a size Exception :{Message}", ex.InnerException.Message);
                } 
                return false;
            }
            }

      
        public async Task<IEnumerable<Size>> GetAllSizes()
        {
            try
            {
                return await _context.Size.AsNoTracking().ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while  Getting a sizes Exception :{Message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while  Getting a sizes Exception :{Message}", ex.InnerException.Message);
                }
                return [];
            }
        }

        public async Task<IEnumerable<Size>> GetSizesUsedInProducts()
        {
            try
            {
                return await _context.Size.AsNoTracking()
                    .Where(s => !s.IsDeleted && s.Products.Any(p => !p.IsDeleted))
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while Getting sizes used in products Exception :{Message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while Getting sizes used in products Exception :{Message}", ex.InnerException.Message);
                }
                return [];
            }
        }

        public async Task<Size?> GetSize(Guid SizeID)
        {
            try
            {
                return await _context.Size.FirstOrDefaultAsync(s=>s.SizeID== SizeID);
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while  Getting a size Exception :{Message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while  Getting a size Exception :{Message}", ex.InnerException.Message);
                }
                return null;
            }
        }

        public async Task<bool> SaveChanges()
        {
            try
            {
             return   await _context.SaveChangesAsync()>0;
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while SavingChanges  Exception :{Message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while  SavingChanges Exception :{Message}", ex.InnerException.Message);
                }
                return false;
            }
        }
    }
}
