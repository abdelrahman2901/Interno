using AutoMapper;
using E_Commerce_Inerno.Core.Communication;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO;
using E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO.Enum;
using E_Commerce_Inerno.Core.RepositoryContracts.ICartItemRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.ICartRepo;
using E_Commerce_Inerno.Core.RepositoryContracts.IWishListRepo;
using E_Commerce_Interno.Domain.Common;
using E_Commerce_Interno.Domain.Entity;
using MediatR;

namespace E_Commerce_Inerno.Core.Features.CartItem.Commands.AddCartItemCmd
{
    public class AddCartItemHandler : IRequestHandler<AddCartItemRequest, Result<bool>>
    {
        private readonly ICartItemRepository _cartItemRepository;
        private readonly ICartRepository _cartRepository;
        private readonly IWishListRepository _WishlistRepo;
        private readonly IMapper _mapper;
        private readonly IInternoEventPublisher _Publisher;


        public AddCartItemHandler(ICartItemRepository cartItemRepository, IWishListRepository WishlistRepo, IInternoEventPublisher Publisher, ICartRepository cartRepository, IMapper mapper)
        {
            _cartItemRepository = cartItemRepository;
            _WishlistRepo = WishlistRepo;
            _cartRepository = cartRepository;
            _mapper = mapper;
            _Publisher = Publisher;
        }

        public async Task<Result<bool>> Handle(AddCartItemRequest request, CancellationToken cancellationToken)
        {
            Cart? UserCart = await _cartRepository.GetCartByUserID(request.UserID);
            if (UserCart == null)
            {
                return Result<bool>.NotFound("User Doesnt has Cart");
            }

            IEnumerable<Guid> ProductIDs = [];

            if (request.ProductID == null)
                ProductIDs = await _WishlistRepo.GetProductIDsFromWishList(request.UserID);
            else
                ProductIDs.ToList().Add(request.ProductID ?? Guid.Empty);

            List<CartItems> items = new();

            foreach (var productID in ProductIDs)
            {
                items.Add(new CartItems()
                {
                    CartItemID = Guid.NewGuid(),
                    CartID = UserCart.CartID,
                    ProductID = productID,
                    AddedDate = DateTime.Now,
                    IsDeleted = false,
                    Quantity = 1
                });
            }

            bool result = await _cartItemRepository.AddCartItemList(items);
            if (!result)
            {
                return Result<bool>.InternalError("Failed To Add Items");
            }

            if (!await _cartItemRepository.SaveChanges())
            {
                return Result<bool>.InternalError("Failed to Save Changes");
            }

            string JsonNewValues = AuditMetadataBuilder.BuildCreate(items);

            AuditRequest AuditRequest = new(request.UserID, ActionTypeEnum.Create, nameof(CartItems), null, JsonNewValues);
            await _Publisher.PublishAuditAsync(AuditRequest);

            return Result<bool>.Success(_mapper.Map<bool>(result));
        }
    }
}
