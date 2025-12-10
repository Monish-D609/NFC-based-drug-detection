# Blockchain Integration Plan for NFC MedTag Project

## 🎯 Overview
Integrate the Glytch-MedTag blockchain (FastAPI + Sepolia smart contract) with your existing NFC authentication system (Express.js + MongoDB + frontend).

## 📊 Current Architecture
```
NFC Backend (Node.js/Express)
├── Port: 5000
├── MongoDB: Drug & pharmacist data
├── Core: Tag creation, challenge verification, crypto signing
└── Routes: /api/createTag, /api/createChallenge, /api/verifyScan

Blockchain (FastAPI + Sepolia)
├── Port: 8000
├── Sepolia RPC: Contract interactions
├── Core: Record verifications on-chain, query blockchain
└── Routes: /verify-signal, /check-signal, /get-all-verifications

Frontend (HTML/JS)
├── Port: 8080
├── Calls: /api/createTag, /api/createChallenge, /api/verifySignature
└── Future: Call blockchain for verification records
```

## 🔗 Integration Points

### 1. **NFC Backend → Blockchain Bridge**
When a tag scan is verified in NFC backend, immediately record it on blockchain.

**File to modify:** `nfc-simulated-drug-auth/src/controllers/scanLogController.ts`

**Flow:**
```
User scans tag → Backend verifies → Record in MongoDB → Call blockchain /verify-signal
```

**Action:**
- Add blockchain API client to scanLogController
- When verification succeeds, POST to blockchain FastAPI endpoint
- Store blockchain transaction hash in MongoDB for audit trail

### 2. **Blockchain Service Module**
Create a reusable service to interact with blockchain APIs.

**New file:** `nfc-simulated-drug-auth/src/services/blockchainService.ts`

**Responsibilities:**
- Verify signal on blockchain
- Check signal history
- Get all verifications
- Handle errors & retries

### 3. **Environment Configuration**
Add blockchain API URL to backend config.

**File to modify:** `.env` (root project)

**Variables:**
```
BLOCKCHAIN_API_URL=http://localhost:8000
BLOCKCHAIN_ENABLED=true
```

### 4. **Database Enhancement**
Extend ScanLog schema to store blockchain reference.

**File to modify:** `nfc-simulated-drug-auth/src/models/ScanLog.ts`

**New fields:**
- `blockchainTxHash` (string, optional): Hash from blockchain
- `blockchainStatus` (enum): PENDING, CONFIRMED, FAILED
- `blockchainTimestamp` (Date): When recorded on-chain

### 5. **Frontend Integration**
Display blockchain verification status in dashboard/logs.

**File to modify:** `frontend/script.js`, `frontend/ledger.html`

**Features:**
- Show if verification is on-chain
- Display blockchain transaction hash
- Link to Sepolia block explorer

### 6. **API Route Enhancement**
Add new endpoints to expose blockchain data.

**New file:** `nfc-simulated-drug-auth/src/routes/blockchainRoutes.ts`

**Endpoints:**
- `GET /api/blockchain/verifications` - Get all blockchain records
- `GET /api/blockchain/status/:tagId` - Check specific tag status
- `GET /api/blockchain/contract-info` - Get contract details

## 📋 Implementation Steps

### Phase 1: Setup & Configuration (15 min)
1. ✓ Blockchain repo already cloned
2. Install blockchain dependencies: `cd blockchain && pip install -r requirements.txt`
3. Get contract address from Sepolia deployment
4. Update `.env` with blockchain URLs and contract address
5. Start blockchain FastAPI: `python blockchain/main.py`

### Phase 2: Create Blockchain Service (20 min)
1. Create `src/services/blockchainService.ts`
2. Implement methods:
   - `recordVerificationOnChain(tagId, signal, verifier)`
   - `checkSignalStatus(phoneId, signalHash)`
   - `getAllVerifications()`
3. Add error handling & retries

### Phase 3: Update NFC Backend (30 min)
1. Modify `src/models/ScanLog.ts` - add blockchain fields
2. Modify `src/controllers/scanLogController.ts` - call blockchain service after verification
3. Update `.env` with blockchain config
4. Create `src/routes/blockchainRoutes.ts` - expose blockchain endpoints
5. Test backend integration

### Phase 4: Frontend Integration (25 min)
1. Update `frontend/ledger.html` - show blockchain status
2. Update `frontend/script.js` - fetch and display blockchain data
3. Add "View on Sepolia" link for transactions
4. Add status indicators (PENDING, CONFIRMED, FAILED)

### Phase 5: Testing & Validation (20 min)
1. End-to-end test: Create tag → Scan → Verify → Check blockchain
2. Monitor both backends (Terminal 1: Node, Terminal 2: Python)
3. Verify data consistency between MongoDB and blockchain
4. Test error scenarios (blockchain down, tx failed, etc.)

## 🚀 Quick Start Commands

```bash
# Terminal 1: Start blockchain
cd blockchain
pip install -r requirements.txt
python main.py

# Terminal 2: Start NFC backend + frontend
cd ..
npm run dev:all

# Terminal 3: Run integration tests
cd nfc-simulated-drug-auth
npx jest tests/

# Browser: Test API
http://127.0.0.1:8080
```

## 📝 Data Flow Example

```
Step 1: User scans NFC tag
  Frontend → Backend: POST /api/verifySignature { tagId, signature, timestamp }
  
Step 2: Backend verifies signature
  ✓ Valid → Continue to Step 3
  ✗ Invalid → Return error
  
Step 3: Backend records in MongoDB
  ScanLog created with verification details
  
Step 4: Backend calls blockchain
  POST http://localhost:8000/verify-signal {
    phone_id: "device-001",
    signal_hash: "signature-hash",
    signal_data: "tag-metadata"
  }
  
Step 5: Blockchain records on Sepolia
  Smart contract recordVerification() called
  Transaction mined → Hash returned to backend
  
Step 6: Backend updates ScanLog
  blockchainTxHash = tx-hash
  blockchainStatus = CONFIRMED
  blockchainTimestamp = now
  
Step 7: Frontend displays result
  Shows verification + blockchain link
```

## 🔐 Error Handling Strategy

| Scenario | Handling |
|----------|----------|
| Blockchain API down | Log warning, continue (graceful degradation) |
| Transaction fails | Retry 3 times, log to MongoDB for manual review |
| Network timeout | 30s timeout, mark as PENDING, retry later |
| Invalid contract | Fail early, alert in logs |

## 📊 Monitoring & Logging

Add logging at each integration point:
```typescript
// Blockchain service
logger.info(`Recording verification on-chain: ${tagId}`)
logger.error(`Blockchain recording failed: ${error}`)

// ScanLog model
logger.info(`ScanLog created with blockchain status: ${blockchainStatus}`)
```

## 🎯 Success Criteria

- [ ] Tag verification flow works end-to-end
- [ ] All verifications recorded on Sepolia blockchain
- [ ] Frontend displays blockchain transaction link
- [ ] No MongoDB/blockchain data inconsistencies
- [ ] Error scenarios handled gracefully
- [ ] All tests pass
- [ ] No console errors in browser

## 📚 Reference Files

- Blockchain: `blockchain/INTEGRATION_SUMMARY.md`
- FastAPI routes: `blockchain/main.py` (lines 150-250)
- Smart contract: `blockchain/contracts/MedTagLedger.sol`
- NFC backend structure: `nfc-simulated-drug-auth/src/`

---

**Next step:** Start with Phase 1 setup to get blockchain service running locally.
