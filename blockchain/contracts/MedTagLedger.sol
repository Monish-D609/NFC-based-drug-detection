// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20; // Use a modern Solidity version

// Import Ownable for restricting the write function
import "@openzeppelin/contracts/access/Ownable.sol"; 

contract MedTagLedger is Ownable {
    // 1. Data Structure for the Transaction Event
    // This is the record that will be logged immutably.
    struct VerificationEvent {
        bytes32 drugId;         // Unique, serialized ID of the drug (e.g., hash of a QR/NFC code)
        address retailerAddress;  // The address of the Pharmacist/Retailer phone (Source)
        address consumerAddress;  // The address of the Customer/Next Handler phone (Destination)
        uint256 timestamp;      // Time of the successful verification
    }

    // 2. The Immutable Ledger Array
    // This array holds the complete history. Data can only be added, not modified or deleted.
    VerificationEvent[] public verificationHistory;
    
    // Constructor: Sets the contract deployer (your FastAPI Backend) as the owner.
    // The 'owner' is the only address allowed to call onlyOwner functions.
    constructor() Ownable(msg.sender) {} 
    
    // 3. The Write Function (The ONLY way to record a transaction)
    // The 'onlyOwner' modifier ensures only the Validation Engine (the deployer) can call this.
    function recordVerification(
        bytes32 _drugId,
        address _retailerAddress,
        address _consumerAddress
    ) public onlyOwner {
        
        // Push the new, immutable record to the array
        verificationHistory.push(
            VerificationEvent(
                _drugId,
                _retailerAddress,
                _consumerAddress,
                block.timestamp // Use blockchain time for the record
            )
        );

        // Emit an event for easy off-chain monitoring and indexing (crucial for traceability)
        emit VerificationRecorded(_drugId, _consumerAddress, block.timestamp);
    }

    // Event definition
    event VerificationRecorded(bytes32 indexed drugId, address indexed receiver, uint256 timestamp);


    // 4. Read Function: Get the count of transactions (for auditing)
    function getHistoryCount() public view returns (uint256) {
        return verificationHistory.length;
    }
}