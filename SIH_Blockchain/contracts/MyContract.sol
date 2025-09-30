// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title MyContract
 * @dev A simple smart contract for storing and retrieving a number
 * @author SIH Project
 */
contract MyContract {
    // State variable to store the number
    uint256 private storedNumber;
    
    // Event emitted when a number is stored
    event NumberStored(uint256 indexed number, address indexed sender);
    
    // Event emitted when a number is retrieved
    event NumberRetrieved(uint256 indexed number, address indexed sender);
    
    /**
     * @dev Constructor to initialize the contract
     */
    constructor() {
        storedNumber = 0;
    }
    
    /**
     * @dev Store a number in the contract
     * @param num The number to be stored
     */
    function store(uint256 num) public {
        storedNumber = num;
        emit NumberStored(num, msg.sender);
    }
    
    /**
     * @dev Retrieve the stored number
     * @return The stored number
     */
    function retrieve() public view returns (uint256) {
        return storedNumber;
    }
    
    /**
     * @dev Get the current stored number without emitting an event
     * @return The stored number
     */
    function getStoredNumber() public view returns (uint256) {
        return storedNumber;
    }
}
