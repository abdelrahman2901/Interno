using Microservice_Audit.Domain.Entity;
using Microservice_Audit.Domain.Enum;
using Microsoft.EntityFrameworkCore;
namespace Microservice_Audit.Infrastructure.ApplicationContext
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
      : base(options)
        {
        }

        public DbSet<Audit> Audit { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            builder.Entity<Audit>(entity =>
            {
                entity.Property(p => p.ActionType).HasConversion<string>();

                entity.ToTable(table =>
                    table.HasCheckConstraint(
                        "CK_Audit_ActionType",
                        $"[ActionType] IN ('{string.Join("', '", Enum.GetNames<ActionTypeEnum>())}')"
                    ));

                entity.HasIndex(a => a.CreatedAt).IsDescending();
                entity.HasIndex(a => a.CreatedByUser);
                entity.HasIndex(a => a.ActionType);
                entity.HasIndex(a => a.EntityName);
            });
        }

    }
}
