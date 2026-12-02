using E_Commerce_Inerno.Core.RepositoryContracts.IAuthRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IUserRepo;
using E_Commerce_Inerno.Core.ServicesContracts.IJWTServices;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.DTO.AuthDTO;
using E_Commerce_Interno.Domain.Entity;
using MediatR;
using Microsoft.Extensions.Configuration;
using System.Security.Claims;

namespace E_Commerce_Inerno.Core.Features.Auth.Commands.RefreshToken
{
    public class RefreshTokenHandler : IRequestHandler<RefreshTokenCommand, Result<AuthTokenResponse>>
    {
        private readonly IAuthRepository _AuthRepo;
        private readonly IUserRepository _UserRepo;
        private readonly IJwtService _JwtService;
        private readonly string _jwtKey;
        private readonly string _issuer;
        private readonly string _audience;

        public RefreshTokenHandler(IAuthRepository AuthRepo, IUserRepository UserRepo, IJwtService JwtService, IConfiguration Configuration)
        {
            _AuthRepo = AuthRepo;
            _UserRepo = UserRepo;
            _JwtService = JwtService;

            bool isDocker = Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER") == "true";
            bool IsDev = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Development";

            _jwtKey = Configuration["JWT:Key"];
            _issuer = IsDev ? (isDocker ? Configuration["JWT:Docker_Issuer"] : Configuration["JWT:Https_Issuer"]) : Configuration["JWT:Issuer"];
            _audience = Configuration["JWT:Audience"];
        }

        public async Task<Result<AuthTokenResponse>> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
        {
            var tokenModel = request.TokenModel;
            try
            {
                Result<ClaimsPrincipal?> principal = _JwtService.GetPrincipalFromJwtToken(tokenModel.token, _jwtKey, _issuer, _audience);
                if (principal == null || !principal.IsSuccess)
                {
                    return Result<AuthTokenResponse>.BadRequest(principal.ErrorMessage);
                }

                ApplicationUser? user = await _UserRepo.GetApplicationUserByEmail(principal.Data?.FindFirst(ClaimTypes.Email).Value, true);

                if (user == null || user.RefreshToken != tokenModel.refreshToken || user.RefreshTokenExpirtation <= DateTime.UtcNow)
                {
                    return Result<AuthTokenResponse>.BadRequest($@"Invalid refresh token , possible Reasons : 
                            user:{user.PersonName}, user token doesnt equel to tokenmodel :{user.RefreshToken != tokenModel.refreshToken} ,
                         user refresh token is expired : {user.RefreshTokenExpirtation <= DateTime.UtcNow}");
                }

                AuthTokenResponse authenticationResponse = await _JwtService.CreateJwtToken(user);
                user.RefreshToken = authenticationResponse.RefreshToken;
                user.RefreshTokenExpirtation = authenticationResponse.RefreshTokenExpirationDateTime;

                return await _AuthRepo.SaveChanges() ? Result<AuthTokenResponse>.Success(authenticationResponse)
                     : Result<AuthTokenResponse>.InternalError("Failed To Update User After Refresh Token");
            }
            catch (Exception ex)
            {
                return Result<AuthTokenResponse>.InternalError(ex.Message);
            }
        }
    }
}
