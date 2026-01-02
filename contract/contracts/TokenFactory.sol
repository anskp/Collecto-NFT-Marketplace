// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./Token.sol";

contract TokenFactory is Ownable, ReentrancyGuard {
    // Array to store all deployed token addresses
    address[] public tokens;
    
    // Mapping from user address to their token addresses
    mapping(address => address[]) public userTokens;
    
    // Mapping to check if an address is a token deployed by this factory
    mapping(address => bool) public isToken;
    
    // Fee for creating a token (in wei)
    uint256 public tokenCreationFee;
    
    // Platform fee recipient
    address public feeRecipient;
    
    event TokenCreated(
        address indexed creator,
        address indexed tokenAddress,
        string name,
        string symbol,
        uint256 initialSupply
    );
    
    event TokenCreationFeeUpdated(uint256 newFee);
    event FeeRecipientUpdated(address newRecipient);
    
    constructor(uint256 _creationFee, address _feeRecipient) {
        tokenCreationFee = _creationFee;
        feeRecipient = _feeRecipient;
    }
    
    function createToken(
        string memory name,
        string memory symbol,
        uint256 initialSupply
    ) external payable nonReentrant returns (address) {
        require(msg.value >= tokenCreationFee, "TokenFactory: Insufficient fee");
        require(bytes(name).length > 0, "TokenFactory: Name cannot be empty");
        require(bytes(symbol).length > 0, "TokenFactory: Symbol cannot be empty");
        
        // Create a new token
        Token newToken = new Token(name, symbol, initialSupply, msg.sender);
        
        address tokenAddress = address(newToken);
        
        // Add to tokens array
        tokens.push(tokenAddress);
        
        // Add to user's tokens
        userTokens[msg.sender].push(tokenAddress);
        
        // Mark as a valid token
        isToken[tokenAddress] = true;
        
        // Transfer fee to recipient
        if (msg.value > 0) {
            (bool success, ) = payable(feeRecipient).call{value: msg.value}("");
            require(success, "TokenFactory: Fee transfer failed");
        }
        
        emit TokenCreated(
            msg.sender,
            tokenAddress,
            name,
            symbol,
            initialSupply
        );
        
        return tokenAddress;
    }
    
    function getUserTokens(address user) external view returns (address[] memory) {
        return userTokens[user];
    }
    
    function getTokensCount() external view returns (uint256) {
        return tokens.length;
    }
    
    function setTokenCreationFee(uint256 newFee) external onlyOwner {
        tokenCreationFee = newFee;
        emit TokenCreationFeeUpdated(newFee);
    }
    
    function setFeeRecipient(address newRecipient) external onlyOwner {
        feeRecipient = newRecipient;
        emit FeeRecipientUpdated(newRecipient);
    }
    
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "TokenFactory: No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "TokenFactory: Withdrawal failed");
    }
}