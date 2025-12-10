# 🏷️ Tag Management - User Guide

## Overview
The Tag Management system allows you to:
1. **Create new NFC tags** with cryptographic keys
2. **Verify existing tags** to check if they are valid and authentic

---

## 📍 How to Access

1. Open your application in a browser
2. Look for the sidebar menu on the left
3. Click on **"🏷️ Tag Management"** option
4. You'll see two main sections: Create Tag and Check Tag

---

## ✨ Feature 1: Create Tag

### Purpose
Generate a new NFC tag with:
- Unique ID (UTID)
- RSA cryptographic keys (public & private)
- Batch identification
- Expiry date tracking
- Tamper detection hash

### Steps to Create a Tag

1. **Fill in the form fields:**
   - **Batch ID**: Unique identifier for the batch (e.g., `BATCH-ABC123`)
   - **Expiry Date**: When the tag will expire (automatically set to 1 year from today)
   - **Drug Name**: Name of the drug (optional, e.g., `Aspirin`)
   - **Manufacturer**: Company name (optional, e.g., `Pharma Inc.`)
   - **Notes**: Any additional details (optional)

2. **Click "Create Tag" button**
   - The system will generate:
     - Unique UTID (UUID v4 format)
     - RSA 2048-bit public/private key pair
     - SHA256 tamper hash
     - Server-side storage in MongoDB

3. **View the result:**
   - Tag ID (UTID) will be displayed
   - Full tag details will be shown in a expandable section
   - A success message confirms creation
   - Statistics update automatically

### Example Result
```
✓ Tag Created Successfully!
Tag ID: 9b711379-c0ab-4200-ac97-5cbde58b793d
Batch ID: BATCH-DM5Y6HBE
Expiry: 12/10/2026
```

### Use Cases
- Creating new pharmaceutical batch tags
- Generating tags for inventory tracking
- Preparing tags for authentication
- Batch creation for supply chain verification

---

## ✅ Feature 2: Check Tag

### Purpose
Verify if an NFC tag is:
- Valid and exists in the database
- Not expired
- Matches the expected batch ID (optional)
- Authentic (cryptographically verified)

### Steps to Check a Tag

1. **Enter tag information:**
   - **Tag ID (UTID)**: Paste the tag ID you want to verify (required)
   - **Batch ID**: Enter batch ID to verify match (optional)
   - **Public Key**: For advanced signature verification (optional)

2. **Click "Check Tag" button**
   - System queries MongoDB for the tag
   - Checks expiry status
   - Verifies batch ID if provided
   - Creates scan log entry

3. **Review the result:**
   - **✓ Tag is VALID** (Green) - Tag is authentic and not expired
   - **✗ Tag is INVALID** (Red) - Tag failed verification
   - Reason for failure will be displayed

### Example Results

#### ✓ Valid Tag Response
```
✓ Tag is VALID and AUTHENTIC
Tag ID: 9b711379-c0ab-4200-ac97-5cbde58b793d
Batch ID: BATCH-DM5Y6HBE
Expiry: 12/10/2026
Status: ✓ Not Expired
Created: 12/10/2025, 10:30:45 AM
Tamper Check: ✓ Passed
```

#### ✗ Invalid Tag Response
```
✗ Tag is INVALID
Reason: Tag ID does not exist in the system
```

### Possible Failure Reasons
- **Tag not found**: Tag ID doesn't exist in database
- **Tag expired**: Expiry date has passed
- **Batch ID mismatch**: Provided batch ID doesn't match stored batch ID
- **Database error**: Server-side issue

### Use Cases
- Authenticating drug shipments at pharmacies
- Verifying products at point of sale
- Detecting counterfeit drugs
- Tracking legitimate pharmaceutical chain
- Supply chain verification
- Customer authenticity checks

---

## 📊 Statistics Section

The dashboard shows real-time statistics:
- **Total Tags**: All tags created in the system
- **Valid Tags**: Tags that haven't expired

Statistics refresh every 30 seconds automatically.

---

## 🔒 Security Features

