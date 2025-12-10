# 🏷️ NFC Tag Management Frontend

## 🎯 Quick Start

Your Tag Management system is now ready! Here's what you can do:

### Access the Application
1. **Open your browser**
2. **Navigate to:** `file:///C:/Users/Monish D/Desktop/NFC/frontend/index.html`
   - Or set up a local HTTP server
3. **Click on "🏷️ Tag Management"** in the sidebar

---

## 🚀 Features

### ✨ Create Tag
Create new NFC tags with:
- Unique ID (UTID) - Automatically generated UUID
- RSA 2048-bit public/private key pair - Cryptographically secure
- Batch ID - For grouping and tracking
- Expiry date - 1 year from creation by default
- Drug name & manufacturer - For inventory tracking
- Tamper detection hash - SHA256 integrity check

**Use this for:**
- Manufacturing new drug batches
- Creating supply chain authentication
- Generating pharmaceutical tags
- Inventory management

### ✅ Check Tag
Verify if a tag is:
- ✓ Exists in the database
- ✓ Not expired
- ✓ Authentic and valid
- ✓ Matches batch ID (if provided)

**Use this for:**
- Authenticating products at pharmacies
- Detecting counterfeit drugs
- Verifying legitimate supply chains
- Customer verification

---

## 📁 File Structure

```
frontend/
├── index.html                 # Main dashboard
├── tag-management.html        # ← NEW: Tag management page
├── tag-management.js          # ← NEW: Tag management logic
├── script.js                  # Shared utilities
├── style.css                  # Styling
├── TAG_MANAGEMENT_GUIDE.md    # ← NEW: User guide
└── [other pages...]
```

---

## 🔧 Backend Requirements

Your backend must be running to use this feature!

### Start the Backend
```bash
cd C:\Users\Monish D\Desktop\NFC\nfc-simulated-drug-auth
npm run dev
```

**Expected output:**
```
Connected to MongoDB
Server is running on port 5000
```

### Ensure MongoDB is Running
```bash
# MongoDB should be running on localhost:27017
# Data stored in: C:\mongodb_data
```

---

## 📊 API Endpoints

### 1. Create Tag
**Endpoint:** `POST /api/createTag`

**Request:**
```json
{
  "batchId": "BATCH-ABC123",
  "expiry": "2026-12-31",
  "drugName": "Aspirin",
  "manufacturer": "Pharma Inc.",
  "notes": "Optional notes"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tag created successfully",
  "tag": {
    "utid": "9b711379-c0ab-4200-ac97-5cbde58b793d",
    "batchId": "BATCH-ABC123",
    "expiry": "2026-12-31T00:00:00.000Z",
    "publicKey": "-----BEGIN PUBLIC KEY-----...",
    "tamperHash": "9f31fecdd04343094f9f...",
    "createdAt": "2025-12-10T04:34:56.756Z"
  }
}
```

### 2. Verify Tag
**Endpoint:** `POST /api/verifyTag`

**Request:**
```json
{
  "utid": "9b711379-c0ab-4200-ac97-5cbde58b793d",
  "batchId": "BATCH-ABC123"  // optional
}
```

**Response (Valid):**
```json
{
  "valid": true,
  "message": "Tag is valid and authentic",
  "tag": {
    "utid": "9b711379-c0ab-4200-ac97-5cbde58b793d",
    "batchId": "BATCH-ABC123",
    "expiry": "2026-12-31T00:00:00.000Z",
    "publicKey": "-----BEGIN PUBLIC KEY-----...",
    "tamperHash": "9f31fecdd04343094f9f...",
    "createdAt": "2025-12-10T04:34:56.756Z"
  }
}
```

**Response (Invalid):**
```json
{
  "valid": false,
  "message": "Tag has expired",
  "reason": "Tag expiry date has passed",
  "tag": { ... }
}
```

### 3. Get All Tags
**Endpoint:** `GET /api/tags`

**Response:**
```json
{
  "success": true,
  "tags": [ ... ],
  "count": 10
}
```

---

## 🎨 User Interface

### Create Tag Panel
```
┌─────────────────────────────────┐
│ ➕ Create New Tag              │
├─────────────────────────────────┤
│ Batch ID        [____________]  │
│ Expiry Date     [____________]  │
│ Drug Name       [____________]  │
│ Manufacturer    [____________]  │
│ Notes           [____________]  │
│                                 │
│ [Create Tag]    [Clear]         │
│                                 │
│ ✓ Tag created successfully!    │
│ Tag ID: 9b711379-...           │
└─────────────────────────────────┘
```

