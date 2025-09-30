// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title CarbonTokenWithIPFS
 * @dev Enhanced ERC20 token for carbon credits with IPFS integration
 * @author SIH Project
 */
contract CarbonTokenWithIPFS {
    string public name = "Carbon Credit Token";
    string public symbol = "CCT";
    uint8 public decimals = 18;
    uint256 public totalSupply;
    
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    // IPFS integration
    mapping(address => string) public farmerIPFSCID;
    mapping(string => bool) public processedIPFSCID;
    address public owner;
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event FarmerRegistered(address indexed farmer, string ipfsCID, uint256 credits);
    event IPFSCIDProcessed(string indexed ipfsCID, uint256 farmerCount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    constructor(uint256 _initialSupply) {
        totalSupply = _initialSupply * 10**decimals;
        balanceOf[msg.sender] = totalSupply;
        owner = msg.sender;
        emit Transfer(address(0), msg.sender, totalSupply);
    }
    
    function transfer(address to, uint256 amount) public returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function approve(address spender, uint256 amount) public returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        emit Transfer(from, to, amount);
        return true;
    }
    
    /**
     * @dev Register a farmer with their IPFS CID
     * @param farmer The farmer's address
     * @param ipfsCID The IPFS CID containing farmer data
     * @param credits The carbon credits to award
     */
    function registerFarmer(address farmer, string memory ipfsCID, uint256 credits) public onlyOwner {
        require(farmer != address(0), "Invalid farmer address");
        require(bytes(ipfsCID).length > 0, "IPFS CID cannot be empty");
        require(credits > 0, "Credits must be positive");
        require(balanceOf[owner] >= credits * 10**decimals, "Insufficient tokens for distribution");
        
        farmerIPFSCID[farmer] = ipfsCID;
        
        // Transfer credits to farmer
        uint256 amount = credits * 10**decimals;
        balanceOf[owner] -= amount;
        balanceOf[farmer] += amount;
        
        emit Transfer(owner, farmer, amount);
        emit FarmerRegistered(farmer, ipfsCID, credits);
    }
    
    /**
     * @dev Batch register multiple farmers from IPFS data
     * @param farmers Array of farmer addresses
     * @param ipfsCIDs Array of IPFS CIDs
     * @param credits Array of credit amounts
     */
    function batchRegisterFarmers(
        address[] memory farmers,
        string[] memory ipfsCIDs,
        uint256[] memory credits
    ) public onlyOwner {
        require(farmers.length == ipfsCIDs.length, "Arrays length mismatch");
        require(farmers.length == credits.length, "Arrays length mismatch");
        
        for (uint256 i = 0; i < farmers.length; i++) {
            registerFarmer(farmers[i], ipfsCIDs[i], credits[i]);
        }
    }
    
    /**
     * @dev Mark an IPFS CID as processed to prevent duplicate processing
     * @param ipfsCID The IPFS CID to mark as processed
     * @param farmerCount Number of farmers processed from this CID
     */
    function markIPFSCIDProcessed(string memory ipfsCID, uint256 farmerCount) public onlyOwner {
        processedIPFSCID[ipfsCID] = true;
        emit IPFSCIDProcessed(ipfsCID, farmerCount);
    }
    
    /**
     * @dev Check if an IPFS CID has been processed
     * @param ipfsCID The IPFS CID to check
     * @return True if processed, false otherwise
     */
    function isIPFSCIDProcessed(string memory ipfsCID) public view returns (bool) {
        return processedIPFSCID[ipfsCID];
    }
    
    /**
     * @dev Get farmer's IPFS CID
     * @param farmer The farmer's address
     * @return The IPFS CID associated with the farmer
     */
    function getFarmerIPFSCID(address farmer) public view returns (string memory) {
        return farmerIPFSCID[farmer];
    }
    
    /**
     * @dev Emergency function to transfer ownership
     * @param newOwner The new owner address
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "New owner cannot be zero address");
        owner = newOwner;
    }
}
