// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TokenMarketplace is Ownable, ReentrancyGuard {
    // Platform fee in basis points (100 = 1%)
    uint256 public platformFeeBps = 250; // 2.5%
    address public feeRecipient;
    
    // Listing counter
    uint256 private _listingIdCounter;
    
    struct TokenListing {
        uint256 listingId;
        address tokenContract;
        address seller;
        uint256 amount;           // Amount of tokens for sale
        uint256 pricePerToken;    // Price per token in wei
        bool active;
        uint256 createdAt;
    }
    
    // listingId => TokenListing
    mapping(uint256 => TokenListing) public listings;
    
    // tokenContract => seller => listingId[]
    mapping(address => mapping(address => uint256[])) public sellerListings;
    
    // Events
    event TokenListingCreated(
        uint256 indexed listingId,
        address indexed tokenContract,
        address indexed seller,
        uint256 amount,
        uint256 pricePerToken
    );
    
    event TokenListingCancelled(
        uint256 indexed listingId,
        address indexed seller
    );
    
    event TokenSale(
        uint256 indexed listingId,
        address indexed buyer,
        address indexed seller,
        uint256 amount,
        uint256 totalPrice,
        uint256 platformFee
    );
    
    event TokenListingUpdated(
        uint256 indexed listingId,
        uint256 newAmount,
        uint256 newPricePerToken
    );
    
    event PlatformFeeUpdated(uint256 newFeeBps);
    event FeeRecipientUpdated(address newRecipient);
    
    constructor(address _feeRecipient) {
        require(_feeRecipient != address(0), "TokenMarketplace: Invalid fee recipient");
        feeRecipient = _feeRecipient;
    }
    
    /**
     * @dev Create a listing for tokens
     */
    function createListing(
        address tokenContract,
        uint256 amount,
        uint256 pricePerToken
    ) external nonReentrant returns (uint256) {
        require(amount > 0, "TokenMarketplace: Amount must be greater than 0");
        require(pricePerToken > 0, "TokenMarketplace: Price must be greater than 0");
        require(tokenContract != address(0), "TokenMarketplace: Invalid token contract");
        
        IERC20 token = IERC20(tokenContract);
        require(token.balanceOf(msg.sender) >= amount, "TokenMarketplace: Insufficient balance");
        require(
            token.allowance(msg.sender, address(this)) >= amount,
            "TokenMarketplace: Insufficient allowance"
        );
        
        _listingIdCounter++;
        uint256 listingId = _listingIdCounter;
        
        listings[listingId] = TokenListing({
            listingId: listingId,
            tokenContract: tokenContract,
            seller: msg.sender,
            amount: amount,
            pricePerToken: pricePerToken,
            active: true,
            createdAt: block.timestamp
        });
        
        sellerListings[tokenContract][msg.sender].push(listingId);
        
        // Transfer tokens to marketplace (escrow)
        token.transferFrom(msg.sender, address(this), amount);
        
        emit TokenListingCreated(listingId, tokenContract, msg.sender, amount, pricePerToken);
        
        return listingId;
    }
    
    /**
     * @dev Cancel a listing and return tokens
     */
    function cancelListing(uint256 listingId) external nonReentrant {
        TokenListing storage listing = listings[listingId];
        require(listing.active, "TokenMarketplace: Listing not active");
        require(listing.seller == msg.sender, "TokenMarketplace: Not the seller");
        
        listing.active = false;
        
        // Return tokens to seller
        IERC20 token = IERC20(listing.tokenContract);
        token.transfer(listing.seller, listing.amount);
        
        emit TokenListingCancelled(listingId, msg.sender);
    }
    
    /**
     * @dev Buy tokens from a listing
     */
    function buyTokens(uint256 listingId, uint256 amount) external payable nonReentrant {
        TokenListing storage listing = listings[listingId];
        require(listing.active, "TokenMarketplace: Listing not active");
        require(amount > 0 && amount <= listing.amount, "TokenMarketplace: Invalid amount");
        require(msg.sender != listing.seller, "TokenMarketplace: Cannot buy own tokens");
        
        uint256 totalPrice = amount * listing.pricePerToken;
        require(msg.value >= totalPrice, "TokenMarketplace: Insufficient payment");
        
        // Calculate fees
        uint256 platformFee = (totalPrice * platformFeeBps) / 10000;
        uint256 sellerProceeds = totalPrice - platformFee;
        
        // Update listing
        listing.amount -= amount;
        if (listing.amount == 0) {
            listing.active = false;
        }
        
        // Transfer tokens to buyer
        IERC20 token = IERC20(listing.tokenContract);
        token.transfer(msg.sender, amount);
        
        // Transfer payments
        (bool successSeller, ) = payable(listing.seller).call{value: sellerProceeds}("");
        require(successSeller, "TokenMarketplace: Seller payment failed");
        
        if (platformFee > 0) {
            (bool successPlatform, ) = payable(feeRecipient).call{value: platformFee}("");
            require(successPlatform, "TokenMarketplace: Platform fee payment failed");
        }
        
        // Refund excess payment
        if (msg.value > totalPrice) {
            (bool successRefund, ) = payable(msg.sender).call{value: msg.value - totalPrice}("");
            require(successRefund, "TokenMarketplace: Refund failed");
        }
        
        emit TokenSale(listingId, msg.sender, listing.seller, amount, totalPrice, platformFee);
    }
    
    /**
     * @dev Update listing (amount or price)
     */
    function updateListing(uint256 listingId, uint256 newAmount, uint256 newPricePerToken) external {
        TokenListing storage listing = listings[listingId];
        require(listing.active, "TokenMarketplace: Listing not active");
        require(listing.seller == msg.sender, "TokenMarketplace: Not the seller");
        require(newAmount > 0, "TokenMarketplace: Amount must be greater than 0");
        require(newPricePerToken > 0, "TokenMarketplace: Price must be greater than 0");
        
        IERC20 token = IERC20(listing.tokenContract);
        
        // Handle amount changes
        if (newAmount > listing.amount) {
            // Need more tokens
            uint256 additionalAmount = newAmount - listing.amount;
            require(
                token.allowance(msg.sender, address(this)) >= additionalAmount,
                "TokenMarketplace: Insufficient allowance for additional tokens"
            );
            token.transferFrom(msg.sender, address(this), additionalAmount);
        } else if (newAmount < listing.amount) {
            // Return excess tokens
            uint256 excessAmount = listing.amount - newAmount;
            token.transfer(msg.sender, excessAmount);
        }
        
        listing.amount = newAmount;
        listing.pricePerToken = newPricePerToken;
        
        emit TokenListingUpdated(listingId, newAmount, newPricePerToken);
    }
    
    /**
     * @dev Get listing details
     */
    function getListing(uint256 listingId) external view returns (TokenListing memory) {
        return listings[listingId];
    }
    
    /**
     * @dev Get seller's listings for a token
     */
    function getSellerListings(address tokenContract, address seller) external view returns (uint256[] memory) {
        return sellerListings[tokenContract][seller];
    }
    
    /**
     * @dev Set platform fee (only owner)
     */
    function setPlatformFee(uint256 newFeeBps) external onlyOwner {
        require(newFeeBps <= 1000, "TokenMarketplace: Fee too high"); // Max 10%
        platformFeeBps = newFeeBps;
        emit PlatformFeeUpdated(newFeeBps);
    }
    
    /**
     * @dev Set fee recipient (only owner)
     */
    function setFeeRecipient(address newRecipient) external onlyOwner {
        require(newRecipient != address(0), "TokenMarketplace: Invalid recipient");
        feeRecipient = newRecipient;
        emit FeeRecipientUpdated(newRecipient);
    }
    
    /**
     * @dev Emergency withdraw (only owner)
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "TokenMarketplace: No funds");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "TokenMarketplace: Withdrawal failed");
    }
}
