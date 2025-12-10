// hardhat.config.ts
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
// Import dotenv to load environment variables from the .env file
import * as dotenv from 'dotenv'; 
dotenv.config();

const config: HardhatUserConfig = {
  // Define the networks configuration (only include networks that have valid env vars)
  networks: (() => {
    const n: any = {};
    if (process.env.SEPOLIA_RPC_URL && process.env.SEPOLIA_RPC_URL.startsWith("http")) {
      const pk = process.env.PRIVATE_KEY && (process.env.PRIVATE_KEY.startsWith("0x") || process.env.PRIVATE_KEY.length >= 64)
        ? process.env.PRIVATE_KEY
        : undefined;
      n.sepolia = {
        type: "http",
        url: process.env.SEPOLIA_RPC_URL,
        accounts: pk ? [pk] : undefined,
      };
    }
    return n;
  })(),
  solidity: {
    version: "0.8.20", // Match this to the version in your MedTagLedger.sol
    settings: {
        optimizer: {
            enabled: true,
            runs: 200,
        },
    },
  },
  // We recommend including the .env file in .gitignore
};

export default config;