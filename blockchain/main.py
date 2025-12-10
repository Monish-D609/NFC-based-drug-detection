"""
main.py - FastAPI Application for MedTag Broadcast Signal Verification
Integrates with MedTagLedger smart contract on Sepolia to verify authenticity of broadcast signals
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os
from dotenv import load_dotenv
from web3 import Web3
import json
from datetime import datetime
from loguru import logger

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="MedTag Broadcast Signal Verification",
    description="Verify authenticity of broadcast signals using MedTagLedger smart contract",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== Configuration ====================

# Get environment variables
SEPOLIA_RPC_URL = os.getenv("SEPOLIA_RPC_URL")
CONTRACT_ADDRESS = os.getenv("CONTRACT_ADDRESS")  # Your deployed contract address
PRIVATE_KEY = os.getenv("PRIVATE_KEY")

# Graceful handling of missing/invalid config
w3 = None
blockchain_connected = False

if not SEPOLIA_RPC_URL:
    logger.warning("⚠️ SEPOLIA_RPC_URL not set - blockchain features disabled")
elif not CONTRACT_ADDRESS:
    logger.warning("⚠️ CONTRACT_ADDRESS not set - blockchain features disabled")
else:
    try:
        # Initialize Web3 connection
        w3 = Web3(Web3.HTTPProvider(SEPOLIA_RPC_URL))
        
        # Verify connection
        if w3.is_connected():
            blockchain_connected = True
            logger.info(f"✅ Connected to Sepolia: {w3.eth.chain_id}")
        else:
            logger.warning("⚠️ Failed to connect to Sepolia RPC - blockchain features disabled")
    except Exception as e:
        logger.warning(f"⚠️ Web3 initialization failed: {e} - blockchain features disabled")

# ==================== Smart Contract Setup ====================

# MedTagLedger Contract ABI (key functions for verification)
CONTRACT_ABI = [
    {
        "inputs": [
            {"name": "phoneId", "type": "string"},
            {"name": "timestamp", "type": "uint256"},
            {"name": "signalHash", "type": "string"},
            {"name": "verifier", "type": "address"}
        ],
        "name": "recordVerification",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getVerifications",
        "outputs": [
            {
                "components": [
                    {"name": "phoneId", "type": "string"},
                    {"name": "timestamp", "type": "uint256"},
                    {"name": "signalHash", "type": "string"},
                    {"name": "verifier", "type": "address"}
                ],
                "type": "tuple[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    }
]

# Load contract
try:
    contract = w3.eth.contract(
        address=Web3.to_checksum_address(CONTRACT_ADDRESS),
        abi=CONTRACT_ABI
    )
    logger.info(f"✅ Loaded contract at: {CONTRACT_ADDRESS}")
except Exception as e:
    logger.warning(f"⚠️  Could not load contract: {e}")
    contract = None

# ==================== Data Models ====================

class BroadcastSignal(BaseModel):
    """Model for incoming broadcast signal from phone"""
    phone_id: str
    signal_hash: str
    signal_data: Optional[str] = None
    timestamp: Optional[int] = None
    
class VerificationResult(BaseModel):
    """Model for verification response"""
    is_authentic: bool
    phone_id: str
    signal_hash: str
    message: str
    verification_status: str
    on_blockchain: bool
    contract_address: Optional[str] = None

class ContractVerificationRecord(BaseModel):
    """Model for storing verification on blockchain"""
    phone_id: str
    timestamp: int
    signal_hash: str
    verifier: str

# ==================== Helper Functions ====================

def verify_signal_authenticity(signal: BroadcastSignal) -> tuple[bool, str]:
    """
    Verify if a broadcast signal is authentic
    
    Returns:
        tuple: (is_authentic: bool, reason: str)
    """
    # Basic validation
    if not signal.phone_id or len(signal.phone_id) == 0:
        return False, "Invalid phone_id"
    
    if not signal.signal_hash or len(signal.signal_hash) < 16:
        return False, "Invalid signal_hash format"
    
    # TODO: Add cryptographic verification
    # - Verify signal signature
    # - Check signal timestamp validity
    # - Validate signal format
    
    return True, "Signal format valid"

def check_blockchain_record(phone_id: str, signal_hash: str) -> Optional[dict]:
    """
    Check if signal verification exists on blockchain
    
    Returns:
        dict with verification record or None if not found
    """
    if not contract:
        return None
    
    try:
        # Call getVerifications from contract
        verifications = contract.functions.getVerifications().call()
        
        # Search for matching signal
        for verification in verifications:
            if (verification[0] == phone_id and 
                verification[2] == signal_hash):
                return {
                    "phone_id": verification[0],
                    "timestamp": verification[1],
                    "signal_hash": verification[2],
                    "verifier": verification[3]
                }
        return None
    except Exception as e:
        logger.error(f"Error querying contract: {e}")
        return None

def record_verification_on_blockchain(
    phone_id: str,
    signal_hash: str,
    verifier_address: str
) -> Optional[str]:
    """
    Record verification on blockchain
    
    Returns:
        Transaction hash or None if failed
    """
    if not contract or not PRIVATE_KEY:
        logger.warning("Cannot record on blockchain - contract or private key not set")
        return None
    
    try:
        account = w3.eth.account.from_key(PRIVATE_KEY)
        timestamp = int(datetime.now().timestamp())
        
        # Build transaction
        tx = contract.functions.recordVerification(
            phone_id,
            timestamp,
            signal_hash,
            account.address
        ).build_transaction({
            "from": account.address,
            "nonce": w3.eth.get_transaction_count(account.address),
            "gas": 300000,
            "gasPrice": w3.eth.gas_price,
        })
        
        # Sign transaction
        signed_tx = w3.eth.account.sign_transaction(tx, PRIVATE_KEY)
        
        # Send transaction
        tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        logger.info(f"✅ Verification recorded: {tx_hash.hex()}")
        
        return tx_hash.hex()
    except Exception as e:
        logger.error(f"Error recording on blockchain: {e}")
        return None

# ==================== API Endpoints ====================

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    if w3 and blockchain_connected:
        try:
            return {
                "status": "healthy",
                "connected": True,
                "network": f"Sepolia (Chain ID: {w3.eth.chain_id})",
                "contract": CONTRACT_ADDRESS
            }
        except Exception as e:
            return {
                "status": "degraded",
                "connected": False,
                "error": str(e),
                "contract": CONTRACT_ADDRESS
            }
    else:
        return {
            "status": "offline",
            "connected": False,
            "message": "Blockchain connection not available",
            "contract": CONTRACT_ADDRESS
        }

@app.post("/verify-signal", response_model=VerificationResult)
async def verify_signal(signal: BroadcastSignal, background_tasks: BackgroundTasks):
    """
    Verify if a broadcast signal is authentic
    
    - Check signal format and validity
    - Query blockchain for verification record
    - Record verification on-chain if valid
    """
    logger.info(f"📡 Received signal from phone: {signal.phone_id}")
    
    # Step 1: Verify signal authenticity
    is_valid, reason = verify_signal_authenticity(signal)
    
    if not is_valid:
        logger.warning(f"❌ Signal invalid: {reason}")
        raise HTTPException(status_code=400, detail=reason)
    
    # Step 2: Check blockchain for existing verification
    blockchain_record = check_blockchain_record(signal.phone_id, signal.signal_hash)
    
    if blockchain_record:
        logger.info(f"✅ Signal found on blockchain: {blockchain_record}")
        return VerificationResult(
            is_authentic=True,
            phone_id=signal.phone_id,
            signal_hash=signal.signal_hash,
            message="Signal verified on blockchain",
            verification_status="AUTHENTIC - Blockchain Verified",
            on_blockchain=True,
            contract_address=CONTRACT_ADDRESS
        )
    
    # Step 3: Record verification on blockchain (background task)
    background_tasks.add_task(
        record_verification_on_blockchain,
        signal.phone_id,
        signal.signal_hash,
        CONTRACT_ADDRESS
    )
    
    logger.info(f"✅ Signal verified as authentic: {signal.phone_id}")
    return VerificationResult(
        is_authentic=True,
        phone_id=signal.phone_id,
        signal_hash=signal.signal_hash,
        message="Signal verified and queued for blockchain recording",
        verification_status="AUTHENTIC - Pending Blockchain",
        on_blockchain=False,
        contract_address=CONTRACT_ADDRESS
    )

@app.get("/check-signal/{phone_id}/{signal_hash}")
async def check_signal(phone_id: str, signal_hash: str):
    """
    Check if a specific signal is recorded on blockchain
    """
    record = check_blockchain_record(phone_id, signal_hash)
    
    if record:
        return {
            "found": True,
            "record": record,
            "message": "Signal verified on blockchain"
        }
    else:
        return {
            "found": False,
            "message": "Signal not found on blockchain"
        }

@app.get("/get-all-verifications")
async def get_all_verifications():
    """
    Get all verifications recorded on blockchain
    """
    if not contract:
        raise HTTPException(status_code=503, detail="Contract not available")
    
    try:
        verifications = contract.functions.getVerifications().call()
        records = []
        
        for v in verifications:
            records.append({
                "phone_id": v[0],
                "timestamp": v[1],
                "signal_hash": v[2],
                "verifier": v[3]
            })
        
        return {
            "count": len(records),
            "verifications": records
        }
    except Exception as e:
        logger.error(f"Error fetching verifications: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/contract-info")
async def contract_info():
    """
    Get smart contract information
    """
    return {
        "address": CONTRACT_ADDRESS,
        "network": "Sepolia",
        "rpc_url": SEPOLIA_RPC_URL,
        "connected": w3.is_connected(),
        "chain_id": w3.eth.chain_id
    }

# ==================== Root Endpoint ====================

@app.get("/")
async def root():
    """Root endpoint with API documentation"""
    return {
        "name": "MedTag Broadcast Signal Verification API",
        "version": "1.0.0",
        "description": "Verify authenticity of broadcast signals using MedTagLedger smart contract",
        "endpoints": {
            "health": "/health",
            "verify_signal": "POST /verify-signal",
            "check_signal": "GET /check-signal/{phone_id}/{signal_hash}",
            "get_verifications": "GET /get-all-verifications",
            "contract_info": "GET /contract-info",
            "docs": "/docs"
        },
        "contract_address": CONTRACT_ADDRESS
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
