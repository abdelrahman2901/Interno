using E_Commerce_Inerno.Core.Domain.RepositoryContracts.IUserRolesRepo;
using E_Commerce_Inerno.Core.ServicesContracts.IJWTServices;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.AuthDTO;
using E_Commerce_Interno.Domain.Entity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace E_Commerce_Inerno.Core.Services.JwtServices
{
    public class JwtService : IJwtService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<JwtService> _logger;
        private readonly IUserRolesRepository _RolesRepo;
        public JwtService(IConfiguration configuration, ILogger<JwtService> logger, IUserRolesRepository rolesRepo)
        {
            _configuration = configuration;
            _logger = logger;
            _RolesRepo = rolesRepo;
        }

        public async Task<AuthTokenResponse> CreateJwtToken(ApplicationUser user)
        {
            bool isDocker = Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER") == "true";
            bool IsDev = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Development";
            var jwtKey = _configuration["JWT:Key"];
            var issuer = IsDev ? (isDocker ? _configuration["JWT:Docker_Issuer"] : _configuration["JWT:Https_Issuer"]) : _configuration["JWT:Issuer"];
            var audience = _configuration["JWT:Audience"];
            DateTime TokenExpireTime = DateTime.UtcNow.AddMinutes(int.Parse(_configuration["JWT:ExpireTime"]));
            var roles = await _RolesRepo.GetRolesAsync(user);

            var TokenClaim = new List<Claim>
            {
            new (JwtRegisteredClaimNames.Sub, user.UserID.ToString()),
            new (JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new (JwtRegisteredClaimNames.Iat,DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString()),
            new (ClaimTypes.NameIdentifier, user.UserID.ToString()),
            new (ClaimTypes.Name, user.PersonName),
            new (ClaimTypes.Email, user.Email),
            };

            foreach (var role in roles)
            {
                TokenClaim.Add(new Claim(ClaimTypes.Role, role));
            }


            SymmetricSecurityKey securityKey = new(Encoding.UTF8.GetBytes(jwtKey));

            SigningCredentials Credentials = new(securityKey, SecurityAlgorithms.HmacSha256);

            JwtSecurityToken JwtToken = new JwtSecurityToken(issuer: issuer, audience: audience, claims: TokenClaim, signingCredentials: Credentials, expires: TokenExpireTime);

            JwtSecurityTokenHandler handler = new();
            string Token = handler.WriteToken(JwtToken);


            return new AuthTokenResponse
            {
                PersonName = user.PersonName,
                Email = user.Email,
                roles = roles,
                Token = Token,
                Expiration = TokenExpireTime,
                RefreshToken = GenerateRefreshToken(),
                RefreshTokenExpirationDateTime = DateTime.UtcNow.AddDays(double.Parse(_configuration["JWT:RefreshToken:ExpireTime"]))
            };
        }

        public Result<ClaimsPrincipal?> GetPrincipalFromJwtToken(string? token,string jwtKey,string issuer,string audience)
        {
            TokenValidationParameters validators = new TokenValidationParameters()
            {
                ValidateIssuer = true,
                ValidIssuer = issuer,
                ValidateAudience = true,
                ValidAudience = audience,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
                ValidateLifetime = false,
                RoleClaimType = ClaimTypes.Role,
                NameClaimType = ClaimTypes.NameIdentifier,
            };

            JwtSecurityTokenHandler handler = new();
            ClaimsPrincipal principal = handler.ValidateToken(token, validators, out SecurityToken securityToken);

            if (securityToken is not JwtSecurityToken jwtSecurityToken || !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
            {
               return Result<ClaimsPrincipal?>.BadRequest("invalid token");
            }

            return Result<ClaimsPrincipal?>.Success(principal);
        }

        private string GenerateRefreshToken()
        {
            byte[] bytes = new byte[64];
            var randomNumber = RandomNumberGenerator.Create();
            randomNumber.GetBytes(bytes);
            return Convert.ToBase64String(bytes);
        }
    }
}
