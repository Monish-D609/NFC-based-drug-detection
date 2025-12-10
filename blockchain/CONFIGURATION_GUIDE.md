# Configuration Guide for MedTag FastAPI Integration

## Step-by-Step Setup

### Prerequisites
- Python 3.8 or higher
- Deployed MedTagLedger contract on Sepolia
- Alchemy/Infura RPC URL
- Test ETH in deployment wallet

---

## Step 1: Deploy Smart Contract (If Not Done)

### 1.1 Get Test ETH
Visit: https://www.sepoliafaucet.com/
- Paste your wallet address: `0x6D0c0B99174f11b0ab53782767d20C40A6eFc906`
- Request 0.5 ETH
- Wait for confirmation

### 1.2 Deploy Contract
```powershell
Set-Location -Path 'E:\Glytch-MedTag\MedTag-Ledger'
npx hardhat run scripts/send-op-txt.ts --network sepolia
```

**You should see:**
```
Deploying with account: 0x6D0c0B99174f11b0ab53782767d20C40A6eFc906
Deploying contract...
MedTagLedger deployed to: 0x1234567890123456789012345678901234567890
```

### 1.3 Save Contract Address
Copy the address starting with `0x1234...` - you'll need it next.

---

## Step 2: Update .env File

### 2.1 Open .env
The file is located at: `E:\Glytch-MedTag\MedTag-Ledger\.env`

### 2.2 Current Contents
```dotenv
SEPOLIA_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/y401XjXQZ_Y1ck0cYAust"
PRIVATE_KEY="0x89cc247bef6af82699f01291e84564f53f780da530e1f8ece59912aca9150bbc"
```

### 2.3 Add Contract Address
Add this line:
```dotenv
CONTRACT_ADDRESS="0x1234567890123456789012345678901234567890"
```

**Replace `0x1234...` with YOUR contract address from Step 1.3**

### 2.4 Final .env File
```dotenv
# .env file - DO NOT COMMIT THIS FILE TO GIT!
# Your Alchemy/Infura RPC URL for Sepolia
SEPOLIA_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/y401XjXQZ_Y1ck0cYAust"

# The private key of the wallet that will deploy and own the contract
PRIVATE_KEY="0x89cc247bef6af82699f01291e84564f53f780da530e1f8ece59912aca9150bbc"

# Your deployed MedTagLedger contract address
CONTRACT_ADDRESS="0x1234567890123456789012345678901234567890"
```

---

## Step 3: Install Python Dependencies

### 3.1 Using PowerShell
```powershell
cd 'E:\Glytch-MedTag\MedTag-Ledger'
pip install -r requirements.txt
```

### 3.2 Verify Installation
```powershell
pip list | grep -E "(fastapi|web3|pydantic)"
```

Should show:
```
fastapi              0.104.1
web3                 6.11.3
pydantic             2.5.0
```

### 3.3 If Using Virtual Environment (Recommended)
```powershell
# Create virtual environment
python -m venv venv

# Activate it
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

---

## Step 4: Run FastAPI Server

### 4.1 Start Server
```powershell
cd 'E:\Glytch-MedTag\MedTag-Ledger'
python main.py
```

You should see:
```
[dotenv@17.2.3] injecting env (2) from .env
✅ Connected to Sepolia: 11155111
✅ Loaded contract at: 0x1234...
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### 4.2 Server is Ready When
- You see `✅ Connected to Sepolia`
- You see `✅ Loaded contract`
- You see `Uvicorn running on http://0.0.0.0:8000`

### 4.3 Keep Server Running
Leave this terminal window open while testing.

---

## Step 5: Test Integration

### 5.1 In a NEW PowerShell Terminal
```powershell
cd 'E:\Glytch-MedTag\MedTag-Ledger'
python test_integration.py
```

### 5.2 Expected Output
```
============================================================
MedTag FastAPI Integration Test Suite
============================================================

Testing against: http://localhost:8000
Make sure FastAPI server is running: python main.py

▶ Testing Health Check
✓ Health check passed
ℹ Network: Sepolia (Chain ID: 11155111)
ℹ Connected: True

▶ Testing Contract Info
✓ Contract info retrieved
ℹ Address: 0x1234...
ℹ Network: Sepolia
ℹ Connected: True

...

Result: 5/5 tests passed
🎉 All tests passed! Integration is working correctly.
```

---

## Step 6: Access API Documentation

### 6.1 Interactive Swagger UI
Open in browser: http://localhost:8000/docs

You'll see all endpoints with:
- ✓ Descriptions
- ✓ Request/response examples
- ✓ Try it out buttons
- ✓ Real-time testing

### 6.2 ReDoc Documentation
Open in browser: http://localhost:8000/redoc

Alternative documentation format for reference.

---

## Step 7: Make Your First Request

### 7.1 Using Swagger UI (Easiest)
1. Go to http://localhost:8000/docs
2. Click on "POST /verify-signal"
3. Click "Try it out"
4. Modify the request body:
```json
{
  "phone_id": "DEVICE_001",
  "signal_hash": "0xaabbccddaabbccddaabbccddaabbccddaabbccdd",
  "signal_data": "test_broadcast",
  "timestamp": 1702219200
}
```
5. Click "Execute"
6. See the response

