// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title NeuraDailyNFT
 * @dev Daily check-in NFT contract for Neura Protocol
 * Users can mint one NFT per day after completing the balloon pop game
 * The NFT displays their current streak number
 * 
 * Network: Neura Protocol Testnet
 * Gas Token: ANRK
 * Chain ID: 2121337
 */
contract NeuraDailyNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    using Strings for uint256;

    Counters.Counter private _tokenIdCounter;

    // Mapping from user address to their current streak
    mapping(address => uint256) public userStreak;
    
    // Mapping from user address to last claim timestamp
    mapping(address => uint256) public lastClaimTime;
    
    // Maximum streak allowed
    uint256 public constant MAX_STREAK = 30;
    
    // Time window for daily claim (24 hours)
    uint256 public constant CLAIM_WINDOW = 24 hours;
    
    // Grace period to maintain streak (48 hours)
    uint256 public constant GRACE_PERIOD = 48 hours;

    // Events
    event DailyCheckIn(address indexed user, uint256 streak, uint256 tokenId);
    event StreakReset(address indexed user);

    constructor() ERC721("Neura Daily Balloon", "NEURA-DAILY") Ownable(msg.sender) {}

    /**
     * @dev Check if user can claim today
     */
    function canClaim(address user) public view returns (bool) {
        if (lastClaimTime[user] == 0) return true;
        return block.timestamp >= lastClaimTime[user] + CLAIM_WINDOW;
    }

    /**
     * @dev Get required balloons for current streak
     */
    function getRequiredBalloons(address user) public view returns (uint256) {
        uint256 currentStreak = userStreak[user];
        
        // Check if streak should be reset
        if (lastClaimTime[user] > 0 && block.timestamp > lastClaimTime[user] + GRACE_PERIOD) {
            return 1; // Reset to day 1
        }
        
        // Next day's requirement
        uint256 nextStreak = currentStreak + 1;
        if (nextStreak > MAX_STREAK) nextStreak = MAX_STREAK;
        
        return nextStreak;
    }

    /**
     * @dev Get user's current streak
     */
    function getUserStreak(address user) public view returns (uint256) {
        // Check if streak should be reset
        if (lastClaimTime[user] > 0 && block.timestamp > lastClaimTime[user] + GRACE_PERIOD) {
            return 0;
        }
        return userStreak[user];
    }

    /**
     * @dev Claim daily NFT after completing balloon game
     * Gas is paid in ANRK tokens on Neura Protocol
     */
    function claimDaily() external returns (uint256) {
        require(canClaim(msg.sender), "Already claimed today");
        
        // Check if streak should be reset
        if (lastClaimTime[msg.sender] > 0 && block.timestamp > lastClaimTime[msg.sender] + GRACE_PERIOD) {
            userStreak[msg.sender] = 0;
            emit StreakReset(msg.sender);
        }
        
        // Increment streak
        uint256 newStreak = userStreak[msg.sender] + 1;
        if (newStreak > MAX_STREAK) newStreak = MAX_STREAK;
        
        userStreak[msg.sender] = newStreak;
        lastClaimTime[msg.sender] = block.timestamp;
        
        // Mint NFT
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, generateTokenURI(newStreak));
        
        emit DailyCheckIn(msg.sender, newStreak, tokenId);
        
        return tokenId;
    }

    /**
     * @dev Generate on-chain SVG NFT with streak number
     */
    function generateTokenURI(uint256 streak) internal pure returns (string memory) {
        // Generate gradient colors based on streak tier
        string memory gradientStart;
        string memory gradientEnd;
        string memory glowColor;
        string memory tierName;
        
        if (streak <= 10) {
            gradientStart = "#3B82F6";
            gradientEnd = "#8B5CF6";
            glowColor = "#3B82F6";
            tierName = "Bronze";
        } else if (streak <= 20) {
            gradientStart = "#8B5CF6";
            gradientEnd = "#EC4899";
            glowColor = "#8B5CF6";
            tierName = "Silver";
        } else {
            gradientStart = "#F59E0B";
            gradientEnd = "#EF4444";
            glowColor = "#F59E0B";
            tierName = "Gold";
        }

        string memory svg = string(abi.encodePacked(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">',
            '<defs>',
            '<linearGradient id="balloonGrad" x1="0%" y1="0%" x2="100%" y2="100%">',
            '<stop offset="0%" style="stop-color:', gradientStart, '"/>',
            '<stop offset="100%" style="stop-color:', gradientEnd, '"/>',
            '</linearGradient>',
            '<linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">',
            '<stop offset="0%" style="stop-color:#0F172A"/>',
            '<stop offset="100%" style="stop-color:#1E293B"/>',
            '</linearGradient>',
            '<filter id="glow"><feGaussianBlur stdDeviation="4" result="coloredBlur"/>',
            '<feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
            '</defs>',
            '<rect width="400" height="400" fill="url(#bgGrad)"/>',
            '<circle cx="50" cy="50" r="100" fill="', gradientStart, '" opacity="0.1"/>',
            '<circle cx="350" cy="350" r="80" fill="', gradientEnd, '" opacity="0.1"/>',
            '<ellipse cx="200" cy="170" rx="90" ry="110" fill="url(#balloonGrad)" filter="url(#glow)"/>',
            '<ellipse cx="165" cy="130" rx="18" ry="28" fill="rgba(255,255,255,0.35)"/>',
            '<path d="M200 280 Q200 300 188 325 Q200 312 212 325 Q200 300 200 280" fill="', gradientEnd, '"/>',
            '<line x1="200" y1="325" x2="200" y2="365" stroke="', glowColor, '" stroke-width="3" opacity="0.8"/>',
            '<text x="200" y="185" font-family="Arial Black, sans-serif" font-size="56" fill="white" text-anchor="middle" filter="url(#glow)">', streak.toString(), '</text>',
            '<text x="200" y="390" font-family="Arial, sans-serif" font-size="14" fill="#94A3B8" text-anchor="middle">Neura Daily - Day ', streak.toString(), '</text>',
            '</svg>'
        ));

        string memory json = Base64.encode(bytes(string(abi.encodePacked(
            '{"name": "Neura Daily Balloon #', streak.toString(), '",',
            '"description": "Daily check-in NFT for Neura Protocol on Neura Testnet. This balloon represents a ', streak.toString(), ' day streak! Gas paid in ANRK tokens.",',
            '"image": "data:image/svg+xml;base64,', Base64.encode(bytes(svg)), '",',
            '"attributes": [',
            '{"trait_type": "Streak", "value": ', streak.toString(), '},',
            '{"trait_type": "Tier", "value": "', tierName, '"},',
            '{"trait_type": "Network", "value": "Neura Protocol"},',
            '{"trait_type": "Gas Token", "value": "ANRK"}',
            ']}'
        ))));

        return string(abi.encodePacked("data:application/json;base64,", json));
    }

    /**
     * @dev Get total supply of minted NFTs
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    // Override required functions
    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
