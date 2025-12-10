# NFC-Simulated Drug Authentication System

A complete hackathon project with **backend** (Node.js + Express + MongoDB) and **frontend** (vanilla HTML/CSS/JavaScript) for NFC anti-counterfeit drug verification.

## Project Structure

```
NFC/
├── nfc-simulated-drug-auth/          # Backend (Node.js + Express + MongoDB)
│   ├── src/
│   │   ├── controllers/              # API endpoint handlers
│   │   ├── models/                   # MongoDB schemas (Tag, Challenge, ScanLog)
│   │   ├── routes/                   # API routes
│   │   ├── services/                 # Business logic (blockchainService)
│   │   ├── utils/                    # Cryptography, validation, error handling
│   │   ├── middleware/               # CORS, error middleware
│   │   ├── config/                   # Database configuration
│   │   ├── app.ts                    # Express app setup
│   │   └── server.ts                 # Server entry point
│   ├── tests/                        # Jest test suites
│   ├── scripts/                      # Seed data script
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                         # Frontend (Vanilla JS + HTML + CSS)
│   ├── index.html                    # Login page
│   ├── add_drug.html                 # Add drug form
│   ├── add_pharmacist.html           # Add pharmacist form
│   ├── inventory.html                # Inventory dashboard
│   ├── logs.html                     # Scan logs with blockchain status
│   ├── ledger.html                   # Blockchain ledger view
│   ├── pharmacists.html              # Pharmacist management
│   ├── settings.html                 # Settings page
│   ├── script.js                     # Frontend logic
│   ├── config.js                     # API configuration & helper functions
│   ├── style.css                     # Styles
│   └── .git/                         # Git history
│
├── blockchain/                       # Blockchain (FastAPI + Sepolia)
│   ├── contracts/                    # MedTagLedger smart contract
│   ├── scripts/                      # Deployment & utility scripts
│   ├── main.py                       # FastAPI application
│   ├── test_integration.py           # Blockchain integration tests
│   ├── hardhat.config.ts             # Hardhat configuration
│   ├── package.json                  # Node.js dependencies
│   ├── requirements.txt              # Python dependencies
│   └── INTEGRATION_SUMMARY.md        # Blockchain setup guide
│
├── package.json                      # Root scripts for running all services
├── BLOCKCHAIN_INTEGRATION_PLAN.md    # Detailed integration roadmap
└── README.md                         # This file
```

## Prerequisites

- **Node.js** (v16+) and **npm**
- **MongoDB** (local instance running on `localhost:27017` OR in-memory)

## Installation

### 1. Install Backend Dependencies

```powershell
cd nfc-simulated-drug-auth
npm install
cd ..
```

### 2. Install Root Dependencies

```powershell
npm install
```

This installs tools to run both frontend and backend together.

## Running the Application

### Option A: Run Both Backend and Frontend Together (Recommended)

```powershell
npm run dev:all
```

- **Backend** runs on: `http://localhost:5000`
- **Frontend** runs on: `http://localhost:8080` (opens automatically)
- **API Docs** (Swagger): `http://localhost:5000/api-docs`

### Option B: Run Backend Only

```powershell
npm run backend
```

Backend serves on `http://localhost:5000`. Manually open frontend at `http://localhost:8080` or serve with your own server.

### Option C: Run Frontend Only

```powershell
npm run frontend
```

Frontend serves on `http://localhost:8080` (opens automatically). Requires backend running separately.

## Backend API Endpoints

All endpoints are prefixed with `/api`:

### Tags (NFC Simulation)

- **POST /createTag** — Create a new NFC tag with RSA keys
  ```json
  { "batchId": "BATCH001", "expiry": "2025-12-31" }
  ```
  Returns: `{ utid, publicKey, tamperHash, batchId, expiry }`

- **GET /getChallenge/:utid** — Request a challenge for verification
  Returns: `{ challenge }`

- **POST /verifyTag** — Verify tag authenticity with challenge response
  ```json
  { "utid": "...", "response": "base64_signature" }
  ```
  Returns: `{ authStatus: "GENUINE"|"FAKE"|"SUSPICIOUS", message, batchId, expiry }`

### Scan Logs

- **GET /getScanLogs** — Retrieve all scan logs
- **GET /getScanLog/:utid** — Get logs for a specific UTID
- **POST /logScan** — Log a new scan

## Environment Variables

Create a `.env` file in `nfc-simulated-drug-auth/`:

```
MONGODB_URI=mongodb://localhost:27017/nfc-simulated-drug-auth
PORT=5000
```

## Frontend Configuration

The frontend API URL is configured in `frontend/config.js`:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

Change this if your backend runs on a different URL.

## Database

