using E_Commerce_Inerno.Core.Features.OrderCoupon.Command.CreateCouponCmd;
using E_Commerce_Inerno.Core.Features.OrderCoupon.Command.DeleteCouponCmd;
using E_Commerce_Inerno.Core.Features.OrderCoupon.Command.UpdateCouponActivationCmd;
using E_Commerce_Inerno.Core.Features.OrderCoupon.Command.UpdateCouponCmd;
using E_Commerce_Interno.Domain.Common;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace E_Commerce_Inerno.API.Controllers.OrderCouponControl.Commands
{
    [Authorize(Roles = "Admin")]
    [Route("api/OrderCoupon")]
    [ApiController]
    public class OrderCouponCommandsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public OrderCouponCommandsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost]
        public async Task<Result<bool>> CreateCoupon(CreateCouponRequest request)
        {
            var UserID= Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            request= request with { ActorID = UserID};
            return await _mediator.Send(request);
        }

        [HttpPut("UpdateCoupon")]
        public async Task<Result<bool>> UpdateCoupon(UpdateCouponRequest request)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            request = request with { ActorID = UserID };
            return await _mediator.Send(request);
        }

        [HttpPut("DeleteCoupon/{CouponID}")]
        public async Task<Result<bool>> DeleteCoupon(Guid CouponID)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return await _mediator.Send(new DeleteCouponRequest(UserID, CouponID));
        }

        [HttpPut("UpdateCouponActivation/{CouponID}")]
        public async Task<Result<bool>> UpdateCouponActivation(Guid CouponID)
        {
            var UserID = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return await _mediator.Send(new UpdateCouponActivationRequest(UserID, CouponID));
        }
    }
}