### 7.2 Using cURL
```powershell
curl -X POST http://localhost:8000/verify-signal `
  -H "Content-Type: application/json" `
  -d '{
    "phone_id": "DEVICE_001",
    "signal_hash": "0xaabbccddaabbccddaabbccddaabbccddaabbccdd"
  }'
```

### 7.3 Using Python
```python
import requests

response = requests.post(
    "http://localhost:8000/verify-signal",
    json={
        "phone_id": "DEVICE_001",
        "signal_hash": "0xaabbccddaabbccddaabbccddaabbccddaabbccdd"
    }
)

print(response.json())
```

---

## Troubleshooting

### Issue: "Cannot connect to localhost:8000"
**Solution:**
1. Make sure server is running in the first terminal
2. Check terminal shows "Uvicorn running on http://0.0.0.0:8000"
3. Wait 2-3 seconds for server to fully start

### Issue: "Contract not available"
**Solution:**
1. Check CONTRACT_ADDRESS is in .env
2. Verify address is correct (starts with 0x and has 40 hex characters)
3. Check RPC URL is valid
4. Restart server: stop (Ctrl+C) and run `python main.py` again

### Issue: "SEPOLIA_RPC_URL not set in environment"
**Solution:**
1. Open .env file
2. Make sure SEPOLIA_RPC_URL line exists and has a value
3. Check no extra quotes or spaces
4. Restart server

### Issue: Module not found errors
**Solution:**
```powershell
# Reinstall all dependencies
pip install --upgrade -r requirements.txt
```

### Issue: "insufficient funds for gas"
**Solution:**
1. Your wallet has 0 test ETH
2. Visit: https://www.sepoliafaucet.com/
3. Request more test ETH
4. Wait for confirmation (1-2 minutes)

---

## Environment Variables Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| `SEPOLIA_RPC_URL` | Connection to Ethereum Sepolia | `https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY` |
| `PRIVATE_KEY` | Wallet key for signing transactions | `0x89cc...` |
| `CONTRACT_ADDRESS` | Deployed contract address | `0x1234...` |

---

## File Structure

```
MedTag-Ledger/
├── main.py                    ← FastAPI application (START HERE)
├── test_integration.py        ← Integration tests
├── requirements.txt           ← Python dependencies
├── .env                       ← Configuration (ADD CONTRACT_ADDRESS)
├── INTEGRATION_SUMMARY.md     ← Overview and examples
├── FASTAPI_README.md          ← Detailed API documentation
├── CONFIGURATION_GUIDE.md     ← This file
├── scripts/
│   ├── send-op-txt.ts         ← Hardhat deployment script
│   └── generate-wallet.ts     ← Wallet generation
├── artifacts/
│   └── contracts/MedTagLedger.sol/MedTagLedger.json  ← Contract ABI
└── ... (other files)
```

---

## Quick Reference Commands

```powershell
# Install dependencies
pip install -r requirements.txt

# Run FastAPI server
python main.py

# Run integration tests
python test_integration.py

# Check Python version
python --version

# List installed packages
pip list

# Update package
pip install --upgrade fastapi

# Deactivate virtual environment (if using one)
deactivate
```

---

## Common Tasks

### Task: Get Server Logs
The terminal running `python main.py` shows all logs. Look for:
- ✅ Connected to Sepolia
- ✅ Loaded contract
- Verification records
- Errors (if any)

### Task: Change Server Port
Edit main.py, last line:
```python
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3000)  # Change 8000 to 3000
```

### Task: Enable Debug Mode
Edit main.py:
```python
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True, log_level="debug")
```

### Task: Test Without Blockchain Recording
Comment out in main.py, inside `verify_signal()`:
```python
# background_tasks.add_task(
#     record_verification_on_blockchain,
#     signal.phone_id,
#     signal.signal_hash,
#     CONTRACT_ADDRESS
# )
```

---

## Success Checklist

- [ ] Contract deployed on Sepolia
- [ ] CONTRACT_ADDRESS added to .env
- [ ] Dependencies installed: `pip install -r requirements.txt`
- [ ] FastAPI server running: `python main.py`
- [ ] Server shows "✅ Connected to Sepolia"
- [ ] Server shows "✅ Loaded contract"
- [ ] Integration tests pass: `python test_integration.py`
- [ ] Can access http://localhost:8000/docs
- [ ] Can make POST request to /verify-signal
- [ ] Can see response with "is_authentic": true

---

## Next Steps

1. ✅ Complete setup above
2. Test all endpoints with Swagger UI
3. Integrate with your phone application
4. Deploy to production RPC (mainnet)
5. Implement client authentication
6. Add database for signal caching
7. Monitor blockchain transactions

---

**Status:** Ready to Test ✅
**Network:** Ethereum Sepolia (Testnet)
**Last Updated:** December 9, 2025