### Using Local MongoDB

1. Download and install MongoDB: https://www.mongodb.com/try/download/community
2. Start MongoDB:
   ```powershell
   mongod
   ```
3. MongoDB will listen on `localhost:27017` (default)

### Using In-Memory MongoDB (No Install)

For development/testing without installing MongoDB locally, you can use `mongodb-memory-server`. To enable:

```powershell
npm install --save-dev mongodb-memory-server
```

Then modify `nfc-simulated-drug-auth/src/server.ts` to use the in-memory instance (template provided in comments).

## Seeding Sample Data

To populate the database with sample tags and scan logs:

```powershell
cd nfc-simulated-drug-auth
npx ts-node scripts/seedData.ts
```

## Running Tests

Run the Jest test suite:

```powershell
npm --prefix nfc-simulated-drug-auth test
```

Tests include:
- Tag creation and verification
- Challenge-response flow
- Scan logging
- Duplicate scan detection (SUSPICIOUS flag)

## Backend Features

### Security

- **RSA Key Pairs** — Each tag has a public/private key pair for signature verification
- **SHA256 Hash** — Tamper-evident hash created from batchId + expiry + salt
- **Challenge-Response** — Cryptographic authentication to verify tags
- **Replay Protection** — Used challenges are deleted immediately
- **Clone Detection** — Multiple scans marked as SUSPICIOUS

### API Documentation

Swagger/OpenAPI docs available at: `http://localhost:5000/api-docs`

## Frontend Features

- **Dashboard** — Overview with verification charts
- **Inventory Management** — Add and track drugs
- **Pharmacist Management** — Manage authorized pharmacists
- **Scan Logs** — View all scan attempts with status (GENUINE/FAKE/SUSPICIOUS)
- **Ledger View** — Blockchain-style immutable ledger
- **Dark Mode** — Toggle dark theme (persisted in localStorage)
- **Notifications** — Toast notifications for user actions
- **Search & Filter** — Global search and status filters on tables

## Troubleshooting

### MongoDB Connection Refused
- Ensure MongoDB is running: `mongod` or check your installation
- Or use in-memory MongoDB (see "Using In-Memory MongoDB" above)

### Backend won't compile
- Run `npx tsc -p nfc-simulated-drug-auth/tsconfig.json --noEmit` to check for TypeScript errors
- Ensure all dependencies are installed: `npm install` in both root and `nfc-simulated-drug-auth/`

### Frontend can't reach backend
- Verify backend is running on `http://localhost:5000`
- Check CORS is enabled (it is, by default)
- Verify `frontend/config.js` has correct `API_BASE_URL`

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Language**: TypeScript
- **Crypto**: Node.js built-in `crypto` module (RSA, SHA256)
- **Validation**: express-validator
- **API Docs**: Swagger/OpenAPI
- **Testing**: Jest + Supertest

### Frontend
- **HTML5** + **CSS3** + **Vanilla JavaScript**
- **Charts**: Chart.js

## 🔗 Blockchain Integration

This project integrates with the **Glytch-MedTag** blockchain (Sepolia testnet) for immutable verification records.

### What's Integrated

- **Blockchain Service** (`src/services/blockchainService.ts`) — FastAPI client for blockchain operations
- **Contract** — MedTagLedger smart contract on Sepolia
- **Verification Recording** — All successful tag scans are recorded on-chain
- **Ledger Queries** — Frontend can query blockchain for verification history

### Quick Setup

1. **Start Blockchain Service**
   ```powershell
   cd blockchain
   pip install -r requirements.txt
   python main.py
   ```
   Blockchain API runs on `http://localhost:8000`

2. **Update .env**
   ```
   BLOCKCHAIN_API_URL=http://localhost:8000
   BLOCKCHAIN_ENABLED=true
   ```

3. **Restart Backend**
   ```powershell
   npm run backend
   ```

### Integration Points

- **Post-Verification Recording**: When a tag is successfully verified, the result is automatically recorded on blockchain
- **Frontend Display**: Scan logs show blockchain transaction status and links to Sepolia explorer
- **Audit Trail**: All verifications have an immutable record on-chain

### For Detailed Integration

See: `BLOCKCHAIN_INTEGRATION_PLAN.md` for the complete architecture, data flow, and implementation roadmap.

See: `blockchain/INTEGRATION_SUMMARY.md` for blockchain-specific setup and smart contract details.
- **Icons**: HTML entity symbols
- **Storage**: localStorage (dark mode, search history)

## Contributors

- **Backend**: Developed for NFC drug authentication hackathon
- **Frontend**: [VishalAS-224/Medtag](https://github.com/VishalAS-224/Medtag)

## License

MIT
