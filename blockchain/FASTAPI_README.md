# MedTag Broadcast Signal Verification API

FastAPI application that verifies authenticity of broadcast signals from phones by integrating with the MedTagLedger smart contract on Ethereum Sepolia testnet.

## Overview

This API provides endpoints to:
- ✅ Verify broadcast signal authenticity
- 🔗 Record verifications on the blockchain (MedTagLedger contract)
- 📋 Query all recorded verifications
- 🔍 Check specific signals against blockchain records

## Setup Instructions

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 2. Update .env File

Add your contract address to the `.env` file:

```dotenv
SEPOLIA_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY"
PRIVATE_KEY="0xyour_private_key"
CONTRACT_ADDRESS="0xyour_deployed_contract_address"
```

**Get CONTRACT_ADDRESS:**
- Deploy the contract using: `npx hardhat run scripts/send-op-txt.ts --network sepolia`
- Copy the contract address from the output
- Add it to `.env` as `CONTRACT_ADDRESS`

### 3. Run the FastAPI Server

```bash
python main.py
```

Or use uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Access API Documentation

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **Health Check:** http://localhost:8000/health

## API Endpoints

### 1. Health Check
```bash
GET /health
```
Returns connection status and network info.

### 2. Verify Signal
```bash
POST /verify-signal
Content-Type: application/json

{
  "phone_id": "PHONE_12345",
  "signal_hash": "0x1234567890abcdef1234567890abcdef12345678",
  "signal_data": "optional_signal_metadata",
  "timestamp": 1702219200
}
```

**Response:**
```json
{
  "is_authentic": true,
  "phone_id": "PHONE_12345",
  "signal_hash": "0x1234567890abcdef1234567890abcdef12345678",
  "message": "Signal verified and queued for blockchain recording",
  "verification_status": "AUTHENTIC - Pending Blockchain",
  "on_blockchain": false,
  "contract_address": "0x..."
}
```

### 3. Check Signal on Blockchain
```bash
GET /check-signal/PHONE_12345/0x1234567890abcdef1234567890abcdef12345678
```

**Response:**
```json
{
  "found": true,
  "record": {
    "phone_id": "PHONE_12345",
    "timestamp": 1702219200,
    "signal_hash": "0x1234567890abcdef1234567890abcdef12345678",
    "verifier": "0x..."
  },
  "message": "Signal verified on blockchain"
}
```

### 4. Get All Verifications
```bash
GET /get-all-verifications
```

Returns all signal verifications recorded on the blockchain.

### 5. Contract Info
```bash
GET /contract-info
```

Returns smart contract address and network details.

## Testing the Integration

### Using cURL

```bash
# Health check
curl http://localhost:8000/health

# Verify a signal
curl -X POST http://localhost:8000/verify-signal \
  -H "Content-Type: application/json" \
  -d '{
    "phone_id": "PHONE_DEVICE_001",
    "signal_hash": "0xabcdef1234567890abcdef1234567890abcdef12"
  }'

# Check specific signal
curl http://localhost:8000/check-signal/PHONE_DEVICE_001/0xabcdef1234567890abcdef1234567890abcdef12

# Get all verifications
curl http://localhost:8000/get-all-verifications
```

### Using Python

```python
import requests

BASE_URL = "http://localhost:8000"

# Verify a signal
response = requests.post(
    f"{BASE_URL}/verify-signal",
    json={
        "phone_id": "PHONE_DEVICE_001",
        "signal_hash": "0xabcdef1234567890abcdef1234567890abcdef12",
        "signal_data": "broadcast_metadata"
    }
)

print(response.json())

# Check signal on blockchain
check_response = requests.get(
    f"{BASE_URL}/check-signal/PHONE_DEVICE_001/0xabcdef1234567890abcdef1234567890abcdef12"
)

print(check_response.json())
```

## Architecture

```
Phone Device
     ↓
     ├─→ Sends Broadcast Signal
     ↓
FastAPI Server (main.py)
     ├─→ Validates Signal Format
     ├─→ Checks Blockchain Records
     ├─→ Records on Blockchain (Background Task)
     ↓
MedTagLedger Smart Contract (Sepolia)
     ├─→ Stores Verification Records
     ├─→ Returns Historical Verifications
```

## Key Features

- **Async Processing:** Uses background tasks for blockchain recording
- **CORS Enabled:** Accepts requests from any origin
- **Comprehensive Logging:** Track all operations with loguru
- **Web3 Integration:** Direct interaction with Ethereum Sepolia
- **Error Handling:** Detailed error messages and status codes
- **Extensible:** Easy to add cryptographic verification and other checks

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `SEPOLIA_RPC_URL` | Alchemy/Infura RPC endpoint | `https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY` |
| `CONTRACT_ADDRESS` | Deployed MedTagLedger address | `0x1234...` |
| `PRIVATE_KEY` | Wallet private key for blockchain writes | `0xabcd...` |

## Next Steps

1. ✅ Deploy MedTagLedger contract to Sepolia (if not done)
2. ✅ Add CONTRACT_ADDRESS to `.env`
3. ✅ Run `pip install -r requirements.txt`
4. ✅ Start the API with `python main.py`
5. ✅ Test endpoints via Swagger UI at `/docs`

## Integration with MedTagLedger Contract

The API calls the following contract functions:

**Write Function:**
```solidity
function recordVerification(
    string phoneId,
    uint256 timestamp,
    string signalHash,
    address verifier
) external
```

**Read Function:**
```solidity
function getVerifications() external view returns (Verification[])
```

## Troubleshooting

**Connection Error:**
```
Error: Failed to connect to Sepolia RPC
```
→ Check SEPOLIA_RPC_URL is valid and has network access

**Contract Not Found:**
```
Could not load contract
```
→ Verify CONTRACT_ADDRESS is correct and deployed on Sepolia

**Insufficient Funds:**
```
insufficient funds for gas
```
→ Wallet needs test ETH from faucet (sepoliafaucet.com)

## Production Considerations

- 🔒 Use environment variables for sensitive data (never hardcode)
- 🔐 Implement request signing for phone verification
- 📊 Add database layer for signal caching
- 🚀 Deploy on production RPC (Alchemy, Infura)
- ⚡ Implement rate limiting
- 📝 Add comprehensive audit logging

