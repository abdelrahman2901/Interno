using E_Commerce_Inerno.Core.RepositoryContracts.IColorRepo;
using E_Commerce_Inerno.Infrastructure.ApplicationDbContext;
using E_Commerce_Interno.Domain.Entity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace E_Commerce_Inerno.Infrastructure.Repository.ColorsRepo
{
    public class ColorsRepository : IColorRepository
    {
        private readonly ApplicationDBContext _context;
        private readonly ILogger<ColorsRepository> _logger;
        public ColorsRepository(ApplicationDBContext context, ILogger<ColorsRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<bool> CreateColors(Colors color)
        {
            try
            {
                await _context.Color.AddAsync(color);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while creating a color. Exception : {message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while creating a color. InnerExceptionException : {message}", ex.InnerException.Message);
                } 
                return false;
            }
        }

        public async Task<IEnumerable<Colors>> GetAllColors()
        {
            try
            {
                return await _context.Color.AsNoTracking().ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while Getting a colors. Exception : {message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while Getting a colors. InnerExceptionException : {message}", ex.InnerException.Message);
                }
                return [];
            }
        }

        public async Task<IEnumerable<Colors>> GetColorsUsedInProducts()
        {
            try
            {
                return await _context.Color.AsNoTracking()
                    .Where(c => !c.IsDeleted && c.Products.Any(p => !p.IsDeleted))
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while Getting colors used in products. Exception : {message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while Getting colors used in products. InnerExceptionException : {message}", ex.InnerException.Message);
                }
                return [];
            }
        }

        public async Task<Colors?> GetColor(Guid ColorsID)
        {
            try
            {
                return await _context.Color.FirstOrDefaultAsync(c => c.ColorID == ColorsID);

            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while Getting a color. Exception : {message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while Getting a color. InnerExceptionException : {message}", ex.InnerException.Message);
                }
                return null;
            }
        }

        public async Task<bool> SaveChanges()
        {
            try
            {
            return    await _context.SaveChangesAsync()>0;
            }
            catch (Exception ex)
            {
                _logger.LogError("An error occurred while Saving Changes. Exception : {message}", ex.Message);
                if (ex.InnerException != null)
                {
                    _logger.LogError("An error occurred while Saving Changes. InnerExceptionException : {message}", ex.InnerException.Message);
                }
                return false;
            }
        }
    }
}
