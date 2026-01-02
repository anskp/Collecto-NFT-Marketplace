// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";

contract NFT is ERC721URIStorage, Ownable, ReentrancyGuard, ERC2981 {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    uint256 public maxSupply;
    uint256 public mintPrice;
    string public baseTokenURI;
    bool public mintingActive;
    bool private initialized = false; // Flag to check if clone is initialized

    // Collection metadata
    string public description;
    string public image;
    address public creator;

    // Royalty info (default 5% = 500 bps)
    uint256 private _royaltyBps = 500;
    address private _royaltyRecipient;

    event Mint(address indexed to, uint256 indexed tokenId, string tokenURI);
    event MintingStatusChanged(bool isActive);
    event MaxSupplyUpdated(uint256 newMaxSupply);
    event MintPriceUpdated(uint256 newPrice);

    modifier onlyWhenMintingActive() {
        require(mintingActive, "NFT: Minting is not active");
        _;
    }

    modifier maxSupplyNotReached() {
        require(_tokenIdCounter.current() < maxSupply, "NFT: Max supply reached");
        _;
    }

    constructor(
        string memory _name,
        string memory _symbol,
        string memory _description,
        string memory _image,
        uint256 _maxSupply,
        uint256 _mintPrice,
        address _creator
    ) ERC721(_name, _symbol) {
        description = _description;
        image = _image;
        maxSupply = _maxSupply;
        mintPrice = _mintPrice;
        creator = _creator;
        _royaltyRecipient = _creator;
        mintingActive = false;
        _transferOwnership(_creator);
    }

    function mint(address to, string memory tokenURI)
        external
        payable
        nonReentrant
        onlyWhenMintingActive
        maxSupplyNotReached
        returns (uint256)
    {
        require(msg.value >= mintPrice, "NFT: Insufficient payment");
        
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        emit Mint(to, tokenId, tokenURI);
        return tokenId;
    }

    function ownerMint(address to, string memory tokenURI)
        external
        onlyOwner
        maxSupplyNotReached
        returns (uint256)
    {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        emit Mint(to, tokenId, tokenURI);
        return tokenId;
    }

    function setMaxSupply(uint256 newMaxSupply) external onlyOwner {
        require(newMaxSupply >= _tokenIdCounter.current(), "NFT: New max supply is less than current supply");
        maxSupply = newMaxSupply;
        emit MaxSupplyUpdated(newMaxSupply);
    }

    function setMintPrice(uint256 newPrice) external onlyOwner {
        mintPrice = newPrice;
        emit MintPriceUpdated(newPrice);
    }

    function toggleMintingActive() external onlyOwner {
        mintingActive = !mintingActive;
        emit MintingStatusChanged(mintingActive);
    }

    function setBaseTokenURI(string memory baseURI) external onlyOwner {
        baseTokenURI = baseURI;
    }

    function setRoyalty(address recipient, uint256 bps) external onlyOwner {
        require(bps <= 100, "NFT: Royalty cannot exceed 10%");
        _royaltyRecipient = recipient;
        _royaltyBps = bps;
        _setDefaultRoyalty(recipient, uint16(bps));
    }

    // Required by ERC721URIStorage
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721URIStorage)
        returns (string memory)
    {
        string memory _tokenURI = super.tokenURI(tokenId);
        
        // If token URI is set, return it
        if (bytes(_tokenURI).length > 0) {
            return _tokenURI;
        }
        
        // Otherwise, construct from base URI
        if (bytes(baseTokenURI).length > 0) {
            return string(abi.encodePacked(baseTokenURI, Strings.toString(tokenId), ".json"));
        }
        
        return "";
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    // Required by ERC2981
    function royaltyInfo(uint256 tokenId, uint256 salePrice)
        public
        view
        override(ERC2981)
        returns (address receiver, uint256 royaltyAmount)
    {
        require(_exists(tokenId), "NFT: URI query for nonexistent token");
        return super.royaltyInfo(tokenId, salePrice);
    }

    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter.current();
    }

    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "NFT: No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "NFT: Withdrawal failed");
    }
    
    // Function to initialize clone contracts
    function initializeClone(
        string memory _name,
        string memory _symbol,
        string memory _description,
        string memory _image,
        uint256 _maxSupply,
        uint256 _mintPrice,
        address _creator
    ) external {
        require(!initialized, "NFT: Already initialized"); // Check if already initialized
        
        // Initialize the cloned instance
        // Since we can't change the name and symbol after construction, we'll use a different approach
        // For clones, we'll set the metadata differently
        description = _description;
        image = _image;
        maxSupply = _maxSupply;
        mintPrice = _mintPrice;
        creator = _creator;
        _royaltyRecipient = _creator;
        mintingActive = false;
        initialized = true;
        
        // Transfer ownership to the creator
        _transferOwnership(_creator);
    }
}