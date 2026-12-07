using E_Commerce_Inerno.Core.Validation;
using FluentValidation;

namespace E_Commerce_Inerno.Core.Features.Auth.Commands.RegisterUser
{
    public class RegisterRequestValidation : AbstractValidator<RegisterUserCommand>
    {
        public RegisterRequestValidation()
        {
            RuleFor(x => x.UserName)
                .NotEmpty().WithMessage("User name is required")
                .MinimumLength(2).WithMessage("User name must be at least 2 characters");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Use a valid email format");

            RuleFor(x => x.PhoneNumber)
                .NotEmpty().WithMessage("Phone number is required")
                .Must(EgyptianPhone.IsValid)
                .WithMessage(EgyptianPhone.ErrorMessage);

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required")
                .MinimumLength(5).WithMessage("Password must be at least 5 characters");

            RuleFor(x => x.ConfirmPassword)
                .NotEmpty().WithMessage("Confirm password is required")
                .Equal(x => x.Password).WithMessage("Passwords do not match");
        }
    }
}