### Tag Creation Security
- ✓ Unique UUID v4 for each tag (cryptographically random)
- ✓ RSA 2048-bit key pairs for each tag
- ✓ SHA256 tamper detection hash
- ✓ Server-side MongoDB encryption
- ✓ Timestamp validation

### Tag Verification Security
- ✓ Database authentication check
- ✓ Expiry validation
- ✓ Batch ID verification
- ✓ Scan history logging
- ✓ IP tracking for security

---

## 💾 Data Stored in MongoDB

When you create a tag, the following is stored:

```json
{
  "utid": "9b711379-c0ab-4200-ac97-5cbde58b793d",
  "batchId": "BATCH-DM5Y6HBE",
  "expiry": "2026-12-10T04:34:56.755Z",
  "publicKey": "-----BEGIN PUBLIC KEY-----...",
  "privateKey": "-----BEGIN PRIVATE KEY-----...",
  "tamperHash": "9f31fecdd04343094f9f...",
  "createdAt": "2025-12-10T04:34:56.756Z"
}
```

---

## 🚀 API Endpoints (Backend)

### Create Tag
```
POST /api/createTag
Content-Type: application/json

{
  "batchId": "BATCH-ABC123",
  "expiry": "2026-12-10",
  "drugName": "Aspirin",
  "manufacturer": "Pharma Inc.",
  "notes": "Sample notes"
}

Response:
{
  "success": true,
  "message": "Tag created successfully",
  "tag": { ... }
}
```

### Verify Tag
```
POST /api/verifyTag
Content-Type: application/json

{
  "utid": "9b711379-c0ab-4200-ac97-5cbde58b793d",
  "batchId": "BATCH-DM5Y6HBE"  // optional
}

Response:
{
  "valid": true,
  "message": "Tag is valid and authentic",
  "tag": { ... }
}
```

### Get All Tags
```
GET /api/tags

Response:
{
  "success": true,
  "tags": [ ... ],
  "count": 10
}
```

---

## ⚙️ Technical Details

### Frontend Technologies
- HTML5, CSS3, JavaScript
- Fetch API for HTTP requests
- Toast notifications for feedback
- Real-time statistics

### Backend Technologies
- Node.js / Express.js
- TypeScript
- MongoDB with Mongoose
- RSA 2048-bit encryption
- SHA256 hashing
- UUID v4 generation

### Data Flow

**Creating a Tag:**
1. User fills form → Frontend validates → API request sent
2. Backend generates UTID, RSA keys, hash → Saves to MongoDB
3. Response returned with full tag details
4. Frontend displays success and updates statistics

**Checking a Tag:**
1. User enters tag ID → Frontend validates → API request sent
2. Backend queries MongoDB for tag
3. Checks expiry, batch ID, existence
4. Creates scan log entry → Returns verification result
5. Frontend displays success/failure with details

---

## 🐛 Troubleshooting

### "Error: Could not connect to server"
- Check if backend is running (`npm run dev`)
- Verify MongoDB is running
- Check if port 5000 is available

### "Tag not found"
- Verify the tag ID is correct
- Check if tag exists in database using queryData script
- Ensure tag was created successfully

### "Error creating tag"
- Fill all required fields (Batch ID, Expiry Date)
- Check backend logs for detailed error
- Verify MongoDB connection

### Slow response times
- Check MongoDB performance
- Verify network connection
- Monitor backend logs

---

## 📈 Common Workflows

### Workflow 1: New Shipment Verification
1. Pharmacy receives drug shipment
2. Scan tag using "Check Tag"
3. Verify tag is valid and not expired
4. Accept or reject shipment based on result

### Workflow 2: Batch Creation
1. Manufacturer creates new batch
2. Use "Create Tag" for each unit
3. Distribute tags to retailers
4. Track via scan logs and statistics

### Workflow 3: Counterfeit Detection
1. Customer finds suspicious product
1. Get tag ID from product
3. Use "Check Tag" to verify authenticity
4. Report if tag is invalid/forged

---

## 📞 Support

For issues or feature requests, check:
- Backend logs: `npm run dev` output
- MongoDB logs: Check MongoDB startup logs
- Browser console: Developer tools (F12)
- Application logs in `/logs` directory

---

**Happy Tag Management! 🎉**
