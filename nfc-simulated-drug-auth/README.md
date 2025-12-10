# NFC-Simulated Drug Authentication System

## Overview
The NFC-Simulated Drug Authentication System is a backend application designed to simulate NFC anti-counterfeit verification for drug strips. This system utilizes cryptographic techniques to ensure the authenticity of drug products through unique token IDs, challenge-response authentication, and tamper-evident hashing.

## Features
- **Unique Token ID (UTID)**: Each drug strip is assigned a unique identifier.
- **Cryptographic Challenge-Response Authentication**: Ensures secure verification of drug authenticity.
- **Tamper-Evident Hashing**: Uses SHA256 to create a tamper-evident hash for each medicine.
- **Clone Detection**: Detects multiple scans of the same UTID.
- **Scan Logging**: Logs each scan attempt and detects suspicious activities.

## Project Structure
```
nfc-simulated-drug-auth
├── src
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── utils
│   ├── middleware
│   ├── config
│   ├── app.ts
│   └── server.ts
├── scripts
│   └── seedData.ts
├── tests
│   ├── tag.test.ts
│   ├── challenge.test.ts
│   └── scanLog.test.ts
├── docs
│   ├── swagger.ts
│   └── postman-collection.json
├── .env.example
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## Installation Instructions
1. **Clone the repository**:
   ```
   git clone https://github.com/yourusername/nfc-simulated-drug-auth.git
   cd nfc-simulated-drug-auth
   ```

2. **Install dependencies**:
   ```
   npm install
   ```

3. **Set up environment variables**:
   - Copy `.env.example` to `.env` and fill in the required values, including your MongoDB connection string and JWT secret.

4. **Run the application**:
   ```
   npm run start
   ```
   The server will start on port 5000.

## API Endpoints
- **Create NFC-Simulated Tag**: `POST /api/createTag`
- **Request Challenge**: `GET /api/getChallenge/:utid`
- **Verify Challenge Response**: `POST /api/verifyTag`

## Testing
To run tests, use the following command:
```
npm run test
```

## Documentation
- Swagger documentation is available at `/docs/swagger.ts`.
- A Postman collection for testing the API endpoints is included in `/docs/postman-collection.json`.

## Contributing
Feel free to contribute to this project by submitting issues or pull requests.

## License
This project is licensed under the MIT License.