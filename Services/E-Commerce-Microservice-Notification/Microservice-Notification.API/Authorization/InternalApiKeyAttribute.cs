using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Security.Cryptography;
using System.Text;

namespace Microservice_Notification.API.Authorization
{
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
    public sealed class InternalApiKeyAttribute : Attribute, IAsyncActionFilter
    {
        private const string HeaderName = "X-Internal-Api-Key";
        private const string ConfigurationKey = "InternalApiKey";

        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var expectedKey = context.HttpContext.RequestServices
                .GetRequiredService<IConfiguration>()[ConfigurationKey];

            var providedKey = context.HttpContext.Request.Headers[HeaderName].ToString();

            if (string.IsNullOrWhiteSpace(expectedKey) || !KeysMatch(expectedKey, providedKey))
            {
                context.Result = new UnauthorizedObjectResult(new
                {
                    isSuccess = false,
                    errorMessage = "Invalid or missing internal API key.",
                    statusCode = StatusCodes.Status401Unauthorized
                });
                return;
            }

            await next();
        }

        private static bool KeysMatch(string expected, string provided)
        {
            var expectedBytes = Encoding.UTF8.GetBytes(expected);
            var providedBytes = Encoding.UTF8.GetBytes(provided);

            return expectedBytes.Length == providedBytes.Length
                && CryptographicOperations.FixedTimeEquals(expectedBytes, providedBytes);
        }
    }
}
