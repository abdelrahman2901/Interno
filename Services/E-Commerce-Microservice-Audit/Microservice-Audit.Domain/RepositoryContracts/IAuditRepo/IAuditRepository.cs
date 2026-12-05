using Microservice_Audit.Domain.Entity;

namespace Microservice_Audit.Domain.RepositoryContracts.IAuditsRepo
{
    public interface IAuditRepository
    {
        public Task<Audit?> GetAudit(Guid AuditID);
        public Task<(IEnumerable<Audit> Items, int TotalCount)> GetAudits(int pageNumber, int pageSize);
        public Task<bool> CreateAudit(Audit NewAudit);
        public Task<bool> SaveChanges();
    }
}