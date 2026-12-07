using E_Commerce_Inerno.Core.Validation;
using FluentValidation;

namespace E_Commerce_Inerno.Core.Features.Auth.Commands.UpdateUser
{
    public class UpdateUserRequestValidation : AbstractValidator<UpdateUserCommand>
    {
        public UpdateUserRequestValidation()
        {
            RuleFor(x => x.PersonName)
                .NotEmpty().WithMessage("Name is required")
                .MinimumLength(2).WithMessage("Name must be at least 2 characters");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Use a valid email format");

            RuleFor(x => x.PhoneNumber)
                .NotEmpty().WithMessage("Phone number is required")
                .Must(EgyptianPhone.IsValid)
                .WithMessage(EgyptianPhone.ErrorMessage);
        }
    }
}
