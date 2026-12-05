using Microservice_Notifications.Domain.Entity;
using Microsoft.EntityFrameworkCore;
namespace Microservice_Notification.Infrastructure.ApplicationContext
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
      : base(options)
        {
        }

        public DbSet<Notifications> Notifications { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            builder.Entity<Notifications>(entity =>
            {
                entity.HasIndex(n => new { n.UserID, n.IsRead });
                entity.HasIndex(n => n.CreatedAt).IsDescending();
            });
        }

    }
}
