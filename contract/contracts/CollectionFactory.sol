// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/proxy/Clones.sol";
import "./NFT.sol";

contract CollectionFactory is Ownable, ReentrancyGuard {
    using Clones for address;
    
    // Implementation contract address
    address public implementation;
    
    // Array to store all deployed collection addresses
    address[] public collections;
    
    // Mapping from user address to their collection addresses
    mapping(address => address[]) public userCollections;
    
    // Mapping to check if an address is a collection deployed by this factory
    mapping(address => bool) public isCollection;
    
    // Fee for creating a collection (in wei)
    uint256 public collectionCreationFee;
    
    // Platform fee recipient
    address public feeRecipient;
    
    event CollectionCreated(
        address indexed creator,
        address indexed collectionAddress,
        string name,
        string symbol,
        uint256 maxSupply,
        uint256 mintPrice
    );
    
    event CollectionCreationFeeUpdated(uint256 newFee);
    event FeeRecipientUpdated(address newRecipient);
    
    constructor(uint256 _creationFee, address _feeRecipient) {
        // Deploy a minimal implementation contract
        implementation = address(new NFT("Implementation", "IMP", "Implementation", "https://example.com/impl", 1, 0, msg.sender));
        collectionCreationFee = _creationFee;
        feeRecipient = _feeRecipient;
    }
    
    function createCollection(
        string memory name,
        string memory symbol,
        string memory description,
        string memory image,
        uint256 maxSupply,
        uint256 mintPrice
    ) external payable nonReentrant returns (address) {
        require(msg.value >= collectionCreationFee, "CollectionFactory: Insufficient fee");
        require(bytes(name).length > 0, "CollectionFactory: Name cannot be empty");
        require(bytes(symbol).length > 0, "CollectionFactory: Symbol cannot be empty");
        require(maxSupply > 0, "CollectionFactory: Max supply must be greater than 0");
        
        // Create a clone of the implementation contract
        address clone = implementation.clone();
        
        // Initialize the clone
        NFT(clone).initializeClone(name, symbol, description, image, maxSupply, mintPrice, msg.sender);
        
        address collectionAddress = clone;
        
        // Add to collections array
        collections.push(collectionAddress);
        
        // Add to user's collections
        userCollections[msg.sender].push(collectionAddress);
        
        // Mark as a valid collection
        isCollection[collectionAddress] = true;
        
        // Transfer fee to recipient
        if (msg.value > 0) {
            (bool success, ) = payable(feeRecipient).call{value: msg.value}("");
            require(success, "CollectionFactory: Fee transfer failed");
        }
        
        emit CollectionCreated(
            msg.sender,
            collectionAddress,
            name,
            symbol,
            maxSupply,
            mintPrice
        );
        
        return collectionAddress;
    }
    
    function getUserCollections(address user) external view returns (address[] memory) {
        return userCollections[user];
    }
    
    function getCollectionsCount() external view returns (uint256) {
        return collections.length;
    }
    
    function setCollectionCreationFee(uint256 newFee) external onlyOwner {
        collectionCreationFee = newFee;
        emit CollectionCreationFeeUpdated(newFee);
    }
    
    function setFeeRecipient(address newRecipient) external onlyOwner {
        feeRecipient = newRecipient;
        emit FeeRecipientUpdated(newRecipient);
    }
    
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "CollectionFactory: No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "CollectionFactory: Withdrawal failed");
    }
}