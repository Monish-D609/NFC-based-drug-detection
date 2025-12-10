// scripts/send-op-txt.ts

// Import ethers directly and filesystem utilities
import { ethers } from "ethers";
import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import type { MedTagLedger } from "../types/ethers-contracts/MedTagLedger.js";

async function main() {
  // Load environment variables
  const rpcUrl = process.env.SEPOLIA_RPC_URL;
  const privateKey = process.env.PRIVATE_KEY;

  if (!rpcUrl) {
    throw new Error("SEPOLIA_RPC_URL is not set in .env");
  }
  if (!privateKey) {
    throw new Error("PRIVATE_KEY is not set in .env");
  }

  // Create provider and signer
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const signer = new ethers.Wallet(privateKey, provider);

  const deployerAddress = signer.address;
  console.log("Deploying with account:", deployerAddress);

  // Get the contract factory and deploy
  // Note: This requires the contract to be compiled first (npx hardhat compile)
  const artifactPath = resolve(__dirname, "../artifacts/contracts/MedTagLedger.sol/MedTagLedger.json");
  const artifactData = JSON.parse(readFileSync(artifactPath, "utf-8"));
  const abi = artifactData.abi;
  const bytecode = artifactData.bytecode;
  
  const factory = new ethers.ContractFactory(abi, bytecode, signer);
  
  // Deploy the contract
  console.log("Deploying contract...");
  const medTagLedger = await factory.deploy();
  
  // Wait for deployment
  const receipt = await medTagLedger.deploymentTransaction()?.wait();
  
  const contractAddress = await medTagLedger.getAddress();
  console.log(`MedTagLedger deployed to: ${contractAddress}`);
  console.log(`Transaction hash: ${receipt?.hash}`);
  console.log("\nThis is the CRITICAL output: The permanent, immutable address of your ledger!");
}

// execute the main function
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});