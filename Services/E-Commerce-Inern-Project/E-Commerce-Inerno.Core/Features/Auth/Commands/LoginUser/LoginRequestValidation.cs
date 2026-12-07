using E_Commerce_Inerno.Core.Validation;
using FluentValidation;

namespace E_Commerce_Inerno.Core.Features.Auth.Commands.LoginUser
{
    public class LoginRequestValidation : AbstractValidator<LoginUserCommand>
    {
        public LoginRequestValidation()
        {
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email or phone number is required");

            When(x => !string.IsNullOrWhiteSpace(x.Email) && x.Email.Contains('@'), () =>
            {
                RuleFor(x => x.Email)
                    .EmailAddress().WithMessage("Use a valid email format");
            });

            When(x => !string.IsNullOrWhiteSpace(x.Email) && !x.Email.Contains('@'), () =>
            {
                RuleFor(x => x.Email)
                    .Must(EgyptianPhone.IsValid)
                    .WithMessage(EgyptianPhone.ErrorMessage);
            });

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required")
                .MinimumLength(5).WithMessage("Password must be at least 5 characters long");
        }
    }
}
