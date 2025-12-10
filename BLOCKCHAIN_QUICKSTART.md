# Quick Start: Blockchain Integration

## 🚀 Start Everything in 3 Steps

### Terminal 1: Start Blockchain
```powershell
cd C:\Users\Monish D\Desktop\NFC\blockchain
pip install -r requirements.txt
python main.py
```
✅ Blockchain API running on `http://localhost:8000`

### Terminal 2: Start NFC Backend + Frontend
```powershell
cd C:\Users\Monish D\Desktop\NFC
npm run dev:all
```
✅ Backend on `http://localhost:5000`  
✅ Frontend on `http://localhost:8080`

### Terminal 3: (Optional) Run Tests
```powershell
cd C:\Users\Monish D\Desktop\NFC\nfc-simulated-drug-auth
npm test
```

---

## 🔍 Verify Everything Works

### 1. Check Frontend Loads
Open `http://127.0.0.1:8080` in browser → Should see MedTag dashboard

### 2. Check `apiCall()` Available
Open DevTools Console and run:
```javascript
typeof apiCall
// Should return: "function"
```

### 3. Create a Test Tag
```javascript
apiCall('/createTag', 'POST', {
  batchId: 'BLOCKCHAIN-TEST',
  expiry: '2026-06-30'
}).then(res => {
  console.log('✅ Tag created:', res.tagId);
  window.testTagId = res.tagId;
}).catch(err => console.error('❌ Error:', err));
```

### 4. Check Blockchain Status
```javascript
// This will work after Phase 3 implementation
apiCall('/blockchain/contract-info', 'GET')
  .then(res => console.log('✅ Blockchain contract:', res))
  .catch(err => console.error('❌ Error:', err));
```

---

## 📊 What Gets Recorded Where

```
User Action: Scan NFC Tag
        ↓
┌──────────────────────────────────────┐
│  NFC Backend (Node.js)               │
│  ✓ Validates signature               │
│  ✓ Records in MongoDB (ScanLog)      │
│  ✓ Calls blockchainService           │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  Blockchain Service (Python FastAPI) │
│  ✓ Sends verification to smart       │
│    contract via Web3.py              │
│  ✓ Records on Sepolia testnet        │
│  ✓ Returns transaction hash          │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  Frontend (JavaScript)               │
│  ✓ Displays "On-Chain ✓"             │
│  ✓ Shows Sepolia link                │
│  ✓ Updates in real-time              │
└──────────────────────────────────────┘
```

---

## 📋 Integration Phases

### ✅ Phase 2: Blockchain Service (COMPLETED)
- Created `blockchainService.ts`
- Handles API calls to blockchain FastAPI
- Error handling & retry logic built-in

### 📝 Phase 3: Backend Integration (NEXT)
Update these files to use blockchainService:
1. **ScanLog Model** — Add blockchain fields
   ```typescript
   blockchainTxHash?: string;
   blockchainStatus: 'PENDING' | 'CONFIRMED' | 'FAILED';
   blockchainTimestamp?: Date;
   ```

2. **ScanLogController** — Record on blockchain after verification
   ```typescript
   // After successful verification
   const bcResult = await blockchainService.recordVerification(
     tagId, signal, verifier
   );
   scanLog.blockchainTxHash = bcResult.txHash;
   scanLog.blockchainStatus = bcResult.success ? 'CONFIRMED' : 'FAILED';
   ```

3. **Create BlockchainRoutes** — Expose blockchain endpoints
   ```typescript
   GET /api/blockchain/verifications
   GET /api/blockchain/status/:tagId
   GET /api/blockchain/contract-info
   ```

### 🎨 Phase 4: Frontend Integration
Display blockchain data on ledger:
- Show transaction hash with link to Sepolia
- Display status (PENDING/CONFIRMED/FAILED)
- Real-time updates when blockchain records arrive

### ✅ Phase 5: Testing
- End-to-end test: Create tag → Scan → Verify → Check blockchain
- Error scenarios (blockchain down, tx failed, timeout)
- Data consistency checks

---

## 🐛 Debugging

### Check if blockchain service is running
```powershell
curl http://localhost:8000/health
```
Should return: `{"status":"ok","network_connected":true,...}`

### Check MongoDB is running
```powershell
curl http://localhost:5000/api/createTag
# Should connect (may error but connection works)
```

### Check Frontend can reach Backend
Open DevTools Console:
```javascript
fetch('http://localhost:5000/api/createTag', { method: 'GET' })
  .then(r => r.text())
  .then(console.log);
// Should show data or error, NOT CORS issue
```

### View Backend Logs
Terminal 2 shows real-time logs:
- `[Blockchain] Service initialized` = ✅ Connected
- `[Blockchain] Recording disabled` = ❌ Check BLOCKCHAIN_ENABLED env var
- Connection errors shown with full details

---

## 📚 Key Files

| File | Purpose |
|------|---------|
| `nfc-simulated-drug-auth/src/services/blockchainService.ts` | Blockchain API client (ready) |
| `blockchain/main.py` | FastAPI server (clone & run) |
| `frontend/config.js` | Frontend API helper (updated) |
| `.env` | Configuration (create/update) |
| `BLOCKCHAIN_INTEGRATION_PLAN.md` | Detailed roadmap |

---

## 🎯 Success Criteria

When complete, you'll be able to:

1. ✅ Create NFC tag → See it in MongoDB
2. ✅ Scan tag → Verification recorded in both MongoDB and blockchain
3. ✅ View scan logs → Shows blockchain status & transaction link
4. ✅ Query blockchain → Get all verifications on-chain
5. ✅ Access Sepolia → See actual transaction in block explorer

---

## 💡 Pro Tips

- **Real-time Monitoring**: Keep Terminal 2 (backend) visible to see blockchain logs
- **Sepolia Testnet**: Transactions cost 0 testnet ETH, free to use
- **Local Development**: Blockchain API gracefully degrades if offline
- **Testing**: Use `BLOCKCHAIN_ENABLED=false` in `.env` to skip blockchain calls during dev

---

**Need help?** Check:
- `BLOCKCHAIN_INTEGRATION_PLAN.md` — Full technical details
- `blockchain/INTEGRATION_SUMMARY.md` — Blockchain setup guide
- Terminal logs for error messages with [Blockchain] prefix
