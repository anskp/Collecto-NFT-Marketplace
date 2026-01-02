// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/interfaces/IERC2981.sol";

contract Marketplace is Ownable, ReentrancyGuard {
    // Platform fee in basis points (100 = 1%)
    uint256 public platformFeeBps = 250; // 2.5%
    address public feeRecipient;
    
    // Listing counter
    uint256 private _listingIdCounter;
    
    struct Listing {
        uint256 listingId;
        address nftContract;
        uint256 tokenId;
        address seller;
        uint256 price;
        bool active;
        uint256 createdAt;
    }
    
    // listingId => Listing
    mapping(uint256 => Listing) public listings;
    
    // nftContract => tokenId => listingId
    mapping(address => mapping(uint256 => uint256)) public nftToListing;
    
    // Events
    event ListingCreated(
        uint256 indexed listingId,
        address indexed nftContract,
        uint256 indexed tokenId,
        address seller,
        uint256 price
    );
    
    event ListingCancelled(
        uint256 indexed listingId,
        address indexed seller
    );
    
    event Sale(
        uint256 indexed listingId,
        address indexed buyer,
        address indexed seller,
        uint256 price,
        uint256 platformFee,
        uint256 royaltyFee
    );
    
    event PlatformFeeUpdated(uint256 newFeeBps);
    event FeeRecipientUpdated(address newRecipient);
    
    constructor(address _feeRecipient) {
        require(_feeRecipient != address(0), "Marketplace: Invalid fee recipient");
        feeRecipient = _feeRecipient;
    }
    
    /**
     * @dev Create a listing for an NFT
     */
    function createListing(
        address nftContract,
        uint256 tokenId,
        uint256 price
    ) external nonReentrant returns (uint256) {
        require(price > 0, "Marketplace: Price must be greater than 0");
        require(nftContract != address(0), "Marketplace: Invalid NFT contract");
        
        IERC721 nft = IERC721(nftContract);
        require(nft.ownerOf(tokenId) == msg.sender, "Marketplace: Not the owner");
        require(
            nft.isApprovedForAll(msg.sender, address(this)) || 
            nft.getApproved(tokenId) == address(this),
            "Marketplace: Not approved"
        );
        
        // Check if already listed
        uint256 existingListingId = nftToListing[nftContract][tokenId];
        if (existingListingId != 0 && listings[existingListingId].active) {
            revert("Marketplace: Already listed");
        }
        
        _listingIdCounter++;
        uint256 listingId = _listingIdCounter;
        
        listings[listingId] = Listing({
            listingId: listingId,
            nftContract: nftContract,
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            active: true,
            createdAt: block.timestamp
        });
        
        nftToListing[nftContract][tokenId] = listingId;
        
        emit ListingCreated(listingId, nftContract, tokenId, msg.sender, price);
        
        return listingId;
    }
    
    /**
     * @dev Cancel a listing
     */
    function cancelListing(uint256 listingId) external nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.active, "Marketplace: Listing not active");
        require(listing.seller == msg.sender, "Marketplace: Not the seller");
        
        listing.active = false;
        delete nftToListing[listing.nftContract][listing.tokenId];
        
        emit ListingCancelled(listingId, msg.sender);
    }
    
    /**
     * @dev Buy an NFT from a listing
     */
    function buyNFT(uint256 listingId) external payable nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.active, "Marketplace: Listing not active");
        require(msg.value >= listing.price, "Marketplace: Insufficient payment");
        require(msg.sender != listing.seller, "Marketplace: Cannot buy own NFT");
        
        IERC721 nft = IERC721(listing.nftContract);
        require(nft.ownerOf(listing.tokenId) == listing.seller, "Marketplace: Seller no longer owns NFT");
        
        // Mark as inactive
        listing.active = false;
        delete nftToListing[listing.nftContract][listing.tokenId];
        
        // Calculate fees
        uint256 platformFee = (listing.price * platformFeeBps) / 10000;
        uint256 royaltyFee = 0;
        address royaltyReceiver = address(0);
        
        // Check for EIP-2981 royalty support
        if (_supportsRoyalty(listing.nftContract)) {
            (royaltyReceiver, royaltyFee) = IERC2981(listing.nftContract).royaltyInfo(
                listing.tokenId,
                listing.price
            );
        }
        
        uint256 sellerProceeds = listing.price - platformFee - royaltyFee;
        
        // Transfer NFT to buyer
        nft.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);
        
        // Transfer payments
        (bool successSeller, ) = payable(listing.seller).call{value: sellerProceeds}("");
        require(successSeller, "Marketplace: Seller payment failed");
        
        if (platformFee > 0) {
            (bool successPlatform, ) = payable(feeRecipient).call{value: platformFee}("");
            require(successPlatform, "Marketplace: Platform fee payment failed");
        }
        
        if (royaltyFee > 0 && royaltyReceiver != address(0)) {
            (bool successRoyalty, ) = payable(royaltyReceiver).call{value: royaltyFee}("");
            require(successRoyalty, "Marketplace: Royalty payment failed");
        }
        
        // Refund excess payment
        if (msg.value > listing.price) {
            (bool successRefund, ) = payable(msg.sender).call{value: msg.value - listing.price}("");
            require(successRefund, "Marketplace: Refund failed");
        }
        
        emit Sale(listingId, msg.sender, listing.seller, listing.price, platformFee, royaltyFee);
    }
    
    /**
     * @dev Update listing price
     */
    function updateListingPrice(uint256 listingId, uint256 newPrice) external {
        Listing storage listing = listings[listingId];
        require(listing.active, "Marketplace: Listing not active");
        require(listing.seller == msg.sender, "Marketplace: Not the seller");
        require(newPrice > 0, "Marketplace: Price must be greater than 0");
        
        listing.price = newPrice;
    }
    
    /**
     * @dev Get listing details
     */
    function getListing(uint256 listingId) external view returns (Listing memory) {
        return listings[listingId];
    }
    
    /**
     * @dev Check if NFT is listed
     */
    function isListed(address nftContract, uint256 tokenId) external view returns (bool) {
        uint256 listingId = nftToListing[nftContract][tokenId];
        return listingId != 0 && listings[listingId].active;
    }
    
    /**
     * @dev Set platform fee (only owner)
     */
    function setPlatformFee(uint256 newFeeBps) external onlyOwner {
        require(newFeeBps <= 1000, "Marketplace: Fee too high"); // Max 10%
        platformFeeBps = newFeeBps;
        emit PlatformFeeUpdated(newFeeBps);
    }
    
    /**
     * @dev Set fee recipient (only owner)
     */
    function setFeeRecipient(address newRecipient) external onlyOwner {
        require(newRecipient != address(0), "Marketplace: Invalid recipient");
        feeRecipient = newRecipient;
        emit FeeRecipientUpdated(newRecipient);
    }
    
    /**
     * @dev Emergency withdraw (only owner)
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "Marketplace: No funds");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Marketplace: Withdrawal failed");
    }
    
    /**
     * @dev Check if contract supports EIP-2981
     */
    function _supportsRoyalty(address nftContract) private view returns (bool) {
        try IERC165(nftContract).supportsInterface(type(IERC2981).interfaceId) returns (bool supported) {
            return supported;
        } catch {
            return false;
        }
    }
    
    /**
     * @dev Required for receiving NFTs
     */
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure returns (bytes4) {
        return this.onERC721Received.selector;
    }
}