### Check Tag Panel
```
┌─────────────────────────────────┐
│ ✅ Check Tag Validity          │
├─────────────────────────────────┤
│ Tag ID (UTID)   [____________]  │
│ Batch ID        [____________]  │
│ Public Key      [____________]  │
│                                 │
│ [Check Tag]     [Clear]         │
│                                 │
│ ✓ Tag is VALID and AUTHENTIC   │
│ Tag ID: 9b711379-...           │
│ Status: ✓ Not Expired          │
└─────────────────────────────────┘
```

---

## 🧪 Testing

### Test Case 1: Create a New Tag
1. Go to Tag Management page
2. Enter:
   - Batch ID: `TEST-BATCH-001`
   - Leave expiry as default (1 year from today)
   - Drug Name: `Aspirin 500mg`
   - Manufacturer: `Test Pharma`
3. Click "Create Tag"
4. **Expected:** Green success message with tag ID

### Test Case 2: Verify a Valid Tag
1. Copy the UTID from the created tag
2. Go to "Check Tag" panel
3. Paste the UTID in "Tag ID" field
4. Click "Check Tag"
5. **Expected:** Green "Tag is VALID" message

### Test Case 3: Verify an Invalid Tag
1. Enter a fake/random UUID
2. Click "Check Tag"
3. **Expected:** Red "Tag not found" message

### Test Case 4: Check Expired Tag
1. Create a tag with expiry date in the past
2. Try to verify it
3. **Expected:** Red "Tag has expired" message

---

## 💻 Development

### Edit Tag Management Page
File: `C:\Users\Monish D\Desktop\NFC\frontend\tag-management.html`

### Edit Tag Management Logic
File: `C:\Users\Monish D\Desktop\NFC\frontend\tag-management.js`

### Edit Backend Logic
File: `C:\Users\Monish D\Desktop\NFC\nfc-simulated-drug-auth\src\controllers\tagController.ts`

---

## 🔐 Security Features

✓ **Frontend Security:**
- Input validation before API calls
- XSS protection with textContent
- CORS-enabled API calls
- Encrypted local storage ready

✓ **Backend Security:**
- RSA 2048-bit encryption
- SHA256 hashing
- MongoDB credential verification
- Request validation
- Error handling without info leakage

✓ **Cryptography:**
- UUID v4 for unique tag IDs
- RSA key pair generation
- SHA256 integrity hashing
- Tamper detection

---

## 📈 Statistics

The dashboard shows:
- **Total Tags**: All tags in the database
- **Valid Tags**: Tags that haven't expired

Updates every 30 seconds automatically.

---

## 🐛 Troubleshooting

### Backend Not Responding
```
Error: Could not connect to server
```
**Solution:**
1. Check if backend is running: `npm run dev`
2. Verify MongoDB is running
3. Check port 5000 is available

### Tag Not Found
```
✗ Tag ID does not exist in the system
```
**Solution:**
1. Verify tag ID is correct (copy-paste from creation)
2. Check tag exists in database
3. Ensure tag was created successfully

### Tag Creation Failed
```
Error: Please fill all required fields
```
**Solution:**
1. Fill in Batch ID (required)
2. Fill in Expiry Date (required)
3. Check backend logs for details

### API Timeout
```
Error: Network request timeout
```
**Solution:**
1. Restart backend server
2. Check MongoDB connection
3. Verify network connectivity

---

## 📚 Related Documentation

- **Full Guide:** `TAG_MANAGEMENT_GUIDE.md`
- **Backend API:** `nfc-simulated-drug-auth/docs/swagger.ts`
- **Database Schema:** `nfc-simulated-drug-auth/src/models/Tag.ts`

---

## 🎯 Next Steps

1. ✅ **Create a tag** - Test tag creation
2. ✅ **Verify the tag** - Test verification
3. 📊 **Monitor statistics** - Watch real-time updates
4. 🔄 **Integrate with your system** - Use APIs in your app
5. 🚀 **Deploy** - Set up for production

---

## 📞 Support

If you encounter issues:

1. Check browser console (F12 → Console)
2. Check backend logs (`npm run dev` output)
3. Verify MongoDB is running
4. Review API responses
5. Check firewall/network settings

---

**Happy Tag Management! 🎉**

Created: December 10, 2025
