namespace E_Commerce_Inerno.Core.Features.Products.CacheHelper
{
    public static class ProductCacheKeys
    {
        public static string Query(int version, string parameters)
       => $"Products:V{version}:Query:{parameters}";

        public static string Count(int version, string parameters)
            => $"Products:V{version}:Count:{parameters}";

        public static int GetNewProductVersion(string? Version)
        {
            if (string.IsNullOrEmpty(Version))
            {
                return 1;
            }
        
            return int.Parse(Version) + 1;
        }
    }
}
