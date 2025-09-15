// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";



contract TouristID is ERC721, AccessControl {
    bytes32 public constant AUTHORITY_ROLE = keccak256("AUTHORITY_ROLE");

    struct TouristInfo {
        string kycHash;          // Hash of Aadhaar/Passport
        string tripHash;         // Trip itinerary hash
        string emergencyHash;    // Emergency contact info
        uint256 validUntil;      // Timestamp when ID expires (end of trip)
        bool active;             // Is ID still active?
    }

    mapping(uint256 => TouristInfo) private _touristData;
    mapping(address => uint256) private _touristToken; 

    uint256 private _nextId = 1;

    event TouristIDIssued(uint256 indexed tokenId, address indexed tourist);
    event TouristIDRevoked(uint256 indexed tokenId, address indexed tourist);

    constructor(address admin) ERC721("Tourist Digital ID", "TID") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(AUTHORITY_ROLE, admin);
    }

    /// @notice Issue a new tourist ID (only authority can call)
    function issueId(
        address tourist,
        string memory kycHash,
        string memory tripHash,
        string memory emergencyHash,
        uint256 validUntil
    ) external onlyRole(AUTHORITY_ROLE) {
        require(_touristToken[tourist] == 0, "Tourist already has an ID");

        uint256 tokenId = _nextId++;
        _safeMint(tourist, tokenId);

        _touristData[tokenId] = TouristInfo({
            kycHash: kycHash,
            tripHash: tripHash,
            emergencyHash: emergencyHash,
            validUntil: validUntil,
            active: true
        });

        _touristToken[tourist] = tokenId; 

        emit TouristIDIssued(tokenId, tourist);
    }

    /// @notice Revoke a tourist ID early
    function revokeId(uint256 tokenId) external onlyRole(AUTHORITY_ROLE) {
        require(_ownerOf(tokenId) != address(0), "Tourist ID does not exist");
        _touristData[tokenId].active = false;
        emit TouristIDRevoked(tokenId, ownerOf(tokenId));
    }

    /// @notice Check if a tourist ID is valid
    function isValid(uint256 tokenId) public view returns (bool) {
        if (_ownerOf(tokenId) == address(0)) return false;
        TouristInfo memory info = _touristData[tokenId];
        return (info.active && block.timestamp <= info.validUntil);
    }

    /// @notice Check if an address has a valid tourist ID
    function isRegistered(address tourist) external view returns (bool) {
        uint256 tokenId = _touristToken[tourist];
        if (tokenId == 0) return false;
        return isValid(tokenId);
    }

    /// @notice Get tourist metadata (restricted: only authority can view full details)
    function getTouristInfo(uint256 tokenId) 
        public 
        view 
        onlyRole(AUTHORITY_ROLE) 
        returns (TouristInfo memory) 
    {
        require(_ownerOf(tokenId) != address(0), "Invalid ID");
        return _touristData[tokenId];
    }

    /// @dev Disable transfers (soulbound) using OZ v5 _update hook
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);

        // allow minting (from == 0) and burning (to == 0)
        if (from != address(0) && to != address(0)) {
            revert("Tourist ID is non-transferable");
        }

        return super._update(to, tokenId, auth);
    }

    /// @dev Required by Solidity for multiple inheritance (OZ v5)
    function supportsInterface(bytes4 interfaceId) 
        public 
        view 
        override(ERC721, AccessControl) 
        returns (bool) 
    {
        return super.supportsInterface(interfaceId);
    }
}

